#!/usr/bin/env node
/**
 * Deep Anti-Cannibalization & ISR Drip Audit for data/seo-plan.json (MiSoga.top)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));

const errors = [];
const VALID_SUBTYPES = new Set([
  "single-product",
  "brand",
  "product-type",
  "top-ranking",
  "vs-comparison",
]);
const CLUSTERS = [
  "cuerdas-velocidad-crossfit",
  "cuerdas-con-peso-lastre",
  "cuerdas-boxeo-combate",
  "cuerdas-inteligentes-sin-cable",
  "cuerdas-cuentas-freestyle",
  "alfombrillas-superficies-salto",
  "repuestos-mantenimiento-ajuste",
  "temporizadores-calzado-proteccion",
];

if (plan.length !== 300) errors.push(`Expected 300 items, found ${plan.length}`);

const tx = plan.filter((p) => p.type === "transactional");
const info = plan.filter((p) => p.type === "informational");
if (tx.length !== 150) errors.push(`Expected 150 transactional, found ${tx.length}`);
if (info.length !== 150) errors.push(`Expected 150 informational, found ${info.length}`);

const withImg = plan.filter((p) => p.requiresImage);
if (withImg.length !== 20) errors.push(`Expected exactly 20 requiresImage:true, found ${withImg.length}`);
for (const item of withImg) {
  if (item.type !== "transactional") errors.push(`Non-transactional item has requiresImage: ${item.slug}`);
  if (item.seoStatus !== "indexed") errors.push(`requiresImage item is not Day-1 indexed: ${item.slug}`);
  if (!item.uniqueVisualBrief) errors.push(`requiresImage item missing uniqueVisualBrief: ${item.slug}`);
}

const indexed = plan.filter((p) => p.seoStatus === "indexed");
const vault = plan.filter((p) => p.seoStatus === "vault");
if (indexed.length !== 60) errors.push(`Expected 60 indexed (20%), found ${indexed.length}`);
if (vault.length !== 240) errors.push(`Expected 240 vault (80%), found ${vault.length}`);

for (const c of CLUSTERS) {
  const cDay1 = indexed.filter((p) => p.cluster === c).length;
  if (cDay1 < 7) errors.push(`Cluster ${c} has only ${cDay1} Day-1 articles (< 7 min)`);
}

// Check daily drip cap (max 2/day for vault and distinct clusters per day)
const vaultByDay = new Map();
for (const v of vault) {
  const arr = vaultByDay.get(v.releaseAt) || [];
  arr.push(v);
  vaultByDay.set(v.releaseAt, arr);
}
for (const [day, items] of vaultByDay.entries()) {
  if (items.length > 2) errors.push(`Vault spike on ${day}: ${items.length} articles (> 2/day)`);
  if (items.length === 2 && items[0].cluster === items[1].cluster) {
    errors.push(`Same-cluster vault collision on ${day}: ${items[0].cluster}`);
  }
}

const slugMap = new Map(plan.map((p) => [p.slug, p]));
const seenSlugs = new Set();
const seenKw = new Set();
const seenTitles = new Set();
const seenDesc = new Set();

for (const item of plan) {
  if (!CLUSTERS.includes(item.cluster)) errors.push(`Invalid cluster on ${item.slug}: ${item.cluster}`);

  if (seenSlugs.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  seenSlugs.add(item.slug);

  const kw = item.primaryKeyword.trim().toLowerCase();
  if (seenKw.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  seenKw.add(kw);

  const t = item.title.trim().toLowerCase();
  if (seenTitles.has(t)) errors.push(`Duplicate title: ${item.title}`);
  seenTitles.add(t);

  const d = item.metaDescription.trim().toLowerCase();
  if (seenDesc.has(d)) errors.push(`Duplicate metaDescription: ${item.slug}`);
  seenDesc.add(d);

  if (item.type === "transactional") {
    if (!VALID_SUBTYPES.has(item.transactionalSubtype)) {
      errors.push(`Invalid subtype on ${item.slug}: ${item.transactionalSubtype}`);
    }
    if (!Array.isArray(item.amazonBrandsModels) || item.amazonBrandsModels.length < 1) {
      errors.push(`Transactional item missing amazonBrandsModels: ${item.slug}`);
    }
    if (item.minWords < 1100) errors.push(`TX minWords < 1100: ${item.slug}`);
  } else {
    if (item.transactionalSubtype !== null) errors.push(`INFO item has subtype: ${item.slug}`);
    if (item.requiresImage) errors.push(`INFO item has requiresImage: ${item.slug}`);
    if (item.minWords < 850) errors.push(`INFO minWords < 850: ${item.slug}`);
  }

  for (const rel of item.relatedClusterSlugs || []) {
    const target = slugMap.get(rel);
    if (!target) errors.push(`${item.slug} references unknown related slug: ${rel}`);
    else if (target.releaseAt > item.releaseAt) {
      errors.push(`${item.slug} (${item.releaseAt}) links to future vault ${rel} (${target.releaseAt})`);
    }
  }
}

const subtypes = {};
for (const item of tx) {
  subtypes[item.transactionalSubtype] = (subtypes[item.transactionalSubtype] || 0) + 1;
}

console.log("=== SEO PLAN VALIDATION (MiSoga.top) ===");
console.log(`Total: ${plan.length} | TX: ${tx.length} | INFO: ${info.length} | Visual: ${withImg.length}`);
console.log(`Subtypes:`, subtypes);
console.log(`Day-1 indexed: ${indexed.length} | Vault: ${vault.length} across ${vaultByDay.size} days`);

if (errors.length > 0) {
  console.error(`\nSEO PLAN FAILED (${errors.length} errors):`);
  for (const e of errors.slice(0, 30)) console.error("  -", e);
  process.exit(1);
}
console.log("SEO PLAN VALIDATION PASSED (0 errors).");
