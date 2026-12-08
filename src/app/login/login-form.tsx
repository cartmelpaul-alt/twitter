"use client";

import { useActionState } from "react";

import { logIn, type AuthFormState } from "@/app/actions/auth";
import { buttonClass, FormField } from "@/components/form-field";

export function LogInForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(
    logIn,
    {},
  );
  return (
    <form action={action} className="flex flex-col gap-4">
      <FormField
        label="Email or username"
        name="login"
        autoComplete="username"
        required
        defaultValue={state.values?.login}
      />
      <FormField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
      />
      {state.error ? (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
}
