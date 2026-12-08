"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { validatePostContent } from "@/lib/post-content";
import { getCurrentUser } from "@/lib/session";

export type ComposeState = { error: string | null; postedAt: number | null };

export async function createPost(
  _prev: ComposeState,
  formData: FormData,
): Promise<ComposeState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in to post.", postedAt: null };

  const result = validatePostContent(formData.get("content"));
  if (!result.ok) return { error: result.error, postedAt: null };

  await db.post.create({
    data: { content: result.content, authorId: user.id },
  });

  revalidatePath("/");
  revalidatePath(`/${user.username}`);
  return { error: null, postedAt: Date.now() };
}
