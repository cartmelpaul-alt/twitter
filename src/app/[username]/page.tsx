import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/components/avatar";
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
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Profile({ params, searchParams }: PageProps<"/[username]">) {
  const { username } = await params;
  const [user, viewer] = await Promise.all([
    db.user.findUnique({
      where: { username: decodeURIComponent(username).toLowerCase() },
      select: {
        id: true,
        username: true,
        displayName: true,
        bio: true,
        avatarUrl: true,
        createdAt: true,
        _count: { select: { posts: true, followers: true, following: true } },
      },
    }),
    getCurrentUser(),
  ]);
  if (!user) notFound();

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

  const joined = user.createdAt.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <section className="flex flex-col gap-4 border-b border-zinc-200 p-4 dark:border-zinc-800">
        <div className="flex items-start justify-between">
          <Avatar
            username={user.username}
            avatarUrl={user.avatarUrl}
            size={96}
          />
          {viewer?.id === user.id ? (
            <Link
              href="/settings/profile"
              className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-bold hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Edit profile
            </Link>
          ) : viewerFollows !== null ? (
            <FollowButton userId={user.id} following={viewerFollows} />
          ) : null}
        </div>
        <div>
          <h1 className="text-xl font-bold">
            {user.displayName ?? user.username}
          </h1>
          <p className="text-zinc-500">@{user.username}</p>
        </div>
        {user.bio ? <p className="whitespace-pre-wrap">{user.bio}</p> : null}
        <p className="text-sm text-zinc-500">Joined {joined}</p>
        <div className="flex gap-4 text-sm">
          <span>
            <strong>{user._count.following}</strong>{" "}
            <span className="text-zinc-500">Following</span>
          </span>
          <span>
            <strong>{user._count.followers}</strong>{" "}
            <span className="text-zinc-500">Followers</span>
          </span>
          <span>
            <strong>{user._count.posts}</strong>{" "}
            <span className="text-zinc-500">Posts</span>
          </span>
        </div>
      </section>
      <PostList
        page={page}
        basePath={`/${user.username}`}
        emptyMessage={`@${user.username} hasn't posted yet.`}
        signedIn={viewer !== null}
      />
    </>
  );
}

function ProfileSkeleton() {
  return (
    <section className="flex animate-pulse flex-col gap-4 p-4">
      <div className="size-24 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-5 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
    </section>
  );
}
