import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, CheckoutFormData, ShippingZoneId } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_DOP,
  SHIPPING_ZONES,
  WHATSAPP_PHONE,
  formatDop,
  getShippingZone,
} from '../utils/format';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  selectedZoneId: ShippingZoneId;
  onSelectZone: (zoneId: ShippingZoneId) => void;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  selectedZoneId,
  onSelectZone,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const activeZone = getShippingZone(selectedZoneId);
  const [step, setStep] = useState<'cart' | 'checkout' | 'confirmed'>('cart');
  const [orderRef, setOrderRef] = useState('');
  const [form, setForm] = useState<CheckoutFormData>({
    fullName: '',
    phone: '',
    city: activeZone.cityDefault,
    address: '',
    paymentMethod: activeZone.cashOnDelivery ? 'contra_entrega' : 'transferencia',
    notes: '',
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      city: activeZone.cityDefault,
      paymentMethod: activeZone.cashOnDelivery ? prev.paymentMethod : 'transferencia',
    }));
  }, [activeZone.cityDefault, activeZone.cashOnDelivery]);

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
  const afterDiscountDop = Math.max(0, subtotalDop - comboDiscountDop);
  const shippingDop =
    afterDiscountDop === 0 || afterDiscountDop >= FREE_SHIPPING_THRESHOLD_DOP
      ? 0
      : activeZone.feeDop;
  const totalDop = afterDiscountDop + shippingDop;

  const missingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_DOP - afterDiscountDop);
  const freeShippingPct = Math.min(100, Math.round((afterDiscountDop / FREE_SHIPPING_THRESHOLD_DOP) * 100));

  const buildWhatsappUrl = (refCode?: string) => {
    const lines = [
      `Hola KINETIX, quiero confirmar mi pedido${refCode ? ` (${refCode})` : ''}:`,
      ...items.map(
        (item) =>
          `• ${item.quantity}x ${item.name} (${item.sizeLabel}, ${item.flavor}) — ${formatDop(item.unitPriceDop * item.quantity)}`
      ),
      `Zona: ${activeZone.label} (${activeZone.eta})`,
      comboDiscountDop > 0
        ? `Ahorro combo (${Math.round(comboDiscountRate * 100)}%): -${formatDop(comboDiscountDop)}`
        : null,
      `Envío: ${shippingDop === 0 ? 'GRATIS' : formatDop(shippingDop)}`,
      `Total: ${formatDop(totalDop)}`,
      form.fullName ? `Nombre: ${form.fullName}` : null,
      form.phone ? `Teléfono: ${form.phone}` : null,
      form.city ? `Ciudad: ${form.city}` : null,
      form.address ? `Dirección: ${form.address}` : null,
      `Pago: ${form.paymentMethod === 'contra_entrega' ? 'Contra entrega' : 'Transferencia bancaria'}`,
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    const ref = `KX-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    setStep('confirmed');
  };

  const handleCloseAll = () => {
    if (step === 'confirmed') {
      onClearCart();
      setStep('cart');
    }
    onClose();
  };

  return (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={handleCloseAll}
        className="absolute inset-0 bg-[#181617]/60"
      />

      {/* Drawer Panel (iOS-grade drawer curve) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Bolsa de compras KINETIX"
        style={{
          transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
        }}
        className={`absolute top-0 right-0 flex h-[100dvh] w-full max-w-[440px] flex-col border-l border-[#DDD8CE] bg-[#F5F3EF] text-[#171615] shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DDD8CE] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#9E1F28]" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#171615]">
              {step === 'cart' && `Tu bolsa (${totalUnits})`}
              {step === 'checkout' && 'Datos de entrega RD'}
              {step === 'confirmed' && 'Pedido listo'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleCloseAll}
            aria-label="Cerrar bolsa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[3px] border border-[#DDD8CE] bg-[#F5F3EF] text-[#171615] transition-colors hover:border-[#171615]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="border-b border-[#DDD8CE] bg-white px-5 py-3.5">
            <div className="flex items-center justify-between gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 text-[#171615]">
                <Truck className="h-3.5 w-3.5 text-[#9E1F28]" aria-hidden="true" />
                {missingForFreeShipping === 0
                  ? `Envío gratis desbloqueado (${activeZone.label})`
                  : `Te faltan ${formatDop(missingForFreeShipping)} para envío gratis`}
              </span>
              <span className="font-mono text-[#5B564F] tabular-nums">{freeShippingPct}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-[2px] bg-[#E9E5DD]">
              <div
                className="h-full bg-[#9E1F28] transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
                style={{ width: `${freeShippingPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 && step !== 'confirmed' ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-[3px] border border-[#DDD8CE] bg-white text-[#6B655D]">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-[#171615]">
                Tu bolsa está vacía
              </p>
              <p className="mt-1 max-w-xs text-sm text-[#5B564F]">
                Agrega creatina, proteína o pre-entreno. Con 2 productos ahorras 10% y con 3 ahorras
                15%.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-11 items-center rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7E171F]"
              >
                Explorar catálogo
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-3">
              {/* Inline RD Shipping Zone Picker */}
              <div className="rounded-[3px] border border-[#DDD8CE] bg-white p-3">
                <label
                  htmlFor="drawer-zone"
                  className="block text-xs font-semibold text-[#5B564F]"
                >
                  Zona de envío en RD
                </label>
                <select
                  id="drawer-zone"
                  value={selectedZoneId}
                  onChange={(e) => onSelectZone(e.target.value as ShippingZoneId)}
                  className="mt-1.5 h-10 w-full rounded-[3px] border border-[#D4CEC3] bg-[#F5F3EF] px-2.5 text-base font-medium text-[#171615] focus:border-[#9E1F28] focus:outline-none sm:text-sm"
                >
                  {SHIPPING_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.label} ({zone.eta} ·{' '}
                      {afterDiscountDop >= FREE_SHIPPING_THRESHOLD_DOP
                        ? 'Gratis'
                        : formatDop(zone.feeDop)}
                      )
                    </option>
                  ))}
                </select>
              </div>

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
            </div>
          ) : step === 'checkout' ? (
            <form id="kinetix-checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
              <div>
                <label
                  htmlFor="chk-name"
                  className="mb-1.5 block text-sm font-medium text-[#171615]"
                >
                  Nombre completo
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Ej. Carlos Méndez"
                  className="h-12 w-full rounded-[3px] border border-[#CCC6BA] bg-white px-3.5 text-base text-[#171615] focus:border-[#9E1F28] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-phone"
                  className="mb-1.5 block text-sm font-medium text-[#171615]"
                >
                  Teléfono / WhatsApp
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="809-555-0199"
                  className="h-12 w-full rounded-[3px] border border-[#CCC6BA] bg-white px-3.5 text-base text-[#171615] focus:border-[#9E1F28] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-city"
                  className="mb-1.5 block text-sm font-medium text-[#171615]"
                >
                  Ciudad / Sector
                </label>
                <input
                  id="chk-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="h-12 w-full rounded-[3px] border border-[#CCC6BA] bg-white px-3.5 text-base text-[#171615] focus:border-[#9E1F28] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="chk-address"
                  className="mb-1.5 block text-sm font-medium text-[#171615]"
                >
                  Dirección de entrega
                </label>
                <input
                  id="chk-address"
                  type="text"
                  required
                  autoComplete="street-address"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Calle, edificio o referencia cercana"
                  className="h-12 w-full rounded-[3px] border border-[#CCC6BA] bg-white px-3.5 text-base text-[#171615] focus:border-[#9E1F28] focus:outline-none"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-[#171615]">
                  Método de pago
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'contra_entrega', label: 'Contra entrega' },
                      { id: 'transferencia', label: 'Transferencia RD' },
                    ] as const
                  ).map((method) => {
                    const active = form.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setForm({ ...form, paymentMethod: method.id })}
                        className={`h-11 rounded-[3px] border text-sm font-semibold transition-colors ${
                          active
                            ? 'border-[#171615] bg-[#171615] text-white'
                            : 'border-[#CCC6BA] bg-white text-[#4D4842] hover:border-[#171615]'
                        }`}
                      >
                        {method.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          ) : (
            <div className="flex flex-col items-center py-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-[3px] bg-[#9E1F28] text-white">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="mt-4 font-mono text-xs font-semibold text-[#9E1F28]">
                Orden {orderRef}
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold text-[#171615]">
                Pedido registrado
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5B564F]">
                Envía el resumen por WhatsApp para coordinar la hora exacta de despacho en{' '}
                {activeZone.label}.
              </p>

              <a
                href={buildWhatsappUrl(orderRef)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7E171F]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Confirmar por WhatsApp RD</span>
              </a>

              <button
                type="button"
                onClick={handleCloseAll}
                className="mt-3 text-sm font-medium text-[#5B564F] underline underline-offset-4 hover:text-[#171615]"
              >
                Seguir comprando
              </button>
            </div>
          )}
        </div>

        {/* Footer Totals & Actions */}
        {items.length > 0 && step !== 'confirmed' && (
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
                <span>Envío ({activeZone.label})</span>
                <span className="font-mono font-semibold tabular-nums text-[#171615]">
                  {shippingDop === 0 ? 'GRATIS' : formatDop(shippingDop)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#ECE7DE] pt-2.5 text-base font-bold text-[#171615]">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatDop(totalDop)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <div className="mt-4 space-y-2">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#7E171F] active:scale-[0.98]"
                >
                  <span>Continuar al envío</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={buildWhatsappUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-[3px] border border-[#CCC6BA] bg-white px-5 text-sm font-semibold text-[#171615] transition-colors hover:border-[#171615]"
                >
                  <MessageCircle className="h-4 w-4 text-[#9E1F28]" aria-hidden="true" />
                  <span>Pedir directo por WhatsApp</span>
                </a>
              </div>
            ) : (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="inline-flex h-12 items-center justify-center rounded-[3px] border border-[#CCC6BA] px-4 text-sm font-semibold text-[#171615] hover:border-[#171615]"
                >
                  Volver
                </button>
                <button
                  type="submit"
                  form="kinetix-checkout-form"
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-[3px] bg-[#9E1F28] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#7E171F]"
                >
                  <span>Confirmar pedido</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
