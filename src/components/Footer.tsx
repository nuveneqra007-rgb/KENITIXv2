import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { WHATSAPP_PHONE } from '../utils/format';
import { BrandMark } from './Navbar';
import { useHorizontalParallax } from './Reveal';

const FOOTER_LINKS = [
  { label: 'Comprar por objetivo', href: '#objetivos' },
  { label: 'Catálogo multi-marca', href: '#catalogo' },
  { label: 'Combos hasta −15%', href: '#combos' },
  { label: 'Envíos y preguntas', href: '#envios' },
];

const PAYMENT_CHIPS = ['Contra entrega', 'Popular', 'BHD', 'Banreservas'];

export function Footer() {
  const watermarkShift = useHorizontalParallax(0.035);

  return (
    <footer className="relative overflow-hidden bg-[#181617] pt-16 text-[#F5F3EF]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center gap-2.5 text-white">
              <BrandMark size={30} darkBg={false} />
              <span className="font-display text-lg font-extrabold tracking-[0.06em]">
                KINETIX
              </span>
            </a>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B6B1AA]">
              Suplementación deportiva original en República Dominicana. Creatinas, proteínas,
              pre-entrenos y combos con despacho rápido y pago contra entrega.
            </p>

            <p className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-[#E5E1D8]">
              <span className="h-2 w-2 rounded-full bg-[#C43742]" aria-hidden="true" />
              Santo Domingo, DN · Despacho 24–48 h a todo RD
            </p>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="font-display text-sm font-bold text-white">Explorar</h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="kx-link-draw inline-block text-sm text-[#B6B1AA] transition-colors hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Orders & Payment Column */}
          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-bold text-white">Pedidos y soporte RD</h3>

            <a
              href={`https://wa.me/${WHATSAPP_PHONE}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-11 items-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
            >
              <span>WhatsApp RD · +1 (809) 631-4386</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <div className="mt-5">
              <p className="text-xs font-medium text-[#9A948D]">Métodos de pago</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PAYMENT_CHIPS.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-[2px] border border-white/12 bg-white/[0.04] px-2.5 py-1 text-xs text-[#D4CFC8]"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-4 text-xs text-[#9A948D]">
              Horario: Lunes a Sábado, 8:30 a.m. – 6:00 p.m. AST.
            </p>
          </div>
        </div>

        {/* Legal Row */}
        <div className="flex flex-col justify-between gap-3 py-6 text-xs text-[#9A948D] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} KINETIX RD. Todos los derechos reservados.</p>
          <p className="inline-flex items-center gap-1.5 text-[#D4CFC8]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E86B74]" aria-hidden="true" />
            100% marcas originales selladas
          </p>
        </div>
      </div>

      {/* Bottom-Bleed Architectural Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden text-center leading-none"
      >
        <span
          style={{ transform: `translate3d(${watermarkShift - 30}px, 0, 0)` }}
          className="inline-block translate-y-[22%] font-display text-[clamp(4.8rem,18vw,14rem)] font-black tracking-[-0.04em] text-white/[0.05] will-change-transform"
        >
          KINETIX
        </span>
      </div>
    </footer>
  );
}
