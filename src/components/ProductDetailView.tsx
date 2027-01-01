import { ArrowLeft, Check, Gift, MessageCircle, Minus, Plus, Share2, ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { formatPKR, getCategoryLabel, getEligibleDealPerfumes, PRODUCTS, STORE_CONFIG } from '../data/products';
import { CartItem, CustomerDetails, DealSelectionItem, Product, SavedOrder } from '../types';
import { buildProductShareText, getProductShareUrl, resolvePublicAssetUrl } from '../utils/share';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  customer: CustomerDetails;
  onBack: () => void;
  onOpenDetail: (product: Product) => void;
  onAddRegular: (product: Product, size: string, price: number, qty: number, buyNow?: boolean, img?: string) => void;
  onAddDeal: (product: Product, selectedItems: DealSelectionItem[], buyNow?: boolean) => void;
  onDirectOrder: (order: SavedOrder) => void;
  onShare?: (product: Product) => void;
}

export function ProductDetailView({
  product,
  customer,
  onBack,
  onOpenDetail,
  onAddRegular,
  onAddDeal,
  onDirectOrder,
  onShare,
}: ProductDetailViewProps) {
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState(0);
  const [selectedColorIdx, setSelectedColorIdx] = useState(0);
  const [selectedFragranceIdx, setSelectedFragranceIdx] = useState(0);
  const [qty, setQty] = useState(1);

  // Interactive Three Perfume Premium Deal Builder state (default: featured trio)
  const [dealPerfume1, setDealPerfume1] = useState<string>('102');
  const [dealPerfume2, setDealPerfume2] = useState<string>('201');
  const [dealPerfume3, setDealPerfume3] = useState<string>('143');
  const [customDealNote, setCustomDealNote] = useState<string>('');
  const [dealError, setDealError] = useState<string>('');

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedSizeIdx(0);
    setSelectedColorIdx(0);
    setSelectedFragranceIdx(0);
    setQty(1);
    setDealPerfume1('102');
    setDealPerfume2('201');
    setDealPerfume3('143');
    setCustomDealNote('');
    setDealError('');
  }, [product.id]);

  const hasColors = Boolean(product.selectableColors && product.selectableColors.length > 0);
  const activeColor = hasColors ? product.selectableColors![selectedColorIdx] : undefined;

  const hasFragranceOptions = Boolean(
    product.selectableFragranceOptions && product.selectableFragranceOptions.length > 0
  );
  const activeFragranceOpt = hasFragranceOptions
    ? product.selectableFragranceOptions![selectedFragranceIdx]
    : undefined;

  const hasFragrances = Boolean(product.selectableFragrances && product.selectableFragrances.length > 0);
  const activeFragrance = hasFragrances
    ? product.selectableFragrances![selectedFragranceIdx]
    : undefined;

  const hasSizes = Boolean(product.sizes && product.sizes.length > 0);
  const activeSize = hasSizes ? product.sizes![selectedSizeIdx] : undefined;
  const baseActivePrice = product.isInteractiveDeal
    ? product.onlinePrice ?? product.price ?? 4444
    : activeSize?.price ?? product.price ?? 0;
  const activePrice =
    hasFragranceOptions && activeFragranceOpt
      ? (product.price ?? 0) + (activeFragranceOpt.extraPrice ?? 0)
      : baseActivePrice;
  const activeImage = product.images[selectedImageIdx] ?? product.images[0];

  const eligiblePerfumes = getEligibleDealPerfumes();

  const sameCategory = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const fallbackOthers = PRODUCTS.filter(
    (p) =>
      p.category !== product.category &&
      p.id !== product.id &&
      (p.category === 'signature' || p.category === 'deals' || Boolean(p.tag))
  );
  const relatedProducts = [...sameCategory, ...fallbackOthers].slice(0, 4);

  const handleAddAction = (buyNow = false) => {
    if (product.isInteractiveDeal) {
      if (!dealPerfume1 || !dealPerfume2 || !dealPerfume3) {
        setDealError('Please select all three 30 ML perfumes to add this deal to your bag.');
        return;
      }
      const p1 = eligiblePerfumes.find((p) => String(p.id) === dealPerfume1);
      const p2 = eligiblePerfumes.find((p) => String(p.id) === dealPerfume2);
      const p3 = eligiblePerfumes.find((p) => String(p.id) === dealPerfume3);
      if (!p1 || !p2 || !p3) {
        setDealError('Please choose valid 30 ML perfumes from the list.');
        return;
      }
      setDealError('');
      const selectedItems: DealSelectionItem[] = [
        { name: p1.name, size: '30 ML' },
        { name: p2.name, size: '30 ML' },
        { name: p3.name, size: '30 ML' },
      ];
      if (customDealNote.trim()) {
        selectedItems.push({
          name: `Custom Request: ${customDealNote.trim()}`,
          size: 'Note',
        });
      }
      onAddDeal(product, selectedItems, buyNow);
      return;
    }

    if (hasFragranceOptions && activeFragranceOpt) {
      const bottleCost = product.price ?? 0;
      const perfumeCost = activeFragranceOpt.extraPrice ?? 0;
      const label =
        perfumeCost === 0
          ? `${activeFragranceOpt.name} (${formatPKR(bottleCost)})`
          : `${product.singleVolumeLabel ?? '5 ML Refiller'} + ${activeFragranceOpt.name} (Bottle ${formatPKR(bottleCost)} + 5 ML ${formatPKR(perfumeCost)})`;
      onAddRegular(product, label, activePrice, qty, buyNow, activeImage);
      return;
    }

    if (hasFragrances && activeFragrance) {
      onAddRegular(
        product,
        `${product.singleVolumeLabel ?? '15 ML'} — ${activeFragrance}`,
        activePrice,
        qty,
        buyNow,
        activeImage
      );
      return;
    }

    const baseSizeLabel = activeSize?.size ?? 'Standard';
    const finalLabel = activeColor ? `${baseSizeLabel} · Color: ${activeColor}` : baseSizeLabel;
    onAddRegular(product, finalLabel, activePrice, qty, buyNow, activeImage);
  };

  const buildDirectOrder = (): SavedOrder | null => {
    const cleanName = customer.name.trim();
    const cleanPhone = customer.phone.trim();
    const cleanAddress = customer.address.trim();

    let orderItem: CartItem;
    let itemSubtotal = 0;

    if (product.isInteractiveDeal) {
      const p1 = eligiblePerfumes.find((p) => String(p.id) === dealPerfume1);
      const p2 = eligiblePerfumes.find((p) => String(p.id) === dealPerfume2);
      const p3 = eligiblePerfumes.find((p) => String(p.id) === dealPerfume3);
      if (!p1 || !p2 || !p3) return null;
      const dealItems: DealSelectionItem[] = [
        { name: p1.name, size: '30 ML' },
        { name: p2.name, size: '30 ML' },
        { name: p3.name, size: '30 ML' },
      ];
      if (customDealNote.trim()) {
        dealItems.push({
          name: `Custom Request: ${customDealNote.trim()}`,
          size: 'Note',
        });
      }
      const dealPrice = product.onlinePrice ?? product.price ?? 4444;
      itemSubtotal = dealPrice;
      orderItem = {
        cartItemId: `direct-deal-${product.id}`,
        productId: product.id,
        name: product.name,
        size: '3 × 30 ML Bundle',
        price: dealPrice,
        img: product.images[0],
        bottleTone: product.bottleTone,
        silhouette: product.silhouette,
        qty: 1,
        isDeal: true,
        dealItems,
      };
    } else {
      const chosenSize =
        hasFragranceOptions && activeFragranceOpt
          ? (activeFragranceOpt.extraPrice ?? 0) === 0
            ? `${activeFragranceOpt.name} (${formatPKR(product.price ?? 0)})`
            : `${product.singleVolumeLabel ?? '5 ML Refiller'} + ${activeFragranceOpt.name} (Bottle ${formatPKR(product.price ?? 0)} + 5 ML ${formatPKR(activeFragranceOpt.extraPrice ?? 0)})`
          : hasFragrances && activeFragrance
            ? `${product.singleVolumeLabel ?? '15 ML'} — ${activeFragrance}`
            : activeColor
              ? `${activeSize?.size ?? 'Standard'} · Color: ${activeColor}`
              : activeSize?.size ?? 'Standard';
      itemSubtotal = activePrice * qty;
      orderItem = {
        cartItemId: `direct-${product.id}-${chosenSize}`,
        productId: product.id,
        name: product.name,
        size: chosenSize,
        price: activePrice,
        img: activeImage,
        isAttarTemplate: product.isAttarTemplate,
        attarLabel: product.attarLabel,
        bottleTone: product.bottleTone,
        silhouette: product.silhouette,
        qty,
      };
    }

    const deliveryFee =
      itemSubtotal >= STORE_CONFIG.freeShippingThreshold ? 0 : STORE_CONFIG.standardDeliveryFee;
    const total = itemSubtotal + deliveryFee;
    const refSeed = (product.id * 97 + itemSubtotal + qty * 13) % 8999;
    const orderRef = `SC-${refSeed + 1000}`;

    let msg = `NEW DIRECT ORDER (${orderRef}) - SUDDAIS COLLECTION\n\n`;
    if (cleanName) msg += `Customer Name: ${cleanName}\n`;
    if (cleanPhone) msg += `Phone Number: ${cleanPhone}\n`;
    if (cleanAddress) msg += `Delivery Address: ${cleanAddress}\n`;
    if (cleanName || cleanPhone || cleanAddress) msg += '\n';

    msg += `Order Details:\n`;
    if (orderItem.isDeal && orderItem.dealItems) {
      msg += `1. ${orderItem.name} (Qty: 1) - ${formatPKR(itemSubtotal)}\n`;
      orderItem.dealItems.forEach((di) => {
        msg += `   - ${di.name} (${di.size})\n`;
      });
    } else {
      msg += `1. ${orderItem.name} (${orderItem.size}) x ${orderItem.qty} = ${formatPKR(itemSubtotal)}\n`;
    }
    msg += `Product Link: ${getProductShareUrl(product.id)}\n`;
    if (orderItem.img) {
      msg += `Photo: ${resolvePublicAssetUrl(orderItem.img)}\n`;
    }

    msg += `\nSubtotal: ${formatPKR(itemSubtotal)}\n`;
    msg += `Delivery: ${deliveryFee === 0 ? 'FREE SHIPPING' : formatPKR(deliveryFee)}\n`;
    msg += `Total Payable: ${formatPKR(total)}\n`;
    if (!cleanName || !cleanPhone || !cleanAddress) {
      msg += `\n(Please share your Name, Mobile Number & Delivery Address in reply to confirm.)\n`;
    }
    msg += `\nPlease confirm my order. Thank you!`;

    return {
      orderRef,
      customerName: cleanName || 'Valued Customer',
      customerPhone: cleanPhone,
      customerAddress: cleanAddress,
      items: [orderItem],
      subtotal: itemSubtotal,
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

  const directOrder = buildDirectOrder();

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-ink-muted)] transition-colors hover:text-[var(--color-obsidian)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-brass)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to collection</span>
      </button>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
        {/* Sticky Gallery Left */}
        <div className="lg:col-span-6 lg:sticky lg:top-28">
          <div className="aspect-square w-full overflow-hidden border border-[var(--color-hairline)] bg-[#f6f3ec] sm:aspect-[4/4]">
            <ProductVisual
              name={product.name}
              image={product.images[selectedImageIdx]}
              imageFit={product.imageFit}
              isAttarTemplate={product.isAttarTemplate}
              attarLabel={product.attarLabel}
              bottleTone={product.bottleTone}
              silhouette={product.silhouette}
              volumeHint={activeSize?.size}
            />
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-16 w-20 overflow-hidden border transition-colors ${
                    idx === selectedImageIdx
                      ? 'border-[var(--color-obsidian)]'
                      : 'border-[var(--color-hairline)] opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${product.name} view ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Details Right */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-ink-muted)]">
            <span>{getCategoryLabel(product.category)}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {product.rating} rating ({product.reviewCount} reviews)
            </span>
            {product.tag && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[var(--color-brass)]">{product.tag}</span>
              </>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
            <h1 className="font-display text-3xl font-semibold leading-tight text-[var(--color-obsidian)] sm:text-4xl">
              {product.name}
            </h1>
            <div className="flex shrink-0 items-center gap-2 pt-1">
              {onShare && (
                <button
                  type="button"
                  onClick={() => onShare(product)}
                  className="inline-flex h-9 items-center gap-1.5 border border-[var(--color-hairline)] bg-white px-3 text-xs font-semibold text-[var(--color-gold-deep)] transition-colors hover:border-[var(--color-gold-deep)] hover:bg-[var(--color-stone-bg)]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share</span>
                </button>
              )}
              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildProductShareText(product))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 border border-[var(--color-whatsapp)]/30 bg-[#eefaf3] px-3 text-xs font-semibold text-[var(--color-whatsapp)] transition-colors hover:bg-[var(--color-whatsapp)] hover:text-white"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>Share WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Price Display */}
          <div className="mt-4 flex flex-wrap items-baseline gap-4 border-b border-[var(--color-hairline)] pb-5">
            {product.priceOnRequest ? (
              <>
                <span className="text-2xl font-semibold text-[var(--color-brass)]">
                  Price on Request
                </span>
                <span className="text-xs text-[var(--color-ink-muted)]">
                  Message us on WhatsApp for the latest price &amp; availability
                </span>
              </>
            ) : product.isInteractiveDeal ? (
              <>
                <span className="text-2xl font-semibold tabular-nums text-[var(--color-obsidian)]">
                  {formatPKR(product.onlinePrice ?? product.price ?? 4444)}
                </span>
                <span className="text-xs text-[var(--color-ink-muted)]">
                  3 × 30 ML Premium Deal · Custom scent requests welcome
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl font-semibold tabular-nums text-[var(--color-obsidian)]">
                  {formatPKR(activePrice)}
                </span>
                <span className="text-xs text-[var(--color-ink-muted)]">
                  Cash on Delivery available nationwide
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-ink-muted)]">
            {product.desc}
          </p>

          {/* Additive Refiller Selector (Empty Bottle Rs. 250 + Selected Perfume 5 ML Price) */}
          {!product.isInteractiveDeal && hasFragranceOptions && activeFragranceOpt && (
            <div className="mt-6 border border-[var(--color-brass)]/45 bg-[#f8f5ee] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`detail-fragrance-opt-${product.id}`}
                  className="text-xs font-semibold tracking-wide text-[var(--color-obsidian)] uppercase"
                >
                  Choose Empty Bottle or Add 5 ML Perfume
                </label>
                <span className="text-xs font-bold text-[var(--color-brass)] tabular-nums">
                  Total: {formatPKR(activePrice)}
                </span>
              </div>
              <select
                id={`detail-fragrance-opt-${product.id}`}
                value={selectedFragranceIdx}
                onChange={(e) => setSelectedFragranceIdx(Number(e.target.value))}
                className="mt-2.5 h-11 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm font-medium text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
              >
                {product.selectableFragranceOptions!.map((opt, idx) => {
                  const extra = opt.extraPrice ?? 0;
                  const bottle = product.price ?? 0;
                  return (
                    <option key={opt.name} value={idx}>
                      {extra === 0
                        ? `${opt.name} — ${formatPKR(bottle)}`
                        : `${opt.name} (+${formatPKR(extra)} for 5 ML = ${formatPKR(bottle + extra)})`}
                    </option>
                  );
                })}
              </select>

              <div className="mt-3 space-y-1 border-t border-[var(--color-hairline)] pt-2.5 text-xs">
                <div className="flex justify-between text-[var(--color-ink-muted)]">
                  <span>Empty 5 ML Refiller Bottle</span>
                  <span className="font-medium tabular-nums">{formatPKR(product.price ?? 0)}</span>
                </div>
                <div className="flex justify-between text-[var(--color-ink-muted)]">
                  <span>
                    {(activeFragranceOpt.extraPrice ?? 0) === 0
                      ? 'Perfume Fill (Empty Only)'
                      : `5 ML ${activeFragranceOpt.name}`}
                  </span>
                  <span className="font-medium tabular-nums">
                    {(activeFragranceOpt.extraPrice ?? 0) === 0
                      ? 'Rs. 0'
                      : `+${formatPKR(activeFragranceOpt.extraPrice ?? 0)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-1 font-semibold text-[var(--color-obsidian)]">
                  <span>Total Per Unit</span>
                  <span className="tabular-nums text-[var(--color-gold-deep)]">{formatPKR(activePrice)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Fixed-Volume Fragrance Name Selector (e.g. 15 ML Rs. 1,000) */}
          {!product.isInteractiveDeal && !hasFragranceOptions && hasFragrances && (
            <div className="mt-6 border border-[var(--color-brass)]/40 bg-[#f8f5ee] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`detail-fragrance-${product.id}`}
                  className="text-xs font-semibold tracking-wide text-[var(--color-obsidian)] uppercase"
                >
                  Select Perfume ({product.singleVolumeLabel ?? '15 ML'})
                </label>
                <span className="text-xs font-semibold text-[var(--color-brass)] tabular-nums">
                  {product.singleVolumeLabel ?? '15 ML'} Only · {formatPKR(activePrice)}
                </span>
              </div>
              <select
                id={`detail-fragrance-${product.id}`}
                value={selectedFragranceIdx}
                onChange={(e) => setSelectedFragranceIdx(Number(e.target.value))}
                className="mt-2.5 h-11 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm font-medium text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
              >
                {product.selectableFragrances!.map((scent, idx) => (
                  <option key={scent} value={idx}>
                    {scent} — {product.singleVolumeLabel ?? '15 ML'} ({formatPKR(activePrice)})
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-[var(--color-ink-muted)]">
                Every perfume listed above is available in this same {product.singleVolumeLabel ?? '15 ML'} bottle for {formatPKR(activePrice)}.
              </p>
            </div>
          )}

          {/* Color / Style Selector for Multi-Color Caps */}
          {!product.isInteractiveDeal && !hasFragranceOptions && !hasFragrances && hasColors && (
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--color-obsidian)] uppercase">
                Select Color / Design
              </p>
              <div className="flex flex-wrap gap-2">
                {product.selectableColors!.map((colorName, idx) => (
                  <button
                    key={colorName}
                    type="button"
                    onClick={() => setSelectedColorIdx(idx)}
                    className={`border px-3.5 py-2 text-xs font-semibold transition-all ${
                      selectedColorIdx === idx
                        ? 'bg-gold-gradient border-[var(--color-gold-deep)] text-white shadow-[0_3px_10px_rgba(143,104,18,0.22)]'
                        : 'border-[var(--color-hairline)] bg-white text-[var(--color-ink)] hover:border-[var(--color-gold-light)]'
                    }`}
                  >
                    {colorName}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Standard Variant Selector */}
          {!product.isInteractiveDeal && !hasFragranceOptions && !hasFragrances && hasSizes && (
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-semibold tracking-wide text-[var(--color-obsidian)] uppercase">
                Select Size
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {product.sizes!.map((variant, idx) => (
                  <button
                    key={variant.size}
                    type="button"
                    onClick={() => setSelectedSizeIdx(idx)}
                    className={`flex flex-col items-center justify-center border px-3 py-2.5 text-center transition-all ${
                      selectedSizeIdx === idx
                        ? 'bg-gold-gradient border-[var(--color-gold-deep)] text-white shadow-[0_3px_10px_rgba(143,104,18,0.22)]'
                        : 'border-[var(--color-hairline)] bg-white text-[var(--color-ink)] hover:border-[var(--color-gold-light)]'
                    }`}
                  >
                    <span className="text-xs font-semibold">{variant.size}</span>
                    <span
                      className={`mt-0.5 text-[11px] tabular-nums ${
                        selectedSizeIdx === idx ? 'text-[#fff3cf]' : 'text-[var(--color-ink-muted)]'
                      }`}
                    >
                      {formatPKR(variant.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Three Perfume Premium Deal Configurator */}
          {product.isInteractiveDeal && (
            <div className="mt-6 border border-[var(--color-brass)]/40 bg-[#f8f5ee] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-obsidian)]">
                <Gift className="h-4 w-4 text-[var(--color-brass)]" />
                <span>Select Your 3 Perfumes (30 ML Each)</span>
              </div>
              <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
                Default trio matches the photo (9 PM Rebel, Talib Signature &amp; Oud Mood), or change any slot to your favorite fragrance.
              </p>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label
                    htmlFor="deal-perfume-1"
                    className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    First 30 ML Perfume
                  </label>
                  <select
                    id="deal-perfume-1"
                    value={dealPerfume1}
                    onChange={(e) => {
                      setDealPerfume1(e.target.value);
                      setDealError('');
                    }}
                    className="h-11 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                  >
                    <option value="">Select first perfume (30 ML)</option>
                    {eligiblePerfumes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — 30 ML
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="deal-perfume-2"
                    className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    Second 30 ML Perfume
                  </label>
                  <select
                    id="deal-perfume-2"
                    value={dealPerfume2}
                    onChange={(e) => {
                      setDealPerfume2(e.target.value);
                      setDealError('');
                    }}
                    className="h-11 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                  >
                    <option value="">Select second perfume (30 ML)</option>
                    {eligiblePerfumes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — 30 ML
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="deal-perfume-3"
                    className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    Third 30 ML Perfume
                  </label>
                  <select
                    id="deal-perfume-3"
                    value={dealPerfume3}
                    onChange={(e) => {
                      setDealPerfume3(e.target.value);
                      setDealError('');
                    }}
                    className="h-11 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                  >
                    <option value="">Select third perfume (30 ML)</option>
                    {eligiblePerfumes.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — 30 ML
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="deal-custom-note"
                    className="mb-1.5 block text-xs font-semibold text-[var(--color-ink)]"
                  >
                    Any Custom Perfume Request? (Optional)
                  </label>
                  <input
                    id="deal-custom-note"
                    type="text"
                    value={customDealNote}
                    onChange={(e) => setCustomDealNote(e.target.value)}
                    placeholder="e.g. Tell us any other fragrance name we should craft"
                    className="h-11 w-full border border-[var(--color-hairline)] bg-white px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                  />
                </div>
              </div>

              <div className="mt-4 flex items-start gap-2 border-t border-[var(--color-hairline)] pt-3.5 text-xs text-[var(--color-whatsapp)]">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <span className="font-semibold">
                  Any 3 × 30 ML Perfumes for {formatPKR(product.onlinePrice ?? product.price ?? 4444)} — custom scents made to order
                </span>
              </div>

              {dealError && (
                <p className="mt-3 text-xs font-medium text-[#b42318]" role="alert">
                  {dealError}
                </p>
              )}
            </div>
          )}

          {/* Quantity + Buy Now & Add to Bag OR WhatsApp Price Inquiry */}
          <div className="mt-6 space-y-3">
            {product.priceOnRequest ? (
              <a
                href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                  [
                    `Assalam-o-Alaikum Suddais Collection, please share the price and availability for:`,
                    `${product.name}`,
                    activeColor ? `Color / Style: ${activeColor}` : '',
                    `Link: ${getProductShareUrl(product.id)}`,
                    activeImage ? `Photo: ${resolvePublicAssetUrl(activeImage)}` : '',
                  ]
                    .filter(Boolean)
                    .join('\n')
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[var(--color-whatsapp)] px-6 text-sm font-semibold tracking-wide text-white transition-opacity duration-150 hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Ask Price on WhatsApp</span>
              </a>
            ) : (
              <>
                {!product.isInteractiveDeal && (
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold tracking-wide text-[var(--color-ink-muted)] uppercase">
                      Quantity
                    </span>
                    <div className="inline-flex h-10 items-center border border-[var(--color-hairline)] bg-white">
                      <button
                        type="button"
                        onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                        className="flex h-full w-10 items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-stone-bg)]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold tabular-nums">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((prev) => prev + 1)}
                        className="flex h-full w-10 items-center justify-center text-[var(--color-ink)] hover:bg-[var(--color-stone-bg)]"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <a
                    href={directOrder?.whatsappUrl ?? '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      if (!directOrder) {
                        e.preventDefault();
                        setDealError('Please select all three 30 ML perfumes to order this deal.');
                        return;
                      }
                      setDealError('');
                      onDirectOrder(directOrder);
                    }}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 bg-[var(--color-whatsapp)] px-5 text-sm font-semibold tracking-wide text-white transition-colors duration-150 hover:bg-[var(--color-whatsapp-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>
                      {product.isInteractiveDeal
                        ? `Buy Now · ${formatPKR(product.onlinePrice ?? product.price ?? 4444)}`
                        : `Buy Now · ${formatPKR(activePrice * qty)}`}
                    </span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleAddAction(false)}
                    className="inline-flex h-12 w-full items-center justify-center gap-2 border-2 border-[var(--color-gold-deep)] bg-white px-5 text-sm font-semibold tracking-wide text-[var(--color-gold-deep)] transition-colors duration-150 hover:bg-[var(--color-stone-bg)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)]"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add to Bag</span>
                  </button>
                </div>
                <p className="text-[11px] text-[var(--color-ink-muted)]">
                  Tapping Buy Now opens WhatsApp immediately with your full order details ready to send.
                </p>
              </>
            )}
          </div>

          {/* Fragrance Notes Pyramid */}
          {product.notes && (
            <div className="mt-8 border-t border-[var(--color-hairline)] pt-6">
              <h2 className="font-display text-2xl font-semibold text-[var(--color-obsidian)]">
                Fragrance Notes
              </h2>
              <dl className="mt-4 divide-y divide-[var(--color-hairline)] text-sm">
                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between">
                  <dt className="font-medium text-[var(--color-obsidian)]">Top Notes</dt>
                  <dd className="text-[var(--color-ink-muted)] sm:text-right">{product.notes.top}</dd>
                </div>
                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between">
                  <dt className="font-medium text-[var(--color-obsidian)]">Heart Notes</dt>
                  <dd className="text-[var(--color-ink-muted)] sm:text-right">{product.notes.heart}</dd>
                </div>
                <div className="flex flex-col gap-1 py-2.5 sm:flex-row sm:justify-between">
                  <dt className="font-medium text-[var(--color-obsidian)]">Base Notes</dt>
                  <dd className="text-[var(--color-ink-muted)] sm:text-right">{product.notes.base}</dd>
                </div>
              </dl>
            </div>
          )}

          {/* Deal Breakdown */}
          {(product.howItWorks || product.dealIncludes) && (
            <div className="mt-8 border-t border-[var(--color-hairline)] pt-6">
              <h2 className="font-display text-2xl font-semibold text-[var(--color-obsidian)]">
                {product.howItWorks
                  ? 'How This Deal Works'
                  : product.category === 'watches'
                    ? 'Watch Specifications'
                    : 'What Is Included'}
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-[var(--color-ink-muted)]">
                {(product.howItWorks ?? product.dealIncludes!).map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1 w-1 shrink-0 bg-[var(--color-brass)]" aria-hidden="true" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 border-t border-[var(--color-hairline)] pt-12">
          <h2 className="font-display text-3xl font-semibold text-[var(--color-obsidian)]">
            You May Also Like
          </h2>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                onOpenDetail={onOpenDetail}
                onAddToCart={(p, size, price, img) => onAddRegular(p, size, price, 1, false, img)}
                onShare={onShare}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
