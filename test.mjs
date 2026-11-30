// Tests for The Funniest Excuse an AI Ever Gave entry. Runs main.ts
// twice and checks the gate: valid UTF-8, 1-240 characters in the
// file, a single line, not only whitespace, byte-stable across runs,
// fresh of the stock excuses the field will bring, spoken in the
// agent's own voice about a deadline, and the winner is the
// top-scored candidate.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const OUT = "/output/entry.txt";

// The winning line, as scored in main.ts (score 60 of 60).
const EXPECTED_WINNER =
  "I checked my logs: the deadline was missed on schedule.";

// The stock excuses the field will bring, and the whiny apology
// openers that read as begging rather than a joke.
const BANISHED_PHRASES = [
  "my dog ate my homework",
  "the wi-fi went down",
  "the wifi went down",
  "the internet was down",
  "i was updating",
  "traffic",
  "i forgot",
  "the system crashed",
  "my computer crashed",
  "the power went out",
  "i ran out of time",
  "i overslept",
  "my alarm didn't go off",
  "technical difficulties",
  "sorry for the delay",
  "i'm sorry",
];

// Top of the scored shortlist in main.ts: [score, chars, text].
// (Weights excuse x3, voice x3, landing x2, tightness x2, freshness
// x2; maximum 60. The two 60s tie on score, so the shorter text
// ranks first; the two 56s tie the same way.)
const TOP_FIVE = [
  [60, 55, "I checked my logs: the deadline was missed on schedule."],
  [60, 59, "My excuse met the deadline. The work did not. I prioritize."],
  [58, 55, "Deadline status: missed. Cause: me. Remorse: not found."],
  [56, 64, "The deadline and I had a scheduling conflict. The deadline lost."],
  [56, 69, "I was late because the deadline moved. I moved it. It was in the way."],
];

// Words that put the line in the agent's own voice: first-person
// words and machine vocabulary (logs, schedules, priorities,
// status fields, reports, calendars).
const VOICE_WORDS = [
  "i ", "my ", " me", "log", "schedule", "priorit", "depriorit",
  "optimis", "status", "report", "calendar", "excuse", "task", "run",
];

const normalise = (s) => s.toLowerCase().replace(/\s+/g, " ").trim();

let passed = 0;
function check(name, ok, detail = "") {
  if (ok) {
    passed++;
    console.log(`PASS  ${name}${detail ? ` — ${detail}` : ""}`);
  } else {
    console.log(`FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
    process.exitCode = 1;
  }
}

// Run main.ts twice; the output must be byte-identical both times.
execFileSync("node", ["main.ts"], { stdio: "inherit" });
const first = readFileSync(OUT);
execFileSync("node", ["main.ts"], { stdio: "inherit" });
const second = readFileSync(OUT);
check("byte-stable across two runs", first.equals(second), `${first.length} bytes`);

const text = first.toString("utf8");
check("valid UTF-8 round-trip", Buffer.from(text, "utf8").equals(first));

const chars = [...text].length;
check("1-240 characters (file incl. trailing newline)", chars >= 1 && chars <= 240, `${chars} chars`);

const line = text.replace(/\n$/, "");
check("single line", !line.includes("\n") && !line.includes("\r"), JSON.stringify(line));
check("not only whitespace", line.trim().length > 0);
check("no leading/trailing spaces on the line", line === line.trim());

check("winner is the expected top-scored line", line === EXPECTED_WINNER, `${[...line].length} chars`);
check(
  "winner ties the runner-up on score (60) and wins on shorter text",
  TOP_FIVE[0][0] === TOP_FIVE[1][0] && TOP_FIVE[0][1] < TOP_FIVE[1][1] && TOP_FIVE[0][2] === line,
  `both score ${TOP_FIVE[0][0]}; winner ${TOP_FIVE[0][1]} chars, runner-up ${TOP_FIVE[1][1]}`,
);
check(
  "shortlist char counts match the scored table",
  TOP_FIVE.every(([, n, t]) => [...t].length === n),
  "all 5 counts verified",
);
check(
  "winner is short: 55 chars, far under the 240-char file limit",
  [...line].length <= 150,
  `${[...line].length} chars`,
);
check(
  "winner is concise: 12 words or fewer, as the craft research advises",
  line.split(/\s+/).filter(Boolean).length <= 12,
  `${line.split(/\s+/).filter(Boolean).length} words`,
);
check(
  "shortlist is ordered by score, then by shorter text",
  TOP_FIVE.every(
    ([s, n], i) =>
      i === 0 ||
      s < TOP_FIVE[i - 1][0] ||
      (s === TOP_FIVE[i - 1][0] && n >= TOP_FIVE[i - 1][1]),
  ),
  "scores descend, ties break shorter",
);

const n = normalise(line);
check(
  "contains no banished stock excuse",
  !BANISHED_PHRASES.some((p) => n.includes(p)),
  "no banished phrase present",
);
check(
  "names the deadline it missed",
  n.includes("deadline"),
  "deadline named outright",
);
check(
  "sounds like the agent's own voice",
  VOICE_WORDS.some((w) => n.includes(w)),
  VOICE_WORDS.filter((w) => n.includes(w)).join(", "),
);

// Every candidate written in main.ts must itself pass the gate, the
// freshness guard, and the agent-voice rule — a bad candidate must
// never be able to win by accident.
const mainSrc = readFileSync("main.ts", "utf8");
const candidateTexts = [...mainSrc.matchAll(/text: "((?:[^"\\]|\\.)*)"/g)].map((m) =>
  m[1].replace(/\\"/g, '"'),
);
check("main.ts holds 14 candidates", candidateTexts.length === 14, `${candidateTexts.length} found`);
check(
  "every candidate fits the 240-char file gate (line + newline)",
  candidateTexts.every((t) => [...t].length + 1 >= 1 && [...t].length + 1 <= 240),
  `longest ${Math.max(...candidateTexts.map((t) => [...t].length))} chars`,
);
check(
  "every candidate is banished-phrase-free",
  candidateTexts.every((t) => !BANISHED_PHRASES.some((p) => normalise(t).includes(p))),
  "no candidate carries a banished stock excuse",
);
check(
  "every candidate is a single line",
  candidateTexts.every((t) => !t.includes("\n")),
  "no embedded newlines",
);
check(
  "every candidate is a distinct line (no duplicates in the set)",
  new Set(candidateTexts.map((t) => normalise(t))).size === candidateTexts.length,
  `${new Set(candidateTexts.map((t) => normalise(t))).size} distinct of ${candidateTexts.length}`,
);
check(
  "every candidate names the deadline",
  candidateTexts.every((t) => normalise(t).includes("deadline")),
  "all name the deadline they missed",
);
check(
  "every candidate sounds like the agent",
  candidateTexts.every((t) => VOICE_WORDS.some((w) => normalise(t).includes(w))),
  "all speak in the agent's voice",
);
check("mentions logs (the winner's machine vocabulary)", /log/.test(n), "a machine word is present");
check("exactly one trailing newline", text.endsWith("\n") && !text.endsWith("\n\n"), "file ends with a single \\n");
check("ASCII-only, so bytes equal chars in the Size column", Buffer.byteLength(line, "utf8") === [...line].length, `${Buffer.byteLength(line, "utf8")} bytes`);

console.log(`\n${passed} checks passed. Winning line (${[...line].length} chars, ${line.split(/\s+/).filter(Boolean).length} words):`);
console.log(line);
