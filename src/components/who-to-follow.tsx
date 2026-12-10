import Link from "next/link";

import { PeopleList } from "@/components/people-list";
import { listPeople } from "@/lib/people";

/** A few people the viewer doesn't follow yet, with a link to see everyone. */
export async function WhoToFollow({ viewerId }: { viewerId: string }) {
  const people = await listPeople({
    viewerId,
    limit: 3,
    onlyNotFollowed: true,
  });
  if (people.length === 0) return null;

  return (
    <section
      aria-labelledby="who-to-follow"
      className="border-b-4 border-zinc-200 dark:border-zinc-800"
    >
      <h2
        id="who-to-follow"
        className="border-b border-zinc-200 px-4 pt-3 pb-2 font-bold dark:border-zinc-800"
      >
        Who to follow
      </h2>
      <PeopleList people={people} signedIn showBio={false} />
      <Link
        href="/explore"
        className="block px-4 py-3 text-sm text-sky-600 hover:bg-zinc-50 dark:hover:bg-zinc-900"
      >
        Show more
      </Link>
    </section>
  );
}
