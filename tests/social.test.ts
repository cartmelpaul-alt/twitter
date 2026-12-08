// Integration tests: need DATABASE_URL pointing at a migrated database.
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";

import "dotenv/config";

import { db } from "@/lib/db";
import { getHomeFeed, getProfileFeed } from "@/lib/feed";
import {
  follow,
  isFollowing,
  like,
  SocialError,
  unfollow,
  unlike,
} from "@/lib/social";

const tag = `s${Date.now()}`;
const ids: Record<string, string> = {};
let postId = "";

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
  const post = await db.post.create({
    data: { authorId: ids.b, content: "hello" },
  });
  postId = post.id;
});

after(async () => {
  await db.user.deleteMany({ where: { username: { startsWith: tag } } });
  await db.$disconnect();
});

function counts(id: string) {
  return db.user.findUniqueOrThrow({
    where: { id },
    select: { _count: { select: { followers: true, following: true } } },
  });
}

describe("follows", () => {
  test("follow and unfollow update both counts and are idempotent", async () => {
    await follow(ids.a, ids.b);
    await follow(ids.a, ids.b);
    await follow(ids.c, ids.b);

    assert.equal(await isFollowing(ids.a, ids.b), true);
    assert.equal(await isFollowing(ids.b, ids.a), false);
    assert.deepEqual((await counts(ids.b))._count, {
      followers: 2,
      following: 0,
    });
    assert.deepEqual((await counts(ids.a))._count, {
      followers: 0,
      following: 1,
    });

    await unfollow(ids.a, ids.b);
    await unfollow(ids.a, ids.b);
    assert.equal(await isFollowing(ids.a, ids.b), false);
    assert.equal((await counts(ids.b))._count.followers, 1);
  });

  test("can't follow yourself", async () => {
    await assert.rejects(follow(ids.a, ids.a), SocialError);
    assert.equal(await isFollowing(ids.a, ids.a), false);
  });

  test("following someone puts their posts in your home feed", async () => {
    assert.equal((await getHomeFeed(ids.a)).posts.length, 0);
    await follow(ids.a, ids.b);
    assert.deepEqual(
      (await getHomeFeed(ids.a)).posts.map((p) => p.id),
      [postId],
    );
    await unfollow(ids.a, ids.b);
    assert.equal((await getHomeFeed(ids.a)).posts.length, 0);
  });
});

describe("likes", () => {
  async function view(viewerId: string | null) {
    const [post] = (await getProfileFeed(ids.b, null, 20, viewerId)).posts;
    return { count: post.likeCount, mine: post.likedByMe };
  }

  test("like and unlike update the count and are idempotent", async () => {
    assert.deepEqual(await view(ids.a), { count: 0, mine: false });

    await like(ids.a, postId);
    await like(ids.a, postId);
    await like(ids.c, postId);
    assert.deepEqual(await view(ids.a), { count: 2, mine: true });
    assert.deepEqual(await view(ids.b), { count: 2, mine: false });
    assert.deepEqual(await view(null), { count: 2, mine: false });

    await unlike(ids.a, postId);
    await unlike(ids.a, postId);
    assert.deepEqual(await view(ids.a), { count: 1, mine: false });
    assert.deepEqual(await view(ids.c), { count: 1, mine: true });
  });

  test("home feed reports the viewer's own likes", async () => {
    await like(ids.b, postId);
    const [post] = (await getHomeFeed(ids.b)).posts;
    assert.equal(post.likedByMe, true);
    assert.equal(post.likeCount, 2);
  });
});
