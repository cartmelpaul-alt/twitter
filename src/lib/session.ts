import "server-only";

import { io } from "next/cache";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";

export type CurrentUser = { id: string; username: string };

/**
 * The signed-in user, or null. Reads the session cookie, so with Cache
 * Components any component that calls it must sit inside a <Suspense>.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Auth.js reads crypto while setting up, which Cache Components treats as
  // request-time work; io() keeps it out of the prerendered shell.
  await io();
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  // Look the user up so a renamed or deleted account is reflected at once.
  return db.user.findUnique({
    where: { id },
    select: { id: true, username: true },
  });
}

/** Like getCurrentUser, but sends signed-out visitors to /login. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
