import type { Expense, IconSetId } from '../types';

export interface IconConceptItem {
  key: string;
  name: string;
}

export interface IconCategoryGroup {
  category: string;
  items: IconConceptItem[];
}

export const ICON_CATEGORIES: IconCategoryGroup[] = [
  {
    category: 'Wohnen & Haus',
    items: [
      { key: 'home', name: 'Miete / Haus' },
      { key: 'city', name: 'Wohnung / Gebäude' },
      { key: 'key', name: 'Schlüssel / Kaution' },
      { key: 'bed', name: 'Möbel / Schlafzimmer' },
      { key: 'bath', name: 'Bad / Sanitär' },
    ],
  },
  {
    category: 'Energie & Nebenkosten',
    items: [
      { key: 'bolt', name: 'Strom / Energie' },
      { key: 'fire', name: 'Gas / Heizung' },
      { key: 'water', name: 'Wasser / Abwasser' },
      { key: 'trash', name: 'Müll / Abfall' },
    ],
  },
  {
    category: 'Internet, Tech & Medien',
    items: [
      { key: 'wifi', name: 'WLAN / Router' },
      { key: 'tv', name: 'Fernseher / Rundfunk' },
      { key: 'laptop', name: 'Laptop / PC' },
      { key: 'phone', name: 'Smartphone / Handy' },
      { key: 'devices', name: 'Geräte / Smart Home' },
      { key: 'server', name: 'Server / Cloud' },
    ],
  },
  {
    category: 'Streaming & Abos',
    items: [
      { key: 'play', name: 'Streaming / Filme' },
      { key: 'music', name: 'Musik / Spotify' },
      { key: 'gaming', name: 'Gaming / Konsole' },
      { key: 'movie', name: 'Kino / Serien' },
      { key: 'fitness', name: 'Fitnessstudio / Sport' },
    ],
  },
  {
    category: 'Haushalt & Lebensmittel',
    items: [
      { key: 'groceries', name: 'Einkauf / Supermarkt' },
      { key: 'coffee', name: 'Kaffee / Café' },
      { key: 'food', name: 'Restaurant / Essen' },
      { key: 'pet', name: 'Haustier / Tierarzt' },
      { key: 'drugstore', name: 'Drogerie / Haushalt' },
    ],
  },
  {
    category: 'Mobilität & Verkehr',
    items: [
      { key: 'car', name: 'Auto / KFZ' },
      { key: 'fuel', name: 'Tanken / Sprit' },
      { key: 'transit', name: 'ÖPNV / Bahn' },
      { key: 'bike', name: 'Fahrrad / E-Bike' },
    ],
  },
  {
    category: 'Versicherung & Finanzen',
    items: [
      { key: 'insurance', name: 'Versicherung / Schutz' },
      { key: 'savings', name: 'Rücklage / Sparen' },
      { key: 'creditcard', name: 'Bank / Kreditkarte' },
      { key: 'bill', name: 'Vertrag / Rechnung' },
      { key: 'health', name: 'Gesundheit / Kasse' },
    ],
  },
];

