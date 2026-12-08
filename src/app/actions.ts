"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { validatePostContent } from "@/lib/post-content";
import { getCurrentUser } from "@/lib/session";
import * as social from "@/lib/social";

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

/** Follow or unfollow a user. `follow` is the desired end state. */
export async function setFollowing(
  targetUserId: string,
  follow: boolean,
): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Sign in to follow people.");

  const target = await db.user.findUnique({
    where: { id: targetUserId },
    select: { id: true, username: true },
  });
  if (!target) throw new Error("That account doesn't exist.");

  if (follow) await social.follow(user.id, target.id);
  else await social.unfollow(user.id, target.id);

  revalidatePath("/");
  revalidatePath(`/${user.username}`);
  revalidatePath(`/${target.username}`);
}

/** Like or unlike a post. `liked` is the desired end state. */
export async function setLiked(postId: string, liked: boolean): Promise<void> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Sign in to like posts.");

  const post = await db.post.findUnique({
    where: { id: postId },
    select: { author: { select: { username: true } } },
  });
  if (!post) throw new Error("That post doesn't exist.");

  if (liked) await social.like(user.id, postId);
  else await social.unlike(user.id, postId);

  revalidatePath("/");
  revalidatePath(`/${post.author.username}`);
}
