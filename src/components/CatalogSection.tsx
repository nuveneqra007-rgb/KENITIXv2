import { useEffect, useState } from 'react';
import { Check, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import type { CatalogFilter, Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CatalogSectionProps {
  products: Product[];
  activeFilter: CatalogFilter;
  onFilterChange: (filter: CatalogFilter) => void;
  onAddToCart: (product: Product, variant: ProductVariant, flavor: string) => void;
}

const FILTERS: CatalogFilter[] = [
  'Todos',
  'Creatina',
  'Proteína',
  'Pre-entreno',
  'Recuperación',
];

interface SelectionState {
  variantId: string;
  flavor: string;
}

export function CatalogSection({
  products,
  activeFilter,
  onFilterChange,
  onAddToCart,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selections, setSelections] = useState<Record<string, SelectionState>>(() => {
    const initial: Record<string, SelectionState> = {};
    for (const product of products) {
      initial[product.id] = {
        variantId: product.variants[0]!.id,
        flavor: product.flavors[0] ?? 'Sin Sabor',
      };
    }
    return initial;
  });

  const [addedKey, setAddedKey] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory = activeFilter === 'Todos' || product.category === activeFilter;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      product.name.toLowerCase().includes(normalizedQuery) ||
      product.category.toLowerCase().includes(normalizedQuery) ||
      product.puritySpec.toLowerCase().includes(normalizedQuery)
    );
  });

  const getSelection = (product: Product): { variant: ProductVariant; flavor: string } => {
    const current = selections[product.id];
    const variant =
      product.variants.find((v) => v.id === current?.variantId) ?? product.variants[0]!;
    const flavor = current?.flavor ?? product.flavors[0] ?? 'Sin Sabor';
    return { variant, flavor };
  };

  const updateVariant = (productId: string, variantId: string) => {
    setSelections((prev) => ({
      ...prev,
      [productId]: { variantId, flavor: prev[productId]?.flavor ?? 'Sin Sabor' },
    }));
  };

  const updateFlavor = (productId: string, flavor: string) => {
    setSelections((prev) => ({
      ...prev,
      [productId]: { variantId: prev[productId]?.variantId ?? '', flavor },
    }));
  };

  const handleAdd = (product: Product, variant: ProductVariant, flavor: string) => {
    onAddToCart(product, variant, flavor);
    const key = `${product.id}-${variant.id}`;
    setAddedKey(key);
    window.setTimeout(() => {
      setAddedKey((prev) => (prev === key ? null : prev));
    }, 1300);
  };

  return (
    <section id="catalogo" className="bg-[#F4F3EF] py-16 sm:py-22">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Header + Live Search & Category Pills */}
        <div className="flex flex-col gap-6 border-b border-[#DDD9D0] pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#EA580C]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#5E5B56] uppercase">
                Catálogo original · {products.length} productos
              </span>
            </div>
            <h2 className="kx-display mt-1.5 text-3xl text-[#141414] sm:text-4xl">
              Encuentra tu suplemento ideal.
            </h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Live Search Input (key Pro Premium utility) */}
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5E5B56]"
                aria-hidden="true"
              />
              <label htmlFor="catalog-search" className="sr-only">
                Buscar marca o producto
              </label>
              <input
                id="catalog-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar marca o producto..."
                className="h-10 w-full rounded-full border border-[#DDD9D0] bg-white pr-4 pl-10 text-base text-[#141414] placeholder:text-[#8C877E] focus:border-[#EA580C] focus:outline-none sm:text-sm"
              />
            </div>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label="Filtrar por categoría"
              className="kx-scroller inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[#DDD9D0] bg-[#E9E6DF] p-1"
            >
              {FILTERS.map((filter) => {
                const active = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onFilterChange(filter)}
                    className={`h-8 shrink-0 rounded-full px-3.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
                      active
                        ? 'bg-[#141414] text-white'
                        : 'text-[#5E5B56] hover:text-[#141414]'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#DDD9D0] bg-white px-6 py-12 text-center">
            <p className="text-base font-bold text-[#141414]">
              No encontramos productos para “{searchQuery}”.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onFilterChange('Todos');
              }}
              className="mt-4 inline-flex h-10 items-center rounded-full bg-[#141414] px-5 text-xs font-semibold text-white hover:bg-[#EA580C]"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const { variant, flavor } = getSelection(product);
              const isAdded = addedKey === `${product.id}-${variant.id}`;

              return (
                <article
                  key={product.id}
                  className="kx-lift group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DDD9D0] bg-white"
                >
                  {/* Warm Stone Product Stage */}
                  <div className="relative aspect-[5/4] w-full overflow-hidden border-b border-[#ECE8DF] bg-[#E9E6DF]/65">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      aria-label={`Ver detalles de ${product.name}`}
                      className="block h-full w-full cursor-pointer focus:outline-none"
                    >
                      <ProductVisual
                        src={variant.image ?? product.image}
                        alt={product.name}
                        label={product.name}
                        className="h-full w-full bg-transparent p-5"
                        imageClassName="group-hover:scale-[1.06]"
                      />
                    </button>

                    {product.isFlagship && (
                      <span className="pointer-events-none absolute top-3 left-3.5 rounded-full bg-[#EA580C] px-2.5 py-1 font-mono text-[10px] font-bold tracking-[0.06em] text-white uppercase">
                        Top ventas
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      aria-label={`Ficha rápida de ${product.name}`}
                      className="absolute right-3.5 bottom-3 inline-flex h-8 items-center gap-1.5 rounded-full border border-[#DDD9D0] bg-white/95 px-3 text-[11px] font-semibold text-[#141414] transition-colors hover:border-[#141414]"
                    >
                      <SlidersHorizontal className="h-3 w-3 text-[#EA580C]" aria-hidden="true" />
                      <span>Ficha</span>
                    </button>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase">
                      <span className="text-[#EA580C]">{product.category}</span>
                      <span className="tabular-nums text-[#78746C]">
                        {variant.servings} serv
                      </span>
                    </div>

                    <h3
                      className="mt-1 truncate text-[16.5px] font-bold tracking-[-0.015em] text-[#141414]"
                      title={product.name}
                    >
                      {product.name}
                    </h3>

                    <p className="mt-0.5 truncate text-xs text-[#5E5B56]">{product.puritySpec}</p>

                    {/* Size Selector */}
                    <div
                      role="group"
                      aria-label={`Tamaño de ${product.name}`}
                      className="mt-4 flex items-center gap-1 rounded-lg bg-[#F4F3EF] p-1"
                    >
                      {product.variants.map((option) => {
                        const selected = option.id === variant.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => updateVariant(product.id, option.id)}
                            className={`h-7 flex-1 rounded-md font-mono text-xs font-semibold tabular-nums transition-colors ${
                              selected
                                ? 'bg-[#141414] text-white'
                                : 'text-[#5E5B56] hover:text-[#141414]'
                            }`}
                          >
                            {option.sizeLabel}
                          </button>
                        );
                      })}
                    </div>

                    {/* Flavor Selector */}
                    {product.flavors.length > 1 ? (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {product.flavors.map((optionFlavor) => {
                          const selected = optionFlavor === flavor;
                          return (
                            <button
                              key={optionFlavor}
                              type="button"
                              onClick={() => updateFlavor(product.id, optionFlavor)}
                              className={`h-7 rounded-full border px-2.5 text-[11px] font-medium whitespace-nowrap transition-colors ${
                                selected
                                  ? 'border-[#141414] bg-[#141414] text-white'
                                  : 'border-[#DDD9D0] text-[#5E5B56] hover:border-[#141414]/40'
                              }`}
                            >
                              {optionFlavor}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-2.5 h-7 truncate leading-7 font-mono text-[11px] text-[#78746C]">
                        {product.flavors[0]} · {product.servingSize}
                      </p>
                    )}

                    {/* Price & Add Button */}
                    <div className="mt-auto pt-4">
                      <div className="flex items-center justify-between gap-3 border-t border-[#ECE8DF] pt-3.5">
                        <div>
                          <p className="font-mono text-xl font-bold tracking-[-0.02em] tabular-nums text-[#141414]">
                            {formatDop(variant.priceDop)}
                          </p>
                          <p className="text-[11px] text-[#5E5B56]">Original sellado</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleAdd(product, variant, flavor)}
                          className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.96] ${
                            isAdded
                              ? 'bg-[#EA580C] text-white'
                              : 'bg-[#141414] text-white hover:bg-[#EA580C]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Añadido</span>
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
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick-View Modal */}
      {quickViewProduct && (
        <div
          className="kx-fade-in fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Ficha de ${quickViewProduct.name}`}
          onClick={() => setQuickViewProduct(null)}
        >
          <div
            className="kx-scale-in max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#DDD9D0] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const { variant: modalVariant, flavor: modalFlavor } = getSelection(quickViewProduct);
              return (
                <>
                  <div className="flex items-start justify-between gap-4 border-b border-[#ECE8DF] px-6 py-4">
                    <div>
                      <span className="font-mono text-[11px] font-bold tracking-[0.08em] text-[#EA580C] uppercase">
                        {quickViewProduct.category} · {quickViewProduct.sku}
                      </span>
                      <h3 className="mt-0.5 text-xl font-bold text-[#141414]">
                        {quickViewProduct.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(null)}
                      aria-label="Cerrar ficha"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD9D0] text-[#141414] hover:bg-[#F4F3EF]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12">
                    <div className="sm:col-span-5">
                      <div className="aspect-square w-full rounded-xl bg-[#E9E6DF]/70 p-4">
                        <ProductVisual
                          src={modalVariant.image ?? quickViewProduct.image}
                          alt={quickViewProduct.name}
                          label={quickViewProduct.name}
                          className="h-full w-full bg-transparent"
                        />
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-[#5E5B56]">
                        {quickViewProduct.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-4 sm:col-span-7">
                      <div>
                        <h4 className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-[#5E5B56] uppercase">
                          Información nutricional ({quickViewProduct.servingSize})
                        </h4>
                        <dl className="mt-2 divide-y divide-[#ECE8DF] rounded-xl border border-[#ECE8DF] bg-[#F4F3EF]/60 px-3.5 text-xs">
                          {quickViewProduct.macros.map((macro) => (
                            <div key={macro.label} className="flex justify-between py-2.5">
                              <dt className="text-[#5E5B56]">{macro.label}</dt>
                              <dd className="font-mono font-semibold text-[#141414]">
                                {macro.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div>
                        <h4 className="font-mono text-[10.5px] font-bold tracking-[0.08em] text-[#5E5B56] uppercase">
                          Modo de uso
                        </h4>
                        <p className="mt-1 text-xs leading-relaxed text-[#141414]">
                          {quickViewProduct.usageProtocol}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#ECE8DF] pt-4">
                        <div>
                          <p className="font-mono text-xl font-bold tabular-nums text-[#141414]">
                            {formatDop(modalVariant.priceDop)}
                          </p>
                          <p className="font-mono text-[11px] text-[#5E5B56]">
                            {modalVariant.sizeLabel} · {modalFlavor}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            handleAdd(quickViewProduct, modalVariant, modalFlavor);
                            setQuickViewProduct(null);
                          }}
                          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#EA580C] px-6 text-xs font-bold text-white transition-colors hover:bg-[#C2410C] active:scale-[0.97]"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Agregar a bolsa</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}
