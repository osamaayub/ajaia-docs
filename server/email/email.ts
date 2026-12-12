// Share notifications over SMTP, so any email provider works. Off until SMTP_URL and EMAIL_FROM are set.
import "server-only";
import nodemailer from "nodemailer";
import { APP_NAME } from "@/config";
import type { ShareRole } from "@/lib/access";

export const emailEnabled = () => Boolean(process.env.SMTP_URL && process.env.EMAIL_FROM);

/** The public address of the app. A request's Host header is only trusted in local development. */
export function appUrl(requestUrl: string): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const configured = process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "");
  return (configured || new URL(requestUrl).origin).replace(/\/$/, "");
}

const ACCESS: Record<ShareRole, string> = { editor: "edit", commenter: "comment on", viewer: "view" };
const escapeHtml = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function shareMessage(m: { sharerName: string; title: string; role: ShareRole; url: string }) {
  const line = `${m.sharerName} invited you to ${ACCESS[m.role]} "${m.title}"`;
  return {
    subject: `${m.sharerName} shared "${m.title}" with you`,
    text: `${line} in ${APP_NAME}.\n\nOpen it: ${m.url}\n\nSign in with this email address to get access.`,
    html: `<p>${escapeHtml(line)} in ${APP_NAME}.</p><p><a href="${escapeHtml(m.url)}">Open the document</a></p><p style="color:#5f6368;font-size:13px">Sign in with this email address to get access.</p>`,
  };
}

/** Sends the notification. A mail problem never fails the share itself; it returns false. */
export async function sendShareEmail(to: string, message: Parameters<typeof shareMessage>[0]): Promise<boolean> {
  if (!emailEnabled()) return false;
  try {
    const transport = nodemailer.createTransport({
      url: process.env.SMTP_URL,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
    } as nodemailer.TransportOptions);
    await transport.sendMail({ from: process.env.EMAIL_FROM, to, ...shareMessage(message) });
    return true;
  } catch (e) {
    console.error("Share notification failed:", e instanceof Error ? e.message : e);
    return false;
  }
}
