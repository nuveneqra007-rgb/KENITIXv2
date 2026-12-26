import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useScrollProgress } from './Reveal';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { label: 'Objetivos', href: '#objetivos' },
  { label: 'Catálogo', href: '#catalogo' },
  { label: 'Combos', href: '#combos' },
  { label: 'Envíos RD', href: '#envios' },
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [badgeAnimating, setBadgeAnimating] = useState(false);
  const prevCount = useRef(cartCount);
  const scrollProgress = useScrollProgress();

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
    <header className="sticky top-0 z-40">
      {/* Top Urban Utility Strip */}
      <div className="kx-marquee-wrap overflow-hidden bg-[#181617] text-[#F5F3EF]">
        <div className="hidden h-9 items-center justify-center gap-6 px-4 text-[13px] font-medium whitespace-nowrap lg:flex">
          <span>
            Envío gratis en todo RD desde{' '}
            <strong className="font-mono font-semibold text-white">RD$3,500</strong>
          </span>
          <span aria-hidden="true" className="text-[#5B564F]">
            ·
          </span>
          <span>
            Combos listos hasta{' '}
            <strong className="font-mono font-semibold text-[#E86B74]">−15%</strong>
          </span>
          <span aria-hidden="true" className="text-[#5B564F]">
            ·
          </span>
          <span>Pago contra entrega en Santo Domingo</span>
        </div>

        {/* Continuous smooth ticker on mobile & tablet */}
        <div className="flex h-8 items-center lg:hidden">
          <div className="kx-marquee-track items-center gap-6 pr-6 text-xs font-medium">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center gap-6 whitespace-nowrap">
                <span>
                  Envío gratis RD desde{' '}
                  <strong className="font-mono font-semibold">RD$3,500</strong>
                </span>
                <span className="text-[#6E6760]">·</span>
                <span>
                  Combos hasta <strong className="font-mono text-[#E86B74]">−15%</strong>
                </span>
                <span className="text-[#6E6760]">·</span>
                <span>Pago contra entrega en Santo Domingo</span>
                <span className="text-[#6E6760]">·</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Opaque Architectural Navbar */}
      <div className="relative border-b border-[#DDD8CE] bg-[#F5F3EF]">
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

        {/* 60 FPS Oxblood Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] bg-transparent"
        >
          <div
            className="h-full origin-left bg-[#9E1F28] will-change-transform"
            style={{ transform: `scaleX(${scrollProgress})` }}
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
      </div>
    </header>
  );
}
