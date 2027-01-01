import { Minus, Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { formatPKR, STORE_CONFIG } from '../data/products';
import { CartItem, CustomerDetails, SavedOrder } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  customer: CustomerDetails;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onChangeCustomer: (next: CustomerDetails) => void;
  onCompleteOrder: (order: SavedOrder) => void;
}

export function CartDrawer({
  isOpen,
  items,
  customer,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onChangeCustomer,
  onCompleteOrder,
}: CartDrawerProps) {
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const qualifiesForFreeShipping = subtotal >= STORE_CONFIG.freeShippingThreshold;
  const remainingForFree = Math.max(0, STORE_CONFIG.freeShippingThreshold - subtotal);
  const progressPct = Math.min(100, (subtotal / STORE_CONFIG.freeShippingThreshold) * 100);
  const deliveryFee = items.length === 0 || qualifiesForFreeShipping ? 0 : STORE_CONFIG.standardDeliveryFee;
  const total = subtotal + deliveryFee;

  const trimmedName = customer.name.trim();
  const trimmedPhone = customer.phone.trim();
  const trimmedAddress = customer.address.trim();
  const isFormValid =
    items.length > 0 &&
    Boolean(trimmedName) &&
    trimmedPhone.length === 11 &&
    Boolean(trimmedAddress);

  const resolveAsset = (imgPath?: string): string => {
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
  };

  const resolveProductUrl = (productId: number): string => {
    if (typeof window === 'undefined') return `?product=${productId}`;
    const cleanPath = window.location.pathname.replace(/index\.html$/i, '');
    const u = new URL(`${window.location.origin}${cleanPath}`);
    u.searchParams.set('product', String(productId));
    return u.toString();
  };

  const buildOrderPayload = (orderRef: string): SavedOrder => {
    let msg = `NEW ORDER (${orderRef}) - SUDDAIS COLLECTION\n\n`;
    msg += `Customer Name: ${trimmedName}\n`;
    msg += `Phone Number: ${trimmedPhone}\n`;
    msg += `Delivery Address: ${trimmedAddress}\n\n`;
    msg += `Order Details:\n`;

    items.forEach((item, idx) => {
      const lineTotal = item.price * item.qty;
      if (item.isDeal && item.dealItems) {
        msg += `${idx + 1}. ${item.name} (Qty: ${item.qty}) - ${formatPKR(lineTotal)}\n`;
        item.dealItems.forEach((di) => {
          msg += `   - ${di.name} (${di.size})${di.isFree ? ' [FREE GIFT]' : ''}\n`;
        });
        if (item.shopPrice) {
          msg += `   (Store Visit Price: ${formatPKR(item.shopPrice)})\n`;
        }
      } else {
        msg += `${idx + 1}. ${item.name} (${item.size}) x ${item.qty} = ${formatPKR(lineTotal)}\n`;
      }
      msg += `   Link: ${resolveProductUrl(item.productId)}\n`;
      if (item.img) {
        msg += `   Photo: ${resolveAsset(item.img)}\n`;
      }
    });

    msg += `\nSubtotal: ${formatPKR(subtotal)}\n`;
    msg += `Delivery: ${deliveryFee === 0 ? 'FREE SHIPPING' : formatPKR(deliveryFee)}\n`;
    msg += `Total Payable: ${formatPKR(total)}\n\nPlease confirm my order. Thank you!`;

    return {
      orderRef,
      customerName: trimmedName,
      customerPhone: trimmedPhone,
      customerAddress: trimmedAddress,
      items: [...items],
      subtotal,
      deliveryFee,
      total,
      whatsappUrl: `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`,
      whatsappMessage: msg,
      createdAt: new Date().toLocaleString('en-PK', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };
  };

  const handleValidateError = () => {
    if (items.length === 0) {
      setError('Add at least one item to your bag before placing an order.');
      return;
    }
    if (!trimmedName || !trimmedPhone || !trimmedAddress) {
      setError('Please enter your full name, 11-digit mobile number, and complete delivery address.');
      return;
    }
    if (trimmedPhone.length !== 11) {
      setError('Mobile number must be exactly 11 digits (e.g. 03182187575).');
      return;
    }
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      handleValidateError();
      return;
    }
    setError('');
    const ref = `SC-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = buildOrderPayload(ref);
    onCompleteOrder(payload);
  };

  const previewRef = 'SC-' + String(((subtotal + items.length * 137) % 8999) + 1000);
  const directWhatsappUrl = isFormValid ? buildOrderPayload(previewRef).whatsappUrl : '';

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        aria-label="Close shopping bag"
      />

      {/* Slide-over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--color-alabaster)] shadow-2xl">
        {/* Header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--color-hairline)] px-5">
          <h2 className="font-display text-2xl font-semibold text-[var(--color-obsidian)]">
            Shopping Bag
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-ink-muted)] transition-colors hover:bg-[var(--color-stone-bg)] hover:text-[var(--color-obsidian)]"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {/* Free Delivery Progress */}
          {items.length > 0 && (
            <div className="mb-5 pb-4 border-b border-[var(--color-hairline)]">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink)]">
                {qualifiesForFreeShipping ? (
                  <span className="text-[var(--color-whatsapp)] font-semibold">
                    Free shipping unlocked on this order.
                  </span>
                ) : (
                  <span>
                    Add <strong className="tabular-nums">{formatPKR(remainingForFree)}</strong> more for free shipping.
                  </span>
                )}
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden bg-[var(--color-hairline)]">
                <div
                  className={`h-full transition-all duration-300 ${
                    qualifiesForFreeShipping ? 'bg-[var(--color-whatsapp)]' : 'bg-[var(--color-brass)]'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Bag Items */}
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-2xl text-[var(--color-obsidian)]">Your bag is empty</p>
              <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                Explore our signature perfumes, pure attars, and exclusive deals to begin your order.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--color-hairline)]">
              {items.map((item) => (
                <li key={item.cartItemId} className="flex gap-3.5 py-4">
                  <div className="h-20 w-20 shrink-0 overflow-hidden border border-[var(--color-hairline)] bg-[var(--color-stone-bg)]">
                    <ProductVisual
                      name={item.name}
                      image={item.img}
                      isAttarTemplate={item.isAttarTemplate}
                      attarLabel={item.attarLabel}
                      bottleTone={item.bottleTone}
                      silhouette={item.silhouette}
                      volumeHint={item.size}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold leading-snug text-[var(--color-obsidian)]">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        className="shrink-0 text-[var(--color-ink-muted)] transition-colors hover:text-[#b42318]"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {item.isDeal && item.dealItems ? (
                      <ul className="mt-1 space-y-0.5 text-xs text-[var(--color-ink-muted)]">
                        {item.dealItems.map((di, idx) => (
                          <li key={`${di.name}-${idx}`}>
                            {di.name} ({di.size}){' '}
                            {di.isFree && (
                              <span className="font-semibold text-[var(--color-whatsapp)]">Free Gift</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-0.5 text-xs text-[var(--color-ink-muted)]">Size: {item.size}</p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="inline-flex h-8 items-center border border-[var(--color-hairline)] bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartItemId, -1)}
                          className="flex h-full w-7 items-center justify-center hover:bg-[var(--color-stone-bg)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartItemId, 1)}
                          className="flex h-full w-7 items-center justify-center hover:bg-[var(--color-stone-bg)]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold tabular-nums text-[var(--color-obsidian)]">
                        {formatPKR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Customer Checkout Details */}
          {items.length > 0 && (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="mt-6 border-t border-[var(--color-hairline)] pt-5">
              <h3 className="text-xs font-semibold tracking-[0.08em] text-[var(--color-obsidian)] uppercase">
                Delivery Details (Cash on Delivery)
              </h3>

              <div className="mt-3.5 space-y-3">
                <div>
                  <label htmlFor="cust-name" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    Full Name
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    value={customer.name}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^a-zA-Z\s]/g, '');
                      onChangeCustomer({ ...customer, name: clean });
                      setError('');
                    }}
                    placeholder="e.g. Muhammad Ahmed"
                    className="h-10 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="cust-phone" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    WhatsApp / Mobile Number (11 digits)
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={customer.phone}
                    onChange={(e) => {
                      const clean = e.target.value.replace(/[^0-9]/g, '').slice(0, 11);
                      onChangeCustomer({ ...customer, phone: clean });
                      setError('');
                    }}
                    placeholder="03XXXXXXXXX"
                    className="h-10 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm tabular-nums text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="cust-address" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    Complete Delivery Address &amp; City
                  </label>
                  <textarea
                    id="cust-address"
                    rows={2}
                    value={customer.address}
                    onChange={(e) => {
                      onChangeCustomer({ ...customer, address: e.target.value });
                      setError('');
                    }}
                    placeholder="House / Street / Area, City"
                    className="w-full border border-[var(--color-hairline)] bg-white px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="mt-3 text-xs font-medium text-[#b42318]" role="alert">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Sticky Footer Summary */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-[var(--color-hairline)] bg-white px-5 py-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[var(--color-ink-muted)]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatPKR(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[var(--color-ink-muted)]">
                <dt>Delivery</dt>
                <dd className="tabular-nums">
                  {deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[var(--color-hairline)] pt-2 text-base font-semibold text-[var(--color-obsidian)]">
                <dt>Total Payable</dt>
                <dd className="tabular-nums">{formatPKR(total)}</dd>
              </div>
            </dl>

            {isFormValid ? (
              <a
                href={directWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setError('');
                  const payload = buildOrderPayload(previewRef);
                  onCompleteOrder(payload);
                }}
                className="mt-4 inline-flex h-12 w-full items-center justify-center bg-[var(--color-whatsapp)] text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-whatsapp-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)]"
              >
                Confirm Order on WhatsApp
              </a>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="mt-4 h-12 w-full bg-[var(--color-whatsapp)] text-sm font-semibold tracking-wide text-white transition-colors hover:bg-[var(--color-whatsapp-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)]"
              >
                Confirm Order on WhatsApp
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
