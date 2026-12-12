import Link from "next/link";
import { Logo } from "@/components/layout";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="max-w-sm text-center">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="mt-2 text-sm text-muted">The page you opened does not exist or was moved.</p>
        <Link href="/" className="mt-5 inline-block text-sm font-medium text-accent underline">Go to your documents</Link>
      </div>
    </main>
  );
}
