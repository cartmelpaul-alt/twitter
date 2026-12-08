// Sample users, follows and posts for local development: `npm run db:seed`.
import "dotenv/config";

import bcrypt from "bcryptjs";

import { db } from "../src/lib/db";

const users = [
  { username: "alice", displayName: "Alice", bio: "Writes code, drinks tea." },
  { username: "bob", displayName: "Bob", bio: "Mostly lurking." },
  { username: "carol", displayName: "Carol", bio: null },
];

async function main() {
  // Every sample account signs in with this password.
  const passwordHash = await bcrypt.hash("password123", 12);
  for (const u of users) {
    await db.user.upsert({
      where: { username: u.username },
      update: {},
      create: { ...u, email: `${u.username}@example.com`, passwordHash },
    });
  }
  const byName = Object.fromEntries(
    (
      await db.user.findMany({
        where: { username: { in: users.map((u) => u.username) } },
      })
    ).map((u) => [u.username, u.id]),
  );

  // alice follows bob; bob follows alice and carol.
  for (const [follower, following] of [
    ["alice", "bob"],
    ["bob", "alice"],
    ["bob", "carol"],
  ]) {
    await db.follow.upsert({
      where: {
        followerId_followingId: {
          followerId: byName[follower],
          followingId: byName[following],
        },
      },
      update: {},
      create: { followerId: byName[follower], followingId: byName[following] },
    });
  }

  if ((await db.post.count()) === 0) {
    const start = Date.now() - 60 * 60 * 1000;
    const data = Array.from({ length: 45 }, (_, i) => {
      const author = users[i % users.length].username;
      return {
        authorId: byName[author],
        content: `Post #${i + 1} from @${author}`,
        createdAt: new Date(start + i * 60 * 1000),
      };
    });
    await db.post.createMany({ data });
  }

  console.log("Seeded users:", users.map((u) => u.username).join(", "));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
