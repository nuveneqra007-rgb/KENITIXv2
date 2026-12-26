import type { FaqItem, Product } from '../types/store';

export const PRODUCTS: Product[] = [
  // ── CREATINAS MONOHIDRATADAS (3) ──────────────────────────────────────────────
  {
    id: 'on-micronized-creatine',
    sku: 'ON-CR-300',
    name: 'Optimum Nutrition Micronized Creatine',
    subtitle: '100% Creatina Monohidratada Micronizada · 5 g por servicio',
    category: 'Creatina',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '5 g Creatina Pura · Micronizada',
    shortDescription:
      'La creatina monohidratada más vendida del mundo. Polvo micronizado de rápida disolución para fuerza explosiva, potencia y volumen muscular.',
    image: '/images/real/on-creatine.png',
    servingSize: '5 g (1 cucharadita colmada)',
    usageProtocol:
      'Mezclar 5 g diarios en agua fría o junto a tu batido de proteína. Uso constante todos los días.',
    macros: [
      { label: 'Creatina Monohidratada', value: '5,000 mg' },
      { label: 'Calorías / Azúcar', value: '0 kcal / 0 g' },
      { label: 'Tipo', value: 'Micronizada' },
      { label: 'Marca', value: 'Optimum Nutrition' },
    ],
    ingredients: ['100% Creatina Monohidratada Micronizada'],
    flavors: ['Sin Sabor'],
    stackRole: 'creatine',
    isFlagship: true,
    variants: [
      { id: 'on-cr-300', sizeLabel: '300g', grams: 300, servings: 60, priceDop: 1850, stock: 24 },
      { id: 'on-cr-600', sizeLabel: '600g', grams: 600, servings: 120, priceDop: 3150, stock: 16 },
      { id: 'on-cr-1200', sizeLabel: '1.2kg', grams: 1200, servings: 240, priceDop: 5450, stock: 8 },
    ],
  },
  {
    id: 'muscletech-platinum-creatine',
    sku: 'MT-PLAT-CR',
    name: 'MuscleTech Platinum 100% Creatine',
    subtitle: 'Monohidrato ultra-puro HPLC · Máxima absorción',
    category: 'Creatina',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '5 g Creatina · Ultra Pura',
    shortDescription:
      'Creatina monohidratada micronizada de MuscleTech sin sabor ni rellenos. Ideal para ganar fuerza real en levantamientos pesados.',
    image: '/images/real/muscletech-creatine.webp',
    servingSize: '5 g (1 scoop)',
    usageProtocol:
      'Tomar 1 scoop diario con 250 ml de agua o jugo. Apta para combinar con cualquier proteína o pre-entreno.',
    macros: [
      { label: 'Creatina Monohidratada', value: '5,000 mg' },
      { label: 'Carbohidratos', value: '0 g' },
      { label: 'Rellenos / Azúcar', value: '0 g' },
      { label: 'Marca', value: 'MuscleTech' },
    ],
    ingredients: ['100% Creatina Monohidratada Micronizada'],
    flavors: ['Sin Sabor'],
    stackRole: 'creatine',
    variants: [
      { id: 'mt-cr-250', sizeLabel: '250g', grams: 250, servings: 50, priceDop: 1550, stock: 20 },
      { id: 'mt-cr-400', sizeLabel: '400g', grams: 400, servings: 80, priceDop: 2250, stock: 14 },
    ],
  },
  {
    id: 'dymatize-creatine-creapure',
    sku: 'DYM-CR-300',
    name: 'Dymatize Creatine Monohydrate',
    subtitle: 'Sello alemán Creapure® · Sin gluten ni rellenos',
    category: 'Creatina',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: 'Creapure® Alemania · 100% Pura',
    shortDescription:
      'Creatina monohidratada con materia prima alemana Creapure® probada contra sustancias prohibidas. Disolución limpia y excelente tolerancia digestiva.',
    image: '/images/real/dymatize-creatine.jpg',
    servingSize: '3.4 g – 5 g diarios',
    usageProtocol:
      'Disolver 1 medida diaria en agua o bebida post-entreno. Sin saborizantes añadidos.',
    macros: [
      { label: 'Creatina Monohidratada', value: '100% Creapure®' },
      { label: 'Gluten / Lactosa', value: 'Libre' },
      { label: 'Origen', value: 'Alemania' },
      { label: 'Marca', value: 'Dymatize' },
    ],
    ingredients: ['100% Creatina Monohidratada Creapure®'],
    flavors: ['Sin Sabor'],
    stackRole: 'creatine',
    variants: [
      { id: 'dym-cr-300', sizeLabel: '300g', grams: 300, servings: 88, priceDop: 1950, stock: 18 },
      { id: 'dym-cr-500', sizeLabel: '500g', grams: 500, servings: 147, priceDop: 2890, stock: 11 },
    ],
  },

  // ── PROTEÍNAS (3) ─────────────────────────────────────────────────────────────
  {
    id: 'on-gold-standard-whey',
    sku: 'ON-GSW-5LB',
    name: 'ON Gold Standard 100% Whey',
    subtitle: '24 g Proteína · 5.5 g BCAAs · Aislado + Concentrado',
    category: 'Proteína',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '24 g Proteína · 5.5 g BCAA',
    shortDescription:
      'La proteína whey estándar de oro a nivel mundial. Mezcla instantánea, sabor premium y rápida absorción post-entrenamiento.',
    image: '/images/real/on-gold-whey.png',
    servingSize: '31 g (1 scoop)',
    usageProtocol:
      'Mezclar 1 scoop en 250 ml de agua fría o leche después de entrenar o como merienda alta en proteína.',
    macros: [
      { label: 'Proteína por Scoop', value: '24 g' },
      { label: 'BCAAs Naturales', value: '5.5 g' },
      { label: 'Calorías', value: '120 kcal' },
      { label: 'Azúcar', value: '1 g' },
    ],
    ingredients: [
      'Aislado de Proteína de Suero (WPI)',
      'Concentrado de Proteína de Suero',
      'Péptidos de Suero Hidrolizados',
      'Cacao / Saborizante Natural',
    ],
    flavors: ['Double Rich Chocolate', 'Vanilla Ice Cream', 'Cookies & Cream'],
    stackRole: 'recovery',
    variants: [
      { id: 'on-gsw-2lb', sizeLabel: '2 lb', grams: 907, servings: 29, priceDop: 3450, stock: 19 },
      { id: 'on-gsw-5lb', sizeLabel: '5 lb', grams: 2270, servings: 73, priceDop: 6850, stock: 12 },
    ],
  },
  {
    id: 'dymatize-iso100',
    sku: 'DYM-ISO-5LB',
    name: 'Dymatize ISO100 Hydrolyzed',
    subtitle: '25 g Aislado Hidrolizado · <1 g Azúcar · Ultra rápida',
    category: 'Proteína',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '25 g Proteína · Hidrolizada',
    shortDescription:
      'Proteína 100% aislada e hidrolizada para digestión ultra ligera sin inflamación. Ideal para definición muscular y personas sensibles a la lactosa.',
    image: '/images/real/dymatize-iso100.png',
    servingSize: '30 g (1 scoop)',
    usageProtocol:
      'Mezclar 1 scoop en 200–250 ml de agua fría inmediatamente al finalizar tu sesión.',
    macros: [
      { label: 'Proteína Hidrolizada', value: '25 g' },
      { label: 'BCAAs / Leucina', value: '5.5 g / 2.7 g' },
      { label: 'Carbohidratos', value: '< 1 g' },
      { label: 'Calorías', value: '110 kcal' },
    ],
    ingredients: [
      'Aislado de Proteína de Suero Hidrolizado',
      'Aislado de Proteína de Suero',
      'Saborizantes Naturales y Artificiales',
    ],
    flavors: ['Gourmet Chocolate', 'Fruity Pebbles', 'Gourmet Vanilla'],
    stackRole: 'recovery',
    variants: [
      { id: 'iso-16lb', sizeLabel: '1.6 lb', grams: 725, servings: 24, priceDop: 3650, stock: 15 },
      { id: 'iso-5lb', sizeLabel: '5 lb', grams: 2270, servings: 71, priceDop: 7850, stock: 9 },
    ],
  },
  {
    id: 'isopure-zero-carb',
    sku: 'ISO-ZC-3LB',
    name: 'Isopure Zero Carb 100% Whey',
    subtitle: '25 g Proteína · 0 g Carbohidratos · 0 g Azúcar',
    category: 'Proteína',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '25 g Proteína · 0 g Carbs',
    shortDescription:
      'Aislado puro de suero sin carbohidratos, sin lactosa y enriquecido con vitaminas y minerales. Favorita para dietas estrictas y definición.',
    image: '/images/real/isopure-zero-carb.png',
    servingSize: '31 g (1 scoop)',
    usageProtocol:
      'Agitar 1 scoop en 250 ml de agua fría. Se disuelve al instante sin dejar grumos.',
    macros: [
      { label: 'Proteína Aislada', value: '25 g' },
      { label: 'Carbohidratos', value: '0 g' },
      { label: 'Azúcar', value: '0 g' },
      { label: 'Calorías', value: '100 kcal' },
    ],
    ingredients: [
      '100% Aislado de Proteína de Suero',
      'Complejo de Vitaminas y Minerales',
      'Sin Gluten ni Lactosa',
    ],
    flavors: ['Strawberries & Cream', 'Creamy Vanilla', 'Sin Sabor'],
    stackRole: 'recovery',
    variants: [
      { id: 'isopure-1lb', sizeLabel: '1 lb', grams: 454, servings: 15, priceDop: 2450, stock: 16 },
      { id: 'isopure-3lb', sizeLabel: '3 lb', grams: 1360, servings: 44, priceDop: 5650, stock: 10 },
    ],
  },

  // ── PRE-ENTRENOS (3) ──────────────────────────────────────────────────────────
  {
    id: 'ghost-legend-v4',
    sku: 'GHOST-LEG-V4',
    name: 'Ghost Legend V4 Pre-Workout',
    subtitle: 'Fórmula transparente premium · 6 g L-Citrulina · 300 mg Cafeína',
    category: 'Pre-entreno',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '6 g L-Citrulina · 300 mg Cafeína',
    shortDescription:
      'Uno de los pre-entrenos mejor valorados por atletas: etiquetas 100% transparentes, bombeo muscular intenso y enfoque mental sostenido.',
    image: '/images/real/ghost-legend.webp',
    servingSize: '16.5 g (1 scoop)',
    usageProtocol:
      'Tomar 1 scoop en 300 ml de agua fría 20–30 minutos antes de entrenar.',
    macros: [
      { label: 'L-Citrulina', value: '6,000 mg' },
      { label: 'Beta-Alanina', value: '3,200 mg' },
      { label: 'Cafeína Natural', value: '300 mg' },
      { label: 'L-Tirosina', value: '1,000 mg' },
    ],
    ingredients: [
      'L-Citrulina',
      'Beta-Alanina',
      'L-Tirosina',
      'Cafeína Natural',
      'Alpha-GPC',
    ],
    flavors: ['Sonic Ocean Water', 'Blue Raspberry', 'Sour Watermelon'],
    stackRole: 'performance',
    variants: [
      { id: 'ghost-30', sizeLabel: '30 serv', grams: 495, servings: 30, priceDop: 2950, stock: 14 },
    ],
  },
  {
    id: 'cellucor-c4-original',
    sku: 'C4-ORIG-30',
    name: 'Cellucor C4 Original Pre-Workout',
    subtitle: 'Energía explosiva · CarnoSyn® Beta-Alanina · 150 mg Cafeína',
    category: 'Pre-entreno',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '150 mg Cafeína · CarnoSyn®',
    shortDescription:
      'El pre-entreno clásico más popular para principiantes e intermedios. Energía limpia sin sobreestimular y gran resistencia en cada serie.',
    image: '/images/real/c4-original.png',
    servingSize: '6.5 g (1 scoop)',
    usageProtocol:
      'Mezclar 1 scoop con 200 ml de agua fría 20–30 minutos antes de iniciar tu entrenamiento.',
    macros: [
      { label: 'Cafeína Anhidra', value: '150 mg' },
      { label: 'Beta-Alanina CarnoSyn®', value: '1,600 mg' },
      { label: 'Creatina Nitrato (NO3-T®)', value: '1,000 mg' },
      { label: 'Azúcar', value: '0 g' },
    ],
    ingredients: [
      'CarnoSyn® Beta-Alanina',
      'Creatina Nitrato (NO3-T®)',
      'Arginina AKG',
      'Cafeína Anhidra',
    ],
    flavors: ['Watermelon', 'Fruit Punch', 'Icy Blue Razz'],
    stackRole: 'performance',
    variants: [
      { id: 'c4-30', sizeLabel: '30 serv', grams: 195, servings: 30, priceDop: 2150, stock: 22 },
      { id: 'c4-60', sizeLabel: '60 serv', grams: 390, servings: 60, priceDop: 3450, stock: 13 },
    ],
  },
  {
    id: 'on-gold-standard-pre',
    sku: 'ON-GSPW-30',
    name: 'ON Gold Standard Pre-Workout',
    subtitle: '175 mg Cafeína natural · 3 g Creatina · 1.5 g Beta-Alanina',
    category: 'Pre-entreno',
    batchCode: 'ORIGINAL SELLADO',
    puritySpec: '175 mg Cafeína · 3 g Creatina',
    shortDescription:
      'Pre-entreno equilibrado de Optimum Nutrition con cafeína de fuentes naturales, creatina y vitaminas B para entrenar fuerte sin bajón posterior.',
    image: '/images/real/on-gold-preworkout.jpg',
    servingSize: '10 g (1 scoop)',
    usageProtocol:
      'Disolver 1 scoop en 250 ml de agua fría 15–30 minutos antes del entrenamiento.',
    macros: [
      { label: 'Cafeína Natural', value: '175 mg' },
      { label: 'Creatina Monohidratada', value: '3,000 mg' },
      { label: 'Beta-Alanina', value: '1,500 mg' },
      { label: 'L-Citrulina', value: '750 mg' },
    ],
    ingredients: [
      'Creatina Monohidratada',
      'Beta-Alanina CarnoSyn®',
      'L-Citrulina',
      'Cafeína Natural',
      'Vitaminas B6 y B12',
    ],
    flavors: ['Fruit Punch', 'Green Apple', 'Blueberry Lemonade'],
    stackRole: 'performance',
    variants: [
      { id: 'on-pre-30', sizeLabel: '30 serv', grams: 300, servings: 30, priceDop: 2490, stock: 17 },
    ],
  },

  // ── RECUPERACIÓN RÁPIDA (PASTILLAS RECOMENDADAS POR NUTRICIONISTAS) (3) ──────
  {
    id: 'now-magnesium-glycinate',
    sku: 'NOW-MG-60',
    name: 'NOW Bisglicinato de Magnesio',
    subtitle: 'Cápsulas vegetales + BioPerine® · Relajación muscular y sueño',
    category: 'Recuperación',
    batchCode: 'RECOMENDADO',
    puritySpec: '200 mg Quelado · Alta Absorción',
    shortDescription:
      'Bisglicinato de magnesio altamente absorbible recomendado por nutricionistas para aliviar calambres, relajar el sistema nervioso y mejorar el sueño profundo.',
    image: '/images/real/now-magnesium-glycinate.jpg',
    servingSize: '2 cápsulas vegetales',
    usageProtocol:
      'Tomar 2 cápsulas 30–60 minutos antes de dormir con un vaso de agua.',
    macros: [
      { label: 'Magnesio Bisglicinato', value: '200 mg' },
      { label: 'BioPerine® (Absorción)', value: '5 mg' },
      { label: 'Formato', value: 'Cápsulas vegetales' },
      { label: 'Marca', value: 'NOW Foods' },
    ],
    ingredients: ['Bisglicinato de Magnesio Quelado', 'Extracto de Pimienta Negra BioPerine®'],
    flavors: ['Cápsulas'],
    stackRole: 'recovery',
    variants: [
      { id: 'now-mg-60', sizeLabel: '60 caps', grams: 60, servings: 30, priceDop: 1450, stock: 25 },
      { id: 'now-mg-120', sizeLabel: '120 caps', grams: 120, servings: 60, priceDop: 2450, stock: 15 },
    ],
  },
  {
    id: 'nordic-ultimate-omega',
    sku: 'NOR-OM3-120',
    name: 'Nordic Naturals Ultimate Omega',
    subtitle: '1,280 mg Omega-3 EPA/DHA · Antiinflamatorio y articulaciones',
    category: 'Recuperación',
    batchCode: 'RECOMENDADO',
    puritySpec: '1,280 mg Omega-3 · Grado Clínico',
    shortDescription:
      'El Omega-3 #1 recomendado por nutricionistas deportivos. Reduce la inflamación post-entreno, acelera la recuperación articular y protege la salud cardiovascular.',
    image: '/images/real/nordic-omega3.jpg',
    servingSize: '2 cápsulas blandas (softgels)',
    usageProtocol:
      'Tomar 2 softgels al día junto con la comida principal. Sin regusto a pescado (sabor limón suave).',
    macros: [
      { label: 'Omega-3 Totales', value: '1,280 mg' },
      { label: 'EPA / DHA', value: '650 mg / 450 mg' },
      { label: 'Formato', value: 'Softgels sabor limón' },
      { label: 'Marca', value: 'Nordic Naturals' },
    ],
    ingredients: ['Aceite de Pescado Purificado de Aguas Profundas', 'Aceite Natural de Limón'],
    flavors: ['Limón Suave'],
    stackRole: 'recovery',
    variants: [
      { id: 'nor-60', sizeLabel: '60 caps', grams: 60, servings: 30, priceDop: 2150, stock: 18 },
      { id: 'nor-120', sizeLabel: '120 caps', grams: 120, servings: 60, priceDop: 3650, stock: 12 },
    ],
  },
  {
    id: 'on-zma-recovery',
    sku: 'ON-ZMA-90',
    name: 'Optimum Nutrition ZMA',
    subtitle: 'Zinc + Magnesio + Vitamina B6 · Recuperación muscular nocturna',
    category: 'Recuperación',
    batchCode: 'RECOMENDADO',
    puritySpec: 'Zinc + Magnesio + B6 · Nocturno',
    shortDescription:
      'Combinación sinérgica en cápsulas recomendada por nutricionistas y preparadores para optimizar la reparación muscular durante el descanso nocturno.',
    image: '/images/real/on-zma.png',
    servingSize: '3 cápsulas (hombres) / 2 cápsulas (mujeres)',
    usageProtocol:
      'Tomar 30–60 minutos antes de acostarse, preferiblemente con el estómago vacío.',
    macros: [
      { label: 'Zinc (Aspartato)', value: '30 mg' },
      { label: 'Magnesio (Aspartato)', value: '450 mg' },
      { label: 'Vitamina B6', value: '10.5 mg' },
      { label: 'Marca', value: 'Optimum Nutrition' },
    ],
    ingredients: ['Aspartato de Magnesio', 'Monometionina y Aspartato de Zinc', 'Vitamina B6'],
    flavors: ['Cápsulas'],
    stackRole: 'recovery',
    variants: [
      { id: 'on-zma-90', sizeLabel: '90 caps', grams: 90, servings: 30, priceDop: 1650, stock: 21 },
      { id: 'on-zma-180', sizeLabel: '180 caps', grams: 180, servings: 60, priceDop: 2790, stock: 11 },
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: '¿Los suplementos son 100% originales y sellados de fábrica?',
    answer:
      'Sí. Todos nuestros productos (Optimum Nutrition, Dymatize, MuscleTech, Cellucor, Ghost, NOW y Nordic Naturals) se importan directamente con sello térmico intacto y fecha de vencimiento vigente.',
  },
  {
    id: 'faq-2',
    question: '¿Cómo funcionan los envíos y el pago contra entrega en República Dominicana?',
    answer:
      'En el Gran Santo Domingo entregamos en 24 horas con pago contra entrega en efectivo o transferencia (Popular, BHD, Banreservas). Al interior enviamos por MetroPac o Caribe Tours en 24–48 horas. Pedidos desde RD$3,500 tienen envío gratis.',
  },
  {
    id: 'faq-3',
    question: '¿Puedo combinar Creatina con Proteína y Pre-entreno el mismo día?',
    answer:
      'Sí. Puedes tomar tu pre-entreno 20–30 minutos antes de entrenar y mezclar tu creatina junto a tu batido de proteína después de la sesión. Al llevar 2 productos ahorras 10% y con 3 productos ahorras 15% automático.',
  },
  {
    id: 'faq-4',
    question: '¿Qué pastillas recomiendan para recuperarme más rápido y dormir mejor?',
    answer:
      'Los nutricionistas deportivos recomiendan Bisglicinato de Magnesio o ZMA antes de dormir para relajar la musculatura y mejorar el sueño profundo, junto con Omega-3 de alta concentración (EPA/DHA) para reducir la inflamación muscular y articular.',
  },
];
