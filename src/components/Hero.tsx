import { useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, ShieldCheck, Truck, Wallet } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { getProductColor } from '../utils/productColors';
import { ProductVisual } from './ProductVisual';
import { useHorizontalParallax } from './Reveal';

interface HeroProps {
  products: Product[];
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const SHOWCASE_IDS = [
  { id: 'on-micronized-creatine', shortTab: 'Creatina' },
  { id: 'on-gold-standard-whey', shortTab: 'Proteína' },
  { id: 'ghost-legend-v4', shortTab: 'Pre-entreno' },
  { id: 'now-magnesium-glycinate', shortTab: 'Recuperación' },
];

export function Hero({ products, onAddToCart }: HeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasSwapped, setHasSwapped] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const watermarkShift = useHorizontalParallax(0.055);

  const showcaseItems = useMemo(() => {
    return SHOWCASE_IDS.map((slot) => {
      const product = products.find((p) => p.id === slot.id);
      if (!product) return null;
      return {
        shortTab: slot.shortTab,
        product,
        color: getProductColor(product.id),
      };
    }).filter(
      (
        item
      ): item is {
        shortTab: string;
        product: Product;
        color: ReturnType<typeof getProductColor>;
      } => item !== null
    );
  }, [products]);

  const current = showcaseItems[activeIndex] ?? showcaseItems[0]!;
  const activeProduct = current.product;
  const activeColor = current.color;
  const primaryVariant = activeProduct.variants[0]!;
  const primaryFlavor = activeProduct.flavors[0] ?? 'Sin Sabor';
  const isAdded = addedId === activeProduct.id;

  const handleSelectShowcase = (idx: number) => {
    if (idx === activeIndex) return;
    setHasSwapped(true);
    setActiveIndex(idx);
  };

