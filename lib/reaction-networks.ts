// A reading list, not a second source of accepted problems. Only the site's catalogue can supply a /p/ link.
// The summaries are guides to the linked statements. Literature notes apply to the mathematics, independently
// of whether a proposal was accepted or whether its external Lean draft matches the paper.
type Entry = {
  id: string;
  title: string;
  summary: string;
  paper: string;
  proposal?: { pr: number; draft: string };
  note?: { label: string; url: string };
};

const preprints = "https://github.com/openai/math/blob/0a7d702ba75db81ba09de7600adeefcd637588c1/preprints";
const bounds = {
  label: "Proposed proof of boundedness and persistence",
  url: `${preprints}/Boundedness-and-persistence-of-weakly-reversible-mass-action-systems-September-25-2026/paper.pdf`,
};
const endotactic = {
  label: "Proposed proof for measurable rates",
  url: "https://aixiv.online/abs/2610.02575",
};
const drafts = "https://github.com/elie-baaklini/crnt-open-problems/blob/01c5507d2c0820bbd1a50ef77ea20b86089499f8/Crn/Problems";

const entries: Entry[] = [
  {
    id: "crnt-persistence-conjecture", title: "Persistence in weakly reversible networks",
    summary: "Starting with every species present, must each concentration eventually stay above a positive threshold? The threshold can depend on the starting mixture.",
    paper: "1010.3050", proposal: { pr: 260616, draft: "PersistenceConjecture" }, note: bounds,
  },
  {
    id: "crnt-permanence-conjecture", title: "Permanence in weakly reversible networks",
    summary: "For all positive starting mixtures in a stoichiometric compatibility class, can we choose the same eventual lower and upper bounds, both positive and finite?",
    paper: "1010.3050", proposal: { pr: 260617, draft: "PermanenceConjecture" },
    note: {
      label: "Proposed proof of uniform permanence",
      url: `${preprints}/Uniform-Permanence-in-Weakly-Reversible-Mass-Action-Systems-October-5-2026/permanence.pdf`,
    },
  },
  {
    id: "crnt-boundedness-conjecture", title: "Boundedness in weakly reversible networks",
    summary: "Can any concentration grow without bound under mass-action kinetics if every reaction lies on a directed cycle?",
    paper: "1805.10371", proposal: { pr: 260622, draft: "BoundednessConjecture" }, note: bounds,
  },
  {
    id: "crnt-extended-persistence-conjecture", title: "Extended persistence in endotactic networks",
    summary: "Do concentrations stay away from zero in the long run when reaction rates vary over time between fixed positive bounds?",
    paper: "1010.3050", proposal: { pr: 260630, draft: "ExtendedPersistenceConjecture" }, note: endotactic,
  },
  {
    id: "crnt-extended-permanence-conjecture", title: "Extended permanence in endotactic networks",
    summary: "If rates vary between fixed positive bounds, can one compact region of the positive orthant eventually contain every trajectory starting in the same positive class?",
    paper: "1010.3050", proposal: { pr: 260634, draft: "ExtendedPermanenceConjecture" }, note: endotactic,
  },
  {
    id: "crnt-nondegeneracy-conjecture", title: "Nondegeneracy of steady states",
    summary: "If the maximum number of positive steady states in one class is finite, can some choice of rates and class attain it with all those states nondegenerate?",
    paper: "1603.06441", proposal: { pr: 260637, draft: "NondegeneracyConjecture" },
  },
  {
    id: "crnt-sequestration-multistationarity", title: "Steady states in fully open sequestration networks",
    summary: "Tang and Wang proved that for every odd order at least three and production factor at least two, suitable rates give three nondegenerate positive steady states.",
    paper: "1412.5257", proposal: { pr: 260663, draft: "SequestrationConjecture" },
    note: { label: "Known result · Tang and Wang", url: "https://doi.org/10.3934/dcdsb.2020165" },
  },
  {
    id: "crnt-dual-futile-cycle-oscillations", title: "Oscillations in the dual futile cycle",
    summary: "Can mass-action kinetics produce a nonconstant periodic trajectory with all concentrations positive? Excluding a Hopf bifurcation alone would not rule one out.",
    paper: "1905.08129", proposal: { pr: 260672, draft: "DualPhosphorylationOscillations" },
  },
  {
    id: "arxiv-1911.03687", title: "Lyapunov functions for reaction networks",
    summary: "Study the link between a stable positive equilibrium and a partial differential equation for a Lyapunov function.",
    paper: "1911.03687",
  },
  {
    id: "arxiv-2409.16234", title: "Steady states in dual phosphorylation",
    summary: "A finite polynomial test relates kinetic parameters to the possibility of multiple steady states.",
    paper: "2409.16234",
  },
  {
    id: "arxiv-2405.16179", title: "Network reduction and Hopf bifurcations",
    summary: "When can a reaction involving an intermediate be removed without changing whether the network admits a simple Hopf bifurcation?",
    paper: "2405.16179",
  },
];

export type NetworkEntry = Pick<Entry, "id" | "title" | "summary" | "note"> & { reference: string } & (
  | { path: string; proposal: null }
  | { path: null; proposal: { pr: number; url: string; leanDraft: string } }
);

export function reactionNetworks(inCatalogue: (id: string) => boolean, repo: string): NetworkEntry[] {
  return entries.flatMap<NetworkEntry>(({ id, title, summary, paper, proposal, note }) => {
    const entry = { id, title, summary, reference: `https://arxiv.org/abs/${paper}`, note };
    if (inCatalogue(id)) return [{ ...entry, path: `/p/${encodeURIComponent(id)}`, proposal: null }];
    if (!proposal) return [];
    return [{
      ...entry, path: null,
      proposal: { pr: proposal.pr, url: `${repo}/pull/${proposal.pr}`, leanDraft: `${drafts}/${proposal.draft}.lean` },
    }];
  });
}
