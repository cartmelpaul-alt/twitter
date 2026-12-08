import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { db } from "@/lib/db";
import { signInSchema } from "@/lib/validation";

class InvalidLogin extends CredentialsSignin {
  code = "invalid_login";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Credentials sign-in requires JWT sessions (no session table needed).
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        login: { label: "Email or username" },
        password: { label: "Password", type: "password" },
      },
      async authorize(raw) {
        const parsed = signInSchema.safeParse(raw);
        if (!parsed.success) throw new InvalidLogin();

        const { login, password } = parsed.data;
        const user = await db.user.findFirst({
          where: login.includes("@")
            ? { email: login.toLowerCase() }
            : { username: login.toLowerCase() },
          select: { id: true, username: true, email: true, passwordHash: true },
        });
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
          throw new InvalidLogin();
        }

        return { id: user.id, name: user.username, email: user.email };
      },
    }),
  ],
  callbacks: {
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
