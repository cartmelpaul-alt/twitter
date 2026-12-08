import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FeedSkeleton } from "@/components/feed-skeleton";
import { FollowButton } from "@/components/follow-button";
import { PostList } from "@/components/post-list";
import { db } from "@/lib/db";
import { getProfileFeed } from "@/lib/feed";
import { getCurrentUser } from "@/lib/session";
import { isFollowing } from "@/lib/social";

export default function ProfilePage({
  params,
  searchParams,
}: PageProps<"/[username]">) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col border-x border-zinc-200 dark:border-zinc-800">
      <Suspense fallback={<FeedSkeleton />}>
        <Profile params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Profile({ params, searchParams }: PageProps<"/[username]">) {
  const { username } = await params;
  const user = await db.user.findUnique({
    where: { username: decodeURIComponent(username) },
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      _count: { select: { posts: true, followers: true, following: true } },
    },
  });
  if (!user) notFound();

  const viewer = await getCurrentUser();
  const { cursor } = await searchParams;
  const [page, viewerFollows] = await Promise.all([
    getProfileFeed(
      user.id,
      typeof cursor === "string" ? cursor : null,
      undefined,
      viewer?.id ?? null,
    ),
    viewer && viewer.id !== user.id
      ? isFollowing(viewer.id, user.id)
      : Promise.resolve(null),
  ]);

  return (
    <>
      <header className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <Link href="/" className="text-sm text-sky-600 hover:underline">
          ← Home
        </Link>
        <div className="mt-1 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold">
              {user.displayName ?? user.username}
            </h1>
            <p className="text-zinc-500">@{user.username}</p>
          </div>
          {viewerFollows !== null && (
            <FollowButton userId={user.id} following={viewerFollows} />
          )}
        </div>
        {user.bio && <p className="mt-2">{user.bio}</p>}
        <p className="mt-2 flex gap-4 text-sm text-zinc-500">
          <span>
            <b className="text-zinc-900 dark:text-zinc-100">
              {user._count.posts}
            </b>{" "}
            posts
          </span>
          <span>
            <b className="text-zinc-900 dark:text-zinc-100">
              {user._count.following}
            </b>{" "}
            following
          </span>
          <span>
            <b className="text-zinc-900 dark:text-zinc-100">
              {user._count.followers}
            </b>{" "}
            followers
          </span>
        </p>
      </header>
      <PostList
        page={page}
        basePath={`/${user.username}`}
        emptyMessage={`@${user.username} hasn't posted yet.`}
        signedIn={viewer !== null}
      />
    </>
  );
}
