import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import onCreatineRunway from '../assets/images/runway/on-creatine.webp';
import dymatizeIso100Runway from '../assets/images/runway/dymatize-iso100.webp';
import onPreRunway from '../assets/images/runway/on-gold-preworkout.webp';
import nowMagnesiumRunway from '../assets/images/runway/now-magnesium-glycinate.webp';
import { mod, useRunway, type RunwayItemMetrics } from '../hooks/useRunway';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';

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
  /** Curated matte mineral gradient tailored to each supplement's label & mood */
  gradient: string;
  /** Subtle directional studio key light behind the active tub */
  glow: string;
  /** Editorial name of the tone (for accessible clarity, never cluttered UI) */
  tone: string;
}

const MINERAL_PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)' opacity='0.5'/%3E%3C/svg%3E\")";

const DEFAULT_ATMOSPHERE: StageAtmosphere = {
  gradient: 'linear-gradient(138deg, #DCE7DC 0%, #EAF1E8 52%, #CEDDCF 100%)',
  glow: 'radial-gradient(48% 58% at 54% 58%, rgba(255,255,255,0.56) 0%, transparent 74%)',
  tone: 'Salvia Mineral',
};

const STAGE_ATMOSPHERES: Record<string, StageAtmosphere> = {
  'on-micronized-creatine': {
    gradient:
      'linear-gradient(104deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 24%, rgba(23,22,21,0.03) 44%, rgba(255,255,255,0.18) 64%, rgba(23,22,21,0.04) 86%, rgba(255,255,255,0.08) 100%), linear-gradient(138deg, #D9E5D9 0%, #EAF1E8 48%, #C9DAC7 100%)',
    glow: 'radial-gradient(48% 58% at 52% 54%, rgba(255,255,255,0.58) 0%, transparent 74%)',
    tone: 'Salvia Mineral',
  },
  'dymatize-iso100': {
    gradient:
      'linear-gradient(104deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 24%, rgba(23,22,21,0.028) 44%, rgba(255,255,255,0.20) 64%, rgba(23,22,21,0.038) 86%, rgba(255,255,255,0.08) 100%), linear-gradient(138deg, #D3E1ED 0%, #E7F0F7 48%, #C0D4E6 100%)',
    glow: 'radial-gradient(48% 58% at 52% 54%, rgba(255,255,255,0.62) 0%, transparent 74%)',
    tone: 'Acero Glaciar',
  },
  'on-gold-standard-pre': {
    gradient:
      'linear-gradient(104deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 24%, rgba(23,22,21,0.03) 44%, rgba(255,255,255,0.18) 64%, rgba(23,22,21,0.04) 86%, rgba(255,255,255,0.08) 100%), linear-gradient(138deg, #EEE0CD 0%, #F7EFE2 48%, #E0CCB1 100%)',
    glow: 'radial-gradient(48% 58% at 52% 54%, rgba(255,255,255,0.58) 0%, transparent 74%)',
    tone: 'Arena Ámbar',
  },
  'now-magnesium-glycinate': {
    gradient:
      'linear-gradient(104deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 24%, rgba(23,22,21,0.03) 44%, rgba(255,255,255,0.18) 64%, rgba(23,22,21,0.04) 86%, rgba(255,255,255,0.08) 100%), linear-gradient(138deg, #EFDCD1 0%, #F7ECE5 48%, #E2C6B9 100%)',
    glow: 'radial-gradient(48% 58% at 52% 54%, rgba(255,255,255,0.56) 0%, transparent 74%)',
    tone: 'Terracota Piedra',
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
    heightRatio: 1.0,
    unit: 'g',
  },
  {
    id: 'on-gold-standard-pre',
    shortName: 'ON Pre-Workout',
    runwayImage: onPreRunway,
    heightRatio: 0.95,
    unit: 'g',
  },
  {
    id: 'now-magnesium-glycinate',
    shortName: 'NOW Magnesio',
    runwayImage: nowMagnesiumRunway,
    heightRatio: 0.97,
    unit: 'caps',
  },
];

