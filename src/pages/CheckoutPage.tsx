import { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, MapPin, Store } from 'lucide-react';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import { formatCurrency, generateOrderNumber } from '../lib/format';
import { useStore } from '../lib/storeContext';
import type { Order, PaymentMethod } from '../types';

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    appliedDiscount,
    discountAmount,
    deliveryFee: baseDeliveryFee,
    applyDiscountCode,
    removeDiscount,
    clearCart,
    setLastOrder,
    navigate,
    settings,
    user,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [fulfillment, setFulfillment] = useState<'delivery' | 'pickup'>('delivery');
  const [customerAddress, setCustomerAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash on Delivery');

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const effectiveDeliveryFee = fulfillment === 'pickup' ? 0 : baseDeliveryFee;
  const total = Math.max(0, Number((cartSubtotal - discountAmount + effectiveDeliveryFee).toFixed(2)));

  if (cart.length === 0) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-24 text-center">
        <h1 className="font-serif text-3xl text-[#2C131C]">No items to check out</h1>
        <p className="mt-2 text-sm text-[#694955]">Add your favorite scoops to your bag first.</p>
        <button
          type="button"
          onClick={() => navigate('menu')}
          className="mt-6 px-6 py-2.5 rounded-full bg-[#54162B] text-white text-sm font-medium"
        >
          Go to Menu
        </button>
      </div>
    );
  }

  const handleCoupon = async () => {
    const res = await applyDiscountCode(couponInput);
    setCouponMsg(res.message);
    if (res.ok) setCouponInput('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (customerPhone.trim().length < 6) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (fulfillment === 'delivery' && customerAddress.trim().length < 6) {
      setError('Please provide your delivery street address.');
      return;
    }

    setSubmitting(true);
    const orderNumber = generateOrderNumber();
    const orderId = orderNumber.toLowerCase();
    const items = cart.slice(0, 30).map((item) => ({
      productId: item.productId,
      name: item.name,
      size: item.size,
      flavor: item.flavor,
      toppings: item.toppings,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: Number((item.unitPrice * item.quantity).toFixed(2)),
    }));

    const localOrder: Order = {
      id: orderId,
      orderNumber,
      userId: user?.uid || null,
      customerName: customerName.trim().slice(0, 120),
      customerPhone: customerPhone.trim().slice(0, 40),
      customerEmail: customerEmail.trim().slice(0, 160),
      fulfillment,
      customerAddress: fulfillment === 'delivery' ? customerAddress.trim().slice(0, 400) : settings.address,
      notes: notes.trim().slice(0, 500),
      items,
      subtotal: cartSubtotal,
      discountCode: appliedDiscount?.code || '',
      discountAmount,
      deliveryFee: effectiveDeliveryFee,
      total,
      status: 'Pending',
      paymentMethod: fulfillment === 'pickup' && paymentMethod === 'Cash on Delivery' ? 'Pay at Pickup' : paymentMethod,
      createdAtIso: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), {
        orderNumber: localOrder.orderNumber,
        userId: localOrder.userId,
        customerName: localOrder.customerName,
        customerPhone: localOrder.customerPhone,
        customerEmail: localOrder.customerEmail || '',
        fulfillment: localOrder.fulfillment,
        customerAddress: localOrder.customerAddress,
        notes: localOrder.notes || '',
        items: localOrder.items,
        subtotal: localOrder.subtotal,
        discountCode: localOrder.discountCode || '',
        discountAmount: localOrder.discountAmount,
        deliveryFee: localOrder.deliveryFee,
        total: localOrder.total,
        status: 'Pending',
        paymentMethod: localOrder.paymentMethod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setLastOrder(localOrder);
      clearCart();
      showToast(`Order ${orderNumber} placed!`);
      navigate('order-confirmation', { slug: orderNumber });
    } catch (err) {
      setError('We could not save your order right now. Please try again or order via WhatsApp.');
      handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16">
      <button
        type="button"
        onClick={() => navigate('cart')}
        className="inline-flex items-center gap-1.5 text-sm text-[#694955] hover:text-[#54162B] mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Bag
      </button>

      <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A] mb-10">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7 space-y-8">
          {/* Fulfillment Toggle */}
          <section className="bg-white rounded-3xl border border-[#EFE0E5] p-6 md:p-7 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">1. Fulfillment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setFulfillment('delivery');
                  if (paymentMethod === 'Pay at Pickup') setPaymentMethod('Cash on Delivery');
                }}
                className={`p-4 rounded-2xl border text-left transition-colors flex items-start gap-3 ${
                  fulfillment === 'delivery'
                    ? 'bg-[#54162B] border-[#54162B] text-white'
                    : 'bg-[#FDF9F7] border-[#E7D2D9] text-[#2C131C] hover:border-[#C86485]'
                }`}
              >
                <MapPin className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Chilled Delivery</p>
                  <p className={`text-xs mt-0.5 ${fulfillment === 'delivery' ? 'text-white/80' : 'text-[#8A6170]'}`}>
                    {baseDeliveryFee === 0 ? 'Complimentary' : formatCurrency(baseDeliveryFee)} · 35–50 min
                  </p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFulfillment('pickup');
                  setPaymentMethod('Pay at Pickup');
                }}
                className={`p-4 rounded-2xl border text-left transition-colors flex items-start gap-3 ${
                  fulfillment === 'pickup'
                    ? 'bg-[#54162B] border-[#54162B] text-white'
                    : 'bg-[#FDF9F7] border-[#E7D2D9] text-[#2C131C] hover:border-[#C86485]'
                }`}
              >
                <Store className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Boutique Pickup</p>
                  <p className={`text-xs mt-0.5 ${fulfillment === 'pickup' ? 'text-white/80' : 'text-[#8A6170]'}`}>
                    Free · Ready in ~20 min
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* Customer Details */}
          <section className="bg-white rounded-3xl border border-[#EFE0E5] p-6 md:p-7 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">2. Customer Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="chk-name" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                  Full Name *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Camille Laurent"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E7D2D9] bg-[#FDF9F7] text-sm focus:outline-none focus:border-[#54162B]"
                />
              </div>
              <div>
                <label htmlFor="chk-phone" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 (310) 555-0188"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E7D2D9] bg-[#FDF9F7] text-sm focus:outline-none focus:border-[#54162B]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="chk-email" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                Email Address (optional)
              </label>
              <input
                id="chk-email"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E7D2D9] bg-[#FDF9F7] text-sm focus:outline-none focus:border-[#54162B]"
              />
            </div>

            {fulfillment === 'delivery' ? (
              <div>
                <label htmlFor="chk-address" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  id="chk-address"
                  rows={2}
                  required
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Street address, apartment/suite, city, ZIP code"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E7D2D9] bg-[#FDF9F7] text-sm focus:outline-none focus:border-[#54162B]"
                />
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#F9F1F3] border border-[#EFE0E5] text-xs text-[#5E3A47]">
                <p className="font-semibold text-[#2C131C]">Pickup Location</p>
                <p className="mt-1">{settings.address}</p>
                <p className="mt-0.5 text-[#8A6170]">{settings.openingHours}</p>
              </div>
            )}

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                Order Notes or Cake Inscription (optional)
              </label>
              <input
                id="chk-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate code, dry ice request, or gift card note..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#E7D2D9] bg-[#FDF9F7] text-sm focus:outline-none focus:border-[#54162B]"
              />
            </div>
          </section>

          {/* Payment */}
          <section className="bg-white rounded-3xl border border-[#EFE0E5] p-6 md:p-7 space-y-4">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">3. Payment Preference</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(fulfillment === 'pickup'
                ? (['Pay at Pickup', 'WhatsApp Pay'] as PaymentMethod[])
                : (['Cash on Delivery', 'WhatsApp Pay'] as PaymentMethod[])
              ).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`p-3.5 rounded-xl border text-sm font-medium text-left flex items-center justify-between transition-colors ${
                    paymentMethod === method
                      ? 'bg-[#F4E3E8] border-[#54162B] text-[#54162B]'
                      : 'bg-[#FDF9F7] border-[#E7D2D9] text-[#5E3A47]'
                  }`}
                >
                  <span>{method}</span>
                  {paymentMethod === method && <CheckCircle2 className="w-4 h-4" />}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-28 bg-white rounded-3xl border border-[#EFE0E5] p-6 md:p-7 space-y-5">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Order Summary</h2>
          <div className="max-h-64 overflow-y-auto divide-y divide-[#F4E6EB]">
            {cart.map((item) => (
              <div key={item.key} className="py-3 flex justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-[#2C131C] truncate">
                    {item.quantity} × {item.name}
                  </p>
                  <p className="text-xs text-[#8A6170] truncate">
                    {item.size} · {item.flavor}
                  </p>
                </div>
                <span className="font-medium text-[#2C131C] tabular-nums shrink-0">
                  {formatCurrency(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Coupon */}
          <div className="pt-4 border-t border-[#F4E6EB] space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Coupon code (e.g. ROSE15)"
                className="flex-1 px-3.5 py-2 rounded-full border border-[#E7D2D9] text-xs font-mono uppercase focus:outline-none focus:border-[#54162B]"
              />
              <button
                type="button"
                onClick={handleCoupon}
                className="px-4 py-2 rounded-full bg-[#F4E3E8] text-[#54162B] text-xs font-medium hover:bg-[#EBD2DA]"
              >
                Apply
              </button>
            </div>
            {couponMsg && <p className="text-xs text-[#694955]">{couponMsg}</p>}
            {appliedDiscount && (
              <button
                type="button"
                onClick={removeDiscount}
                className="text-xs text-[#8E1C3F] underline"
              >
                Remove {appliedDiscount.code}
              </button>
            )}
          </div>

          <div className="pt-4 border-t border-[#F4E6EB] space-y-2 text-sm">
            <div className="flex justify-between text-[#694955]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(cartSubtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#54162B]">
                <span>Discount</span>
                <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#694955]">
              <span>{fulfillment === 'pickup' ? 'Pickup' : 'Chilled Delivery'}</span>
              <span className="tabular-nums">
                {effectiveDeliveryFee === 0 ? 'Complimentary' : formatCurrency(effectiveDeliveryFee)}
              </span>
            </div>
            <div className="flex justify-between font-semibold text-lg text-[#2C131C] pt-3 border-t border-[#F4E6EB]">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(total)}</span>
            </div>
          </div>

          {error && <p className="text-xs text-[#9B2242] bg-[#FDF1F4] p-3 rounded-xl">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Confirming Order...' : `Place Order — ${formatCurrency(total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
