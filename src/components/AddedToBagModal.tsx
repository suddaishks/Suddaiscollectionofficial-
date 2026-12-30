import { ArrowRight, CheckCircle2, Plus, X } from 'lucide-react';
import { formatPKR, getStartingPrice, STORE_CONFIG } from '../data/products';
import { CartItem, Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface AddedToBagModalProps {
  addedItem: CartItem | null;
  cartCount: number;
  subtotal: number;
  suggestions: Product[];
  onClose: () => void;
  onCheckout: () => void;
  onQuickAdd: (product: Product) => void;
  onOpenProduct: (product: Product) => void;
}

export function AddedToBagModal({
  addedItem,
  cartCount,
  subtotal,
  suggestions,
  onClose,
  onCheckout,
  onQuickAdd,
  onOpenProduct,
}: AddedToBagModalProps) {
  if (!addedItem) return null;

  const threshold = STORE_CONFIG.freeShippingThreshold;
  const remaining = Math.max(0, threshold - subtotal);
  const progressPct = Math.min(100, (subtotal / threshold) * 100);
  const freeUnlocked = subtotal >= threshold;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Added to Bag"
    >
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity"
        aria-label="Close popup"
      />

      <div className="relative z-10 w-full max-w-md border border-[var(--color-gold-light)] bg-white p-5 shadow-[0_20px_50px_rgba(140,102,17,0.22)] sm:p-6 animate-fade-in">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-[var(--color-whatsapp)]">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span className="text-sm font-semibold">
              {cartCount === 1
                ? '1 item added to your bag!'
                : `${cartCount} items in your bag`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-[var(--color-ink-muted)] hover:bg-[var(--color-stone-bg)] hover:text-[var(--color-obsidian)]"
            aria-label="Close popup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Added Product Summary */}
        <div className="mt-4 flex items-center gap-3.5 border border-[var(--color-hairline)] bg-white p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden bg-[var(--color-stone-bg)]">
            <ProductVisual
              name={addedItem.name}
              image={addedItem.img}
              isAttarTemplate={addedItem.isAttarTemplate}
              attarLabel={addedItem.attarLabel}
              bottleTone={addedItem.bottleTone}
              silhouette={addedItem.silhouette}
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[var(--color-obsidian)]">
              {addedItem.name}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
              {addedItem.size} · Qty {addedItem.qty}
            </p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--color-brass)]">
              {formatPKR(addedItem.price * addedItem.qty)}
            </p>
          </div>
        </div>

        {/* Free Delivery Progress Upsell */}
        <div className="mt-4 rounded-sm border border-[var(--color-hairline)] bg-[#f7f4ec] p-3">
          <p className="text-xs font-medium text-[var(--color-obsidian)]">
            {freeUnlocked ? (
              <span className="font-semibold text-[var(--color-whatsapp)]">
                Free Delivery unlocked across Pakistan!
              </span>
            ) : (
              <>
                Add <strong className="tabular-nums">{formatPKR(remaining)}</strong> more for{' '}
                <strong className="text-[var(--color-brass)]">Free Delivery</strong> (save Rs. 200)
              </>
            )}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden bg-[var(--color-hairline)]">
            <div
              className={`h-full transition-all duration-300 ${
                freeUnlocked ? 'bg-[var(--color-whatsapp)]' : 'bg-[var(--color-brass)]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <p className="mt-2 font-urdu text-right text-xs text-[var(--color-ink-muted)]" dir="rtl">
            آپ کا آرڈر بیگ میں شامل ہو گیا ہے — دوسرا آئٹم شامل کریں یا ابھی چیک آؤٹ کریں
          </p>
        </div>

        {/* Primary Action Buttons */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onCheckout}
            className="bg-gold-gradient inline-flex h-11 items-center justify-center gap-1.5 px-4 text-xs font-semibold tracking-wide text-white uppercase shadow-[0_4px_12px_rgba(143,104,18,0.24)] transition-opacity hover:opacity-95"
          >
            <span>Buy Now</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center justify-center border border-[var(--color-gold-deep)] bg-white px-4 text-xs font-semibold tracking-wide text-[var(--color-gold-deep)] uppercase transition-colors hover:bg-[var(--color-stone-bg)]"
          >
            Add More Items
          </button>
        </div>

        {/* Quick 2nd Item Suggestions */}
        {suggestions.length > 0 && (
          <div className="mt-5 border-t border-[var(--color-hairline)] pt-4">
            <p className="mb-2.5 text-[11px] font-semibold tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
              Pair With Your Order
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {suggestions.slice(0, 2).map((item) => {
                const startPrice = getStartingPrice(item);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col border border-[var(--color-hairline)] bg-white p-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenProduct(item);
                      }}
                      className="flex items-center gap-2 text-left"
                    >
                      <div className="h-11 w-11 shrink-0 overflow-hidden bg-[var(--color-stone-bg)]">
                        <ProductVisual
                          name={item.name}
                          image={item.images[0]}
                          imageFit={item.imageFit}
                          isAttarTemplate={item.isAttarTemplate}
                          attarLabel={item.attarLabel}
                          bottleTone={item.bottleTone}
                          silhouette={item.silhouette}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[11px] font-semibold text-[var(--color-obsidian)]">
                          {item.name}
                        </p>
                        <p className="text-[11px] font-medium tabular-nums text-[var(--color-brass)]">
                          {formatPKR(startPrice)}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickAdd(item)}
                      className="mt-2 inline-flex h-7 w-full items-center justify-center gap-1 border border-[var(--color-hairline)] bg-[var(--color-stone-bg)] text-[11px] font-semibold text-[var(--color-gold-deep)] transition-colors hover:border-[var(--color-gold-deep)] hover:bg-[var(--color-gold-deep)] hover:text-white"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
