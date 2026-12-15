import { notFound, redirect } from "next/navigation";
import { CHEMISTRY_ENABLED } from "@/lib/flags";

// Keep the first collection at a stable URL when chemistry gains other topics.
export default function Chemistry() {
  if (!CHEMISTRY_ENABLED) notFound();
  redirect("/chemistry/reaction-networks");
}
