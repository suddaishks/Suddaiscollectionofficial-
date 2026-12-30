import { ArrowRight, MessageCircle, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AddedToBagModal } from './components/AddedToBagModal';
import { CartDrawer } from './components/CartDrawer';
import { CustomImpressionSection } from './components/CustomImpressionSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AboutView, ContactView } from './components/InfoViews';
import { OrderConfirmationView } from './components/OrderConfirmationView';
import { ProductCard } from './components/ProductCard';
import { ProductDetailView } from './components/ProductDetailView';
import {
  ACTIVE_OFFERS,
  CATEGORY_ITEMS,
  formatPKR,
  getCategoryLabel,
  PRODUCTS,
  STORE_ASSETS,
  STORE_CONFIG,
} from './data/products';
import {
  CartItem,
  CategoryId,
  CustomerDetails,
  DealSelectionItem,
  Product,
  SavedOrder,
  ViewMode,
} from './types';

const CART_STORAGE_KEY = 'suddais_cart_v1';
const ORDER_STORAGE_KEY = 'suddais_last_order_v1';
const DELIVERY_PROMPT_KEY = 'suddais_delivery_prompt_dismissed_v1';

export default function App() {
  const [activeView, setActiveView] = useState<ViewMode>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedPopupItem, setAddedPopupItem] = useState<CartItem | null>(null);
  const [deliveryPromptOpen, setDeliveryPromptOpen] = useState(false);
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<SavedOrder | null>(() => {
    try {
      const raw = localStorage.getItem(ORDER_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as SavedOrder;
      if (
        parsed &&
        typeof parsed.orderRef === 'string' &&
        Array.isArray(parsed.items) &&
        typeof parsed.total === 'number'
      ) {
        return parsed;
      }
      localStorage.removeItem(ORDER_STORAGE_KEY);
      return null;
    } catch {
      return null;
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [customer, setCustomer] = useState<CustomerDetails>({
    name: '',
    phone: '',
    address: '',
  });

  const catalogRef = useRef<HTMLDivElement>(null);
  const savedScrollRef = useRef<number>(0);
  const toastTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (lastOrder) {
      setActiveView('thankyou');
    }
  }, []);

  // Show dismissible rotating offers notice once per session after 8s dwell
  useEffect(() => {
    try {
      if (sessionStorage.getItem(DELIVERY_PROMPT_KEY)) return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => {
      setDeliveryPromptOpen(true);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, []);

  // Rotate tasteful offers softly every 7.5 seconds while visible
  useEffect(() => {
    if (!deliveryPromptOpen || cartOpen || addedPopupItem) return;
    const interval = window.setInterval(() => {
      setActiveOfferIdx((prev) => (prev + 1) % 4);
    }, 7500);
    return () => window.clearInterval(interval);
  }, [deliveryPromptOpen, cartOpen, addedPopupItem]);

  const dismissDeliveryPrompt = () => {
    setDeliveryPromptOpen(false);
    try {
      sessionStorage.setItem(DELIVERY_PROMPT_KEY, '1');
    } catch {
      // Ignore storage error
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const upsellSuggestions = useMemo(() => {
    const inCartIds = new Set(cart.map((c) => c.productId));
    return PRODUCTS.filter(
      (p) =>
        !p.priceOnRequest &&
        !p.isInteractiveDeal &&
        !inCartIds.has(p.id) &&
        (p.category === 'deals' || p.category === 'signature' || p.category === 'kufi' || Boolean(p.tag))
    ).slice(0, 2);
  }, [cart]);

  const featuredDeal = useMemo(
    () => PRODUCTS.find((p) => p.id === ACTIVE_OFFERS.featuredDealId) ?? PRODUCTS[0],
    []
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
      if (!matchesCategory && !q) return false;
      if (!q) return matchesCategory;
      return (
        product.name.toLowerCase().includes(q) ||
        getCategoryLabel(product.category).toLowerCase().includes(q) ||
        product.desc.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const scrollToCatalog = () => {
    requestAnimationFrame(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleNavigateHome = () => {
    localStorage.removeItem(ORDER_STORAGE_KEY);
    setLastOrder(null);
    setSearchQuery('');
    setActiveCategory('all');
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat: CategoryId, shouldScroll = true) => {
    setActiveView('home');
    setActiveCategory(cat);
    setSearchQuery('');
    if (shouldScroll) {
      setTimeout(scrollToCatalog, 40);
    }
  };

  const handleNavigateView = (view: ViewMode) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleScrollToImpression = () => {
    setActiveView('home');
    setTimeout(() => {
      const el = document.getElementById('custom-impression');
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleOpenDetail = (product: Product) => {
    savedScrollRef.current = window.scrollY;
    setSelectedProduct(product);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleBackFromDetail = () => {
    setActiveView('home');
    setTimeout(() => {
      window.scrollTo({ top: savedScrollRef.current, behavior: 'instant' });
    }, 20);
  };

  const handleAddRegularToCart = (
    product: Product,
    size: string,
    price: number,
    qty = 1,
    buyNow = false
  ) => {
    const cartItemId = `${product.id}-${size}`;
    const newItem: CartItem = {
      cartItemId,
      productId: product.id,
      name: product.name,
      size,
      price,
      img: product.images[0],
      isAttarTemplate: product.isAttarTemplate,
      attarLabel: product.attarLabel,
      bottleTone: product.bottleTone,
      silhouette: product.silhouette,
      qty,
    };

    setCart((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.cartItemId === cartItemId ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [...prev, newItem];
    });

    if (buyNow) {
      setAddedPopupItem(null);
      setCartOpen(true);
    } else {
      setAddedPopupItem(newItem);
    }
  };

  const handleAddDealToCart = (
    product: Product,
    dealItems: DealSelectionItem[],
    buyNow = false
  ) => {
    const cartItemId = `deal-${product.id}-${Date.now()}`;
    const dealCartItem: CartItem = {
      cartItemId,
      productId: product.id,
      name: product.name,
      size: '3 × 30 ML Bundle',
      price: product.onlinePrice ?? product.price ?? 4444,
      img: product.images[0],
      bottleTone: product.bottleTone,
      silhouette: product.silhouette,
      qty: 1,
      isDeal: true,
      dealItems,
    };
    setCart((prev) => [...prev, dealCartItem]);

    if (buyNow) {
      setAddedPopupItem(null);
      setCartOpen(true);
    } else {
      setAddedPopupItem(dealCartItem);
    }
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleCompleteOrder = (order: SavedOrder) => {
    setLastOrder(order);
    try {
      localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // Ignore storage quota errors
    }
    setCart([]);
    setCartOpen(false);
    setActiveView('thankyou');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueShopping = () => {
    localStorage.removeItem(ORDER_STORAGE_KEY);
    setLastOrder(null);
    setActiveView('home');
    setActiveCategory('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[var(--color-alabaster)] text-[var(--color-ink)]">
      <Header
        activeView={activeView}
        activeCategory={activeCategory}
        cartCount={cartCount}
        onNavigateHome={handleNavigateHome}
        onSelectCategory={(cat) => handleSelectCategory(cat, true)}
        onNavigateView={handleNavigateView}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            {/* Section 1: Storefront Hero */}
            <section className="relative bg-[var(--color-obsidian)] text-[#faf9f6]">
              <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch lg:grid-cols-12">
                {/* Editorial Copy Column */}
                <div className="flex flex-col justify-center px-4 py-14 sm:px-6 lg:col-span-5 lg:py-20 lg:pr-10 lg:pl-8">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[var(--color-gold-light)] uppercase">
                    Karachi Fragrance House
                  </p>
                  <h1 className="mt-3 font-display text-[clamp(2.35rem,4.2vw,3.6rem)] font-semibold leading-[1.08] tracking-tight text-balance text-white">
                    Timeless oud &amp; modern fine scents
                  </h1>
                  <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#d4cfc6]">
                    Signature spray perfumes, pure alcohol-free attars, and custom-blended fragrance impressions delivered nationwide with Cash on Delivery.
                  </p>
                  <p className="mt-4 font-urdu text-lg text-[var(--color-gold-light)]/95" dir="rtl">
                    {STORE_CONFIG.urduTagline}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={scrollToCatalog}
                      className="inline-flex h-12 items-center gap-2 bg-[var(--color-gold-light)] px-7 text-xs font-bold tracking-[0.06em] text-[var(--color-obsidian)] uppercase transition-colors hover:bg-[#e5c452] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(featuredDeal)}
                      className="border-b border-[#8f897e] pb-1 text-xs font-medium tracking-wide text-[#eae4da] transition-colors hover:border-[var(--color-gold-light)] hover:text-[var(--color-gold-light)]"
                    >
                      Shop Three Perfume Deal
                    </button>
                  </div>
                </div>

                {/* Full-Height Campaign Photography Column */}
                <div className="relative min-h-[260px] lg:col-span-7 lg:min-h-[460px]">
                  <img
                    src={STORE_ASSETS.ceoSignatureMarble}
                    alt="C.E.O Signature Extrait de Parfum by Suddais Collection"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--color-obsidian)]/40 via-transparent to-transparent lg:from-[var(--color-obsidian)]/65"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </section>

            {/* Section 2: Active Featured Offer Band */}
            <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 items-center overflow-hidden border border-[var(--color-hairline)] bg-white md:grid-cols-12">
                <div className="aspect-[16/9] md:col-span-6 lg:h-full lg:min-h-[340px]">
                  <img
                    src={STORE_ASSETS.trio9pmTalibOudMood}
                    alt="Three Perfume Premium Deal — 9 PM Rebel, Talib Signature Perfume, and Oud Mood by Suddais Collection"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <div className="p-6 sm:p-8 md:col-span-6 lg:p-10">
                  <p className="text-xs font-semibold tracking-[0.12em] text-[var(--color-brass)] uppercase">
                    Premium Trio Offer
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-[var(--color-obsidian)] sm:text-4xl">
                    {ACTIVE_OFFERS.featuredHeadline}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-ink-muted)] sm:text-[15px]">
                    {ACTIVE_OFFERS.featuredSubtext}
                  </p>
                  <div className="mt-5 flex flex-wrap items-baseline gap-4 text-sm">
                    <span className="text-xl font-semibold tabular-nums text-[var(--color-obsidian)]">
                      {formatPKR(featuredDeal.onlinePrice ?? featuredDeal.price ?? 4444)}
                    </span>
                    <span className="text-[var(--color-hairline)]" aria-hidden="true">|</span>
                    <span className="text-[var(--color-ink-muted)]">
                      Any 3 Perfumes (30 ML) · Custom scents available
                    </span>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleOpenDetail(featuredDeal)}
                      className="inline-flex h-11 items-center gap-2 bg-[var(--color-obsidian)] px-6 text-xs font-semibold tracking-wide text-white uppercase transition-colors hover:bg-[var(--color-brass)]"
                    >
                      <span>Configure This Deal</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory('deals', true)}
                      className="text-xs font-medium text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[var(--color-obsidian)]"
                    >
                      View all deals
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 3: Filterable Product Catalog */}
            <section
              ref={catalogRef}
              className="mx-auto max-w-7xl scroll-mt-24 px-4 pt-16 sm:px-6 lg:px-8"
            >
              <div className="flex flex-col justify-between gap-4 border-b border-[var(--color-hairline)] pb-6 lg:flex-row lg:items-end">
                <div>
                  <h2 className="font-display text-3xl font-semibold text-[var(--color-obsidian)] sm:text-4xl">
                    {searchQuery.trim()
                      ? `Search: "${searchQuery.trim()}"`
                      : getCategoryLabel(activeCategory)}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-ink-muted)] tabular-nums">
                    Showing {filteredProducts.length}{' '}
                    {filteredProducts.length === 1 ? 'item' : 'items'}
                  </p>
                </div>

                {/* Live Search Input */}
                <div className="relative w-full lg:w-72">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--color-ink-muted)]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search perfumes or attars..."
                    aria-label="Search perfumes or attars"
                    className="h-10 w-full border border-[var(--color-hairline)] bg-white pr-9 pl-9 text-sm text-[var(--color-ink)] outline-none transition-colors focus:border-[var(--color-brass)]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--color-ink-muted)] hover:text-[var(--color-obsidian)]"
                      aria-label="Clear search"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Clean Segmented Interactive Category Tabs */}
              <div
                className="mt-6 flex gap-1.5 overflow-x-auto pb-2"
                role="tablist"
                aria-label="Product categories"
              >
                {CATEGORY_ITEMS.map((cat) => {
                  const isActive = activeCategory === cat.id && !searchQuery.trim();
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setActiveCategory(cat.id);
                        setSearchQuery('');
                      }}
                      className={`h-9 shrink-0 whitespace-nowrap rounded-sm px-4 text-xs font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)] ${
                        isActive
                          ? 'bg-[var(--color-obsidian)] text-white'
                          : 'bg-[var(--color-stone-bg)] text-[var(--color-ink-muted)] hover:text-[var(--color-obsidian)]'
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  );
                })}
              </div>

              {/* Uniform 3-Column Desktop / 2-Column Tablet Grid */}
              {filteredProducts.length === 0 ? (
                <div className="mt-8 border border-[var(--color-hairline)] bg-white py-16 text-center">
                  <p className="font-display text-2xl text-[var(--color-obsidian)]">
                    No matching fragrances found
                  </p>
                  <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
                    Try another keyword or request a custom inspired impression below.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('all');
                    }}
                    className="mt-5 h-10 bg-[var(--color-obsidian)] px-5 text-xs font-semibold text-white"
                  >
                    Show All Products
                  </button>
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenDetail={handleOpenDetail}
                      onAddToCart={(p, size, price) =>
                        handleAddRegularToCart(p, size, price, 1)
                      }
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Section 4: Custom Perfume Impression Request */}
            <CustomImpressionSection />
          </>
        )}

        {activeView === 'detail' && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            onBack={handleBackFromDetail}
            onOpenDetail={handleOpenDetail}
            onAddRegular={handleAddRegularToCart}
            onAddDeal={handleAddDealToCart}
          />
        )}

        {activeView === 'about' && (
          <AboutView onExploreShop={() => handleSelectCategory('all', true)} />
        )}

        {activeView === 'contact' && <ContactView />}

        {activeView === 'thankyou' && lastOrder && (
          <OrderConfirmationView
            order={lastOrder}
            onContinueShopping={handleContinueShopping}
          />
        )}
      </main>

      <Footer
        onSelectCategory={(cat) => handleSelectCategory(cat, true)}
        onNavigateView={handleNavigateView}
        onScrollToImpression={handleScrollToImpression}
      />

      <AddedToBagModal
        addedItem={addedPopupItem}
        cartCount={cartCount}
        subtotal={cartSubtotal}
        suggestions={upsellSuggestions}
        onClose={() => setAddedPopupItem(null)}
        onCheckout={() => {
          setAddedPopupItem(null);
          setCartOpen(true);
        }}
        onQuickAdd={(prod) => {
          const firstSize = prod.sizes?.[0];
          const price = firstSize?.price ?? prod.price ?? 0;
          const sizeLabel = firstSize?.size ?? 'Standard';
          handleAddRegularToCart(prod, sizeLabel, price, 1, false);
          showToast(`${prod.name} added`);
        }}
        onOpenProduct={handleOpenDetail}
      />

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        customer={customer}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onChangeCustomer={setCustomer}
        onCompleteOrder={handleCompleteOrder}
      />

      {/* Floating WhatsApp Direct Contact */}
      <a
        href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('Hello Suddais Collection, I need assistance with an order.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed right-5 bottom-5 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-whatsapp)] text-white shadow-lg transition-transform duration-150 hover:scale-105 hover:bg-[var(--color-whatsapp-hover)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-whatsapp)]"
        aria-label="Chat with Suddais Collection on WhatsApp"
      >
        <MessageCircle className="h-5 w-5" />
      </a>

      {/* Tasteful Rotating Store Offers Popup (auto-hidden during checkout/modals) */}
      {deliveryPromptOpen && activeView !== 'thankyou' && !cartOpen && !addedPopupItem && (() => {
        const offers = [
          {
            eyebrow: 'Delivery Offer',
            title: 'Free Delivery over Rs. 5,000',
            text: 'Flat Rs. 200 delivery across Pakistan on orders under Rs. 5,000. Cash on Delivery available.',
            cta: 'Shop Collection',
            action: () => {
              dismissDeliveryPrompt();
              handleSelectCategory('all', true);
            },
          },
          {
            eyebrow: 'Signature Trio Deal',
            title: '3 Perfumes (30 ML) — Rs. 4,444',
            text: 'Get 9 PM Rebel, Talib Signature & Oud Mood — or pick any 3 custom fragrances.',
            cta: 'Open Deal',
            action: () => {
              dismissDeliveryPrompt();
              handleOpenDetail(featuredDeal);
            },
          },
          {
            eyebrow: 'Prayer Caps Offer',
            title: 'Kufi Caps: Buy 2 Get 1 Free',
            text: 'Choose any 3 finely crafted Islamic caps / Koofi Topi for Rs. 2,250 only.',
            cta: 'View Caps Deal',
            action: () => {
              dismissDeliveryPrompt();
              const kufiDeal = PRODUCTS.find((p) => p.id === 305);
              if (kufiDeal) handleOpenDetail(kufiDeal);
              else handleSelectCategory('deals', true);
            },
          },
          {
            eyebrow: 'Try Before You Buy',
            title: '30 × 1 ML Testers — Rs. 1,000',
            text: 'Explore thirty distinct attar and perfume vials in one introductory sample box.',
            cta: 'View Testers',
            action: () => {
              dismissDeliveryPrompt();
              const testers = PRODUCTS.find((p) => p.id === 303);
              if (testers) handleOpenDetail(testers);
              else handleSelectCategory('deals', true);
            },
          },
        ];
        const offer = offers[activeOfferIdx % offers.length];

        return (
          <div
            role="dialog"
            aria-label="Store Offers"
            className="fixed bottom-4 left-3 right-16 z-30 max-w-sm border border-[var(--color-gold-light)]/40 bg-[var(--color-obsidian)]/96 p-3.5 text-[#faf9f6] shadow-2xl backdrop-blur-sm sm:bottom-5 sm:left-5 sm:right-auto sm:p-4 animate-fade-in"
          >
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.12em] text-[var(--color-gold-light)] uppercase">
                  {offer.eyebrow}
                </p>
                <h3 className="mt-0.5 font-display text-lg font-semibold leading-snug text-white sm:text-xl">
                  {offer.title}
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#d4cfc6] sm:text-xs">
                  {offer.text}
                </p>
              </div>
              <button
                type="button"
                onClick={dismissDeliveryPrompt}
                className="shrink-0 p-1 text-[#b6b0a5] hover:text-white"
                aria-label="Close offers popup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={offer.action}
                className="h-8 bg-[var(--color-gold-light)] px-3.5 text-[11px] font-bold text-[var(--color-obsidian)] transition-colors hover:bg-[#e5c452]"
              >
                {offer.cta}
              </button>
              <div className="flex items-center gap-1.5" aria-label="Offer slides">
                {offers.map((o, idx) => (
                  <button
                    key={o.eyebrow}
                    type="button"
                    onClick={() => setActiveOfferIdx(idx)}
                    aria-label={`Show offer ${idx + 1}: ${o.title}`}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === activeOfferIdx
                        ? 'w-4 bg-[var(--color-gold-light)]'
                        : 'w-1.5 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 bg-[var(--color-obsidian)] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#faf9f6] shadow-xl animate-fade-in"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
