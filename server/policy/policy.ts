// Who may sign in. Both switches are off by default, so reviewers can use the demo accounts.
import { findSeedUser } from "@/lib/users";

type Env = Record<string, string | undefined>;

export const demoEnabled = (env: Env = process.env) => env.DISABLE_DEMO_ACCOUNTS !== "true";

export const allowedDomains = (env: Env = process.env) =>
  (env.ALLOWED_EMAIL_DOMAINS ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase().replace(/^@/, ""))
    .filter(Boolean);

export function isEmailAllowed(email: string, env: Env = process.env): boolean {
  const domains = allowedDomains(env);
  return domains.length === 0 || domains.includes(email.slice(email.lastIndexOf("@") + 1).toLowerCase());
}

/** Also applied to sessions that already exist, so tightening the rules takes effect at once. */
export function maySignIn(user: { id: string; email: string }, env: Env = process.env): boolean {
  return findSeedUser(user.id) ? demoEnabled(env) : isEmailAllowed(user.email, env);
}
