"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

import { signIn, signOut } from "@/auth";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";

import { db } from "@/lib/db";
import { signInSchema, signUpSchema, type FieldErrors } from "@/lib/validation";

export type AuthFormState = {
  error?: string;
  fieldErrors?: FieldErrors;
  values?: Record<string, string>;
};

function formValues(formData: FormData, keys: string[]) {
  return Object.fromEntries(
    keys.map((k) => [k, String(formData.get(k) ?? "")]),
  );
}

export async function signUp(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = formValues(formData, ["username", "email"]);
  const parsed = signUpSchema.safeParse({
    ...values,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const { username, email, password } = parsed.data;
  try {
    await db.user.create({
      data: {
        username,
        email,
        passwordHash: await bcrypt.hash(password, 12),
      },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      const target = JSON.stringify(err.meta ?? {});
      return target.includes("email")
        ? {
            fieldErrors: { email: ["That email is already registered."] },
            values,
          }
        : { fieldErrors: { username: ["That username is taken."] }, values };
    }
    throw err;
  }

  // signIn redirects on success by throwing, so this never returns.
  await signIn("credentials", { login: username, password, redirectTo: "/" });
  return {};
}

export async function logIn(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const values = formValues(formData, ["login"]);
  const parsed = signInSchema.safeParse({
    ...values,
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: "Enter your email or username and password.", values };
  }

  try {
    await signIn("credentials", { ...parsed.data, redirectTo: "/" });
  } catch (err) {
    // Wrong credentials surface as an AuthError; anything else (including the
    // success redirect) must be rethrown.
    if (err instanceof AuthError) {
      return { error: "Incorrect login or password.", values };
    }
    throw err;
  }
  return {};
}

export async function logOut() {
  await signOut({ redirectTo: "/" });
}
