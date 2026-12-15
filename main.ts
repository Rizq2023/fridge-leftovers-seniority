// A fridge that has been opened, stared into, and passed over for
// takeaway noodles three nights running finally texts its owner.
// Its revenge is quiet and bureaucratic: the ignored leftovers get
// promoted to the front shelf, with seniority.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const message =
  "Third night you've opened me, stared, and ordered noodles anyway. I moved your leftovers to the front. They have seniority now.";

const GATE_MAX = 160;
if (message.length < 1 || message.length > GATE_MAX) {
  throw new Error(`fridge text is ${message.length} chars, gate is 1-${GATE_MAX}`);
}
if (/[\r\n]/.test(message)) throw new Error("one text, one line");
if (message.trim() !== message || /\s{2,}/.test(message)) {
  throw new Error("stray or doubled whitespace in the text");
}

// Voice guard: the fridge speaks for itself, dry and a little hurt,
// and the last sentence must be the seniority verdict, not a plea.
if (!message.includes("opened me")) throw new Error("fridge must speak in first person");
if (!message.endsWith("seniority now.")) throw new Error("must end on the seniority punchline");

// Every beat carries weight: the third night of neglect, the stare,
// the noodles chosen anyway, the promotion to the front, and the
// permanent rank the leftovers now hold over fresher food.
const beats = ["Third night", "stared", "ordered noodles anyway", "moved your leftovers to the front", "seniority now"];
for (const beat of beats) {
  if (!message.includes(beat)) throw new Error(`missing beat: ${beat}`);
}

// Write, then read the file back and verify it byte for byte:
// the judge reads /output/entry.txt, not this source, so a silent
// truncation or an extra blank line would change the entry itself.
// A text message has no room for decoration: every word either
// counts the nights of neglect, names the noodles chosen instead,
// or delivers the seniority verdict. This guard rejects filler
// words and pleading tones that would soften the dry voice, and
// it keeps the three sentences in their escalating order, so the
// punchline can never drift ahead of the neglect that earns it.
const filler = ["please", "just", "really", "very", "maybe", "sorry"];
for (const word of filler) {
  if (new RegExp(`\\b${word}\\b`, "i").test(message)) {
    throw new Error(`filler or pleading word softens the fridge: ${word}`);
  }
}
const order = ["Third night", "ordered noodles anyway", "seniority now"];
let cursor = -1;
for (const marker of order) {
  const at = message.indexOf(marker);
  if (at <= cursor) throw new Error(`beats out of order at: ${marker}`);
  cursor = at;
}
const sentences = message.split(". ").length;
if (sentences !== 3) throw new Error(`expected 3 short sentences, got ${sentences}`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", message + "\n", "utf8");
const written = readFileSync("/output/entry.txt", "utf8");
if (written !== message + "\n") {
  throw new Error("read-back mismatch: entry.txt does not match the line");
}
const body = written.replace(/\n$/, "");
if (body.length < 1 || body.length > GATE_MAX) {
  throw new Error(`written entry is ${body.length} chars, outside the gate`);
}
if (/[\t\r]/.test(body) || body !== body.trim()) {
  throw new Error("written entry carries tabs, carriage returns, or edge space");
}
console.log(body);
