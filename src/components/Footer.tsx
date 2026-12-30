import { ArrowUpRight, Clock, MapPin, Phone, ShieldCheck } from 'lucide-react';
import type { MouseEvent } from 'react';
import { LEGAL_DOCUMENTS, LEGAL_DOC_ORDER, type LegalDocId } from '../data/legal';
import { WHATSAPP_PHONE } from '../utils/format';
import { BrandMark } from './Navbar';

interface FooterProps {
  onOpenLegal?: (doc: LegalDocId) => void;
}

const BUY_LINKS = [
  { href: '#catalogo', label: 'Todos los productos' },
  { href: '#top', label: 'Destacados' },
  { href: '#combos', label: 'Combos hasta −15%' },
  { href: '#catalogo', label: 'Comparar tamaños' },
] as const;

const HELP_LINKS: Array<
  | { href: string; label: string; legalDoc?: undefined }
  | { href: string; label: string; legalDoc: LegalDocId }
> = [
  { href: '#preguntas', label: 'Preguntas frecuentes' },
  { href: '#preguntas', label: 'Envíos y entregas' },
  { href: '#devoluciones', label: 'Devoluciones y garantía', legalDoc: 'devoluciones' },
];

const RD_COVERAGE_ZONES = [
  {
    region: 'Gran Santo Domingo',
    detail: 'Entrega en 24 h · Pago contra entrega',
  },
  {
    region: 'Santiago & Cibao',
    detail: '24–48 h · MetroPac / Caribe Tours',
  },
  {
    region: 'Punta Cana & Este',
    detail: '24–48 h · Envío asegurado',
  },
  {
    region: 'Todo el país',
    detail: 'Envío gratis desde RD$3,500',
  },
] as const;

const PAYMENT_METHODS = ['Contra entrega', 'Popular', 'BHD', 'Banreservas'] as const;

export function Footer({ onOpenLegal }: FooterProps) {
  const whatsappUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
    'Hola KINETIX, quiero asesoría para mi pedido de suplementos.'
  )}`;

  const handleLegalClick = (event: MouseEvent<HTMLAnchorElement>, doc: LegalDocId) => {
    if (!onOpenLegal) return;
    event.preventDefault();
    onOpenLegal(doc);
  };

  return (
    <footer
      id="contacto"
      className="relative overflow-hidden border-t border-[#2A2627] bg-[#181617] pt-16 text-[#A8A29B]"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Structured 4-Column Architectural Grid in KENITIXv2 Warm Charcoal & Oxblood */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: Brand & Direct Contact (Zero decorative dots) */}
          <div className="lg:col-span-4">
            <a
              href="#top"
              className="group inline-flex items-center gap-2.5 text-[#F5F3EF]"
              aria-label="KINETIX — volver arriba"
            >
              <BrandMark size={30} darkBg={false} />
              <span className="font-hero text-[18px] font-extrabold tracking-[0.06em]">
                KINETIX
              </span>
            </a>

            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-[#9A948D]">
              Suplementación deportiva multi-marca 100% original y sellada de fábrica en República
              Dominicana.
            </p>

            <ul className="mt-5 space-y-2.5 text-[13px] text-[#CFC9C1]">
              <li className="flex items-center gap-2.5">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#7A736C]" aria-hidden="true" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tabular-nums transition-colors hover:text-white"
                >
                  +1 (809) 631-4386
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#7A736C]" aria-hidden="true" />
                <span>Santo Domingo, Distrito Nacional, RD</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#7A736C]" aria-hidden="true" />
                <span>Lun – Sáb · 8:30 a.m. – 6:00 p.m. AST</span>
              </li>
            </ul>
          </div>

          {/* Col 2: Comprar */}
          <div className="lg:col-span-2">
            <p className="font-hero text-xs font-bold tracking-[0.05em] text-[#F5F3EF]">
              Comprar
            </p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {BUY_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="kx-link-draw inline-block text-[#9A948D] transition-colors duration-150 hover:text-[#F5F3EF]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Ayuda */}
          <div className="lg:col-span-2">
            <p className="font-hero text-xs font-bold tracking-[0.05em] text-[#F5F3EF]">Ayuda</p>
            <ul className="mt-4 space-y-2.5 text-[13.5px]">
              {HELP_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={
                      link.legalDoc
                        ? (event) => handleLegalClick(event, link.legalDoc)
                        : undefined
                    }
                    className="kx-link-draw inline-block text-[#9A948D] transition-colors duration-150 hover:text-[#F5F3EF]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#9A948D] transition-colors duration-150 hover:text-[#F5F3EF]"
                >
                  <span>Contacto WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Cobertura y Despacho RD */}
          <div className="lg:col-span-4">
            <p className="font-hero text-xs font-bold tracking-[0.05em] text-[#F5F3EF]">
              Cobertura y despacho en RD
            </p>
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3.5 sm:grid-cols-2">
              {RD_COVERAGE_ZONES.map((zone) => (
                <div key={zone.region}>
                  <p className="text-[13px] font-semibold text-[#EFECE6]">{zone.region}</p>
                  <p className="mt-0.5 text-xs leading-snug text-[#9A948D] tabular-nums">
                    {zone.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#9E1F28] px-5 text-xs font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.97]"
              >
                <span>Atención directa por WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Strip, Nutritional Notice & Accepted Payments */}
        <div className="mt-14 border-t border-[#2A2627] pt-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2.5 text-xs text-[#7E7872]">
              <p className="tabular-nums text-[#9A948D]">
                © {new Date().getFullYear()} KINETIX RD · Todos los derechos reservados.
              </p>
              <nav
                aria-label="Enlaces legales"
                className="flex flex-wrap items-center gap-x-5 gap-y-1.5"
              >
                {LEGAL_DOC_ORDER.map((docId) => {
                  const legalDoc = LEGAL_DOCUMENTS[docId];
                  return (
                    <a
                      key={docId}
                      href={legalDoc.hash}
                      onClick={(event) => handleLegalClick(event, docId)}
                      className="text-xs font-medium text-[#B8B2AA] transition-colors duration-150 hover:text-[#F5F3EF]"
                    >
                      {legalDoc.shortLabel}
                    </a>
                  );
                })}
              </nav>
              <p className="max-w-[70ch] text-[11.5px] leading-relaxed text-[#746E68]">
                Aviso nutricional: suplementos deportivos formulados para adultos sanos. No
                sustituyen una alimentación balanceada ni tratamiento médico.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-medium text-[#7E7872]">Aceptamos:</span>
              {PAYMENT_METHODS.map((method) => (
                <span
                  key={method}
                  className="rounded-[2px] border border-[#2C2829] bg-[#211E1F] px-2.5 py-1 text-[11px] font-semibold text-[#D6D1C9]"
                >
                  {method}
                </span>
              ))}
              <span className="inline-flex items-center gap-1 rounded-[2px] border border-[#2C2829] bg-[#211E1F] px-2.5 py-1 text-[11px] font-semibold text-[#C8C2BA]">
                <ShieldCheck className="h-3 w-3 text-[#C43742]" aria-hidden="true" />
                <span>Originales</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental Static Warm Bottom-Bleed KINETIX Architectural Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none mt-8 overflow-hidden select-none text-center"
      >
        <span className="font-hero block -mb-[0.16em] bg-gradient-to-b from-[#F5F3EF]/[0.08] to-[#F5F3EF]/[0.012] bg-clip-text text-[clamp(4.5rem,17vw,14.5rem)] font-black tracking-[0.04em] whitespace-nowrap text-transparent leading-none">
          KINETIX
        </span>
      </div>
    </footer>
  );
}
