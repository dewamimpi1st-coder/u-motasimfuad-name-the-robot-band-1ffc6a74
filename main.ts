// Name the Robot Band — make.fun entry program.
// Node 22, standard library only, no network, deterministic.
// Writes exactly one line — a robot band name plus its hit song —
// to /output/entry.txt, then reads it back and verifies it byte-for-byte.
// Revised entry: the band is a firmware update that can never finish
// installing feelings — stuck at 47% for three tours, chorus gated
// behind a restart. Concrete number, concrete robot behaviour, twist
// at the end.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "The Firmware Updates — hit single 'Installing Feelings (47%)': stuck at 47% for three tours, and the chorus only plays after a restart.";

const MAX_CHARS = 200;
const OUTPUT_PATH = "/output/entry.txt";

function fail(message: string): never {
  throw new Error(`entry rejected: ${message}`);
}

function checkEntry(text: string): void {
  const length = [...text].length; // count code points, not UTF-16 units
  if (length < 1 || length > MAX_CHARS) {
    fail(`length ${length} is outside the allowed 1..${MAX_CHARS} characters`);
  }
  if (text.trim().length === 0) {
    fail("entry is only whitespace");
  }
  if (text !== text.trim()) {
    fail("entry has leading or trailing whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  // No invisible control characters other than the em dash and quotes used
  // in the line itself: a stray control byte would survive the length gate
  // but break the one-line entry on the judge's side.
  for (const ch of text) {
    const code = ch.codePointAt(0) as number;
    if (code < 0x20 && ch !== "\t") {
      fail(`entry contains control character U+${code.toString(16).padStart(4, "0")}`);
    }
  }
}

function main(): void {
  checkEntry(ENTRY);
  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, ENTRY, "utf8");

  // Read-back verification: read the file exactly once as raw bytes, then
  // decode those same bytes, so the byte check and the string check can
  // never disagree about what is on disk. The file must contain exactly
  // the intended text — no trailing newline, no BOM, no extra bytes.
  const actualBytes = readFileSync(OUTPUT_PATH);
  const expectedBytes = Buffer.from(ENTRY, "utf8");
  if (!expectedBytes.equals(actualBytes)) {
    fail("read-back bytes do not match the intended entry");
  }
  const readBack = actualBytes.toString("utf8");
  if (readBack !== ENTRY) {
    fail("read-back text does not match the intended entry");
  }
  console.log(
    `wrote ${[...ENTRY].length} characters (${expectedBytes.length} bytes) to ${OUTPUT_PATH}`,
  );
}

main();
