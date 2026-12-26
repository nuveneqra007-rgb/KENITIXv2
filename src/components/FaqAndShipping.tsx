import { useState } from 'react';
import { Check, MapPin, Plus, Truck } from 'lucide-react';
import type { FaqItem, ShippingZoneId } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_DOP,
  SHIPPING_ZONES,
  formatDop,
  getShippingZone,
} from '../utils/format';
import { Reveal } from './Reveal';

interface FaqAndShippingProps {
  faqItems: FaqItem[];
  selectedZoneId: ShippingZoneId;
  onSelectZone: (zoneId: ShippingZoneId) => void;
  cartSubtotalDop: number;
}

export function FaqAndShipping({
  faqItems,
  selectedZoneId,
  onSelectZone,
  cartSubtotalDop,
}: FaqAndShippingProps) {
  const [openId, setOpenId] = useState<string | null>(faqItems[0]?.id ?? null);
  const activeZone = getShippingZone(selectedZoneId);
  const qualifiesFreeShipping = cartSubtotalDop >= FREE_SHIPPING_THRESHOLD_DOP;
  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_DOP - cartSubtotalDop);

  return (
    <section id="envios" className="border-b border-[#DDD8CE] bg-[#F5F3EF] py-16 sm:py-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Interactive RD Shipping Calculator */}
        <Reveal>
          <div className="rounded-[3px] border border-[#DDD8CE] bg-white p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-[#ECE7DE] pb-6 lg:flex-row lg:items-end">
              <div>
                <h2 className="font-display text-2xl font-extrabold tracking-[-0.025em] text-[#171615] sm:text-3xl">
                  Calcula tu envío en República Dominicana
                </h2>
                <p className="mt-1.5 text-base text-[#5B564F]">
                  Selecciona tu zona para ver tiempo estimado y tarifa exacta. Se aplica directo en
                  tu bolsa.
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-[3px] border border-[#DDD8CE] bg-[#F5F3EF] px-4 py-3">
                <Truck className="h-5 w-5 shrink-0 text-[#9E1F28]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-[#171615]">
                    {activeZone.label}:{' '}
                    <span className="font-mono text-[#9E1F28]">
                      {qualifiesFreeShipping ? 'GRATIS' : formatDop(activeZone.feeDop)}
                    </span>
                  </p>
                  <p className="text-xs text-[#5B564F]">
                    {activeZone.eta} ·{' '}
                    {qualifiesFreeShipping
                      ? 'Envío gratis desbloqueado en tu bolsa'
                      : cartSubtotalDop > 0
                        ? `Te faltan ${formatDop(remainingForFree)} para envío gratis`
                        : `Gratis en pedidos desde ${formatDop(FREE_SHIPPING_THRESHOLD_DOP)}`}
                  </p>
                </div>
              </div>
            </div>

            <div
              role="radiogroup"
              aria-label="Seleccionar zona de envío en República Dominicana"
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
            >
              {SHIPPING_ZONES.map((zone) => {
                const selected = zone.id === selectedZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => onSelectZone(zone.id)}
                    className={`group flex flex-col justify-between rounded-[3px] border p-4 text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.98] ${
                      selected
                        ? 'border-[#9E1F28] bg-[#FBF7F6]'
                        : 'border-[#DDD8CE] bg-[#F5F3EF] hover:border-[#171615]/40 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#171615]">
                        <MapPin
                          className={`h-4 w-4 shrink-0 ${
                            selected ? 'text-[#9E1F28]' : 'text-[#6B655D]'
                          }`}
                          aria-hidden="true"
                        />
                        {zone.label}
                      </span>
                      {selected && (
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-[#9E1F28] text-white">
                          <Check className="h-3 w-3" aria-hidden="true" />
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-[#5B564F]">{zone.method}</p>

                    <div className="mt-3 flex items-center justify-between border-t border-[#E4DFD5] pt-2.5 font-mono text-xs">
                      <span className="text-[#4D4842]">{zone.eta}</span>
                      <span
                        className={`font-semibold ${
                          qualifiesFreeShipping ? 'text-[#9E1F28]' : 'text-[#171615]'
                        }`}
                      >
                        {qualifiesFreeShipping ? 'GRATIS' : formatDop(zone.feeDop)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* FAQ Split */}
        <div className="mt-16 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#171615]">
              Preguntas frecuentes
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#5B564F]">
              Despacho rápido en todo RD, pago contra entrega en efectivo o transferencia y garantía
              de originalidad sellada.
            </p>
          </Reveal>

          <Reveal delayMs={80} className="lg:col-span-8">
            <div className="divide-y divide-[#DDD8CE] rounded-[3px] border border-[#DDD8CE] bg-white">
              {faqItems.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left transition-colors hover:bg-[#FAF8F5] sm:px-6"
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
                          className={`h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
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
          </Reveal>
        </div>
      </div>
    </section>
  );
}
