import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useGlobalScrollVar } from '../hooks/useScrollMotion';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: 'Destacados', href: '#top' },
  { label: 'Catálogo', href: '#catalogo' },
  { label: 'Combos', href: '#combos' },
  { label: 'Preguntas', href: '#preguntas' },
];

export function BrandMark({
  size = 28,
  darkBg = true,
}: {
  size?: number;
  darkBg?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        width="56"
        height="56"
        rx="6"
        fill={darkBg ? '#181617' : '#F5F3EF'}
      />
      <path d="M16 12h7.5v32H16V12Z" fill={darkBg ? '#F5F3EF' : '#181617'} />
      <path d="M35 12h9L29.5 28 25 23.2 35 12Z" fill="#C43742" />
      <path
        d="M27.5 29.5l5.3-5L44 44h-8.8l-7.7-14.5Z"
        fill={darkBg ? '#F5F3EF' : '#181617'}
      />
    </svg>
  );
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const headerRef = useRef<HTMLElement | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [badgeAnimating, setBadgeAnimating] = useState(false);
  const prevCount = useRef(cartCount);

  useGlobalScrollVar(headerRef);

  useEffect(() => {
    if (cartCount > prevCount.current) {
      setBadgeAnimating(true);
      const timer = window.setTimeout(() => setBadgeAnimating(false), 300);
      prevCount.current = cartCount;
      return () => window.clearTimeout(timer);
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 border-b border-[#DDD8CE] bg-[#F5F3EF]"
    >
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="flex items-center gap-2.5 text-[#171615] focus-visible:rounded-[3px]"
        >
          <BrandMark size={30} darkBg />
          <span className="font-display text-lg font-extrabold tracking-[0.06em]">
            KINETIX
          </span>
        </a>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="kx-link-draw text-[15px] font-medium text-[#4A453F] transition-colors duration-150 hover:text-[#171615]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir bolsa de compra (${cartCount} artículos)`}
            className="inline-flex h-11 items-center gap-2.5 rounded-[3px] bg-[#171615] px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9E1F28] active:scale-[0.97]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Bolsa</span>
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] px-1.5 font-mono text-xs font-semibold tabular-nums ${
                cartCount > 0
                  ? 'bg-[#9E1F28] text-white'
                  : 'bg-white/15 text-[#E5E1D8]'
              } ${badgeAnimating ? 'kx-badge-pop' : ''}`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[3px] border border-[#CCC6BA] bg-white text-[#171615] transition-colors hover:border-[#171615] md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* 60 FPS Zero-Rerender Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-transparent"
      >
        <div
          className="h-full origin-left bg-[#9E1F28] will-change-transform"
          style={{ transform: 'scaleX(var(--scroll-progress, 0))' }}
        />
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-[#DDD8CE] bg-[#F5F3EF] px-4 py-3 md:hidden">
          <nav className="flex flex-col divide-y divide-[#E4DFD5]">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-base font-medium text-[#171615] transition-colors hover:text-[#9E1F28]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
