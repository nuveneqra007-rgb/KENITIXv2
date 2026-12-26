import { useMemo, useState } from 'react';
import { Check, Plus, Truck } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { FREE_SHIPPING_THRESHOLD_DOP, formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CombosSectionProps {
  products: Product[];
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
    tag: 'MÁS VENDIDO · 3 PRODUCTOS',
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
    tag: 'DEFINICIÓN · 2 PRODUCTOS',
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
    tag: 'RECUPERACIÓN · 3 PRODUCTOS',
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

export function CombosSection({ products, onAddCombo }: CombosSectionProps) {
  const [addedId, setAddedId] = useState<string | null>(null);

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

  const handleAdd = (
    id: string,
    entries: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => {
    onAddCombo(entries);
    setAddedId(id);
    window.setTimeout(() => setAddedId((prev) => (prev === id ? null : prev)), 1500);
  };

  return (
    <section id="combos" className="bg-[#141414] py-18 text-white sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#EA580C]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#FB923C] uppercase">
                Combos listos · Ahorra hasta −15%
              </span>
            </div>
            <h2 className="kx-display mt-1.5 text-3xl text-white sm:text-4xl">
              Combos más vendidos en RD.
            </h2>
          </div>
          <p className="max-w-[42ch] text-sm text-[#A8A49E]">
            Paquetes armados con nuestras marcas originales. Agrega en 1 clic con descuento directo
            y envío gratis incluido.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {combos.map((combo) => {
            const isAdded = addedId === combo.id;
            return (
              <article
                key={combo.id}
                className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#1D1D20] p-6 transition-colors duration-150 hover:border-[#EA580C]/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.08em] text-[#A8A49E] uppercase">
                      {combo.tag}
                    </span>
                    <span className="rounded-full bg-[#EA580C] px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                      {combo.discountLabel}
                    </span>
                  </div>

                  {/* Miniature Bottle Trio */}
                  <div className="mt-5 flex items-center justify-center gap-2.5 rounded-xl bg-[#26262A] p-4">
                    {combo.entries.map((entry, idx) => (
                      <div key={entry.product.id} className="flex items-center gap-2.5">
                        {idx > 0 && (
                          <span className="font-mono text-xs font-bold text-[#FB923C]">+</span>
                        )}
                        <ProductVisual
                          src={entry.product.image}
                          alt={entry.product.name}
                          label={entry.product.name}
                          className="h-16 w-16 rounded-xl bg-[#F4F3EF] p-1.5"
                        />
                      </div>
                    ))}
                  </div>

                  <h3 className="mt-5 text-xl font-bold tracking-[-0.02em] text-white">
                    {combo.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A8A49E]">{combo.summary}</p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-[#8C877E] line-through tabular-nums">
                        {formatDop(combo.subtotalDop)}
                      </p>
                      <p className="font-mono text-2xl font-bold tabular-nums text-white">
                        {formatDop(combo.finalDop)}
                      </p>
                    </div>
                    {combo.freeShipping && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10.5px] font-semibold text-[#FB923C]">
                        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                        Envío gratis
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdd(combo.id, combo.entries)}
                    className={`mt-4 flex h-11 w-full items-center justify-center gap-1.5 rounded-full text-xs font-bold uppercase transition-all active:scale-[0.97] ${
                      isAdded
                        ? 'bg-white text-[#141414]'
                        : 'bg-[#EA580C] text-white hover:bg-[#C2410C]'
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Combo en bolsa</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Llevar combo</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
