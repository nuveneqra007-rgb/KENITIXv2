import { ArrowRight, Check, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { useState } from 'react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface HeroProps {
  flagshipProduct: Product;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const TRUST_PILLARS = [
  { icon: ShieldCheck, label: '100% Originales USA' },
  { icon: Truck, label: 'Envío 24–48 h RD' },
  { icon: Wallet, label: 'Pago contra entrega' },
] as const;

export function Hero({ flagshipProduct, onAddToCart }: HeroProps) {
  const defaultVariant = flagshipProduct.variants[0]!;
  const [justAdded, setJustAdded] = useState(false);

  const handleQuickAdd = () => {
    onAddToCart(flagshipProduct, defaultVariant, flagshipProduct.flavors[0] ?? 'Sin Sabor');
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <section id="inicio" className="border-b border-[#E3DFD6] bg-[#F4F3EF] text-[#141414]">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Split Column */}
          <div className="kx-hero-rise lg:col-span-6">
            <span className="inline-flex items-center rounded-full bg-[#E9E6DF] px-3.5 py-1 font-mono text-[11px] font-bold tracking-[0.08em] text-[#EA580C] uppercase">
              Originales sellados en RD
            </span>

            <h1 className="kx-display mt-5 text-[clamp(2.55rem,5.2vw,4.25rem)] text-[#141414]">
              Suplementos <span className="text-[#EA580C]">reales,</span>
              <br />
              sin rodeos.
            </h1>

            <p className="mt-5 max-w-[44ch] text-[15.5px] leading-[1.6] text-[#5E5B56] sm:text-[17px]">
              Creatinas monohidratadas, proteínas whey, pre-entrenos y recuperación de las mejores
              marcas con despacho rápido en toda República Dominicana.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalogo"
                className="group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#EA580C] px-7 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#C2410C] active:scale-[0.97]"
              >
                <span>Ver catálogo</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>

              <a
                href="#combos"
                className="inline-flex h-12 items-center justify-center rounded-full border border-[#141414] bg-white px-6 text-sm font-semibold text-[#141414] transition-[background-color,color,transform] duration-150 hover:bg-[#141414] hover:text-white active:scale-[0.97]"
              >
                Ver combos −15%
              </a>
            </div>

            {/* Clean Inline Trust Row */}
            <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[#E3DFD6] pt-5 text-xs font-medium text-[#5E5B56]">
              {TRUST_PILLARS.map(({ icon: Icon, label }) => (
                <li key={label} className="inline-flex items-center gap-1.5">
                  <Icon className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Warm Stone Product Pedestal */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#DDD9D0] bg-[#E9E6DF] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                <span className="rounded-full bg-[#141414] px-3 py-1 font-bold text-white uppercase">
                  Más vendida
                </span>
                <span className="font-semibold text-[#5E5B56] uppercase">
                  5 g · Micronizada
                </span>
              </div>

              <div className="my-5 flex items-center justify-center">
                <ProductVisual
                  src={flagshipProduct.image}
                  alt={flagshipProduct.name}
                  label={flagshipProduct.name}
                  priority
                  className="aspect-square w-full max-w-[330px] bg-transparent p-2"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3DFD6] bg-white p-4 shadow-2xs">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#141414]">
                    {flagshipProduct.name}
                  </p>
                  <p className="font-mono text-xs text-[#5E5B56]">
                    {defaultVariant.sizeLabel} · {defaultVariant.servings} servicios
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg font-bold tabular-nums text-[#EA580C]">
                    {formatDop(defaultVariant.priceDop)}
                  </span>
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-all active:scale-[0.96] ${
                      justAdded
                        ? 'bg-[#EA580C] text-white'
                        : 'bg-[#141414] text-white hover:bg-[#EA580C]'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Añadida</span>
                      </>
                    ) : (
                      <span>+ Agregar</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
