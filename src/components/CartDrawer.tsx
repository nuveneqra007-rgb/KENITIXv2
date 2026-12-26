import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, CheckoutFormData } from '../types/store';
import {
  FREE_SHIPPING_THRESHOLD_DOP,
  STANDARD_SHIPPING_DOP,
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

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  phone: '',
  city: 'Santo Domingo, DN',
  address: '',
  paymentMethod: 'contra_entrega',
  notes: '',
};

const RD_CITIES = [
  'Santo Domingo, DN',
  'Santo Domingo Este / Norte / Oeste',
  'Santiago de los Caballeros',
  'Punta Cana / Bávaro',
  'La Romana',
  'San Pedro de Macorís',
  'La Vega / San Francisco',
  'Puerto Plata',
  'Otra provincia (MetroPac / Caribe Tours)',
] as const;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [checkoutMode, setCheckoutMode] = useState<'cart' | 'form' | 'confirmed'>('cart');
  const [formData, setFormData] = useState<CheckoutFormData>(INITIAL_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    totalDop: number;
    paymentLabel: string;
    whatsappUrl: string;
  } | null>(null);

  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
    if (rendered) {
      setClosing(true);
      const timer = window.setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 210);
      document.body.style.overflow = '';
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const summary = useMemo(() => {
    const subtotalDop = items.reduce((sum, item) => sum + item.unitPriceDop * item.quantity, 0);
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const distinctProducts = new Set(items.map((item) => item.productId)).size;
    const hasStackItems = items.some((item) => item.fromStack);

    let stackRate = 0;
    if (distinctProducts >= 3 || (hasStackItems && totalUnits >= 3)) {
      stackRate = 0.15;
    } else if (distinctProducts === 2 || (hasStackItems && totalUnits >= 2)) {
      stackRate = 0.1;
    }

    const stackDiscountDop = Math.round(subtotalDop * stackRate);
    const discountedSubtotal = subtotalDop - stackDiscountDop;
    const qualifiesFreeShipping =
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD_DOP || items.length === 0;
    const shippingDop = qualifiesFreeShipping ? 0 : STANDARD_SHIPPING_DOP;
    const finalTotalDop = discountedSubtotal + shippingDop;
    const remainingForFreeShipping = Math.max(
      0,
      FREE_SHIPPING_THRESHOLD_DOP - discountedSubtotal
    );
    const shippingProgress = Math.min(
      100,
      Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD_DOP) * 100)
    );

    return {
      subtotalDop,
      totalUnits,
      stackRate,
      stackDiscountDop,
      qualifiesFreeShipping,
      shippingDop,
      finalTotalDop,
      remainingForFreeShipping,
      shippingProgress,
    };
  }, [items]);

  const buildWhatsAppUrl = (orderCode?: string): string => {
    const lines: string[] = [
      'Hola KINETIX, quiero confirmar mi pedido:',
      ...(orderCode ? [`Referencia web: ${orderCode}`] : []),
      '',
      ...items.map(
        (item) =>
          `- ${item.quantity}x ${item.name} (${item.sizeLabel}, ${item.flavor}) — ${formatDop(
            item.unitPriceDop * item.quantity
          )}`
      ),
      '',
      `Subtotal: ${formatDop(summary.subtotalDop)}`,
    ];

    if (summary.stackDiscountDop > 0) {
      lines.push(
        `Descuento Combo (-${Math.round(summary.stackRate * 100)}%): -${formatDop(
          summary.stackDiscountDop
        )}`
      );
    }

    lines.push(
      `Envío RD: ${summary.shippingDop === 0 ? 'Gratis' : formatDop(summary.shippingDop)}`,
      `Total a pagar: ${formatDop(summary.finalTotalDop)}`
    );

    if (formData.fullName.trim()) {
      lines.push(
        '',
        `Cliente: ${formData.fullName.trim()}`,
        `Teléfono: ${formData.phone.trim() || 'No indicado'}`,
        `Ciudad: ${formData.city}`,
        `Dirección: ${formData.address.trim() || 'A coordinar'}`,
        `Pago: ${
          formData.paymentMethod === 'contra_entrega'
            ? 'Pago contra entrega'
            : 'Transferencia bancaria (Popular / BHD / Banreservas)'
        }`
      );
    }

    return `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const whatsappDirectUrl = buildWhatsAppUrl();

  const handleCheckoutSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setFormError('Completa tu nombre, teléfono y dirección de entrega.');
      return;
    }

    setFormError(null);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `KX-2026-${randomSuffix}`;
    const paymentLabel =
      formData.paymentMethod === 'contra_entrega'
        ? 'Pago contra entrega'
        : 'Transferencia bancaria';

    setConfirmedOrder({
      orderNumber,
      totalDop: summary.finalTotalDop,
      paymentLabel,
      whatsappUrl: buildWhatsAppUrl(orderNumber),
    });
    onClearCart();
    setCheckoutMode('confirmed');
  };

  if (!rendered) return null;

  return (
    <div
      className={`${closing ? 'kx-fade-out' : 'kx-fade-in'} fixed inset-0 z-50 flex justify-end bg-[#141414]/65 backdrop-blur-xs`}
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras KINETIX"
      onClick={onClose}
    >
      <div
        className={`${closing ? 'kx-slide-out-right' : 'kx-slide-in-right'} flex h-[100dvh] w-full max-w-[440px] flex-col border-l border-[#DDD9D0] bg-white shadow-2xl`}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#ECE8DF] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#EA580C]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#141414]">
              {checkoutMode === 'confirmed'
                ? 'Pedido confirmado'
                : checkoutMode === 'form'
                  ? 'Datos de entrega en RD'
                  : 'Tu bolsa'}
            </h2>
            {checkoutMode !== 'confirmed' && (
              <span className="font-mono text-xs font-semibold tabular-nums text-[#5E5B56]">
                ({summary.totalUnits})
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              if (checkoutMode === 'confirmed') {
                setCheckoutMode('cart');
                setConfirmedOrder(null);
              }
              onClose();
            }}
            aria-label="Cerrar bolsa"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD9D0] text-[#141414] hover:bg-[#F4F3EF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div className="border-b border-[#ECE8DF] bg-[#F4F3EF] px-5 py-3.5 sm:px-6">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#141414]">
                <Truck className="h-3.5 w-3.5 text-[#EA580C]" aria-hidden="true" />
                {summary.qualifiesFreeShipping ? (
                  <span className="font-semibold text-[#EA580C]">Envío gratis desbloqueado</span>
                ) : (
                  <span>
                    Te faltan{' '}
                    <strong className="font-mono tabular-nums">
                      {formatDop(summary.remainingForFreeShipping)}
                    </strong>{' '}
                    para envío gratis
                  </span>
                )}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[#5E5B56]">
                {summary.shippingProgress}%
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#DDD9D0]">
              <div
                style={{ width: `${summary.shippingProgress}%` }}
                className="h-full rounded-full bg-[#EA580C] transition-[width] duration-300"
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {checkoutMode === 'confirmed' && confirmedOrder ? (
            <div className="py-6">
              <div className="flex items-center gap-3 text-[#EA580C]">
                <CheckCircle2 className="h-6 w-6 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-mono text-xs font-bold tabular-nums">
                    Orden {confirmedOrder.orderNumber}
                  </p>
                  <h3 className="text-lg font-bold text-[#141414]">Pedido registrado</h3>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#5E5B56]">
                Envía tu referencia por WhatsApp para coordinar la entrega con{' '}
                <strong className="text-[#141414]">{confirmedOrder.paymentLabel}</strong>.
              </p>
              <div className="mt-6 space-y-3">
                <a
                  href={confirmedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#EA580C] px-5 text-sm font-semibold text-white hover:bg-[#C2410C]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Confirmar por WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutMode('cart');
                    setConfirmedOrder(null);
                    onClose();
                  }}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#DDD9D0] text-sm font-semibold text-[#141414] hover:bg-[#F4F3EF]"
                >
                  Seguir explorando
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <ShoppingBag className="h-8 w-8 text-[#8C877E]" aria-hidden="true" />
              <p className="mt-4 text-base font-bold text-[#141414]">Tu bolsa está vacía</p>
              <p className="mt-1.5 max-w-[26ch] text-sm text-[#5E5B56]">
                Agrega productos del catálogo o elige un combo para ahorrar hasta 15%.
              </p>
              <a
                href="#catalogo"
                onClick={onClose}
                className="mt-6 inline-flex h-10 items-center rounded-full bg-[#EA580C] px-5 text-xs font-bold text-white hover:bg-[#C2410C]"
              >
                Ver catálogo
              </a>
            </div>
          ) : checkoutMode === 'form' ? (
            <form id="kinetix-pro-checkout" onSubmit={handleCheckoutSubmit} className="space-y-4">
              <button
                type="button"
                onClick={() => setCheckoutMode('cart')}
                className="text-xs font-semibold text-[#EA580C] underline underline-offset-4"
              >
                ← Volver a tu bolsa
              </button>

              <div>
                <label htmlFor="pro-name" className="block text-xs font-bold text-[#141414]">
                  Nombre completo *
                </label>
                <input
                  id="pro-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Ej. Rafael Mendoza"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DDD9D0] px-3 text-base text-[#141414] focus:border-[#EA580C] focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="pro-phone" className="block text-xs font-bold text-[#141414]">
                  Teléfono / WhatsApp (RD) *
                </label>
                <input
                  id="pro-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="Ej. 809-555-0192"
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DDD9D0] px-3 font-mono text-base text-[#141414] focus:border-[#EA580C] focus:outline-none sm:h-10 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="pro-city" className="block text-xs font-bold text-[#141414]">
                  Ciudad / Provincia
                </label>
                <select
                  id="pro-city"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#DDD9D0] bg-white px-3 text-base text-[#141414] focus:border-[#EA580C] focus:outline-none sm:h-10 sm:text-sm"
                >
                  {RD_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pro-address" className="block text-xs font-bold text-[#141414]">
                  Sector y dirección *
                </label>
                <textarea
                  id="pro-address"
                  rows={2}
                  autoComplete="street-address"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Ej. Piantini, Calle Roberto Pastoriza #112"
                  className="mt-1.5 w-full rounded-lg border border-[#DDD9D0] p-3 text-base text-[#141414] focus:border-[#EA580C] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-[#141414]">Método de pago</span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'contra_entrega', label: 'Contra entrega' },
                      { id: 'transferencia', label: 'Transferencia RD' },
                    ] as const
                  ).map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, paymentMethod: method.id })}
                      className={`h-10 rounded-lg border text-xs font-semibold transition-colors ${
                        formData.paymentMethod === method.id
                          ? 'border-[#EA580C] bg-[#EA580C]/10 text-[#EA580C]'
                          : 'border-[#DDD9D0] text-[#5E5B56] hover:text-[#141414]'
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {formError}
                </p>
              )}
            </form>
          ) : (
            <ul className="divide-y divide-[#ECE8DF]">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                  <ProductVisual
                    src={item.image}
                    alt={item.name}
                    label={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl bg-[#E9E6DF]/70 p-1.5"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold leading-snug text-[#141414]">{item.name}</p>
                        <p className="mt-0.5 font-mono text-xs text-[#5E5B56]">
                          {item.sizeLabel} · {item.flavor}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Eliminar ${item.name}`}
                        className="p-1 text-[#8C877E] hover:text-[#EA580C]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#DDD9D0]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label={`Disminuir cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#141414] hover:bg-[#F4F3EF]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs font-bold tabular-nums text-[#141414]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label={`Aumentar cantidad de ${item.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center text-[#141414] hover:bg-[#F4F3EF]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="font-mono text-sm font-bold tabular-nums text-[#141414]">
                        {formatDop(item.unitPriceDop * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Sticky Footer */}
        {items.length > 0 && checkoutMode !== 'confirmed' && (
          <div
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
            className="border-t border-[#ECE8DF] bg-[#F4F3EF] px-5 pt-4 sm:px-6 sm:pt-5"
          >
            <dl className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-[#5E5B56]">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatDop(summary.subtotalDop)}</dd>
              </div>
              {summary.stackDiscountDop > 0 && (
                <div className="flex justify-between font-bold text-[#EA580C]">
                  <dt>Descuento Combo (−{Math.round(summary.stackRate * 100)}%)</dt>
                  <dd className="font-mono tabular-nums">−{formatDop(summary.stackDiscountDop)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#5E5B56]">
                <dt>Envío en RD</dt>
                <dd className="font-mono font-semibold text-[#141414]">
                  {summary.shippingDop === 0 ? 'Gratis' : formatDop(summary.shippingDop)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#DDD9D0] pt-2.5">
                <dt className="font-bold text-[#141414]">Total estimado</dt>
                <dd className="font-mono text-lg font-bold tabular-nums text-[#141414]">
                  {formatDop(summary.finalTotalDop)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 space-y-2.5">
              {checkoutMode === 'form' ? (
                <button
                  type="submit"
                  form="kinetix-pro-checkout"
                  className="flex h-11 w-full items-center justify-center rounded-full bg-[#141414] px-4 text-xs font-bold text-white uppercase hover:bg-[#292929]"
                >
                  Confirmar pedido ({formatDop(summary.finalTotalDop)})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCheckoutMode('form')}
                  className="flex h-11 w-full items-center justify-center rounded-full border border-[#141414] bg-white px-4 text-xs font-bold text-[#141414] uppercase hover:bg-[#141414] hover:text-white"
                >
                  Checkout rápido (Contra entrega / Transferencia)
                </button>
              )}

              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#EA580C] px-4 text-xs font-bold text-white uppercase hover:bg-[#C2410C]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Pedir directo por WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
