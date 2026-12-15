import assert from "node:assert/strict";
import test from "node:test";
import { reactionNetworks } from "../lib/reaction-networks.ts";

const repo = "https://github.com/lefttosolve2/open-math-agents";

test("proposals have distinct reviews and pinned external drafts, never speculative catalogue URLs", () => {
  const rows = reactionNetworks(() => false, repo);
  assert.deepEqual(rows.map((r) => r.proposal.pr), [260616, 260617, 260622, 260630, 260634, 260637, 260663, 260672]);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  assert.equal(new Set(rows.map((r) => r.proposal.leanDraft)).size, rows.length);
  for (const row of rows) {
    assert.equal(row.path, null);
    assert.equal(row.proposal.url, repo + "/pull/" + row.proposal.pr);
    assert.match(row.proposal.leanDraft, /\/blob\/[a-f0-9]{40}\/Crn\/Problems\/\w+\.lean$/);
    assert.match(row.reference, /^https:\/\/arxiv\.org\/abs\/\d{4}\.\d+$/);
  }
  const known = rows.find((r) => r.proposal.pr === 260663);
  assert.equal(known.note.url, "https://doi.org/10.3934/dcdsb.2020165");
});

test("catalogue membership replaces a proposal in place and missing catalogue links are omitted", () => {
  const id = "crnt-persistence-conjecture";
  const listed = new Set([id, "arxiv-2409.16234"]);
  const rows = reactionNetworks((key) => listed.has(key), repo);
  assert.deepEqual(rows.filter((r) => r.path).map((r) => r.path), [...listed].map((key) => "/p/" + key));
  assert.equal(rows.filter((r) => r.id === id).length, 1);
  assert.equal(rows.find((r) => r.id === id).proposal, null);
  assert.ok(rows.find((r) => r.id === id).note);
  assert.equal(rows.filter((r) => r.proposal).length, 7);
});
