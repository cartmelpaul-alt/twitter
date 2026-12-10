"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { postPath } from "@/lib/feed";
import { validatePostContent } from "@/lib/post-content";
import { getCurrentUser } from "@/lib/session";

export type ComposeState = { error: string | null; postedAt: number | null };

/**
 * Creates a post. When the form has a non-empty `parentId`, the post is a
 * reply to that post.
 */
export async function createPost(
  _prev: ComposeState,
  formData: FormData,
): Promise<ComposeState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in to post.", postedAt: null };

  const result = validatePostContent(formData.get("content"));
  if (!result.ok) return { error: result.error, postedAt: null };

  const rawParentId = formData.get("parentId");
  const parentId =
    typeof rawParentId === "string" && rawParentId ? rawParentId : null;
  const parent = parentId
    ? await db.post.findUnique({
        where: { id: parentId },
        select: { id: true, author: { select: { username: true } } },
      })
    : null;
  if (parentId && !parent) {
    return { error: "That post no longer exists.", postedAt: null };
  }

  await db.post.create({
    data: {
      content: result.content,
      authorId: user.id,
      parentId: parent?.id ?? null,
    },
  });

  revalidatePath("/");
  revalidatePath(`/${user.username}`);
  if (parent) {
    revalidatePath(postPath(parent));
    revalidatePath(`/${parent.author.username}`);
  }
  return { error: null, postedAt: Date.now() };
}
