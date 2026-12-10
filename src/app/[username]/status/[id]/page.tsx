import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PostItem } from "@/components/post-list";
import { getPost } from "@/lib/feed";
import { getCurrentUser } from "@/lib/session";

export default function PostPage({
  params,
}: PageProps<"/[username]/status/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col border-x border-zinc-200 dark:border-zinc-800">
      <Suspense fallback={<PostSkeleton />}>
        <SinglePost params={params} />
      </Suspense>
    </main>
  );
}

async function SinglePost({
  params,
}: {
  params: PageProps<"/[username]/status/[id]">["params"];
}) {
  const { username, id } = await params;
  const handle = decodeURIComponent(username).toLowerCase();
  const viewer = await getCurrentUser();
  const post = await getPost(id, viewer?.id ?? null, handle);
  if (!post) notFound();

  return (
    <>
      <header className="flex items-center gap-4 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <Link
          href={`/${post.author.username}`}
          aria-label={`Back to @${post.author.username}`}
          className="rounded-full px-2 text-xl hover:bg-zinc-100 dark:hover:bg-zinc-900"
        >
          ←
        </Link>
        <h1 className="text-xl font-bold">Post</h1>
      </header>
      <div className="border-b border-zinc-200 px-4 py-4 dark:border-zinc-800">
        <PostItem post={post} signedIn={viewer !== null} large />
      </div>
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
