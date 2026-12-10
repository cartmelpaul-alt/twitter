"use server";

import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import * as social from "@/lib/social";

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
  revalidatePath("/explore");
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
  revalidatePath(`/${post.author.username}/status/${postId}`);
}
