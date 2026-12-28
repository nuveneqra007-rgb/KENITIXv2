<div align="center">

<img src="docs/preview-hero.png" alt="KINETIX Pro v2 — Hero Editorial Monolito con Báscula y Cortina Diagonal" width="100%" />

# KINETIX · Pro (`v2`)

**Editorial Monolito & Lookbook Frameless de Suplementación Deportiva en RD**  
Dirección visual **Concreto Piedra & Carmesí Oxblood** (`#F5F3EF` · `#EBE7DF` · `#171615` · `#9E1F28`)

[![React 19](https://img.shields.io/badge/React-19-171615?style=for-the-badge&logo=react&logoColor=F5F3EF)](https://react.dev/)
[![Vite 6](https://img.shields.io/badge/Vite-6-171615?style=for-the-badge&logo=vite&logoColor=F5F3EF)](https://vitejs.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5-9E1F28?style=for-the-badge&logo=typescript&logoColor=FFFFFF)](https://www.typescriptlang.org/)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-171615?style=for-the-badge&logo=tailwindcss&logoColor=F5F3EF)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-9E1F28?style=for-the-badge&logo=vercel&logoColor=FFFFFF)](https://vercel.com/)

</div>

---

## Vitrina Real · Catálogo Lookbook Frameless & Móvil

<table>
  <tr>
    <td width="72%" valign="top">
      <img src="docs/preview-catalog.png" alt="Catálogo Lookbook Frameless en Concreto Piedra" width="100%" />
    </td>
    <td width="28%" valign="top">
      <img src="docs/preview-mobile.png" alt="Vista móvil 390px KINETIX Pro v2" width="100%" />
    </td>
  </tr>
</table>

---

## Arquitectura e Interacciones Destacadas

| Módulo | Implementación |
|---|---|
| **Hero «Pasarela sobre Báscula»** | Motor físico de resorte en `requestAnimationFrame` (`src/hooks/useRunway.ts`) con cero `setState` por frame, hundimiento del plato según el peso real en gramos, partículas de polvo en `<canvas>` y gesto de arrastre táctil. |
| **Cortina Diagonal por Producto** | 4 atmósferas calibradas (**Salvia Mineral**, **Acero Glaciar**, **Arena Ámbar**, **Terracota Piedra**) con barrido direccional GPU (`clip-path: polygon(...)`, `560ms`) sincronizado con la cuña «Próxima». |
| **Catálogo Lookbook Frameless** | Pedestales cálidos unificados `#EBE7DF` con línea de horizonte y sombra de contacto, fichas directas sobre `#F5F3EF` sin recuadros blancos y tipografía `Bricolage Grotesque` + `Archivo` con `tabular-nums`. |
| **Control Adaptativo & Ficha Lateral** | Buscador con atajo `/`, tabs con contador real, costo `RD$/serv` dinámico, cero controles muertos en SKUs de 1 formato y Ficha Técnica Slide-Over interactiva. |
| **Combos & Checkout WhatsApp** | Presets `−10%` / `−15%`, carrito deslizable y cierre directo para entregas en República Dominicana. |

---

## Desarrollo Local

```bash
npm install
npm run dev      # Servidor local Vite
npm run build    # Build de producción (tsc + vite build)
```
