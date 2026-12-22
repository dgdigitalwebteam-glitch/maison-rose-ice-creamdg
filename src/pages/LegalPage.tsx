import { useStore } from '../lib/storeContext';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const { settings } = useStore();

  if (type === 'privacy') {
    return (
      <div className="max-w-3xl mx-auto px-5 md:px-10 py-14 md:py-20 space-y-6">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase">
          Legal Information
        </p>
        <h1 className="font-serif text-4xl font-semibold text-[#340C1A]">Privacy Policy</h1>
        <p className="text-sm text-[#694955] leading-relaxed">
          Effective December 2026. {settings.brandName} respects your privacy and handles order and inquiry details with care.
        </p>
        <div className="space-y-5 text-sm text-[#5E3A47] leading-relaxed pt-4 border-t border-[#EFE0E5]">
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Information We Collect</h2>
            <p>
              When you place an order, subscribe to our seasonal newsletter, or send an inquiry, we collect only the information needed to fulfill your request—such as your name, phone number, email address, and delivery address.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Google Maps & Location Services</h2>
            <p>
              Our Contact page integrates interactive Google Maps features to help you locate our parlor and get directions. Use of Google Maps is subject to the{' '}
              <a
                href="https://maps.google.com/help/terms_maps/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#54162B] underline"
              >
                Google Maps End User Additional Terms of Service
              </a>{' '}
              and the{' '}
              <a
                href="https://policies.google.com/privacy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#54162B] underline"
              >
                Google Privacy Policy
              </a>
              .
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">How We Protect Your Data</h2>
            <p>
              Customer orders, newsletter emails, and contact messages are stored securely in protected collections accessible only to authorized store administrators. We never sell or rent personal contact details to third parties.
            </p>
          </section>
          <section className="space-y-2">
            <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Contact</h2>
            <p>
              For data removal or privacy questions, contact us at {settings.email} or call {settings.phone}.
            </p>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-10 py-14 md:py-20 space-y-6">
      <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase">
        Legal Information
      </p>
      <h1 className="font-serif text-4xl font-semibold text-[#340C1A]">Terms & Conditions</h1>
      <p className="text-sm text-[#694955] leading-relaxed">
        By ordering from {settings.brandName}, you agree to the following terms governing handcrafted food preparation, delivery, and seasonal availability.
      </p>
      <div className="space-y-5 text-sm text-[#5E3A47] leading-relaxed pt-4 border-t border-[#EFE0E5]">
        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Fresh Preparation & Allergens</h2>
          <p>
            All scoops, gelato, waffles, brownies, and celebration cakes are prepared in a kitchen that handles dairy, eggs, wheat, tree nuts (including pistachios and almonds), and soy. Please note dietary requests when checking out or messaging us on WhatsApp.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Chilled Delivery & Pickup</h2>
          <p>
            Local chilled delivery is complimentary above {settings.freeDeliveryThreshold ? `$${settings.freeDeliveryThreshold.toFixed(2)}` : '$45.00'}. Because frozen desserts are temperature-sensitive, please ensure someone is present to receive delivery upon arrival.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Coupons & Seasonal Promotions</h2>
          <p>
            Promotional codes apply only to qualifying subtotals prior to delivery fees, cannot be combined unless explicitly stated, and may expire or be updated by {settings.brandName} at any time.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Map Services</h2>
          <p>
            Interactive store maps are provided via Google Maps and remain subject to Google Maps End User Terms of Service.
          </p>
        </section>
      </div>
    </div>
  );
}
