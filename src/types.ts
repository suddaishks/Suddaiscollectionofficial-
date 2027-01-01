export type CategoryId =
  | 'all'
  | 'deals'
  | 'signature'
  | 'mens-perfume'
  | 'womens-perfume'
  | 'unisex-perfume'
  | 'attar'
  | 'bakhoor'
  | 'kufi'
  | 'accessories'
  | 'watches';

export type ViewMode = 'home' | 'detail' | 'about' | 'contact' | 'thankyou';

export interface ProductSize {
  size: string;
  price: number;
}

export interface FragranceNotes {
  top: string;
  heart: string;
  base: string;
}

export interface SelectableFragranceOption {
  name: string;
  extraPrice?: number;
}

export interface Product {
  id: number;
  category: Exclude<CategoryId, 'all'>;
  name: string;
  rating: string;
  reviewCount: number;
  images: string[];
  imageFit?: 'cover' | 'contain';
  isAttarTemplate?: boolean;
  attarLabel?: string;
  tag?: string;
  price?: number;
  priceOnRequest?: boolean;
  onlinePrice?: number;
  shopPrice?: number;
  isInteractiveDeal?: boolean;
  desc: string;
  sizes?: ProductSize[];
  selectableColors?: string[];
  singleVolumeLabel?: string;
  selectableFragrances?: string[];
  selectableFragranceOptions?: SelectableFragranceOption[];
  notes?: FragranceNotes;
  dealIncludes?: string[];
  howItWorks?: string[];
  bottleTone?: 'amber' | 'crimson' | 'obsidian' | 'slate' | 'rose' | 'ivory' | 'emerald' | 'gold' | 'coffee' | 'wood';
  silhouette?: 'spray' | 'attar' | 'testers' | 'kufi' | 'bundle';
}

export interface DealSelectionItem {
  name: string;
  size: string;
  isFree?: boolean;
}

export interface CartItem {
  cartItemId: string;
  productId: number;
  name: string;
  size: string;
  price: number;
  shopPrice?: number;
  img?: string;
  isAttarTemplate?: boolean;
  attarLabel?: string;
  bottleTone?: Product['bottleTone'];
  silhouette?: Product['silhouette'];
  qty: number;
  isDeal?: boolean;
  dealItems?: DealSelectionItem[];
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
}

export interface SavedOrder {
  orderRef: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  whatsappUrl: string;
  whatsappMessage: string;
  createdAt: string;
}
