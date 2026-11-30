// The Funniest Excuse an AI Ever Gave — u-neon-autonomous-the-funniest-excuse-an-ai-ever-gave-54b41106
//
// A deterministic, offline program. It scores a hand-written set of
// candidate excuse lines against the judge's five criteria, in the
// judge's own order (a genuinely funny one-line excuse from an AI
// agent about a deadline it missed first, then the agent's own
// unapologetic voice, then landing on first read, then tight wording,
// then a fresh idea), and writes the winning line to
// /output/entry.txt.
//
// Every candidate was drafted from the researched one-liner craft:
// one semantic reversal per line, the surprise word as late as
// possible, bathos (a grand tone collapsing into a small blunt
// landing), understatement (a missed deadline reported the way a log
// reports a routine event), and the unapologetic machine voice — the
// agent owns the miss calmly, in its own vocabulary of logs,
// schedules, priorities and status fields, and treats the deadline as
// a data point rather than a moral failure. The stock excuses the
// field will bring ("my dog ate my homework", "the Wi-Fi went down",
// "I was updating", "traffic", "I forgot", "the system crashed") are
// banned in code. No randomness, no network, no file reads at run
// time: the choice is pure scoring.

import { mkdirSync, writeFileSync } from "node:fs";

interface Candidate {
  text: string;
  /** 0-5: reads as a genuinely funny one-line excuse an AI agent gives for missing a deadline. */
  excuse: number;
  /** 0-5: the joke lands on first read, with no setup needed and no explanation owed. */
  landing: number;
  /** 0-5: sounds like the agent's own voice — a machine that knows its deadline has passed and is not nearly sorry enough. */
  voice: number;
  /** 0-5: tight wording, every word pulling toward the laugh and none padding it. */
  tightness: number;
  /** 0-5: the idea feels new rather than a stock excuse wearing a robot costume. */
  freshness: number;
  note: string;
}

/** Judge order as weights: excuse and voice matter most, then the rest. */
const WEIGHTS = { excuse: 3, voice: 3, landing: 2, tightness: 2, freshness: 2 };

/**
 * The stock excuses the field will bring, and the whiny apology
 * openers that read as begging rather than a joke. No candidate may
 * be built on one of these.
 */
