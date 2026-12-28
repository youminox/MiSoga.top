export const SITE_DOMAIN = "MiSoga.top";
export const SITE_NAME = "Mi Soga";
export const SITE_URL = "https://misoga.top";
export const SITE_TAGLINE =
  "Cuerdas para Saltar, Boxeo, Cardio, Calculadora de Longitud y Temporizador";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const LAUNCH_DATE_ISO = "2026-12-28";
export const ITEMS_PER_HUB_PAGE = 24;

export const LEGAL_OWNER = {
  name: "CARLOS EDEN LINGAN BORJA",
  shortName: "Charlie Lingan",
  address: "Lima, Peru",
  email: "info@charlielingan.com",
  officialUrl: "https://charlielingan.com",
  domain: SITE_DOMAIN,
  url: SITE_URL,
};

export interface ClusterMeta {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  badge: string;
  accent: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    id: "cuerdas-velocidad-crossfit",
    name: "Cuerdas de Velocidad, CrossFit y Double Unders",
    shortName: "Velocidad y CrossFit",
    icon: "⚡",
    badge: "Picsil · Velites · Rogue SR · WOD Nation · RPM · Rx Smart Gear · Beast Gear",
    accent: "#0a2a9c",
    description:
      "Análisis técnicos, rankings y comparativas de speed ropes con doble rodamiento y cable de acero para saltos dobles y triples, además de progresiones de cadencia y técnica en WODs.",
    seoTitle: "Cuerdas de Velocidad y CrossFit para Double Unders (Picsil, Velites, Rogue)",
    seoDescription:
      "Compara Picsil Bee y Sphinx, Velites Fire y Earth 2.0, Rogue SR-1/SR-2, WOD Nation, RPM Session4, Rx Smart Gear y DEGOL en Amazon España y USA/Latam.",
  },
  {
    id: "cuerdas-con-peso-lastre",
    name: "Cuerdas con Peso, Lastre y Fuerza Funcional",
    shortName: "Con Peso y Lastre",
    icon: "🏋️",
    badge: "Crossrope Get Lean & Strong · BeMaxx · PROIRON · WOD Nation Atlas · Proud Panda",
    accent: "#7a4a00",
    description:
      "Comparativas de cuerdas lastradas en cable o mangos y sogas pesadas tipo battle rope para hipertrofia de hombros, fuerza de agarre y gasto calórico máximo.",
    seoTitle: "Cuerdas para Saltar con Peso y Lastre Muscular (Crossrope, BeMaxx, PROIRON)",
    seoDescription:
      "Analizamos Crossrope Get Lean y Get Strong, BeMaxx con pesos extraíbles, PROIRON, WOD Nation Atlas, Proud Panda y Redify Battle Jump Rope en Amazon.",
  },
  {
    id: "cuerdas-boxeo-combate",
    name: "Cuerdas de Boxeo, Cuero, PVC y Juego de Pies",
    shortName: "Boxeo y Combate",
    icon: "🥊",
    badge: "Everlast · Venum · RDX · Title Boxing · Leone 1947 · Elite SRS Boxer · Nike",
    accent: "#c8101a",
    description:
      "Guías comerciales de combas clásicas de cuero, PVC de 5 mm y aluminio para boxeo, MMA y Muay Thai, junto a tutoriales de boxer step, péndulo y resistencia por asaltos.",
    seoTitle: "Cuerdas para Saltar de Boxeo y MMA (Everlast, Venum, RDX, Leone 1947)",
    seoDescription:
      "Compara Everlast Cuero y Evergrip, Venum Challenger, RDX Aluminio y Cuero, Title Licorice 2.0, Leone 1947 y Elite SRS Boxer 5mm en Amazon.",
  },
  {
    id: "cuerdas-inteligentes-sin-cable",
    name: "Cuerdas Inteligentes, Contadores Digitales y Sin Cable",
    shortName: "Inteligentes y Sin Cable",
    icon: "📱",
    badge: "RENPHO · Xiaomi Mijia · Yunmai · Tangram LED & Rookie · 75PAI · Bolas EVA",
    accent: "#0a2a9c",
    description:
      "Reseñas de combas Bluetooth con sensores Hall, pantallas LED aéreas, sincronización con apps y modelos inalámbricos con bolas pesadas para entrenar en departamentos con techos bajos.",
    seoTitle: "Cuerdas para Saltar Inteligentes con Contador, App y Sin Cable (RENPHO, Xiaomi, Tangram)",
    seoDescription:
      "Análisis de RENPHO Smart Jump Rope, Xiaomi Mijia, Yunmai SE, Tangram Smart Rope LED y Rookie, 75PAI y mejores combas sin cable para casa.",
  },
  {
    id: "cuerdas-cuentas-freestyle",
    name: "Cuerdas de Cuentas, Iniciación, Infantil y Freestyle",
    shortName: "Cuentas y Freestyle",
    icon: "🎯",
    badge: "Elite SRS Beaded & Freestyle · Honor Athletics · Champion Sports · Double Dutch",
    accent: "#c8101a",
    description:
      "Cuerdas segmentadas de cuentas irrompibles para aprender desde cero, modelos con mangos largos de freestyle, opciones escolares infantiles y guías paso a paso de cruces y trucos.",
    seoTitle: "Cuerdas de Cuentas para Principiantes, Freestyle y Niños (Elite SRS, Honor Athletics)",
    seoDescription:
      "Compara Elite SRS Core y Heavy Beaded, PVC Freestyle de mango largo, Honor Athletics 2.0, Champion Sports y cuerdas infantiles y Double Dutch.",
  },
  {
    id: "alfombrillas-superficies-salto",
    name: "Alfombrillas de Salto, Amortiguación y Entrenamiento en Piso",
    shortName: "Alfombrillas y Suelo",
    icon: "🛡️",
    badge: "Crossrope Mat · Elite SRS Mat · Gorilla Mats · PROIRON · Gxmmat · Cambivo · TOPLUS",
    accent: "#7a4a00",
    description:
      "Análisis de esterillas de PVC de alta densidad que absorben impactos, protegen tus rodillas, alargan la vida del cable en asfalto y reducen el ruido en departamentos.",
    seoTitle: "Alfombrillas para Saltar la Cuerda Antirruido y Alta Densidad (Crossrope, Gorilla, Elite SRS)",
    seoDescription:
      "Compara Crossrope LE Mat, Elite SRS Jump Rope Mat, Gorilla Mats 6x4, Gxmmat 7mm, PROIRON Antivibración y Cambivo en Amazon.",
  },
  {
    id: "repuestos-mantenimiento-ajuste",
    name: "Cables de Repuesto, Rodamientos, Corte y Mantenimiento",
    shortName: "Repuestos y Ajuste",
    icon: "🔧",
    badge: "Cables Picsil & Velites · Rogue & Rx Smart Gear · Knipex · Topes y Fundas",
    accent: "#100d0c",
    description:
      "Recambios de cable de acero recubierto y desnudo (1.3 a 3.5 mm), cortacables limpios, rodamientos y guías para medir tu cuerda, quitar la memoria del PVC y ajustar tornillos.",
    seoTitle: "Cables de Repuesto, Cortacables y Mantenimiento de Cuerdas para Saltar",
    seoDescription:
      "Guía de cables de repuesto Picsil, Velites, Rogue y Rx Smart Gear, cortacables de acero Knipex, fundas anti-doblez y tablas exactas de ajuste.",
  },
  {
    id: "temporizadores-calzado-proteccion",
    name: "Temporizadores de Intervalos, Calzado y Protección Articular",
    shortName: "Temporizadores y Salud",
    icon: "⏱️",
    badge: "Gymboss · Timebirds · Relojes LED Boxeo · Sorbothane · CEP · Bala Bangles",
    accent: "#c8101a",
    description:
      "Comparativas de cronómetros portátiles y murales para boxeo/HIIT/Tabata, plantillas metatarsales y compresión tibial, junto a guías de calorías, rutinas y prevención de lesiones.",
    seoTitle: "Temporizadores de Boxeo/HIIT, Protección Articular y Rutinas de Cardio con Cuerda",
    seoDescription:
      "Compara Gymboss Classic y miniMAX, Timebirds Magnético, relojes LED BTBSIGN, plantillas Sorbothane, pantorrilleras CEP y guías de salud articular.",
  },
];

export function getClusterById(id: string): ClusterMeta | undefined {
  return CLUSTERS.find((c) => c.id === id);
}
