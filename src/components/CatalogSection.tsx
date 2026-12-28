import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Check, Plus, Search, ShieldCheck, X } from 'lucide-react';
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

const BRAND_PREFIXES: { prefix: string; displayBrand: string }[] = [
  { prefix: 'Optimum Nutrition ', displayBrand: 'Optimum Nutrition' },
  { prefix: 'Nordic Naturals ', displayBrand: 'Nordic Naturals' },
  { prefix: 'MuscleTech ', displayBrand: 'MuscleTech' },
  { prefix: 'Dymatize ', displayBrand: 'Dymatize' },
  { prefix: 'Isopure ', displayBrand: 'Isopure' },
  { prefix: 'Cellucor ', displayBrand: 'Cellucor' },
  { prefix: 'Ghost ', displayBrand: 'Ghost' },
  { prefix: 'NOW ', displayBrand: 'NOW Foods' },
  { prefix: 'ON ', displayBrand: 'Optimum Nutrition' },
];

function splitBrandAndModel(name: string): { brand: string; model: string } {
  for (const entry of BRAND_PREFIXES) {
    if (name.startsWith(entry.prefix)) {
      return {
        brand: entry.displayBrand,
        model: name.slice(entry.prefix.length).trim(),
      };
    }
  }
  const spaceIndex = name.indexOf(' ');
  if (spaceIndex > 0) {
    return {
      brand: name.slice(0, spaceIndex),
      model: name.slice(spaceIndex + 1).trim(),
    };
  }
  return { brand: 'KINETIX', model: name };
}

interface ScaleMetrics {
  tubScale: number;
  shadowScaleX: number;
  shadowOpacity: number;
}

const WHITE_BG_JPG_SRCS = new Set([
  '/images/real/dymatize-creatine.jpg',
  '/images/real/nordic-omega3.jpg',
]);

function getVariantScale(variants: ProductVariant[], activeVariantId: string): ScaleMetrics {
  if (variants.length <= 1) {
    return { tubScale: 1, shadowScaleX: 1, shadowOpacity: 0.72 };
  }
  const idx = Math.max(
    0,
    variants.findIndex((v) => v.id === activeVariantId)
  );
  if (variants.length === 2) {
    return idx === 0
      ? { tubScale: 0.92, shadowScaleX: 0.88, shadowOpacity: 0.64 }
      : { tubScale: 1.06, shadowScaleX: 1.12, shadowOpacity: 0.82 };
  }
  if (idx === 0) {
    return { tubScale: 0.92, shadowScaleX: 0.88, shadowOpacity: 0.64 };
  }
  if (idx === variants.length - 1) {
    return { tubScale: 1.07, shadowScaleX: 1.15, shadowOpacity: 0.86 };
  }
  return { tubScale: 1, shadowScaleX: 1, shadowOpacity: 0.74 };
}

