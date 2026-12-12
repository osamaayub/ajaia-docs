import type { Metadata } from "next";
import { APP_NAME } from "@/config";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "A lightweight collaborative document editor",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
