#!/usr/bin/env node
// 2026-12-20 (Claude): Catches the exact bug class that broke Boudoir for a
// while -- a category name getting renamed in one file (the real data,
// CATEGORY_META in photography-category.ts) but left stale in a sibling file
// (ALBUMS in photography.ts, NSFW_CATEGORIES in nsfw-constants.ts), so a tile
// or a gating check silently never matches. CATEGORY_META is treated as the
// source of truth since it's auto-generated straight from the real album
// data. Run with `node scripts/check-category-consistency.mjs`.
//
// This only checks name *consistency* between files, not whether a category
// is correctly gated or whether an album's tile looks right -- it's a cheap
// guard against the specific "two copies of a name list, one went stale"
// failure mode, not a full audit.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), "utf8");
}

function extractCategoryMetaKeys(src) {
  const m = src.match(/export const CATEGORY_META[^{]*\{([\s\S]*?)\n\};/);
  if (!m) throw new Error("Could not find CATEGORY_META block");
  const keys = [...m[1].matchAll(/^\s*([A-Za-z0-9_]+):\s*\{/gm)].map((x) => x[1]);
  if (keys.length === 0) throw new Error("CATEGORY_META parsed with 0 keys -- regex is probably stale");
  return keys;
}

function extractArrayLiteral(src, constName) {
  const re = new RegExp(`export const ${constName}\\s*(?::[^=]+)?=\\s*\\[([^\\]]*)\\]`);
  const m = src.match(re);
  if (!m) throw new Error(`Could not find ${constName} array`);
  return [...m[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1]);
}

const categoryMetaKeys = extractCategoryMetaKeys(read("src/lib/data/photography-category.ts"));
const albums = extractArrayLiteral(read("src/lib/data/photography.ts"), "ALBUMS");
const nsfwCategories = extractArrayLiteral(read("src/lib/nsfw-constants.ts"), "NSFW_CATEGORIES");

const truth = new Set(categoryMetaKeys);

let failed = false;

function report(label, list, { allowSubset = false } = {}) {
  const set = new Set(list);
  const stale = [...set].filter((x) => !truth.has(x)); // in this file but not in real category data
  const missing = allowSubset ? [] : [...truth].filter((x) => !set.has(x)); // in real data but missing here
  if (stale.length || missing.length) {
    failed = true;
    console.error(`\n[FAIL] ${label}`);
    if (stale.length) console.error(`  Stale/unknown names (not in CATEGORY_META): ${stale.join(", ")}`);
    if (missing.length) console.error(`  Missing names (in CATEGORY_META but not here): ${missing.join(", ")}`);
  } else {
    console.log(`[OK] ${label} (${list.length} entries, all match CATEGORY_META)`);
  }
}

console.log(`Source of truth: CATEGORY_META in photography-category.ts (${categoryMetaKeys.length} categories)`);
console.log(categoryMetaKeys.join(", "));

report("ALBUMS (src/lib/data/photography.ts) -- drives the main /photography tile grid", albums);
// NSFW_CATEGORIES is allowed to be a subset (not every category is gated),
// but any name in it that doesn't exist in CATEGORY_META is a real bug --
// that's exactly how "Intimate" broke Boudoir gating silently.
report("NSFW_CATEGORIES (src/lib/nsfw-constants.ts) -- drives age-gating/NSFW blur", nsfwCategories, { allowSubset: true });

if (failed) {
  console.error("\nOne or more category name lists are out of sync with the real category data.");
  console.error("This is the exact failure mode that broke Boudoir gating -- fix before shipping.");
  process.exit(1);
}

console.log("\nAll category name lists are consistent.");
