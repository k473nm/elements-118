// Simple local link checker for the static Mendeleev site.
// Usage: node scripts/check-links.mjs
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const htmlFiles = readdirSync(root).filter((f) => f.endsWith(".html"));
const broken = [];
const attrRe = /(?:href|src)\s*=\s*["']([^"']+)["']/gi;

for (const file of htmlFiles) {
  const text = readFileSync(join(root, file), "utf8");
  let m;
  while ((m = attrRe.exec(text))) {
    let ref = m[1].trim();
    if (!ref || ref.startsWith("#") || /^(https?:|mailto:|tel:|data:|javascript:)/i.test(ref)) continue;
    ref = ref.split("#")[0].split("?")[0];
    if (!ref || !extname(ref)) continue;
    const target = join(root, ref.replace(/^\.?\//, ""));
    if (!existsSync(target)) broken.push(`${file} -> ${ref}`);
  }
}
if (broken.length) {
  console.error("Broken local links:");
  for (const b of broken) console.error(" - " + b);
  process.exit(1);
}
console.log(`link-check ok: ${htmlFiles.length} HTML files, no broken local references`);
