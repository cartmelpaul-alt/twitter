"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { z } from "zod";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { profileSchema, type FieldErrors } from "@/lib/validation";

export type ProfileFormState = { fieldErrors?: FieldErrors };

export async function updateProfile(
  _prev: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({
    displayName: formData.get("displayName") ?? "",
    bio: formData.get("bio") ?? "",
    avatarUrl: formData.get("avatarUrl") ?? "",
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  await db.user.update({ where: { id: user.id }, data: parsed.data });
  revalidatePath(`/${user.username}`);
  redirect(`/${user.username}`);
}
