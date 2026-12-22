import { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, Heart, MessageCircle, Minus, Plus, Star } from 'lucide-react';
import { DessertMedia } from '../components/DessertMedia';
import { ProductCard } from '../components/ProductCard';
import { db, sanitizeId } from '../lib/firebase';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';

const TOPPING_FEE = 1.25;

export function ProductDetailPage() {
  const {
    route,
    products,
    reviews,
    settings,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    showToast,
  } = useStore();

  const product = products.find((p) => p.slug === route.slug || p.id === route.slug);

  const [sizeIndex, setSizeIndex] = useState(0);
  const [flavor, setFlavor] = useState('');
  const [selectedToppings, setSelectedToppings] = useState<string[]>([]);
  const [qty, setQty] = useState(1);

  // Review submission state
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSizeIndex(0);
    setFlavor(product.flavors[0] || 'Signature');
    setSelectedToppings([]);
    setQty(1);
    setReviewSubmitted(false);
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#2C131C]">Creation not found</h1>
        <p className="mt-2 text-sm text-[#694955]">
          This seasonal item may have rotated off today's menu.
        </p>
        <button
          type="button"
          onClick={() => navigate('menu')}
          className="mt-6 px-6 py-2.5 rounded-full bg-[#54162B] text-white text-sm font-medium"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  const chosenSize = product.sizes[sizeIndex] || { label: 'Standard', priceDelta: 0 };
  const unitPrice = Number(
    (product.price + chosenSize.priceDelta + selectedToppings.length * TOPPING_FEE).toFixed(2),
  );
  const saved = isWishlisted(product.id);

  const toggleTopping = (t: string) => {
    setSelectedToppings((prev) =>
      prev.includes(t) ? prev.filter((item) => item !== t) : [...prev, t],
    );
  };

  const handleAdd = () => {
    addToCart({
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      categoryName: product.categoryName,
      size: chosenSize.label,
      flavor: flavor || product.flavors[0] || 'Signature',
      toppings: selectedToppings,
      unitPrice,
      quantity: qty,
    });
  };

  const whatsappDirectText = `Hello ${settings.brandName}! I would like to order:\n• ${product.name} (${chosenSize.label}, ${flavor || product.flavors[0]})${selectedToppings.length ? `\n• Toppings: ${selectedToppings.join(', ')}` : ''}\n• Qty: ${qty}\n• Total: ${formatCurrency(unitPrice * qty)}`;

  const productReviews = reviews.filter((r) => !r.productId || r.productId === product.id);
  const related = products
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.featured))
    .slice(0, 3);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewerName.trim().length < 2 || comment.trim().length < 5) return;
    try {
      const id = sanitizeId(reviewerName) + '-' + Date.now().toString(36);
      await setDoc(doc(db, 'reviews', id), {
        productId: product.id,
        authorName: reviewerName.trim().slice(0, 80),
        authorRole: 'Verified Guest',
        rating,
        comment: comment.trim().slice(0, 600),
        approved: false,
        createdAt: serverTimestamp(),
      });
      setReviewSubmitted(true);
      setReviewerName('');
      setComment('');
      showToast('Thank you! Your review is pending moderation.');
    } catch {
      showToast('Could not submit review right now.');
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-10 md:py-16">
      <button
        type="button"
        onClick={() => navigate('menu')}
        className="inline-flex items-center gap-1.5 text-sm text-[#694955] hover:text-[#54162B] mb-8 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Menu
      </button>

      {/* Main Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-28">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4E3E8] border border-[#EFE0E5]">
            <DessertMedia
              src={product.imageUrl}
              alt={product.name}
              title={product.name}
              subtitle={product.categoryName}
              tone={product.visualTone || 'rose'}
              className="w-full h-full"
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#8A6170] mb-2">
              <span>{product.categoryName}</span>
              {product.seasonal && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Seasonal Release</span>
                </>
              )}
              {product.dietary && product.dietary.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{product.dietary.join(', ')}</span>
                </>
              )}
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#340C1A] leading-tight">
              {product.name}
            </h1>
            <div className="mt-3 flex items-center gap-3">
              <span className="text-2xl font-semibold text-[#2C131C] tabular-nums">
                {formatCurrency(unitPrice)}
              </span>
              <span className="text-[#DFC4CE]" aria-hidden="true">|</span>
              <span className="inline-flex items-center gap-1 text-xs text-[#694955]">
                <Star className="w-3.5 h-3.5 fill-[#54162B] text-[#54162B]" />
                {product.rating.toFixed(1)} ({product.reviewCount} reviews)
              </span>
            </div>
            <p className="mt-4 text-sm md:text-base text-[#5E3A47] leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Size Selection */}
          <div className="pt-5 border-t border-[#EFE0E5]">
            <label className="block text-xs font-semibold text-[#2C131C] mb-2.5">
              Select Size
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {product.sizes.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSizeIndex(idx)}
                  className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors ${
                    sizeIndex === idx
                      ? 'bg-[#54162B] border-[#54162B] text-white'
                      : 'bg-white border-[#E7D2D9] text-[#2C131C] hover:border-[#C86485]'
                  }`}
                >
                  <span className="block text-xs font-medium">{s.label}</span>
                  <span
                    className={`block text-[11px] tabular-nums mt-0.5 ${
                      sizeIndex === idx ? 'text-white/80' : 'text-[#8A6170]'
                    }`}
                  >
                    {s.priceDelta === 0 ? 'Included' : `+${formatCurrency(s.priceDelta)}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Flavor Selection */}
          <div className="pt-5 border-t border-[#EFE0E5]">
            <label className="block text-xs font-semibold text-[#2C131C] mb-2.5">
              Choose Flavor
            </label>
            <div className="flex flex-wrap gap-2">
              {product.flavors.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFlavor(f)}
                  className={`px-4 py-2 rounded-full text-xs font-medium border transition-colors ${
                    flavor === f
                      ? 'bg-[#F4E3E8] border-[#54162B] text-[#54162B]'
                      : 'bg-white border-[#E7D2D9] text-[#5E3A47] hover:border-[#C86485]'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Toppings */}
          {product.toppings.length > 0 && (
            <div className="pt-5 border-t border-[#EFE0E5]">
              <div className="flex items-center justify-between mb-2.5">
                <label className="text-xs font-semibold text-[#2C131C]">
                  Toppings & Extras
                </label>
                <span className="text-[11px] text-[#8A6170]">+{formatCurrency(TOPPING_FEE)} each</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {product.toppings.map((t) => {
                  const active = selectedToppings.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTopping(t)}
                      className={`px-3 py-2 rounded-xl border text-xs text-left transition-colors ${
                        active
                          ? 'bg-[#F4E3E8] border-[#54162B] text-[#54162B] font-medium'
                          : 'bg-white border-[#E7D2D9] text-[#5E3A47] hover:border-[#C86485]'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Qty + Actions */}
          <div className="pt-6 border-t border-[#EFE0E5] space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#E7D2D9] bg-white h-12 px-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F9F1F3]"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  aria-label="Increase quantity"
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F9F1F3]"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={handleAdd}
                className="flex-1 h-12 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] disabled:bg-[#D8C5CC] transition-colors tabular-nums"
              >
                {product.inStock
                  ? `Add to Bag — ${formatCurrency(unitPrice * qty)}`
                  : 'Currently Sold Out'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle favorite"
                className="w-12 h-12 rounded-full border border-[#E7D2D9] bg-white flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] transition-colors shrink-0"
              >
                <Heart className="w-4 h-4" fill={saved ? '#54162B' : 'none'} />
              </button>
            </div>

            <a
              href={buildGeneralWhatsAppUrl(settings, whatsappDirectText)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-full bg-[#F4E3E8] text-[#54162B] text-sm font-medium hover:bg-[#EBD2DA] transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Order Now on WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 pt-14 border-t border-[#EFE0E5] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#2C131C]">
            Guest Reviews
          </h2>
          {productReviews.slice(0, 4).map((r) => (
            <div key={r.id} className="p-5 rounded-2xl bg-white border border-[#EFE0E5]">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="font-serif text-sm font-semibold text-[#2C131C]">{r.authorName}</p>
                <div className="flex items-center gap-0.5 text-[#54162B]">
                  {Array.from({ length: Math.round(r.rating) }).map((_, idx) => (
                    <Star key={idx} className="w-3 h-3 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-[#5E3A47] leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="p-6 rounded-2xl bg-[#F9F1F3] border border-[#EFE0E5] space-y-4"
          >
            <h3 className="font-serif text-xl font-semibold text-[#2C131C]">Share a Tasting Note</h3>
            {reviewSubmitted ? (
              <p className="text-sm text-[#54162B] leading-relaxed">
                Thank you for sharing your review. It will appear once approved by our team.
              </p>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#5E3A47] mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    placeholder="Claire M."
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E3A47] mb-1">Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setRating(num)}
                        aria-label={`Rate ${num} stars`}
                        className="p-1 text-[#54162B]"
                      >
                        <Star className={`w-5 h-5 ${num <= rating ? 'fill-current' : 'opacity-30'}`} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5E3A47] mb-1">Comment</label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Describe your favorite flavor notes..."
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A] transition-colors"
                >
                  Submit Review
                </button>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Related Creations */}
      {related.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#EFE0E5]">
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#2C131C] mb-8">
            Pair It With
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
