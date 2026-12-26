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
