import { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowRight, Instagram, MessageCircle } from 'lucide-react';
import { db, sanitizeId } from '../lib/firebase';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';
import { useStore } from '../lib/storeContext';

export function Footer() {
  const { navigate, settings, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const id = sanitizeId(trimmed.replace(/[@.]/g, '-')) + '-' + Date.now().toString(36);
      await setDoc(doc(db, 'subscribers', id), {
        email: trimmed,
        subscribedAt: serverTimestamp(),
      });
      setSubscribed(true);
      setEmail('');
      showToast('Welcome to the Maison Rosé circle');
    } catch {
      setError('Unable to subscribe right now. Please try again shortly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#340C1A] text-[#F9EDF1] pt-16 pb-10">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-white/12">
          {/* Brand + Newsletter */}
          <div className="md:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-white tracking-tight">
              {settings.brandName}
            </h2>
            <p className="text-sm text-[#DFC4CE] leading-relaxed max-w-sm">
              Handcrafted small-batch ice cream, Italian gelato, velvet soft serve, and bespoke
              celebration cakes poured fresh every morning.
            </p>

            <form onSubmit={handleSubscribe} className="pt-2 max-w-sm">
              <label htmlFor="footer-newsletter" className="block text-xs font-medium text-[#EBD5DD] mb-2">
                Seasonal releases & private tasting invitations
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="you@example.com"
                  className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-sm text-white placeholder:text-[#CFAEB9] focus:outline-none focus:border-white/50"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-full bg-[#F4E3E8] text-[#340C1A] text-xs font-semibold hover:bg-white transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  {submitting ? 'Joining' : 'Join'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {error && <p className="mt-2 text-xs text-[#F5B0C5]">{error}</p>}
              {subscribed && (
                <p className="mt-2 text-xs text-[#E7D3DA]">
                  Thank you for subscribing — your next seasonal menu preview is on its way.
                </p>
              )}
            </form>
          </div>

          {/* Boutique links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9B6C3]">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[#EFE0E5]">
              <li>
                <button onClick={() => navigate('menu')} className="hover:text-white transition-colors">
                  Our Menu
                </button>
              </li>
              <li>
                <button onClick={() => navigate('offers')} className="hover:text-white transition-colors">
                  Special Offers
                </button>
              </li>
              <li>
                <button onClick={() => navigate('gallery')} className="hover:text-white transition-colors">
                  Gallery
                </button>
              </li>
              <li>
                <button onClick={() => navigate('about')} className="hover:text-white transition-colors">
                  About Us
                </button>
              </li>
              <li>
                <button onClick={() => navigate('wishlist')} className="hover:text-white transition-colors">
                  Saved Favorites
                </button>
              </li>
            </ul>
          </div>

          {/* Support links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9B6C3]">Order & Info</h3>
            <ul className="space-y-2.5 text-sm text-[#EFE0E5]">
              <li>
                <button onClick={() => navigate('cart')} className="hover:text-white transition-colors">
                  Shopping Bag
                </button>
              </li>
              <li>
                <button onClick={() => navigate('checkout')} className="hover:text-white transition-colors">
                  Checkout
                </button>
              </li>
              <li>
                <button onClick={() => navigate('contact')} className="hover:text-white transition-colors">
                  Contact & Map
                </button>
              </li>
              <li>
                <button onClick={() => navigate('admin')} className="hover:text-white transition-colors">
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Visit */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9B6C3]">Visit Our Parlor</h3>
            <p className="text-sm text-[#EFE0E5] leading-relaxed">{settings.address}</p>
            <p className="text-xs text-[#CFAEB9] leading-relaxed">{settings.openingHours}</p>
            <p className="text-sm text-[#EFE0E5] tabular-nums">{settings.phone}</p>
            <div className="pt-2 flex items-center gap-3">
              <a
                href={buildGeneralWhatsAppUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <button
                type="button"
                onClick={() => navigate('gallery')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                {settings.instagramHandle}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CFAEB9]">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('privacy')} className="hover:text-white transition-colors">
              Privacy Policy
            </button>
            <button onClick={() => navigate('terms')} className="hover:text-white transition-colors">
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
