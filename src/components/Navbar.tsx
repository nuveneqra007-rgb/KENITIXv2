import { useEffect, useRef, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

const NAV_LINKS = [
  { href: '#categorias', label: 'Categorías' },
  { href: '#catalogo', label: 'Catálogo' },
  { href: '#combos', label: 'Combos −15%' },
  { href: '#faq', label: 'Envíos RD' },
] as const;

/** Logo A — Corte Cinético K (Paleta C: Carbón #141414 + Blanco + Naranja Energía #EA580C) */
export function KxMark({
  className = '',
  variant = 'dark',
}: {
  className?: string;
  variant?: 'dark' | 'light';
}) {
  const bg = variant === 'dark' ? '#141414' : '#242424';
  return (
    <svg
      viewBox="0 0 56 56"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="56" height="56" rx="12" fill={bg} />
      <path d="M16 12H23.5V44H16V12Z" fill="#FFFFFF" />
      <path d="M35 12H44L29.5 28L25 23.2L35 12Z" fill="#EA580C" />
      <path d="M27.5 29.5L32.8 24.5L44 44H35.2L27.5 29.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bumpKey, setBumpKey] = useState(0);
  const previousCount = useRef(cartCount);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount > previousCount.current) {
      setBumpKey((k) => k + 1);
    }
    previousCount.current = cartCount;
  }, [cartCount]);

  return (
    <header className="sticky top-0 z-40">
      {/* Dark Carbon Utility Strip */}
      <div className="bg-[#141414] text-[#D4D1C9]">
        <div className="mx-auto flex h-8 max-w-[1280px] items-center justify-center gap-x-5 px-4 font-mono text-[10.5px] tracking-[0.06em] uppercase sm:px-6 lg:px-8">
          <span className="truncate whitespace-nowrap">
            ENVÍO GRATIS RD DESDE <strong className="font-semibold text-white">RD$3,500</strong>
          </span>
          <span className="hidden opacity-35 md:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap md:inline">
            COMBOS HASTA <strong className="font-semibold text-[#FB923C]">−15%</strong>
          </span>
          <span className="hidden opacity-35 lg:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden whitespace-nowrap lg:inline">
            PAGO CONTRA ENTREGA EN SANTO DOMINGO
          </span>
        </div>
      </div>

      {/* Crisp Light Concrete Navbar */}
      <div
        className={`border-b transition-[background-color,border-color,box-shadow] duration-200 ${
          scrolled
            ? 'border-[#DDD9D0] bg-[#F4F3EF]/94 shadow-[0_10px_28px_-20px_rgba(20,20,20,0.2)] backdrop-blur-md'
            : 'border-[#E3DFD6] bg-[#F4F3EF]'
        }`}
      >
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <a
            href="#inicio"
            className="group inline-flex items-center gap-2.5 text-[#141414]"
            aria-label="KINETIX — Inicio"
          >
            <KxMark className="h-8 w-8 shrink-0 transition-transform duration-150 group-hover:scale-[1.04]" />
            <span className="text-[17px] font-extrabold tracking-[0.14em] uppercase">KINETIX</span>
          </a>

          <nav aria-label="Navegación principal" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2 text-[13.5px] font-medium text-[#5E5B56] transition-colors duration-150 hover:bg-[#E9E6DF]/70 hover:text-[#141414]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`Abrir bolsa con ${cartCount} productos`}
              className="inline-flex h-10 items-center gap-2.5 rounded-full bg-[#141414] pr-2.5 pl-4 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#EA580C] active:scale-[0.96]"
            >
              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bolsa</span>
              <span
                key={bumpKey}
                className={`${
                  bumpKey > 0 ? 'kx-pop' : ''
                } inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/15 px-1.5 font-mono text-[11px] font-bold tabular-nums text-white`}
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDD9D0] bg-white text-[#141414] transition-transform active:scale-[0.95] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <div
        className="kx-collapse border-b border-[#DDD9D0] bg-[#F4F3EF] lg:hidden"
        data-open={mobileMenuOpen}
      >
        <div>
          <nav
            aria-label="Navegación móvil"
            className="mx-auto flex max-w-[1280px] flex-col divide-y divide-[#E3DFD6] px-4 py-2"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3.5 text-sm font-semibold text-[#141414] transition-colors hover:text-[#EA580C]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
