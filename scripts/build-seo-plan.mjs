#!/usr/bin/env node
/**
 * Generates data/seo-plan.json for MiSoga.top:
 * - 300 unique URLs across 8 clusters (0% cannibalization)
 * - 150 transactional (16 top-ranking, 70 single-product, 28 product-type, 16 brand, 20 vs-comparison)
 * - 150 informational (Google Trends & evergreen Spanish training/biomechanics/maintenance queries, 0 images)
 * - 20 requiresImage:true (16 top-ranking + 4 flagship single-product, all Day-1 indexed)
 * - 60 Day-1 indexed (20%: 30 TX + 30 INFO, 7-8 per cluster)
 * - 240 vault (80%: 120 TX + 120 INFO, 2/day Round-Robin 1 TX + 1 INFO from distinct clusters across 120 days)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const LAUNCH_DATE = "2026-12-28";

function addDays(isoDate, days) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

// ============================================================================
// 1. 16 TOP-RANKING (2 per cluster — ALL 16 requiresImage: true, Day-1 indexed)
// ============================================================================
const TOP_RANKINGS = [
  {
    cluster: "cuerdas-velocidad-crossfit",
    slug: "mejores-cuerdas-para-saltar-calidad-precio",
    primaryKeyword: "mejores cuerdas para saltar calidad precio",
    title: "Mejores Cuerdas para Saltar Calidad-Precio en Amazon",
    amazonBrandsModels: ["DEGOL Ball Bearings", "Picsil Sphinx Rope", "Blukar Speed Rope", "Beast Gear Beast Rope Elite", "WOD Nation Double Under"],
    visual: "Curated athletic flat-lay of five sleek speed jump ropes in matte black, crimson, and brushed silver coiled neatly beside a hardwood training bench",
  },
  {
    cluster: "cuerdas-velocidad-crossfit",
    slug: "mejores-cuerdas-velocidad-crossfit-double-unders",
    primaryKeyword: "mejores cuerdas de velocidad para crossfit y double unders",
    title: "Mejores Cuerdas de Velocidad para CrossFit y Double Unders",
    amazonBrandsModels: ["Picsil Bee Rope", "Velites Fire 2.0", "Rogue SR-2S 3.0", "RPM Session4", "Rx Smart Gear Original"],
    visual: "Anodized aluminum competition speed jump ropes with thin coated steel cables and precision dual ball bearings resting on dark rubber CrossFit box flooring",
  },
  {
    cluster: "cuerdas-con-peso-lastre",
    slug: "mejores-cuerdas-para-saltar-con-peso-lastre",
    primaryKeyword: "mejores cuerdas para saltar con peso y lastre",
    title: "Mejores Cuerdas para Saltar con Peso y Lastre Muscular",
    amazonBrandsModels: ["Crossrope Get Lean Set", "Velites Earth 2.0", "BeMaxx Pesos Extraíbles", "WOD Nation Atlas Weighted", "PROIRON Lastre Mangos"],
    visual: "Heavy modular weighted jump ropes with interchangeable coated weighted cords and removable metal handle weights arranged on slate gym flooring",
  },
  {
    cluster: "cuerdas-con-peso-lastre",
    slug: "mejores-sogas-pesadas-battle-jump-rope",
    primaryKeyword: "mejores sogas pesadas battle jump rope para fuerza",
    title: "Mejores Sogas Pesadas Battle Jump Rope para Fuerza Total",
    amazonBrandsModels: ["Proud Panda Heavy 2 lb", "Redify Battle Rope 3 lb", "Crossrope Get Strong Set", "Hererope Heavy Muay Thai", "SYNGUCK Heavy 1.5 kg"],
    visual: "Thick black braided heavy battle jump ropes with protective nylon sleeve coiled dramatically on textured poured concrete gym floor",
  },
  {
    cluster: "cuerdas-boxeo-combate",
    slug: "mejores-cuerdas-para-saltar-boxeo-mma",
    primaryKeyword: "mejores cuerdas para saltar de boxeo y mma",
    title: "Mejores Cuerdas para Saltar de Boxeo, Muay Thai y MMA",
    amazonBrandsModels: ["Venum Challenger Speed", "Elite SRS Boxer 5mm PVC", "Everlast Classic Leather", "RDX Aluminio Boxeo", "Leone 1947 AT812"],
    visual: "Classic boxing training setup showing a flexible 5mm PVC boxing jump rope and red cotton hand wraps on warm hardwood boxing gym ring canvas",
  },
  {
    cluster: "cuerdas-boxeo-combate",
    slug: "mejores-cuerdas-de-cuero-boxeo",
    primaryKeyword: "mejores cuerdas de cuero para boxeo",
    title: "Mejores Cuerdas de Cuero Tradicionales para Boxeo",
    amazonBrandsModels: ["Everlast Classic Leather", "RDX Leather Skipping Rope", "Title Boxing Gyro Leather", "Leone 1947 Cuero", "Ringside Pro Leather"],
    visual: "Vintage-inspired raw cognac leather boxing jump rope with turned dark walnut wooden handles and brass swivels coiled on an aged oak gym bench",
  },
  {
    cluster: "cuerdas-inteligentes-sin-cable",
    slug: "mejores-cuerdas-para-saltar-inteligentes-app",
    primaryKeyword: "mejores cuerdas para saltar inteligentes con contador y app",
    title: "Mejores Cuerdas para Saltar Inteligentes con Contador y App",
    amazonBrandsModels: ["RENPHO Smart Jump Rope R-Q008", "Xiaomi Mijia Smart Jump Rope", "Tangram Smart Rope Rookie", "Tangram Smart Rope LED", "Yunmai Smart Rope SE"],
    visual: "Modern minimalist smart jump rope with sleek matte handles and metallic sensor collars beside a smartphone resting on bright birch wood apartment floor",
  },
  {
    cluster: "cuerdas-inteligentes-sin-cable",
    slug: "mejores-cuerdas-para-saltar-sin-cable-casa",
    primaryKeyword: "mejores cuerdas para saltar sin cable para casa",
    title: "Mejores Cuerdas para Saltar Sin Cable para Entrenar en Casa",
    amazonBrandsModels: ["RENPHO Dual Cordless", "Xiaomi Mijia Modo Inalámbrico", "Wastou Comba Inalámbrica EVA", "APLUGTEK Bolas Pesadas", "FITINDEX Cordless Rope"],
    visual: "Compact cordless jump rope handles fitted with matte weighted EVA ropeless spheres displayed on a sunlit living room workout mat",
  },
  {
    cluster: "cuerdas-cuentas-freestyle",
    slug: "mejores-cuerdas-cuentas-principiantes-freestyle",
    primaryKeyword: "mejores cuerdas de cuentas para principiantes y freestyle",
    title: "Mejores Cuerdas de Cuentas para Principiantes y Freestyle",
    amazonBrandsModels: ["Elite SRS Core Beaded 1\"", "Elite SRS Heavy Beaded 2\"", "Honor Athletics 2.0 Beaded", "Champion Sports Segmented", "Elevate Beaded Rope"],
    visual: "Segmented shatterproof beaded jump rope with rhythmic crimson, white, and charcoal plastic beads laid in a crisp curve across outdoor athletic track",
  },
  {
    cluster: "cuerdas-cuentas-freestyle",
    slug: "mejores-cuerdas-para-saltar-ninos-infantil",
    primaryKeyword: "mejores cuerdas para saltar para ninos e infantil",
    title: "Mejores Cuerdas para Saltar Infantiles y Escolares Seguras",
    amazonBrandsModels: ["Champion Sports Kids Segmented", "Elite SRS Youth Beaded", "Green Ribbon Algodón Suave", "BeMaxx Junior Ajustable", "Decathlon / Amazon Soft Bead Kids"],
    visual: "Soft cotton braided and brightly segmented youth jump ropes with smooth lightweight ergonomic handles resting on sunlit schoolyard rubber floor",
  },
  {
    cluster: "alfombrillas-superficies-salto",
    slug: "mejores-alfombrillas-para-saltar-la-cuerda",
    primaryKeyword: "mejores alfombrillas para saltar la cuerda",
    title: "Mejores Alfombrillas para Saltar la Cuerda en Casa y Asfalto",
    amazonBrandsModels: ["Crossrope LE Jump Rope Mat", "Elite SRS Jump Rope Mat", "Gorilla Mats Large 6x4", "Gxmmat Cardio 7mm", "PROIRON Alta Densidad"],
    visual: "Oval high-density matte black jump rope mat with beveled tapered edges unrolled on outdoor courtyard stone with a coiled speed rope resting on top",
  },
  {
    cluster: "alfombrillas-superficies-salto",
    slug: "mejores-esterillas-antirruido-saltar-piso",
    primaryKeyword: "mejores esterillas antirruido para saltar en piso",
    title: "Mejores Esterillas Antirruido para Saltar en Departamento",
    amazonBrandsModels: ["PROIRON Esterilla Antivibración", "Gorilla Mats 8mm Extra Large", "Cambivo Cardio 183x122", "TOPLUS TPE Alta Densidad", "BalanceFrom EVA Tiles"],
    visual: "Extra-large thick dark gray sound-dampening cardio exercise mat laid across polished wood apartment parquet with athletic trainers beside a coiled rope",
  },
  {
    cluster: "repuestos-mantenimiento-ajuste",
    slug: "mejores-cables-repuesto-acero-cuerda-saltar",
    primaryKeyword: "mejores cables de repuesto para cuerda de saltar",
    title: "Mejores Cables de Repuesto de Acero para Cuerdas de Saltar",
    amazonBrandsModels: ["Picsil Cable Repuesto 2.0/2.5 mm", "Velites Pack Cables Earth/Fire", "Rogue Replacement Speed Cable", "Rx Smart Gear Cable Buff/Elite", "WOD Nation Spare Cable Pack"],
    visual: "Precision coiled steel replacement jump rope cables of varying gauges from bare wire to coated PVC with miniature aluminum stops and hex screws on stone bench",
  },
  {
    cluster: "repuestos-mantenimiento-ajuste",
    slug: "mejores-accesorios-fundas-cortacables-comba",
    primaryKeyword: "mejores accesorios fundas y cortacables para comba",
    title: "Mejores Cortacables, Fundas y Accesorios para tu Comba",
    amazonBrandsModels: ["Knipex Cortacables Acero 7\"", "Velites Bolsa Transporte", "Picsil Funda Rígida", "Elite SRS Rope Bag", "Kit Prisioneros y Rodamientos 608"],
    visual: "Organized jump rope maintenance kit featuring heavy-duty steel wire cutters, structured EVA zippered carrying case, hex key, and coiled speed rope",
  },
  {
    cluster: "temporizadores-calzado-proteccion",
    slug: "mejores-temporizadores-intervalos-boxeo-hiit",
    primaryKeyword: "mejores temporizadores de intervalos para boxeo y hiit",
    title: "Mejores Temporizadores de Intervalos para Boxeo, Tabata y HIIT",
    amazonBrandsModels: ["Gymboss Classic Interval Timer", "Gymboss miniMAX", "Timebirds Magnetic Timer", "BTBSIGN Reloj LED Pared", "Greatever Gym Timer"],
    visual: "Sleek portable magnetic LED interval workout timer and clip-on boxing round stopwatch positioned on a dark metal gym rack beside a coiled jump rope",
  },
  {
    cluster: "temporizadores-calzado-proteccion",
    slug: "mejores-plantillas-proteccion-articular-saltar",
    primaryKeyword: "mejores plantillas y proteccion articular para saltar la cuerda",
    title: "Mejores Plantillas y Compresión para Saltar Sin Dolor",
    amazonBrandsModels: ["Sorbothane Double Strike", "CEP Compression Calf Sleeves 4.0", "Zensah Calf Sleeves", "Superfeet Run Cushion", "Bala Bangles 1 lb"],
    visual: "Shock-absorbing athletic forefoot insoles and technical black calf compression sleeves arranged neatly beside training sneakers and a jump rope",
  },
];

// ============================================================================
// 2. 70 SINGLE-PRODUCT (Exact Real Models on Amazon ES/US; first 4 carry requiresImage: true)
// ============================================================================
const SINGLE_PRODUCTS = [
  // 4 Flagship models WITH generated WebP photo (completing exact 20 images!)
  {
    cluster: "cuerdas-con-peso-lastre",
    slug: "velites-earth-2-0",
    primaryKeyword: "velites earth 2.0 analisis y opiniones",
    title: "Velites Earth 2.0: Análisis, Pesos Modulares y Opiniones",
    amazonBrandsModels: ["Velites Earth 2.0", "Picsil Insigne Rope", "Crossrope Get Lean Set"],
    requiresImage: true,
    visual: "Machined black aluminum modular weighted jump rope handles with detachable cylindrical steel weights and coated cables arranged neatly on oak gym floor",
  },
  {
    cluster: "cuerdas-velocidad-crossfit",
    slug: "picsil-bee-rope",
    primaryKeyword: "picsil bee rope analisis y opiniones",
    title: "Picsil Bee Rope: Análisis Técnico para Double Unders",
    amazonBrandsModels: ["Picsil Bee Rope", "Velites Fire 2.0", "Rogue SR-2S 3.0"],
    requiresImage: true,
    visual: "Ultralight knurled aluminum speed jump rope with quick-click collar mechanism and 2mm steel cable on dark rubber functional training box floor",
  },
  {
    cluster: "cuerdas-con-peso-lastre",
    slug: "crossrope-get-lean-set",
    primaryKeyword: "crossrope get lean set analisis y opiniones",
    title: "Crossrope Get Lean Set: Análisis, Fast-Clip y Rendimiento",
    amazonBrandsModels: ["Crossrope Get Lean Set", "Crossrope Get Strong Set", "Velites Earth 2.0"],
    requiresImage: true,
    visual: "Premium slim ergonomic jump rope handles with stainless quick-clip connectors alongside two weighted green and white coated cables on bright concrete studio",
  },
  {
    cluster: "cuerdas-inteligentes-sin-cable",
    slug: "renpho-smart-jump-rope-r-q008",
    primaryKeyword: "renpho smart jump rope r-q008 analisis",
    title: "RENPHO Smart Jump Rope (R-Q008): Análisis Contador y App",
    amazonBrandsModels: ["RENPHO Smart Jump Rope R-Q008", "Xiaomi Mijia Smart Jump Rope", "Tangram Smart Rope Rookie"],
    requiresImage: true,
    visual: "Matte black smart jump rope with integrated handle display, braided steel cord, and detachable cordless weighted balls resting on sunlit apartment wood floor",
  },

  // Remaining 66 real single-product models (requiresImage: false)
  // Cluster 1: Velocidad & CrossFit (14 models)
  { cluster: "cuerdas-velocidad-crossfit", slug: "picsil-sphinx-rope", primaryKeyword: "picsil sphinx rope opiniones", title: "Picsil Sphinx Rope: Análisis, Peso Pluma y Opiniones", amazonBrandsModels: ["Picsil Sphinx Rope", "Picsil Bee Rope", "Beast Gear Beast Rope Elite"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "picsil-insigne-rope", primaryKeyword: "picsil insigne rope analisis", title: "Picsil Insigne Rope: Análisis Comba Modular con Lastre", amazonBrandsModels: ["Picsil Insigne Rope", "Velites Earth 2.0", "Picsil Bee Rope"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "picsil-anna-rope", primaryKeyword: "picsil anna rope analisis", title: "Picsil Anna Rope: Análisis para Iniciación al CrossFit", amazonBrandsModels: ["Picsil Anna Rope", "Picsil Sphinx Rope", "Blukar Speed Rope"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "velites-fire-2-0", primaryKeyword: "velites fire 2.0 analisis", title: "Velites Fire 2.0: Análisis de Velocidad Pura en Competición", amazonBrandsModels: ["Velites Fire 2.0", "Picsil Bee Rope", "Rogue SR-2S 3.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rogue-sr-1-bearing-speed-rope", primaryKeyword: "rogue sr-1 speed rope analisis", title: "Rogue SR-1 Bearing Speed Rope: Análisis del Clásico del Box", amazonBrandsModels: ["Rogue SR-1 Bearing Speed Rope", "Rogue SR-2S 3.0", "WOD Nation Double Under"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rogue-sr-2s-speed-rope", primaryKeyword: "rogue sr-2s speed rope 3.0 analisis", title: "Rogue SR-2S 3.0 Speed Rope: Análisis Aluminio CNC", amazonBrandsModels: ["Rogue SR-2S 3.0", "Rogue SR-1", "RPM Session4"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rogue-sr-3-speed-rope", primaryKeyword: "rogue sr-3 speed rope analisis", title: "Rogue SR-3 Speed Rope: Análisis Mangos Mecanizados", amazonBrandsModels: ["Rogue SR-3", "Rogue SR-2S 3.0", "Velites Fire 2.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "wod-nation-double-under-speed-rope", primaryKeyword: "wod nation double under speed jump rope", title: "WOD Nation Double Under Speed Rope: Análisis y Opiniones", amazonBrandsModels: ["WOD Nation Double Under Speed Rope", "DEGOL Ball Bearings", "Beast Gear Beast Rope Elite"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rpm-session4-speed-rope", primaryKeyword: "rpm session4 speed rope analisis", title: "RPM Session4 Speed Rope: Análisis Doble Eje Anti-Torsión", amazonBrandsModels: ["RPM Session4", "Rogue SR-2S 3.0", "Rx Smart Gear Evo G2"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rx-smart-gear-original-jump-rope", primaryKeyword: "rx smart gear original jump rope analisis", title: "Rx Smart Gear Original: Análisis del Sistema de Cables Graduados", amazonBrandsModels: ["Rx Smart Gear Original", "Crossrope Get Lean Set", "Velites Earth 2.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rx-smart-gear-evo-g2", primaryKeyword: "rx smart gear evo g2 analisis", title: "Rx Smart Gear Evo G2: Análisis de Cuerda Élite CNC", amazonBrandsModels: ["Rx Smart Gear Evo G2", "RPM Session4", "Velites Fire 2.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "elite-srs-surge-3-0-speed-rope", primaryKeyword: "elite srs surge 3.0 speed rope", title: "Elite SRS Surge 3.0: Análisis Comba Competición Alta Cadencia", amazonBrandsModels: ["Elite SRS Surge 3.0", "Picsil Bee Rope", "WOD Nation Double Under"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "beast-gear-beast-rope-elite", primaryKeyword: "beast gear beast rope elite opiniones", title: "Beast Gear Beast Rope Elite: Análisis Calidad-Precio Amazon", amazonBrandsModels: ["Beast Gear Beast Rope Elite", "DEGOL Ball Bearings", "Picsil Sphinx Rope"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "degol-skipping-rope-ball-bearings", primaryKeyword: "degol skipping rope opiniones amazon", title: "DEGOL Skipping Rope Ball Bearings: Análisis de la Más Vendida", amazonBrandsModels: ["DEGOL Ball Bearings 6\" Memory Foam", "Blukar Speed Rope", "WOD Nation Double Under"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "blukar-cuerda-para-saltar-ajustable", primaryKeyword: "blukar cuerda para saltar opiniones", title: "Blukar Cuerda para Saltar Ajustable: Análisis Económica Amazon", amazonBrandsModels: ["Blukar Speed Rope", "DEGOL Ball Bearings", "Beast Gear Beast Rope Elite"] },

  // Cluster 2: Con Peso & Lastre (9 remaining models)
  { cluster: "cuerdas-con-peso-lastre", slug: "crossrope-get-strong-set", primaryKeyword: "crossrope get strong set analisis", title: "Crossrope Get Strong Set (1 lb y 2 lb): Análisis Fuerza Real", amazonBrandsModels: ["Crossrope Get Strong Set", "Crossrope Get Lean Set", "Proud Panda Heavy 2 lb"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "crossrope-amp-smart-handles", primaryKeyword: "crossrope amp bluetooth handles analisis", title: "Crossrope AMP Bluetooth: Análisis de Mangos Inteligentes", amazonBrandsModels: ["Crossrope AMP Handles", "Crossrope Get Lean Set", "RENPHO Smart Jump Rope 2"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "bemaxx-cuerda-con-pesos-extraibles", primaryKeyword: "bemaxx cuerda para saltar pesos extraibles", title: "BeMaxx Fitness con Pesos Extraíbles: Análisis y Opiniones", amazonBrandsModels: ["BeMaxx Weighted Rope", "PROIRON Lastre Mangos", "WOD Nation Atlas Weighted"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "wod-nation-atlas-weighted-jump-rope", primaryKeyword: "wod nation atlas weighted jump rope", title: "WOD Nation Atlas Weighted: Análisis con Lastres en Mangos", amazonBrandsModels: ["WOD Nation Atlas Weighted", "BeMaxx Weighted Rope", "PROIRON Lastre Mangos"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "proiron-cuerda-para-saltar-con-peso", primaryKeyword: "proiron cuerda para saltar con peso", title: "PROIRON Cuerda con Lastre Extraíble: Análisis Calidad-Precio", amazonBrandsModels: ["PROIRON Weighted Handle Rope", "BeMaxx Weighted Rope", "Adidas Weighted ADRP-11012"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "proud-panda-heavy-weighted-jump-rope", primaryKeyword: "proud panda heavy jump rope analisis", title: "Proud Panda Heavy Jump Rope (1–3 lb): Análisis Battle Rope", amazonBrandsModels: ["Proud Panda Heavy Jump Rope", "Redify Battle Jump Rope", "Crossrope Get Strong Set"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "redify-weighted-battle-jump-rope", primaryKeyword: "redify weighted battle jump rope", title: "Redify Weighted Battle Jump Rope (3–5 lb): Análisis Extremo", amazonBrandsModels: ["Redify Battle Jump Rope", "Proud Panda Heavy Jump Rope", "Crossrope Get Strong Set"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "adidas-weighted-skipping-rope-adrp-11012", primaryKeyword: "adidas weighted skipping rope analisis", title: "Adidas Weighted Skipping Rope (ADRP-11012): Análisis Set", amazonBrandsModels: ["Adidas Weighted ADRP-11012", "PROIRON Weighted Rope", "Everlast Weighted Grip"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "hererope-muay-thai-heavy-pvc-rope", primaryKeyword: "hererope muay thai heavy jump rope", title: "Hererope Heavy Muay Thai PVC (1.3 lb): Análisis de Tubo Grueso", amazonBrandsModels: ["Hererope Heavy Muay Thai PVC", "Crossrope Get Strong Set", "Venum Competitor Weighted"] },

  // Cluster 3: Boxeo & Combate (10 models)
  { cluster: "cuerdas-boxeo-combate", slug: "everlast-classic-leather-jump-rope", primaryKeyword: "everlast classic leather jump rope", title: "Everlast Classic Leather Jump Rope: Análisis Cuero y Madera", amazonBrandsModels: ["Everlast Classic Leather", "RDX Leather Skipping Rope", "Title Boxing Gyro Leather"] },
  { cluster: "cuerdas-boxeo-combate", slug: "everlast-evergrip-pvc-jump-rope", primaryKeyword: "everlast evergrip pvc jump rope", title: "Everlast Evergrip PVC: Análisis Cuerda de Boxeo Ligera", amazonBrandsModels: ["Everlast Evergrip PVC", "Venum Challenger Speed", "Title Boxing Licorice 2.0"] },
  { cluster: "cuerdas-boxeo-combate", slug: "venum-challenger-speed-jump-rope", primaryKeyword: "venum challenger speed jump rope", title: "Venum Challenger Speed Jump Rope: Análisis para Boxeo y MMA", amazonBrandsModels: ["Venum Challenger Speed", "RDX Aluminum Boxing", "Everlast Evergrip PVC"] },
  { cluster: "cuerdas-boxeo-combate", slug: "venum-competitor-weighted-jump-rope", primaryKeyword: "venum competitor weighted jump rope", title: "Venum Competitor Weighted: Análisis Comba de Combate Lastrada", amazonBrandsModels: ["Venum Competitor Weighted", "Venum Challenger Speed", "Leone 1947 AT812"] },
  { cluster: "cuerdas-boxeo-combate", slug: "rdx-cuerda-saltar-aluminio-boxeo", primaryKeyword: "rdx cuerda de saltar aluminio boxeo", title: "RDX Aluminio para Boxeo: Análisis Doble Rodamiento y Agarre", amazonBrandsModels: ["RDX Aluminum Boxing Rope", "Venum Challenger Speed", "Beast Gear Beast Rope Elite"] },
  { cluster: "cuerdas-boxeo-combate", slug: "rdx-leather-boxing-jump-rope", primaryKeyword: "rdx leather boxing jump rope", title: "RDX Cuerda de Cuero para Boxeo: Análisis y Durabilidad", amazonBrandsModels: ["RDX Leather Skipping Rope", "Everlast Classic Leather", "Title Boxing Gyro Leather"] },
  { cluster: "cuerdas-boxeo-combate", slug: "title-boxing-licorice-speed-rope-2", primaryKeyword: "title boxing licorice speed rope 2.0", title: "Title Boxing Licorice Speed Rope 2.0: Análisis Clásico de Ring", amazonBrandsModels: ["Title Boxing Licorice 2.0", "Elite SRS Boxer 5mm", "Everlast Evergrip PVC"] },
  { cluster: "cuerdas-boxeo-combate", slug: "elite-srs-boxer-training-rope-5mm", primaryKeyword: "elite srs boxer training rope 5mm", title: "Elite SRS Boxer 5mm PVC: Análisis para Footwork y Exterior", amazonBrandsModels: ["Elite SRS Boxer 5mm PVC", "Title Boxing Licorice 2.0", "Venum Challenger Speed"] },
  { cluster: "cuerdas-boxeo-combate", slug: "leone-1947-comba-boxeo-at812", primaryKeyword: "leone 1947 comba boxeo at812", title: "Leone 1947 Comba de Boxeo (AT812): Análisis y Opiniones", amazonBrandsModels: ["Leone 1947 AT812", "Venum Challenger Speed", "RDX Aluminum Boxing Rope"] },
  { cluster: "cuerdas-boxeo-combate", slug: "nike-fundamental-speed-rope", primaryKeyword: "nike fundamental speed rope analisis", title: "Nike Fundamental Speed Rope: Análisis Cable Metálico y Ajuste", amazonBrandsModels: ["Nike Fundamental Speed Rope", "Adidas Speed Rope", "Picsil Sphinx Rope"] },
  { cluster: "cuerdas-boxeo-combate", slug: "adidas-essential-skipping-rope-adrp-1301", primaryKeyword: "adidas essential skipping rope adrp-1301", title: "Adidas Essential Skipping Rope (ADRP-1301): Análisis Goma 280 cm", amazonBrandsModels: ["Adidas Essential ADRP-1301", "Adidas Speed Rope", "Nike Fundamental Speed Rope"] },
  { cluster: "cuerdas-boxeo-combate", slug: "adidas-speed-rope-adrp-12234", primaryKeyword: "adidas speed rope analisis", title: "Adidas Speed Rope: Análisis de Cuerda Aerodinámica de Cardio", amazonBrandsModels: ["Adidas Speed Rope", "Nike Fundamental Speed Rope", "DEGOL Ball Bearings"] },

  // Cluster 4: Inteligentes & Sin Cable (7 remaining models)
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "renpho-smart-jump-rope-2", primaryKeyword: "renpho smart jump rope 2 analisis", title: "RENPHO Smart Jump Rope 2 (USB-C): Análisis y Mejoras Reales", amazonBrandsModels: ["RENPHO Smart Jump Rope 2", "RENPHO Smart Jump Rope R-Q008", "Xiaomi Mijia Smart Jump Rope"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "xiaomi-mijia-smart-jump-rope", primaryKeyword: "xiaomi mijia smart jump rope analisis", title: "Xiaomi Mijia Smart Jump Rope: Análisis Triple Sensor Hall", amazonBrandsModels: ["Xiaomi Mijia Smart Jump Rope", "RENPHO Smart Jump Rope R-Q008", "Yunmai Smart Rope SE"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "yunmai-smart-jump-rope-se", primaryKeyword: "yunmai smart jump rope se analisis", title: "Yunmai Smart Jump Rope SE: Análisis Bluetooth y Precisión", amazonBrandsModels: ["Yunmai Smart Rope SE", "Xiaomi Mijia Smart Jump Rope", "RENPHO Smart Jump Rope R-Q008"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "tangram-smart-rope-led", primaryKeyword: "tangram smart rope led analisis", title: "Tangram Smart Rope LED: Análisis de Contador Aéreo en el Cable", amazonBrandsModels: ["Tangram Smart Rope LED", "Tangram Smart Rope Pure", "Tangram Smart Rope Rookie"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "tangram-smart-rope-rookie", primaryKeyword: "tangram smart rope rookie analisis", title: "Tangram Smart Rope Rookie: Análisis Inteligente Ligera", amazonBrandsModels: ["Tangram Smart Rope Rookie", "RENPHO Smart Jump Rope R-Q008", "Xiaomi Mijia Smart Jump Rope"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "tangram-smart-rope-pure", primaryKeyword: "tangram smart rope pure analisis", title: "Tangram Smart Rope Pure: Análisis Giro 45° y Batería 45 h", amazonBrandsModels: ["Tangram Smart Rope Pure", "Tangram Smart Rope LED", "Tangram Smart Rope Rookie"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "75pai-smart-jump-rope-t20l", primaryKeyword: "75pai smart jump rope t20l analisis", title: "75PAI Smart Jump Rope T20L: Análisis Pantalla HD y Cadencia", amazonBrandsModels: ["75PAI T20L", "RENPHO Smart Jump Rope 2", "Xiaomi Mijia Smart Jump Rope"] },

  // Cluster 5: Cuentas & Freestyle (6 models)
  { cluster: "cuerdas-cuentas-freestyle", slug: "elite-srs-core-beaded-jump-rope", primaryKeyword: "elite srs core beaded jump rope", title: "Elite SRS Core Beaded (1\"): Análisis Cuerda de Cuentas Referente", amazonBrandsModels: ["Elite SRS Core Beaded 1\"", "Elite SRS Heavy Beaded 2\"", "Honor Athletics 2.0 Beaded"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "elite-srs-heavy-beaded-jump-rope", primaryKeyword: "elite srs heavy beaded jump rope", title: "Elite SRS Heavy Beaded (2\"): Análisis Cuentas Gruesas de Ritmo", amazonBrandsModels: ["Elite SRS Heavy Beaded 2\"", "Elite SRS Core Beaded 1\"", "Crossrope Get Lean Set"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "elite-srs-freestyle-pvc-long-handle", primaryKeyword: "elite srs freestyle pvc long handle", title: "Elite SRS Freestyle PVC Mango Largo: Análisis para Cruces y Trucos", amazonBrandsModels: ["Elite SRS Freestyle PVC 8\"", "Elite SRS Core Beaded 1\"", "Elevate Freestyle PVC"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "honor-athletics-2-0-beaded-rope", primaryKeyword: "honor athletics 2.0 beaded jump rope", title: "Honor Athletics 2.0 Beaded: Análisis Cuentas TPU Anti-Abrasión", amazonBrandsModels: ["Honor Athletics 2.0 Beaded", "Elite SRS Core Beaded 1\"", "Champion Sports Segmented"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "champion-sports-segmented-jump-rope", primaryKeyword: "champion sports segmented jump rope", title: "Champion Sports Segmented: Análisis Clásico Escolar y Patio", amazonBrandsModels: ["Champion Sports Segmented", "Elite SRS Core Beaded 1\"", "Honor Athletics 2.0 Beaded"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "elevate-beaded-speed-freestyle-rope", primaryKeyword: "elevate jump rope beaded freestyle", title: "Elevate Beaded & Speed Set: Análisis para Freestyle y Cardio", amazonBrandsModels: ["Elevate Beaded Rope", "Elite SRS Freestyle PVC 8\"", "Honor Athletics 2.0 Beaded"] },

  // Cluster 6: Alfombrillas (6 models)
  { cluster: "alfombrillas-superficies-salto", slug: "crossrope-le-jump-rope-mat", primaryKeyword: "crossrope le jump rope mat analisis", title: "Crossrope LE Jump Rope Mat: Análisis Densidad y Bordes Biselados", amazonBrandsModels: ["Crossrope LE Jump Rope Mat", "Elite SRS Jump Rope Mat", "Gorilla Mats Large 6x4"] },
  { cluster: "alfombrillas-superficies-salto", slug: "elite-srs-jump-rope-mat", primaryKeyword: "elite srs jump rope mat analisis", title: "Elite SRS Jump Rope Mat (6 mm): Análisis Rebote Limpio y Bolsa", amazonBrandsModels: ["Elite SRS Jump Rope Mat", "Crossrope LE Jump Rope Mat", "PROIRON Esterilla Antivibración"] },
  { cluster: "alfombrillas-superficies-salto", slug: "gorilla-mats-large-cardio-mat-6x4", primaryKeyword: "gorilla mats large exercise mat 6x4", title: "Gorilla Mats Large Cardio Mat (6×4 pies): Análisis Home Gym", amazonBrandsModels: ["Gorilla Mats Large 6x4", "Gxmmat Cardio 7mm", "Cambivo Cardio 183x122"] },
  { cluster: "alfombrillas-superficies-salto", slug: "proiron-esterilla-alta-densidad-antivibracion", primaryKeyword: "proiron esterilla alta densidad antivibracion", title: "PROIRON Esterilla Antivibración: Análisis Protección de Parquet", amazonBrandsModels: ["PROIRON Esterilla Antivibración", "TOPLUS TPE Alta Densidad", "Elite SRS Jump Rope Mat"] },
  { cluster: "alfombrillas-superficies-salto", slug: "cambivo-esterilla-cardio-grande-183x122", primaryKeyword: "cambivo esterilla cardio grande analisis", title: "Cambivo Esterilla Cardio XL (183×122 cm): Análisis para Salón", amazonBrandsModels: ["Cambivo Cardio 183x122", "Gorilla Mats Large 6x4", "Gxmmat Cardio 7mm"] },
  { cluster: "alfombrillas-superficies-salto", slug: "gxmmat-extra-large-home-gym-mat-7mm", primaryKeyword: "gxmmat extra large cardio mat 7mm", title: "Gxmmat Extra Large Cardio Mat (7 mm): Análisis con Zapatillas", amazonBrandsModels: ["Gxmmat Cardio 7mm", "Gorilla Mats Large 6x4", "Cambivo Cardio 183x122"] },

  // Cluster 7: Repuestos & Ajuste (5 models)
  { cluster: "repuestos-mantenimiento-ajuste", slug: "picsil-cable-repuesto-acero", primaryKeyword: "picsil cable de repuesto acero", title: "Picsil Cable de Repuesto (1.8 / 2.0 / 2.5 mm): Análisis y Compatibilidad", amazonBrandsModels: ["Picsil Cable Repuesto Acero", "Velites Pack Cables", "WOD Nation Spare Cable"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "velites-pack-cables-repuesto-earth-fire", primaryKeyword: "velites cables de repuesto earth fire", title: "Velites Cables de Repuesto (1.8 / 2.5 / 3.5 mm): Guía y Análisis", amazonBrandsModels: ["Velites Pack Cables Earth/Fire", "Picsil Cable Repuesto Acero", "Rx Smart Gear Cable"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "rogue-replacement-speed-rope-cable", primaryKeyword: "rogue replacement speed rope cable", title: "Rogue Replacement Speed Cable (2.3 mm y Bare Steel): Análisis", amazonBrandsModels: ["Rogue Replacement Cable", "Picsil Cable Repuesto Acero", "WOD Nation Spare Cable"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "rx-smart-gear-replacement-cables", primaryKeyword: "rx smart gear replacement cables buff elite", title: "Rx Smart Gear Cables de Recambio (Buff, Elite, Hyper): Análisis", amazonBrandsModels: ["Rx Smart Gear Cable Buff/Elite", "Velites Pack Cables", "Crossrope Spare Cables"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "knipex-cortacables-acero-trenzado", primaryKeyword: "knipex cortacables acero trenzado comba", title: "Knipex Cortacables de Acero Trenzado 7\": Corte Limpio Sin Deshilachar", amazonBrandsModels: ["Knipex 95 61 190 Cortacables", "Cortacables Acero Park Tool", "Cizalla Speed Rope"] },

  // Cluster 8: Temporizadores & Protección (6 models)
  { cluster: "temporizadores-calzado-proteccion", slug: "gymboss-classic-interval-timer", primaryKeyword: "gymboss classic interval timer analisis", title: "Gymboss Classic Interval Timer: Análisis del Clip con Vibración", amazonBrandsModels: ["Gymboss Classic Interval Timer", "Gymboss miniMAX", "Timebirds Magnetic Timer"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "gymboss-minimax-interval-timer", primaryKeyword: "gymboss minimax interval timer", title: "Gymboss miniMAX: Análisis Multi-Intervalo para Boxeo y HIIT", amazonBrandsModels: ["Gymboss miniMAX", "Gymboss Classic Interval Timer", "Timebirds Magnetic Timer"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "timebirds-magnetic-workout-timer", primaryKeyword: "timebirds magnetic workout timer analisis", title: "Timebirds Workout Timer Magnético: Análisis LED USB-C para Box", amazonBrandsModels: ["Timebirds Magnetic Timer", "Gymboss Classic Interval Timer", "BTBSIGN Reloj LED Pared"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "btbsign-reloj-led-pared-boxeo-crossfit", primaryKeyword: "btbsign reloj led pared gimnasio boxeo", title: "BTBSIGN Reloj LED Mural con Mando: Análisis Tabata, EMOM y Rounds", amazonBrandsModels: ["BTBSIGN Reloj LED Pared", "Timebirds Magnetic Timer", "Greatever Gym Timer"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "sorbothane-double-strike-plantillas", primaryKeyword: "sorbothane double strike plantillas impacto", title: "Sorbothane Double Strike: Análisis Plantillas de Impacto Metatarsal", amazonBrandsModels: ["Sorbothane Double Strike", "Superfeet Run Cushion", "CEP Calf Sleeves 4.0"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "cep-compression-calf-sleeves-4", primaryKeyword: "cep compression calf sleeves periostitis", title: "CEP Compression Calf Sleeves 4.0: Análisis para Gemelos y Tibias", amazonBrandsModels: ["CEP Compression Calf Sleeves 4.0", "Zensah Calf Sleeves", "Sorbothane Double Strike"] },
];

// ============================================================================
// 3. 28 PRODUCT-TYPE (Subcategories by technology, material, height, budget)
// ============================================================================
const PRODUCT_TYPES = [
  { cluster: "cuerdas-velocidad-crossfit", slug: "cuerdas-velocidad-cable-acero-desnudo", primaryKeyword: "cuerdas velocidad cable acero desnudo", title: "Cuerdas de Velocidad con Cable de Acero Desnudo (Bare Steel)", amazonBrandsModels: ["RPM Comp4 Bare Steel", "Rogue SR-2 Bare Steel", "Velites Fire 2.0 1.8mm"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "cuerdas-saltar-ajuste-rapido-sin-tornillos", primaryKeyword: "cuerdas para saltar ajuste rapido sin herramientas", title: "Cuerdas para Saltar con Ajuste Rápido Sin Tornillos ni Llaves", amazonBrandsModels: ["Picsil Bee Rope Click", "Velites Earth 2.0", "Elite SRS Snap-Lock"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "cuerdas-para-saltar-baratas-menos-20-euros", primaryKeyword: "mejores cuerdas para saltar baratas menos de 20 euros", title: "Mejores Cuerdas para Saltar Baratas por Menos de 20 €/$", amazonBrandsModels: ["DEGOL Ball Bearings", "Blukar Speed Rope", "Beast Gear Beast Rope", "Picsil Anna Rope"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "cuerdas-para-saltar-personas-altas-mas-190", primaryKeyword: "cuerdas para saltar para personas altas", title: "Cuerdas para Saltar para Personas Altas (+1,90 m) con Cable XL", amazonBrandsModels: ["Crossrope XL 10ft", "Elite SRS 11ft Tall Rope", "Velites Earth 2.0 3.5m", "Rogue SR-2 Long Cable"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerdas-lastradas-peso-en-el-cable", primaryKeyword: "cuerdas lastradas con peso en el cable", title: "Cuerdas Lastradas con Peso en el Cable (¼ lb a 2 lb)", amazonBrandsModels: ["Crossrope Get Lean Set", "Crossrope Get Strong Set", "Hererope Heavy PVC", "Rx Smart Gear Buff"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerdas-pesas-extraibles-en-mangos", primaryKeyword: "cuerdas para saltar con pesas extraibles en mangos", title: "Cuerdas con Pesas Extraíbles en los Mangos para Tonificar", amazonBrandsModels: ["Velites Earth 2.0", "BeMaxx Weighted Rope", "PROIRON Weighted Handle", "WOD Nation Atlas"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerdas-gruesas-muay-thai-tubo-pvc", primaryKeyword: "cuerdas gruesas estilo muay thai tubo pvc", title: "Cuerdas Gruesas Estilo Muay Thai de Tubo PVC Pesado", amazonBrandsModels: ["Hererope Muay Thai 1.3 lb", "Fairtex Heavy Rope", "Twins Special Heavy PVC"] },
  { cluster: "cuerdas-boxeo-combate", slug: "cuerdas-boxeo-mangos-madera-rodamiento", primaryKeyword: "cuerdas boxeo mangos de madera con rodamiento", title: "Cuerdas de Boxeo con Mangos de Madera y Rodamiento Giratorio", amazonBrandsModels: ["Everlast Classic Leather", "Title Boxing Wood Leather", "RDX Leather Wood Handle"] },
  { cluster: "cuerdas-boxeo-combate", slug: "cuerdas-pvc-5mm-asfalto-exterior-frio", primaryKeyword: "cuerdas pvc 5mm para saltar en asfalto y frio", title: "Cuerdas de PVC 5 mm con Núcleo de Cordón para Asfalto y Frío", amazonBrandsModels: ["Elite SRS Boxer 5mm PVC", "Title Boxing Licorice 2.0", "Elevate 5mm PVC"] },
  { cluster: "cuerdas-boxeo-combate", slug: "cuerdas-saltar-silenciosas-casa-noche", primaryKeyword: "cuerdas para saltar silenciosas para casa", title: "Cuerdas para Saltar Silenciosas para Entrenar en Casa de Noche", amazonBrandsModels: ["Elite SRS 5mm PVC Soft", "RENPHO Cordless EVA", "Crossrope LE Mat + Get Lean"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "cuerdas-contador-digital-lcd-sin-app", primaryKeyword: "cuerdas para saltar con contador digital lcd", title: "Cuerdas con Contador Digital LCD Integrado Sin Necesidad de App", amazonBrandsModels: ["RENPHO R-Q008 LCD", "Wastou Digital LCD", "FITINDEX Digital Counter"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "cuerdas-inteligentes-apple-health-google-fit", primaryKeyword: "cuerdas inteligentes compatibles apple health google fit", title: "Cuerdas Inteligentes Compatibles con Apple Health y Google Fit", amazonBrandsModels: ["RENPHO Smart Jump Rope 2", "Tangram Smart Rope Rookie", "Xiaomi Mijia Smart Rope"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "cuerdas-sin-cable-bolas-pesadas-techos-bajos", primaryKeyword: "cuerdas sin cable con bolas pesadas para techos bajos", title: "Cuerdas Sin Cable con Bolas Pesadas EVA para Techos Bajos", amazonBrandsModels: ["RENPHO Cordless Dual", "Xiaomi Mijia Inalámbrica", "APLUGTEK Bolas 65mm"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "cuerdas-mangos-largos-freestyle-cruces", primaryKeyword: "cuerdas con mangos largos para freestyle y cruces", title: "Cuerdas con Mangos Largos de 20 cm para Freestyle y Cruces", amazonBrandsModels: ["Elite SRS Freestyle 8\" Handles", "Elite SRS Core Beaded Long", "Elevate Freestyle"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "cuerdas-largas-double-dutch-salto-grupal", primaryKeyword: "cuerdas largas double dutch para saltar en grupo", title: "Cuerdas Largas de 4,8 m para Double Dutch y Salto Grupal", amazonBrandsModels: ["Champion Sports 16ft Beaded", "Elite SRS 16ft Double Dutch", "US Games Segmented 16ft"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "kits-iniciacion-cuerda-alfombrilla-repuestos", primaryKeyword: "kit completo iniciacion saltar la cuerda", title: "Kits Completos de Iniciación al Salto (Cuerda + Alfombrilla)", amazonBrandsModels: ["Crossrope Get Lean + Mat", "Elite SRS Starter Kit", "Picsil Sphinx + Funda"] },
  { cluster: "alfombrillas-superficies-salto", slug: "alfombrillas-compactas-enrollables-parque", primaryKeyword: "alfombrillas portatiles enrollables para saltar en parque", title: "Alfombrillas Compactas Enrollables con Correa para Exterior", amazonBrandsModels: ["Crossrope LE Jump Rope Mat", "Elite SRS Jump Rope Mat", "TOPLUS Portable Mat"] },
  { cluster: "alfombrillas-superficies-salto", slug: "losetas-caucho-eva-zona-salto-garaje", primaryKeyword: "losetas caucho eva para saltar la cuerda en garaje", title: "Losetas de Caucho y EVA Entrelazadas para Zona de Salto Fija", amazonBrandsModels: ["BalanceFrom Puzzle Tiles 1/2\"", "ProsourceFit EVA Tiles", "Stalwart Heavy Foam Mats"] },
  { cluster: "alfombrillas-superficies-salto", slug: "esterillas-xl-aptas-saltar-con-zapatillas", primaryKeyword: "esterillas xl resistentes para saltar con zapatillas", title: "Esterillas XL Resistentes al Desgaste para Saltar con Zapatillas", amazonBrandsModels: ["Gorilla Mats Large 6x4", "Gxmmat Extra Large 7mm", "Cambivo Cardio 183x122"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "cables-repuesto-ultradelgados-competicion", primaryKeyword: "cables de repuesto ultradelgados 1.5 mm para speed rope", title: "Cables de Repuesto Ultradelgados (1.3 a 1.8 mm) para Velocidad", amazonBrandsModels: ["Rx Smart Gear Ultra 1.3", "Velites 1.8mm High Speed", "Picsil 1.8mm Steel"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "cables-repuesto-recubiertos-nylon-duraderos", primaryKeyword: "cables repuesto recubiertos pvc nylon alta durabilidad", title: "Cables de Repuesto Gruesos Recubiertos (2.5 a 3.5 mm) Duraderos", amazonBrandsModels: ["Velites 2.5mm & 3.5mm", "Picsil 2.5mm Coated", "Rogue 2.3mm Coated"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "rodamientos-tornillos-prisioneros-recambio-comba", primaryKeyword: "rodamientos y tornillos prisioneros de recambio comba", title: "Kits de Rodamientos, Topes y Tornillos Prisioneros para Combas", amazonBrandsModels: ["Picsil Kit Tornillería", "WOD Nation Hardware Kit", "Rodamientos 608 / 688 ZZ"] },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "fundas-rigidas-bolsas-transportar-speed-ropes", primaryKeyword: "fundas rigidas anti doblez para cuerdas de saltar", title: "Fundas Rígidas y Bolsas Anti-Doblez para Speed Ropes", amazonBrandsModels: ["Velites EVA Rope Case", "Picsil Bag", "Crossrope Carrying Bag"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "temporizadores-portatiles-vibracion-auriculares", primaryKeyword: "temporizadores portatiles con vibracion para boxeo hiit", title: "Temporizadores Portátiles con Vibración para Entrenar con Música", amazonBrandsModels: ["Gymboss Classic", "Gymboss miniMAX", "Interval Clip Vibrate Timer"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "cronometros-led-pared-mando-home-gym", primaryKeyword: "cronometros led de pared con mando para gimnasio en casa", title: "Cronómetros LED Murales con Mando a Distancia para Home Gym", amazonBrandsModels: ["BTBSIGN 1.5\" LED Timer", "Greatever Gym Clock", "Rogue Echo Gym Timer"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "pantorrilleras-compresion-gemelos-saltar-cuerda", primaryKeyword: "pantorrilleras de compresion para saltar la cuerda", title: "Pantorrilleras de Compresión Graduada para Saltadores", amazonBrandsModels: ["CEP Calf Sleeves 4.0", "Zensah Compression Sleeves", "Compressport R2 3.0"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "zapatillas-suela-plana-boxeo-salto-cuerda", primaryKeyword: "mejores zapatillas para saltar la cuerda y boxeo", title: "Zapatillas de Amortiguación Reactiva para Boxeo y Salto", amazonBrandsModels: ["Adidas Box Hog 4", "Nike Metcon 9", "Reebok Nano X4", "Everlast Elite 2"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "zapatillas-crossfit-double-unders-metatarso", primaryKeyword: "mejores zapatillas crossfit para double unders", title: "Zapatillas de CrossFit con Rebote Metatarsal para Double Unders", amazonBrandsModels: ["Reebok Nano X4", "Nike Metcon 9", "NOBULL Outwork", "TYR CXT-2"] },
];

// ============================================================================
// 4. 16 BRAND GUIDES (Full Amazon brand lineups)
// ============================================================================
const BRANDS = [
  { cluster: "cuerdas-velocidad-crossfit", slug: "mejores-cuerdas-picsil", primaryKeyword: "mejores cuerdas picsil comparativa", title: "Mejores Cuerdas PicSil: Comparativa Sphinx, Anna, Bee e Insigne", amazonBrandsModels: ["Picsil Bee Rope", "Picsil Sphinx Rope", "Picsil Insigne Rope", "Picsil Anna Rope"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "mejores-cuerdas-velites", primaryKeyword: "mejores cuerdas velites comparativa", title: "Mejores Cuerdas Velites: Earth 2.0 vs Fire 2.0 y Accesorios", amazonBrandsModels: ["Velites Earth 2.0", "Velites Fire 2.0", "Velites Pack Cables"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "mejores-cuerdas-rogue-fitness", primaryKeyword: "mejores cuerdas rogue fitness", title: "Mejores Cuerdas Rogue Fitness: Gama SR-1, SR-2S y SR-3", amazonBrandsModels: ["Rogue SR-1", "Rogue SR-2S 3.0", "Rogue SR-3", "Rogue Replacement Cable"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "mejores-cuerdas-rx-smart-gear", primaryKeyword: "mejores cuerdas rx smart gear", title: "Mejores Cuerdas Rx Smart Gear: Original, Evo y Cables Buff/Elite", amazonBrandsModels: ["Rx Smart Gear Original", "Rx Smart Gear Evo G2", "Rx Smart Gear Replacement Cables"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "mejores-cuerdas-wod-nation", primaryKeyword: "mejores cuerdas wod nation", title: "Mejores Cuerdas WOD Nation: Speed Rope vs Atlas Weighted", amazonBrandsModels: ["WOD Nation Double Under Speed Rope", "WOD Nation Atlas Weighted", "WOD Nation Spare Cables"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "mejores-cuerdas-crossrope", primaryKeyword: "mejores cuerdas crossrope comparativa", title: "Mejores Cuerdas Crossrope: Get Lean, Get Strong, AMP y Mat", amazonBrandsModels: ["Crossrope Get Lean Set", "Crossrope Get Strong Set", "Crossrope AMP", "Crossrope LE Mat"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "mejores-cuerdas-esterillas-proiron", primaryKeyword: "mejores cuerdas y esterillas proiron", title: "Mejores Cuerdas con Lastre y Esterillas PROIRON en Amazon", amazonBrandsModels: ["PROIRON Weighted Rope", "PROIRON Esterilla Antivibración", "PROIRON PVC Rope"] },
  { cluster: "cuerdas-boxeo-combate", slug: "mejores-cuerdas-boxeo-everlast", primaryKeyword: "mejores cuerdas boxeo everlast", title: "Mejores Cuerdas Everlast: Cuero, Evergrip PVC y Lastradas", amazonBrandsModels: ["Everlast Classic Leather", "Everlast Evergrip PVC", "Everlast Weighted Grip"] },
  { cluster: "cuerdas-boxeo-combate", slug: "mejores-cuerdas-venum", primaryKeyword: "mejores cuerdas venum boxeo", title: "Mejores Cuerdas Venum: Challenger, Competitor y Kontact", amazonBrandsModels: ["Venum Challenger Speed", "Venum Competitor Weighted", "Venum Kontact"] },
  { cluster: "cuerdas-boxeo-combate", slug: "mejores-cuerdas-rdx-sports", primaryKeyword: "mejores cuerdas rdx sports", title: "Mejores Cuerdas RDX Sports: Aluminio, Espuma y Cuero Boxeo", amazonBrandsModels: ["RDX Aluminum Boxing", "RDX Leather Skipping Rope", "RDX X2 Memory Foam"] },
  { cluster: "cuerdas-boxeo-combate", slug: "mejores-cuerdas-title-boxing", primaryKeyword: "mejores cuerdas title boxing", title: "Mejores Cuerdas Title Boxing: Licorice 2.0 y Cuero Profesional", amazonBrandsModels: ["Title Boxing Licorice 2.0", "Title Boxing Gyro Leather", "Title Boxing Beaded"] },
  { cluster: "cuerdas-boxeo-combate", slug: "mejores-cuerdas-adidas-hardware", primaryKeyword: "mejores cuerdas para saltar adidas", title: "Mejores Cuerdas para Saltar Adidas: Essential, Speed y Weighted", amazonBrandsModels: ["Adidas Essential ADRP-1301", "Adidas Speed Rope", "Adidas Weighted ADRP-11012"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "mejores-cuerdas-inteligentes-renpho", primaryKeyword: "mejores cuerdas inteligentes renpho", title: "Mejores Cuerdas Inteligentes RENPHO: R-Q008 vs Smart Rope 2", amazonBrandsModels: ["RENPHO R-Q008", "RENPHO Smart Jump Rope 2", "RENPHO Cordless"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "mejores-cuerdas-tangram-factory", primaryKeyword: "mejores cuerdas tangram smart rope", title: "Mejores Cuerdas Tangram Factory: Rookie vs Pure vs LED", amazonBrandsModels: ["Tangram Smart Rope LED", "Tangram Smart Rope Rookie", "Tangram Smart Rope Pure"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "mejores-cuerdas-elite-srs", primaryKeyword: "mejores cuerdas elite srs elite jumps", title: "Mejores Cuerdas Elite SRS (Elite Jumps): Beaded, Boxer y Surge", amazonBrandsModels: ["Elite SRS Core Beaded", "Elite SRS Boxer 5mm", "Elite SRS Surge 3.0", "Elite SRS Jump Rope Mat"] },
  { cluster: "alfombrillas-superficies-salto", slug: "mejores-esterillas-gorilla-mats", primaryKeyword: "mejores esterillas gorilla mats cardio", title: "Mejores Esterillas Gorilla Mats para Saltar y Gimnasio en Casa", amazonBrandsModels: ["Gorilla Mats Large 6x4", "Gorilla Mats 7x5", "Gorilla Mats Extra Thick Yoga"] },
];

// ============================================================================
// 5. 20 VS-COMPARISONS (Direct head-to-head commercial duels)
// ============================================================================
const VS_COMPARISONS = [
  { cluster: "cuerdas-velocidad-crossfit", slug: "picsil-bee-rope-vs-velites-fire-2-0", primaryKeyword: "picsil bee rope vs velites fire 2.0", title: "Picsil Bee Rope vs Velites Fire 2.0: Comparativa Velocidad", amazonBrandsModels: ["Picsil Bee Rope", "Velites Fire 2.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "picsil-sphinx-vs-picsil-bee-rope", primaryKeyword: "picsil sphinx vs picsil bee rope", title: "Picsil Sphinx vs Picsil Bee Rope: Diferencias y Cuál Elegir", amazonBrandsModels: ["Picsil Sphinx Rope", "Picsil Bee Rope"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rogue-sr-1-vs-rogue-sr-2", primaryKeyword: "rogue sr-1 vs rogue sr-2", title: "Rogue SR-1 vs Rogue SR-2S: Resina o Aluminio para tu Box", amazonBrandsModels: ["Rogue SR-1", "Rogue SR-2S 3.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "wod-nation-vs-degol-skipping-rope", primaryKeyword: "wod nation vs degol cuerda saltar", title: "WOD Nation vs DEGOL Skipping Rope: Duelo Superventas Amazon", amazonBrandsModels: ["WOD Nation Double Under Speed Rope", "DEGOL Ball Bearings"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "picsil-bee-rope-vs-rogue-sr-2", primaryKeyword: "picsil bee rope vs rogue sr-2", title: "Picsil Bee Rope vs Rogue SR-2S: Comparativa para Double Unders", amazonBrandsModels: ["Picsil Bee Rope", "Rogue SR-2S 3.0"] },
  { cluster: "cuerdas-velocidad-crossfit", slug: "rx-smart-gear-original-vs-rogue-sr-2", primaryKeyword: "rx smart gear vs rogue sr-2", title: "Rx Smart Gear Original vs Rogue SR-2: ¿Cable con Peso o Velocidad?", amazonBrandsModels: ["Rx Smart Gear Original", "Rogue SR-2S 3.0"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "velites-earth-2-0-vs-picsil-insigne", primaryKeyword: "velites earth 2.0 vs picsil insigne", title: "Velites Earth 2.0 vs Picsil Insigne: Duelo de Combas con Lastre", amazonBrandsModels: ["Velites Earth 2.0", "Picsil Insigne Rope"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "crossrope-get-lean-vs-get-strong", primaryKeyword: "crossrope get lean vs get strong", title: "Crossrope Get Lean vs Get Strong: Comparativa de Pesos y Uso", amazonBrandsModels: ["Crossrope Get Lean Set", "Crossrope Get Strong Set"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "crossrope-get-lean-vs-velites-earth-2-0", primaryKeyword: "crossrope vs velites earth 2.0", title: "Crossrope Get Lean vs Velites Earth 2.0: Cable Pesado o Mangos", amazonBrandsModels: ["Crossrope Get Lean Set", "Velites Earth 2.0"] },
  { cluster: "cuerdas-con-peso-lastre", slug: "proud-panda-vs-proiron-cuerda-peso", primaryKeyword: "cuerda battle rope vs lastre en mangos", title: "Proud Panda Heavy vs PROIRON Lastre: ¿Soga Pesada o Mangos?", amazonBrandsModels: ["Proud Panda Heavy 2 lb", "PROIRON Weighted Handle"] },
  { cluster: "cuerdas-boxeo-combate", slug: "everlast-cuero-vs-venum-challenger", primaryKeyword: "everlast cuero vs venum challenger", title: "Everlast Cuero vs Venum Challenger: ¿Clásico o Velocidad Boxeo?", amazonBrandsModels: ["Everlast Classic Leather", "Venum Challenger Speed"] },
  { cluster: "cuerdas-boxeo-combate", slug: "elite-srs-boxer-5mm-vs-title-licorice", primaryKeyword: "elite srs boxer 5mm vs title licorice", title: "Elite SRS Boxer 5 mm vs Title Licorice 2.0: Duelo de Boxeo PVC", amazonBrandsModels: ["Elite SRS Boxer 5mm PVC", "Title Boxing Licorice 2.0"] },
  { cluster: "cuerdas-boxeo-combate", slug: "rdx-aluminio-vs-leone-1947-boxeo", primaryKeyword: "rdx aluminio vs leone 1947 boxeo", title: "RDX Aluminio vs Leone 1947: Comparativa Combas de Combate", amazonBrandsModels: ["RDX Aluminum Boxing", "Leone 1947 AT812"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "renpho-smart-rope-vs-xiaomi-mijia", primaryKeyword: "renpho smart jump rope vs xiaomi mijia", title: "RENPHO Smart Jump Rope vs Xiaomi Mijia: Comparativa Sensores", amazonBrandsModels: ["RENPHO Smart Jump Rope R-Q008", "Xiaomi Mijia Smart Jump Rope"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "tangram-smart-rope-led-vs-rookie", primaryKeyword: "tangram smart rope led vs rookie", title: "Tangram Smart Rope LED vs Rookie: ¿Merece la Pena el Display Aéreo?", amazonBrandsModels: ["Tangram Smart Rope LED", "Tangram Smart Rope Rookie"] },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "xiaomi-mijia-vs-yunmai-smart-rope", primaryKeyword: "xiaomi mijia vs yunmai smart jump rope", title: "Xiaomi Mijia vs Yunmai Smart Jump Rope: Comparativa Ecosistema", amazonBrandsModels: ["Xiaomi Mijia Smart Jump Rope", "Yunmai Smart Rope SE"] },
  { cluster: "cuerdas-cuentas-freestyle", slug: "elite-srs-core-beaded-vs-freestyle-pvc", primaryKeyword: "cuerda de cuentas vs pvc freestyle", title: "Elite SRS Core Beaded vs Freestyle PVC: Cuál Elegir para Trucos", amazonBrandsModels: ["Elite SRS Core Beaded 1\"", "Elite SRS Freestyle PVC 8\""] },
  { cluster: "alfombrillas-superficies-salto", slug: "crossrope-mat-vs-elite-srs-mat", primaryKeyword: "crossrope mat vs elite srs jump rope mat", title: "Crossrope LE Mat vs Elite SRS Jump Rope Mat: Comparativa Real", amazonBrandsModels: ["Crossrope LE Jump Rope Mat", "Elite SRS Jump Rope Mat"] },
  { cluster: "alfombrillas-superficies-salto", slug: "gorilla-mats-vs-gxmmat-cardio", primaryKeyword: "gorilla mats vs gxmmat para saltar", title: "Gorilla Mats 6×4 vs Gxmmat 7 mm: Comparativa Esterillas Home Gym", amazonBrandsModels: ["Gorilla Mats Large 6x4", "Gxmmat Cardio 7mm"] },
  { cluster: "temporizadores-calzado-proteccion", slug: "gymboss-interval-timer-vs-timebirds", primaryKeyword: "gymboss vs timebirds temporizador", title: "Gymboss Interval Timer vs Timebirds Magnético: Cuál Comprar", amazonBrandsModels: ["Gymboss Classic Interval Timer", "Timebirds Magnetic Timer"] },
];

// ============================================================================
// 6. 150 INFORMATIONAL ARTICLES (Google Trends & Evergreen Spanish Topics, 0 images)
// Distributed cleanly across all 8 clusters (18-19 per cluster), ZERO overlap!
// ============================================================================
const INFORMATIONAL = [
  // Cluster 1: cuerdas-velocidad-crossfit (19 guides)
  { cluster: "cuerdas-velocidad-crossfit", slug: "como-hacer-double-unders-desde-cero", primaryKeyword: "como hacer double unders desde cero", title: "Cómo Hacer Double Unders Desde Cero: Progresión Paso a Paso" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "ejercicio-penguin-taps-timing-double-unders", primaryKeyword: "penguin taps ejercicio timing double unders", title: "Método Penguin Taps: Domina el Ritmo del Salto Doble Sin Cuerda" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "como-encadenar-50-double-unders-seguidos", primaryKeyword: "como encadenar 50 double unders unbroken", title: "Cómo Encadenar 25 y 50 Double Unders Unbroken Sin Perder Cadencia" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "como-hacer-triple-unders-tecnica", primaryKeyword: "como hacer triple unders tecnica crossfit", title: "Cómo Hacer Triple Unders: Altura, Velocidad de Muñeca y Cable" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "error-pike-y-tuck-en-double-unders", primaryKeyword: "corregir error pike y donkey kick double unders", title: "Cómo Corregir el Pike y el Taloneo (Donkey Kick) en Saltos Dobles" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "agarre-pinza-vs-agarre-completo-speed-rope", primaryKeyword: "agarre pinza vs agarre completo comba", title: "Agarre de Pinza vs Agarre Completo: Evita la Fatiga de Antebrazos" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "estrategia-wod-annie-flight-simulator", primaryKeyword: "estrategia wod annie y flight simulator comba", title: "Estrategia para WODs con Comba: Annie, Flight Simulator y Open" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "diferencia-rodamiento-simple-doble-360", primaryKeyword: "diferencia rodamiento simple y doble 360 comba", title: "Rodamiento Simple vs Doble Rodamiento 360° en Cuerdas de Velocidad" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "diametro-cable-1-8-vs-2-0-vs-2-5-mm", primaryKeyword: "diferencia grosor cable comba 1.8 2.0 2.5 mm", title: "Grosor de Cable (1.8, 2.0 y 2.5 mm): Cómo Cambia tu Velocidad" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "cadencia-optima-rpm-saltar-cuerda", primaryKeyword: "cadencia optima rpm al saltar la cuerda", title: "Cadencia Óptima al Saltar (100 a 180 RPM): Guía por Objetivo" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "por-que-se-tropieza-al-saltar-la-cuerda", primaryKeyword: "por que tropiezo al saltar la cuerda", title: "Por Qué Tropiezas Cada 10 Saltos: 7 Fallos Técnicos y Solución" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "posicion-codos-manos-pocket-position", primaryKeyword: "posicion correcta brazos y munecas saltar cuerda", title: "Posición de Codos y Muñecas (Pocket Position) al Saltar la Cuerda" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "asimetria-mano-dominante-al-girar-comba", primaryKeyword: "corregir asimetria manos al girar cuerda", title: "Asimetría de Manos al Girar la Comba: Cómo Nivelar el Arco" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "calentamiento-munecas-manguito-rotador-comba", primaryKeyword: "calentamiento munecas y hombros antes de saltar", title: "Calentamiento de Muñecas y Hombros en 4 Minutos Antes de Saltar" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "transicion-single-single-double-unbroken", primaryKeyword: "transicion single single double a double unders", title: "Cómo Pasar de Single-Single-Double a Saltos Dobles Continuos" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "recuperar-pulsaciones-entre-double-unders-burpees", primaryKeyword: "control respiracion double unders en wod", title: "Control de Respiración Entre Double Unders, Burpees y Thrusters" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "altura-ideal-salto-despegue-suelo", primaryKeyword: "cuanto despegar pies del suelo al saltar cuerda", title: "Altura Ideal de Salto: Por Qué Despegar Solo 2 cm Multiplica tu Fondo" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "saltos-dobles-cruzados-crossovers-crossfit", primaryKeyword: "como hacer crossovers con cuerda crossfit", title: "Cómo Dominar los Crossovers en CrossFit Sin Enredar el Cable" },
  { cluster: "cuerdas-velocidad-crossfit", slug: "test-velocidad-30-segundos-saltos-evaluacion", primaryKeyword: "test velocidad 30 segundos saltar la cuerda", title: "Test de 30 Segundos y 3 Minutos para Medir tu Nivel Real con Cuerda" },

  // Cluster 2: cuerdas-con-peso-lastre (18 guides)
  { cluster: "cuerdas-con-peso-lastre", slug: "beneficios-saltar-cuerda-con-peso-musculos", primaryKeyword: "beneficios saltar la cuerda con peso musculos", title: "Qué Músculos Trabaja la Cuerda con Peso y Beneficios Reales" },
  { cluster: "cuerdas-con-peso-lastre", slug: "peso-en-el-cable-vs-peso-en-los-mangos", primaryKeyword: "diferencia peso en cable vs peso en mangos comba", title: "Peso en el Cable vs Peso en los Mangos: Diferencia Biomecánica" },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuanto-peso-elegir-cuerda-lastrada-libras", primaryKeyword: "cuanto peso elegir en una cuerda para saltar", title: "Qué Peso Elegir en tu Cuerda Lastrada: ¼ lb, ½ lb, 1 lb o 2 lb" },
  { cluster: "cuerdas-con-peso-lastre", slug: "rutina-cuerda-pesada-hipertrofia-hombros-brazos", primaryKeyword: "rutina cuerda pesada para hombros y brazos", title: "Rutina con Cuerda Pesada para Fortalecer Hombros, Dorsal y Agarre" },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuantas-calorias-quema-cuerda-lastrada", primaryKeyword: "calorias quemadas cuerda pesada vs normal", title: "Calorías Quemadas con Cuerda Lastrada frente a Comba Ligera" },
  { cluster: "cuerdas-con-peso-lastre", slug: "rutina-hibrida-cuerda-pesada-calistenia", primaryKeyword: "rutina cuerda pesada y calistenia full body", title: "Circuito Full Body Combinando Cuerda Lastrada, Flexiones y Dominadas" },
  { cluster: "cuerdas-con-peso-lastre", slug: "rutina-cuerda-con-peso-y-kettlebell", primaryKeyword: "rutina cuerda para saltar y kettlebell", title: "Entrenamiento Metabólico Híbrido con Cuerda Pesada y Kettlebell" },
  { cluster: "cuerdas-con-peso-lastre", slug: "proteger-munecas-codo-con-sogas-pesadas", primaryKeyword: "evitar dolor munecas y codo cuerda pesada", title: "Cómo Proteger Muñecas y Epicóndilo al Entrenar con Sogas de 1 kg" },
  { cluster: "cuerdas-con-peso-lastre", slug: "frecuencia-semanal-entrenar-cuerda-pesada", primaryKeyword: "cuantas veces por semana usar cuerda pesada", title: "Cuántos Días por Semana Entrenar con Cuerda Lastrada Sin Sobrecarga" },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerda-pesada-para-principiantes-feedback", primaryKeyword: "es buena la cuerda con peso para principiantes", title: "Por Qué una Cuerda de ¼ lb o ½ lb Facilita Aprender a Saltar" },
  { cluster: "cuerdas-con-peso-lastre", slug: "fortalecer-core-y-abdomen-con-cuerda-lastrada", primaryKeyword: "trabajar abdomen y core con cuerda pesada", title: "Activación Real del Core y Antirotación con Cuerda Lastrada" },
  { cluster: "cuerdas-con-peso-lastre", slug: "como-integrar-battle-jump-rope-en-hiit", primaryKeyword: "como entrenar con battle jump rope en hiit", title: "Cómo Integrar la Battle Jump Rope (1,5–2 kg) en Bloques HIIT Cortos" },
  { cluster: "cuerdas-con-peso-lastre", slug: "progresion-4-semanas-pasar-cuerda-ligera-pesada", primaryKeyword: "progresion pasar de cuerda ligera a pesada", title: "Plan de 4 Semanas para Pasar de Cuerda Ligera a Cable de 1 Libra" },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerda-pesada-para-definicion-y-perdida-grasa", primaryKeyword: "cuerda con peso para bajar de peso y definir", title: "Cuerda con Peso para Pérdida de Grasa y Conservación Muscular" },
  { cluster: "cuerdas-con-peso-lastre", slug: "alternancia-cables-ligero-pesado-misma-sesion", primaryKeyword: "alternar cuerda ligera y pesada en un entrenamiento", title: "Entrenamiento por Contraste: Alternar Cable Ligero y Cable Pesado" },
  { cluster: "cuerdas-con-peso-lastre", slug: "fuerza-agarre-antebrazo-grappling-escalada-soga", primaryKeyword: "mejorar fuerza de agarre con cuerda pesada", title: "Fuerza de Agarre y Antebrazos con Soga Pesada para BJJ y Escalada" },
  { cluster: "cuerdas-con-peso-lastre", slug: "errores-comunes-al-saltar-con-soga-pesada", primaryKeyword: "errores al saltar con cuerda pesada", title: "6 Errores Frecuentes al Saltar con Cuerda Pesada y Cómo Corregirlos" },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerda-pesada-en-casa-espacio-minimo", primaryKeyword: "entrenar con cuerda pesada en espacios pequenos", title: "Cómo Entrenar con Cuerda Pesada en Espacios Reducidos con Seguridad" },
  { cluster: "cuerdas-con-peso-lastre", slug: "cuerda-pesada-postura-espalda-alta-escapulas", primaryKeyword: "saltar cuerda pesada mejora postura espalda alta", title: "Cuerda Pesada y Postura: Cómo Fortalecer Escápulas y Espalda Alta" },

  // Cluster 3: cuerdas-boxeo-combate (19 guides)
  { cluster: "cuerdas-boxeo-combate", slug: "como-hacer-paso-del-boxeador-boxer-step", primaryKeyword: "como hacer el paso del boxeador con cuerda", title: "Cómo Hacer el Paso del Boxeador (Boxer Step): Técnica y Ritmo" },
  { cluster: "cuerdas-boxeo-combate", slug: "por-que-los-boxeadores-saltan-la-cuerda", primaryKeyword: "por que los boxeadores saltan la cuerda", title: "Por Qué los Boxeadores Saltan la Cuerda: Transferencia Real al Ring" },
  { cluster: "cuerdas-boxeo-combate", slug: "rutina-cuerda-boxeo-3-asaltos-calentamiento", primaryKeyword: "rutina saltar cuerda boxeo 3 rounds calentamiento", title: "Rutina de Cuerda de 3 Asaltos de Boxeo para Calentamiento Completo" },
  { cluster: "cuerdas-boxeo-combate", slug: "ritmo-pendulo-sovietico-con-cuerda", primaryKeyword: "paso del pendulo boxeo con cuerda", title: "Paso del Péndulo Soviético con Cuerda: Desplazamiento y Balance" },
  { cluster: "cuerdas-boxeo-combate", slug: "juego-de-pies-pivotes-desplazamientos-cuerda", primaryKeyword: "ejercicios footwork boxeo con cuerda", title: "Ejercicios de Footwork de Boxeo con Cuerda: Pivotes y Laterales" },
  { cluster: "cuerdas-boxeo-combate", slug: "como-hacer-heel-toe-tap-talon-punta", primaryKeyword: "como hacer heel toe tap saltar cuerda", title: "Paso Talón-Punta (Heel-Toe Tap) de Boxeo: Tutorial Progresivo" },
  { cluster: "cuerdas-boxeo-combate", slug: "ali-shuffle-con-cuerda-boxeo", primaryKeyword: "como hacer ali shuffle con cuerda", title: "Cómo Hacer el Ali Shuffle Saltando la Cuerda Sin Perder Sincronía" },
  { cluster: "cuerdas-boxeo-combate", slug: "high-knees-rodillas-arriba-cuerda-sprint", primaryKeyword: "high knees saltando la cuerda tecnica", title: "High Knees (Rodillas Arriba) con Cuerda para Explosividad en Ring" },
  { cluster: "cuerdas-boxeo-combate", slug: "resistencia-hombros-guardia-alta-cuerda", primaryKeyword: "resistencia de hombros boxeo saltando la cuerda", title: "Resistencia Isométrica de Hombros con Cuerda para No Bajar la Guardia" },
  { cluster: "cuerdas-boxeo-combate", slug: "entrenamiento-cuerda-estilo-muay-thai", primaryKeyword: "entrenamiento cuerda estilo muay thai tailandia", title: "Entrenamiento de Cuerda Estilo Muay Thai: 15 Minutos con Tubo Pesado" },
  { cluster: "cuerdas-boxeo-combate", slug: "cuerda-cuero-vs-pvc-para-boxeo", primaryKeyword: "cuerda de cuero vs pvc para boxeo", title: "Cuerda de Cuero vs PVC en Boxeo: Tacto, Velocidad y Mantenimiento" },
  { cluster: "cuerdas-boxeo-combate", slug: "sprints-finales-30-segundos-cierre-asalto", primaryKeyword: "sprints finales 30 segundos boxeo cuerda", title: "Cómo Programar Sprints Finales de 15 y 30 s al Cierre de Cada Asalto" },
  { cluster: "cuerdas-boxeo-combate", slug: "combinacion-cuerda-y-sombra-boxeo-casa", primaryKeyword: "rutina cuerda y sombra de boxeo en casa", title: "Rutina de 20 Minutos Combinando Asaltos de Cuerda y Sombra de Boxeo" },
  { cluster: "cuerdas-boxeo-combate", slug: "combinacion-cuerda-y-saco-pesado-acondicionamiento", primaryKeyword: "entrenamiento cuerda y saco de boxeo", title: "Circuito de Acondicionamiento Alternando Cuerda y Saco Pesado" },
  { cluster: "cuerdas-boxeo-combate", slug: "coordinacion-mano-pie-timing-sparring", primaryKeyword: "mejorar coordinacion y reflejos boxeo cuerda", title: "Cómo Mejora la Cuerda tu Timing, Distancia y Reflejos en Sparring" },
  { cluster: "cuerdas-boxeo-combate", slug: "respiracion-nasal-exhalacion-ritmica-boxeo", primaryKeyword: "como respirar al saltar la cuerda en boxeo", title: "Respiración Nasal y Control del Ritmo Cardíaco en Asaltos de 3 Minutos" },
  { cluster: "cuerdas-boxeo-combate", slug: "saltar-cuerda-corte-peso-aerobico-seguro", primaryKeyword: "saltar la cuerda para bajar categoria peso boxeo", title: "Cardio con Cuerda en Fase de Definición y Corte de Peso Responsable" },
  { cluster: "cuerdas-boxeo-combate", slug: "como-cambiar-de-ritmo-lento-rapido-ring", primaryKeyword: "cambios de ritmo saltando la cuerda boxeo", title: "Cambios de Ritmo (Lento-Explosivo) con Cuerda para Deportes de Combate" },
  { cluster: "cuerdas-boxeo-combate", slug: "preparar-cuerda-cuero-nueva-ablandar", primaryKeyword: "como ablandar y cuidar cuerda de cuero boxeo", title: "Cómo Ablandar, Hidratar y Conservar una Cuerda de Cuero de Boxeo" },

  // Cluster 4: cuerdas-inteligentes-sin-cable (18 guides)
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "como-funcionan-sensores-hall-cuerdas-inteligentes", primaryKeyword: "como funcionan sensores hall cuerda inteligente", title: "Cómo Funcionan los Sensores Hall en las Cuerdas Inteligentes" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "sirve-saltar-cuerda-sin-cable-resultados", primaryKeyword: "sirve saltar la cuerda sin cable beneficios", title: "¿Funciona Realmente la Cuerda Sin Cable? Gasto Calórico y Límites" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "cuerda-sin-cable-vs-cuerda-tradicional", primaryKeyword: "cuerda sin cable vs cuerda normal diferencias", title: "Cuerda Sin Cable vs Cuerda Tradicional: Biomecánica y Coordinación" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "precision-contador-calorias-cuerda-inteligente", primaryKeyword: "son precisos los contadores de calorias en combas", title: "Qué Tan Preciso Es el Contador de Saltos y Calorías de una Smart Rope" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "entrenar-saltando-departamento-techo-bajo", primaryKeyword: "como saltar la cuerda en departamento techo bajo", title: "Cómo Saltar en un Departamento con Techo Bajo Sin Golpear Lámparas" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "sincronizar-cuerda-inteligente-apple-watch-strava", primaryKeyword: "sincronizar cuerda inteligente con apple watch strava", title: "Cómo Sincronizar tus Saltos con Apple Health, Google Fit y Strava" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "medir-saltos-con-reloj-deportivo-garmin-apple", primaryKeyword: "medir saltos de cuerda con apple watch o garmin", title: "Cómo Registrar Entrenamientos de Cuerda en Garmin, Polar y Apple Watch" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "rutina-10-minutos-cuerda-sin-cable-oficina-casa", primaryKeyword: "rutina 10 minutos cuerda sin cable en casa", title: "Rutina de 10 Minutos con Cuerda Sin Cable para Pausas Activas en Casa" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "como-calibrar-contador-saltos-evitar-fallos", primaryKeyword: "calibrar contador saltos cuerda digital errores", title: "Cómo Evitar Falsos Conteos en Cuerdas Digitales e Inteligentes" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "bateria-usb-c-vs-pilas-aaa-combas-digitales", primaryKeyword: "cuerda inteligente bateria recargable vs pilas", title: "Batería Recargable USB-C vs Pilas AAA en Combas Inteligentes" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "modos-entrenamiento-apps-salto-libre-objetivo", primaryKeyword: "modos entrenamiento app cuerda inteligente", title: "Salto Libre, Cuenta Regresiva y Retos por Objetivo en Apps de Salto" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "cuerda-inalambrica-para-personas-con-sobrepeso", primaryKeyword: "cuerda sin cable para empezar con sobrepeso", title: "Cuerda Sin Cable para Principiantes con Sobrepeso: Inicio Sin Tropiezos" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "como-pasar-de-bolas-inalambricas-a-cable-real", primaryKeyword: "como pasar de cuerda sin cable a cuerda real", title: "Transición de Bolas Inalámbricas a Cable Real en 2 Semanas" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "gamificacion-retos-diarios-constancia-salto", primaryKeyword: "mantener constancia saltando la cuerda con retos", title: "Cómo Usar Métricas Diarias y Rachas para Mantener el Hábito del Salto" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "tecnologia-persistencia-retiniana-cuerdas-led", primaryKeyword: "como funciona pantalla aire cuerda led tangram", title: "Cómo Proyectan el Contador en el Aire las Cuerdas Inteligentes LED" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "cuantos-saltos-equivalen-a-10000-pasos", primaryKeyword: "cuantos saltos de cuerda equivalen a 10000 pasos", title: "Cuántos Saltos de Cuerda Equivalen a Caminar 10.000 Pasos Diarios" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "seguimiento-cadencia-rpm-apps-fitness", primaryKeyword: "analizar cadencia rpm progreso saltar cuerda", title: "Cómo Interpretar tu Cadencia Media y Racha Máxima en la App" },
  { cluster: "cuerdas-inteligentes-sin-cable", slug: "viajar-con-cuerda-sin-cable-cardio-hotel", primaryKeyword: "entrenar cardio en hotel con cuerda sin cable", title: "Cardio en Habitaciones de Hotel con Cuerda Dual e Inalámbrica" },

  // Cluster 5: cuerdas-cuentas-freestyle (19 guides)
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-empezar-a-saltar-la-cuerda-desde-cero", primaryKeyword: "como aprender a saltar la cuerda desde cero", title: "Cómo Aprender a Saltar la Cuerda Desde Cero: Guía de 14 Días" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "por-que-cuerda-de-cuentas-mejor-principiantes", primaryKeyword: "ventajas cuerda de cuentas para principiantes", title: "Por Qué la Cuerda de Cuentas Es la Mejor Escuela para Principiantes" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-cruce-criss-cross-cuerda", primaryKeyword: "como hacer el cruce criss cross con cuerda", title: "Cómo Hacer el Cruce (Criss-Cross) Sin Encoger los Hombros" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-side-swing-balanceo-lateral", primaryKeyword: "como hacer side swing con cuerda de saltar", title: "Side Swing (Balanceo Lateral): El Movimiento Clave para Descansar Saltando" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-saltar-hacia-atras-beneficios-tecnica", primaryKeyword: "como saltar la cuerda hacia atras tecnica", title: "Cómo Saltar la Cuerda Hacia Atrás: Coordinación y Equilibrio" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-paso-southpaw-y-eb-cross", primaryKeyword: "como hacer truco eb cross y southpaw cuerda", title: "Tutorial de Trucos Intermedios: Southpaw y Cruce por Detrás (EB)" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-mic-release-freestyle-cuerda", primaryKeyword: "como hacer mic release con cuerda de saltar", title: "Cómo Aprender el Mic Release (Soltar y Atrapar el Mango) Paso a Paso" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "saltar-al-ritmo-de-la-musica-bpm-ideales", primaryKeyword: "bpm musica ideal para saltar la cuerda", title: "Saltar al Ritmo de la Música: Qué BPM Elegir (120 a 145 BPM)" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-ensenar-a-ninos-a-saltar-la-cuerda", primaryKeyword: "como ensenar a un nino a saltar la cuerda", title: "Cómo Enseñar a Niños de 5 a 10 Años a Saltar la Cuerda Jugando" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-saltar-double-dutch-dos-cuerdas", primaryKeyword: "como entrar y saltar en double dutch", title: "Cómo Entrar, Girar y Saltar en Double Dutch (Dos Cuerdas Largas)" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "beneficios-motores-saltar-cuerda-infancia", primaryKeyword: "beneficios saltar la cuerda en ninos coordinacion", title: "Beneficios Psicomotores y Óseos de Saltar la Cuerda en la Infancia" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-giro-360-y-180-saltando", primaryKeyword: "como hacer giro 180 y 360 saltando la cuerda", title: "Cómo Hacer Giros de 180° y 360° en el Aire Sin Frenar la Cuerda" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "diferencia-salto-basico-y-paso-alterno", primaryKeyword: "diferencia salto basico y paso alterno comba", title: "Salto Básico (Dos Pies) vs Paso Alterno: Cuál Quema Más y Cansa Menos" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-paso-skier-y-bell-jump", primaryKeyword: "paso esquiador y campana saltando la cuerda", title: "Variaciones Dinámicas: Paso Esquiador (Skier) y Campana (Bell Jump)" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-encadenar-combos-freestyle-30-segundos", primaryKeyword: "como crear combos freestyle cuerda de saltar", title: "Cómo Construir tus Primeros Combos Fluidos de Freestyle de 30 s" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-hacer-toad-y-leg-over-cuerda", primaryKeyword: "como hacer truco toad saltando la cuerda", title: "Trucos Avanzados de Freestyle: Guía Paso a Paso del Toad" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "cuerda-cuentas-cortas-1-pulgada-vs-2-pulgadas", primaryKeyword: "diferencia cuentas 1 pulgada vs 2 pulgadas cuerda", title: "Cuentas Cortas (1\") vs Cuentas Largas (2\"): Peso, Sonido y Control" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "como-ajustar-acortar-cuerda-de-cuentas", primaryKeyword: "como acortar y ajustar una cuerda de cuentas", title: "Cómo Acortar y Anudar Correctamente una Cuerda de Cuentas" },
  { cluster: "cuerdas-cuentas-freestyle", slug: "beneficios-cognitivos-coordinacion-adultos-salto", primaryKeyword: "beneficios cognitivos saltar la cuerda adultos", title: "Coordinación Interhemisférica y Agilidad Mental al Aprender Trucos" },

  // Cluster 6: alfombrillas-superficies-salto (18 guides)
  { cluster: "alfombrillas-superficies-salto", slug: "mejores-y-peores-superficies-para-saltar", primaryKeyword: "mejor superficie para saltar la cuerda", title: "Mejores y Peores Superficies para Saltar: Madera, Caucho y Asfalto" },
  { cluster: "alfombrillas-superficies-salto", slug: "como-saltar-en-piso-sin-molestar-vecinos", primaryKeyword: "como saltar la cuerda en piso sin molestar vecinos", title: "Cómo Saltar la Cuerda en un Piso Sin Molestar a los Vecinos de Abajo" },
  { cluster: "alfombrillas-superficies-salto", slug: "grosor-ideal-alfombrilla-salto-6mm-vs-8mm", primaryKeyword: "grosor ideal alfombrilla para saltar la cuerda", title: "Grosor y Densidad Ideal (6 mm vs 8 mm vs 12 mm): Por Qué No Vale Muy Blanda" },
  { cluster: "alfombrillas-superficies-salto", slug: "por-que-no-usar-esterilla-yoga-para-saltar", primaryKeyword: "se puede saltar la cuerda sobre esterilla de yoga", title: "Por Qué una Esterilla de Yoga Fina Se Destroza y Frena tu Cuerda" },
  { cluster: "alfombrillas-superficies-salto", slug: "como-proteger-cable-acero-en-hormigon-asfalto", primaryKeyword: "saltar la cuerda en asfalto sin romper el cable", title: "Cómo Saltar sobre Asfalto u Hormigón Sin Destruir el Cable en 1 Semana" },
  { cluster: "alfombrillas-superficies-salto", slug: "pvc-alta-densidad-vs-tpe-vs-caucho-alfombrillas", primaryKeyword: "pvc alta densidad vs tpe vs caucho alfombrilla salto", title: "PVC de Alta Densidad vs TPE vs Caucho: Qué Material Rebota Mejor" },
  { cluster: "alfombrillas-superficies-salto", slug: "tamano-minimo-alfombrilla-salto-espacio", primaryKeyword: "medidas minimas espacio y alfombrilla para saltar", title: "Espacio Mínimo y Medidas de Alfombrilla para Saltar Seguro en Casa" },
  { cluster: "alfombrillas-superficies-salto", slug: "saltar-sobre-cesped-o-arena-pros-y-riesgos", primaryKeyword: "se puede saltar la cuerda en cesped o arena", title: "Saltar la Cuerda en Césped o Arena: Impacto, Tropiezos y Estabilidad" },
  { cluster: "alfombrillas-superficies-salto", slug: "como-limpiar-desinfectar-alfombrilla-salto", primaryKeyword: "como limpiar y cuidar alfombrilla de salto", title: "Cómo Limpiar, Desinfectar y Enrollar tu Alfombrilla Sin Deformarla" },
  { cluster: "alfombrillas-superficies-salto", slug: "evitar-que-alfombrilla-resbale-en-parquet", primaryKeyword: "evitar que la esterilla de salto resbale en suelo", title: "Cómo Evitar que la Alfombrilla Se Desplace en Suelos de Parquet o Gres" },
  { cluster: "alfombrillas-superficies-salto", slug: "reducir-impacto-rodillas-con-superficie-adecuada", primaryKeyword: "absorcion de impacto alfombrilla en rodillas y tobillos", title: "Cuánta Carga Articular Absorbe una Alfombrilla de Alta Densidad" },
  { cluster: "alfombrillas-superficies-salto", slug: "montar-rincon-salto-en-garaje-o-terraza", primaryKeyword: "como montar zona de salto con cuerda en casa", title: "Cómo Montar una Zona Permanente de Salto y Boxeo en 2 m²" },
  { cluster: "alfombrillas-superficies-salto", slug: "borde-biselado-en-alfombrillas-seguridad", primaryKeyword: "importancia bordes biselados alfombrilla cardio", title: "Bordes Biselados y Superficie Texturizada: Claves Anti-Tropiezo" },
  { cluster: "alfombrillas-superficies-salto", slug: "saltar-con-cuerda-frio-invierno-exterior", primaryKeyword: "saltar la cuerda en invierno frio exterior pvc", title: "Cómo Afecta el Frío al PVC y al Caucho al Entrenar en Exterior" },
  { cluster: "alfombrillas-superficies-salto", slug: "proteger-suelo-parquet-latigazos-cable-acero", primaryKeyword: "evitar rayar suelo parquet al saltar la cuerda", title: "Cómo Evitar Marcas y Arañazos en el Parquet por Latigazos del Cable" },
  { cluster: "alfombrillas-superficies-salto", slug: "alfombrilla-ovalada-vs-rectangular-xl", primaryKeyword: "alfombrilla ovalada vs rectangular para saltar", title: "Alfombrilla Ovalada Compacta vs Esterilla Rectangular XL: Ventajas" },
  { cluster: "alfombrillas-superficies-salto", slug: "ruido-acustico-cuerda-cable-vs-pvc-en-casa", primaryKeyword: "que cuerda hace menos ruido en casa", title: "Nivel de Ruido en Casa: Cable de Acero, PVC 5 mm, Cuentas y Sin Cable" },
  { cluster: "alfombrillas-superficies-salto", slug: "cuanto-dura-una-alfombrilla-salto-uso-diario", primaryKeyword: "vida util alfombrilla para saltar la cuerda", title: "Vida Útil de una Alfombrilla de Salto y Señales de Pérdida de Densidad" },

  // Cluster 7: repuestos-mantenimiento-ajuste (19 guides)
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-medir-longitud-cuerda-segun-estatura", primaryKeyword: "como medir la longitud correcta de una cuerda para saltar", title: "Cómo Medir la Longitud Exacta de tu Cuerda Según Estatura y Nivel" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-quitar-memoria-y-curvas-cuerda-pvc", primaryKeyword: "como quitar dobleces y memoria a una cuerda nueva", title: "Cómo Quitar las Curvas y la Memoria a una Cuerda de PVC Nueva" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-cortar-cable-acero-sin-deshilachar", primaryKeyword: "como cortar cable de acero cuerda saltar sin deshilachar", title: "Cómo Cortar un Cable de Acero Recubierto Sin Deshilacharlo" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-ajustar-tornillo-prisionero-topes-comba", primaryKeyword: "como ajustar tornillo prisionero tope cuerda velocidad", title: "Cómo Fijar el Tornillo Prisionero y Dejar Holgura de Reserva" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "lubricar-limpiar-rodamientos-cuerda-velocidad", primaryKeyword: "como limpiar y lubricar rodamientos comba crossfit", title: "Mantenimiento de Rodamientos: Lubricación en Seco PTFE vs Aceite" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "cada-cuanto-cambiar-cable-acero-senales", primaryKeyword: "cuando cambiar el cable de una cuerda de saltar", title: "Cuándo Cambiar el Cable de tu Comba: 5 Señales de Rotura Inminente" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-enrollar-guardar-comba-sin-doblar", primaryKeyword: "como guardar cuerda de saltar sin que se doble", title: "Cómo Enrollar y Colgar tu Cuerda para Evitar Nudos y Pliegues" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "compatibilidad-cables-repuesto-entre-marcas", primaryKeyword: "son universales los cables de repuesto de combas", title: "Compatibilidad de Cables de Repuesto: Qué Grosores Sirven en Cada Mango" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "reparar-recubrimiento-pelado-cable-acero", primaryKeyword: "reparar cable pelado cuerda para saltar", title: "Recubrimiento Pelado en el Centro del Cable: ¿Reparar o Sustituir?" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "ajustar-longitud-segun-grosor-suela-zapatillas", primaryKeyword: "ajustar comba segun grosor suela zapatillas", title: "Cómo Influye el Grosor de la Suela de tus Zapatillas en el Largo" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "limpiar-mangos-aluminio-espuma-sudor", primaryKeyword: "como limpiar mangos de espuma y aluminio comba", title: "Cómo Limpiar el Sudor y Magnesio de Mangos de Aluminio y Espuma" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-cambiar-rodamientos-gastados-mango", primaryKeyword: "como cambiar rodamientos de una comba", title: "Cómo Detectar y Reemplazar Rodamientos Bloqueados en tu Speed Rope" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "diferencia-recubrimiento-pvc-vs-nylon-cable", primaryKeyword: "cable recubierto de nylon vs pvc diferencias", title: "Cable Recubierto de Nylon vs PVC: Resistencia Térmica y Fricción" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "por-que-se-suelta-el-tope-al-saltar-rapido", primaryKeyword: "solucion se suelta tope tornillo cuerda saltar", title: "Por Qué Se Afloja el Tope del Cable en Pleno WOD y Cómo Fijarlo" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "longitud-ideal-para-personas-bajas-o-altas", primaryKeyword: "tabla tallas cuerda saltar por altura", title: "Guía de Ajuste Extremo: Cuerdas para Personas de 1,50 m y de +1,95 m" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "como-saber-si-tu-cuerda-es-demasiado-larga", primaryKeyword: "senales cuerda para saltar demasiado larga o corta", title: "Señales Claras de que tu Cuerda Es Demasiado Larga o Demasiado Corta" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "reemplazar-tapones-goma-extremos-cable", primaryKeyword: "para que sirven los tapones goma puntas cable", title: "Por Qué Nunca Debes Dejar la Punta del Cable de Acero Sin Capuchón" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "peso-ideal-mangos-aluminio-vs-polimero", primaryKeyword: "mangos aluminio vs plastico abs cuerda saltar", title: "Mangos de Aluminio Moleteado vs Polímero ABS: Agarre con Sudor" },
  { cluster: "repuestos-mantenimiento-ajuste", slug: "checklist-revision-mensual-equipo-salto", primaryKeyword: "mantenimiento preventivo cuerda de saltar checklist", title: "Checklist Mensual de Revisión para Que tu Cuerda Dure Años" },

  // Cluster 8: temporizadores-calzado-proteccion (19 guides)
  { cluster: "temporizadores-calzado-proteccion", slug: "cuantas-calorias-se-queman-saltando-la-cuerda", primaryKeyword: "cuantas calorias se queman saltando la cuerda", title: "Cuántas Calorías Se Queman Saltando la Cuerda en 10, 15 y 30 Minutos" },
  { cluster: "temporizadores-calzado-proteccion", slug: "saltar-la-cuerda-vs-correr-comparativa", primaryKeyword: "saltar la cuerda vs correr cual es mejor", title: "Saltar la Cuerda vs Correr: Calorías, Impacto en Rodillas y Tiempo" },
  { cluster: "temporizadores-calzado-proteccion", slug: "saltar-la-cuerda-vs-bicicleta-eliptica", primaryKeyword: "saltar la cuerda vs bicicleta estatica y eliptica", title: "Saltar la Cuerda vs Bicicleta Estática y Elíptica para Quemar Grasa" },
  { cluster: "temporizadores-calzado-proteccion", slug: "reto-30-dias-saltando-la-cuerda-plan-realista", primaryKeyword: "reto 30 dias saltando la cuerda resultados", title: "Reto de 30 Días Saltando la Cuerda: Cambios Reales y Plan Seguro" },
  { cluster: "temporizadores-calzado-proteccion", slug: "como-prevenir-periostitis-tibial-al-saltar", primaryKeyword: "como prevenir dolor espinillas periostitis tibial saltar cuerda", title: "Periostitis Tibial (Shin Splints) al Saltar: Causas y Prevención" },
  { cluster: "temporizadores-calzado-proteccion", slug: "dolor-gemelos-soleo-tras-saltar-cuerda", primaryKeyword: "dolor gemelos despues de saltar la cuerda solucion", title: "Dolor de Gemelos y Sóleo al Saltar: Agujetas vs Sobrecarga Tendinosa" },
  { cluster: "temporizadores-calzado-proteccion", slug: "fascitis-plantar-dolor-metatarso-saltar-cuerda", primaryKeyword: "fascitis plantar y dolor planta pie al saltar", title: "Fascitis Plantar y Dolor en Metatarsos al Saltar: Descarga y Calzado" },
  { cluster: "temporizadores-calzado-proteccion", slug: "impacto-saltar-cuerda-en-rodillas-menisco", primaryKeyword: "es malo saltar la cuerda para las rodillas", title: "Saltar la Cuerda y Rodillas: Cuándo Fortalece y Cuándo Evitarlo" },
  { cluster: "temporizadores-calzado-proteccion", slug: "saltar-cuerda-descalzo-vs-con-zapatillas", primaryKeyword: "es bueno saltar la cuerda descalzo", title: "Saltar la Cuerda Descalzo vs con Zapatillas: Riesgos y Adaptación" },
  { cluster: "temporizadores-calzado-proteccion", slug: "saltar-la-cuerda-despues-de-los-40-y-50-anos", primaryKeyword: "saltar la cuerda a los 40 y 50 anos beneficios", title: "Saltar la Cuerda a los 40 y 50 Años: Densidad Ósea y Precauciones" },
  { cluster: "temporizadores-calzado-proteccion", slug: "suelo-pelvico-saltar-cuerda-progresion-segura", primaryKeyword: "suelo pelvico y saltar la cuerda mujeres", title: "Suelo Pélvico y Salto con Cuerda: Progresión Segura y Señales de Alerta" },
  { cluster: "temporizadores-calzado-proteccion", slug: "protocolo-tabata-vs-emom-vs-amrap-cuerda", primaryKeyword: "diferencia tabata emom amrap con cuerda", title: "Tabata vs EMOM vs AMRAP con Cuerda: Cómo Configurar tu Temporizador" },
  { cluster: "temporizadores-calzado-proteccion", slug: "entrenamiento-zona-2-cardio-con-cuerda", primaryKeyword: "cardio zona 2 saltando la cuerda frecuencia cardiaca", title: "Cómo Mantener Zona 2 Cardiovascular Saltando la Cuerda Sin Disparar Pulso" },
  { cluster: "temporizadores-calzado-proteccion", slug: "rutina-hiit-15-minutos-efecto-epoc-cuerda", primaryKeyword: "rutina hiit 15 minutos con cuerda quemar grasa", title: "Rutina HIIT de 15 Minutos con Cuerda para Maximizar el Efecto EPOC" },
  { cluster: "temporizadores-calzado-proteccion", slug: "saltar-cuerda-para-corredores-cadencia-running", primaryKeyword: "beneficios saltar la cuerda para runners corredores", title: "Saltar la Cuerda para Corredores: Mejora Reactividad de Tobillo y Cadencia" },
  { cluster: "temporizadores-calzado-proteccion", slug: "saltar-cuerda-mejorar-salto-vertical-baloncesto", primaryKeyword: "mejorar salto vertical baloncesto saltando cuerda", title: "Pliometría de Cuerda para Aumentar el Salto Vertical en Baloncesto y Vóley" },
  { cluster: "temporizadores-calzado-proteccion", slug: "estiramientos-post-sesion-gemelos-aquiles", primaryKeyword: "estiramientos despues de saltar la cuerda", title: "Estiramientos de 5 Minutos Tras Saltar: Gemelos, Sóleo, Aquiles y Planta" },
  { cluster: "temporizadores-calzado-proteccion", slug: "cuanto-tiempo-saltar-al-dia-principiante-avanzado", primaryKeyword: "cuanto tiempo saltar la cuerda al dia", title: "Cuánto Tiempo Saltar la Cuerda al Día Según tu Nivel (Semana 1 a 12)" },
  { cluster: "temporizadores-calzado-proteccion", slug: "hidratacion-electrolitos-sesiones-intensas-comba", primaryKeyword: "hidratacion y electrolitos cardio intenso cuerda", title: "Hidratación y Reposición de Electrolitos en Sesiones Intensas de Cardio" },
];

// ============================================================================
// Assemble 150 TX + 150 INFO = 300 Total
// ============================================================================
const allTx = [
  ...TOP_RANKINGS.map((x) => ({ ...x, type: "transactional", transactionalSubtype: "top-ranking", requiresImage: true })),
  ...SINGLE_PRODUCTS.map((x) => ({ ...x, type: "transactional", transactionalSubtype: "single-product", requiresImage: Boolean(x.requiresImage) })),
  ...PRODUCT_TYPES.map((x) => ({ ...x, type: "transactional", transactionalSubtype: "product-type", requiresImage: false })),
  ...BRANDS.map((x) => ({ ...x, type: "transactional", transactionalSubtype: "brand", requiresImage: false })),
  ...VS_COMPARISONS.map((x) => ({ ...x, type: "transactional", transactionalSubtype: "vs-comparison", requiresImage: false })),
];

const allInfo = INFORMATIONAL.map((x) => ({
  ...x,
  type: "informational",
  transactionalSubtype: null,
  requiresImage: false,
  amazonBrandsModels: [],
  visual: null,
}));

if (allTx.length !== 150) {
  throw new Error(`Expected 150 TX, got ${allTx.length}`);
}
if (allInfo.length !== 150) {
  throw new Error(`Expected 150 INFO, got ${allInfo.length}`);
}

const CLUSTERS_ORDER = [
  "cuerdas-velocidad-crossfit",
  "cuerdas-con-peso-lastre",
  "cuerdas-boxeo-combate",
  "cuerdas-inteligentes-sin-cable",
  "cuerdas-cuentas-freestyle",
  "alfombrillas-superficies-salto",
  "repuestos-mantenimiento-ajuste",
  "temporizadores-calzado-proteccion",
];

// ============================================================================
// Pick 60 Day-1 Indexed Articles (30 TX including all 20 requiresImage + 30 INFO)
// Ensuring 7-8 active articles per cluster on Day 1!
// ============================================================================
const day1Tx = [];
const vaultTxPool = [];

// First add all 20 requiresImage items to Day-1
for (const item of allTx) {
  if (item.requiresImage) day1Tx.push(item);
  else vaultTxPool.push(item);
}

// Count Day-1 TX per cluster so far, top up to 30 TX evenly across all 8 clusters (aiming 3-4 TX/cluster)
const txCountByCluster = new Map(CLUSTERS_ORDER.map((c) => [c, 0]));
for (const x of day1Tx) txCountByCluster.set(x.cluster, (txCountByCluster.get(x.cluster) || 0) + 1);

while (day1Tx.length < 30) {
  // Pick cluster with lowest Day-1 TX count
  const sortedClusters = [...CLUSTERS_ORDER].sort(
    (a, b) => (txCountByCluster.get(a) || 0) - (txCountByCluster.get(b) || 0)
  );
  let picked = false;
  for (const c of sortedClusters) {
    const idx = vaultTxPool.findIndex((x) => x.cluster === c);
    if (idx >= 0) {
      const [moved] = vaultTxPool.splice(idx, 1);
      day1Tx.push(moved);
      txCountByCluster.set(c, (txCountByCluster.get(c) || 0) + 1);
      picked = true;
      break;
    }
  }
  if (!picked) break;
}

// Pick 30 INFO for Day-1 evenly across clusters (so Day-1 total per cluster is 7 or 8!)
const day1Info = [];
const vaultInfoPool = [...allInfo];
const totalDay1ByCluster = new Map(txCountByCluster);

while (day1Info.length < 30) {
  const sortedClusters = [...CLUSTERS_ORDER].sort(
    (a, b) => (totalDay1ByCluster.get(a) || 0) - (totalDay1ByCluster.get(b) || 0)
  );
  let picked = false;
  for (const c of sortedClusters) {
    const idx = vaultInfoPool.findIndex((x) => x.cluster === c);
    if (idx >= 0) {
      const [moved] = vaultInfoPool.splice(idx, 1);
      day1Info.push(moved);
      totalDay1ByCluster.set(c, (totalDay1ByCluster.get(c) || 0) + 1);
      picked = true;
      break;
    }
  }
  if (!picked) break;
}

// ============================================================================
// Schedule 240 Vault Items (120 TX + 120 INFO) across 120 days (2/day: 1 TX + 1 INFO from distinct clusters)
// ============================================================================
function groupRoundRobin(pool) {
  const buckets = new Map(CLUSTERS_ORDER.map((c) => [c, []]));
  for (const item of pool) buckets.get(item.cluster).push(item);
  const out = [];
  let remaining = pool.length;
  let ptr = 0;
  while (remaining > 0) {
    const c = CLUSTERS_ORDER[ptr % CLUSTERS_ORDER.length];
    const b = buckets.get(c);
    if (b.length > 0) {
      out.push(b.shift());
      remaining--;
    }
    ptr++;
  }
  return out;
}

const orderedVaultTx = groupRoundRobin(vaultTxPool);
const orderedVaultInfo = groupRoundRobin(vaultInfoPool);

// Ensure paired items on the same day never share the same cluster
for (let i = 0; i < 120; i++) {
  if (orderedVaultTx[i].cluster === orderedVaultInfo[i].cluster) {
    // Find a swap partner in orderedVaultInfo
    for (let j = i + 1; j < 120; j++) {
      if (
        orderedVaultInfo[j].cluster !== orderedVaultTx[i].cluster &&
        orderedVaultInfo[i].cluster !== orderedVaultTx[j].cluster
      ) {
        const tmp = orderedVaultInfo[i];
        orderedVaultInfo[i] = orderedVaultInfo[j];
        orderedVaultInfo[j] = tmp;
        break;
      }
    }
    // Fallback backward swap if near the end
    if (orderedVaultTx[i].cluster === orderedVaultInfo[i].cluster) {
      for (let j = 0; j < i; j++) {
        if (
          orderedVaultInfo[j].cluster !== orderedVaultTx[i].cluster &&
          orderedVaultInfo[i].cluster !== orderedVaultTx[j].cluster
        ) {
          const tmp = orderedVaultInfo[i];
          orderedVaultInfo[i] = orderedVaultInfo[j];
          orderedVaultInfo[j] = tmp;
          break;
        }
      }
    }
  }
}

const rawOrdered = [];
for (const x of day1Tx) rawOrdered.push({ ...x, seoStatus: "indexed", releaseAt: LAUNCH_DATE });
for (const x of day1Info) rawOrdered.push({ ...x, seoStatus: "indexed", releaseAt: LAUNCH_DATE });
for (let day = 0; day < 120; day++) {
  const dateStr = addDays(LAUNCH_DATE, day + 1);
  rawOrdered.push({ ...orderedVaultTx[day], seoStatus: "vault", releaseAt: dateStr });
  rawOrdered.push({ ...orderedVaultInfo[day], seoStatus: "vault", releaseAt: dateStr });
}

// Build final SEO plan entries with unique metaDescription, secondaryKeywords & safe relatedClusterSlugs
const finalPlan = rawOrdered.map((item, idx) => {
  const isTx = item.type === "transactional";
  const topModels = (item.amazonBrandsModels || []).slice(0, 2).join(" y ");
  let metaDescription;
  if (isTx) {
    if (item.transactionalSubtype === "single-product") {
      metaDescription = `Análisis completo de ${item.amazonBrandsModels[0]}: especificaciones reales, pros, contras, comparativa con ${item.amazonBrandsModels[1] || "rivales"} y dónde comprar en Amazon ES y USA.`;
    } else if (item.transactionalSubtype === "vs-comparison") {
      metaDescription = `Comparativa cara a cara ${topModels}: diferencias técnicas en cable, rodamientos, durabilidad y cuál comprar en Amazon España y USA/Latam.`;
    } else if (item.transactionalSubtype === "brand") {
      metaDescription = `Guía de compra de ${item.primaryKeyword}: comparamos los modelos actuales (${topModels}) en Amazon España y USA/Latam con tabla técnica.`;
    } else {
      metaDescription = `Ranking actualizado de ${item.primaryKeyword}: comparamos ${topModels} en Amazon España y USA/Latam con especificaciones reales y criterios de compra.`;
    }
  } else {
    metaDescription = `Guía técnica en español sobre ${item.primaryKeyword}: paso a paso, errores habituales, tabla práctica de progresión y recomendaciones de MiSoga.top.`;
  }

  // Clamp metaDescription cleanly around 140-158 chars while keeping uniqueness
  if (metaDescription.length > 158) {
    metaDescription = metaDescription.slice(0, 155).replace(/\s+\S*$/, "") + ".";
  }

  const secondaryKeywords = isTx
    ? [
        ...(item.amazonBrandsModels || []).slice(0, 3).map((m) => m.toLowerCase()),
        "amazon espana",
        "cuerda para saltar comba",
      ]
    : [
        item.cluster.replace(/-/g, " "),
        "tecnica saltar la cuerda",
        "entrenamiento comba cardio",
        "guia misoga",
      ];

  const searchIntentSummary = isTx
    ? `${item.transactionalSubtype} comercial enfocado en ${item.primaryKeyword} con modelos reales en Amazon`
    : `Guía educativa y práctica para resolver ${item.primaryKeyword} con progresión y tabla técnica`;

  return {
    id: idx + 1,
    type: item.type,
    transactionalSubtype: item.transactionalSubtype,
    cluster: item.cluster,
    slug: item.slug,
    primaryKeyword: item.primaryKeyword,
    secondaryKeywords,
    searchIntentSummary,
    title: item.title,
    metaDescription,
    relatedClusterSlugs: [],
    amazonBrandsModels: item.amazonBrandsModels || [],
    minWords: isTx ? 1100 : 850,
    targetWords: isTx ? "1200-1800" : "900-1300",
    requiresImage: Boolean(item.requiresImage),
    uniqueVisualBrief: item.requiresImage ? item.visual : null,
    seoStatus: item.seoStatus,
    releaseAt: item.releaseAt,
    status: "pending",
  };
});

// Populate relatedClusterSlugs strictly with releaseAt <= item.releaseAt
for (const item of finalPlan) {
  const eligibleSameCluster = finalPlan.filter(
    (other) =>
      other.slug !== item.slug &&
      other.cluster === item.cluster &&
      other.releaseAt <= item.releaseAt
  );
  const eligibleOtherCluster = finalPlan.filter(
    (other) =>
      other.slug !== item.slug &&
      other.cluster !== item.cluster &&
      other.seoStatus === "indexed" &&
      other.releaseAt <= item.releaseAt
  );
  const picked = [];
  for (const cand of eligibleSameCluster) {
    if (picked.length < 4) picked.push(cand.slug);
  }
  for (const cand of eligibleOtherCluster) {
    if (picked.length < 5) picked.push(cand.slug);
  }
  item.relatedClusterSlugs = picked;
}

fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
const outPath = path.join(ROOT, "data", "seo-plan.json");
fs.writeFileSync(
  outPath,
  "[\n" + finalPlan.map((p) => JSON.stringify(p)).join(",\n") + "\n]\n",
  "utf8"
);

console.log(`Generated ${outPath} with ${finalPlan.length} entries.`);
