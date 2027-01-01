import { formatPKR, getStartingPrice } from '../data/products';
import { Product } from '../types';

function getStoreBaseUrl(): string {
  if (typeof window === 'undefined') return '';
  const cleanPath = window.location.pathname.replace(/index\.html$/i, '');
  return `${window.location.origin}${cleanPath.endsWith('/') ? cleanPath : `${cleanPath}`}`;
}

export function getProductShareUrl(productId: number): string {
  if (typeof window === 'undefined') return `?product=${productId}`;
  const url = new URL(getStoreBaseUrl());
  url.searchParams.set('product', String(productId));
  return url.toString();
}

export function resolvePublicAssetUrl(imgPath?: string): string {
  if (!imgPath) return '';
  if (/^https?:\/\//i.test(imgPath)) return imgPath;
  if (typeof window === 'undefined') return imgPath;
  try {
    const cleanPath = window.location.pathname.replace(/index\.html$/i, '');
    const dirPath = cleanPath.endsWith('/')
      ? cleanPath
      : cleanPath.slice(0, cleanPath.lastIndexOf('/') + 1);
    return new URL(imgPath, `${window.location.origin}${dirPath}`).toString();
  } catch {
    return imgPath;
  }
}

export function buildProductShareText(product: Product): string {
  const startPrice = getStartingPrice(product);
  const priceLine = product.priceOnRequest ? 'Price on Request' : formatPKR(startPrice);
  const productUrl = getProductShareUrl(product.id);
  return `${product.name} (${priceLine}) — Suddais Collection\n${productUrl}`;
}

export async function shareProduct(
  product: Product,
  onFeedback?: (msg: string) => void
): Promise<void> {
  const url = getProductShareUrl(product.id);
  const startPrice = getStartingPrice(product);
  const priceLine = product.priceOnRequest ? 'Ask Price on WhatsApp' : formatPKR(startPrice);
  const text = `${product.name} (${priceLine}) — Suddais Collection`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: `${product.name} | Suddais Collection`,
        text,
        url,
      });
      return;
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
    }
  }

  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    onFeedback?.('Product link copied! Share it anywhere.');
  } catch {
    onFeedback?.(url);
  }
}
