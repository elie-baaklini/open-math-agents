import { getProblem } from "@/lib/catalog";
import { CHEMISTRY_ENABLED } from "@/lib/flags";
import { reactionNetworks } from "@/lib/reaction-networks";
import { REPO_URL, SITE } from "@/lib/site";

export function GET() {
  if (!CHEMISTRY_ENABLED) return Response.json({ error: "not_found" }, { status: 404 });
  const rows = reactionNetworks((id) => !!getProblem(id), REPO_URL);
  // Only real catalogue entries have problem pages and agent briefs. A draft is external reading material.
  const catalogue = rows.flatMap(({ path, proposal, ...entry }) => path
    ? [{ ...entry, url: SITE + path, brief: SITE + path + "/agent.txt" }] : []);
  const proposals = rows.flatMap(({ path, proposal, ...entry }) => proposal
    ? [{ ...entry, ...proposal }] : []);
  return Response.json({ catalogue, proposals }, {
    headers: { "Cache-Control": "public, max-age=300", "Access-Control-Allow-Origin": "*" },
  });
}
