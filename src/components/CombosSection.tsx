import { useMemo, useState } from 'react';
import { ArrowRight, Check, Truck } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { FREE_SHIPPING_THRESHOLD_DOP, formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';
import { Reveal, useHorizontalParallax } from './Reveal';

interface CombosSectionProps {
  products: Product[];
  highlightedComboId: string | null;
  onAddCombo: (items: { product: Product; variant: ProductVariant; flavor: string }[]) => void;
}

interface PresetCombo {
  id: string;
  tag: string;
  name: string;
  discountLabel: string;
  discountRate: number;
  summary: string;
  items: { productId: string; preferredSize: string }[];
}

const PRESET_COMBOS: PresetCombo[] = [
  {
    id: 'masa-fuerza',
    tag: 'Más vendido · 3 productos',
    name: 'Combo Masa & Fuerza',
    discountLabel: '−15%',
    discountRate: 0.15,
    summary: 'ON Gold Standard Whey (5 lb) + ON Creatine (300g) + NOW Magnesio Glicinato',
    items: [
      { productId: 'on-gold-standard-whey', preferredSize: '5 lb' },
      { productId: 'on-micronized-creatine', preferredSize: '300g' },
      { productId: 'now-magnesium-glycinate', preferredSize: '60 caps' },
    ],
  },
  {
    id: 'definicion-energia',
    tag: 'Definición · 2 productos',
    name: 'Combo Definición & Foco',
    discountLabel: '−10%',
    discountRate: 0.1,
    summary: 'Dymatize ISO100 Hydrolyzed (1.6 lb) + Ghost Legend V4 Pre-Workout (30 serv)',
    items: [
      { productId: 'dymatize-iso100', preferredSize: '1.6 lb' },
      { productId: 'ghost-legend-v4', preferredSize: '30 serv' },
    ],
  },
  {
    id: 'recuperacion-sueno',
    tag: 'Recuperación · 3 productos',
    name: 'Combo Descanso & Sueño',
    discountLabel: '−15%',
    discountRate: 0.15,
    summary: 'NOW Bisglicinato de Magnesio + Nordic Naturals Ultimate Omega + ON ZMA',
    items: [
      { productId: 'now-magnesium-glycinate', preferredSize: '60 caps' },
      { productId: 'nordic-ultimate-omega', preferredSize: '60 caps' },
      { productId: 'on-zma-recovery', preferredSize: '90 caps' },
    ],
  },
];

export function CombosSection({
  products,
  highlightedComboId,
  onAddCombo,
}: CombosSectionProps) {
  const [addedId, setAddedId] = useState<string | null>(null);
  const watermarkShift = useHorizontalParallax(0.05);

  const combos = useMemo(() => {
    return PRESET_COMBOS.map((preset) => {
      const entries = preset.items
        .map(({ productId, preferredSize }) => {
          const product = products.find((p) => p.id === productId);
          if (!product) return null;
          const variant =
            product.variants.find((v) => v.sizeLabel === preferredSize) ?? product.variants[0]!;
          return { product, variant, flavor: product.flavors[0] ?? 'Sin Sabor' };
        })
        .filter(
          (entry): entry is { product: Product; variant: ProductVariant; flavor: string } =>
            entry !== null
        );
      const subtotalDop = entries.reduce((sum, item) => sum + item.variant.priceDop, 0);
      const finalDop = subtotalDop - Math.round(subtotalDop * preset.discountRate);
      return {
        ...preset,
        entries,
        subtotalDop,
        finalDop,
        freeShipping: finalDop >= FREE_SHIPPING_THRESHOLD_DOP,
      };
    });
  }, [products]);

  const handleSelectCombo = (combo: (typeof combos)[number]) => {
    onAddCombo(combo.entries);
    setAddedId(combo.id);
    window.setTimeout(() => {
      setAddedId((curr) => (curr === combo.id ? null : curr));
    }, 1100);
  };

  return (
    <section
      id="combos"
      className="relative overflow-hidden bg-[#181617] py-18 text-[#F5F3EF] sm:py-24"
    >
      {/* Subtle architectural scroll-parallax backdrop */}
      <span
        aria-hidden="true"
        style={{ transform: `translate3d(${watermarkShift - 32}px, 0, 0)` }}
        className="pointer-events-none absolute top-4 right-4 font-display text-[clamp(4.5rem,11vw,8.5rem)] font-black tracking-[-0.04em] text-white/[0.025] select-none will-change-transform"
      >
        COMBOS
      </span>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Reveal variant="mask">
          <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-[2.6rem]">
                Combos listos con hasta −15%
              </h2>
              <p className="mt-2.5 max-w-[54ch] text-base text-[#B6B1AA]">
                Paquetes armados con nuestras marcas originales. Agrega en un clic con descuento
                directo y envío gratis incluido en todo República Dominicana.
              </p>
            </div>
            <p className="font-mono text-xs text-[#E86B74]">
              2 productos: −10% · 3 productos: −15%
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {combos.map((combo, idx) => {
            const isAdded = addedId === combo.id;
            const isRecommended = highlightedComboId === combo.id;

            return (
              <Reveal key={combo.id} delayMs={idx * 65} className="h-full">
                <article
                  className={`flex h-full flex-col rounded-[3px] border bg-[#222021] p-6 transition-[border-color,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 ${
                    isRecommended
                      ? 'border-[#C43742]'
                      : 'border-[#302D2E] hover:border-[#4A4546]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#C2BDB6]">
                      {isRecommended ? 'Recomendado para tu objetivo' : combo.tag}
                    </span>
                    <span className="rounded-[2px] bg-[#9E1F28] px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                      {combo.discountLabel}
                    </span>
                  </div>

                  {/* Product Collage Stage */}
                  <div className="mt-5 flex h-28 items-center justify-center gap-2.5 rounded-[3px] border border-white/8 bg-[#2B2829] px-4">
                    {combo.entries.map((entry, entryIdx) => (
                      <div key={entry.product.id} className="flex items-center gap-2.5">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[2px] bg-[#EFECE5] p-1.5">
                          <ProductVisual
                            src={entry.product.image}
                            alt={entry.product.name}
                            label={entry.product.name}
                            className="h-full w-full"
                          />
                        </div>
                        {entryIdx < combo.entries.length - 1 && (
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs font-semibold text-[#E86B74]"
                          >
                            +
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.015em] text-white">
                    {combo.name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#B6B1AA]">{combo.summary}</p>

                  <div className="mt-auto pt-6">
                    <div className="flex items-end justify-between border-t border-white/10 pt-4">
                      <div>
                        <p className="font-mono text-xs text-[#8D8781] line-through tabular-nums">
                          {formatDop(combo.subtotalDop)}
                        </p>
                        <p className="font-mono text-2xl font-semibold tracking-[-0.02em] tabular-nums text-white">
                          {formatDop(combo.finalDop)}
                        </p>
                      </div>

                      {combo.freeShipping && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5E1D8]">
                          <Truck className="h-3.5 w-3.5 text-[#E86B74]" aria-hidden="true" />
                          Envío gratis
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectCombo(combo)}
                      className={`group mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[3px] px-4 text-sm font-semibold transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                        isAdded
                          ? 'bg-white text-[#181617]'
                          : 'bg-[#9E1F28] text-white hover:bg-[#7E171F]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Combo agregado</span>
                        </>
                      ) : (
                        <>
                          <span>Llevar combo</span>
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
