import { STORE_ASSETS, STORE_CONFIG } from '../data/products';
import { CategoryId, ViewMode } from '../types';

interface FooterProps {
  onSelectCategory: (cat: CategoryId) => void;
  onNavigateView: (view: ViewMode) => void;
  onScrollToImpression: () => void;
}

export function Footer({ onSelectCategory, onNavigateView, onScrollToImpression }: FooterProps) {
  return (
    <footer className="mt-20 border-t border-[#2a2824] bg-[var(--color-obsidian)] text-[#d4cfc6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3">
              <img
                src={STORE_ASSETS.logo}
                alt={`${STORE_CONFIG.brandName} crest`}
                referrerPolicy="no-referrer"
                className="h-11 w-11 rounded-full border border-[var(--color-gold-light)]/50 bg-white object-cover"
              />
              <span className="font-display text-2xl font-semibold text-[#faf9f6]">
                {STORE_CONFIG.brandName}
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#b6b0a5]">
              Oriental and western fine fragrances, concentrated attars, and custom scent impressions crafted in Karachi, Pakistan.
            </p>
            <p className="mt-4 text-sm text-[#e6e1d7] tabular-nums">
              {STORE_CONFIG.displayPhone}
            </p>
            <a
              href={STORE_CONFIG.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-sm text-[var(--color-gold-light)] underline-offset-4 hover:underline"
            >
              Instagram {STORE_CONFIG.instagramHandle}
            </a>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#faf9f6] uppercase">
              Collections
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#b6b0a5]">
              <li>
                <button type="button" onClick={() => onSelectCategory('all')} className="hover:text-white transition-colors">
                  All Products
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('signature')} className="hover:text-white transition-colors">
                  Signature Perfumes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('deals')} className="hover:text-white transition-colors">
                  Deals &amp; Offers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('mens-perfume')} className="hover:text-white transition-colors">
                  Men&apos;s Perfumes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('womens-perfume')} className="hover:text-white transition-colors">
                  Women&apos;s Perfumes
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('attar')} className="hover:text-white transition-colors">
                  Attars Collection
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('watches')} className="hover:text-white transition-colors">
                  Watches (SHHORS)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('bakhoor')} className="hover:text-white transition-colors">
                  Bakhoor &amp; Burners
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onSelectCategory('accessories')} className="hover:text-white transition-colors">
                  Purses &amp; Accessories
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#faf9f6] uppercase">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#b6b0a5]">
              <li>
                <button type="button" onClick={() => onNavigateView('about')} className="hover:text-white transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateView('contact')} className="hover:text-white transition-colors">
                  Contact &amp; Store Location
                </button>
              </li>
              <li>
                <button type="button" onClick={onScrollToImpression} className="hover:text-white transition-colors">
                  Custom Impression Request
                </button>
              </li>
              <li>
                <a
                  href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('Hello Suddais Collection, I have a question about an order.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Order on WhatsApp
                </a>
              </li>
            </ul>
          </div>

          {/* Ordering & Payment Terms */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.12em] text-[#faf9f6] uppercase">
              Delivery &amp; Payment
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-[#b6b0a5]">
              Free delivery on orders over Rs. 5,000. Standard nationwide shipping Rs. 200 across Pakistan.
            </p>
            <p className="mt-4 text-xs text-[#d4cfc6]">
              Cash on Delivery · EasyPaisa · JazzCash · Bank Transfer
            </p>
            <p className="mt-4 text-xs leading-relaxed text-[#9f998e]">
              {STORE_CONFIG.address}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[#2a2824] pt-6 text-xs text-[#9f998e] sm:flex-row">
          <p>&copy; 2026 {STORE_CONFIG.brandName}. All Rights Reserved.</p>
          <p className="font-urdu text-sm text-[#c9c3b8]" dir="rtl">
            {STORE_CONFIG.urduTagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
