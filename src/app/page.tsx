import Link from "next/link";
import { Suspense } from "react";

import { Composer } from "@/components/composer";
import { FeedSkeleton } from "@/components/feed-skeleton";
import { PostList } from "@/components/post-list";
import { WhoToFollow } from "@/components/who-to-follow";
import { getHomeFeed } from "@/lib/feed";
import { getCurrentUser } from "@/lib/session";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col border-x border-zinc-200 dark:border-zinc-800">
      <header className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h1 className="text-xl font-bold">Home</h1>
      </header>
      <Suspense fallback={<FeedSkeleton />}>
        <HomeTimeline searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function HomeTimeline({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"];
}) {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <p className="p-8 text-center text-zinc-500">
        <Link href="/login" className="text-sky-600 underline">
          Log in
        </Link>{" "}
        or{" "}
        <Link href="/signup" className="text-sky-600 underline">
          sign up
        </Link>{" "}
        to post and see your timeline.
      </p>
    );
  }

  const { cursor } = await searchParams;
  const page = await getHomeFeed(
    user.id,
    typeof cursor === "string" ? cursor : null,
  );

  return (
    <>
      {!cursor && <Composer />}
      {!cursor && <WhoToFollow viewerId={user.id} />}
      <PostList
        page={page}
        basePath="/"
        signedIn
        emptyMessage="No posts yet. Write one, or follow some people."
      />
    </>
  );
}
