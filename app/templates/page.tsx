import { redirect } from "next/navigation";

/** The template gallery opens in place on the home screen; this address is kept for old links. */
export default function TemplatesPage() {
  redirect("/?gallery=1");
}
