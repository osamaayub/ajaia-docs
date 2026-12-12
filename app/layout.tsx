import type { Metadata, Viewport } from "next";
import { APP_NAME } from "@/config";
import { ToastProvider } from "@/components/ui";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: APP_NAME,
    template: `%s · ${APP_NAME}`,
  },
  description: "Write, format and share documents with your team. A fast, private docs workspace.",
  keywords: ["documents", "docs", "collaboration", "rich text editor", "markdown", "team workspace"],
  applicationName: APP_NAME,
  openGraph: {
    type: "website",
    siteName: APP_NAME,
    title: APP_NAME,
    description: "Write, format and share documents with your team.",
    url: siteUrl,
  },
  twitter: {
    card: "summary",
    title: APP_NAME,
    description: "Write, format and share documents with your team.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f8f9fa",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
