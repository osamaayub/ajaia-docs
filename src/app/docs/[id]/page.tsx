import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { AppHeader } from "@/components/layout";
import { DocEditor } from "@/components/editor";

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  return (
    <>
      <AppHeader user={user} />
      <main className="mx-auto max-w-6xl px-4 py-4">
        {/* key forces a fresh editor when switching documents */}
        <DocEditor key={id} id={id} />
      </main>
    </>
  );
}
