// Integration tests: need DATABASE_URL pointing at a migrated database.
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import "dotenv/config";

import { db } from "@/lib/db";
import {
  decodeCursor,
  encodeCursor,
  getHomeFeed,
  getPost,
  getProfileFeed,
  postPath,
} from "@/lib/feed";

const tag = `t${Date.now()}`;
const ids: Record<string, string> = {};

before(async () => {
  for (const name of ["me", "friend", "stranger"]) {
    const u = await db.user.create({
      data: {
        username: `${tag}_${name}`,
        email: `${tag}_${name}@example.com`,
        passwordHash: "x",
      },
    });
    ids[name] = u.id;
  }
  await db.follow.create({
    data: { followerId: ids.me, followingId: ids.friend },
  });

  // 25 posts, round-robin across the three users. Several share a timestamp
  // to exercise the id tie-breaker.
  const base = new Date("2026-01-01T00:00:00Z").getTime();
  const authors = ["me", "friend", "stranger"];
  await db.post.createMany({
    data: Array.from({ length: 25 }, (_, i) => ({
      authorId: ids[authors[i % 3]],
      content: `post ${i}`,
      createdAt: new Date(base + Math.floor(i / 2) * 1000),
    })),
  });
});

after(async () => {
  await db.user.deleteMany({ where: { username: { startsWith: tag } } });
  await db.$disconnect();
});

describe("cursor", () => {
  test("round-trips", () => {
    const c = { createdAt: new Date("2026-01-01T00:00:00.123Z"), id: "abc" };
    assert.deepEqual(decodeCursor(encodeCursor(c)), c);
  });
  test("rejects garbage", () => {
    assert.equal(decodeCursor("not-a-cursor"), null);
    assert.equal(decodeCursor(""), null);
    assert.equal(decodeCursor(undefined), null);
  });
});

describe("home feed", () => {
  test("has own and followed posts, never strangers', across pages with no gaps", async () => {
    const seen: string[] = [];
    let cursor: string | null = null;
    let pages = 0;
    do {
      const page = await getHomeFeed(ids.me, cursor, 5);
      for (const p of page.posts) {
        assert.ok([ids.me, ids.friend].includes(p.author.id));
        seen.push(p.id);
      }
      cursor = page.nextCursor;
      pages++;
    } while (cursor);

    // 25 posts round-robin: me gets 9, friend 8, stranger 8.
    assert.equal(seen.length, 17);
    assert.equal(new Set(seen).size, 17);
    assert.equal(pages, 4);

    const all = await getHomeFeed(ids.me, null, 100);
    assert.deepEqual(
      all.posts.map((p) => p.id),
      seen,
    );
    for (let i = 1; i < all.posts.length; i++) {
      assert.ok(all.posts[i - 1].createdAt >= all.posts[i].createdAt);
    }
    assert.equal(all.nextCursor, null);
  });

  test("a user who follows nobody sees only their own posts", async () => {
    const page = await getHomeFeed(ids.stranger, null, 100);
    assert.equal(page.posts.length, 8);
    assert.ok(page.posts.every((p) => p.author.id === ids.stranger));
  });
});

describe("profile feed", () => {
  test("shows only that user's posts", async () => {
    const page = await getProfileFeed(ids.friend, null, 100);
    assert.equal(page.posts.length, 8);
    assert.ok(page.posts.every((p) => p.author.id === ids.friend));
  });
});

describe("single post", () => {
  test("finds a post by id, checking the author's username", async () => {
    const [first] = (await getProfileFeed(ids.friend, null, 1)).posts;
    const post = await getPost(first.id, ids.me, `${tag}_friend`);
    assert.equal(post?.id, first.id);
    assert.equal(post?.author.id, ids.friend);
    assert.equal(postPath(first), `/${tag}_friend/status/${first.id}`);
  });

  test("returns null for the wrong author or a missing id", async () => {
    const [first] = (await getProfileFeed(ids.friend, null, 1)).posts;
    assert.equal(await getPost(first.id, null, `${tag}_me`), null);
    assert.equal(await getPost("does-not-exist"), null);
  });
});
