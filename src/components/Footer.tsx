import { ArrowUpRight, ShieldCheck } from 'lucide-react';
import { WHATSAPP_PHONE } from '../utils/format';
import { KxMark } from './Navbar';

const PAYMENT_CHIPS = ['Contra entrega', 'Popular', 'BHD', 'Banreservas'] as const;

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#141414] pt-18 text-[#A8A49E]">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <a
              href="#inicio"
              className="inline-flex items-center gap-2.5 text-white"
              aria-label="KINETIX — volver arriba"
            >
              <KxMark variant="light" className="h-8 w-8" />
              <span className="text-[17px] font-extrabold tracking-[0.14em] uppercase">KINETIX</span>
            </a>
            <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[#A8A49E]">
              Suplementación deportiva original en República Dominicana. Creatinas, proteínas,
              pre-entrenos y combos con despacho rápido 24–48 h.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.06em] text-[#E5E2DC] uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-[#EA580C]" aria-hidden="true" />
              <span>Santo Domingo, DN · Despacho 24–48 h RD</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
              Explorar
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a href="#categorias" className="transition-colors hover:text-white">
                  Categorías
                </a>
              </li>
              <li>
                <a href="#catalogo" className="transition-colors hover:text-white">
                  Catálogo original
                </a>
              </li>
              <li>
                <a href="#combos" className="transition-colors hover:text-white">
                  Combos (−15%)
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-white">
                  Envíos y preguntas
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <p className="font-mono text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
              Pedidos &amp; Soporte RD
            </p>
            <div className="mt-4">
              <a
                href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                  'Hola KINETIX, tengo una consulta sobre los suplementos.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-[#EA580C] px-5 font-mono text-xs font-bold tabular-nums text-white transition-colors hover:bg-[#C2410C]"
              >
                <span>WhatsApp RD · +1 (809) 631-4386</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <div className="mt-4">
                <p className="text-xs font-semibold text-white">Pagos</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {PAYMENT_CHIPS.map((method) => (
                    <span
                      key={method}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#C8C4BC]"
                    >
                      {method}
                    </span>
                  ))}
                </div>
              </div>

              <p className="mt-4 text-xs text-[#A8A49E]">
                <span className="font-semibold text-white">Horario:</span> Lunes a Sábado, 8:30
                a.m. – 6:00 p.m. AST.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#7E7A74]">
          <p>
            <strong className="font-medium text-[#A8A49E]">Aviso nutricional:</strong> Los
            suplementos deportivos están formulados para adultos sanos y no sustituyen una
            alimentación balanceada. Consulta a tu médico si presentas condición preexistente,
            embarazo o lactancia.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#7E7A74]">
            <span>© {new Date().getFullYear()} KINETIX RD. Todos los derechos reservados.</span>
            <span className="inline-flex items-center gap-1.5 text-[#A8A49E] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              100% Marcas originales selladas
            </span>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none mt-8 overflow-hidden text-center select-none"
      >
        <span className="block -mb-[0.16em] bg-gradient-to-b from-white/[0.08] to-white/[0.015] bg-clip-text font-sans text-[clamp(4.5rem,17vw,14rem)] font-black tracking-[0.06em] whitespace-nowrap text-transparent leading-none">
          KINETIX
        </span>
      </div>
    </footer>
  );
}
