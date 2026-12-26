import { ArrowUpRight } from 'lucide-react';
import type { CatalogFilter } from '../types/store';
import { ProductVisual } from './ProductVisual';
import { Reveal } from './Reveal';

interface GoalItem {
  id: string;
  filter: CatalogFilter;
  recommendedComboId: string;
  title: string;
  subtitle: string;
  image: string;
}

const URBAN_GOALS: (GoalItem & { dot: string; tint: string })[] = [
  {
    id: 'goal-fuerza',
    filter: 'Creatina',
    recommendedComboId: 'masa-fuerza',
    title: 'Fuerza y volumen',
    subtitle: 'Creatinas monohidratadas 5g',
    image: '/images/real/on-creatine.png',
    dot: '#2D6A4F',
    tint: '#EAEFE8',
  },
  {
    id: 'goal-definicion',
    filter: 'Proteína',
    recommendedComboId: 'definicion-energia',
    title: 'Definición magra',
    subtitle: 'Whey, hidrolizada y Zero Carb',
    image: '/images/real/on-gold-whey.png',
    dot: '#9E1F28',
    tint: '#F2EBEA',
  },
  {
    id: 'goal-energia',
    filter: 'Pre-entreno',
    recommendedComboId: 'definicion-energia',
    title: 'Energía y enfoque',
    subtitle: 'Pre-entrenos para sesiones duras',
    image: '/images/real/ghost-legend.webp',
    dot: '#1B6E84',
    tint: '#EAF1F3',
  },
  {
    id: 'goal-recuperacion',
    filter: 'Recuperación',
    recommendedComboId: 'recuperacion-sueno',
    title: 'Recuperación',
    subtitle: 'Magnesio, Omega-3 y ZMA',
    image: '/images/real/now-magnesium-glycinate.png',
    dot: '#A8572A',
    tint: '#F3EDE9',
  },
];

interface CategoryStripProps {
  activeFilter: CatalogFilter;
  onSelectGoal: (filter: CatalogFilter, recommendedComboId: string) => void;
}

export function CategoryStrip({ activeFilter, onSelectGoal }: CategoryStripProps) {
  return (
    <section
      id="objetivos"
      aria-label="Comprar por objetivo de entrenamiento"
      className="border-b border-[#DDD8CE] bg-white"
    >
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#171615]">
            Elige por objetivo
          </h2>
          <p className="text-sm text-[#5B564F]">
            Filtra el catálogo y resalta el combo ideal para tu rutina.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {URBAN_GOALS.map((goal, idx) => {
            const isActive = activeFilter === goal.filter;
            return (
              <Reveal key={goal.id} delayMs={idx * 45} className="h-full">
                <button
                  type="button"
                  onClick={() => onSelectGoal(goal.filter, goal.recommendedComboId)}
                  aria-pressed={isActive}
                  className={`kx-card-lift group relative flex h-full w-full items-center gap-3.5 rounded-[3px] border p-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-[#9E1F28] bg-[#FBF8F6]'
                      : 'border-[#DDD8CE] bg-[#F5F3EF] hover:border-[#171615]/35 hover:bg-white'
                  }`}
                >
                  <div
                    style={{ backgroundColor: goal.tint }}
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[2px] border border-[#E5E0D6] p-1.5"
                  >
                    <ProductVisual
                      src={goal.image}
                      alt={goal.title}
                      label={goal.title}
                      className="h-full w-full"
                      imageClassName="group-hover:scale-[1.06]"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="inline-flex items-center gap-1.5 font-display text-base font-bold leading-tight text-[#171615]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: goal.dot }}
                        aria-hidden="true"
                      />
                      <span>{goal.title}</span>
                    </p>
                    <p className="mt-1 text-[13px] leading-snug text-[#5B564F]">
                      {goal.subtitle}
                    </p>
                  </div>

                  <ArrowUpRight
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                      isActive ? 'text-[#9E1F28]' : 'text-[#6B655D] group-hover:text-[#9E1F28]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
