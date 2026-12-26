import type { ShippingZone, ShippingZoneId } from '../types/store';

export function formatDop(amount: number): string {
  const rounded = Math.round(amount);
  return `RD$${rounded.toLocaleString('en-US')}`;
}

export function formatDecimal(value: number, decimals = 1): string {
  return value.toFixed(decimals);
}

export const FREE_SHIPPING_THRESHOLD_DOP = 3500;
export const STANDARD_SHIPPING_DOP = 250;
export const WHATSAPP_PHONE = '18096314386';

export const SHIPPING_ZONES: ShippingZone[] = [
  {
    id: 'sdq',
    label: 'Gran Santo Domingo',
    cityDefault: 'Santo Domingo, DN',
    eta: '24 horas',
    method: 'Mensajero propio · Pago contra entrega',
    feeDop: 200,
    cashOnDelivery: true,
  },
  {
    id: 'cibao',
    label: 'Santiago & Cibao',
    cityDefault: 'Santiago de los Caballeros',
    eta: '24–48 horas',
    method: 'MetroPac / Caribe Tours asegurado',
    feeDop: 300,
    cashOnDelivery: false,
  },
  {
    id: 'este',
    label: 'Punta Cana & Este',
    cityDefault: 'Punta Cana / Bávaro',
    eta: '24–48 horas',
    method: 'Envío expreso asegurado',
    feeDop: 350,
    cashOnDelivery: false,
  },
  {
    id: 'interior',
    label: 'Sur & Resto del país',
    cityDefault: 'San Cristóbal / Baní / Barahona',
    eta: '24–48 horas',
    method: 'Caribe Tours / Expreso local',
    feeDop: 350,
    cashOnDelivery: false,
  },
];

export function getShippingZone(id: ShippingZoneId): ShippingZone {
  return SHIPPING_ZONES.find((zone) => zone.id === id) ?? SHIPPING_ZONES[0]!;
}
