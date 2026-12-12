import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { googleEnabled } from "@/server/auth";
import { LoginForm } from "@/components/auth";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  AccessDenied: "That Google account could not be used. Use an account with a verified email.",
  Configuration: "Google sign-in is not set up correctly on the server. Use a demo account for now.",
  CredentialsSignin: "That demo account is not available.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string; callbackUrl?: string }> }) {
  if (await getCurrentUser()) redirect("/");
  const { error, callbackUrl } = await searchParams;
  const safeCallback = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";
  return (
    <LoginForm
      googleEnabled={googleEnabled}
      callbackUrl={safeCallback}
      error={error ? (ERRORS[error] ?? "Sign-in failed. Please try again.") : null}
    />
  );
}
