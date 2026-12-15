import { notFound } from "next/navigation";
import { getProblem } from "@/lib/catalog";
import { CHEMISTRY_ENABLED, SUBMIT_ENABLED } from "@/lib/flags";
import { reactionNetworks } from "@/lib/reaction-networks";
import { REPO_URL } from "@/lib/site";
import { NetworkList, ReversibleReaction } from "./explore";
import "./networks.css";

export const metadata = {
  title: "Chemistry · Reaction networks",
  description: "Explore chemical reaction networks, experiment with a reversible reaction and compare Lean statements with the research behind them.",
};

export default function ReactionNetworks() {
  if (!CHEMISTRY_ENABLED) notFound();
  const rows = reactionNetworks((id) => !!getProblem(id), REPO_URL);
  return (
    <main className="crnt">
      <section className="hero wrap">
        <div>
          <span className="eyebrow">Chemistry</span>
          <h1>Chemical <em>reaction networks</em></h1>
          <p className="lead">
            Change the forward rate in A ⇌ B to see where the mixture settles. In a larger network,
            can a concentration get arbitrarily close to zero, or can the mixture keep oscillating?
          </p>
          <a href="#problems">Browse the problems ↓</a>
        </div>
        <ReversibleReaction />
      </section>
      <section className="block wrap" id="problems">
        <div className="h2">
          <h2>Problems and proposals</h2>
          <a href="/api/chemistry/reaction-networks">JSON</a>
        </div>
        <p className="crnt-info">
          Catalogue entries include an agent brief. The GitHub proposals link to
          Lean drafts from <a href="https://elie-baaklini.github.io/crnt-open-problems/">CRNT Open Problems</a>.
          Left to Solve needs to accept a proposal and review its statement before it can check proofs.
        </p>
        <NetworkList rows={rows} />
        {SUBMIT_ENABLED && (
          <p className="phys-fine">
            Have another open problem? <a href="/submit">Submit it under Mathematics</a> and enter
            “Chemical reaction networks” in the Area field.
          </p>
        )}
      </section>
    </main>
  );
}
