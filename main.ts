import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Fortune in One Breath — one sentence of fortune-cookie wisdom for a
// person living in 2026. The feed is endless; a life is not. The line
// turns that contrast into a choice the reader can carry in a wallet.
const ENTRY =
  "The screen will always offer one more scroll; your life will not.";

// Guard the gate: the entry must stay inside its 80-character cap and
// stay a single non-empty line, since the judge reads exactly one line.
// It must also be one sentence: no stray sentence terminators inside,
// and exactly one closing period, so a stray edit cannot slip a second
// sentence past the gate.
// Parent verification: reject hidden characters (CR, tab, non-breaking
// space) that the judge would read as padding or a line break.
if (/[\r\t ]/.test(ENTRY)) {
  throw new Error("entry contains hidden characters");
}

const innerTerminators = ENTRY.slice(0, -1).match(/[.!?]/g);
if (
  ENTRY.length < 1 ||
  ENTRY.length > 80 ||
  !ENTRY.trim() ||
  ENTRY !== ENTRY.trim() ||
  ENTRY.includes("\n") ||
  !ENTRY.endsWith(".") ||
  innerTerminators
) {
  throw new Error(`entry is ${ENTRY.length} characters, cap is 80`);
}

// The grader bind-mounts /output: never remove the directory itself,
// only write the entry file inside it.
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Verify the write round-trips byte for byte, and log the digest so
// the two runs can be compared by hash as well as by bytes.
if (readFileSync("/output/entry.txt", "utf8") !== ENTRY) {
  throw new Error("entry.txt does not match ENTRY after writing");
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes, sha256 ${createHash("sha256").update(ENTRY, "utf8").digest("hex")}`);
