import { useState } from 'react';
import { formatPKR, getCategoryLabel, STORE_CONFIG } from '../data/products';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onOpenDetail: (product: Product) => void;
  onAddToCart: (product: Product, size: string, price: number) => void;
}

export function ProductCard({ product, onOpenDetail, onAddToCart }: ProductCardProps) {
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
  const currentSizeObj = hasSizes ? product.sizes![selectedSizeIndex] : undefined;
  const displayPrice = product.isInteractiveDeal
    ? product.onlinePrice ?? 0
    : currentSizeObj?.price ?? product.price ?? 0;

  const hasMultipleImages = product.images.length > 1;
  const currentImage = product.images[activeImageIdx] ?? product.images[0];

  const handlePrimaryAction = () => {
    if (product.isInteractiveDeal) {
      onOpenDetail(product);
      return;
    }
    onAddToCart(product, currentSizeObj?.size ?? 'Standard', displayPrice);
  };

  return (
    <article className="group flex h-full flex-col border border-[var(--color-hairline)] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_28px_rgba(20,20,19,0.06)]">
      {/* Uniform Square Image Box across ALL cards so rows stay perfectly aligned */}
      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-[var(--color-stone-bg)]">
        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="block h-full w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--color-brass)]"
          aria-label={`View details for ${product.name}`}
        >
          <ProductVisual
            name={product.name}
            image={currentImage}
            imageFit={product.imageFit}
            isAttarTemplate={product.isAttarTemplate}
            attarLabel={product.attarLabel}
            bottleTone={product.bottleTone}
            silhouette={product.silhouette}
            volumeHint={currentSizeObj?.size}
          />
        </button>

        {product.tag && (
          <span className="pointer-events-none absolute top-2.5 left-2.5 bg-[var(--color-obsidian)]/90 px-2 py-0.5 text-[10px] font-medium tracking-wide text-[#faf9f6] sm:text-[11px]">
            {product.tag}
          </span>
        )}

        {/* Interactive multi-photo switcher dots on cards with 2+ images */}
        {hasMultipleImages && (
          <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5 bg-[var(--color-obsidian)]/65 px-2 py-1 backdrop-blur-[2px]">
            {product.images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIdx(idx);
                }}
                aria-label={`Show image ${idx + 1} for ${product.name}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === activeImageIdx
                    ? 'w-4 bg-[var(--color-gold-light)]'
                    : 'w-1.5 bg-white/70 hover:bg-white'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Uniform Height Content Block */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 text-[11px] text-[var(--color-ink-muted)] sm:text-xs">
          <span className="truncate">{getCategoryLabel(product.category)}</span>
          <span className="shrink-0 tabular-nums">
            {product.rating} · {product.reviewCount}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="mt-1 block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)]"
        >
          <h3 className="min-h-[2.6em] line-clamp-2 text-[13px] font-semibold leading-[1.3] text-[var(--color-obsidian)] transition-colors group-hover:text-[var(--color-brass)] sm:text-[15px]">
            {product.name}
          </h3>
        </button>

        {/* Pinned Bottom Price + Actions so every card bottom lines up identically */}
        <div className="mt-auto space-y-2.5 border-t border-[var(--color-hairline)] pt-2.5 sm:space-y-3 sm:pt-3">
          {product.priceOnRequest ? (
            <div className="flex h-8 items-center justify-between sm:h-9">
              <span className="text-[11px] text-[var(--color-ink-muted)] sm:text-xs">Price</span>
              <span className="text-xs font-semibold text-[var(--color-brass)] sm:text-[13px]">
                Ask on WhatsApp
              </span>
            </div>
          ) : product.isInteractiveDeal ? (
            <div className="flex h-8 flex-col justify-center sm:h-9 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-[11px] text-[var(--color-ink-muted)] sm:text-xs">
                3 × 30 ML
              </span>
              <span className="text-sm font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px]">
                {formatPKR(product.onlinePrice ?? product.price ?? 4444)}
              </span>
            </div>
          ) : hasSizes ? (
            <div className="flex flex-col gap-1.5 sm:h-9 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
              <label htmlFor={`size-${product.id}`} className="sr-only">
                Select size for {product.name}
              </label>
              <select
                id={`size-${product.id}`}
                value={selectedSizeIndex}
                onChange={(e) => setSelectedSizeIndex(Number(e.target.value))}
                className="h-8 w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] px-2 text-xs font-medium text-[var(--color-ink)] outline-none transition-colors focus:border-[var(--color-brass)] sm:h-9 sm:w-auto sm:min-w-0 sm:flex-1"
              >
                {product.sizes!.map((variant, idx) => (
                  <option key={variant.size} value={idx}>
                    {variant.size}
                  </option>
                ))}
              </select>
              <span className="shrink-0 text-sm font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px]">
                {formatPKR(displayPrice)}
              </span>
            </div>
          ) : (
            <div className="flex h-8 items-center justify-between sm:h-9">
              <span className="text-[11px] text-[var(--color-ink-muted)] sm:text-xs">Price</span>
              <span className="text-sm font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px]">
                {formatPKR(displayPrice)}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2">
            {product.priceOnRequest ? (
              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(`Assalam-o-Alaikum Suddais Collection, please share the price and availability for: ${product.name}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 flex-1 items-center justify-center bg-[var(--color-whatsapp)] px-2 text-[11px] font-semibold tracking-wide text-white whitespace-nowrap transition-colors duration-150 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)] sm:h-10 sm:px-3 sm:text-xs"
              >
                Ask Price
              </a>
            ) : (
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="h-9 flex-1 bg-[var(--color-obsidian)] px-2 text-[11px] font-semibold tracking-wide text-white whitespace-nowrap transition-colors duration-150 hover:bg-[var(--color-brass)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)] sm:h-10 sm:px-3 sm:text-xs"
              >
                {product.isInteractiveDeal ? 'Configure' : 'Add to Bag'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDetail(product)}
              className="hidden h-10 shrink-0 border border-[var(--color-hairline)] px-3 text-xs font-medium text-[var(--color-ink)] whitespace-nowrap transition-colors hover:border-[var(--color-obsidian)] hover:text-[var(--color-obsidian)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)] sm:inline-flex sm:items-center"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
