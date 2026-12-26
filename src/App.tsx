import { useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CategoryStrip } from './components/CategoryStrip';
import { CombosSection } from './components/CombosSection';
import { FaqAndShipping } from './components/FaqAndShipping';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { FAQ_ITEMS, PRODUCTS } from './data/products';
import type { CartItem, CatalogFilter, Product, ProductVariant } from './types/store';

const CART_STORAGE_KEY = 'kinetix_pro_cart_v1';

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is CartItem =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CartItem).key === 'string' &&
        typeof (item as CartItem).quantity === 'number' &&
        (item as CartItem).quantity > 0
    );
  } catch {
    return [];
  }
}

export default function App() {
  const [cartItems, setCartItems] = useState<CartItem[]>(loadInitialCart);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('Todos');

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const flagshipCreatine = useMemo(
    () => PRODUCTS.find((product) => product.isFlagship) ?? PRODUCTS[0]!,
    []
  );

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const upsertCartItems = (
    entries: {
      product: Product;
      variant: ProductVariant;
      flavor: string;
      fromStack?: boolean;
    }[],
    openDrawerAfter = false
  ) => {
    setCartItems((prev) => {
      const next = [...prev];
      for (const entry of entries) {
        const key = `${entry.product.id}__${entry.variant.id}__${entry.flavor}`;
        const existingIdx = next.findIndex((item) => item.key === key);
        if (existingIdx >= 0) {
          const current = next[existingIdx]!;
          next[existingIdx] = {
            ...current,
            quantity: current.quantity + 1,
            fromStack: current.fromStack || entry.fromStack,
          };
        } else {
          next.push({
            key,
            productId: entry.product.id,
            variantId: entry.variant.id,
            name: entry.product.name,
            category: entry.product.category,
            sizeLabel: entry.variant.sizeLabel,
            flavor: entry.flavor,
            unitPriceDop: entry.variant.priceDop,
            quantity: 1,
            image: entry.variant.image ?? entry.product.image,
            fromStack: entry.fromStack,
          });
        }
      }
      return next;
    });

    if (openDrawerAfter) {
      setIsCartOpen(true);
    }
  };

  const handleAddSingle = (product: Product, variant: ProductVariant, flavor: string) => {
    upsertCartItems([{ product, variant, flavor }], false);
  };

  const handleAddCombo = (
    items: { product: Product; variant: ProductVariant; flavor: string }[]
  ) => {
    upsertCartItems(
      items.map((item) => ({ ...item, fromStack: true })),
      true
    );
  };

  const handleSelectCategory = (filter: CatalogFilter) => {
    setCatalogFilter(filter);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  };

  return (
    <div className="min-h-screen bg-[#F4F3EF] text-[#141414]">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#EA580C] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
      >
        Saltar al contenido
      </a>

      <Navbar cartCount={totalCartCount} onOpenCart={() => setIsCartOpen(true)} />

      <main id="contenido-principal">
        <Hero flagshipProduct={flagshipCreatine} onAddToCart={handleAddSingle} />

        <CategoryStrip onSelectCategory={handleSelectCategory} />

        <CatalogSection
          products={PRODUCTS}
          activeFilter={catalogFilter}
          onFilterChange={setCatalogFilter}
          onAddToCart={handleAddSingle}
        />

        <CombosSection products={PRODUCTS} onAddCombo={handleAddCombo} />

        <FaqAndShipping faqItems={FAQ_ITEMS} />
      </main>

      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
      />
    </div>
  );
}
