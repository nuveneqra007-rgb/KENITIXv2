# KINETIX Pro — Suplementación Deportiva Original RD

Tienda e-commerce **nivel Pro Premium (\$5,000)** diseñada bajo dirección urbana editorial en **Concreto Piedra (`#F5F3EF`) & Carmesí Oxblood (`#9E1F28`)** con armonización cromática adaptada a los envases reales del catálogo.

![KINETIX Pro Open Graph Preview](./public/og-image.jpg)

## Dirección de Diseño & Diferenciación
- **Paleta calibrada (WCAG AA+ / AAA):** 90% neutros arquitectónicos (`#F5F3EF`, `#E9E5DD`, `#FFFFFF`, tinta `#171615`) + un único acento disciplinado en **Carmesí Oxblood (`#9E1F28`, contraste 7.4:1)** + banda de contraste en **Grafito Profundo (`#181617`)**.
- **Hero Lookbook Interactivo (único de versión Pro):** Vitrina de entrada con selector de 4 categorías (`Creatina`, `Proteína`, `Pre-entreno`, `Recuperación`) que actualiza suavemente el envase protagonista, el matiz sutil de piedra armonizado con la etiqueta real del producto y el botón de compra rápida.
- **Armonización con el catálogo:** Cada uno de los 12 productos multi-marca reales (Optimum Nutrition, Dymatize, MuscleTech, Isopure, Ghost, Cellucor C4, NOW Foods, Nordic Naturals) cuenta con un matiz sutil derivado de su empaque real (`src/utils/productColors.ts`) sin saturar ni competir con el producto.
- **Integraciones de conversión nivel medio:**
  - Selector por objetivo conectado al catálogo y al combo recomendado.
  - Buscador en vivo + ordenamiento (`Destacados`, `Menor precio`, `Mayor precio`) + modal de Ficha Técnica.
  - 3 Combos listos con descuento directo (`−10%` / `−15%`) y envío gratis incluido.
  - **Calculadora interactiva de envío RD por zona** sincronizada en tiempo real con la bolsa y el mensaje prellenado de WhatsApp.
- **Motion 60 FPS (`transform` / `opacity` / `clip-path`):** entrada coreografiada sin pantalla bloqueante, barra de progreso por scroll en el navbar, reveal escalonado (`IntersectionObserver`), parallax lateral sutil en watermarks y respeto total a `prefers-reduced-motion`.

## Stack
React 19 · TypeScript 5 · Vite 6 · Tailwind CSS 4 · Lucide Icons · Vercel (`CSP`, `HSTS`, `COOP`).

## Desarrollo local
```bash
npm install
npm run dev
npm run build
```
