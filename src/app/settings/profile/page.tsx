import type { Metadata } from "next";
import { Suspense } from "react";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Edit profile" };

export default function EditProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 p-8">
      <h1 className="text-2xl font-bold">Edit profile</h1>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <EditProfile />
      </Suspense>
    </main>
  );
}

async function EditProfile() {
  const { id } = await requireUser();
  const user = await db.user.findUniqueOrThrow({
    where: { id },
    select: { displayName: true, bio: true, avatarUrl: true },
  });
  return <ProfileForm {...user} />;
}
