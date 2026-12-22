import { CheckCircle2, MessageCircle, ShoppingBag } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { buildOrderWhatsAppUrl } from '../lib/whatsapp';

export function OrderConfirmationPage() {
  const { lastOrder, settings, navigate } = useStore();

  if (!lastOrder) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#2C131C]">No recent order found</h1>
        <p className="mt-2 text-sm text-[#694955]">
          Return to our menu to craft your next dessert order.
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

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-14 md:py-20">
      <div className="bg-white rounded-3xl border border-[#E7D2D9] p-8 md:p-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-[#F4E3E8] text-[#54162B] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" strokeWidth={1.6} />
        </div>

        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase">
            Order Received
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#340C1A] mt-2">
            Thank you, {lastOrder.customerName}
          </h1>
          <p className="mt-3 text-sm text-[#694955]">
            Your order <span className="font-mono font-semibold text-[#54162B]">{lastOrder.orderNumber}</span> has been received and our creamery team is preparing it fresh.
          </p>
        </div>

        {/* Receipt */}
        <div className="text-left rounded-2xl bg-[#FDF9F7] border border-[#EFE0E5] p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pb-4 border-b border-[#EFE0E5]">
            <div>
              <p className="text-[#8A6170]">Fulfillment</p>
              <p className="font-medium text-[#2C131C] mt-0.5">
                {lastOrder.fulfillment === 'delivery' ? 'Chilled Delivery' : 'Boutique Pickup'}
              </p>
            </div>
            <div>
              <p className="text-[#8A6170]">Payment Method</p>
              <p className="font-medium text-[#2C131C] mt-0.5">{lastOrder.paymentMethod}</p>
            </div>
            <div>
              <p className="text-[#8A6170]">Phone</p>
              <p className="font-medium text-[#2C131C] mt-0.5 tabular-nums">{lastOrder.customerPhone}</p>
            </div>
            <div>
              <p className="text-[#8A6170]">
                {lastOrder.fulfillment === 'delivery' ? 'Delivery Address' : 'Pickup Parlor'}
              </p>
              <p className="font-medium text-[#2C131C] mt-0.5">{lastOrder.customerAddress}</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {lastOrder.items.map((item, idx) => (
              <div key={idx} className="flex justify-between gap-3 text-sm">
                <div>
                  <p className="font-medium text-[#2C131C]">
                    {item.quantity} × {item.name}
                  </p>
                  <p className="text-xs text-[#8A6170]">
                    {item.size} · {item.flavor}
                    {item.toppings.length > 0 ? ` · ${item.toppings.join(', ')}` : ''}
                  </p>
                </div>
                <span className="font-medium text-[#2C131C] tabular-nums shrink-0">
                  {formatCurrency(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#EFE0E5] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#694955]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(lastOrder.subtotal)}</span>
            </div>
            {lastOrder.discountAmount > 0 && (
              <div className="flex justify-between text-[#54162B]">
                <span>Discount ({lastOrder.discountCode})</span>
                <span className="tabular-nums">-{formatCurrency(lastOrder.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#694955]">
              <span>Delivery</span>
              <span className="tabular-nums">
                {lastOrder.deliveryFee === 0 ? 'Complimentary' : formatCurrency(lastOrder.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-base text-[#2C131C] pt-2 border-t border-[#EFE0E5]">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(lastOrder.total)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <a
            href={buildOrderWhatsAppUrl(settings, lastOrder)}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Send Order on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-[#E7D2D9] text-[#54162B] text-sm font-medium hover:bg-[#F9F1F3] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            Continue Browsing
          </button>
        </div>
      </div>
    </div>
  );
}
