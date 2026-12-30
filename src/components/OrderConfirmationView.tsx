import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { formatPKR, STORE_CONFIG } from '../data/products';
import { SavedOrder } from '../types';

interface OrderConfirmationViewProps {
  order: SavedOrder;
  onContinueShopping: () => void;
}

export function OrderConfirmationView({
  order,
  onContinueShopping,
}: OrderConfirmationViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.whatsappMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl px-4 py-14 sm:px-6 animate-fade-in">
      <div className="border border-[var(--color-hairline)] bg-white p-6 sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#e8f5ed] text-[var(--color-whatsapp)]">
          <Check className="h-6 w-6" />
        </div>

        <p className="mt-5 text-xs font-semibold tracking-[0.08em] text-[var(--color-brass)] uppercase tabular-nums">
          Order {order.orderRef} Prepared
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-[var(--color-obsidian)] sm:text-4xl">
          Thank you, {order.customerName}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
          Your order summary for {STORE_CONFIG.brandName} is ready. Tap the button below to send this order directly to our WhatsApp for confirmation and dispatch.
        </p>

        {/* Primary WhatsApp Send CTA */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={order.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 bg-[var(--color-whatsapp)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-whatsapp-hover)]"
          >
            <span>Send Order on WhatsApp</span>
            <ExternalLink className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-12 items-center justify-center gap-2 border border-[var(--color-hairline)] px-5 text-sm font-medium text-[var(--color-obsidian)] transition-colors hover:border-[var(--color-obsidian)]"
          >
            {copied ? <Check className="h-4 w-4 text-[var(--color-whatsapp)]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy Details'}</span>
          </button>
        </div>

        {/* Receipt Summary */}
        <div className="mt-8 border-t border-[var(--color-hairline)] pt-6 text-sm">
          <div className="flex items-center justify-between text-xs text-[var(--color-ink-muted)]">
            <span>Receipt Summary</span>
            <span>{order.createdAt}</span>
          </div>

          <div className="mt-4 space-y-1 text-[var(--color-ink)]">
            <p>
              <span className="text-[var(--color-ink-muted)]">Phone:</span>{' '}
              <span className="tabular-nums">{order.customerPhone}</span>
            </p>
            <p>
              <span className="text-[var(--color-ink-muted)]">Address:</span>{' '}
              {order.customerAddress}
            </p>
          </div>

          <ul className="mt-5 divide-y divide-[var(--color-hairline)] border-t border-[var(--color-hairline)]">
            {order.items.map((item) => (
              <li key={item.cartItemId} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="font-medium text-[var(--color-obsidian)]">
                    {item.name} <span className="text-[var(--color-ink-muted)]">× {item.qty}</span>
                  </p>
                  {item.isDeal && item.dealItems ? (
                    <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">
                      {item.dealItems
                        .map((d) => `${d.name} (${d.size})${d.isFree ? ' [Free]' : ''}`)
                        .join(' · ')}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{item.size}</p>
                  )}
                </div>
                <span className="shrink-0 font-medium tabular-nums">
                  {formatPKR(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="mt-3 space-y-1.5 border-t border-[var(--color-hairline)] pt-4">
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{formatPKR(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-[var(--color-ink-muted)]">
              <dt>Delivery</dt>
              <dd className="tabular-nums">
                {order.deliveryFee === 0 ? 'Free' : formatPKR(order.deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between pt-1.5 text-base font-semibold text-[var(--color-obsidian)]">
              <dt>Total Payable</dt>
              <dd className="tabular-nums">{formatPKR(order.total)}</dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={onContinueShopping}
          className="mt-8 h-11 w-full bg-[var(--color-obsidian)] text-xs font-semibold tracking-wide text-white uppercase transition-colors hover:bg-[var(--color-brass)]"
        >
          Continue Shopping
        </button>
      </div>
    </section>
  );
}
