import { db } from "@/lib/db";

/**
 * Follow and like writes. Each one is idempotent: following someone you
 * already follow, or unliking a post you never liked, is a no-op. That keeps
 * double-clicks and replayed form submissions harmless.
 */

export class SocialError extends Error {}

export async function follow(followerId: string, followingId: string) {
  if (followerId === followingId) {
    throw new SocialError("You can't follow yourself.");
  }
  await db.follow.createMany({
    data: { followerId, followingId },
    skipDuplicates: true,
  });
}

export async function unfollow(followerId: string, followingId: string) {
  await db.follow.deleteMany({ where: { followerId, followingId } });
}

export async function isFollowing(followerId: string, followingId: string) {
  const row = await db.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
    select: { followerId: true },
  });
  return row !== null;
}

export async function like(userId: string, postId: string) {
  await db.like.createMany({
    data: { userId, postId },
    skipDuplicates: true,
  });
}

export async function unlike(userId: string, postId: string) {
  await db.like.deleteMany({ where: { userId, postId } });
}
