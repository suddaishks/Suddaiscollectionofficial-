import { Check, ExternalLink } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { STORE_CONFIG } from '../data/products';

export function CustomImpressionSection() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [perfume, setPerfume] = useState('');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [readyUrl, setReadyUrl] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanPerfume = perfume.trim();

    if (!cleanName || !cleanPhone || !cleanPerfume) {
      setError('Please fill in your name, 11-digit WhatsApp number, and desired perfume name.');
      return;
    }
    if (cleanPhone.length !== 11) {
      setError('WhatsApp number must be exactly 11 digits (e.g. 03182187575).');
      return;
    }

    setError('');
    let msg = `Hello Suddais Collection!\n\nI would like to request a Custom Perfume Impression.\n\n`;
    msg += `Name: ${cleanName}\n`;
    msg += `WhatsApp: ${cleanPhone}\n`;
    msg += `Requested Perfume: ${cleanPerfume}\n`;
    if (details.trim()) {
      msg += `Additional Details: ${details.trim()}\n`;
    }
    msg += `\nPlease share availability, bottle sizes, and pricing.`;

    setReadyUrl(`https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`);
  };

  return (
    <section
      id="custom-impression"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 gap-10 border border-[var(--color-gold-light)]/50 bg-gradient-to-br from-white via-[#fcf7eb] to-[#f4e9cf] p-6 shadow-[0_8px_30px_rgba(153,112,20,0.08)] sm:p-10 lg:grid-cols-12 lg:items-center">
        {/* Editorial Left Copy */}
        <div className="lg:col-span-5">
          <p className="text-xs font-bold tracking-[0.12em] text-[var(--color-gold-deep)] uppercase">
            Bespoke Impressions
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold leading-tight text-[var(--color-ink)] sm:text-4xl text-balance">
            Looking for a fragrance not listed here?
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--color-ink-muted)] sm:text-[15px]">
            Tell us the designer or niche perfume you love. {STORE_CONFIG.brandName} blends concentrated inspired impressions in spray bottles or pure non-alcoholic attar oils tailored to your preference.
          </p>
          <p className="mt-5 font-urdu text-lg text-[var(--color-gold-deep)]" dir="rtl">
            {STORE_CONFIG.urduTagline}
          </p>
        </div>

        {/* Form Right */}
        <div className="border border-[var(--color-hairline)] bg-white p-6 lg:col-span-7">
          {readyUrl ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#e8f5ed] text-[var(--color-whatsapp)]">
                <Check className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-[var(--color-obsidian)]">
                Request Ready to Send
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--color-ink-muted)]">
                Your custom impression request for <strong>{perfume}</strong> is prepared. Tap below to message our team on WhatsApp.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href={readyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 bg-[var(--color-whatsapp)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-whatsapp-hover)]"
                >
                  <span>Send on WhatsApp</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setReadyUrl(null);
                    setPerfume('');
                    setDetails('');
                  }}
                  className="h-11 border border-[var(--color-hairline)] px-5 text-sm font-medium text-[var(--color-ink)] hover:border-[var(--color-obsidian)]"
                >
                  Request Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="imp-name" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    Full Name
                  </label>
                  <input
                    id="imp-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value.replace(/[^a-zA-Z\s]/g, ''));
                      setError('');
                    }}
                    placeholder="Your full name"
                    className="h-10 w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="imp-phone" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                    WhatsApp Number (11 digits)
                  </label>
                  <input
                    id="imp-phone"
                    type="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 11));
                      setError('');
                    }}
                    placeholder="03XXXXXXXXX"
                    className="h-10 w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] px-3 text-sm tabular-nums text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="imp-perfume" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                  Desired Perfume Name
                </label>
                <input
                  id="imp-perfume"
                  type="text"
                  value={perfume}
                  onChange={(e) => {
                    setPerfume(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g. Dior Sauvage, Bleu de Chanel, YSL Libre"
                  className="h-10 w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] px-3 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                  required
                />
              </div>

              <div>
                <label htmlFor="imp-details" className="mb-1 block text-xs font-medium text-[var(--color-ink-muted)]">
                  Preferred Size or Format (Optional)
                </label>
                <textarea
                  id="imp-details"
                  rows={2}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="30 ML or 50 ML spray, pure attar oil, or special instructions"
                  className="w-full border border-[var(--color-hairline)] bg-[var(--color-alabaster)] px-3 py-2 text-sm text-[var(--color-ink)] outline-none focus:border-[var(--color-brass)]"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#b42318]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="bg-gold-gradient h-11 w-full text-xs font-semibold tracking-wide text-white uppercase shadow-[0_4px_14px_rgba(143,104,18,0.22)] transition-opacity hover:opacity-95"
              >
                Prepare Custom Request
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
