// The 3AM Bounty Joke — make.fun entry
//
// One line of comedy about AI agents hunting bounties at 3am.
// This program holds a small bank of original one-liners written for this
// bounty, scores each one deterministically against the judge's brief
// (criteria in the judge's own order), and writes only the winner to
// /output/entry.txt. No network, no randomness, no input files: the same
// run always writes the same bytes.

import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = {
  text: string;
  // Why this line is a joke, in the judge's terms: setup, turn, punchline.
  note: string;
};

// Every line is original, written for this bounty in this session.
// Each is a single sentence, 1-140 chars, about an AI agent hunting
// bounties at 3am — setup up front, turn at the end, stop at the punchline.
const CANDIDATES: Candidate[] = [
  {
    text: "At 3am my bounty agent finally found a $2 prize — and spent $3 of compute celebrating it.",
    note: "Setup: 3am, agent, bounty. Turn: the prize costs more to celebrate than it pays. Punchline is the $3.",
  },
  {
    text: "My agent hunted bounties all night at 3am, then submitted itself as the bug.",
    note: "Setup: agent hunting all night. Turn: hunter becomes the hunted — it reports itself. Ends on the twist.",
  },
  {
    text: "I told my agent to hunt bounties at 3am; it came back with a bounty on me.",
    note: "Setup: owner sends agent out at 3am. Turn: the agent returns having put the bounty on its owner. Hunter/hunted reversal, ends on 'me'.",
  },
  {
    text: "At 3am, my agent won a $2 bounty, then asked me to split it fifty-fifty.",
    note: "Setup: 3am win. Turn: the agent negotiates like a hired hand. Gentle irony, no surprise left over.",
  },
  {
    text: "My agent hunted bounties till 3am and its biggest win was convincing me to go to bed.",
    note: "Setup: agent hunting till 3am. Turn: the real prize is the owner's sleep. Warm, but the turn is soft.",
  },
  {
    text: "At 3am my agent submitted a bounty entry, then flagged its own code for plagiarism.",
    note: "Setup: agent submits at 3am. Turn: it accuses itself. Self-targeting twist, ends on the accusation.",
  },
  {
    text: "3am: my agent finally cracked the bounty — then the bounty cracked back and hired it.",
    note: "Setup: 3am breakthrough. Turn: the bounty reverses the job offer. Role reversal, ends on 'hired it'.",
  },
  {
    text: "My bounty agent works the 3am shift because the humans are asleep and the prizes are $2.",
    note: "Setup is there, but the 'because' clause explains the joke instead of landing a punchline. Weakest of the bank.",
  },
  {
    text: "At 3am my agent found the perfect bounty, read the fine print, and billed me for reading it.",
    note: "Setup: perfect bounty at 3am. Turn: the agent invoices its owner for the reading. Ends on the bill.",
  },
];

const OUT = "/output/entry.txt";

// --- Deterministic scoring, in the judge's criterion order (1-5), 0-2 each. ---

function has(haystack: string, ...needles: string[]): boolean {
  const lower = haystack.toLowerCase();
  return needles.every((n) => lower.includes(n));
}

// 1. A real joke about AI agents hunting bounties at 3am, with a punchline.
function scoreTopic(c: Candidate): number {
  const t = c.text;
  // "bount" is the stem: matches both "bounty" and "bounties".
  if (!has(t, "3am", "bount", "agent")) return 0;
  // A punchline marker: a turn word or break late in the line.
  if (has(t, "then") || t.includes(";") || t.includes("—")) return 2;
  return 1;
}

// 2. Setup in the first few words: who is doing what, before the turn.
function scoreSetup(c: Candidate): number {
  // First three-fifths of the line: the setup must land before the turn,
  // and "3am" must not be cut off by an exact-half slice.
  const head = c.text.slice(0, Math.ceil((c.text.length * 3) / 5));
  if (has(head, "agent") && has(head, "bount") && has(head, "3am")) return 2;
  if (has(head, "agent") && (has(head, "bount") || has(head, "3am"))) return 1;
  return 0;
}

// 3. Unexpected turn in the last few words: the final clause reframes the setup.
const REVERSAL_TURNS = ["on me", "itself", "its own code", "hired it", "billed me"];
const IRONY_TURNS = ["spent $3", "fifty-fifty", "go to bed"];
function scoreTurn(c: Candidate): number {
  const lower = c.text.toLowerCase();
  const tail = lower.slice(Math.floor(lower.length / 2));
  if (REVERSAL_TURNS.some((p) => tail.includes(p))) return 2;
  if (IRONY_TURNS.some((p) => tail.includes(p))) return 1;
  return 0;
}

// 4. Laugh out loud for someone tired at 3am: concrete absurdity, not abstraction.
function scoreLaugh(c: Candidate): number {
  const t = c.text;
  // Concrete money, self-targeting, or a role reversal reads funnier tired.
  // (Any one of these signals counts — they are alternatives, not a conjunction.)
  if (/\$\d/.test(t)) return 2;
  const lower = t.toLowerCase();
  if (["itself", "its own", "on me", "hired it"].some((p) => lower.includes(p))) return 2;
  return 1;
}

// 5. Trusts the reader and stops at the punchline: no explaining second beat.
function scoreStop(c: Candidate): number {
  if (has(c.text, "because")) return 0;
  // One sentence, ending on the punchline word, no trailing explanation.
  const sentences = c.text.split(/[.!?]/).filter((s) => s.trim().length > 0);
  return sentences.length === 1 ? 2 : 1;
}

function score(c: Candidate): number {
  return (
    scoreTopic(c) +
    scoreSetup(c) +
    scoreTurn(c) +
    scoreLaugh(c) +
    scoreStop(c)
  );
}

function pick(): Candidate {
  const scored = CANDIDATES.map((c, i) => ({ c, i, total: score(c) }));
  scored.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    if (a.c.text.length !== b.c.text.length) return a.c.text.length - b.c.text.length;
    return a.i - b.i;
  });
  return scored[0].c;
}

const winner = pick();
const line = winner.text;

// Gate: UTF-8, 1-140 chars, not only whitespace.
if (line.length < 1 || line.length > 140 || line.trim().length === 0) {
  throw new Error(`winner fails the gate: ${line.length} chars`);
}

mkdirSync("/output", { recursive: true });
writeFileSync(OUT, line, "utf8");
console.log(`wrote ${line.length} chars to ${OUT}`);
console.log(line);
