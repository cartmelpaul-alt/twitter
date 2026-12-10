// Integration tests: need DATABASE_URL pointing at a migrated database.
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import "dotenv/config";

import { db } from "@/lib/db";
import { listPeople } from "@/lib/people";
import { follow } from "@/lib/social";

const tag = `p${Date.now()}`;
const ids: Record<string, string> = {};

before(async () => {
  for (const name of ["a", "b", "c"]) {
    const u = await db.user.create({
      data: {
        username: `${tag}_${name}`,
        email: `${tag}_${name}@example.com`,
        passwordHash: "x",
      },
    });
    ids[name] = u.id;
  }
  await follow(ids.a, ids.b);
});

after(async () => {
  await db.user.deleteMany({ where: { username: { startsWith: tag } } });
  await db.$disconnect();
});

/** Only the users this test created, in the order listPeople returned them. */
function ours(people: Awaited<ReturnType<typeof listPeople>>) {
  return people.filter((p) => p.username.startsWith(tag));
}

describe("listPeople", () => {
  test("excludes the viewer and marks who they follow", async () => {
    const people = ours(await listPeople({ viewerId: ids.a, limit: 1000 }));
    assert.deepEqual(
      people.map((p) => [p.id, p.following]),
      [
        [ids.b, true],
        [ids.c, false],
      ],
    );
  });

  test("onlyNotFollowed skips people the viewer already follows", async () => {
    const people = ours(
      await listPeople({ viewerId: ids.a, limit: 1000, onlyNotFollowed: true }),
    );
    assert.deepEqual(
      people.map((p) => p.id),
      [ids.c],
    );
  });

  test("signed out lists everyone, following nobody", async () => {
    const people = ours(await listPeople({ viewerId: null, limit: 1000 }));
    assert.equal(people.length, 3);
    assert.ok(people.every((p) => !p.following));
  });
});
