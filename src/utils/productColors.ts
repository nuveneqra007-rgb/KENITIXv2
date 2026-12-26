export interface ProductColorProfile {
  /** Muted packaging-matched pigment (WCAG readable on light surfaces) */
  dot: string;
  /** Ultra-subtle 4-6% concrete stone whisper tint for pedestals & hover */
  tint: string;
  /** Accessible dark text variant of the packaging hue */
  text: string;
}

const DEFAULT_PROFILE: ProductColorProfile = {
  dot: '#9E1F28',
  tint: '#EFECE5',
  text: '#7E171F',
};

/**
 * Curated muted pigment map calibrated to each real supplement's packaging
 * while preserving the calm Concreto Piedra (#F5F3EF) urban palette.
 */
export const PRODUCT_COLORS: Record<string, ProductColorProfile> = {
  'on-micronized-creatine': {
    dot: '#2D6A4F',
    tint: '#EAEFE8',
    text: '#23533D',
  },
  'muscletech-platinum-creatine': {
    dot: '#554B78',
    tint: '#EEEDF2',
    text: '#41395E',
  },
  'dymatize-creatine-creapure': {
    dot: '#345D80',
    tint: '#EBEFF3',
    text: '#284966',
  },
  'on-gold-standard-whey': {
    dot: '#9E1F28',
    tint: '#F2EBEA',
    text: '#7E171F',
  },
  'dymatize-iso100': {
    dot: '#285884',
    tint: '#EBF0F4',
    text: '#1E466A',
  },
  'isopure-zero-carb': {
    dot: '#8C3B4A',
    tint: '#F2EBED',
    text: '#6E2D3A',
  },
  'ghost-legend-v4': {
    dot: '#1B6E84',
    tint: '#EAF1F3',
    text: '#145566',
  },
  'cellucor-c4-original': {
    dot: '#9A7018',
    tint: '#F3EFE4',
    text: '#785610',
  },
  'on-gold-standard-pre': {
    dot: '#9B4D24',
    tint: '#F3EDE8',
    text: '#7B3C1B',
  },
  'now-magnesium-glycinate': {
    dot: '#A8572A',
    tint: '#F3EDE9',
    text: '#85421E',
  },
  'nordic-ultimate-omega': {
    dot: '#1D6475',
    tint: '#EAF0F2',
    text: '#164E5C',
  },
  'on-zma-recovery': {
    dot: '#355E47',
    tint: '#ECEFE9',
    text: '#274836',
  },
};

export function getProductColor(productId: string): ProductColorProfile {
  return PRODUCT_COLORS[productId] ?? DEFAULT_PROFILE;
}
