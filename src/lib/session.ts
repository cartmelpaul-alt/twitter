import { cookies } from "next/headers";

import { db } from "@/lib/db";

export type CurrentUser = { id: string; username: string };

/** Cookie used by the development-only sign-in at /dev/login. */
export const DEV_USER_COOKIE = "dev_user";

/**
 * Returns the signed-in user, or null.
 *
 * Placeholder until real auth lands: in development it reads the username
 * stored by /dev/login. Swap the body for the auth library's session lookup;
 * callers only depend on this signature.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  if (process.env.NODE_ENV === "production") return null;

  const username = (await cookies()).get(DEV_USER_COOKIE)?.value;
  if (!username) return null;

  return db.user.findUnique({
    where: { username },
    select: { id: true, username: true },
  });
}
