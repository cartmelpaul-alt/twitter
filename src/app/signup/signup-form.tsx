"use client";

import { useActionState } from "react";

import { signUp, type AuthFormState } from "@/app/actions/auth";
import { buttonClass, FormField } from "@/components/form-field";

export function SignUpForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    signUp,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormField
        label="Username"
        name="username"
        autoComplete="username"
        required
        defaultValue={state.values?.username}
        errors={state.fieldErrors?.username}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        errors={state.fieldErrors?.email}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        errors={state.fieldErrors?.password}
      />
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
