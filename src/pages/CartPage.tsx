import { useState } from 'react';
import { ArrowRight, MessageCircle, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { DessertMedia } from '../components/DessertMedia';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { buildCartWhatsAppUrl } from '../lib/whatsapp';

export function CartPage() {
  const {
    cart,
    cartSubtotal,
    appliedDiscount,
    discountAmount,
    deliveryFee,
    updateCartQty,
    removeFromCart,
    applyDiscountCode,
    removeDiscount,
    navigate,
    settings,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponMessage, setCouponMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const total = Math.max(0, cartSubtotal - discountAmount + deliveryFee);
  const remainingForFree = Math.max(0, settings.freeDeliveryThreshold - Math.max(0, cartSubtotal - discountAmount));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyDiscountCode(couponInput);
    setCouponMessage({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-24 text-center">
        <div className="w-16 h-16 rounded-full bg-[#F4E3E8] text-[#54162B] flex items-center justify-center mx-auto mb-5">
          <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
        </div>
        <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#340C1A]">
          Your bag is empty
        </h1>
        <p className="mt-3 text-sm text-[#694955] max-w-md mx-auto">
          Add handcrafted gelato, velvety soft serve, milkshakes, or a celebration ice cream cake to begin your order.
        </p>
        <button
          type="button"
          onClick={() => navigate('menu')}
          className="mt-7 px-7 py-3 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A]"
        >
          Explore Our Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16">
      <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A] mb-3">
        Your Shopping Bag
      </h1>
      <p className="text-sm text-[#694955] mb-10">
        {remainingForFree === 0
          ? 'Your order qualifies for complimentary chilled local delivery.'
          : `Add ${formatCurrency(remainingForFree)} more to unlock complimentary chilled delivery.`}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Items List */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-[#EFE0E5] divide-y divide-[#F4E6EB] overflow-hidden">
          {cart.map((item) => (
            <div key={item.key} className="p-5 md:p-6 flex flex-col sm:flex-row gap-5">
              <div className="w-full sm:w-28 h-28 rounded-2xl overflow-hidden shrink-0 bg-[#F4E3E8]">
                <DessertMedia
                  src={item.imageUrl}
                  alt={item.name}
                  title={item.name}
                  className="w-full h-full"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#8A6170]">{item.categoryName}</p>
                    <h2 className="font-serif text-lg font-semibold text-[#2C131C]">
                      {item.name}
                    </h2>
                    <p className="text-xs text-[#694955] mt-1">
                      {item.size} · {item.flavor}
                    </p>
                    {item.toppings.length > 0 && (
                      <p className="text-xs text-[#8A6170] mt-0.5">
                        Extras: {item.toppings.join(', ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="p-2 rounded-full text-[#9E7382] hover:bg-[#F9F1F3] hover:text-[#54162B]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div className="inline-flex items-center rounded-full border border-[#E7D2D9] bg-[#FDF9F7]">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.key, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="w-8 h-8 flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] rounded-l-full"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.key, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="w-8 h-8 flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] rounded-r-full"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-base font-semibold text-[#2C131C] tabular-nums">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 bg-white rounded-3xl border border-[#EFE0E5] p-6 md:p-7 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Order Summary</h2>

          {/* Coupon Form */}
          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label htmlFor="cart-coupon" className="text-xs font-medium text-[#5E3A47] inline-flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              Discount Coupon
            </label>
            <div className="flex gap-2">
              <input
                id="cart-coupon"
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="ROSE15"
                className="flex-1 min-w-0 px-3.5 py-2 rounded-full border border-[#E7D2D9] text-xs font-mono uppercase focus:outline-none focus:border-[#54162B]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#F4E3E8] text-[#54162B] text-xs font-medium hover:bg-[#EBD2DA] whitespace-nowrap shrink-0"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p className={`text-xs ${couponMessage.ok ? 'text-[#2F6A45]' : 'text-[#9B2242]'}`}>
                {couponMessage.text}
              </p>
            )}
            {appliedDiscount && (
              <div className="flex items-center justify-between text-xs bg-[#F9F1F3] px-3 py-2 rounded-xl text-[#54162B]">
                <span className="font-mono font-semibold">{appliedDiscount.code}</span>
                <button
                  type="button"
                  onClick={() => {
                    removeDiscount();
                    setCouponMessage(null);
                  }}
                  aria-label="Remove coupon"
                  className="hover:text-[#2C131C]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </form>

          <div className="pt-4 border-t border-[#F4E6EB] space-y-2.5 text-sm">
            <div className="flex justify-between text-[#694955]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(cartSubtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#54162B]">
                <span>Discount ({appliedDiscount?.code})</span>
                <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#694955]">
              <span>Delivery Fee</span>
              <span className="tabular-nums">
                {deliveryFee === 0 ? 'Complimentary' : formatCurrency(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-base text-[#2C131C] pt-3 border-t border-[#F4E6EB]">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate('checkout')}
              className="w-full py-3.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] inline-flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href={buildCartWhatsAppUrl(
                settings,
                cart,
                cartSubtotal,
                deliveryFee,
                discountAmount,
                appliedDiscount?.code,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-full bg-[#F4E3E8] text-[#54162B] text-xs font-medium hover:bg-[#EBD2DA] inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Order via WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
