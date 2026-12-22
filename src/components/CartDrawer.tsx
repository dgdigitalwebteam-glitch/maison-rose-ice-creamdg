import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { buildCartWhatsAppUrl } from '../lib/whatsapp';
import { DessertMedia } from './DessertMedia';

export function CartDrawer() {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    cartSubtotal,
    appliedDiscount,
    discountAmount,
    deliveryFee,
    updateCartQty,
    removeFromCart,
    navigate,
    settings,
  } = useStore();

  if (!isCartOpen) return null;

  const total = Math.max(0, cartSubtotal - discountAmount + deliveryFee);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-[#2C131C]/40 backdrop-blur-sm"
        onClick={() => setCartOpen(false)}
      />
      <aside
        aria-label="Shopping bag"
        className="relative w-full max-w-md bg-[#FDF9F7] shadow-2xl h-full flex flex-col animate-fade-up"
      >
        <div className="px-6 py-5 border-b border-[#EFE0E5] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Your Bag</h2>
            <p className="text-xs text-[#8A6170] mt-0.5">
              {cart.length === 0
                ? 'Empty right now'
                : `Free delivery over ${formatCurrency(settings.freeDeliveryThreshold)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F4E3E8] flex items-center justify-center text-[#54162B] mb-4">
                <ShoppingBag className="w-7 h-7" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-lg text-[#2C131C]">Your bag is waiting for a scoop</h3>
              <p className="text-sm text-[#694955] mt-2 max-w-xs">
                Explore our handcrafted gelato, soft serve, milkshakes, and celebration cakes.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('menu');
                }}
                className="mt-6 px-6 py-2.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] transition-colors"
              >
                Explore Menu
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-4 pb-4 border-b border-[#EFE0E5] last:border-b-0"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F4E3E8]">
                  <DessertMedia
                    src={item.imageUrl}
                    alt={item.name}
                    title={item.name}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-sm font-semibold text-[#2C131C] leading-snug truncate">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#9E7382] hover:text-[#54162B] p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#8A6170] mt-0.5">
                    {item.size} · {item.flavor}
                  </p>
                  {item.toppings.length > 0 && (
                    <p className="text-[11px] text-[#9E7382] mt-0.5 truncate">
                      Extras: {item.toppings.join(', ')}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-full border border-[#E7D2D9] bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#54162B] hover:bg-[#F9F1F3] rounded-l-full"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-[#54162B] hover:bg-[#F9F1F3] rounded-r-full"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#2C131C] tabular-nums">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-6 border-t border-[#EFE0E5] bg-white space-y-3">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#694955]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#54162B]">
                  <span>Coupon ({appliedDiscount?.code})</span>
                  <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#694955]">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {deliveryFee === 0 ? 'Complimentary' : formatCurrency(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-[#2C131C] pt-2 border-t border-[#F4E6EB] text-base">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('checkout');
                }}
                className="w-full py-3 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] transition-colors"
              >
                Proceed to Checkout
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCartOpen(false);
                    navigate('cart');
                  }}
                  className="py-2.5 rounded-full border border-[#E7D2D9] text-[#54162B] text-xs font-medium hover:bg-[#F9F1F3] transition-colors"
                >
                  View Full Bag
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
                  className="py-2.5 rounded-full bg-[#F4E3E8] text-[#54162B] text-xs font-medium hover:bg-[#EBD2DA] transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Order via WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
