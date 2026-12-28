#!/usr/bin/env node
/**
 * Rebuilds lightweight data/article-index.json from src/content/articles/*.json
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const INDEX_PATH = path.join(ROOT, "data", "article-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");
const MAX_IMAGE_BYTES = 100 * 1024;

function extractWordCount(a) {
  const parts = [];
  if (a.title) parts.push(a.title);
  if (a.directAnswer) parts.push(a.directAnswer);
  if (a.comparisonTable) {
    parts.push(...(a.comparisonTable.headers || []));
    for (const r of a.comparisonTable.rows || []) parts.push(...r);
  }
  for (const p of a.products || []) {
    parts.push(p.name, p.bestFor, p.analysis, ...(p.keySpecs || []), ...(p.pros || []), ...(p.cons || []));
  }
  for (const s of a.sections || []) {
    parts.push(s.heading, ...(s.paragraphs || []), ...(s.bullets || []));
    if (s.callout) parts.push(s.callout.label, s.callout.text);
    if (s.table) {
      parts.push(...(s.table.headers || []));
      for (const r of s.table.rows || []) parts.push(...r);
    }
  }
  if (a.buyersGuide) parts.push(a.buyersGuide.heading, ...(a.buyersGuide.paragraphs || []));
  for (const f of a.faqs || []) parts.push(f.question, f.answer);
  const clean = parts.filter(Boolean).join(" ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return clean ? clean.split(" ").length : 0;
}

if (!fs.existsSync(ARTICLES_DIR)) {
  fs.writeFileSync(INDEX_PATH, "[]\n", "utf8");
  console.log("No articles dir yet; wrote empty index.");
  process.exit(0);
}

const files = fs.readdirSync(ARTICLES_DIR).filter((f) => f.endsWith(".json")).sort();
const index = [];

for (const file of files) {
  const art = JSON.parse(fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8"));
  const wc = extractWordCount(art);
  let validImage = null;
  if (art.type === "transactional" && art.requiresImage && art.image) {
    const abs = path.join(PUBLIC_DIR, art.image.replace(/^\/+/, ""));
    if (fs.existsSync(abs) && fs.statSync(abs).size < MAX_IMAGE_BYTES) {
      validImage = art.image;
    }
  }

  index.push({
    slug: art.slug,
    type: art.type,
    transactionalSubtype: art.type === "transactional" ? art.transactionalSubtype || "top-ranking" : null,
    cluster: art.cluster,
    title: art.title,
    metaDescription: art.metaDescription,
    primaryKeyword: art.primaryKeyword,
    wordCount: wc,
    requiresImage: Boolean(validImage),
    image: validImage,
    imageWidth: validImage ? art.imageWidth || 840 : null,
    imageHeight: validImage ? art.imageHeight || 560 : null,
    imageAlt: validImage ? art.imageAlt || art.title : null,
    readTime: `${Math.max(4, Math.ceil(wc / 210))} min de lectura`,
    seoStatus: art.seoStatus === "vault" ? "vault" : "indexed",
    releaseAt: art.releaseAt,
    publishedAt: art.publishedAt || art.releaseAt,
    updatedAt: art.updatedAt || art.releaseAt,
  });
}

fs.mkdirSync(path.dirname(INDEX_PATH), { recursive: true });
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log(`Rebuilt data/article-index.json with ${index.length} entries.`);
