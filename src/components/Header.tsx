import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { ACTIVE_OFFERS, CATEGORY_ITEMS, STORE_ASSETS, STORE_CONFIG } from '../data/products';
import { CategoryId, ViewMode } from '../types';

interface HeaderProps {
  activeView: ViewMode;
  activeCategory: CategoryId;
  cartCount: number;
  onNavigateHome: () => void;
  onSelectCategory: (cat: CategoryId) => void;
  onNavigateView: (view: ViewMode) => void;
  onOpenCart: () => void;
}

export function Header({
  activeView,
  activeCategory,
  cartCount,
  onNavigateHome,
  onSelectCategory,
  onNavigateView,
  onOpenCart,
}: HeaderProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; active: boolean; action: () => void }[] = [
    {
      label: 'Shop',
      active: activeView === 'home' && activeCategory === 'all',
      action: () => onSelectCategory('all'),
    },
    {
      label: 'Signature',
      active: activeView === 'home' && activeCategory === 'signature',
      action: () => onSelectCategory('signature'),
    },
    {
      label: 'Deals',
      active: activeView === 'home' && activeCategory === 'deals',
      action: () => onSelectCategory('deals'),
    },
    {
      label: 'About',
      active: activeView === 'about',
      action: () => onNavigateView('about'),
    },
    {
      label: 'Contact',
      active: activeView === 'contact',
      action: () => onNavigateView('contact'),
    },
  ];

  const handleNavClick = (fn: () => void) => {
    setMobileMenuOpen(false);
    fn();
  };

  return (
    <div className="sticky top-0 z-40 w-full">
      {/* Slim Dismissible Gold Announcement Bar */}
      {bannerVisible && (
        <div className="bg-gold-shimmer-bar flex h-8 w-full items-center justify-between px-3 text-[11px] font-semibold tracking-wide text-white sm:px-6">
          <div className="min-w-0 flex-1 truncate text-center drop-shadow-[0_1px_1px_rgba(43,33,19,0.28)]">
            {ACTIVE_OFFERS.announcementText}
          </div>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            className="ml-2 shrink-0 text-white/90 transition-colors hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-white"
            aria-label="Dismiss announcement"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Responsive White & Gold Top Bar */}
      <header className="w-full border-b border-[var(--color-hairline)] bg-white/95 shadow-[0_2px_18px_rgba(153,112,20,0.08)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Brand Crest + Flexible Wordmark */}
          <button
            type="button"
            onClick={() => handleNavClick(onNavigateHome)}
            className="flex min-w-0 flex-1 items-center gap-2 text-left md:flex-none md:shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-brass)]"
          >
            <img
              src={STORE_ASSETS.logo}
              alt={`${STORE_CONFIG.brandName} crest`}
              referrerPolicy="no-referrer"
              className="h-8 w-8 shrink-0 rounded-full border border-[var(--color-gold-light)] bg-white object-cover shadow-[0_2px_8px_rgba(184,139,30,0.22)] sm:h-9 sm:w-9"
            />
            <span className="truncate font-display text-[18px] font-bold tracking-[0.03em] text-[var(--color-gold-deep)] sm:text-[21px] md:text-[23px]">
              Suddais Collection
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Links (Tablet/Desktop) */}
          <nav className="hidden items-center gap-6 lg:gap-7 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-brass)] ${
                  item.active
                    ? 'text-[var(--color-obsidian)]'
                    : 'text-[var(--color-ink-muted)] hover:text-[var(--color-obsidian)]'
                }`}
              >
                {item.label}
                {item.active && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--color-brass)]"
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Bag + Mobile Menu Toggle (always visible on right edge) */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenCart}
              className="bg-gold-gradient inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold tracking-wide text-white whitespace-nowrap shadow-[0_3px_12px_rgba(143,104,18,0.28)] transition-opacity duration-150 sm:h-10 sm:gap-2 sm:px-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brass)]"
              aria-label={`Open shopping bag with ${cartCount} items`}
            >
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums text-[#fff6dc]">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--color-hairline)] bg-white text-[var(--color-gold-deep)] transition-colors hover:bg-[var(--color-stone-bg)] md:hidden"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Full-Width Responsive Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            className="w-full max-h-[80vh] overflow-y-auto border-t border-[var(--color-hairline)] bg-white px-4 py-4 shadow-lg md:hidden animate-fade-in"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item.action)}
                  className={`flex h-11 w-full items-center justify-between rounded-md px-3 text-left text-sm font-semibold transition-colors ${
                    item.active
                      ? 'bg-gold-gradient text-white'
                      : 'text-[var(--color-ink)] hover:bg-[var(--color-stone-bg)]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-4 border-t border-[var(--color-hairline)] pt-3">
              <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.08em] text-[var(--color-ink-muted)] uppercase">
                Categories
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {CATEGORY_ITEMS.filter((c) => c.id !== 'all').map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleNavClick(() => onSelectCategory(cat.id))}
                    className={`rounded-md border px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      activeView === 'home' && activeCategory === cat.id
                        ? 'border-[var(--color-brass)] bg-[#f6f1e4] text-[var(--color-obsidian)]'
                        : 'border-[var(--color-hairline)] bg-white text-[var(--color-ink-muted)]'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