// Mapping aller Konzepte für die 4 konsistenten Icon-Sets
export const ICON_SET_MAPPINGS: Record<IconSetId, Record<string, string>> = {
  solar: {
    home: 'solar:home-2-bold-duotone',
    city: 'solar:city-bold-duotone',
    key: 'solar:key-bold-duotone',
    bed: 'solar:bed-bold-duotone',
    bath: 'solar:bath-bold-duotone',
    bolt: 'solar:bolt-bold-duotone',
    fire: 'solar:fire-bold-duotone',
    water: 'solar:waterdrop-bold-duotone',
    trash: 'solar:trash-bin-trash-bold-duotone',
    wifi: 'solar:wi-fi-router-bold-duotone',
    tv: 'solar:monitor-bold-duotone',
    laptop: 'solar:laptop-bold-duotone',
    phone: 'solar:smartphone-bold-duotone',
    devices: 'solar:devices-bold-duotone',
    server: 'solar:server-bold-duotone',
    play: 'solar:play-circle-bold-duotone',
    music: 'solar:music-note-2-bold-duotone',
    gaming: 'solar:gamepad-bold-duotone',
    movie: 'solar:clapperboard-play-bold-duotone',
    fitness: 'solar:dumbbell-bold-duotone',
    groceries: 'solar:cart-large-2-bold-duotone',
    coffee: 'solar:cup-hot-bold-duotone',
    food: 'solar:chef-hat-bold-duotone',
    pet: 'solar:paw-bold-duotone',
    drugstore: 'solar:bag-3-bold-duotone',
    car: 'solar:car-bold-duotone',
    fuel: 'solar:gas-station-bold-duotone',
    transit: 'solar:bus-bold-duotone',
    bike: 'solar:bicycling-bold-duotone',
    insurance: 'solar:shield-check-bold-duotone',
    savings: 'solar:wallet-money-bold-duotone',
    creditcard: 'solar:card-bold-duotone',
    bill: 'solar:bill-list-bold-duotone',
    health: 'solar:heart-pulse-bold-duotone',
  },
  phosphor: {
    home: 'ph:house-duotone',
    city: 'ph:buildings-duotone',
    key: 'ph:key-duotone',
    bed: 'ph:bed-duotone',
    bath: 'ph:bathtub-duotone',
    bolt: 'ph:lightning-duotone',
    fire: 'ph:flame-duotone',
    water: 'ph:drop-duotone',
    trash: 'ph:trash-duotone',
    wifi: 'ph:wifi-high-duotone',
    tv: 'ph:television-duotone',
    laptop: 'ph:laptop-duotone',
    phone: 'ph:device-mobile-duotone',
    devices: 'ph:devices-duotone',
    server: 'ph:hard-drives-duotone',
    play: 'ph:play-circle-duotone',
    music: 'ph:music-notes-duotone',
    gaming: 'ph:game-controller-duotone',
    movie: 'ph:film-slate-duotone',
    fitness: 'ph:barbell-duotone',
    groceries: 'ph:shopping-cart-duotone',
    coffee: 'ph:coffee-duotone',
    food: 'ph:fork-knife-duotone',
    pet: 'ph:paw-print-duotone',
    drugstore: 'ph:tote-duotone',
    car: 'ph:car-duotone',
    fuel: 'ph:gas-pump-duotone',
    transit: 'ph:bus-duotone',
    bike: 'ph:bicycle-duotone',
    insurance: 'ph:shield-check-duotone',
    savings: 'ph:wallet-duotone',
    creditcard: 'ph:credit-card-duotone',
    bill: 'ph:receipt-duotone',
    health: 'ph:heartbeat-duotone',
  },
  lucide: {
    home: 'lucide:house',
    city: 'lucide:building',
    key: 'lucide:key',
    bed: 'lucide:bed',
    bath: 'lucide:bath',
    bolt: 'lucide:zap',
    fire: 'lucide:flame',
    water: 'lucide:droplets',
    trash: 'lucide:trash',
    wifi: 'lucide:wifi',
    tv: 'lucide:tv',
    laptop: 'lucide:laptop',
    phone: 'lucide:smartphone',
    devices: 'lucide:laptop-minimal',
    server: 'lucide:server',
    play: 'lucide:circle-play',
    music: 'lucide:music',
    gaming: 'lucide:gamepad-2',
    movie: 'lucide:film',
    fitness: 'lucide:dumbbell',
    groceries: 'lucide:shopping-cart',
    coffee: 'lucide:coffee',
    food: 'lucide:utensils',
    pet: 'lucide:paw-print',
    drugstore: 'lucide:shopping-bag',
    car: 'lucide:car',
    fuel: 'lucide:fuel',
    transit: 'lucide:bus',
    bike: 'lucide:bike',
    insurance: 'lucide:shield-check',
    savings: 'lucide:wallet',
    creditcard: 'lucide:credit-card',
    bill: 'lucide:receipt',
    health: 'lucide:heart-pulse',
  },
  tabler: {
    home: 'tabler:home',
    city: 'tabler:building-community',
    key: 'tabler:key',
    bed: 'tabler:bed',
    bath: 'tabler:bath',
    bolt: 'tabler:bolt',
    fire: 'tabler:flame',
    water: 'tabler:droplet',
    trash: 'tabler:trash',
    wifi: 'tabler:wifi',
    tv: 'tabler:device-tv',
    laptop: 'tabler:device-laptop',
    phone: 'tabler:device-mobile',
    devices: 'tabler:devices',
    server: 'tabler:server',
    play: 'tabler:player-play',
    music: 'tabler:music',
    gaming: 'tabler:device-gamepad-2',
    movie: 'tabler:movie',
    fitness: 'tabler:barbell',
    groceries: 'tabler:shopping-cart',
    coffee: 'tabler:coffee',
    food: 'tabler:tools-kitchen-2',
    pet: 'tabler:paw',
    drugstore: 'tabler:shopping-bag',
    car: 'tabler:car',
    fuel: 'tabler:gas-station',
    transit: 'tabler:bus',
    bike: 'tabler:bike',
    insurance: 'tabler:shield-check',
    savings: 'tabler:wallet',
    creditcard: 'tabler:credit-card',
    bill: 'tabler:receipt-2',
    health: 'tabler:heart-rate-monitor',
  },
};

