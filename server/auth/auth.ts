import "server-only";
import { createHash } from "node:crypto";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { findSeedUser } from "@/lib/users";
import { upsertUserByEmail } from "@/server/users";
import { demoEnabled, isEmailAllowed } from "@/server/policy";

/** Google sign-in is offered only when its OAuth client is configured. */
export const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

function authSecret(): string | undefined {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  // Fallback so a deployment without AUTH_SECRET still works: derive a key from the database URL,
  // which is itself a secret. Setting AUTH_SECRET is recommended (see README).
  if (process.env.DATABASE_URL) {
    if (process.env.NODE_ENV === "production") {
      console.warn("AUTH_SECRET is not set; deriving the session signing key from DATABASE_URL. Set AUTH_SECRET for stronger key isolation.");
    }
    return createHash("sha256").update(`ajaia-docs-auth:${process.env.DATABASE_URL}`).digest("hex");
  }
  return undefined;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret(),
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login", error: "/login" },
  providers: [
    ...(googleEnabled ? [Google({ authorization: { params: { prompt: "select_account" } } })] : []),
    // Demo accounts for reviewers: no password, limited to the three seeded users.
    Credentials({
      id: "demo",
      name: "Demo account",
      credentials: { userId: { type: "text" } },
      authorize: async (input) => {
        if (!demoEnabled()) return null;
        const user = findSeedUser(String(input?.userId ?? ""));
        return user ? { id: user.id, name: user.name, email: user.email } : null;
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      // Refused here, the user lands back on the sign-in page with a message.
      if (account?.provider !== "google") return true;
      return Boolean(profile?.email && profile.email_verified !== false && isEmailAllowed(profile.email));
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "google") {
        if (!profile?.email || profile.email_verified === false) throw new Error("Google account email is not verified");
        const dbUser = await upsertUserByEmail(profile.email, profile.name ?? "");
        token.uid = dbUser.id;
        token.name = dbUser.name;
        token.email = dbUser.email;
        token.picture = (profile.picture as string | undefined) ?? null;
      } else if (user?.id) {
        token.uid = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.uid) session.user.id = token.uid as string;
      return session;
    },
  },
});
