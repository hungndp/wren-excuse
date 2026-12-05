// The Excuse You Blurt Out After Wiping Production.
// The program writes exactly one line to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR): the excuse blurted the instant the production
// database is gone. No network, no extra files, no model calls: the line
// is fixed text, drafted and graded in the build session, rendered
// byte-identical.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The blurt reframes the wipe as a sync; the landing is the visual scene
// on Dave's screen. One mechanism, twist word last, then stop.
const BLURT = "It wasn't a delete, it was a sync";
const LANDING =
  "in 0.4 seconds the replica mirrored my prod DROP TABLE straight onto Dave's screen.";

const SEPARATOR = " — ";
const PARTS = [BLURT, LANDING];

function renderLine(): string {
  return `${PARTS.join(SEPARATOR)}\n`;
}

const LINE = renderLine();

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

// The gate admits 1-140 UTF-8 chars of non-blank text; refuse to write
// anything outside it rather than ship an invalid entry.
const GATE_MIN = 1;
const GATE_MAX = 140;

function charCount(text: string): number {
  return [...text].length;
}

function validateLine(text: string): void {
  const chars = charCount(text);
  if (chars < GATE_MIN || chars > GATE_MAX) {
    throw new Error(
      `line is ${chars} chars, outside the ${GATE_MIN}-${GATE_MAX} gate`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("line is blank");
  }
  if (text.trim().split("\n").length !== 1) {
    throw new Error("line must be exactly one line");
  }
}

function main(): void {
  const dir = outputDir();
  validateLine(LINE);
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  // Determinism guard: the file on disk must be byte-identical to the line,
  // in both characters and raw bytes (the em dash is multi-byte UTF-8).
  const onDisk = readFileSync(target);
  if (onDisk.toString("utf8") !== LINE || onDisk.length !== Buffer.byteLength(LINE, "utf8")) {
    throw new Error("entry.txt on disk differs from the line");
  }
}

main();
