import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/session";
import { DocEditor } from "@/components/editor";

// Private documents are never indexed.
export const metadata: Metadata = {
  title: "Document",
  robots: { index: false, follow: false },
};

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;
  // key forces a fresh editor when switching documents
  return <DocEditor key={id} id={id} user={user} />;
}
