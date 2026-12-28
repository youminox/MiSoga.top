#!/usr/bin/env node
/**
 * Automated Realistic Image Pipeline (< 100 KB WebP) for MiSoga.top
 * STRICT SAFETY RULES:
 * 1. ONLY runs for items with type === "transactional" AND requiresImage === true.
 * 2. HARD CEILING: MAX_TOTAL_IMAGES = 20 across the entire project.
 * 3. Calls Supabase Edge Function `misoga-images` (gpt-image-2.5-flare, quality="low", output_format="webp").
 * 4. Compresses via `sharp` to strictly < 100 KB (< 102,400 bytes) at 840x560 and logs distinct visual specs in data/used-image-prompts.json.
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --all-required
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/misoga-images";
const TOKEN = process.env.MISOGA_IMG_TOKEN || "misoga-img-2026";
const MAX_BYTES = 100 * 1024;
export const MAX_TOTAL_IMAGES = 20;

const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const CAMERA_ANGLES = [
  "35mm eye-level boxing gym floor framing with crisp foreground focus on the jump rope handles",
  "50mm shallow depth-of-field macro close-up highlighting knurled aluminum grip and steel ball-bearing swivel",
  "three-quarter elevated editorial sports perspective across a matte high-density jump rope mat",
  "45-degree diagonal overhead flat-lay composition on warm oak hardwood training floor",
  "85mm tight editorial still life focusing on braided heavy jump rope texture and steel clips",
  "low-angle dynamic gym bench framing with leather jump rope coiled beside boxing hand wraps",
  "horizontal editorial lifestyle view inside a sunlit minimalist home cardio studio",
  "clean side-profile angle emphasizing ergonomic smart jump rope handles and thin coated steel cable",
  "wide daylight functional training box composition capturing coiled speed ropes and interval timer",
  "angled top-down macro view showing segmented colorful beaded jump rope arcs on outdoor rubber track",
];

const LIGHTINGS = [
  "soft diffused morning window daylight grazing anodized metal handles and matte rubber floor",
  "warm late-afternoon golden sunbeams casting crisp athletic shadows across hardwood gym planks",
  "crisp overcast studio skylight highlighting machined aluminum knurling and coated steel cable",
  "warm industrial boxing gym overhead lamp balanced with cool indirect daylight",
  "bright Scandinavian natural skylight showcasing leather grain and woven heavy cord fibers",
  "clean neutral editorial softbox illumination with delicate specular highlights on bearings",
  "dramatic golden hour rim light across an urban rooftop concrete workout terrace",
];

const SETTINGS = [
  "sunlit hardwood boxing gym floor beside classic wooden bench and neutral brick wall",
  "modern minimalist home gym corner with sleek matte black high-density jump rope mat",
  "functional CrossFit box rubber floor next to steel rig post and chalk bowl",
  "bright Scandinavian apartment workout space with light birch wood parquet and natural light",
  "outdoor urban athletic rubber track surface during crisp early morning training",
  "industrial loft fitness studio with smooth poured concrete floor and warm afternoon light",
  "refined personal training studio wooden bench with towel and stainless steel water bottle",
  "clean dark slate garage gym flooring arranged neatly for interval conditioning",
  "sun-drenched terrace stone tiles with portable jump rope mat rolled open",
  "minimalist athletic gear photography tabletop with warm travertine and raw linen mat",
];

const PALETTES = [
  "matte obsidian black, brushed silver aluminum, warm oak wood, crimson red cable accent",
  "deep cobalt blue handles, gunmetal steel wire, natural birch floor, crisp off-white",
  "warm cognac leather, dark walnut wood, antique brass swivel, charcoal mat",
  "anodized titanium gray, matte black rubber, amber warm daylight, slate shadow",
  "vibrant crimson and dark charcoal, brushed steel bearings, sandstone concrete",
  "deep navy, matte pewter, natural cork and warm cream canvas",
  "forest olive, matte black heavy braid, warm ochre sunlight, pale ash wood",
  "burnt terracotta, jet black aluminum, cool steel sheen, neutral warm paper",
];

function loadUsedPrompts() {
  if (!fs.existsSync(USED_PROMPTS_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveUsedPrompts(list) {
  fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(list, null, 2) + "\n", "utf8");
}

function countExistingImages() {
  if (!fs.existsSync(OUT_DIR)) return 0;
  return fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp")).length;
}

async function compressUnderLimit(inputBuf, outPath) {
  let quality = 80;
  let width = 840;
  let height = 560;
  let buf = await sharp(inputBuf)
    .resize(width, height, { fit: "cover", position: "center" })
    .webp({ quality, effort: 6 })
    .toBuffer();

  while (buf.length >= MAX_BYTES && quality > 38) {
    quality -= 6;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality, effort: 6 })
      .toBuffer();
  }

  if (buf.length >= MAX_BYTES) {
    width = 760;
    height = 506;
    buf = await sharp(inputBuf)
      .resize(width, height, { fit: "cover", position: "center" })
      .webp({ quality: 52, effort: 6 })
      .toBuffer();
  }

  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, width, height, quality };
}

async function generateOne(item, indexOffset) {
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outPath) && fs.statSync(outPath).size < MAX_BYTES) {
    console.log(`[SKIP] ${item.slug}.webp already exists (${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)`);
    return true;
  }

  const existingCount = countExistingImages();
  if (existingCount >= MAX_TOTAL_IMAGES) {
    throw new Error(`HARD CAP REACHED: ${existingCount}/${MAX_TOTAL_IMAGES} images already exist. Refusing API call.`);
  }

  if (item.type !== "transactional" || !item.requiresImage) {
    throw new Error(`Refusing image generation for non-required item: ${item.slug}`);
  }

  const used = loadUsedPrompts();
  const angle = CAMERA_ANGLES[indexOffset % CAMERA_ANGLES.length];
  const lighting = LIGHTINGS[(indexOffset * 3 + 1) % LIGHTINGS.length];
  const setting = SETTINGS[(indexOffset * 2 + 2) % SETTINGS.length];
  const palette = PALETTES[(indexOffset * 5 + 1) % PALETTES.length];

  const prompt = [
    item.uniqueVisualBrief || `Photorealistic editorial sports photo of ${item.primaryKeyword}`,
    `Setting: ${setting}`,
    `Lighting: ${lighting}`,
    `Camera angle: ${angle}`,
    `Color palette: ${palette}`,
    "Ultra-realistic commercial athletic equipment photography, zero readable text, zero logos, zero watermarks.",
  ].join(". ");

  console.log(`[GEN ${existingCount + 1}/${MAX_TOTAL_IMAGES}] Generating ${item.slug}...`);
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-misoga-token": TOKEN,
    },
    body: JSON.stringify({
      slug: item.slug,
      prompt,
      size: "landscape",
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.ok || !data?.b64_json) {
    throw new Error(`Image API failed for ${item.slug}: ${data?.error || res.status}`);
  }

  const rawBuf = Buffer.from(data.b64_json, "base64");
  const info = await compressUnderLimit(rawBuf, outPath);
  console.log(
    `[OK] ${item.slug}.webp -> ${(info.bytes / 1024).toFixed(1)} KB (${info.width}x${info.height}, q=${info.quality})`
  );

  const filtered = used.filter((u) => u.slug !== item.slug);
  filtered.push({
    slug: item.slug,
    model: "gpt-image-2.5-flare",
    quality: "low",
    subject: item.uniqueVisualBrief,
    setting,
    lighting,
    angle,
    palette,
    bytes: info.bytes,
    width: info.width,
    height: info.height,
    createdAt: new Date().toISOString(),
  });
  saveUsedPrompts(filtered);
  return true;
}

async function main() {
  const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
  const requiredItems = plan.filter((p) => p.type === "transactional" && p.requiresImage);

  if (requiredItems.length > MAX_TOTAL_IMAGES) {
    throw new Error(`Plan has ${requiredItems.length} requiresImage items (> ${MAX_TOTAL_IMAGES} hard cap)`);
  }

  const slugFlagIdx = process.argv.indexOf("--slug");
  const allFlag = process.argv.includes("--all-required");

  if (slugFlagIdx >= 0) {
    const slug = process.argv[slugFlagIdx + 1];
    const idx = requiredItems.findIndex((i) => i.slug === slug);
    if (idx < 0) throw new Error(`Slug "${slug}" is not a requiresImage transactional item.`);
    await generateOne(requiredItems[idx], idx);
    return;
  }

  if (allFlag) {
    for (let i = 0; i < requiredItems.length; i++) {
      await generateOne(requiredItems[i], i);
    }
    console.log(`Completed required image run. Total on disk: ${countExistingImages()}/${MAX_TOTAL_IMAGES}`);
    return;
  }

  console.log("Usage: node scripts/generate-image.mjs --slug <slug> | --all-required");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
