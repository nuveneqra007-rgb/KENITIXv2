import { useState } from 'react';
import { MapPin, Plus } from 'lucide-react';
import type { FaqItem } from '../types/store';

interface FaqAndShippingProps {
  faqItems: FaqItem[];
}

const RD_ZONES = [
  { zone: 'Gran Santo Domingo', eta: 'Entrega 24h · Contra entrega' },
  { zone: 'Santiago & Cibao', eta: '24–48h · MetroPac / Caribe Tours' },
  { zone: 'Punta Cana & Este', eta: '24–48h · Envío asegurado' },
  { zone: 'Todo el país', eta: 'Gratis desde RD$3,500' },
] as const;

export function FaqAndShipping({ faqItems }: FaqAndShippingProps) {
  const [openFaqId, setOpenFaqId] = useState<string>(faqItems[0]?.id ?? '');

  return (
    <section id="faq" className="bg-[#FFFFFF] py-16 sm:py-22">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* RD Logistics Zones */}
        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E3DFD6] bg-[#F4F3EF] p-4 sm:grid-cols-2 lg:grid-cols-4">
          {RD_ZONES.map((item) => (
            <div
              key={item.zone}
              className="flex items-start gap-2.5 rounded-xl border border-[#E3DFD6] bg-white px-4 py-3.5"
            >
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold text-[#141414]">{item.zone}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[#5E5B56]">{item.eta}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2">
              <span className="h-[3px] w-4 rounded-full bg-[#EA580C]" aria-hidden="true" />
              <span className="font-mono text-[11px] font-bold tracking-[0.12em] text-[#5E5B56] uppercase">
                Envíos &amp; Dudas
              </span>
            </div>
            <h2 className="kx-display mt-1.5 text-3xl text-[#141414] sm:text-4xl">
              Preguntas <span className="text-[#EA580C]">frecuentes.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5B56]">
              Despacho rápido en todo RD, pago contra entrega en efectivo o transferencia y
              originalidad garantizada.
            </p>
          </div>

          <div className="divide-y divide-[#E3DFD6] overflow-hidden rounded-2xl border border-[#E3DFD6] bg-[#F4F3EF]/50 lg:col-span-8">
            {faqItems.map((item, idx) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? '' : item.id)}
                    className="group flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#E9E6DF]/50 sm:px-6"
                  >
                    <div className="flex items-baseline gap-3.5">
                      <span className="font-mono text-xs font-bold tabular-nums text-[#EA580C]">
                        0{idx + 1}
                      </span>
                      <span className="text-sm font-bold text-[#141414] sm:text-[15.5px]">
                        {item.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        isOpen
                          ? 'rotate-45 border-[#141414] bg-[#141414] text-white'
                          : 'border-[#DDD9D0] bg-white text-[#5E5B56] group-hover:border-[#141414] group-hover:text-[#141414]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="kx-collapse" data-open={isOpen}>
                    <div>
                      <div className="pr-8 pb-5 pl-12 text-sm leading-relaxed text-[#5E5B56] sm:pr-12 sm:pl-14">
                        {item.answer}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
