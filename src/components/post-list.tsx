import Link from "next/link";

import { LikeButton } from "@/components/like-button";
import { postPath, type FeedPage, type FeedPost } from "@/lib/feed";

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
  moreLabel = "Show older posts",
}: {
  page: FeedPage;
  basePath: string;
  emptyMessage: string;
  signedIn: boolean;
  moreLabel?: string;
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
            <PostItem post={post} signedIn={signedIn} />
          </li>
        ))}
      </ol>
      {page.nextCursor && (
        <Link
          href={`${basePath}?cursor=${page.nextCursor}`}
          className="block px-4 py-4 text-center text-sky-600 hover:bg-zinc-50 dark:hover:bg-zinc-900"
        >
          {moreLabel}
        </Link>
      )}
    </>
  );
}

/**
 * One post: author, timestamp, "Replying to" line, content, and reply and like
 * buttons. The timestamp links to the post's own page, like on Twitter.
 */
export function PostItem({
  post,
  signedIn,
  large = false,
}: {
  post: FeedPost;
  signedIn: boolean;
  large?: boolean;
}) {
  return (
    <article>
      <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
        <Link
          href={`/${post.author.username}`}
          className="font-bold hover:underline"
        >
          {post.author.displayName ?? post.author.username}
        </Link>
        <span className="text-zinc-500">@{post.author.username}</span>
        <span className="text-zinc-500">·</span>
        <Link href={postPath(post)} className="text-zinc-500 hover:underline">
          <time dateTime={post.createdAt.toISOString()}>
            {dateFormat.format(post.createdAt)}
          </time>
        </Link>
      </div>
      {post.parent && (
        <p className="text-sm text-zinc-500">
          Replying to{" "}
          <Link
            href={postPath(post.parent)}
            className="text-sky-600 hover:underline"
          >
            @{post.parent.author.username}
          </Link>
        </p>
      )}
      <p
        className={`mt-1 break-words whitespace-pre-wrap ${large ? "text-xl" : ""}`}
      >
        {post.content}
      </p>
      <div className="mt-2 flex items-center gap-10">
        <Link
          href={`${postPath(post)}#reply`}
          aria-label={`Reply (${post.replyCount} ${post.replyCount === 1 ? "reply" : "replies"})`}
          className="flex items-center gap-1 text-sm text-zinc-500 tabular-nums hover:text-sky-600"
        >
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          >
            <path d="M4 5h16v11H9l-5 4z" />
          </svg>
          {post.replyCount}
        </Link>
        <LikeButton
          postId={post.id}
          liked={post.likedByMe}
          count={post.likeCount}
          disabled={!signedIn}
        />
      </div>
    </article>
  );
}
