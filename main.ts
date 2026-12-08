// One-Shot TypeScript Prompt Formula
// Prints the reusable prompt formula a developer pastes to an AI coding
// agent to ship a clean, zero-bug TypeScript app in a single pass.
// Output: <MAKEFUN_OUTPUT_DIR>/entry.txt (1-1000 chars, UTF-8).
// Run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The formula. Bracketed [PARAMS] are the developer's per-project inputs;
// the STRICTEST / FASTEST variants at the end adapt it without rewriting it.
const FORMULA = [
  "You are a senior TypeScript engineer shipping production code.",
  "Build [APP — one-line purpose] on [STACK — runtime/framework]: [FEATURES — bullet list].",
  "Non-negotiable: strict TypeScript (strict: true; no any, no unknown casts, no @ts-ignore, no non-null assertions); every function fully typed; every error handled explicitly (Result or try/catch — never a silent catch, never an unhandled rejection); no TODOs, no stubs, no placeholders.",
  "Tests: [TESTS — unit + integration: happy path, edge cases, every failure branch] must pass.",
  "Before you call it shipped, verify it yourself: run [COMMANDS — tsc --noEmit && lint && test && build]; fix every failure and re-run until all four are green.",
  "Then show proof: (1) clean build + lint output, (2) test report with pass/fail counts, (3) a 3-step smoke test you ran.",
  "If any gate fails, the app is NOT shipped — say exactly what failed and fix it.",
  "Variants: STRICTEST adds [EXTRA — e.g. coverage ≥ 90%]; FASTEST drops integration tests, keeps unit tests.",
].join(" ");

// verifyGate: an original self-check that the formula really carries every
// element the brief demands. Any missing element is a defect in the entry
// itself, so the program fails loudly instead of emitting a weak formula.
const GATE: Array<[string, (text: string) => boolean]> = [
  ["role", (t) => /senior TypeScript engineer/i.test(t)],
  ["strict-typing-no-escape-hatch", (t) =>
    /strict/i.test(t) && /no any/i.test(t) && /@ts-ignore/.test(t)],
  ["explicit-error-handling", (t) =>
    /error handled explicitly/i.test(t) && /never a silent catch/i.test(t)],
  ["tests", (t) => /Tests:/.test(t) && /unit \+ integration/i.test(t)],
  ["build-and-lint-gate", (t) =>
    /tsc --noEmit/.test(t) && /lint/.test(t) && /build/.test(t)],
  ["self-verification-plus-proof", (t) =>
    /verify it yourself/i.test(t) && /show proof/i.test(t)],
  ["not-shipped-on-failure", (t) => /NOT shipped/i.test(t)],
  ["commands-placeholder", (t) => /\[COMMANDS/.test(t)],
  ["four-gates-green", (t) =>
    /tsc --noEmit && lint && test && build/.test(t) &&
    /all four are green/i.test(t)],
  ["adaptable-placeholders", (t) =>
    (t.match(/\[[A-Z]+/g) ?? []).length >= 4],
  ["variants", (t) => /STRICTEST/.test(t) && /FASTEST/.test(t)],
  ["length-1-to-1000-chars", (t) => t.length >= 1 && t.length <= 1000],
  ["non-whitespace-only", (t) => t.trim().length > 0],
];

function verifyGate(text: string): string[] {
  return GATE.filter(([, check]) => !check(text)).map(([name]) => name);
}

const failures = verifyGate(FORMULA);
if (failures.length > 0) {
  console.error(`verifyGate FAILED: ${failures.join(", ")}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, "entry.txt"), FORMULA, "utf8");
console.log(`wrote ${FORMULA.length} chars to ${join(OUTPUT_DIR, "entry.txt")}`);
