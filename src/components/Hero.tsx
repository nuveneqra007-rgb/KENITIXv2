import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import onCreatineRunway from '../assets/images/runway/on-creatine.webp';
import dymatizeIso100Runway from '../assets/images/runway/dymatize-iso100.webp';
import onPreRunway from '../assets/images/runway/on-gold-preworkout.webp';
import nowMagnesiumRunway from '../assets/images/runway/now-magnesium-glycinate.webp';
import { mod, useRunway, type RunwayItemMetrics } from '../hooks/useRunway';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { getProductColor } from '../utils/productColors';

interface HeroProps {
  products: Product[];
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

interface RunwaySlotConfig {
  id: string;
  shortName: string;
  runwayImage: string;
  heightRatio: number;
  unit: 'g' | 'caps';
}

interface StageAtmosphere {
  gradient: string;
  wedge: string;
  glow: string;
}

const DEFAULT_ATMOSPHERE: StageAtmosphere = {
  gradient: 'linear-gradient(135deg, #DCE7DC 0%, #E9F0E7 52%, #CEDDCF 100%)',
  wedge: 'linear-gradient(150deg, #D0DFD0 0%, #DFEAD9 100%)',
  glow: 'radial-gradient(52% 62% at 53% 56%, rgba(255,255,255,0.52) 0%, transparent 72%)',
};

const STAGE_ATMOSPHERES: Record<string, StageAtmosphere> = {
  'on-micronized-creatine': {
    gradient: 'linear-gradient(135deg, #DCE7DC 0%, #E9F0E7 52%, #CEDDCF 100%)',
    wedge: 'linear-gradient(150deg, #D0DFD0 0%, #DFEAD9 100%)',
    glow: 'radial-gradient(52% 62% at 53% 56%, rgba(255,255,255,0.52) 0%, transparent 72%)',
  },
  'dymatize-iso100': {
    gradient: 'linear-gradient(135deg, #D8E4EF 0%, #E7EFF6 52%, #C9DAEA 100%)',
    wedge: 'linear-gradient(150deg, #CBDCEC 0%, #DDE8F2 100%)',
    glow: 'radial-gradient(52% 62% at 53% 56%, rgba(255,255,255,0.55) 0%, transparent 72%)',
  },
  'on-gold-standard-pre': {
    gradient: 'linear-gradient(135deg, #EFE3D2 0%, #F5ECE0 52%, #E5D4BC 100%)',
    wedge: 'linear-gradient(150deg, #E5D4BD 0%, #F0E4D3 100%)',
    glow: 'radial-gradient(52% 62% at 53% 56%, rgba(255,255,255,0.52) 0%, transparent 72%)',
  },
  'now-magnesium-glycinate': {
    gradient: 'linear-gradient(135deg, #F0DED4 0%, #F6EAE3 52%, #E7CEC0 100%)',
    wedge: 'linear-gradient(150deg, #E7CFC2 0%, #F2E2D9 100%)',
    glow: 'radial-gradient(52% 62% at 53% 56%, rgba(255,255,255,0.50) 0%, transparent 72%)',
  },
};

function getAtmosphere(id: string): StageAtmosphere {
  return STAGE_ATMOSPHERES[id] ?? DEFAULT_ATMOSPHERE;
}

const RUNWAY_SLOTS: RunwaySlotConfig[] = [
  {
    id: 'on-micronized-creatine',
    shortName: 'ON Micronized',
    runwayImage: onCreatineRunway,
    heightRatio: 0.96,
    unit: 'g',
  },
  {
    id: 'dymatize-iso100',
    shortName: 'Dymatize ISO100',
    runwayImage: dymatizeIso100Runway,
    heightRatio: 1.02,
    unit: 'g',
  },
  {
    id: 'on-gold-standard-pre',
    shortName: 'ON Pre-Workout',
    runwayImage: onPreRunway,
    heightRatio: 0.96,
    unit: 'g',
  },
  {
    id: 'now-magnesium-glycinate',
    shortName: 'NOW Magnesio',
    runwayImage: nowMagnesiumRunway,
    heightRatio: 0.98,
    unit: 'caps',
  },
];

function computeMetrics(slot: RunwaySlotConfig, variant: ProductVariant): RunwayItemMetrics {
  if (slot.unit === 'caps') {
    const physicalGrams = variant.grams <= 60 ? 290 : 480;
    return {
      id: slot.id,
      physicalGrams,
      displayValue: variant.grams,
      displayUnit: 'caps',
    };
  }
  return {
    id: slot.id,
    physicalGrams: variant.grams,
    displayValue: variant.grams,
    displayUnit: 'g',
  };
}

function formatChipLabel(variant: ProductVariant, unit: 'g' | 'caps'): string {
  if (unit === 'caps') return variant.sizeLabel;
  if (variant.sizeLabel.toLowerCase().includes('serv')) {
    return `${variant.grams} g`;
  }
  return variant.sizeLabel.replace(/(\d)(g|kg|lb)$/i, '$1 $2');
}

export function Hero({ products, onAddToCart }: HeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const activeIdxRef = useRef(0);
  const [curtain, setCurtain] = useState<{
    prevIdx: number;
    dir: 'next' | 'prev';
    seq: number;
  }>({ prevIdx: 0, dir: 'next', seq: 0 });
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const plateRef = useRef<HTMLDivElement | null>(null);
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const readoutWrapRef = useRef<HTMLDivElement | null>(null);
  const readoutRef = useRef<HTMLSpanElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const tubRefs = useRef<(HTMLDivElement | null)[]>([]);

  const deckItems = useMemo(() => {
    return RUNWAY_SLOTS.map((slot) => {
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
      ): item is RunwaySlotConfig & {
        product: Product;
        color: ReturnType<typeof getProductColor>;
      } => item !== null
    );
  }, [products]);

  // Preload all 4 base-flush transparent supplement cutouts
  useEffect(() => {
    for (const slot of RUNWAY_SLOTS) {
      const img = new Image();
      img.src = slot.runwayImage;
    }
  }, []);

  const [selectedVariantBySlot, setSelectedVariantBySlot] = useState<Record<string, string>>(() =>
    Object.fromEntries(deckItems.map((item) => [item.id, item.product.variants[0]!.id]))
  );
  const [selectedFlavorBySlot, setSelectedFlavorBySlot] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      deckItems.map((item) => [item.id, item.product.flavors[0] ?? 'Sin Sabor'])
    )
  );

  const runwayMetrics = useMemo(
    () =>
      deckItems.map((item) => {
        const variant =
          item.product.variants.find((v) => v.id === selectedVariantBySlot[item.id]) ??
          item.product.variants[0]!;
        return computeMetrics(item, variant);
      }),
    [deckItems, selectedVariantBySlot]
  );

  const deckCountRef = useRef(deckItems.length);
  deckCountRef.current = deckItems.length;

  const handleActiveChange = useCallback((idx: number) => {
    const prev = activeIdxRef.current;
    if (idx !== prev) {
      const n = Math.max(1, deckCountRef.current);
      const forwardDist = mod(idx - prev, n);
      const backwardDist = mod(prev - idx, n);
      const dir: 'next' | 'prev' = forwardDist <= backwardDist ? 'next' : 'prev';
      activeIdxRef.current = idx;
      setCurtain((c) => ({ prevIdx: prev, dir, seq: c.seq + 1 }));
      setActiveIdx(idx);
    }
  }, []);

  const { stepBy, jumpToIndex, reweighActive, stageHandlers } = useRunway({
    items: runwayMetrics,
    onActiveIndexChange: handleActiveChange,
    stageRef,
    canvasRef,
    plateRef,
    rulerRef,
    readoutWrapRef,
    readoutRef,
    shadowRef,
    tubRefs,
  });

  const activeItem = deckItems[activeIdx] ?? deckItems[0]!;
  const prevItem = deckItems[curtain.prevIdx] ?? activeItem;
  const nextIdx = mod(activeIdx + 1, deckItems.length);
  const nextItem = deckItems[nextIdx] ?? deckItems[0]!;

  const activeAtmo = getAtmosphere(activeItem.id);
  const prevAtmo = getAtmosphere(prevItem.id);
  const nextAtmo = getAtmosphere(nextItem.id);

  const activeVariant =
    activeItem.product.variants.find((v) => v.id === selectedVariantBySlot[activeItem.id]) ??
    activeItem.product.variants[0]!;
  const activeFlavor =
    selectedFlavorBySlot[activeItem.id] ?? activeItem.product.flavors[0] ?? 'Sin Sabor';
  const activeMetrics = computeMetrics(activeItem, activeVariant);
  const isAdded = addedKey === `${activeItem.id}:${activeVariant.id}:${activeFlavor}`;

  const handleSelectVariant = (slot: RunwaySlotConfig, variant: ProductVariant) => {
    if (selectedVariantBySlot[slot.id] === variant.id) return;
    setSelectedVariantBySlot((prev) => ({
      ...prev,
      [slot.id]: variant.id,
    }));
    reweighActive(computeMetrics(slot, variant));
  };

  const handleCycleFlavor = () => {
    const flavors = activeItem.product.flavors;
    if (flavors.length <= 1) return;
    const currIdx = Math.max(0, flavors.indexOf(activeFlavor));
    const nextFlavor = flavors[(currIdx + 1) % flavors.length]!;
    setSelectedFlavorBySlot((prev) => ({
      ...prev,
      [activeItem.id]: nextFlavor,
    }));
  };

  const handleAdd = () => {
    onAddToCart(activeItem.product, activeVariant, activeFlavor);
    const key = `${activeItem.id}:${activeVariant.id}:${activeFlavor}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((curr) => (curr === key ? null : curr));
    }, 1050);
  };

  return (
    <section id="top" className="border-b border-[#DDD8CE] bg-[#F5F3EF]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-3.5 px-4 py-4 sm:px-6 lg:h-[calc(100svh-69px)] lg:min-h-[560px] lg:max-h-[820px] lg:px-8 lg:py-4">
        {/* Mobile & Tablet Headline Block (sits cleanly above the stage on < lg so bottles never collide with text) */}
        <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-end lg:hidden">
          <h1 className="font-hero text-[2.15rem] font-extrabold leading-[0.98] tracking-[-0.04em] text-[#171615] sm:text-[2.6rem]">
            <span className="kx-mask-line">
              <span className="kx-clip-enter">Suplementos originales.</span>
            </span>
            <span className="kx-mask-line">
              <span
                className="kx-clip-enter font-bold text-[#6D6860]"
                style={{ animationDelay: '70ms' }}
              >
                Fuerza real.
              </span>
            </span>
          </h1>

          <div className="flex items-center gap-5 text-sm font-semibold text-[#5B564F]">
            <a
              href="#catalogo"
              className="border-b-[1.5px] border-[#171615] pb-0.5 text-[#171615]"
            >
              Ver catálogo
            </a>
            <a href="#combos" className="transition-colors hover:text-[#171615]">
              Combos −15%
            </a>
          </div>
        </div>

        {/* UPPER PANORAMIC RUNWAY STAGE (Editorial Monolito — Opción 05) */}
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carrusel"
          aria-label="Pasarela interactiva de suplementos sobre báscula. Arrastra o usa las flechas izquierda y derecha para cambiar de producto."
          style={{
            background: activeAtmo.gradient,
            touchAction: 'pan-y',
          }}
          className="kx-runway-stage relative h-[340px] min-h-[340px] w-full shrink-0 overflow-hidden rounded-[14px] border border-[#D8D3C8] select-none outline-none cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[#171615] focus-visible:ring-inset md:h-[370px] lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink"
          {...stageHandlers}
        >
          {/* Accessible live status announcement */}
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {activeItem.product.name}, {activeItem.product.category}, {activeVariant.sizeLabel},{' '}
            {activeMetrics.displayValue} {activeMetrics.displayUnit},{' '}
            {formatDop(activeVariant.priceDop)}
          </span>

          {/* Layer 1: Base previous atmosphere (prevents flash during curtain wipe) */}
          <div
            aria-hidden="true"
            style={{ background: curtain.seq > 0 ? prevAtmo.gradient : activeAtmo.gradient }}
            className="pointer-events-none absolute inset-0 z-[1]"
          />

          {/* Layer 2: Directional diagonal GPU curtain wipe synced to active supplement */}
          {curtain.seq > 0 && (
            <div
              key={curtain.seq}
              aria-hidden="true"
              style={{ background: activeAtmo.gradient }}
              className={`pointer-events-none absolute inset-0 z-[2] ${
                curtain.dir === 'next' ? 'kx-curtain-next' : 'kx-curtain-prev'
              }`}
            />
          )}

          {/* Layer 3: Sculptural studio key light behind scale plate */}
          <div
            aria-hidden="true"
            style={{ background: activeAtmo.glow }}
            className="pointer-events-none absolute inset-0 z-[3]"
          />

          {/* Layer 4: Diagonal Right Wedge previewing NEXT product's atmosphere */}
          <div
            data-runway-next-lane="true"
            style={{ background: nextAtmo.wedge }}
            className="kx-runway-wedge absolute top-0 right-0 bottom-0 z-[4] w-[33%] shadow-[-1px_0_0_rgba(23,22,21,0.06)] transition-[background] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] lg:w-[29%]"
          />

          {/* Desktop Sculptural Editorial Headline inside Left Negative Space */}
          <div className="pointer-events-none relative z-[25] hidden h-full max-w-[390px] flex-col justify-between pt-9 pb-3.5 pl-11 lg:flex">
            <div>
              <h1 className="font-hero text-[clamp(2.85rem,3.6vw,3.35rem)] font-extrabold leading-[0.96] tracking-[-0.042em] text-[#171615]">
                <span className="kx-mask-line">
                  <span className="kx-clip-enter">Suplementos</span>
                </span>
                <span className="kx-mask-line">
                  <span className="kx-clip-enter" style={{ animationDelay: '55ms' }}>
                    originales.
                  </span>
                </span>
                <span className="kx-mask-line">
                  <span
                    className="kx-clip-enter font-bold text-[#6D6860]"
                    style={{ animationDelay: '110ms' }}
                  >
                    Fuerza real.
                  </span>
                </span>
              </h1>

              <div className="pointer-events-auto mt-6 flex items-center gap-6 text-[14px] font-semibold text-[#5B564F]">
                <a
                  href="#catalogo"
                  className="kx-link-draw border-b-[1.5px] border-[#171615] pb-0.5 text-[#171615]"
                >
                  Ver catálogo
                </a>
                <a
                  href="#combos"
                  className="kx-link-draw transition-colors hover:text-[#171615]"
                >
                  Combos −15%
                </a>
              </div>
            </div>

            {/* Minimal 4-Bar Interactive Indicator (Zero dots, zero slashes) */}
            <div
              role="tablist"
              aria-label="Seleccionar suplemento en pasarela"
              className="pointer-events-auto flex items-center gap-2"
            >
              {deckItems.map((slot, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Ver ${slot.product.name}`}
                    onClick={() => jumpToIndex(idx)}
                    className="group flex h-7 items-center py-2"
                  >
                    <span
                      className={`block h-[4px] rounded-full transition-[width,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? 'w-10 bg-[#171615]'
                          : 'w-[18px] bg-[#171615]/20 group-hover:bg-[#171615]/45'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Top-Right Next Supplement Control inside the Right Corner Wedge */}
          <div className="absolute top-4 right-4 z-[26] flex items-center gap-2.5 sm:top-6 sm:right-6">
            <button
              type="button"
              onClick={() => stepBy(-1)}
              aria-label="Suplemento anterior"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#171615]/14 bg-white/75 text-[#171615] backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-[#171615]/35 hover:bg-white active:scale-[0.95]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label={`Siguiente suplemento: ${nextItem.product.name}`}
              className="group inline-flex h-9 items-center gap-2.5 rounded-full border border-[#171615]/14 bg-white/88 pr-1.5 pl-3.5 text-xs font-semibold text-[#171615] backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 hover:border-[#171615]/35 hover:bg-white active:scale-[0.97]"
            >
              <span className="max-w-[115px] truncate sm:max-w-none">{nextItem.shortName}</span>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#171615] text-white transition-transform duration-150 group-hover:translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>

          {/* Dust Particles Canvas (behind tubs, above backdrop & ruler) */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Subtle Gram Ruler */}
          <div
            ref={rulerRef}
            aria-hidden="true"
            className="kx-runway-ruler pointer-events-none absolute right-[-60px] bottom-[50px] left-0 z-[12] h-[9px] opacity-45"
          />

          {/* Machined Rounded Scale Plate (anchored dynamically to 53% desktop / 38% mobile) */}
          <div
            ref={plateRef}
            aria-hidden="true"
            style={{ left: '53%', transform: 'translate3d(-50%, 0, 0)' }}
            className="kx-scale-plate pointer-events-none absolute bottom-[66px] z-[14] h-[22px] w-[196px] rounded-full border border-[#171615]/10 sm:w-[252px] lg:h-[23px] lg:w-[264px]"
          />

          {/* Contact Shadow directly on top surface of the scale plate */}
          <div
            ref={shadowRef}
            aria-hidden="true"
            style={{ left: '53%', transform: 'translate3d(-50%, 0, 0)' }}
            className="pointer-events-none absolute bottom-[83px] z-[16] h-[11px] w-[148px] rounded-full bg-[#171615]/30 blur-[3.5px] sm:w-[192px]"
          />

          {/* Clean Proportional Pill Weight Readout (zero monospace slashed zero) */}
          <div
            ref={readoutWrapRef}
            aria-hidden="true"
            style={{ left: '53%' }}
            className="pointer-events-none absolute bottom-[14px] z-[26] -translate-x-1/2 rounded-full bg-[#171615] px-4 py-1.5 text-[#F5F3EF] shadow-[0_6px_14px_-6px_rgba(23,22,21,0.45)]"
          >
            <span
              ref={readoutRef}
              className="font-hero block min-w-[60px] text-center text-[15px] font-bold leading-none tracking-[-0.015em]"
            >
              {activeMetrics.displayValue.toLocaleString('en-US')} {activeMetrics.displayUnit}
            </span>
          </div>

          {/* 4 Mounted Real Transparent Base-Flush Supplement Bottles */}
          {deckItems.map((slot, idx) => (
            <div
              key={slot.id}
              ref={(el) => {
                tubRefs.current[idx] = el;
              }}
              data-runway-index={idx}
              style={{
                opacity: idx === 0 ? 1 : idx === 1 ? 0.86 : 0,
              }}
              className="kx-runway-tub absolute bottom-[88px] left-0 z-20 flex items-end justify-center"
            >
              <img
                src={slot.runwayImage}
                alt={slot.product.name}
                draggable={false}
                loading="eager"
                decoding="sync"
                style={{ height: `${Math.round(slot.heightRatio * 100)}%` }}
                className="w-auto max-w-none object-contain object-bottom drop-shadow-[0_14px_20px_rgba(23,22,21,0.15)] select-none"
              />
            </div>
          ))}
        </div>

        {/* Mobile / Tablet 4-Segment Bar (< lg) */}
        <div
          role="tablist"
          aria-label="Seleccionar suplemento en pasarela"
          className="grid grid-cols-4 gap-2 lg:hidden"
        >
          {deckItems.map((slot, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={slot.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Ver ${slot.product.name}`}
                onClick={() => jumpToIndex(idx)}
                className="flex h-6 items-center"
              >
                <span
                  className={`block h-[4px] w-full rounded-full transition-colors duration-200 ${
                    isActive ? 'bg-[#171615]' : 'bg-[#D6D0C5]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* LOWER FLOATING ARCHITECTURAL PURCHASE MONOLITH (Zero repetition · 1 crisp row on desktop) */}
        <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#DDD8CE] bg-white px-5 py-4 sm:px-6 lg:min-h-[88px] lg:flex-row lg:items-center lg:gap-6 lg:px-7 lg:py-0">
          {/* 1. Active Product Name + Single-Line Summary */}
          <div className="min-w-0">
            <h2 className="font-hero text-[18.5px] font-extrabold leading-tight tracking-[-0.025em] text-[#171615] sm:text-[20px]">
              {activeItem.product.name}
            </h2>
            <p className="mt-0.5 text-[13.5px] text-[#5B564F]">
              {activeItem.product.category} · {activeVariant.servings} servicios · {activeFlavor}
            </p>
          </div>

          {/* 2. Clean Size Pills + Optional Flavor Switcher Pill */}
          <div className="flex flex-wrap items-center gap-2">
            {activeItem.product.variants.map((variant) => {
              const selected = variant.id === activeVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => handleSelectVariant(activeItem, variant)}
                  className={`inline-flex h-9 items-center rounded-full border px-4 text-[13.5px] font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] ${
                    selected
                      ? 'border-[#171615] bg-[#171615] text-white'
                      : 'border-[#D8D2C8] bg-[#FAF8F5] text-[#4C4741] hover:border-[#171615] hover:text-[#171615]'
                  }`}
                >
                  {formatChipLabel(variant, activeItem.unit)}
                </button>
              );
            })}

            {activeItem.product.flavors.length > 1 && (
              <button
                type="button"
                onClick={handleCycleFlavor}
                title="Cambiar sabor"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#D8D2C8] bg-white px-3.5 text-[13px] font-medium text-[#4C4741] transition-[border-color,color,transform] duration-150 hover:border-[#171615] hover:text-[#171615] active:scale-[0.97]"
              >
                <span>Sabor:</span>
                <span className="max-w-[130px] truncate font-semibold text-[#171615]">
                  {activeFlavor}
                </span>
              </button>
            )}
          </div>

          {/* 3. Single Proportional Price + Single Oxblood Pill CTA */}
          <div className="flex items-center justify-between gap-5 border-t border-[#EFEBE3] pt-3.5 lg:shrink-0 lg:justify-end lg:border-t-0 lg:pt-0">
            <span className="font-hero text-[26px] font-extrabold leading-none tracking-[-0.03em] text-[#171615]">
              {formatDop(activeVariant.priceDop)}
            </span>

            <button
              type="button"
              onClick={handleAdd}
              className="inline-flex h-12 min-w-[168px] items-center justify-center gap-2 rounded-full bg-[#9E1F28] px-6 text-[14.5px] font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
            >
              {isAdded ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Agregado</span>
                </>
              ) : (
                <span>Agregar a bolsa</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
