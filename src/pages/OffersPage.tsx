import { useState } from 'react';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';

export function OffersPage() {
  const { discounts, products, settings, navigate, showToast, applyDiscountCode } = useStore();
  const [copied, setCopied] = useState<string | null>(null);
  const seasonal = products.filter((p) => p.seasonal);
  const activeDiscounts = discounts.filter((d) => d.active);

  const handleCopy = (code: string) => {
    void navigator.clipboard?.writeText(code);
    setCopied(code);
    showToast(`Copied ${code}`);
    window.setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16 space-y-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
          Limited Time Privileges
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A]">
          Special Offers & Seasonal Releases
        </h1>
        <p className="mt-3 text-base text-[#694955] leading-relaxed">
          {settings.seasonalNote}
        </p>
      </div>

      {/* Coupons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {activeDiscounts.map((offer) => (
          <div
            key={offer.id}
            className="p-7 rounded-3xl bg-white border border-[#E7D2D9] flex flex-col justify-between"
          >
            <div>
              <p className="text-xs text-[#8A6170] mb-2">
                Min. order {formatCurrency(offer.minOrder)} · Valid until {offer.expiresAt || 'Further notice'}
              </p>
              <h2 className="font-serif text-3xl font-semibold text-[#54162B]">
                {offer.type === 'percent' ? `${offer.value}% Off` : `${formatCurrency(offer.value)} Off`}
              </h2>
              <p className="mt-3 text-sm text-[#694955] leading-relaxed">{offer.description}</p>
            </div>

            <div className="mt-6 pt-5 border-t border-[#F4E6EB] flex items-center justify-between gap-3">
              <span className="font-mono text-sm font-semibold tracking-wider text-[#2C131C]">
                {offer.code}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(offer.code)}
                  className="px-3.5 py-2 rounded-full border border-[#E7D2D9] text-xs font-medium text-[#54162B] hover:bg-[#F9F1F3] inline-flex items-center gap-1"
                >
                  {copied === offer.code ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === offer.code ? 'Copied' : 'Copy'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const res = await applyDiscountCode(offer.code);
                    showToast(res.message);
                    navigate('cart');
                  }}
                  className="px-3.5 py-2 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A]"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Seasonal Collection Grid */}
      <section>
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-serif text-3xl font-semibold text-[#2C131C]">
            Limited Seasonal Menu
          </h2>
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="text-sm font-medium text-[#54162B] hover:underline underline-offset-4 inline-flex items-center gap-1"
          >
            All menu items
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {seasonal.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
