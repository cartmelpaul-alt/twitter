import Link from "next/link";

import { LikeButton } from "@/components/like-button";
import type { FeedPage } from "@/lib/feed";

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function PostList({
  page,
  basePath,
  emptyMessage,
  signedIn,
}: {
  page: FeedPage;
  basePath: string;
  emptyMessage: string;
  signedIn: boolean;
}) {
  if (page.posts.length === 0) {
    return <p className="p-8 text-center text-zinc-500">{emptyMessage}</p>;
  }

  return (
    <>
      <ol>
        {page.posts.map((post) => (
          <li
            key={post.id}
            className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800"
          >
            <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
              <Link
                href={`/${post.author.username}`}
                className="font-bold hover:underline"
              >
                {post.author.displayName ?? post.author.username}
              </Link>
              <span className="text-zinc-500">@{post.author.username}</span>
              <time
                dateTime={post.createdAt.toISOString()}
                className="text-zinc-500"
              >
                · {dateFormat.format(post.createdAt)}
              </time>
            </div>
            <p className="mt-1 break-words whitespace-pre-wrap">
              {post.content}
            </p>
            <LikeButton
              postId={post.id}
              liked={post.likedByMe}
              count={post.likeCount}
              disabled={!signedIn}
            />
          </li>
        ))}
      </ol>
      {page.nextCursor && (
        <Link
          href={`${basePath}?cursor=${page.nextCursor}`}
          className="block px-4 py-4 text-center text-sky-600 hover:bg-zinc-50 dark:hover:bg-zinc-900"
        >
          Show older posts
        </Link>
      )}
    </>
  );
}
