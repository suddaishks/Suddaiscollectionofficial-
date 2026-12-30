import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { STORE_ASSETS, STORE_CONFIG } from '../data/products';

interface AboutViewProps {
  onExploreShop: () => void;
}

export function AboutView({ onExploreShop }: AboutViewProps) {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 animate-fade-in">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <div className="aspect-square overflow-hidden border border-[var(--color-gold-light)]/70 bg-[var(--color-stone-bg)] shadow-gold">
            <img
              src={STORE_ASSETS.ceoSignatureMarble}
              alt="Suddais Collection C.E.O Signature Extrait de Parfum and luxury gift box"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <p className="text-xs font-semibold tracking-[0.12em] text-[var(--color-brass)] uppercase">
            Our Story
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-[var(--color-obsidian)]">
            About {STORE_CONFIG.brandName}
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--color-ink-muted)]">
            {STORE_CONFIG.brandName} is your destination for authentic, long-lasting oriental and western fine fragrances. Built with a genuine passion for perfumery in Karachi, we craft and curate scents that express calm confidence, elegance, and lasting memory.
          </p>
          <p className="mt-4 font-urdu text-lg text-[var(--color-obsidian)]" dir="rtl">
            {STORE_CONFIG.urduTagline}
          </p>
        </div>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 border-t border-[var(--color-hairline)] pt-10 sm:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-obsidian)]">
            What We Craft
          </h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            <li>
              <strong className="text-[var(--color-obsidian)]">Premium Spray Perfumes:</strong> Handcrafted impressions and refined blends delivering lasting projection.
            </li>
            <li>
              <strong className="text-[var(--color-obsidian)]">Pure Concentrated Attars:</strong> Non-alcoholic oils distilled with natural botanicals and agarwood.
            </li>
            <li>
              <strong className="text-[var(--color-obsidian)]">Signature House Blends:</strong> Exclusive creations including Talib and Red Silk.
            </li>
            <li>
              <strong className="text-[var(--color-obsidian)]">Prayer Essentials &amp; Oud:</strong> Breathable summer kufi caps and warm Arabian scents.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="font-display text-2xl font-semibold text-[var(--color-obsidian)]">
            Our Promise
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            Every bottle is filled with high-concentration oils carefully balanced for skin-friendly comfort and realistic everyday pricing. With direct WhatsApp ordering, Cash on Delivery across Pakistan, and free shipping over Rs. 5,000, finding your signature fragrance stays personal and straightforward.
          </p>
          <button
            type="button"
            onClick={onExploreShop}
            className="bg-gold-gradient mt-6 h-11 px-6 text-xs font-semibold tracking-wide text-white uppercase shadow-[0_4px_14px_rgba(143,104,18,0.24)] transition-opacity hover:opacity-95"
          >
            Explore the Collection
          </button>
        </div>
      </div>
    </section>
  );
}

export function ContactView() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 animate-fade-in">
      <p className="text-xs font-semibold tracking-[0.12em] text-[var(--color-brass)] uppercase">
        Get In Touch
      </p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-[var(--color-obsidian)]">
        Contact &amp; Store Visit
      </h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--color-ink-muted)]">
        Questions about fragrance notes, custom impressions, bundle deals, or bulk orders? Reach our Karachi store directly via WhatsApp, email, or visit in person for exclusive in-store pricing.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[var(--color-hairline)] pt-8 sm:grid-cols-2">
        <div className="border border-[var(--color-hairline)] bg-white p-6">
          <Phone className="h-5 w-5 text-[var(--color-brass)]" />
          <h2 className="mt-3 text-sm font-semibold text-[var(--color-obsidian)]">Phone &amp; WhatsApp</h2>
          <a
            href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm tabular-nums text-[var(--color-ink-muted)] hover:text-[var(--color-brass)]"
          >
            {STORE_CONFIG.displayPhone}
          </a>
        </div>

        <div className="border border-[var(--color-hairline)] bg-white p-6">
          <Mail className="h-5 w-5 text-[var(--color-brass)]" />
          <h2 className="mt-3 text-sm font-semibold text-[var(--color-obsidian)]">Email Address</h2>
          <a
            href={`mailto:${STORE_CONFIG.email}`}
            className="mt-1 inline-block break-all text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-brass)]"
          >
            {STORE_CONFIG.email}
          </a>
        </div>

        <div className="border border-[var(--color-hairline)] bg-white p-6">
          <ExternalLink className="h-5 w-5 text-[var(--color-brass)]" />
          <h2 className="mt-3 text-sm font-semibold text-[var(--color-obsidian)]">Instagram</h2>
          <a
            href={STORE_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-block text-sm text-[var(--color-ink-muted)] hover:text-[var(--color-brass)]"
          >
            {STORE_CONFIG.instagramHandle}
          </a>
        </div>

        <div className="border border-[var(--color-hairline)] bg-white p-6">
          <MapPin className="h-5 w-5 text-[var(--color-brass)]" />
          <h2 className="mt-3 text-sm font-semibold text-[var(--color-obsidian)]">Karachi Store Address</h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-ink-muted)]">
            {STORE_CONFIG.address}
          </p>
        </div>
      </div>

      <div className="mt-10">
        <a
          href={`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent('Hello Suddais Collection, I would like assistance choosing a fragrance.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-12 items-center gap-2 bg-[var(--color-whatsapp)] px-7 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-whatsapp-hover)]"
        >
          <span>Chat With Us on WhatsApp</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
