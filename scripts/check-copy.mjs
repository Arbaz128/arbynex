// Fails the build if banned hype words or exclamation marks in copy appear in
// content files or public site components. Run: npm run check:copy
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["content", "components/site", "app/(site)"];
const BANNED = [
  "revolutionize", "revolutionary", "cutting-edge", "cutting edge", "unleash", "game-changer", "game changer",
  "game-changing", "seamless", "seamlessly", "leverage", "synergy", "supercharge", "next-gen", "next-level",
  "state-of-the-art", "world-class", "best-in-class", "disrupt", "magic", "magical", "effortless",
  "turbocharge", "skyrocket", "10x", "unlock the power",
];

const files = [];
function walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx|mdx?)$/.test(e)) files.push(p);
  }
}
ROOTS.forEach(walk);

const problems = [];
const wordRe = new RegExp(`(^|[^a-z0-9-])(${BANNED.map((w) => w.replace(/[-]/g, "\\-")).join("|")})(?![a-z])`, "i");
// Exclamation marks inside string literals and JSX text ("!" followed by a space/quote/end), ignoring "!==" and "!x".
const bangRe = /[A-Za-z.)]!(?=["'`\s<]|$)/;

for (const f of files) {
  const lines = readFileSync(f, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    if (line.includes("check-copy-ignore")) return;
    const m = line.match(wordRe);
    if (m) problems.push(`${relative(process.cwd(), f)}:${i + 1}  banned word "${m[2]}"`);
    if (!line.includes("className") && bangRe.test(line)) problems.push(`${relative(process.cwd(), f)}:${i + 1}  exclamation mark in copy`);
  });
}

if (problems.length) {
  console.error(`Copy check failed (${problems.length}):\n` + problems.join("\n"));
  process.exit(1);
}
console.log(`Copy check passed (${files.length} files).`);
