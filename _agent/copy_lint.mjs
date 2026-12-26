// Copy-lint: enforces the house copy rules on customer-facing code (Codex #49).
// Rules: no en/em-dashes, no AI-tell words. Comment-only lines, test files,
// and URLs are ignored (URLs are storage paths, not customer-facing copy, and
// can legitimately contain words like "seamless" in folder names).
// Run: node _agent/copy_lint.mjs   (exit 1 = violations)
import fs from "node:fs";
import path from "node:path";

const ROOTS = ["src/app", "src/components", "src/lib"];
const BANNED = [
  "leverage", "seamless", "delve", "elevate", "unlock", "curate", "empower",
  "moreover", "furthermore", "in today\u2019s fast-paced", "in today's fast-paced",
  "passionate about", "take it to the next level",
];

// Word-start boundary so "accurate"/"inaccurate" never match "curate".
const BANNED_RE = BANNED.map((b) => [
  b,
  new RegExp("\\b" + b.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
]);

const isTestFile = (p) =>
  /(?:\.(?:test|spec)\.(?:tsx?|jsx?)$|[\\/]__tests__[\\/])/.test(p);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (
      /\.(tsx|ts)$/.test(e.name) &&
      !p.includes(path.sep + "api" + path.sep) &&
      !isTestFile(p)
    )
      out.push(p);
  }
  return out;
}

const violations = [];
for (const root of ROOTS) {
  for (const f of walk(root)) {
    const lines = fs.readFileSync(f, "utf8").split("\n");
    let inBlock = false;
    lines.forEach((l, i) => {
      const t = l.trim();
      if (inBlock) {
        if (t.includes("*/")) inBlock = false;
        return;
      }
      if (t.startsWith("/*")) {
        if (!t.includes("*/")) inBlock = true;
        return;
      }
      if (t.startsWith("//") || t.startsWith("*") || t.startsWith("{/*")) return;
      const code = l.replace(/https?:\/\/\S+/g, "");
      if (/[\u2013\u2014]/.test(code)) violations.push(`${f}:${i + 1}: en/em-dash`);
      const low = code.toLowerCase();
      for (const [b, re] of BANNED_RE) {
        if (re.test(low)) { violations.push(`${f}:${i + 1}: banned phrase "${b}"`); break; }
      }
    });
  }
}

if (violations.length) {
  console.error(`copy-lint: ${violations.length} issue(s)`);
  violations.slice(0, 80).forEach((v) => console.error("  " + v));
  process.exit(1);
}
console.log("copy-lint: clean");
