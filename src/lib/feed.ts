import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export const FEED_PAGE_SIZE = 20;

/** A position in a feed: the last post seen, ordered by (createdAt, id). */
type Cursor = { createdAt: Date; id: string };

export function encodeCursor(cursor: Cursor): string {
  return Buffer.from(
    `${cursor.createdAt.toISOString()}|${cursor.id}`,
    "utf8",
  ).toString("base64url");
}

/** Returns null for anything malformed, so a bad ?cursor= shows page one. */
export function decodeCursor(value: string | undefined | null): Cursor | null {
  if (!value) return null;
  const decoded = Buffer.from(value, "base64url").toString("utf8");
  const sep = decoded.indexOf("|");
  if (sep <= 0) return null;
  const createdAt = new Date(decoded.slice(0, sep));
  const id = decoded.slice(sep + 1);
  if (Number.isNaN(createdAt.getTime()) || !id) return null;
  return { createdAt, id };
}

function postSelect(viewerId: string | null) {
  return {
    id: true,
    content: true,
    createdAt: true,
    author: { select: { id: true, username: true, displayName: true } },
    _count: { select: { likes: true } },
    // At most one row: whether the viewer liked this post. Signed-out viewers
    // match nothing.
    likes: { where: { userId: viewerId ?? "" }, select: { userId: true } },
  } satisfies Prisma.PostSelect;
}

type PostRow = Prisma.PostGetPayload<{
  select: ReturnType<typeof postSelect>;
}>;

export type FeedPost = Omit<PostRow, "_count" | "likes"> & {
  likeCount: number;
  likedByMe: boolean;
};

function toFeedPost({ _count, likes, ...post }: PostRow): FeedPost {
  return { ...post, likeCount: _count.likes, likedByMe: likes.length > 0 };
}

export type FeedPage = { posts: FeedPost[]; nextCursor: string | null };

async function fetchPage(
  where: Prisma.PostWhereInput,
  cursor: string | null | undefined,
  limit: number,
  viewerId: string | null,
): Promise<FeedPage> {
  const after = decodeCursor(cursor);
  const rows = await db.post.findMany({
    where: after
      ? {
          AND: [
            where,
            {
              OR: [
                { createdAt: { lt: after.createdAt } },
                { createdAt: after.createdAt, id: { lt: after.id } },
              ],
            },
          ],
        }
      : where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit + 1,
    select: postSelect(viewerId),
  });

  const hasMore = rows.length > limit;
  const posts = (hasMore ? rows.slice(0, limit) : rows).map(toFeedPost);
  const last = posts.at(-1);
  return {
    posts,
    nextCursor: hasMore && last ? encodeCursor(last) : null,
  };
}

/** The signed-in user's own posts plus posts from everyone they follow. */
export function getHomeFeed(
  userId: string,
  cursor?: string | null,
  limit = FEED_PAGE_SIZE,
): Promise<FeedPage> {
  return fetchPage(
    {
      OR: [
        { authorId: userId },
        { author: { followers: { some: { followerId: userId } } } },
      ],
    },
    cursor,
    limit,
    userId,
  );
}

/** One user's posts, newest first. Pass viewerId to fill in likedByMe. */
export function getProfileFeed(
  authorId: string,
  cursor?: string | null,
  limit = FEED_PAGE_SIZE,
  viewerId: string | null = null,
): Promise<FeedPage> {
  return fetchPage({ authorId }, cursor, limit, viewerId);
}

/** Path of a post's own page, like /alice/status/<id>. */
export function postPath(post: { id: string; author: { username: string } }) {
  return `/${post.author.username}/status/${post.id}`;
}

/**
 * A single post by id, or null if it doesn't exist. When username is given,
 * the post must also belong to that user, so /bob/status/<alice's post> 404s.
 */
export async function getPost(
  id: string,
  viewerId: string | null = null,
  username?: string,
): Promise<FeedPost | null> {
  const row = await db.post.findFirst({
    where: username ? { id, author: { username } } : { id },
    select: postSelect(viewerId),
  });
  return row ? toFeedPost(row) : null;
}
