import { useEffect, useState } from 'react';
import {
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_DOP,
  WHATSAPP_PHONE,
  formatDop,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [customerNote, setCustomerNote] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const subtotalDop = items.reduce((sum, item) => sum + item.unitPriceDop * item.quantity, 0);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const distinctCount = new Set(items.map((item) => item.productId)).size;

  const comboDiscountRate = distinctCount >= 3 ? 0.15 : distinctCount >= 2 ? 0.1 : 0;
  const comboDiscountDop = Math.round(subtotalDop * comboDiscountRate);
  const totalDop = Math.max(0, subtotalDop - comboDiscountDop);
  const freeShippingUnlocked = totalDop >= FREE_SHIPPING_THRESHOLD_DOP;
  const missingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD_DOP - totalDop);
  const progressPct = Math.min(100, Math.round((totalDop / FREE_SHIPPING_THRESHOLD_DOP) * 100));

  const buildWhatsappUrl = () => {
    const lines = [
      'Hola KINETIX, quiero coordinar este pedido:',
      ...items.map(
        (item) =>
          `• ${item.quantity}x ${item.name} (${item.sizeLabel}, ${item.flavor}) — ${formatDop(
            item.unitPriceDop * item.quantity
          )}`
      ),
      comboDiscountDop > 0
        ? `Descuento combo (${Math.round(comboDiscountRate * 100)}%): -${formatDop(comboDiscountDop)}`
        : null,
      `Total productos: ${formatDop(totalDop)}`,
      freeShippingUnlocked
        ? 'Envío: Aplica envío gratis (coordinar ubicación).'
        : 'Envío y entrega: A coordinar por WhatsApp.',
      customerNote.trim() ? `Sector / Nota: ${customerNote.trim()}` : null,
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      <div onClick={onClose} className="absolute inset-0 bg-[#181617]/60" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Bolsa de compras KINETIX"
        style={{ transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)' }}
        className={`absolute top-0 right-0 flex h-[100dvh] w-full max-w-[430px] flex-col border-l border-[#DDD8CE] bg-[#F5F3EF] text-[#171615] shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDD8CE] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#9E1F28]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#171615]">
              Tu bolsa ({totalUnits})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="text-xs font-medium text-[#6B655D] hover:text-[#9E1F28]"
              >
                Vaciar
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar bolsa"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#DDD8CE] bg-[#F5F3EF] text-[#171615] transition-colors hover:border-[#171615]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Free Shipping Bar */}
        {items.length > 0 && (
          <div className="border-b border-[#DDD8CE] bg-white px-5 py-3">
            <div className="flex items-center justify-between gap-2 text-xs font-medium">
              <span className="text-[#171615]">
                {freeShippingUnlocked
                  ? 'Envío gratis desbloqueado'
                  : `Faltan ${formatDop(missingForFree)} para envío gratis`}
              </span>
              <span className="font-mono text-[#5B564F] tabular-nums">{progressPct}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-[2px] bg-[#E9E5DD]">
              <div
                className="h-full bg-[#9E1F28] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-[3px] border border-[#DDD8CE] bg-white text-[#6B655D]">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-[#171615]">
                Tu bolsa está vacía
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#5B564F]">
                Combina 2 productos para 10% menos o 3 productos para 15% automático.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-11 items-center rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7E171F]"
              >
                Ver catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-3.5 rounded-[3px] border border-[#DDD8CE] bg-white p-3.5"
                >
                  <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-[2px] bg-[#EFECE5] p-1.5">
                    <ProductVisual
                      src={item.image}
                      alt={item.name}
                      label={item.name}
                      className="h-full w-full"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-sm font-bold leading-snug text-[#171615]">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Eliminar ${item.name}`}
                        className="text-[#787269] transition-colors hover:text-[#9E1F28]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 font-mono text-xs text-[#5B564F]">
                      {item.sizeLabel} · {item.flavor}
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-[2px] border border-[#DDD8CE] bg-[#F5F3EF]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label="Restar unidad"
                          className="flex h-8 w-8 items-center justify-center text-[#171615] hover:bg-[#E9E5DD]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label="Sumar unidad"
                          className="flex h-8 w-8 items-center justify-center text-[#171615] hover:bg-[#E9E5DD]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold tabular-nums text-[#171615]">
                        {formatDop(item.unitPriceDop * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Optional Sector / Delivery Note */}
              <div className="pt-2">
                <label
                  htmlFor="cart-sector-note"
                  className="mb-1.5 block text-xs font-semibold text-[#5B564F]"
                >
                  Ciudad o nota de entrega (opcional)
                </label>
                <input
                  id="cart-sector-note"
                  type="text"
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="Ej. Santo Domingo, Piantini · pago contra entrega"
                  className="h-11 w-full rounded-[3px] border border-[#CCC6BA] bg-white px-3 text-base text-[#171615] placeholder:text-[#8A837A] focus:border-[#171615] focus:outline-none sm:text-sm"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Totals + Direct WhatsApp Coordination */}
        {items.length > 0 && (
          <div
            className="border-t border-[#DDD8CE] bg-white px-5 pt-4"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          >
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5B564F]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatDop(subtotalDop)}</span>
              </div>
              {comboDiscountDop > 0 && (
                <div className="flex justify-between font-semibold text-[#9E1F28]">
                  <span>Ahorro combo ({Math.round(comboDiscountRate * 100)}%)</span>
                  <span className="font-mono tabular-nums">−{formatDop(comboDiscountDop)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#5B564F]">
                <span>Entrega</span>
                <span className="text-xs font-medium text-[#171615]">
                  {freeShippingUnlocked ? 'Gratis · vía WhatsApp' : 'A coordinar por WhatsApp'}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#ECE7DE] pt-2.5 text-base font-bold text-[#171615]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatDop(totalDop)}</span>
              </div>
            </div>

            <a
              href={buildWhatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Coordinar pedido por WhatsApp</span>
            </a>
          </div>
        )}
      </aside>
    </div>
  );
}
