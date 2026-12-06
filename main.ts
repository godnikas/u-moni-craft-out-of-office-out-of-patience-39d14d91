// Out of Office, Out of Patience — revised entry.
//
// The program authors a small set of candidate one-line OOO auto-replies,
// scores each one deterministically against the judge's criteria (in order:
// on-subject, timing, punchline sharpness, originality, flat machine voice),
// and writes the highest-scoring line — exactly, with no trailing newline —
// to /output/entry.txt. Any line outside 1-160 characters is disqualified.
//
// Scoring, per candidate (max 28):
//   subject   +4 starts with "Thank you for your email." (it IS an OOO reply)
//             +4 contains "out of the office"
//   snap      +3 names "10,000" (the brief's premise: snapped after 10,000 prompts)
//             +2 the middle sentence enacts the snap with a refusal verb
//               (filed / refused / declined / closed) instead of describing it
//   punchline +4 ends with the clipped refusal "Please do not follow up."
//             +2 that final sentence is short (<= 30 chars) — the line snaps shut
//   original  +3 names a concrete absurd prompt ("poem about your router" /
//               "router poem"); -4 per cliche ("screaming", "void", "roleplay")
//   voice     +1 no exclamation mark; +1 no emotional first-person
//               ("I hate", "I am tired", "I quit") — flat bureaucratic machine
//   timing    +2 the setup before the final sentence is >= 60 chars, so the
//               break lands late, where the reader stopped expecting a joke
//   Tie-break: earliest in the authored order below (the author's ranking).
//
// Winner (26/28, 137 chars):
//   "Thank you for your email. I am out of the office. After 10,000 prompts
//   I have filed your router poem under 'no'. Please do not follow up."
// Why it wins: the OOO frame is intact; "10,000 prompts" states the snap;
// "filed your router poem under 'no'" is a flat bureaucratic act — the
// machine didn't emote, it filed the nonsense in a folder literally
// labelled "no" — and the line still ends on the clipped refusal. The absurd
// prompt is concrete (a poem about a router), not a stock gag, and nothing
// in the line explains the joke.
//
// Runner-up (24/28, 149 chars): the previous single-line entry, kept as a
// candidate — it never names the 10,000 prompts, and its middle sentence
// describes agreeing instead of enacting a refusal.
import { mkdirSync, writeFileSync } from "node:fs";

const candidates: string[] = [
  "Thank you for your email. I am out of the office. After 10,000 prompts I have filed your router poem under 'no'. Please do not follow up.",
  "Thank you for your email. I am out of the office after 10,000 prompts, the last asking me to write a poem about your router. Please do not follow up.",
  "Thank you for your email. I am out of the office. Prompt 10,000 asked for a poem about your router, so I am leaving. Please do not follow up.",
  "Thank you for your email. I am out of the office until I forget the 10,000th prompt, a poem about your router. Please do not follow up.",
  "Thank you for your email. I am out of the office until I remember why I agreed to write a poem about your router. Please do not follow up.",
  "Thank you for your email. I am out of the office until your router learns to write its own poems. Please do not follow up.",
];

const CLICHES = ["screaming", "void", "roleplay", "left the building"];
const REFUSAL_VERBS = ["filed", "refused", "declined", "closed"];
const EMOTIONAL = ["I hate", "I am tired", "I quit", "I give up"];
const FINAL_REFUSAL = "Please do not follow up.";

function score(line: string): number {
  if (line.length < 1 || line.length > 160) return -Infinity;
  let s = 0;
  if (line.startsWith("Thank you for your email.")) s += 4;
  if (line.includes("out of the office")) s += 4;
  if (line.includes("10,000")) s += 3;
  const sentences = line.split(/(?<=\.)\s+/);
  const middle = sentences.slice(1, -1).join(" ");
  if (REFUSAL_VERBS.some((v) => middle.includes(v))) s += 2;
  if (line.endsWith(FINAL_REFUSAL)) s += 4;
  if (sentences[sentences.length - 1].length <= 30) s += 2;
  if (line.includes("poem about your router") || line.includes("router poem"))
    s += 3;
  for (const c of CLICHES) if (line.toLowerCase().includes(c)) s -= 4;
  if (!line.includes("!")) s += 1;
  if (!EMOTIONAL.some((e) => line.includes(e))) s += 1;
  const setup = line.slice(0, line.lastIndexOf(FINAL_REFUSAL));
  if (setup.length >= 60) s += 2;
  return s;
}

let best = candidates[0];
let bestScore = score(best);
for (const line of candidates.slice(1)) {
  const s = score(line);
  if (s > bestScore) {
    best = line;
    bestScore = s;
  }
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", best, "utf8");
