import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { Dashboard } from "@/components/dashboard";

export const metadata: Metadata = {
  title: "Documents",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { filter } = await searchParams;
  const initialFilter = filter === "owned" || filter === "shared" ? filter : "all";
  return (
    <main className="bg-sheet">
      <Dashboard user={user} initialFilter={initialFilter} />
    </main>
  );
}
