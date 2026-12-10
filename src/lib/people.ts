import { db } from "@/lib/db";

export type PersonSummary = {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  /** Whether the viewer follows this person. Always false when signed out. */
  following: boolean;
};

/**
 * People to show on the Explore page and in "Who to follow".
 *
 * Never includes the viewer. With `onlyNotFollowed`, also skips everyone the
 * viewer already follows. Most-followed people come first, then newest.
 */
export async function listPeople({
  viewerId,
  limit,
  onlyNotFollowed = false,
}: {
  viewerId: string | null;
  limit: number;
  onlyNotFollowed?: boolean;
}): Promise<PersonSummary[]> {
  const users = await db.user.findMany({
    where: viewerId
      ? {
          id: { not: viewerId },
          ...(onlyNotFollowed
            ? { followers: { none: { followerId: viewerId } } }
            : {}),
        }
      : undefined,
    orderBy: [
      { followers: { _count: "desc" } },
      { createdAt: "desc" },
      { id: "asc" },
    ],
    take: limit,
    select: {
      id: true,
      username: true,
      displayName: true,
      bio: true,
      avatarUrl: true,
      followers: viewerId
        ? { where: { followerId: viewerId }, select: { followerId: true } }
        : false,
    },
  });

  return users.map(({ followers, ...user }) => ({
    ...user,
    following: Array.isArray(followers) && followers.length > 0,
  }));
}
