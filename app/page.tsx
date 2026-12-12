import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { Dashboard } from "@/components/dashboard";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return (
    <main className="bg-sheet">
      <Dashboard user={user} />
    </main>
  );
}
