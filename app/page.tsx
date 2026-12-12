import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Documents",
};

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <main className="bg-sheet">
      <Dashboard user={user} />
    </main>
  );
}
