// Integration tests: need DATABASE_URL pointing at a migrated database.
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import "dotenv/config";

import { db } from "@/lib/db";
import { getPost, getProfileFeed, getReplies } from "@/lib/feed";

const tag = `r${Date.now()}`;
const ids: Record<string, string> = {};
let parentId = "";
const replyIds: string[] = [];

before(async () => {
  for (const name of ["op", "replier"]) {
    const u = await db.user.create({
      data: {
        username: `${tag}_${name}`,
        email: `${tag}_${name}@example.com`,
        passwordHash: "x",
      },
    });
    ids[name] = u.id;
  }
  const parent = await db.post.create({
    data: { authorId: ids.op, content: "original" },
  });
  parentId = parent.id;

  // Five replies; two share a timestamp to exercise the id tie-breaker.
  const base = new Date("2026-02-01T00:00:00Z").getTime();
  for (let i = 0; i < 5; i++) {
    const reply = await db.post.create({
      data: {
        authorId: i % 2 ? ids.op : ids.replier,
        content: `reply ${i}`,
        parentId,
        createdAt: new Date(base + Math.min(i, 3) * 1000),
      },
    });
    replyIds.push(reply.id);
  }
});

after(async () => {
  await db.user.deleteMany({ where: { username: { startsWith: tag } } });
  await db.$disconnect();
});

describe("replies", () => {
  test("are listed oldest first, across pages with no gaps", async () => {
    const seen: string[] = [];
    let cursor: string | null = null;
    do {
      const page = await getReplies(parentId, cursor, 2);
      seen.push(...page.posts.map((p) => p.id));
      cursor = page.nextCursor;
    } while (cursor);

    const all = await getReplies(parentId, null, 100);
    assert.deepEqual(
      seen,
      all.posts.map((p) => p.id),
    );
    assert.equal(all.posts.length, 5);
    assert.deepEqual(new Set(seen), new Set(replyIds));
    for (let i = 1; i < all.posts.length; i++) {
      assert.ok(all.posts[i - 1].createdAt <= all.posts[i].createdAt);
    }
    assert.equal(all.nextCursor, null);
  });

  test("the parent counts its replies", async () => {
    const parent = await getPost(parentId);
    assert.equal(parent?.replyCount, 5);
    assert.equal(parent?.parent, null);
  });

  test("a reply knows who it is replying to", async () => {
    const reply = await getPost(replyIds[0]);
    assert.equal(reply?.parent?.id, parentId);
    assert.equal(reply?.parent?.author.username, `${tag}_op`);
    assert.equal(reply?.replyCount, 0);
  });

  test("replies also appear in their author's profile feed", async () => {
    const page = await getProfileFeed(ids.replier, null, 100);
    assert.equal(page.posts.length, 3);
    assert.ok(page.posts.every((p) => p.parent?.id === parentId));
  });

  test("deleting the parent keeps the replies as standalone posts", async () => {
    await db.post.delete({ where: { id: parentId } });
    const reply = await getPost(replyIds[0]);
    assert.ok(reply);
    assert.equal(reply.parent, null);
  });
});
