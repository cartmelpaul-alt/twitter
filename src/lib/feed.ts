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

const postSelect = {
  id: true,
  content: true,
  createdAt: true,
  author: { select: { id: true, username: true, displayName: true } },
} satisfies Prisma.PostSelect;

export type FeedPost = Prisma.PostGetPayload<{ select: typeof postSelect }>;

export type FeedPage = { posts: FeedPost[]; nextCursor: string | null };

async function fetchPage(
  where: Prisma.PostWhereInput,
  cursor: string | null | undefined,
  limit: number,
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
    select: postSelect,
  });

  const hasMore = rows.length > limit;
  const posts = hasMore ? rows.slice(0, limit) : rows;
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
  );
}

/** One user's posts, newest first. */
export function getProfileFeed(
  authorId: string,
  cursor?: string | null,
  limit = FEED_PAGE_SIZE,
): Promise<FeedPage> {
  return fetchPage({ authorId }, cursor, limit);
}
