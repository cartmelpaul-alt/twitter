"use client";

import { useActionState, useState } from "react";

import { createPost, type ComposeState } from "@/app/actions/posts";
import { MAX_POST_LENGTH, postLength } from "@/lib/post-content";

const initialState: ComposeState = { error: null, postedAt: null };

export function Composer() {
  const [state, formAction, pending] = useActionState(createPost, initialState);
  const [content, setContent] = useState("");
  const [clearedFor, setClearedFor] = useState<number | null>(null);

  // Clear the box once per successful post.
  if (state.postedAt !== null && state.postedAt !== clearedFor) {
    setClearedFor(state.postedAt);
    setContent("");
  }

  const length = postLength(content);
  const remaining = MAX_POST_LENGTH - length;
  const blank = content.trim().length === 0;

  return (
    <form
      action={formAction}
      className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800"
    >
      <label htmlFor="compose" className="sr-only">
        What&apos;s happening?
      </label>
      <textarea
        id="compose"
        name="content"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's happening?"
        rows={3}
        className="w-full resize-none bg-transparent text-lg outline-none placeholder:text-zinc-500"
      />
      <div className="flex items-center justify-end gap-3">
        {state.error && (
          <p role="alert" className="mr-auto text-sm text-red-600">
            {state.error}
          </p>
        )}
        <span
          aria-live="polite"
          className={`text-sm tabular-nums ${remaining < 0 ? "text-red-600" : remaining <= 20 ? "text-amber-600" : "text-zinc-500"}`}
        >
          {remaining}
        </span>
        <button
          type="submit"
          disabled={pending || blank || remaining < 0}
          className="rounded-full bg-sky-500 px-4 py-1.5 font-bold text-white disabled:opacity-50"
        >
          {pending ? "Posting…" : "Post"}
        </button>
      </div>
    </form>
  );
}
