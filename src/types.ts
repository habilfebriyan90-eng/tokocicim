import type { Timestamp } from 'firebase/firestore';

export type ProductCategory =
  | 'apps BikIn PintAr'
  | 'apps MengEdit'
  | 'apps mEnongton'
  | 'Streaming Film'
  | 'Drama Pendek'
  | 'Anime & Asia'
  | 'Olahraga & TV'
  | 'Lainnya';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'apps BikIn PintAr',
  'apps MengEdit',
  'apps mEnongton',
  'Streaming Film',
  'Drama Pendek',
  'Anime & Asia',
  'Olahraga & TV',
  'Lainnya',
];

export interface ProductPlan {
  id: string;
  group: string;
  label: string;
  priceText: string;
  /** Numeric price in Rupiah for cart calculation (0 if variable/ask-admin). */
  price: number;
  /** True when priceText is a range (e.g. "165K–175K") or FH formula. */
  isRange?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  logoKey: string;
  description: string;
  accentColor: string;
  order: number;
  active: boolean;
  notes?: string;
  plans: ProductPlan[];
  updatedAt?: Timestamp;
  createdAt?: Timestamp;
  /** Internal UI flag showing whether this item is persisted in Firestore */
  source?: 'default' | 'cloud';
}

export interface CartItem {
  key: string; // productId + "::" + planId
  productId: string;
  productName: string;
  logoKey: string;
  planId: string;
  group: string;
  label: string;
  priceText: string;
  price: number;
  isRange?: boolean;
  quantity: number;
}

export interface TestimoniItem {
  id: string;
  nama: string;
  rating: number;
  pesan: string;
  createdAt: Timestamp | null;
}

export type MusicSourceType = 'tiktok' | 'audio' | 'youtube';

export interface MusicConfig {
  title: string;
  artist: string;
  sourceType: MusicSourceType;
  url: string;
  originalShortUrl?: string;
  embedId?: string;
  enabled: boolean;
  updatedAt?: Timestamp | null;
}

export const DEFAULT_MUSIC_CONFIG: MusicConfig = {
  title: 'Lagu TOKO CICIM',
  artist: 'Audio Pilihan',
  sourceType: 'audio',
  url: '/audio/toko-cicim.mp3',
  originalShortUrl: 'https://www.tiktok.com/t/ZS9aoCSWMGrvu-VQobc/',
  embedId: '',
  enabled: true,
};

export const STORE_INFO = {
  name: 'TOKO CICIM',
  heroTitle: 'WelComE pembeli bAik!',
  xHandle: '@falllngst4r',
  xUrl: 'https://x.com/falllngst4r',
  whatsappDisplay: '0895320335890',
  whatsappNumber: '62895320335890',
  testiChannelUrl: 'https://t.me/testicimmmm',
  avatarUrl: '/assets/aistudio/ava1_14f45dde.png',
  headerBannerUrl: '/assets/aistudio/header_wabis_1813b314.jpeg',
  backgroundUrl: '/background.jpg',
  adminEmail: 'habilfebriyan90@gmail.com',
  adminUids: ['YUu5SvJ0G7brxs0RJtrigbbyp903'] as readonly string[],
} as const;
