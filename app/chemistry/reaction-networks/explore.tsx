"use client";

import { useState } from "react";
import Link from "@/components/Link";
import type { NetworkEntry } from "@/lib/reaction-networks";

// A + B = 1 and A' = -k A + B, so A(t) = A∞ + (A₀ - A∞) exp(-(k + 1)t).
// Plot the exact solution of this example, independently of the general conjectures.
export function ReversibleReaction() {
  const [rate, setRate] = useState(2);
  const limit = 1 / (1 + rate);
  const a = Array.from({ length: 101 }, (_, i) => limit + (0.9 - limit) * Math.exp(-(rate + 1) * 3 * i / 100));
  const points = (values: number[]) => values.map((v, i) => `${42 + 3.4 * i},${(142 - 128 * v).toFixed(2)}`).join(" ");
  const percent = Math.round(100 * limit);
  return (
    <figure className="crnt-demo">
      <figcaption><strong>A ⇌ B</strong> <span>Start with 90% A and 10% B</span></figcaption>
      <svg viewBox="0 0 402 173" role="img" aria-label={`A falls from 90% towards ${percent}%. B rises from 10% towards ${100 - percent}%.`}>
        {[0, 50, 100].map((p) => (
          <g key={p} transform={`translate(0 ${142 - p * 1.28})`}>
            <line x1="42" x2="382" stroke="var(--line)" />
            <text x="36" y="4" textAnchor="end">{p}%</text>
          </g>
        ))}
        {[0, 1, 2, 3].map((t) => <text key={t} x={42 + t * 340 / 3} y="163" textAnchor="middle">{t} s</text>)}
        <g fill="none" strokeWidth="3">
          <polyline points={points(a)} stroke="var(--accent)" />
          <polyline points={points(a.map((v) => 1 - v))} stroke="currentColor" strokeDasharray="6 4" />
        </g>
      </svg>
      <label>Forward rate constant <b>{rate.toFixed(2)} s⁻¹</b>
        <input type="range" min="0.25" max="4" step="0.25" value={rate} aria-label="Forward rate constant per second"
          onChange={(event) => setRate(Number(event.target.value))} />
      </label>
      <div className="crnt-limits">
        <span>Reverse rate constant 1 s⁻¹</span>
        <output>At equilibrium <b>{percent}% A</b> · <strong>{100 - percent}% B</strong></output>
      </div>
    </figure>
  );
}

export function NetworkList({ rows }: { rows: NetworkEntry[] }) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState("All");
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const group = (r: NetworkEntry) => r.path ? "In catalogue" : "GitHub proposals";
  const shown = rows.filter((r) => {
    if (view !== "All" && group(r) !== view) return false;
    const text = [r.id, r.title, r.summary, r.proposal && "#" + r.proposal.pr, r.note?.label, r.reference].join(" ").toLowerCase();
    return words.every((word) => text.includes(word));
  });
  return (
    <>
      <div className="searchbar">
        <input type="search" className="input q" aria-label="Search reaction networks" value={query}
          placeholder="Search by topic, arXiv ID or PR number" onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="tabs" role="group" aria-label="Problem source">
        {["All", "In catalogue", "GitHub proposals"].map((name) => (
          <button className="tab" key={name} aria-pressed={view === name} onClick={() => setView(name)}>
            {name} ({name === "All" ? rows.length : rows.filter((r) => group(r) === name).length})
          </button>
        ))}
      </div>
      <div className="count" role="status">{shown.length ? `Showing ${shown.length} of ${rows.length}` : "Nothing matches."}</div>
      {!shown.length && <button className="tab" onClick={() => { setQuery(""); setView("All"); }}>Clear the filters</button>}
      {shown.length > 0 && <div className="results">
        {shown.map((r) => (
          <article key={r.id} id={r.id} className="row">
            <div>
              <h3>{r.proposal ? <a href={r.proposal.url}>{r.title}</a> : <Link href={r.path}>{r.title}</Link>}</h3>
              <p>{r.summary}</p>
              <div className="meta">
                {r.proposal && <a href={r.proposal.leanDraft}>Lean draft</a>}
                {r.path && <a href={r.path + "/agent.txt"}>Agent brief</a>}
                <a href={r.reference}>Source paper</a>
                {r.note && <a href={r.note.url}>{r.note.label}</a>}
              </div>
            </div>
            {r.proposal ? <a className="badge" href={r.proposal.url}>Proposal #{r.proposal.pr}</a>
              : <span className="badge">In catalogue</span>}
          </article>
        ))}
      </div>}
    </>
  );
}
