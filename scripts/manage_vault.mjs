#!/usr/bin/env node
/**
 * Vault CLI Manager for MiSoga.top ISR Drip Calendar
 * Usage:
 *   node scripts/manage_vault.mjs status
 *   node scripts/manage_vault.mjs release --count 10
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");

const cmd = process.argv[2] || "status";
const today = new Date().toISOString().slice(0, 10);

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

if (cmd === "status") {
  const active = plan.filter((p) => p.seoStatus === "indexed" || p.releaseAt <= today);
  const vault = plan.filter((p) => p.seoStatus === "vault" && p.releaseAt > today);
  const byMonth = new Map();
  for (const v of vault) {
    const m = v.releaseAt.slice(0, 7);
    byMonth.set(m, (byMonth.get(m) || 0) + 1);
  }
  console.log("=== MISOGA.TOP VAULT STATUS ===");
  console.log(`Today: ${today}`);
  console.log(`Total planned: ${plan.length} | Active today: ${active.length} | In vault: ${vault.length}`);
  console.log("Upcoming monthly release schedule:");
  for (const [m, c] of Array.from(byMonth.entries()).sort()) {
    console.log(`  - ${m}: ${c} articles`);
  }
  process.exit(0);
}

if (cmd === "release") {
  const idxArg = process.argv.indexOf("--count");
  const count = idxArg >= 0 ? Math.max(1, Number(process.argv[idxArg + 1] || 1)) : 1;
  const candidates = plan
    .filter((p) => p.seoStatus === "vault" && p.releaseAt > today)
    .sort((a, b) => a.releaseAt.localeCompare(b.releaseAt))
    .slice(0, count);

  for (const c of candidates) {
    c.seoStatus = "indexed";
    c.releaseAt = today;
    const fp = path.join(ARTICLES_DIR, `${c.slug}.json`);
    if (fs.existsSync(fp)) {
      const art = JSON.parse(fs.readFileSync(fp, "utf8"));
      art.seoStatus = "indexed";
      art.releaseAt = today;
      art.publishedAt = today;
      art.updatedAt = today;
      fs.writeFileSync(fp, JSON.stringify(art, null, 2) + "\n", "utf8");
    }
  }

  fs.writeFileSync(
    PLAN_PATH,
    "[\n" + plan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n",
    "utf8"
  );

  if (fs.existsSync(INDEX_PATH)) {
    const idx = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
    const releasedSlugs = new Set(candidates.map((c) => c.slug));
    for (const entry of idx) {
      if (releasedSlugs.has(entry.slug)) {
        entry.seoStatus = "indexed";
        entry.releaseAt = today;
        entry.publishedAt = today;
        entry.updatedAt = today;
      }
    }
    fs.writeFileSync(INDEX_PATH, JSON.stringify(idx, null, 2) + "\n", "utf8");
  }

  console.log(`Released ${candidates.length} vault articles to active status (${today}).`);
  process.exit(0);
}

console.error("Unknown command. Use: status | release --count N");
process.exit(1);
