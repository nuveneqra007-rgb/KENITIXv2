import { useState } from 'react';
import { ArrowUpRight, MessageCircle, Plus } from 'lucide-react';
import type { FaqItem } from '../types/store';
import { WHATSAPP_PHONE } from '../utils/format';

interface FaqAndShippingProps {
  faqItems: FaqItem[];
}

export function FaqAndShipping({ faqItems }: FaqAndShippingProps) {
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);

  return (
    <section
      id="preguntas"
      className="border-b border-[#DDD8CE] bg-[#F5F3EF] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Clean Title + Direct WhatsApp Delivery Coordination */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div>
              <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#171615]">
                Preguntas frecuentes
              </h2>
              <p className="mt-3 text-base leading-relaxed text-[#5B564F]">
                La ubicación y modalidad de entrega se coordinan directamente por WhatsApp al
                confirmar tu pedido.
              </p>
            </div>

            <div className="rounded-[3px] border border-[#DDD8CE] bg-white p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#171615]">
                <MessageCircle className="h-4 w-4 text-[#9E1F28]" aria-hidden="true" />
                <span>¿Prefieres pedir directo?</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5B564F]">
                Escríbenos qué buscas y coordinamos entrega, pago y disponibilidad al instante.
              </p>
              <a
                href={`https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(
                  'Hola KINETIX, quiero coordinar un pedido y entrega.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[3px] bg-[#171615] px-4 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9E1F28] active:scale-[0.97]"
              >
                <span>Coordinar por WhatsApp</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Clean 4-Item Accordion */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-[#DDD8CE] rounded-[3px] border border-[#DDD8CE] bg-white">
              {faqItems.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-[#FAF8F5] sm:px-6"
                    >
                      <span className="font-display text-base font-bold text-[#171615]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] border transition-colors duration-150 ${
                          isOpen
                            ? 'border-[#9E1F28] bg-[#9E1F28] text-white'
                            : 'border-[#DDD8CE] bg-[#F5F3EF] text-[#171615]'
                        }`}
                      >
                        <Plus
                          className={`h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isOpen ? 'rotate-45' : 'rotate-0'
                          }`}
                        />
                      </span>
                    </button>

                    <div className="kx-accordion-panel" data-open={isOpen}>
                      <div className="kx-accordion-inner">
                        <p className="px-5 pb-5 text-base leading-relaxed text-[#4D4842] sm:px-6">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
