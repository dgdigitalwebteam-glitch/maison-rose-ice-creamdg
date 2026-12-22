import { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, ArrowRight, Check, Copy, Star, X } from 'lucide-react';
import { DessertMedia } from '../components/DessertMedia';
import { ProductCard } from '../components/ProductCard';
import { GALLERY_ITEMS, STUDIO_IMAGES } from '../data/seedData';
import { db, sanitizeId } from '../lib/firebase';
import { useStore } from '../lib/storeContext';

export function HomePage() {
  const { navigate, products, categories, discounts, reviews, settings, showToast } = useStore();
  const [bannerOpen, setBannerOpen] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [newsletterError, setNewsletterError] = useState('');

  const featuredProducts = products.filter((p) => p.featured);
  const bestsellers = products.filter((p) => p.bestseller).slice(0, 6);
  const spotlightCollections = categories.filter((c) => Boolean(c.imageUrl)).slice(0, 6);
  const activeOffer = discounts.find((d) => d.active);

  const visibleCount = 3;
  const maxSlide = Math.max(0, featuredProducts.length - visibleCount);

  const handleCopyCode = (code: string) => {
    void navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Copied coupon code ${code}`);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError('');
    const trimmed = newsletterEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }
    try {
      const id = sanitizeId(trimmed.replace(/[@.]/g, '-')) + '-' + Date.now().toString(36);
      await setDoc(doc(db, 'subscribers', id), {
        email: trimmed,
        subscribedAt: serverTimestamp(),
      });
      setNewsletterDone(true);
      setNewsletterEmail('');
      showToast('You are subscribed to seasonal releases');
    } catch {
      setNewsletterError('Unable to subscribe right now. Please try again shortly.');
    }
  };

  return (
    <div>
      {/* Slim Dismissible Promo Bar */}
      {bannerOpen && settings.promoBanner && (
        <div className="bg-[#54162B] text-[#F9EDF1] text-xs px-4 py-2 flex items-center justify-center relative">
          <button
            type="button"
            onClick={() => navigate('offers')}
            className="hover:underline underline-offset-4 pr-7 truncate"
          >
            {settings.promoBanner}
          </button>
          <button
            type="button"
            onClick={() => setBannerOpen(false)}
            aria-label="Dismiss promotion banner"
            className="absolute right-3 p-1 text-white/75 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hero Section — Editorial full-bleed studio photography */}
      <section className="relative overflow-hidden bg-[#F7ECEF] border-b border-[#EFE0E5]">
        <div className="relative min-h-[540px] lg:min-h-[640px] flex items-center">
          <img
            src={STUDIO_IMAGES.hero}
            alt="Artisanal damask rose, vanilla bean, and raspberry ice cream coupe and waffle cone"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-center lg:object-right"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FDF9F7]/95 via-[#FDF9F7]/80 to-[#FDF9F7]/15 lg:from-[#FDF9F7]/95 lg:via-[#FDF9F7]/65 lg:to-transparent" />

          <div className="relative z-10 max-w-[1280px] mx-auto w-full px-5 md:px-10 py-16 md:py-24">
            <div className="max-w-xl animate-fade-up">
              <p className="text-xs font-medium tracking-[0.18em] text-[#8E4C63] uppercase mb-4">
                Small-Batch Artisanal Creamery
              </p>
              <h1 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-semibold text-[#340C1A] leading-[1.06] tracking-tight">
                {settings.heroHeadline}
              </h1>
              <p className="mt-5 text-base md:text-lg text-[#5E3A47] leading-relaxed max-w-md">
                {settings.heroSubtitle}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate('menu')}
                  className="px-7 py-3.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] shadow-[0_12px_28px_-10px_rgba(84,22,43,0.45)] transition-all duration-200 hover:-translate-y-0.5 inline-flex items-center gap-2"
                >
                  Shop Now
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('menu', { category: 'ice-cream-cakes' })}
                  className="px-7 py-3.5 rounded-full glass-surface border border-[#DFC4CE] text-[#54162B] text-sm font-medium hover:bg-white transition-colors"
                >
                  Explore Menu
                </button>
              </div>

              <div className="mt-10 pt-6 border-t border-[#E6CFD7] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#694955]">
                <span>Pasture-Raised Cream</span>
                <span aria-hidden="true">·</span>
                <span>Chilled Local Delivery</span>
                <span aria-hidden="true">·</span>
                <span>WhatsApp Concierge</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collections */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-22">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
              Curated Categories
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C131C]">
              Signature Collections
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="text-sm font-medium text-[#54162B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 self-start md:self-auto"
          >
            View all 10 categories
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {spotlightCollections.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('menu', { category: cat.slug })}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden text-left bg-[#F4E3E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#54162B]"
            >
              <DessertMedia
                src={cat.imageUrl}
                alt={cat.name}
                title={cat.name}
                className="w-full h-full"
                imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2C0B17]/80 via-[#2C0B17]/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-6">
                <h3 className="font-serif text-lg md:text-2xl font-medium text-white">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-white/80 line-clamp-1 hidden sm:block">
                  {cat.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Products Slider */}
      <section className="bg-[#F9F1F3] border-y border-[#EFE0E5] py-16 md:py-22">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
                Handpicked Showcase
              </p>
              <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C131C]">
                Featured Creations
              </h2>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                aria-label="Previous featured products"
                disabled={slideIndex === 0}
                onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                className="w-10 h-10 rounded-full border border-[#DFC4CE] bg-white flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next featured products"
                disabled={slideIndex >= maxSlide}
                onClick={() => setSlideIndex((i) => Math.min(maxSlide, i + 1))}
                className="w-10 h-10 rounded-full border border-[#DFC4CE] bg-white flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] disabled:opacity-40 transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.slice(slideIndex, slideIndex + 3).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Best-Selling Products */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-22">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
              House Favorites
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C131C]">
              Best-Selling Scoops & Treats
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="text-sm font-medium text-[#54162B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 self-start md:self-auto"
          >
            Shop complete menu
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Seasonal Offer Split Spotlight */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 pb-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch rounded-3xl overflow-hidden bg-[#54162B] text-[#FDF9F7]">
          <div className="relative min-h-[320px] lg:min-h-[460px]">
            <DessertMedia
              src={STUDIO_IMAGES.cake}
              alt="Velvet Rose Celebration Ice Cream Cake"
              className="w-full h-full"
            />
          </div>
          <div className="p-8 md:p-14 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.18em] text-[#E6B8C8] uppercase mb-3">
              Seasonal Collection
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold leading-tight text-white">
              Winter Rose & Amarena Celebration Series
            </h2>
            <p className="mt-4 text-sm md:text-base text-[#EAD2DA] leading-relaxed max-w-md">
              {settings.seasonalNote}
            </p>

            {activeOffer && (
              <div className="mt-7 pt-6 border-t border-white/15 flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-xs text-[#DFBAC7] block">Apply at checkout</span>
                  <span className="font-mono text-lg font-semibold tracking-wider text-white">
                    {activeOffer.code}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyCode(activeOffer.code)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium text-white transition-colors"
                >
                  {copiedCode === activeOffer.code ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Code
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('offers')}
                className="px-6 py-3 rounded-full bg-[#F4E3E8] text-[#340C1A] text-sm font-medium hover:bg-white transition-colors"
              >
                Explore Special Offers
              </button>
              <button
                type="button"
                onClick={() => navigate('product', { slug: 'velvet-rose-celebration-cake' })}
                className="px-6 py-3 rounded-full border border-white/30 text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                Order Celebration Cake
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="bg-white border-y border-[#EFE0E5] py-16 md:py-22">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10">
          <div className="max-w-xl mb-10">
            <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
              Guest Notes
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C131C]">
              Loved Across Los Angeles
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {reviews.slice(0, 4).map((review) => (
              <figure
                key={review.id}
                className="p-6 rounded-2xl bg-[#FDF9F7] border border-[#EFE0E5] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-[#54162B] mb-4" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: Math.round(review.rating) }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <blockquote className="text-sm text-[#4A2B36] leading-relaxed">
                    "{review.comment}"
                  </blockquote>
                </div>
                <figcaption className="mt-6 pt-4 border-t border-[#EFE0E5]">
                  <p className="font-serif text-sm font-semibold text-[#2C131C]">
                    {review.authorName}
                  </p>
                  <p className="text-xs text-[#8A6170] mt-0.5">{review.authorRole}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Instagram Gallery */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 py-16 md:py-22">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
              {settings.instagramHandle}
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#2C131C]">
              From the Parlor Gallery
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('gallery')}
            className="text-sm font-medium text-[#54162B] hover:underline underline-offset-4 inline-flex items-center gap-1.5 self-start md:self-auto"
          >
            View full gallery
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {GALLERY_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate('gallery')}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-[#F4E3E8]"
            >
              <DessertMedia
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full"
                imgClassName="transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-10 pb-20">
        <div className="rounded-3xl bg-[#F4E3E8] border border-[#E7CFD7] px-6 py-12 md:py-16 text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#340C1A]">
            First Taste of Every Season
          </h2>
          <p className="mt-3 text-sm md:text-base text-[#694955] max-w-lg mx-auto">
            Receive quiet notes on new botanical flavors, limited celebration cakes, and private parlor tastings.
          </p>
          <form onSubmit={handleNewsletter} className="mt-7 max-w-md mx-auto flex flex-col sm:flex-row gap-2.5">
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                setNewsletterError('');
              }}
              placeholder="Enter your email address"
              className="flex-1 px-5 py-3 rounded-full bg-white border border-[#E2C8D1] text-sm text-[#2C131C] placeholder:text-[#9E7382] focus:outline-none focus:border-[#54162B]"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] transition-colors whitespace-nowrap shrink-0"
            >
              Subscribe
            </button>
          </form>
          {newsletterError && <p className="mt-3 text-xs text-[#8E1C3F]">{newsletterError}</p>}
          {newsletterDone && (
            <p className="mt-3 text-xs text-[#54162B] font-medium">
              Thank you for joining Maison Rosé. Watch your inbox for our next seasonal release.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
