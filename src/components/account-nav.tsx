import Link from "next/link";

import { logOut } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/session";

/** Top-right account links. Reads the session, so render it inside <Suspense>. */
export async function AccountNav() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex gap-3 text-sm font-bold">
        <Link href="/login" className="hover:underline">
          Log in
        </Link>
        <Link href="/signup" className="text-sky-600 hover:underline">
          Sign up
        </Link>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-3 text-sm">
      <Link href={`/${user.username}`} className="font-bold hover:underline">
        @{user.username}
      </Link>
      <form action={logOut}>
        <button type="submit" className="text-zinc-500 hover:underline">
          Log out
        </button>
      </form>
    </div>
  );
}
