import type { Metadata } from "next";
import Link from "next/link";

import { LogInForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LogInPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">Log in</h1>
      <LogInForm />
      <p className="text-sm text-zinc-500">
        New here?{" "}
        <Link href="/signup" className="text-sky-600 hover:underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}
