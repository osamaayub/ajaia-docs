import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { AppHeader } from "@/components/layout";
import { Dashboard } from "@/components/dashboard";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <>
      <AppHeader user={user} />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Dashboard />
      </main>
    </>
  );
}
