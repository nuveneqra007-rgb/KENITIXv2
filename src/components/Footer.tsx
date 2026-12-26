import { useRef } from 'react';
import { ArrowUpRight, ShieldCheck, Truck, Wallet } from 'lucide-react';
import { useScrollVar } from '../hooks/useScrollMotion';
import { WHATSAPP_PHONE } from '../utils/format';
import { BrandMark } from './Navbar';

const FOOTER_LINKS = [
  { label: 'Creatinas', href: '#top' },
  { label: 'Catálogo', href: '#catalogo' },
  { label: 'Combos hasta −15%', href: '#combos' },
  { label: 'Preguntas frecuentes', href: '#preguntas' },
];

const PAYMENT_CHIPS = ['Contra entrega', 'Popular', 'BHD', 'Banreservas'];

export function Footer() {
  const footerRef = useRef<HTMLElement | null>(null);
  useScrollVar(footerRef, { start: 1.0, end: 0.35, varName: '--p', reducedValue: 1 });

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden bg-[#181617] pt-16 text-[#F5F3EF]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Consolidated Logistics & Authenticity Bar (lives cleanly in Footer, not Hero) */}
        <div className="grid grid-cols-1 gap-4 border-b border-white/10 pb-10 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#E86B74]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">100% originales sellados USA</p>
              <p className="mt-0.5 text-xs text-[#9E9891]">
                Importación directa con sello térmico intacto y lote vigente.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#E86B74]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Envío 24–48 h a todo RD</p>
              <p className="mt-0.5 text-xs text-[#9E9891]">
                Entrega coordinada por WhatsApp. Gratis en pedidos desde RD$3,500.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-[#E86B74]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-white">Pago contra entrega y bancos RD</p>
              <p className="mt-0.5 text-xs text-[#9E9891]">
                Efectivo al recibir en Santo Domingo o transferencia al interior.
              </p>
            </div>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 py-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center gap-2.5 text-white">
              <BrandMark size={30} darkBg={false} />
              <span className="font-display text-lg font-extrabold tracking-[0.06em]">
                KINETIX
              </span>
            </a>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B6B1AA]">
              Suplementación deportiva original en República Dominicana: creatinas, proteínas whey,
              pre-entrenos y recuperación.
            </p>

            <p className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-[#E5E1D8]">
              <span className="h-2 w-2 rounded-full bg-[#C43742]" aria-hidden="true" />
              Santo Domingo, DN · República Dominicana
            </p>
          </div>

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

          <div className="md:col-span-4">
            <h3 className="font-display text-sm font-bold text-white">Pedidos por WhatsApp</h3>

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
          <p className="text-[#B6B1AA]">Los suplementos no sustituyen una alimentación balanceada.</p>
        </div>
      </div>

      {/* Scroll-Driven Rising Architectural Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden text-center leading-none"
      >
        <span className="kx-footer-rise inline-block font-display text-[clamp(4.8rem,18vw,14rem)] font-black tracking-[-0.04em] text-white/[0.05]">
          KINETIX
        </span>
      </div>
    </footer>
  );
}
