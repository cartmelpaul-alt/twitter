import { z } from "zod";

// Paths at the top level that a handle must not shadow, since profiles live at /<username>.
const RESERVED_USERNAMES = new Set([
  "api",
  "home",
  "login",
  "logout",
  "signup",
  "settings",
  "explore",
  "notifications",
  "messages",
  "search",
  "compose",
  "admin",
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters.")
  .max(15, "Username can be at most 15 characters.")
  .regex(/^[a-z0-9_]+$/, "Use only letters, numbers and underscores.")
  .refine((u) => !RESERVED_USERNAMES.has(u), "That username is reserved.");

export const signUpSchema = z.object({
  username: usernameSchema,
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email.")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password can be at most 72 characters."),
});

export const signInSchema = z.object({
  login: z.string().trim().min(1),
  password: z.string().min(1),
});

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} can be at most ${max} characters.`)
    .transform((v) => v || null);

export const profileSchema = z.object({
  displayName: optionalText(50, "Name"),
  bio: optionalText(160, "Bio"),
  avatarUrl: z
    .string()
    .trim()
    .transform((v) => v || null)
    .pipe(
      z
        .url({
          protocol: /^https?$/,
          message: "Avatar must be an http(s) URL.",
        })
        .max(2048)
        .nullable(),
    ),
});

export type FieldErrors = Partial<Record<string, string[]>>;
