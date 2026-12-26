# KINETIX Pro — Suplementación Deportiva Original RD

Tienda e-commerce **versión Pro (\$5,000)** diseñada bajo estética urbana sobria en **Concreto Piedra (`#F5F3EF`) & Carmesí Oxblood (`#9E1F28`)**, con hero interactivo expansible de creatinas, armonización cromática con el catálogo real y animaciones ligadas al scroll a 60 FPS.

![KINETIX Pro Open Graph Preview](./public/og-image.jpg)

## Arquitectura & Decisiones de Diseño
- **Hero Interactivo de Creatinas (único de versión Pro):** Escenario arquitectónico limpio sin sobrecarga de texto ni logística. Al abrir cada elemento inferior (*Creatina Micronizada Sin Sabor*, *Creatina Creapure®*, *Creatina Platinum*, *Creatina + Pre-entreno Con Sabor*), el panel se expande suavemente revelando variantes/sabores mientras el frasco protagonista, la tipografía gigante de fondo y el tono piedra se transforman en vivo.
- **Animaciones acopladas al scroll (60 FPS sin re-renders de React):** Variables CSS (`--p`, `--scroll-progress`, `--scroll-y`) impulsadas con `requestAnimationFrame` para profundidad en el Hero, cinta de marcas vinculada al scroll, expansión a sangre completa en la banda de Combos, elevación del watermark del footer y barra de progreso en el navbar.
- **Catálogo directo y limpio:** Buscador principal inmediato + pestañas por categoría (sin selectores redundantes), 12 productos multi-marca reales con tonos piedra calibrados a cada envase (`src/utils/productColors.ts`) y modal de Ficha Técnica.
- **Cierre directo por WhatsApp:** Combos listos (`−10%` / `−15%`), bolsa deslizable y preguntas frecuentes con coordinación directa de ubicación y entrega por WhatsApp, y todas las especificaciones de logística, pago y originalidad consolidadas en el footer.

## Stack
React 19 · TypeScript 5 · Vite 6 · Tailwind CSS 4 · Lucide Icons · Vercel (`CSP`, `HSTS`, `COOP`).

## Desarrollo local
```bash
npm install
npm run dev
npm run build
```
