import Link from "next/link";

import { Avatar } from "@/components/avatar";
import { FollowButton } from "@/components/follow-button";
import type { PersonSummary } from "@/lib/people";

/** A list of people with follow buttons (buttons only when signed in). */
export function PeopleList({
  people,
  signedIn,
  showBio = true,
}: {
  people: PersonSummary[];
  signedIn: boolean;
  showBio?: boolean;
}) {
  return (
    <ul>
      {people.map((person) => (
        <li
          key={person.id}
          className="flex items-start gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800"
        >
          <Link href={`/${person.username}`} className="shrink-0">
            <Avatar
              username={person.username}
              avatarUrl={person.avatarUrl}
              size={40}
            />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/${person.username}`}
              className="block truncate font-bold hover:underline"
            >
              {person.displayName ?? person.username}
            </Link>
            <p className="truncate text-sm text-zinc-500">@{person.username}</p>
            {showBio && person.bio ? (
              <p className="mt-1 text-sm whitespace-pre-wrap">{person.bio}</p>
            ) : null}
          </div>
          {signedIn ? (
            <FollowButton userId={person.id} following={person.following} />
          ) : null}
        </li>
      ))}
    </ul>
  );
}
