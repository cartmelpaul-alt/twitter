"use client";

import { useActionState } from "react";

import { updateProfile, type ProfileFormState } from "@/app/actions/profile";
import { buttonClass, FormField } from "@/components/form-field";

type Props = {
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
};

export function ProfileForm({ displayName, bio, avatarUrl }: Props) {
  const [state, action, pending] = useActionState<ProfileFormState, FormData>(
    updateProfile,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormField
        label="Name"
        name="displayName"
        maxLength={50}
        defaultValue={displayName ?? ""}
        errors={state.fieldErrors?.displayName}
      />
      <FormField
        label="Bio"
        name="bio"
        multiline
        maxLength={160}
        defaultValue={bio ?? ""}
        errors={state.fieldErrors?.bio}
      />
      <FormField
        label="Avatar URL"
        name="avatarUrl"
        type="url"
        placeholder="https://…"
        defaultValue={avatarUrl ?? ""}
        errors={state.fieldErrors?.avatarUrl}
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
