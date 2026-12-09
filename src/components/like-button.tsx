"use client";

import { useOptimistic, useTransition } from "react";

import { setLiked } from "@/app/actions/social";

type LikeState = { liked: boolean; count: number };

export function LikeButton({
  postId,
  liked,
  count,
  disabled = false,
}: {
  postId: string;
  liked: boolean;
  count: number;
  disabled?: boolean;
}) {
  const [state, setOptimistic] = useOptimistic<LikeState, boolean>(
    { liked, count },
    (current, next) =>
      current.liked === next
        ? current
        : { liked: next, count: current.count + (next ? 1 : -1) },
  );
  const [, startTransition] = useTransition();

  function toggle() {
    const next = !state.liked;
    startTransition(async () => {
      setOptimistic(next);
      await setLiked(postId, next);
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-pressed={state.liked}
      aria-label={state.liked ? "Unlike" : "Like"}
      title={disabled ? "Sign in to like posts" : undefined}
      className={`group mt-2 flex items-center gap-1 text-sm tabular-nums disabled:cursor-not-allowed disabled:opacity-60 ${state.liked ? "text-pink-600" : "text-zinc-500 enabled:hover:text-pink-600"}`}
    >
      <span aria-hidden className="text-base leading-none">
        {state.liked ? "♥" : "♡"}
      </span>
      {state.count}
    </button>
  );
}
