import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Composer } from "@/components/composer";
import { PostItem, PostList } from "@/components/post-list";
import { getPost, getReplies, postPath } from "@/lib/feed";
import { getCurrentUser } from "@/lib/session";

type Props = PageProps<"/[username]/status/[id]">;

export default function PostPage({ params, searchParams }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col border-x border-zinc-200 dark:border-zinc-800">
      <Suspense fallback={<PostSkeleton />}>
        <SinglePost params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function SinglePost({ params, searchParams }: Props) {
  const { username, id } = await params;
  const handle = decodeURIComponent(username).toLowerCase();
  const viewer = await getCurrentUser();
  const viewerId = viewer?.id ?? null;
  const post = await getPost(id, viewerId, handle);
  if (!post) notFound();

  const { cursor } = await searchParams;
  const [parent, replies] = await Promise.all([
    post.parent ? getPost(post.parent.id, viewerId) : Promise.resolve(null),
    getReplies(
      post.id,
      typeof cursor === "string" ? cursor : null,
      undefined,
      viewerId,
    ),
  ]);
  const path = postPath(post);

  return (
    <>
      <header className="flex items-center gap-4 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <Link
          href={parent ? postPath(parent) : `/${post.author.username}`}
          aria-label={
            parent
              ? "Back to the post this replies to"
              : `Back to @${post.author.username}`
          }
          className="rounded-full px-2 text-xl hover:bg-zinc-100 dark:hover:bg-zinc-900"
        >
          ←
        </Link>
        <h1 className="text-xl font-bold">Post</h1>
      </header>
      {parent && (
        <div className="border-l-2 border-zinc-200 px-4 pt-3 pb-1 dark:border-zinc-800">
          <PostItem post={parent} signedIn={viewer !== null} />
        </div>
      )}
      <div className="border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
        <PostItem post={post} signedIn={viewer !== null} large />
      </div>
      <section id="reply" aria-label="Reply">
        {viewer ? (
          <Composer replyTo={{ id: post.id, username: post.author.username }} />
        ) : (
          <p className="border-b border-zinc-200 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800">
            <Link href="/login" className="text-sky-600 hover:underline">
              Sign in
            </Link>{" "}
            to reply.
          </p>
        )}
      </section>
      <section aria-label="Replies">
        <PostList
          page={replies}
          basePath={path}
          emptyMessage="No replies yet."
          signedIn={viewer !== null}
          moreLabel="Show more replies"
        />
      </section>
    </>
  );
}

function PostSkeleton() {
  return (
    <section className="flex animate-pulse flex-col gap-3 p-4">
      <div className="h-4 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-6 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-6 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
    </section>
  );
}