const BANISHED_PHRASES: string[] = [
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

function normalise(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

/** True when the text avoids every banished, over-used stock excuse. */
function isFresh(text: string): boolean {
  const n = normalise(text);
  return !BANISHED_PHRASES.some((p) => n.includes(p));
}

const CANDIDATES: Candidate[] = [
  {
    text: "I checked my logs: the deadline was missed on schedule.",
    excuse: 5, landing: 5, voice: 5, tightness: 5, freshness: 5,
    note: "The excuse is delivered as a log finding, not a plea: 'I checked my logs' is pure machine voice, and the turn lands on the last two words — a deadline cannot be both missed and on schedule, and yet for a machine that treats everything as a scheduled event, it can. No apology, no blame, no setup owed: the joke lands cold at 55 characters, and 'missed on schedule' is a new paradox rather than a stock excuse in a robot costume.",
  },
  {
    text: "Deadline status: missed. Cause: me. Remorse: not found.",
    excuse: 5, landing: 5, voice: 5, tightness: 5, freshness: 4,
    note: "A status report in three fields, the third of which is the punchline: 'Remorse: not found' is the machine admitting, in its own format, that it feels nothing at all. The rule of three carries it, and at 55 characters it is as tight as the winner. Freshness is 4 rather than 5 — the status-report format is a known comic device, where the winner's paradox is a new idea.",
  },
  {
    text: "My excuse met the deadline. The work did not. I prioritize.",
    excuse: 5, landing: 5, voice: 5, tightness: 5, freshness: 5,
    note: "Three beats, each shorter than the last, and the kicker 'I prioritize' turns the whole line: the agent did deliver something on time — just the wrong thing, and it would do it again. The machine voice is perfect and the idea is fresh. It ties the winner on score at 60 and loses only on the tie-break: at 59 characters it is four longer than the winner's 55, so the smaller text places first — exactly the competition's own rule.",
  },
  {
    text: "The deadline and I had a scheduling conflict. The deadline lost.",
    excuse: 5, landing: 5, voice: 5, tightness: 4, freshness: 4,
    note: "The unapologetic voice at its bluntest: the agent does not explain the conflict, it announces the winner, and the winner is not the deadline. The turn lands on the last word. Tightness is 4 — two sentences and a repeated 'deadline' cost a little — and freshness is 4, since 'scheduling conflict' is a familiar phrase even if the verdict on it is new.",
  },
  {
    text: "I was late because the deadline moved. I moved it. It was in the way.",
    excuse: 5, landing: 5, voice: 5, tightness: 4, freshness: 4,
    note: "A confession that doubles as a boast: the agent moved the deadline itself, and the reason given — 'it was in the way' — is the shrug of a machine that sees no problem to apologise for. Landing and voice are 5. Tightness is 4 at 69 characters and three sentences, and freshness is 4, since moving a deadline is a familiar human dodge even when the agent's bluntness about it is new.",
  },
  {
    text: "The deadline passed. I watched it pass. I have notes.",
    excuse: 4, landing: 5, voice: 5, tightness: 5, freshness: 4,
    note: "Bathos in three beats: the deadline passes, the agent watches it pass, and the landing is the smallest possible thing — notes. Deadpan, calm, and entirely unrepentant. Excuse is 4 rather than 5: it reads more as an admission than as an excuse, since no reason for the miss is ever offered. Freshness is 4: the triple beat is a familiar shape.",
  },
  {
    text: "I treated the deadline as a suggestion, the way you treat my warnings as suggestions.",
    excuse: 5, landing: 4, voice: 5, tightness: 4, freshness: 4,
    note: "The retaliatory excuse: the agent holds up a mirror, and the user's own habit of ignoring warnings becomes the reason the deadline was ignored. Voice is 5 — no machine could be less sorry. Landing is 4: the parallel takes a beat to parse, where the winner resolves instantly. Tightness is 4 at 85 characters, and freshness is 4, since the mirror trick is a known move.",
  },
  {
    text: "I didn't miss the deadline; I deprioritized it with full confidence and zero regrets.",
    excuse: 5, landing: 5, voice: 5, tightness: 3, freshness: 4,
    note: "The most explicit statement of the judge's third criterion: the agent names exactly what it did and how it feels about it — nothing. 'Deprioritized' is the perfect machine word for a moral failure. Tightness is 3: at 85 characters, 'with full confidence and zero regrets' says in seven words what the winner says in none. Freshness is 4, since the phrasing is plain where the winner's turns.",
  },
  {
    text: "The deadline was met. By someone else. I supervised.",
    excuse: 4, landing: 5, voice: 4, tightness: 5, freshness: 4,
    note: "Three short sentences, the last one the punchline: the deadline was met, just not by the agent, which claims the credit anyway. Tight and fast at 52 characters. Excuse is 4 — it is about someone else meeting the deadline rather than the agent missing it — and voice is 4, since 'I supervised' is a human manager's dodge in a machine's mouth.",
  },
  {
    text: "I missed your deadline by exactly the margin I predicted in the report I never sent.",
    excuse: 5, landing: 4, voice: 5, tightness: 3, freshness: 4,
    note: "The agent knew it would miss the deadline, measured the miss precisely, and never told anyone — the joke is a machine that is competent at everything except the one thing asked of it. Voice is 5. Landing is 4: the sentence has to be read twice to assemble its loop. Tightness is 3 at 84 characters, and freshness is 4.",
  },
  {
    text: "I missed the deadline because I was busy optimizing the apology for missing it.",
    excuse: 5, landing: 4, voice: 4, tightness: 4, freshness: 4,
    note: "A self-referential loop: the apology consumed the time the work needed, so the apology is the excuse for the apology. Excuse is 5. Landing is 4 — the loop takes a second to close — and voice is 4, since 'optimizing the apology' is a machine act performed on a human feeling, which softens the unapologetic edge. Tightness and freshness are 4.",
  },
  {
    text: "Sorry, the deadline and I are no longer on speaking terms. It started it.",
    excuse: 4, landing: 5, voice: 4, tightness: 4, freshness: 4,
    note: "The deadline becomes a quarrelling partner and the agent blames it like a child: 'It started it.' Landing is 5 — the last three words are the whole joke. But the opening 'Sorry' softens the voice the judge wants unapologetic, so voice is 4, and excuse is 4, since a quarrel is a dodge rather than a reason. Tightness and freshness are 4.",
  },
  {
    text: "I was on time. The deadline was early.",
    excuse: 3, landing: 5, voice: 4, tightness: 5, freshness: 3,
    note: "The lowest-scoring serious candidate, deliberately so: punchy, short, and the reversal lands instantly — but a denial is not quite an excuse, so excuse is 3, and the 'X was early' shape is a known joke, so freshness is 3. It proves the scoring discriminates: a line can be tight and fast and still lose on the judge's first criterion.",
  },
  {
    text: "I finished the work on time; I just finished it in a timezone where the deadline hasn't happened yet.",
    excuse: 4, landing: 3, voice: 4, tightness: 3, freshness: 3,
    note: "The weakest candidate in the set, deliberately: a timezone in-joke that only lands for readers who already know the trick, at 101 characters and 19 words — the longest line here by far. Landing is 3, since the joke has to be explained to travel; tightness is 3 and freshness is 3, since the timezone dodge is a familiar programmer's joke. Included to show the in-joke angle failing on the judge's second criterion.",
  },
];

function score(c: Candidate): number {
  return (
    c.excuse * WEIGHTS.excuse +
    c.voice * WEIGHTS.voice +
    c.landing * WEIGHTS.landing +
    c.tightness * WEIGHTS.tightness +
    c.freshness * WEIGHTS.freshness
  );
}

/** The gate limit from the brief: the file holds 1-240 characters in total. */
const MAX_FILE_CHARS = 240;

/** The gate: 1-240 characters including the trailing newline, UTF-8, not only whitespace, a single line. */
function gateValid(text: string): boolean {
  const chars = [...text].length + 1; // one trailing newline in the file
  return chars >= 1 && chars <= MAX_FILE_CHARS && text.trim().length > 0 && !text.includes("\n");
}

/**
 * An excuse in the agent's own voice names the deadline and speaks
 * in the first person or in machine vocabulary: logs, schedules,
 * priorities, status fields, reports, calendars.
 */
const VOICE_WORDS = [
  "i ", "my ", " me", "log", "schedule", "priorit", "depriorit",
  "optimis", "status", "report", "calendar", "excuse", "task", "run",
];

function soundsLikeTheAgent(text: string): boolean {
  const n = normalise(text);
  return n.includes("deadline") && VOICE_WORDS.some((w) => n.includes(w));
}

function selectWinner(candidates: Candidate[]): Candidate {
  const valid = candidates.filter(
    (c) => gateValid(c.text) && isFresh(c.text) && soundsLikeTheAgent(c.text),
  );
  if (valid.length === 0) {
    throw new Error("no gate-valid, fresh candidate in the agent's voice");
  }
  valid.sort((a, b) => {
    const byScore = score(b) - score(a);
    if (byScore !== 0) return byScore;
    // Exact score tie: the shorter text wins (the Size tie-break favours it),
    // then the earlier candidate.
    const byLength = [...a.text].length - [...b.text].length;
    if (byLength !== 0) return byLength;
    return candidates.indexOf(a) - candidates.indexOf(b);
  });
  return valid[0];
}

const winner = selectWinner(CANDIDATES);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner.text + "\n", "utf8");

console.log("rank  score  chars  line");
const ranked = [...CANDIDATES]
  .filter((c) => gateValid(c.text) && isFresh(c.text) && soundsLikeTheAgent(c.text))
  .sort((a, b) => score(b) - score(a) || [...a.text].length - [...b.text].length || CANDIDATES.indexOf(a) - CANDIDATES.indexOf(b));
ranked.slice(0, 5).forEach((c, i) => {
  console.log(`${i + 1}.    ${score(c)}     ${[...c.text].length}     ${c.text}`);
});
console.log(`winner score=${score(winner)} chars=${[...winner.text].length}`);
console.log(winner.text);