  const handleQuickAdd = () => {
    onAddToCart(activeProduct, primaryVariant, primaryFlavor);
    setAddedId(activeProduct.id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === activeProduct.id ? null : prev));
    }, 1100);
  };

  return (
    <section id="top" data-enter className="border-b border-[#DDD8CE] bg-[#F5F3EF]">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:min-h-[672px] lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Urban Statement */}
          <div className="flex flex-col justify-between lg:col-span-6 lg:py-4">
            <div className="my-auto">
              <h1 className="font-display text-[clamp(2.35rem,4.05vw,3.85rem)] font-extrabold leading-[0.98] tracking-[-0.035em] text-[#171615]">
                <span className="kx-mask-line">
                  <span className="kx-clip-enter" style={{ animationDelay: '40ms' }}>
                    Suplementos reales.
                  </span>
                </span>
                <span className="kx-mask-line">
                  <span
                    className="kx-clip-enter text-[#68625A]"
                    style={{ animationDelay: '130ms' }}
                  >
                    Listos en 24h RD.
                  </span>
                </span>
              </h1>

              <p
                className="kx-fade-enter mt-5 max-w-[44ch] text-base leading-relaxed text-[#4D4842] sm:text-[17px]"
                style={{ animationDelay: '220ms' }}
              >
                Creatinas monohidratadas, proteínas whey, pre-entrenos y recuperación de marcas
                originales selladas de fábrica. Despacho rápido y pago contra entrega en toda
                República Dominicana.
              </p>

              <div
                className="kx-fade-enter mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: '300ms' }}
              >
                <a
                  href="#catalogo"
                  className="group inline-flex h-12 items-center justify-center gap-2.5 rounded-[3px] bg-[#9E1F28] px-6 text-[15px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
                >
                  <span>Explorar catálogo</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </a>

                <a
                  href="#combos"
                  className="inline-flex h-12 items-center justify-center rounded-[3px] border border-[#171615]/25 bg-transparent px-6 text-[15px] font-semibold text-[#171615] transition-[border-color,background-color,transform] duration-150 hover:border-[#171615] hover:bg-white/70 active:scale-[0.97]"
                >
                  Ver combos −15%
                </a>
              </div>
            </div>

            {/* Grounded Trust Strip separated by animated architectural rule */}
            <div className="mt-10 pt-4 lg:mt-12">
              <div
                aria-hidden="true"
                className="kx-rule-enter mb-5 h-px w-full bg-[#D5CFC4]"
                style={{ animationDelay: '360ms' }}
              />
              <div
                className="kx-fade-enter flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm font-medium text-[#4D4842]"
                style={{ animationDelay: '410ms' }}
              >
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#9E1F28]" aria-hidden="true" />
                  Originales sellados USA
                </span>
                <span className="inline-flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#9E1F28]" aria-hidden="true" />
                  Envío 24–48 h todo RD
                </span>
                <span className="inline-flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-[#9E1F28]" aria-hidden="true" />
                  Contra entrega
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Interactive Urban Lookbook Pedestal (Equal Content Edges) */}
          <div
            style={{ backgroundColor: activeColor.tint }}
            className="relative flex flex-col justify-between overflow-hidden rounded-[4px] border border-[#DDD8CE] p-5 transition-colors duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] sm:p-7 lg:col-span-6"
          >
            {/* Subtle scroll-parallaxed architectural backdrop */}
            <span
              aria-hidden="true"
              style={{ transform: `translate3d(${-watermarkShift}px, 0, 0)` }}
              className="pointer-events-none absolute top-[43%] left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(5.8rem,12vw,9.6rem)] font-black tracking-[-0.04em] text-[#171615]/[0.05] select-none will-change-transform"
            >
              KINETIX
            </span>

            {/* Top Live Bottle Spec Bar */}
            <div className="relative z-10 flex items-center justify-between text-[13px] font-medium">
              <span className="inline-flex items-center gap-2 text-[#171615]">
                <span
                  className="h-2.5 w-2.5 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: activeColor.dot }}
                  aria-hidden="true"
                />
                <span>{activeProduct.category}</span>
              </span>
              <span className="font-mono text-xs text-[#5B564F]">{activeProduct.puritySpec}</span>
            </div>

            {/* Dominant Anchor Product Cutout */}
            <div
              key={activeProduct.id}
              className={`group relative z-10 my-5 flex flex-1 items-center justify-center sm:my-6 ${
                hasSwapped ? 'kx-stage-swap' : ''
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 h-7 w-48 rounded-full bg-[#171615]/14 blur-xl"
              />
              <ProductVisual
                src={activeProduct.image}
                alt={activeProduct.name}
                label={activeProduct.name}
                sizeLabel={primaryVariant.sizeLabel}
                priority
                className="h-[240px] w-[240px] sm:h-[290px] sm:w-[290px] lg:h-[315px] lg:w-[315px]"
                imageClassName="drop-shadow-[0_18px_22px_rgba(23,22,21,0.18)] group-hover:scale-[1.03]"
              />
            </div>

            {/* Grounded Action Plate + 4-Bottle Urban Swatch Switcher */}
            <div className="relative z-10 space-y-2.5">
              <div className="flex flex-col gap-3 rounded-[3px] border border-[#D8D3C9] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between sm:p-4">
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-bold leading-snug text-[#171615]">
                    {activeProduct.name}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-[#5B564F]">
                    {primaryVariant.sizeLabel} · {primaryVariant.servings} servicios · {primaryFlavor}
                  </p>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                  <span
                    style={{ color: activeColor.text }}
                    className="font-mono text-lg font-semibold tabular-nums transition-colors duration-300"
                  >
                    {formatDop(primaryVariant.priceDop)}
                  </span>

                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[3px] px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                      isAdded ? 'bg-[#9E1F28]' : 'bg-[#171615] hover:bg-[#9E1F28]'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Agregado</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Agregar</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 4-Bottle Urban Packaging Swatch Bar */}
              <div
                role="tablist"
                aria-label="Cambiar producto destacado"
                className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
              >
                {showcaseItems.map((slot, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={slot.product.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleSelectShowcase(idx)}
                      className={`relative flex h-10 items-center justify-center gap-2 rounded-[3px] border px-2.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
                        isSelected
                          ? 'border-[#171615] bg-white text-[#171615]'
                          : 'border-[#D5CFC4]/90 bg-white/65 text-[#5B564F] hover:bg-white hover:text-[#171615]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: slot.color.dot }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{slot.shortTab}</span>
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute right-0 bottom-0 left-0 h-[2px]"
                          style={{ backgroundColor: slot.color.dot }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
