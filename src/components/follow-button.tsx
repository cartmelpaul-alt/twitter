"use client";

import { useOptimistic, useTransition } from "react";

import { setFollowing } from "@/app/actions/social";

export function FollowButton({
  userId,
  following,
}: {
  userId: string;
  following: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(following);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !optimistic;
    startTransition(async () => {
      setOptimistic(next);
      await setFollowing(userId, next);
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={optimistic}
      className={
        optimistic
          ? "group rounded-full border border-zinc-300 px-4 py-1.5 font-bold hover:border-red-300 hover:text-red-600 dark:border-zinc-700"
          : "rounded-full bg-zinc-900 px-4 py-1.5 font-bold text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900"
      }
    >
      {optimistic ? (
        <>
          <span className="group-hover:hidden">Following</span>
          <span className="hidden group-hover:inline">Unfollow</span>
        </>
      ) : (
        "Follow"
      )}
    </button>
  );
}
