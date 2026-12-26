import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useScrollVar } from '../hooks/useScrollMotion';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { getProductColor } from '../utils/productColors';
import { ProductVisual } from './ProductVisual';

interface HeroProps {
  products: Product[];
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

interface CreatineDeckSlot {
  id: string;
  backdropWord: string;
  deckTitle: string;
  flavorTag: string;
  highlight: string;
}

const CREATINE_DECK: CreatineDeckSlot[] = [
  {
    id: 'on-micronized-creatine',
    backdropWord: 'MICRONIZADA',
    deckTitle: 'Creatina Micronizada',
    flavorTag: 'Sin sabor',
    highlight: '5 g creatina pura · disolución rápida',
  },
  {
    id: 'dymatize-creatine-creapure',
    backdropWord: 'CREAPURE®',
    deckTitle: 'Creatina Creapure®',
    flavorTag: 'Sin sabor · Alemana',
    highlight: '100% pureza alemana · 88 servicios',
  },
  {
    id: 'muscletech-platinum-creatine',
    backdropWord: 'PLATINUM',
    deckTitle: 'Creatina Platinum',
    flavorTag: 'Sin sabor · Ultra pura',
    highlight: '5 g por scoop · cero rellenos',
  },
  {
    id: 'on-gold-standard-pre',
    backdropWord: 'CON SABOR',
    deckTitle: 'Creatina + Pre-entreno',
    flavorTag: 'Con sabor · 3 opciones',
    highlight: '3 g creatina + 175 mg cafeína natural',
  },
];

export function Hero({ products, onAddToCart }: HeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [hasSwapped, setHasSwapped] = useState(false);
  const [addedKey, setAddedKey] = useState<string | null>(null);

  // Scroll-coupled depth for Hero (0 when at top -> 1 when scrolled past hero)
  useScrollVar(sectionRef, { start: 0, end: -0.85, varName: '--p', reducedValue: 0 });

  const deckItems = useMemo(() => {
    return CREATINE_DECK.map((slot) => {
      const product = products.find((p) => p.id === slot.id);
      if (!product) return null;
      return {
        ...slot,
        product,
        color: getProductColor(product.id),
      };
    }).filter(
      (
        item
      ): item is CreatineDeckSlot & {
        product: Product;
        color: ReturnType<typeof getProductColor>;
      } => item !== null
    );
  }, [products]);

  const [selectedVariantBySlot, setSelectedVariantBySlot] = useState<Record<string, string>>(() =>
    Object.fromEntries(deckItems.map((item) => [item.id, item.product.variants[0]!.id]))
  );
  const [selectedFlavorBySlot, setSelectedFlavorBySlot] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      deckItems.map((item) => [item.id, item.product.flavors[0] ?? 'Sin Sabor'])
    )
  );

  const activeItem = deckItems[activeIdx] ?? deckItems[0]!;
  const activeVariant =
    activeItem.product.variants.find((v) => v.id === selectedVariantBySlot[activeItem.id]) ??
    activeItem.product.variants[0]!;
  const activeFlavor =
    selectedFlavorBySlot[activeItem.id] ?? activeItem.product.flavors[0] ?? 'Sin Sabor';

  const handleOpenSlot = (idx: number) => {
    if (idx === activeIdx) return;
    setHasSwapped(true);
    setActiveIdx(idx);
  };

  const handleQuickAdd = (
    product: Product,
    variant: ProductVariant,
    flavor: string,
    slotId: string
  ) => {
    onAddToCart(product, variant, flavor);
    setAddedKey(slotId);
    window.setTimeout(() => {
      setAddedKey((curr) => (curr === slotId ? null : curr));
    }, 1000);
  };

  return (
    <section
      id="top"
      ref={sectionRef}
      data-enter
      className="border-b border-[#DDD8CE] bg-[#F5F3EF]"
    >
      <div className="mx-auto max-w-[1280px] px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-10 lg:px-8 lg:pt-8 lg:pb-10">
        {/* Lean Urban Header Bar — Zero bloated copy or footer logistics */}
        <div className="flex flex-col justify-between gap-4 pb-6 lg:flex-row lg:items-end">
          <h1 className="font-display text-[clamp(2rem,3.4vw,3.15rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#171615]">
            <span className="kx-mask-line">
              <span className="kx-clip-enter" style={{ animationDelay: '30ms' }}>
                Creatinas reales.{' '}
                <span className="text-[#68625A]">Fuerza sin relleno.</span>
              </span>
            </span>
          </h1>

          <div className="flex shrink-0 items-center gap-2.5">
            <a
              href="#catalogo"
              className="group inline-flex h-11 items-center justify-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
            >
              <span>Ver catálogo</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
            <a
              href="#combos"
              className="inline-flex h-11 items-center justify-center rounded-[3px] border border-[#171615]/25 px-4 text-sm font-semibold text-[#171615] transition-[border-color,background-color,transform] duration-150 hover:border-[#171615] hover:bg-white active:scale-[0.97]"
            >
              Combos −15%
            </a>
          </div>
        </div>

        {/* Interactive Creatine Architectural Showcase + Expanding Accordion Deck */}
        <div className="overflow-hidden rounded-[4px] border border-[#DDD8CE] bg-white">
          {/* Upper Backdrop Stage — Responds to Active Formula AND Scroll Depth */}
          <div
            style={{ backgroundColor: activeItem.color.tint }}
            className="relative flex min-h-[320px] flex-col justify-between overflow-hidden px-5 py-5 transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:min-h-[355px] sm:px-8 sm:py-6 lg:min-h-[372px]"
          >
            {/* Subtle architectural ring linked to scroll */}
            <div
              aria-hidden="true"
              className="kx-hero-depth-ring pointer-events-none absolute top-1/2 left-1/2 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#171615]/[0.07] sm:h-[390px] sm:w-[390px]"
            />

            {/* Giant Kinetic Formula Typography Backdrop (scroll-linked + swaps smoothly) */}
            <div
              aria-hidden="true"
              className="kx-hero-depth-word pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
            >
              <span
                key={activeItem.backdropWord}
                className={`font-display text-[clamp(4.4rem,13.5vw,10.8rem)] font-black tracking-[-0.045em] whitespace-nowrap text-[#171615]/[0.055] ${
                  hasSwapped ? 'kx-word-glide' : ''
                }`}
              >
                {activeItem.backdropWord}
              </span>
            </div>

            {/* Minimal Top Stage Corner Specs */}
            <div className="relative z-10 flex items-center justify-between gap-4 text-[13px] font-medium">
              <span className="inline-flex items-center gap-2 text-[#171615]">
                <span
                  className="h-2.5 w-2.5 rounded-full transition-colors duration-300"
                  style={{ backgroundColor: activeItem.color.dot }}
                  aria-hidden="true"
                />
                <span>{activeItem.deckTitle}</span>
                <span className="hidden text-[#6B655D] sm:inline">· {activeItem.flavorTag}</span>
              </span>

              <span className="font-mono text-xs tabular-nums text-[#5B564F]">
                {activeVariant.sizeLabel} · {activeVariant.servings} serv
              </span>
            </div>

            {/* Dominant Real Creatine Jar — Scroll-Parallax Depth + Morph Transition */}
            <div className="kx-hero-depth-bottle relative z-10 my-4 flex flex-1 items-center justify-center">
              <div
                key={activeItem.product.id}
                className={`group relative flex items-center justify-center ${
                  hasSwapped ? 'kx-bottle-morph' : ''
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-2 h-7 w-48 rounded-full bg-[#171615]/16 blur-xl"
                />
                <ProductVisual
                  src={activeItem.product.image}
                  alt={activeItem.product.name}
                  label={activeItem.product.name}
                  sizeLabel={activeVariant.sizeLabel}
                  priority
                  className="h-[225px] w-[225px] sm:h-[275px] sm:w-[275px] lg:h-[300px] lg:w-[300px]"
                  imageClassName="drop-shadow-[0_20px_24px_rgba(23,22,21,0.18)] group-hover:scale-[1.03]"
                />
              </div>
            </div>

            {/* Minimal Bottom Stage Price & Quick-Add (keeps stage crisp and uncluttered) */}
            <div className="relative z-10 flex items-center justify-between gap-4 text-sm">
              <span className="hidden font-display font-bold text-[#171615] sm:inline">
                {activeItem.product.name}
              </span>
              <span className="font-mono text-xs text-[#5B564F] sm:hidden">
                {activeFlavor}
              </span>

              <span
                style={{ color: activeItem.color.text }}
                className="font-mono text-base font-semibold tabular-nums"
              >
                {formatDop(activeVariant.priceDop)}
              </span>
            </div>
          </div>

          {/* Lower Expanding Kinetic Deck — Click Any Creatine Element to Open Smoothly */}
          <div
            role="tablist"
            aria-label="Explorar líneas de creatina"
            className="flex flex-col divide-y divide-[#DDD8CE] border-t border-[#DDD8CE] bg-white lg:flex-row lg:divide-x lg:divide-y-0"
          >
            {deckItems.map((slot, idx) => {
              const isOpen = idx === activeIdx;
              const slotVariant =
                slot.product.variants.find((v) => v.id === selectedVariantBySlot[slot.id]) ??
                slot.product.variants[0]!;
              const slotFlavor =
                selectedFlavorBySlot[slot.id] ?? slot.product.flavors[0] ?? 'Sin Sabor';
              const isSlotAdded = addedKey === slot.id;

              return (
                <div
                  key={slot.id}
                  onClick={() => handleOpenSlot(idx)}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isOpen}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenSlot(idx);
                    }
                  }}
                  style={{
                    flexGrow: isOpen ? 2.15 : 1,
                    backgroundColor: isOpen ? '#FFFFFF' : '#FAF8F5',
                  }}
                  className="kx-deck-panel relative flex cursor-pointer flex-col justify-between p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[#9E1F28] focus-visible:ring-inset sm:p-5 lg:min-w-0 lg:basis-0"
                >
                  {/* Top animated color hairline tied to active bottle's real packaging pigment */}
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: slot.color.dot }}
                    className={`absolute top-0 right-0 left-0 h-[2.5px] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />

                  {/* Panel Header Row */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span
                        className="inline-flex items-center gap-1.5 text-xs font-medium"
                        style={{ color: isOpen ? slot.color.text : '#6B655D' }}
                      >
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: slot.color.dot }}
                          aria-hidden="true"
                        />
                        <span className="truncate">{slot.flavorTag}</span>
                      </span>

                      <h2 className="mt-1 font-display text-base font-bold leading-snug text-[#171615]">
                        {slot.deckTitle}
                      </h2>
                    </div>

                    {!isOpen && (
                      <span
                        aria-hidden="true"
                        className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border border-[#DDD8CE] bg-white text-[#5B564F]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </div>

                  {/* Collapsed Compact Footer */}
                  {!isOpen && (
                    <div className="mt-3 flex items-center justify-between gap-2 font-mono text-xs text-[#5B564F]">
                      <span>{slotVariant.sizeLabel}</span>
                      <span className="font-semibold tabular-nums text-[#171615]">
                        {formatDop(slotVariant.priceDop)}
                      </span>
                    </div>
                  )}

                  {/* Smooth Expanding Details When Opened */}
                  <div className="kx-accordion-panel" data-open={isOpen}>
                    <div className="kx-accordion-inner">
                      <p className="mt-1.5 text-xs leading-relaxed text-[#5B564F]">
                        {slot.highlight}
                      </p>

                      {/* Size & Flavor Interactive Chips inside opened element */}
                      <div
                        className="mt-3 flex flex-wrap items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {slot.product.variants.map((variant) => {
                          const selected = variant.id === slotVariant.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariantBySlot((prev) => ({
                                  ...prev,
                                  [slot.id]: variant.id,
                                }))
                              }
                              className={`h-7 rounded-[2px] border px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors ${
                                selected
                                  ? 'border-[#171615] bg-[#171615] text-white'
                                  : 'border-[#DDD8CE] bg-[#F5F3EF] text-[#524D46] hover:border-[#171615]'
                              }`}
                            >
                              {variant.sizeLabel}
                            </button>
                          );
                        })}

                        {slot.product.flavors.length > 1 &&
                          slot.product.flavors.map((flav) => {
                            const selected = flav === slotFlavor;
                            return (
                              <button
                                key={flav}
                                type="button"
                                onClick={() =>
                                  setSelectedFlavorBySlot((prev) => ({
                                    ...prev,
                                    [slot.id]: flav,
                                  }))
                                }
                                className={`h-7 rounded-[2px] border px-2 text-[11px] font-medium transition-colors ${
                                  selected
                                    ? 'border-[#9E1F28] bg-[#9E1F28] text-white'
                                    : 'border-[#DDD8CE] bg-white text-[#524D46] hover:border-[#171615]'
                                }`}
                              >
                                {flav}
                              </button>
                            );
                          })}
                      </div>

                      {/* Price & 1-Click Add inside opened element */}
                      <div
                        className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#ECE7DE] pt-3"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span className="font-mono text-base font-semibold tabular-nums text-[#171615]">
                          {formatDop(slotVariant.priceDop)}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            handleQuickAdd(slot.product, slotVariant, slotFlavor, slot.id)
                          }
                          className={`inline-flex h-9 items-center gap-1.5 rounded-[3px] px-3.5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                            isSlotAdded
                              ? 'bg-[#9E1F28]'
                              : 'bg-[#171615] hover:bg-[#9E1F28]'
                          }`}
                        >
                          {isSlotAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Agregado</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Agregar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