function formatPricePerServing(variant: ProductVariant): string {
  const perServ = Math.round(variant.priceDop / Math.max(1, variant.servings));
  return `RD$${perServ.toLocaleString('en-US')} / serv`;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function CatalogSection({
  products,
  activeFilter,
  onFilterChange,
  onAddToCart,
}: CatalogSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.variants[0]!.id]))
  );
  const [selectedFlavors, setSelectedFlavors] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.flavors[0] ?? 'Sin Sabor']))
  );
  const [addedProductId, setAddedProductId] = useState<string | null>(null);
  const [detailProductId, setDetailProductId] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const addedTimerRef = useRef<number | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const detailProduct = useMemo(
    () => (detailProductId ? products.find((p) => p.id === detailProductId) ?? null : null),
    [products, detailProductId]
  );

  // Global "/" shortcut to focus search when no other input is active
  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        !detailProductId &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [detailProductId]);

  // Body scroll lock & Escape handler for Editorial Technical Sheet slide-over
  useEffect(() => {
    if (!detailProduct) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDetailProductId(null);
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      lastTriggerRef.current?.focus();
    };
  }, [detailProduct]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const categoryCounts = useMemo(() => {
    const counts: Record<CatalogFilter, number> = {
      Todos: products.length,
      Creatina: 0,
      Proteína: 0,
      'Pre-entreno': 0,
      Recuperación: 0,
    };
    for (const product of products) {
      counts[product.category] += 1;
    }
    return counts;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesFilter = activeFilter === 'Todos' || product.category === activeFilter;
      if (!matchesFilter) return false;
      if (!normalized) return true;
      const { brand, model } = splitBrandAndModel(product.name);
      return (
        product.name.toLowerCase().includes(normalized) ||
        brand.toLowerCase().includes(normalized) ||
        model.toLowerCase().includes(normalized) ||
        product.subtitle.toLowerCase().includes(normalized) ||
        product.category.toLowerCase().includes(normalized) ||
        product.puritySpec.toLowerCase().includes(normalized) ||
        product.flavors.some((f) => f.toLowerCase().includes(normalized))
      );
    });
  }, [products, activeFilter, searchQuery]);

  const getVariant = (product: Product): ProductVariant => {
    const id = selectedVariants[product.id];
    return product.variants.find((v) => v.id === id) ?? product.variants[0]!;
  };

  const getFlavor = (product: Product): string =>
    selectedFlavors[product.id] ?? product.flavors[0] ?? 'Sin Sabor';

  const handleSelectVariant = (productId: string, variantId: string) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [productId]: variantId,
    }));
  };

  const handleSelectFlavor = (productId: string, flavor: string) => {
    setSelectedFlavors((prev) => ({
      ...prev,
      [productId]: flavor,
    }));
  };

  const handleAdd = (product: Product, variant: ProductVariant, flavor: string) => {
    onAddToCart(product, variant, flavor);
    setAddedProductId(product.id);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setAddedProductId((current) => (current === product.id ? null : current));
    }, 1100);
  };

  const openDetailSheet = (productId: string, triggerEl: HTMLElement | null) => {
    lastTriggerRef.current = triggerEl;
    setDetailProductId(productId);
  };

  return (
    <section id="catalogo" className="bg-[#F5F3EF] py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Editorial Header + Direct Search with "/" Shortcut */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#68625A]">
              CATÁLOGO OFICIAL
            </p>
            <h2 className="mt-1.5 font-hero text-[2.25rem] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#171615] sm:text-[2.85rem]">
              Catálogo
            </h2>
          </div>

          <div className="relative w-full sm:w-80 lg:w-[340px]">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7A746B]"
              aria-hidden="true"
            />
            <label htmlFor="catalog-search" className="sr-only">
              Buscar suplemento, marca o sabor
            </label>
            <input
              ref={searchInputRef}
              id="catalog-search"
              type="text"
              inputMode="search"
              autoComplete="off"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  if (searchQuery) {
                    e.preventDefault();
                    setSearchQuery('');
                  } else {
                    searchInputRef.current?.blur();
                  }
                }
              }}
              placeholder="Buscar suplemento o marca..."
              className="h-11 w-full rounded-[3px] border border-[#D4CEC3] bg-[#FAF9F6] pr-10 pl-10 text-base text-[#171615] placeholder:text-[#7A746B] transition-colors duration-150 focus:border-[#171615] focus:bg-white focus:outline-none sm:text-sm"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[2px] text-[#68625A] transition-colors hover:text-[#171615]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              !isSearchFocused && (
                <kbd
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-3 hidden h-5 min-w-[20px] -translate-y-1/2 items-center justify-center rounded-[2px] border border-[#D4CEC3] bg-[#F5F3EF] px-1.5 font-hero text-[11px] font-semibold text-[#68625A] sm:inline-flex"
                >
                  /
                </kbd>
              )
            )}
          </div>
        </div>

        {/* Category Tabs with Oxblood Underline & Superscript Inventory Counts */}
        <div className="mt-8 border-b border-[#DDD8CE]">
          <div
            role="tablist"
            aria-label="Categorías del catálogo"
            className="kx-scroller flex max-w-full items-center gap-6 overflow-x-auto pr-4 sm:gap-9 sm:pr-0"
          >
            {FILTERS.map((filter) => {
              const active = activeFilter === filter;
              const count = categoryCounts[filter];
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
                  <span>{filter}</span>
                  <sup
                    className={`ml-1 font-hero text-[11px] font-semibold tabular-nums transition-colors duration-150 ${
                      active ? 'text-[#9E1F28]' : 'text-[#7A746B]'
                    }`}
                  >
                    {count}
                  </sup>
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-[#9E1F28] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Sober Editorial Combo Line */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[13px] text-[#5B564F]">
          <p className="text-pretty">
            Combina 2 productos (<span className="font-hero font-semibold text-[#171615]">−10%</span>) o 3 (
            <span className="font-hero font-semibold text-[#171615]">−15%</span> +{' '}
            <span className="whitespace-nowrap">envío gratis RD)</span>
          </p>
          <a
            href="#combos"
            className="kx-link-draw shrink-0 font-medium text-[#171615] transition-colors duration-150 hover:text-[#9E1F28]"
          >
            Ver combos →
          </a>
        </div>

        {/* Frameless Editorial Lookbook Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 border-y border-[#DDD8CE] py-16 text-center">
            <p className="font-display text-lg font-bold text-[#171615]">
              Sin resultados para “{searchQuery}”.
            </p>
            <p className="mt-1.5 text-sm text-[#5B564F]">
              Prueba buscando por categoría, ingrediente o limpia el filtro activo.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                onFilterChange('Todos');
              }}
              className="mt-5 inline-flex h-10 items-center rounded-[3px] bg-[#171615] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#9E1F28]"
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProducts.map((product) => {
              const variant = getVariant(product);
              const flavor = getFlavor(product);
              const isAdded = addedProductId === product.id;
              const { brand, model } = splitBrandAndModel(product.name);
              const scale = getVariantScale(product.variants, variant.id);

              const hasMultipleVariants = product.variants.length > 1;
              const hasMultipleFlavors = product.flavors.length > 1;
              const isSingleSizeMultiFlavor = !hasMultipleVariants && hasMultipleFlavors;

              const pedestalStyle = {
                '--kx-tub-scale': scale.tubScale,
                '--kx-shadow-scale': scale.shadowScaleX,
                '--kx-shadow-opacity': scale.shadowOpacity,
              } as CSSProperties;

              const imageSrc = variant.image ?? product.image;
              const needsMultiplyBlend = WHITE_BG_JPG_SRCS.has(imageSrc);

              return (
                <article
                  key={product.id}
                  data-product-id={product.id}
                  className="flex h-full flex-col"
                >
                  {/* Unified Warm-Stone Photographic Pedestal */}
                  <button
                    type="button"
                    onClick={(e) => openDetailSheet(product.id, e.currentTarget)}
                    aria-label={`Ver ficha técnica de ${product.name}`}
                    style={pedestalStyle}
                    className="kx-pedestal kx-pedestal-trigger relative flex h-[264px] w-full cursor-pointer items-end justify-center overflow-hidden rounded-[3px] border border-[#DFD9CE] px-6 pt-5 pb-6 text-left transition-colors duration-200 hover:border-[#CFC7B9]"
                  >
                    {/* Subtle Studio Horizon & Stone Plinth Seam */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[40px] bg-gradient-to-b from-[#DFD9CE]/45 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-[40px] h-px bg-[#171615]/[0.07]"
                    />

                    {/* Base-Synced Elliptical Contact Shadow */}
                    <span
                      aria-hidden="true"
                      className="kx-pedestal-shadow pointer-events-none absolute inset-x-0 bottom-[21px] mx-auto h-[13px] w-[144px] rounded-full blur-[3px]"
                    />

                    {/* Base-Anchored Product Container */}
                    <div
                      className={`kx-pedestal-tub relative z-10 flex h-full w-full items-end justify-center ${
                        needsMultiplyBlend ? 'mix-blend-multiply' : ''
                      }`}
                    >
                      <ProductVisual
                        src={imageSrc}
                        alt={product.name}
                        label={product.name}
                        sizeLabel={variant.sizeLabel}
                        className="h-full w-full"
                      />
                    </div>

                    {/* Clean Editorial "Ficha →" Trigger Reveal */}
                    <span
                      aria-hidden="true"
                      className="kx-pedestal-ficha pointer-events-none absolute right-3 bottom-3 z-20 inline-flex h-7 items-center rounded-[2px] border border-[#D4CEC3] bg-[#F5F3EF]/95 px-2.5 text-[11.5px] font-semibold tracking-[0.01em] text-[#171615] backdrop-blur-[2px]"
                    >
                      Ficha →
                    </span>
                  </button>

                  {/* Frameless Editorial Typography & Adaptive Controls directly on #F5F3EF */}
                  <div className="flex flex-1 flex-col pt-4">
                    {/* Single-Line Top Metadata */}
                    <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
                      <span className="font-hero font-medium tabular-nums text-[#68625A]">
                        {isSingleSizeMultiFlavor
                          ? `${variant.sizeLabel} · único`
                          : `${variant.servings} servicios`}
                      </span>
                      <span className="font-hero font-medium tabular-nums text-[#68625A]">
                        {formatPricePerServing(variant)}
                      </span>
                    </div>

                    {/* Separated Brand & Model */}
                    <p className="mt-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#68625A]">
                      {brand}
                    </p>
                    <h3 className="mt-0.5 font-display text-[18px] font-bold leading-[1.22] tracking-[-0.015em] text-[#171615]">
                      {model}
                    </h3>
                    <p className="mt-1 text-[13.5px] leading-snug text-[#5B564F]">
                      {product.puritySpec}
                    </p>

                    {/* Adaptive Controls (Zero Dead Tracks, Zero Redundant Filler) */}
                    {hasMultipleVariants && (
                      <div
                        role="group"
                        aria-label={`Presentación para ${product.name}`}
                        className="mt-4 flex items-center gap-1 rounded-[3px] bg-[#E8E4DC] p-1"
                      >
                        {product.variants.map((option) => {
                          const selected = option.id === variant.id;
                          return (
                            <button
                              key={option.id}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => handleSelectVariant(product.id, option.id)}
                              className={`h-8 flex-1 rounded-[2px] font-hero text-[12.5px] font-semibold tabular-nums whitespace-nowrap transition-colors duration-150 ${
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
                    )}

                    {hasMultipleFlavors && (
                      <div
                        role="group"
                        aria-label={`Sabor para ${product.name}`}
                        className={`${hasMultipleVariants ? 'mt-2' : 'mt-4'} flex flex-wrap items-center gap-1.5`}
                      >
                        {product.flavors.map((optionFlavor) => {
                          const selected = optionFlavor === flavor;
                          return (
                            <button
                              key={optionFlavor}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => handleSelectFlavor(product.id, optionFlavor)}
                              className={`${
                                hasMultipleVariants ? 'h-7 text-[11.5px]' : 'h-8 text-[12px]'
                              } rounded-[2px] border px-2.5 font-medium whitespace-nowrap transition-colors duration-150 ${
                                selected
                                  ? 'border-[#171615] bg-[#171615] text-white'
                                  : 'border-[#D4CEC3] bg-transparent text-[#524D46] hover:border-[#171615]/60 hover:text-[#171615]'
                              }`}
                            >
                              {optionFlavor}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Conversion Footer Separated by Hairline */}
                    <div className="mt-auto pt-5">
                      <div className="flex items-center justify-between gap-3 border-t border-[#DDD8CE] pt-4">
                        <p className="font-hero text-[22px] font-bold leading-none tracking-[-0.025em] tabular-nums text-[#171615]">
                          {formatDop(variant.priceDop)}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleAdd(product, variant, flavor)}
                          aria-label={
                            isAdded
                              ? `${product.name} agregado a la bolsa`
                              : `Agregar ${product.name}`
                          }
                          className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-[3px] px-4 text-[13.5px] font-semibold text-white whitespace-nowrap transition-[background-color,transform] duration-150 active:scale-[0.97] ${
                            isAdded
                              ? 'bg-[#9E1F28]'
                              : 'bg-[#171615] hover:bg-[#9E1F28]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Agregado</span>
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

      {/* Interactive Editorial Technical Sheet Slide-Over */}
      {detailProduct && (() => {
        const variant = getVariant(detailProduct);
        const flavor = getFlavor(detailProduct);
        const { brand, model } = splitBrandAndModel(detailProduct.name);
        const scale = getVariantScale(detailProduct.variants, variant.id);
        const isAdded = addedProductId === detailProduct.id;
        const hasMultipleVariants = detailProduct.variants.length > 1;
        const hasMultipleFlavors = detailProduct.flavors.length > 1;

        const sheetImageSrc = variant.image ?? detailProduct.image;
        const sheetNeedsMultiply = WHITE_BG_JPG_SRCS.has(sheetImageSrc);

        const sheetStageStyle = {
          '--kx-tub-scale': scale.tubScale,
          '--kx-shadow-scale': scale.shadowScaleX,
          '--kx-shadow-opacity': scale.shadowOpacity,
        } as CSSProperties;

        return (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="presentation"
          >
            {/* Backdrop */}
            <div
              onClick={() => setDetailProductId(null)}
              className="kx-sheet-backdrop absolute inset-0 bg-[#181617]/55 backdrop-blur-[1px]"
              aria-hidden="true"
            />

            {/* Right Slide-Over Panel */}
            <aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="editorial-sheet-title"
              className="kx-sheet-panel relative z-10 flex h-full w-full max-w-[480px] flex-col border-l border-[#DDD8CE] bg-[#F5F3EF] text-[#171615] shadow-2xl"
            >
              {/* Sticky Top Bar */}
              <div className="flex shrink-0 items-center justify-between border-b border-[#DDD8CE] px-6 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#68625A]">
                  {detailProduct.category} · {brand}
                </p>
                <button
                  type="button"
                  onClick={() => setDetailProductId(null)}
                  aria-label="Cerrar ficha técnica"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#D4CEC3] bg-[#F5F3EF] text-[#171615] transition-colors duration-150 hover:border-[#171615]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Scrollable Sheet Content */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {/* Live-Scaling Photographic Pedestal */}
                <div
                  style={sheetStageStyle}
                  className="kx-pedestal relative flex h-[240px] w-full items-end justify-center overflow-hidden rounded-[3px] border border-[#DFD9CE] px-6 pt-4 pb-5"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[38px] bg-gradient-to-b from-[#DFD9CE]/45 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-[38px] h-px bg-[#171615]/[0.07]"
                  />
                  <span
                    aria-hidden="true"
                    className="kx-pedestal-shadow pointer-events-none absolute inset-x-0 bottom-[19px] mx-auto h-[12px] w-[140px] rounded-full blur-[3px]"
                  />
                  <div
                    className={`kx-pedestal-tub relative z-10 flex h-full w-full items-end justify-center ${
                      sheetNeedsMultiply ? 'mix-blend-multiply' : ''
                    }`}
                  >
                    <ProductVisual
                      src={sheetImageSrc}
                      alt={detailProduct.name}
                      label={detailProduct.name}
                      sizeLabel={variant.sizeLabel}
                      className="h-full w-full"
                    />
                  </div>
                </div>

                {/* Live Metadata Strip */}
                <div className="mt-4 flex items-baseline justify-between gap-3 text-[12.5px] text-[#68625A]">
                  <span className="font-hero font-medium tabular-nums">
                    {!hasMultipleVariants && hasMultipleFlavors
                      ? `${variant.sizeLabel} · único`
                      : `${variant.sizeLabel} · ${variant.servings} servicios`}
                  </span>
                  <span className="font-hero font-semibold tabular-nums text-[#171615]">
                    {formatPricePerServing(variant)}
                  </span>
                </div>

                {/* Editorial Heading & Summary */}
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#68625A]">
                  {brand}
                </p>
                <h3
                  id="editorial-sheet-title"
                  className="mt-0.5 font-display text-[24px] font-bold leading-[1.15] tracking-[-0.02em] text-[#171615]"
                >
                  {model}
                </h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#4E4943]">
                  {detailProduct.shortDescription}
                </p>

                {/* Live Interactive Variant & Flavor Selectors Synced with Card */}
                {(hasMultipleVariants || hasMultipleFlavors) && (
                  <div className="mt-5 space-y-4 border-t border-[#DDD8CE] pt-5">
                    {hasMultipleVariants && (
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#68625A]">
                          Presentación
                        </p>
                        <div
                          role="group"
                          aria-label={`Presentación en ficha para ${detailProduct.name}`}
                          className="flex items-center gap-1 rounded-[3px] bg-[#E8E4DC] p-1"
                        >
                          {detailProduct.variants.map((option) => {
                            const selected = option.id === variant.id;
                            return (
                              <button
                                key={option.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => handleSelectVariant(detailProduct.id, option.id)}
                                className={`h-9 flex-1 rounded-[2px] font-hero text-[13px] font-semibold tabular-nums whitespace-nowrap transition-colors duration-150 ${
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
                      </div>
                    )}

                    {hasMultipleFlavors && (
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#68625A]">
                          Sabor
                        </p>
                        <div
                          role="group"
                          aria-label={`Sabor en ficha para ${detailProduct.name}`}
                          className="flex flex-wrap items-center gap-1.5"
                        >
                          {detailProduct.flavors.map((optionFlavor) => {
                            const selected = optionFlavor === flavor;
                            return (
                              <button
                                key={optionFlavor}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => handleSelectFlavor(detailProduct.id, optionFlavor)}
                                className={`h-8 rounded-[2px] border px-3 text-[12.5px] font-medium whitespace-nowrap transition-colors duration-150 ${
                                  selected
                                    ? 'border-[#171615] bg-[#171615] text-white'
                                    : 'border-[#D4CEC3] bg-transparent text-[#524D46] hover:border-[#171615]/60 hover:text-[#171615]'
                                }`}
                              >
                                {optionFlavor}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 4 Clean Macro Cells (Zero font-mono, Zero Colored Dots) */}
                <div className="mt-6 border-t border-[#DDD8CE] pt-5">
                  <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.09em] text-[#68625A]">
                    Composición por servicio
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {detailProduct.macros.map((macro) => (
                      <div
                        key={macro.label}
                        className="rounded-[3px] border border-[#DFD9CE] bg-[#FAF9F6] px-3.5 py-2.5"
                      >
                        <p className="text-[11.5px] text-[#68625A]">{macro.label}</p>
                        <p className="mt-1 font-hero text-[14px] font-bold leading-snug tabular-nums text-[#171615]">
                          {macro.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Usage Protocol */}
                <div className="mt-6 border-t border-[#DDD8CE] pt-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[#68625A]">
                    Modo de uso
                  </p>
                  <p className="mt-1.5 font-hero text-[13px] font-semibold tabular-nums text-[#171615]">
                    Dosis: {detailProduct.servingSize}
                  </p>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#4E4943]">
                    {detailProduct.usageProtocol}
                  </p>
                </div>

                {/* Thermal Factory Seal Guarantee */}
                <div className="mt-6 border-t border-[#DDD8CE] pt-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#171615]"
                      aria-hidden="true"
                    />
                    <div className="text-[12.5px] leading-relaxed text-[#5B564F]">
                      <p className="font-semibold text-[#171615]">
                        Garantía de sello térmico original
                      </p>
                      <p className="mt-0.5">
                        Importación directa con sello de fábrica intacto, lote verificable y fecha
                        de vencimiento vigente. Envío rápido 24–48 h en toda RD.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sticky Conversion Footer */}
              <div
                className="shrink-0 border-t border-[#DDD8CE] bg-[#F5F3EF] px-6 pt-4"
                style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-hero text-[24px] font-bold leading-none tracking-[-0.025em] tabular-nums text-[#171615]">
                      {formatDop(variant.priceDop)}
                    </p>
                    <p className="mt-1 truncate font-hero text-[12px] font-medium tabular-nums text-[#68625A]">
                      {variant.sizeLabel} · {formatPricePerServing(variant)}
                      {hasMultipleFlavors ? ` · ${flavor}` : ''}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleAdd(detailProduct, variant, flavor)}
                    className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-[13.5px] font-semibold text-white whitespace-nowrap transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Agregado</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Agregar a la bolsa</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </aside>
          </div>
        );
      })()}
    </section>
  );
}
