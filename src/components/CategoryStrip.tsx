import { ArrowUpRight } from 'lucide-react';
import type { CatalogFilter } from '../types/store';
import { ProductVisual } from './ProductVisual';
import { Reveal } from './Reveal';

interface CategoryStripProps {
  onSelectCategory: (filter: CatalogFilter) => void;
}

const CATEGORIES: {
  title: string;
  sub: string;
  filter: CatalogFilter;
  image: string;
}[] = [
  {
    title: 'Creatinas',
    sub: 'Fuerza y volumen',
    filter: 'Creatina',
    image: '/images/real/on-creatine.png',
  },
  {
    title: 'Proteínas',
    sub: 'Whey & Aisladas',
    filter: 'Proteína',
    image: '/images/real/on-gold-whey.png',
  },
  {
    title: 'Pre-entrenos',
    sub: 'Energía y enfoque',
    filter: 'Pre-entreno',
    image: '/images/real/ghost-legend.webp',
  },
  {
    title: 'Recuperación',
    sub: 'Magnesio, Omega-3 y ZMA',
    filter: 'Recuperación',
    image: '/images/real/now-magnesium-glycinate.png',
  },
];

export function CategoryStrip({ onSelectCategory }: CategoryStripProps) {
  return (
    <section id="categorias" className="border-b border-[#E3DFD6] bg-[#FFFFFF] py-10 sm:py-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {CATEGORIES.map((cat, idx) => (
            <Reveal key={cat.title} delay={idx * 45}>
              <button
                type="button"
                onClick={() => onSelectCategory(cat.filter)}
                className="kx-lift group flex w-full items-center gap-3.5 rounded-2xl border border-[#E3DFD6] bg-[#F4F3EF] p-3 text-left active:scale-[0.98] sm:p-4"
              >
                <div className="h-14 w-14 shrink-0 rounded-xl bg-white p-1.5 sm:h-16 sm:w-16">
                  <ProductVisual
                    src={cat.image}
                    alt={cat.title}
                    label={cat.title}
                    className="h-full w-full bg-transparent"
                    imageClassName="group-hover:scale-[1.08]"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-sm font-bold text-[#141414] sm:text-[15px]">
                      {cat.title}
                    </span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[#5E5B56] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#EA580C]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[#5E5B56]">{cat.sub}</p>
                </div>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