function computeMetrics(slot: RunwaySlotConfig, variant: ProductVariant): RunwayItemMetrics {
  if (slot.unit === 'caps') {
    return {
      id: slot.id,
      physicalGrams: variant.grams <= 60 ? 340 : 520,
    };
  }
  return {
    id: slot.id,
    physicalGrams: variant.grams,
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
  const [addedKey, setAddedKey] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const curtainRefs = useRef<(HTMLDivElement | null)[]>([]);
  const curtainSeamRef = useRef<HTMLDivElement | null>(null);
  const upcomingSeamRef = useRef<HTMLDivElement | null>(null);
  const shadowAmbientRef = useRef<HTMLDivElement | null>(null);
  const shadowContactRef = useRef<HTMLDivElement | null>(null);
  const tubRefs = useRef<(HTMLDivElement | null)[]>([]);

  const deckItems = useMemo(() => {
    return RUNWAY_SLOTS.map((slot) => {
      const product = products.find((p) => p.id === slot.id);
      if (!product) return null;
      return {
        ...slot,
        product,
        atmosphere: getAtmosphere(product.id),
      };
    }).filter(
      (
        item
      ): item is RunwaySlotConfig & {
        product: Product;
        atmosphere: StageAtmosphere;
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

  const handleActiveChange = useCallback((idx: number) => {
    setActiveIdx(idx);
  }, []);

  const { stepBy, jumpToIndex, updateActiveMass, stageHandlers } = useRunway({
    items: runwayMetrics,
    onActiveIndexChange: handleActiveChange,
    stageRef,
    curtainRefs,
    curtainSeamRef,
    upcomingSeamRef,
    shadowAmbientRef,
    shadowContactRef,
    tubRefs,
  });

  const activeItem = deckItems[activeIdx] ?? deckItems[0]!;
  const nextIdx = mod(activeIdx + 1, deckItems.length);
  const nextItem = deckItems[nextIdx] ?? deckItems[0]!;

  const activeVariant =
    activeItem.product.variants.find((v) => v.id === selectedVariantBySlot[activeItem.id]) ??
    activeItem.product.variants[0]!;
  const activeFlavor =
    selectedFlavorBySlot[activeItem.id] ?? activeItem.product.flavors[0] ?? 'Sin Sabor';
  const isAdded = addedKey === `${activeItem.id}:${activeVariant.id}:${activeFlavor}`;

  const handleSelectVariant = (slot: RunwaySlotConfig, variant: ProductVariant) => {
    if (selectedVariantBySlot[slot.id] === variant.id) return;
    setSelectedVariantBySlot((prev) => ({
      ...prev,
      [slot.id]: variant.id,
    }));
    updateActiveMass(computeMetrics(slot, variant));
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

  const formattedIndex = String(activeIdx + 1).padStart(2, '0');
  const formattedTotal = String(deckItems.length).padStart(2, '0');

  return (
    <section id="top" className="border-b border-[#DDD8CE] bg-[#F5F3EF]">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-3.5 px-4 py-4 sm:px-6 lg:h-[calc(100svh-69px)] lg:min-h-[560px] lg:max-h-[820px] lg:px-8 lg:py-4">
        {/* Mobile & Tablet Headline Block (sits cleanly above the stage on < lg) */}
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

        {/* UPPER EDITORIAL CURTAIN STAGE (Physical Coupled Curtains · Zero Scale Clutter) */}
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carrusel"
          aria-label="Vitrina interactiva de suplementos. Arrastra, haz clic en el carril derecho o usa las flechas izquierda y derecha para cambiar de producto."
          style={{
            background: activeItem.atmosphere.gradient,
            touchAction: 'pan-y',
          }}
          className="kx-runway-stage relative h-[340px] min-h-[340px] w-full shrink-0 overflow-hidden rounded-[14px] border border-[#D8D3C8] select-none outline-none cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-[#171615] focus-visible:ring-inset md:h-[380px] lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink"
          {...stageHandlers}
        >
          {/* Accessible live announcement */}
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            {activeItem.product.name}, {activeItem.product.category}, {activeVariant.sizeLabel},{' '}
            {formatDop(activeVariant.priceDop)}
          </span>

          {/* Layer 1–3: 4 Pre-Mounted Coupled Diagonal Curtain Sheets (driven 1:1 by `pos`) */}
          {deckItems.map((slot, idx) => (
            <div
              key={slot.id}
              ref={(el) => {
                curtainRefs.current[idx] = el;
              }}
              aria-hidden="true"
              style={{
                background: slot.atmosphere.gradient,
                zIndex: idx === 0 ? 1 : idx === 1 ? 2 : 0,
                opacity: idx === 0 || idx === 1 ? 1 : 0,
                clipPath:
                  idx === 1 ? 'polygon(75.5% 0%, 100% 0%, 100% 100%, 68.5% 100%)' : 'none',
              }}
              className="kx-curtain-sheet pointer-events-none absolute inset-0"
            >
              {/* Soft studio key light baked into each curtain sheet */}
              <div
                style={{ background: slot.atmosphere.glow }}
                className="pointer-events-none absolute inset-0"
              />
            </div>
          ))}

          {/* Layer 4: 3-Part Architectural Fold Edge (44px Feathered Cast Shadow + 1px Contact + 1.5px Warm Specular Rim) */}
          <div
            ref={curtainSeamRef}
            aria-hidden="true"
            className="kx-curtain-seam pointer-events-none absolute top-0 left-0 z-[4] h-[126%] w-[52px]"
          />
          <div
            ref={upcomingSeamRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="kx-curtain-seam pointer-events-none absolute top-0 left-0 z-[4] h-[126%] w-[52px]"
          />

          {/* Layer 5: Infinite Studio Cyclorama Floor Plane (low behind jar base, never slicing product labels) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[19%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(23, 22, 21, 0) 0%, rgba(23, 22, 21, 0.036) 28%, rgba(23, 22, 21, 0.072) 100%)',
            }}
          >
            <div
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(23, 22, 21, 0.08) 22%, rgba(23, 22, 21, 0.08) 78%, transparent 100%)',
              }}
              className="h-px w-full"
            />
          </div>

          {/* Layer 6: Fine Mineral Cotton-Paper Micro-Grain across All Curtains */}
          <div
            aria-hidden="true"
            style={{ backgroundImage: MINERAL_PAPER_GRAIN }}
            className="pointer-events-none absolute inset-0 z-[6] opacity-[0.036] mix-blend-multiply"
          />

          {/* Desktop Sculptural Editorial Headline inside Left Negative Space */}
          <div className="pointer-events-none relative z-[25] hidden h-full max-w-[395px] flex-col justify-between pt-9 pb-5 pl-11 lg:flex">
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

            {/* Clean Editorial 4-Bar Progress + Tabular Index (Zero dots, zero slashes) */}
            <div className="pointer-events-auto flex items-center gap-4">
              <div
                role="tablist"
                aria-label="Seleccionar suplemento en vitrina"
                className="flex items-center gap-2"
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
                        className={`block h-[3px] rounded-full transition-[width,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isActive
                            ? 'w-10 bg-[#171615]'
                            : 'w-[18px] bg-[#171615]/20 group-hover:bg-[#171615]/45'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="font-hero text-xs font-semibold tracking-[0.04em] text-[#5B564F] tabular-nums">
                {formattedIndex} — {formattedTotal}
              </span>
              <span aria-hidden="true" className="h-3 w-px bg-[#171615]/16" />
              <span
                key={activeItem.id}
                className="kx-monolith-swap text-xs font-medium text-[#5B564F]"
              >
                {activeItem.atmosphere.tone}
              </span>
            </div>
          </div>

          {/* Top-Right Architectural Navigation cleanly seated inside the Right Curtain Wedge */}
          <div className="absolute top-3.5 right-3.5 z-[26] flex items-center gap-3 sm:top-5 sm:right-6">
            <button
              type="button"
              onClick={() => stepBy(1)}
              aria-label={`Siguiente suplemento: ${nextItem.product.name}`}
              className="group hidden flex-col items-end text-right transition-opacity duration-150 hover:opacity-75 sm:inline-flex"
            >
              <span className="text-[10px] font-semibold tracking-[0.12em] text-[#5B564F] uppercase">
                Próxima
              </span>
              <span className="font-hero text-xs font-bold leading-tight tracking-[-0.01em] text-[#171615]">
                {nextItem.shortName}
              </span>
            </button>

            <div className="inline-flex items-center overflow-hidden rounded-full border border-[#171615]/14 bg-white/80 shadow-[0_6px_18px_-10px_rgba(23,22,21,0.35)] backdrop-blur-sm">
              <button
                type="button"
                onClick={() => stepBy(-1)}
                aria-label="Suplemento anterior"
                className="inline-flex h-9 w-9 items-center justify-center text-[#171615] transition-colors duration-150 hover:bg-[#171615] hover:text-white active:scale-[0.94]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span aria-hidden="true" className="h-4 w-px bg-[#171615]/12" />
              <button
                type="button"
                onClick={() => stepBy(1)}
                aria-label={`Siguiente suplemento: ${nextItem.product.name}`}
                className="inline-flex h-9 w-9 items-center justify-center text-[#171615] transition-colors duration-150 hover:bg-[#171615] hover:text-white active:scale-[0.94]"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Double Grounded Contact Shadow directly on Infinite Cyclorama Floor */}
          <div
            ref={shadowAmbientRef}
            aria-hidden="true"
            style={{ left: '52%', transform: 'translate3d(-50%, 0, 0)' }}
            className="pointer-events-none absolute bottom-[24px] z-[14] h-[22px] w-[224px] rounded-full bg-[#171615]/16 blur-[12px] sm:w-[274px] lg:bottom-[34px] lg:w-[305px]"
          />
          <div
            ref={shadowContactRef}
            aria-hidden="true"
            style={{ left: '52%', transform: 'translate3d(-50%, 0, 0)' }}
            className="pointer-events-none absolute bottom-[31px] z-[16] h-[8px] w-[154px] rounded-full bg-[#171615]/36 blur-[2.5px] sm:w-[196px] lg:bottom-[41px] lg:w-[215px]"
          />

          {/* 4 Mounted Real Transparent Base-Flush Supplement Cutouts (each with its own grounded floor rim shadow) */}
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
              className="kx-runway-tub absolute bottom-[34px] left-0 z-20 flex items-end justify-center lg:bottom-[44px]"
            >
              {/* Per-bottle base ambient occlusion so even the peeking "Próxima" jar rests physically on the floor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[4px] left-1/2 -z-10 h-[10px] w-[72%] -translate-x-1/2 rounded-full bg-[#171615]/28 blur-[4px]"
              />
              <img
                src={slot.runwayImage}
                alt={slot.product.name}
                draggable={false}
                loading="eager"
                decoding="sync"
                style={{ height: `${Math.round(slot.heightRatio * 100)}%` }}
                className="w-auto max-w-none object-contain object-bottom drop-shadow-[0_14px_22px_rgba(23,22,21,0.14)] select-none"
              />
            </div>
          ))}
        </div>

        {/* Mobile / Tablet 4-Segment Bar (< lg) */}
        <div
          role="tablist"
          aria-label="Seleccionar suplemento en vitrina"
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
                  className={`block h-[3.5px] w-full rounded-full transition-colors duration-200 ${
                    isActive ? 'bg-[#171615]' : 'bg-[#D6D0C5]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* LOWER FLOATING ARCHITECTURAL PURCHASE MONOLITH (Synchronized 180ms swap) */}
        <div className="flex flex-col justify-between gap-4 rounded-[10px] border border-[#DDD8CE] bg-white px-5 py-4 sm:px-6 lg:min-h-[88px] lg:flex-row lg:items-center lg:gap-6 lg:px-7 lg:py-0">
          {/* 1. Active Product Name + Single-Line Summary */}
          <div key={activeItem.id} className="kx-monolith-swap min-w-0">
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
            <span
              key={`${activeItem.id}:${activeVariant.id}`}
              className="kx-monolith-swap font-hero text-[26px] font-extrabold leading-none tracking-[-0.03em] text-[#171615]"
            >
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
