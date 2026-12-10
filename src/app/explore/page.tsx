import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { FeedSkeleton } from "@/components/feed-skeleton";
import { PeopleList } from "@/components/people-list";
import { listPeople } from "@/lib/people";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = { title: "Explore · Twitter clone" };

const EXPLORE_LIMIT = 100;

export default function ExplorePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col border-x border-zinc-200 dark:border-zinc-800">
      <header className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h1 className="text-xl font-bold">Explore people</h1>
      </header>
      <Suspense fallback={<FeedSkeleton />}>
        <People />
      </Suspense>
    </main>
  );
}

async function People() {
  const viewer = await getCurrentUser();
  const people = await listPeople({
    viewerId: viewer?.id ?? null,
    limit: EXPLORE_LIMIT,
  });

  if (people.length === 0) {
    return (
      <p className="p-8 text-center text-zinc-500">
        Nobody else has signed up yet.
      </p>
    );
  }

  return (
    <>
      {!viewer ? (
        <p className="border-b border-zinc-200 px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800">
          <Link href="/login" className="text-sky-600 underline">
            Log in
          </Link>{" "}
          to follow people.
        </p>
      ) : null}
      <PeopleList people={people} signedIn={viewer !== null} />
    </>
  );
}
