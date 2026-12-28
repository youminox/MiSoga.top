# MiSoga.top

Guía independiente en español especializada en entrenamiento con cuerdas para saltar, ejercicios cardiovasculares, boxeo, CrossFit y acondicionamiento físico. Incluye una portada interactiva inspirada en **Ravel Scroll Film** adaptada al entrenamiento con cuerda (escenario fijado `700svh` a 60fps con curva monótona cúbica de Hermite, riel fijo rotatorio y cuerda carmesí SVG auto-dibujable), una **Calculadora Orientativa de Longitud de Cuerda** (`/calculadora-longitud/` y `#herramientas`), **Temporizadores Interactivos con Campana Web Audio** (`/temporizador/` y `#temporizador`), y **300 artículos SEO verificados** con monetización geolocalizada en Amazon España (`charlielingan-21`) y Amazon USA/Latinoamérica (`charlielingan-20`).

## Arquitectura Técnica y Contenido
- **Framework:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4 + Lenis + Vercel ISR (`revalidate = 86400`, capa estricta `server-only`).
- **Calculadora de Longitud (`/calculadora-longitud/` y Home `#herramientas`):** calcula el largo exacto del cable útil y total (en cm y pies/pulgadas) según estatura (`130 – 215 cm`), experiencia y modalidad (`Cardio`, `Boxeo`, `CrossFit / Double Unders`, `Freestyle / Cuentas`, `Lastre`), indicando el punto anatómico de la prueba del pie y el modelo compatible en Amazon.
- **Temporizadores Interactivos (`/temporizador/` y Home `#temporizador`):** protocolos listos y personalizables para Asaltos de Boxeo (`3:00 / 1:00` y `2:00 / 0:30`), Tabata (`20s / 10s`), HIIT (`45s / 15s`), EMOM CrossFit y Progresión Principiante (`30s / 30s`) con campana de gimnasio y aviso de últimos 10 segundos.
- **300 Artículos Únicos (0% Canibalización · 8 Especialidades):**
  - **150 artículos transaccionales** (`16 top-ranking`, `70 single-product`, `28 product-type`, `16 brand`, `20 vs-comparison`) con mínimo estricto de `1,100` palabras, tablas técnicas reales, pros/contras y tarjetas Amazon (`rel="nofollow sponsored"`).
  - **150 artículos informativos** basados en tendencias reales de búsqueda en español (double/triple unders, paso del boxeador, footwork, calorías/METs, cuerda con peso, trucos freestyle, superficies/ruido en piso, ajuste de longitud, mantenimiento de rodamientos y prevención de periostitis tibial) con mínimo estricto de `850` palabras y `0` imágenes.
- **Imágenes WebP (`< 100 KB`):** exactamente **20 fotografías realistas** (`840×560`, `gpt-image-2.5-flare`, `quality: "low"`, `output_format: "webp"`) asignadas exclusivamente a los 20 artículos transaccionales estrella de la Ola Inicial para alimentar la galería visual de la Home.
- **Bóveda ISR en Vercel (`revalidate = 86400`, costo `$0 USD`):** **60 artículos activos el Día 1 (20%)** + **240 artículos en bóveda (80%)** liberándose automáticamente a **2 artículos diarios (60/mes = 20% mensual)** durante 120 días consecutivos en orden Round-Robin entre las 8 especialidades (`1 transaccional + 1 informativo` de clusters distintos cada día).
- **Chat IA en Español (`gpt-4o-mini`):** conectado a Supabase (`misoga-chat`) y gestionable desde `charlielingan.com/admin`.
- **Google AdSense & Legal E-E-A-T:** Auto Ads limpio (`ca-pub-1070738569472471`), `public/ads.txt`, políticas legales completas, `/mapa-del-sitio/` y página oficial del propietario `/carlos-eden-lingan-borja/`.

## Comandos Útiles
- `npm run build` — Compilación de producción Next.js 16 (Turbopack)
- `node scripts/validate-seo-plan.mjs` — Auditoría anti-canibalización y calendario ISR de `data/seo-plan.json`
- `node scripts/validate-articles.mjs --require-all` — Validación SEO, extensión mínima, tablas, productos Amazon y 0 clichés en los 300 artículos
- `node scripts/audit-site.mjs` — Auditoría técnica completa (300 artículos, 20 WebP `< 100 KB`, Amazon, AdSense, Footer, `/carlos-eden-lingan-borja/` y `server-only`)
- `node scripts/manage_vault.mjs status` — Estado de artículos activos vs bóveda y calendario mensual
- `node scripts/manage_vault.mjs release --count 10` — Adelantar manualmente un lote de bóveda
- `node scripts/generate-image.mjs --all-required` — Pipeline de imágenes con tope duro de 20

Propiedad de **CARLOS EDEN LINGAN BORJA** (Lima, Peru · `info@charlielingan.com`).
