import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import type { CatalogFilter, Product, ProductVariant, SortOption } from '../types/store';
import { formatDop } from '../utils/format';
import { getProductColor } from '../utils/productColors';
import { ProductVisual } from './ProductVisual';
import { Reveal } from './Reveal';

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

const SORT_LABELS: Record<SortOption, string> = {
  featured: 'Destacados',
  price_asc: 'Menor precio',
  price_desc: 'Mayor precio',
};

const FILTER_COMBO_HINTS: Partial<Record<CatalogFilter, string>> = {
  Creatina: 'Ahorra 15% combinando tu creatina en el Combo Masa & Fuerza.',
  Proteína: 'Lleva tu proteína con pre-entreno y ahorra 10% en Combos.',
  'Pre-entreno': 'Combina tu pre-entreno con ISO100 y ahorra 10% directo.',
  Recuperación: 'Ahorra 15% con el Combo Descanso & Sueño (envío gratis incluido).',
};

export function CatalogSection({
  products,
  activeFilter,
  onFilterChange,
  onAddToCart,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.variants[0]!.id]))
  );
  const [selectedFlavors, setSelectedFlavors] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.flavors[0] ?? 'Sin Sabor']))
  );
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);

  useEffect(() => {
    if (!detailProduct) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailProduct(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [detailProduct]);

  const filteredProducts = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      const matchesFilter = activeFilter === 'Todos' || product.category === activeFilter;
      if (!matchesFilter) return false;
      if (!normalized) return true;
      return (
        product.name.toLowerCase().includes(normalized) ||
        product.subtitle.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized) ||
        product.puritySpec.toLowerCase().includes(normalized)
      );
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) => (a.variants[0]?.priceDop ?? 0) - (b.variants[0]?.priceDop ?? 0)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) => (b.variants[0]?.priceDop ?? 0) - (a.variants[0]?.priceDop ?? 0)
      );
    }
    return list;
  }, [products, activeFilter, searchQuery, sortBy]);

  const getVariant = (product: Product): ProductVariant => {
    const id = selectedVariants[product.id];
    return product.variants.find((v) => v.id === id) ?? product.variants[0]!;
  };

  const getFlavor = (product: Product): string =>
    selectedFlavors[product.id] ?? product.flavors[0] ?? 'Sin Sabor';

  const handleAdd = (product: Product, variant: ProductVariant, flavor: string) => {
    onAddToCart(product, variant, flavor);
    setAddedProductId(product.id);
    window.setTimeout(() => {
      setAddedProductId((current) => (current === product.id ? null : current));
    }, 950);
  };

  const comboHint = FILTER_COMBO_HINTS[activeFilter];

  return (
    <section
      id="catalogo"
      className="border-b border-[#DDD8CE] bg-[#F5F3EF] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Clean Header Row (No decorative kickers) */}
        <Reveal variant="mask">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#171615] sm:text-[2.6rem]">
                Catálogo multi-marca
              </h2>
              <p className="mt-2 text-base text-[#5B564F]">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'producto disponible' : 'productos originales'} con
                stock en República Dominicana.
              </p>
            </div>

            {/* Search + Sort Control Bar */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6B655D]"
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
                  className="h-11 w-full rounded-[3px] border border-[#CCC6BA] bg-white pr-3.5 pl-10 text-base text-[#171615] placeholder:text-[#787269] focus:border-[#9E1F28] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="relative flex items-center">
                <label htmlFor="catalog-sort" className="sr-only">
                  Ordenar productos
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-11 w-full appearance-none rounded-[3px] border border-[#CCC6BA] bg-white pr-9 pl-3.5 text-base font-medium text-[#171615] focus:border-[#9E1F28] focus:outline-none sm:w-auto sm:text-sm"
                >
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                    <option key={key} value={key}>
                      Orden: {SORT_LABELS[key]}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-3 text-xs text-[#5B564F]"
                >
                  ▾
                </span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Category Filter Tabs with Oxblood Underline */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD8CE]">
          <div
            role="tablist"
            aria-label="Filtrar por categoría"
            className="kx-scroller flex max-w-full items-center gap-6 overflow-x-auto"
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
                  className={`relative shrink-0 pb-3.5 text-[15px] font-semibold whitespace-nowrap transition-colors duration-150 ${
                    active ? 'text-[#171615]' : 'text-[#68625A] hover:text-[#171615]'
                  }`}
                >
                  {filter}
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 bottom-0 left-0 h-[2px] bg-[#9E1F28] transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {comboHint && (
            <a
              href="#combos"
              className="group mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#9E1F28] hover:text-[#7E171F]"
            >
              <span>{comboHint}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-[3px] border border-[#DDD8CE] bg-white px-6 py-14 text-center">
            <p className="font-display text-lg font-bold text-[#171615]">
              No encontramos productos para “{searchQuery}”.
            </p>
            <p className="mt-1.5 text-sm text-[#5B564F]">
              Prueba buscando otra marca (Optimum Nutrition, Dymatize, Ghost, C4, NOW) o restablece
              el filtro.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onFilterChange('Todos');
              }}
              className="mt-5 inline-flex h-10 items-center rounded-[3px] bg-[#171615] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#9E1F28]"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product, index) => {
              const variant = getVariant(product);
              const flavor = getFlavor(product);
              const isAdded = addedProductId === product.id;
              const palette = getProductColor(product.id);

              return (
                <Reveal key={product.id} delayMs={(index % 3) * 50} className="h-full">
                  <article className="kx-card-lift group flex h-full flex-col overflow-hidden rounded-[3px] border border-[#DDD8CE] bg-white hover:border-[#C2BBB0]">
                    {/* Subtle Packaging-Harmonized Concrete Stone Stage */}
                    <div
                      style={{ backgroundColor: palette.tint }}
                      className="relative flex h-[232px] items-center justify-center border-b border-[#E8E3D9] p-6 transition-colors duration-300"
                    >
                      {product.isFlagship && (
                        <span className="absolute top-3 left-3 rounded-[2px] bg-[#181617] px-2.5 py-1 text-xs font-semibold text-white">
                          Top ventas
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => setDetailProduct(product)}
                        aria-label={`Ver ficha técnica de ${product.name}`}
                        className="absolute right-3 bottom-3 inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-[#D4CEC3] bg-white px-2.5 text-xs font-semibold text-[#171615] transition-colors hover:border-[#171615]"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ficha</span>
                      </button>

                      <ProductVisual
                        src={variant.image ?? product.image}
                        alt={product.name}
                        label={product.name}
                        sizeLabel={variant.sizeLabel}
                        className="h-full w-full"
                        imageClassName="group-hover:scale-[1.03]"
                      />
                    </div>

                    {/* Product Body */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-[13px] font-medium">
                        <span
                          className="inline-flex items-center gap-1.5"
                          style={{ color: palette.text }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: palette.dot }}
                            aria-hidden="true"
                          />
                          {product.category}
                        </span>
                        <span className="font-mono text-xs tabular-nums text-[#5B564F]">
                          {variant.servings} serv
                        </span>
                      </div>

                      <h3 className="mt-1.5 font-display text-lg font-bold leading-snug tracking-[-0.015em] text-[#171615]">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#5B564F]">{product.puritySpec}</p>

                      {/* Size Variant Selector */}
                      <div
                        role="group"
                        aria-label={`Tamaño para ${product.name}`}
                        className="mt-4 flex items-center gap-1 rounded-[3px] bg-[#F1EEE7] p-1"
                      >
                        {product.variants.map((option) => {
                          const selected = option.id === variant.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [product.id]: option.id,
                                }))
                              }
                              className={`h-8 flex-1 rounded-[2px] font-mono text-xs font-semibold tabular-nums transition-colors ${
                                selected
                                  ? 'bg-[#171615] text-white'
                                  : 'text-[#524D46] hover:text-[#171615]'
                              }`}
                            >
                              {option.sizeLabel}
                            </button>
                          );
                        })}
                      </div>

                      {/* Wrapping Flavor Selector (Zero clipping) */}
                      {product.flavors.length > 1 ? (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                          {product.flavors.map((optionFlavor) => {
                            const selected = optionFlavor === flavor;
                            return (
                              <button
                                key={optionFlavor}
                                type="button"
                                onClick={() =>
                                  setSelectedFlavors((prev) => ({
                                    ...prev,
                                    [product.id]: optionFlavor,
                                  }))
                                }
                                className={`h-7 rounded-[2px] border px-2.5 text-xs font-medium transition-colors ${
                                  selected
                                    ? 'border-[#171615] bg-[#171615] text-white'
                                    : 'border-[#DDD8CE] text-[#524D46] hover:border-[#171615]/50'
                                }`}
                              >
                                {optionFlavor}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="mt-2.5 text-xs text-[#6B655D]">
                          {product.flavors[0]} · {product.servingSize}
                        </p>
                      )}

                      {/* Price & Add CTA */}
                      <div className="mt-auto pt-4">
                        <div className="flex items-center justify-between gap-3 border-t border-[#ECE7DE] pt-3.5">
                          <div>
                            <p className="font-mono text-xl font-semibold tracking-[-0.02em] tabular-nums text-[#171615]">
                              {formatDop(variant.priceDop)}
                            </p>
                            <p className="text-xs text-[#5B564F]">Original sellado</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleAdd(product, variant, flavor)}
                            className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[3px] px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                              isAdded
                                ? 'bg-[#9E1F28]'
                                : 'bg-[#171615] hover:bg-[#9E1F28]'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-4 w-4" aria-hidden="true" />
                                <span>Agregado</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                <span>Agregar</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick-View Product Spec Modal */}
      {detailProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quickview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181617]/65 p-4"
          onClick={() => setDetailProduct(null)}
        >
          <div
            className="kx-modal-enter relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-[4px] border border-[#DDD8CE] bg-[#F5F3EF] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setDetailProduct(null)}
              aria-label="Cerrar ficha técnica"
              className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#D5CFC4] bg-white text-[#171615] transition-colors hover:border-[#171615]"
            >
              <X className="h-4 w-4" />
            </button>

            {(() => {
              const variant = getVariant(detailProduct);
              const flavor = getFlavor(detailProduct);
              const modalPalette = getProductColor(detailProduct.id);
              return (
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div
                    style={{ backgroundColor: modalPalette.tint }}
                    className="flex items-center justify-center border-b border-[#DDD8CE] p-8 md:col-span-5 md:border-r md:border-b-0"
                  >
                    <ProductVisual
                      src={variant.image ?? detailProduct.image}
                      alt={detailProduct.name}
                      label={detailProduct.name}
                      sizeLabel={variant.sizeLabel}
                      className="h-56 w-56"
                    />
                  </div>

                  <div className="p-6 md:col-span-7">
                    <p
                      style={{ color: modalPalette.text }}
                      className="inline-flex items-center gap-2 text-sm font-semibold"
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: modalPalette.dot }}
                        aria-hidden="true"
                      />
                      {detailProduct.category} · {detailProduct.batchCode}
                    </p>
                    <h3
                      id="quickview-title"
                      className="mt-1.5 font-display text-2xl font-bold leading-tight text-[#171615]"
                    >
                      {detailProduct.name}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4D4842]">
                      {detailProduct.shortDescription}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      {detailProduct.macros.map((macro) => (
                        <div
                          key={macro.label}
                          className="rounded-[3px] border border-[#DDD8CE] bg-white px-3 py-2"
                        >
                          <p className="text-xs text-[#6B655D]">{macro.label}</p>
                          <p className="mt-0.5 font-mono text-xs font-semibold text-[#171615]">
                            {macro.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 rounded-[3px] border border-[#DDD8CE] bg-white p-3.5">
                      <p className="text-xs font-semibold text-[#171615]">Modo de uso</p>
                      <p className="mt-1 text-sm leading-relaxed text-[#4D4842]">
                        {detailProduct.usageProtocol}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-4 border-t border-[#DDD8CE] pt-4">
                      <div>
                        <p className="font-mono text-2xl font-semibold tabular-nums text-[#171615]">
                          {formatDop(variant.priceDop)}
                        </p>
                        <p className="font-mono text-xs text-[#5B564F]">
                          {variant.sizeLabel} · {flavor}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          handleAdd(detailProduct, variant, flavor);
                          setDetailProduct(null);
                        }}
                        className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Agregar a la bolsa</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </section>
  );
}
