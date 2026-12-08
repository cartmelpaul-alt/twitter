import { NextResponse, type NextRequest } from "next/server";

import { db } from "@/lib/db";
import { DEV_USER_COOKIE } from "@/lib/session";

/**
 * Development-only stand-in for sign-in, until real auth lands.
 *   /dev/login               lists users
 *   /dev/login?as=alice      signs in as alice
 *   /dev/login?as=           signs out
 */
export async function GET(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }

  const as = request.nextUrl.searchParams.get("as");
  if (as === null) {
    const users = await db.user.findMany({
      select: { username: true },
      orderBy: { username: "asc" },
      take: 100,
    });
    const links = users
      .map(
        (u) =>
          `<li><a href="?as=${encodeURIComponent(u.username)}">${escapeHtml(u.username)}</a></li>`,
      )
      .join("");
    return new NextResponse(
      `<!doctype html><title>Dev sign-in</title><h1>Sign in as</h1><ul>${links}</ul><p><a href="?as=">Sign out</a></p><p>No users? Run <code>npm run db:seed</code>.</p>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }

  const response = NextResponse.redirect(new URL("/", request.url));
  if (as)
    response.cookies.set(DEV_USER_COOKIE, as, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  else response.cookies.delete(DEV_USER_COOKIE);
  return response;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
