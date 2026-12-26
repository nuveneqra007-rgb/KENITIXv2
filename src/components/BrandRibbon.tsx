import { useRef } from 'react';
import { useGlobalScrollVar } from '../hooks/useScrollMotion';

const BRANDS = [
  'Optimum Nutrition',
  'Dymatize',
  'MuscleTech',
  'Ghost Lifestyle',
  'Cellucor C4',
  'Isopure',
  'NOW Foods',
  'Nordic Naturals',
];

export function BrandRibbon() {
  const ribbonRef = useRef<HTMLDivElement | null>(null);
  useGlobalScrollVar(ribbonRef);

  return (
    <div
      ref={ribbonRef}
      aria-label="Marcas disponibles en catálogo"
      className="overflow-hidden border-b border-[#DDD8CE] bg-[#EFECE5] py-4 select-none"
    >
      <div className="kx-scroll-ribbon flex w-max items-center gap-8 pl-6">
        {[0, 1, 2].map((repeat) => (
          <div key={repeat} className="flex items-center gap-8 whitespace-nowrap">
            {BRANDS.map((brand) => (
              <span key={`${repeat}-${brand}`} className="inline-flex items-center gap-8">
                <span className="font-display text-sm font-bold tracking-[0.06em] text-[#4A453F] uppercase">
                  {brand}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#9E1F28]/60"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
