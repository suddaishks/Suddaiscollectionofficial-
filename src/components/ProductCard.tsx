import { Share2 } from 'lucide-react';
import { useState } from 'react';
import { formatPKR, getCategoryLabel, STORE_CONFIG } from '../data/products';
import { Product } from '../types';
import { getProductShareUrl, resolvePublicAssetUrl } from '../utils/share';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  compact?: boolean;
  onOpenDetail: (product: Product) => void;
  onAddToCart: (product: Product, size: string, price: number, img?: string) => void;
  onShare?: (product: Product) => void;
}

export function ProductCard({
  product,
  compact = false,
  onOpenDetail,
  onAddToCart,
  onShare,
}: ProductCardProps) {
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedFragranceIdx, setSelectedFragranceIdx] = useState(0);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const hasColors = Boolean(product.selectableColors && product.selectableColors.length > 0);
  const selectedColor = hasColors ? product.selectableColors![selectedColorIdx] : undefined;

  const hasFragranceOptions = Boolean(
    product.selectableFragranceOptions && product.selectableFragranceOptions.length > 0
  );
  const selectedFragranceOpt = hasFragranceOptions
    ? product.selectableFragranceOptions![selectedFragranceIdx]
    : undefined;

  const hasFragrances = Boolean(product.selectableFragrances && product.selectableFragrances.length > 0);
  const selectedFragrance = hasFragrances
    ? product.selectableFragrances![selectedFragranceIdx]
    : undefined;

  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
  const currentSizeObj = hasSizes ? product.sizes![selectedSizeIndex] : undefined;
  const basePrice = product.isInteractiveDeal
    ? product.onlinePrice ?? product.price ?? 0
    : currentSizeObj?.price ?? product.price ?? 0;
  const displayPrice =
    hasFragranceOptions && selectedFragranceOpt
      ? (product.price ?? 0) + (selectedFragranceOpt.extraPrice ?? 0)
      : basePrice;

  const hasMultipleImages = product.images.length > 1;
  const currentImage = product.images[activeImageIdx] ?? product.images[0];

  const handlePrimaryAction = () => {
    if (product.isInteractiveDeal) {
      onOpenDetail(product);
      return;
    }
    if (hasFragranceOptions && selectedFragranceOpt) {
      const bottleCost = product.price ?? 0;
      const perfumeCost = selectedFragranceOpt.extraPrice ?? 0;
      const label =
        perfumeCost === 0
          ? `${selectedFragranceOpt.name} (${formatPKR(bottleCost)})`
          : `${product.singleVolumeLabel ?? '5 ML Refiller'} + ${selectedFragranceOpt.name} (Bottle ${formatPKR(bottleCost)} + 5 ML ${formatPKR(perfumeCost)})`;
      onAddToCart(product, label, displayPrice, currentImage);
      return;
    }
    if (hasFragrances && selectedFragrance) {
      onAddToCart(
        product,
        `${product.singleVolumeLabel ?? '15 ML'} — ${selectedFragrance}`,
        displayPrice,
        currentImage
      );
      return;
    }
    const baseSizeLabel = currentSizeObj?.size ?? 'Standard';
    const finalLabel = selectedColor ? `${baseSizeLabel} · Color: ${selectedColor}` : baseSizeLabel;
    onAddToCart(product, finalLabel, displayPrice, currentImage);
  };

  const askPriceText = [
    `Assalam-o-Alaikum Suddais Collection, please share the price and availability for:`,
    `${product.name}`,
    selectedColor ? `Color / Style: ${selectedColor}` : '',
    `Link: ${getProductShareUrl(product.id)}`,
    currentImage ? `Photo: ${resolvePublicAssetUrl(currentImage)}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <article className="group flex h-full min-w-0 flex-col border border-[var(--color-hairline)] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-gold-light)] hover:shadow-[0_12px_28px_rgba(153,112,20,0.14)]">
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
          <span
            className={`pointer-events-none absolute top-2 left-2 bg-white/95 border border-[var(--color-gold-light)]/80 font-semibold tracking-wide text-[var(--color-gold-deep)] shadow-sm sm:top-2.5 sm:left-2.5 sm:px-2 sm:py-0.5 sm:text-[10.5px] ${
              compact ? 'px-1.5 py-0.5 text-[8px]' : 'px-2 py-0.5 text-[10px]'
            }`}
          >
            {product.tag}
          </span>
        )}

        {/* Quick Share Button on Top-Right */}
        {onShare && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onShare(product);
            }}
            aria-label={`Share ${product.name}`}
            title="Share product link"
            className={`absolute top-2 right-2 flex items-center justify-center rounded-full border border-[var(--color-gold-light)]/80 bg-white/95 text-[var(--color-gold-deep)] shadow-sm transition-colors hover:bg-[var(--color-gold-deep)] hover:text-white sm:top-2.5 sm:right-2.5 ${
              compact ? 'h-6 w-6' : 'h-7 w-7 sm:h-8 sm:w-8'
            }`}
          >
            <Share2 className={compact ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
          </button>
        )}

        {/* Interactive multi-photo switcher dots on cards with 2+ images */}
        {hasMultipleImages && (
          <div className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-white/85 px-1.5 py-1 shadow-sm backdrop-blur-[2px] sm:right-2.5 sm:bottom-2.5 sm:gap-1.5 sm:px-2">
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
                    ? 'w-3.5 bg-[var(--color-gold-deep)] sm:w-4'
                    : 'w-1.5 bg-[var(--color-hairline)] hover:bg-[var(--color-gold-light)]'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Uniform Height Content Block */}
      <div className={`flex flex-1 flex-col sm:p-4 ${compact ? 'p-1.5' : 'p-3'}`}>
        <div
          className={`flex items-center justify-between gap-1 text-[var(--color-ink-muted)] sm:gap-1.5 sm:text-xs ${
            compact ? 'text-[9px]' : 'text-[11px]'
          }`}
        >
          <span className="truncate">{getCategoryLabel(product.category)}</span>
          <span className={`shrink-0 tabular-nums ${compact ? 'hidden sm:inline' : ''}`}>
            {product.rating} · {product.reviewCount}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail(product)}
          className="mt-1 block w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)]"
        >
          <h3
            className={`min-h-[2.6em] line-clamp-2 font-semibold leading-[1.3] text-[var(--color-obsidian)] transition-colors group-hover:text-[var(--color-brass)] sm:text-[15px] ${
              compact ? 'text-[10.5px]' : 'text-[13px]'
            }`}
          >
            {product.name}
          </h3>
        </button>

        {/* Pinned Bottom Price + Actions so every card bottom lines up identically */}
        <div
          className={`mt-auto border-t border-[var(--color-hairline)] sm:space-y-2.5 sm:pt-3 ${
            compact ? 'space-y-1.5 pt-1.5' : 'space-y-2 pt-2.5'
          }`}
        >
          {/* Explicit Color / Style picker on multi-color products (e.g. Kufi caps) */}
          {!product.isInteractiveDeal && hasColors && product.selectableColors!.length > 1 && (
            <div>
              <label htmlFor={`color-${product.id}`} className="sr-only">
                Select color for {product.name}
              </label>
              <select
                id={`color-${product.id}`}
                value={selectedColorIdx}
                onChange={(e) => setSelectedColorIdx(Number(e.target.value))}
                className={`w-full border border-[var(--color-gold-light)]/80 bg-[#fcfaf4] font-medium text-[var(--color-obsidian)] outline-none transition-colors focus:border-[var(--color-brass)] sm:h-8 sm:px-2 sm:text-xs ${
                  compact ? 'h-6 px-1 text-[9px]' : 'h-8 px-2 text-[11px]'
                }`}
              >
                {product.selectableColors!.map((colorName, idx) => (
                  <option key={colorName} value={idx}>
                    Color: {colorName}
                  </option>
                ))}
              </select>
            </div>
          )}

          {product.priceOnRequest ? (
            <div className="flex h-7 items-center justify-between sm:h-9">
              <span
                className={`text-[var(--color-ink-muted)] sm:text-xs ${
                  compact ? 'hidden sm:inline' : 'text-[11px]'
                }`}
              >
                Price
              </span>
              <span
                className={`truncate font-semibold text-[var(--color-brass)] sm:text-[13px] ${
                  compact ? 'text-[9.5px]' : 'text-xs'
                }`}
              >
                {compact ? 'Ask Price' : 'Ask on WhatsApp'}
              </span>
            </div>
          ) : product.isInteractiveDeal ? (
            <div className="flex h-7 flex-col justify-center sm:h-9 sm:flex-row sm:items-center sm:justify-between">
              <span
                className={`text-[var(--color-ink-muted)] sm:text-xs ${
                  compact ? 'text-[8.5px]' : 'text-[11px]'
                }`}
              >
                3 × 30 ML
              </span>
              <span
                className={`font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px] ${
                  compact ? 'text-[11px]' : 'text-sm'
                }`}
              >
                {formatPKR(product.onlinePrice ?? product.price ?? 4444)}
              </span>
            </div>
          ) : hasFragranceOptions ? (
            <div className="flex flex-col gap-1 sm:h-9 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
              <label htmlFor={`frag-opt-${product.id}`} className="sr-only">
                Select fragrance option for {product.name}
              </label>
              <select
                id={`frag-opt-${product.id}`}
                value={selectedFragranceIdx}
                onChange={(e) => setSelectedFragranceIdx(Number(e.target.value))}
                className={`w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] font-medium text-[var(--color-ink)] outline-none transition-colors focus:border-[var(--color-brass)] sm:h-9 sm:w-auto sm:min-w-0 sm:flex-1 sm:px-2 sm:text-xs ${
                  compact ? 'h-6 px-1 text-[9.5px]' : 'h-8 px-2 text-xs'
                }`}
              >
                {product.selectableFragranceOptions!.map((opt, idx) => {
                  const extra = opt.extraPrice ?? 0;
                  const bottle = product.price ?? 0;
                  return (
                    <option key={opt.name} value={idx}>
                      {extra === 0
                        ? `${opt.name} (${formatPKR(bottle)})`
                        : `${opt.name} (+${formatPKR(extra)} = ${formatPKR(bottle + extra)})`}
                    </option>
                  );
                })}
              </select>
              <span
                className={`shrink-0 font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px] ${
                  compact ? 'text-[11px]' : 'text-sm'
                }`}
              >
                {formatPKR(displayPrice)}
              </span>
            </div>
          ) : hasFragrances ? (
            <div className="flex flex-col gap-1 sm:h-9 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
              <label htmlFor={`frag-${product.id}`} className="sr-only">
                Select fragrance for {product.name}
              </label>
              <select
                id={`frag-${product.id}`}
                value={selectedFragranceIdx}
                onChange={(e) => setSelectedFragranceIdx(Number(e.target.value))}
                className={`w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] font-medium text-[var(--color-ink)] outline-none transition-colors focus:border-[var(--color-brass)] sm:h-9 sm:w-auto sm:min-w-0 sm:flex-1 sm:px-2 sm:text-xs ${
                  compact ? 'h-6 px-1 text-[9.5px]' : 'h-8 px-2 text-xs'
                }`}
              >
                {product.selectableFragrances!.map((scent, idx) => (
                  <option key={scent} value={idx}>
                    {scent}
                  </option>
                ))}
              </select>
              <span
                className={`shrink-0 font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px] ${
                  compact ? 'text-[11px]' : 'text-sm'
                }`}
              >
                {formatPKR(displayPrice)}
              </span>
            </div>
          ) : hasSizes ? (
            <div className="flex flex-col gap-1 sm:h-9 sm:flex-row sm:items-center sm:justify-between sm:gap-2.5">
              <label htmlFor={`size-${product.id}`} className="sr-only">
                Select size for {product.name}
              </label>
              <select
                id={`size-${product.id}`}
                value={selectedSizeIndex}
                onChange={(e) => setSelectedSizeIndex(Number(e.target.value))}
                className={`w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] font-medium text-[var(--color-ink)] outline-none transition-colors focus:border-[var(--color-brass)] sm:h-9 sm:w-auto sm:min-w-0 sm:flex-1 sm:px-2 sm:text-xs ${
                  compact ? 'h-6 px-1 text-[9.5px]' : 'h-8 px-2 text-xs'
                }`}
              >
                {product.sizes!.map((variant, idx) => (
                  <option key={variant.size} value={idx}>
                    {variant.size}
                  </option>
                ))}
              </select>
              <span
                className={`shrink-0 font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px] ${
                  compact ? 'text-[11px]' : 'text-sm'
                }`}
              >
                {formatPKR(displayPrice)}
              </span>
            </div>
          ) : (
            <div className="flex h-7 items-center justify-between sm:h-9">
              <span
                className={`text-[var(--color-ink-muted)] sm:text-xs ${
                  compact ? 'hidden sm:inline' : 'text-[11px]'
                }`}
              >
                Price
              </span>
              <span
                className={`font-semibold tabular-nums text-[var(--color-obsidian)] sm:text-[15px] ${
                  compact ? 'text-[11px]' : 'text-sm'
                }`}
              >
                {formatPKR(displayPrice)}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5 sm:gap-2">
            {product.priceOnRequest ? (
              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(askPriceText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex flex-1 items-center justify-center bg-[var(--color-whatsapp)] font-semibold tracking-wide text-white whitespace-nowrap transition-colors duration-150 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)] sm:h-10 sm:px-3 sm:text-xs ${
                  compact ? 'h-7 px-1 text-[9.5px]' : 'h-9 px-2 text-[11px]'
                }`}
              >
                {compact ? 'WhatsApp' : 'Ask Price'}
              </a>
            ) : (
              <button
                type="button"
                onClick={handlePrimaryAction}
                className={`bg-gold-gradient flex-1 font-semibold tracking-wide text-white whitespace-nowrap transition-opacity duration-150 hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)] sm:h-10 sm:px-3 sm:text-xs ${
                  compact ? 'h-7 px-1 text-[9.5px]' : 'h-9 px-2 text-[11px]'
                }`}
              >
                {product.isInteractiveDeal
                  ? compact
                    ? 'Deal'
                    : 'Configure'
                  : compact
                    ? 'Add'
                    : 'Add to Bag'}
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDetail(product)}
              className="hidden h-10 shrink-0 border border-[var(--color-hairline)] bg-white px-3 text-xs font-medium text-[var(--color-gold-deep)] whitespace-nowrap transition-colors hover:border-[var(--color-gold-deep)] hover:bg-[var(--color-stone-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)] sm:inline-flex sm:items-center"
            >
              Details
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