export interface IconSetMeta {
  id: IconSetId;
  name: string;
  badge: string;
  previewIcon: string;
  description: string;
}

export const AVAILABLE_ICON_SETS: IconSetMeta[] = [
  {
    id: 'solar',
    name: 'Solar Duotone',
    badge: 'Modern Duotone',
    previewIcon: 'solar:home-2-bold-duotone',
    description: 'Farbig abgesetzte Flächen mit modernem Duotone-Look',
  },
  {
    id: 'phosphor',
    name: 'Phosphor Duotone',
    badge: 'Riesiges Set',
    previewIcon: 'ph:house-duotone',
    description: 'Großes, stimmiges Duotone-Iconset mit klaren Konturen',
  },
  {
    id: 'lucide',
    name: 'Lucide Icons',
    badge: 'Clean Outline',
    previewIcon: 'lucide:house',
    description: 'Das moderne Standard-Outline-Set mit einheitlicher Strichstärke',
  },
  {
    id: 'tabler',
    name: 'Tabler Icons',
    badge: '5.000+ Icons',
    previewIcon: 'tabler:home',
    description: 'Umfangreichstes Open-Source-Iconset für maximale Abdeckung',
  },
];

export function detectIconSet(icon?: string): IconSetId {
  if (!icon) return 'solar';
  if (icon.startsWith('ph:')) return 'phosphor';
  if (icon.startsWith('lucide:')) return 'lucide';
  if (icon.startsWith('tabler:')) return 'tabler';
  return 'solar';
}

export function findConceptKeyByIcon(icon?: string): string | null {
  if (!icon) return null;
  for (const setKey of Object.keys(ICON_SET_MAPPINGS) as IconSetId[]) {
    const map = ICON_SET_MAPPINGS[setKey];
    for (const [conceptKey, iconVal] of Object.entries(map)) {
      if (iconVal === icon) return conceptKey;
    }
  }
  // Tolerante Erkennung gängiger Schlagworte
  const low = icon.toLowerCase();
  if (low.includes('wifi') || low.includes('router')) return 'wifi';
  if (low.includes('home') || low.includes('house')) return 'home';
  if (low.includes('tv') || low.includes('monitor') || low.includes('television')) return 'tv';
  if (low.includes('bolt') || low.includes('lightning') || low.includes('zap')) return 'bolt';
  if (low.includes('fire') || low.includes('flame')) return 'fire';
  if (low.includes('water') || low.includes('drop')) return 'water';
  if (low.includes('cart') || low.includes('shopping')) return 'groceries';
  if (low.includes('car')) return 'car';
  if (low.includes('bill') || low.includes('receipt')) return 'bill';
  if (low.includes('wallet') || low.includes('money')) return 'savings';
  if (low.includes('shield')) return 'insurance';
  return null;
}

export function convertIconToSet(icon: string | undefined, targetSet: IconSetId): string {
  const conceptKey = findConceptKeyByIcon(icon);
  if (conceptKey && ICON_SET_MAPPINGS[targetSet]?.[conceptKey]) {
    return ICON_SET_MAPPINGS[targetSet][conceptKey];
  }
  return ICON_SET_MAPPINGS[targetSet].bill;
}

export function convertExpensesToSet(expenses: Expense[], targetSet: IconSetId): Expense[] {
  return expenses.map((exp) => ({
    ...exp,
    icon: convertIconToSet(exp.icon, targetSet),
  }));
}

export function getIconPoolForSet(setId: IconSetId) {
  const mapping = ICON_SET_MAPPINGS[setId];
  return ICON_CATEGORIES.map((cat) => ({
    category: cat.category,
    icons: cat.items.map((item) => ({
      icon: mapping[item.key] || mapping.bill,
      name: item.name,
      key: item.key,
    })),
  }));
}
