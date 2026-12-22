import { useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { StoreMap } from '../components/StoreMap';
import { db, sanitizeId } from '../lib/firebase';
import { useStore } from '../lib/storeContext';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';

export function ContactPage() {
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Custom Cake Inquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || message.trim().length < 5) {
      setError('Please complete your name, a valid email, and your message.');
      return;
    }
    setSubmitting(true);
    try {
      const id = sanitizeId(name) + '-' + Date.now().toString(36);
      await setDoc(doc(db, 'messages', id), {
        name: name.trim().slice(0, 120),
        email: email.trim().toLowerCase().slice(0, 160),
        phone: phone.trim().slice(0, 40),
        subject: subject.trim().slice(0, 120),
        message: message.trim().slice(0, 1500),
        status: 'New',
        createdAt: serverTimestamp(),
      });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      showToast('Inquiry received! We will respond shortly.');
    } catch {
      setError('Unable to send message right now. Please message us on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16 space-y-16">
      <div className="max-w-2xl">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
          Visit or Write Us
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A]">
          Contact Our Parlor
        </h1>
        <p className="mt-3 text-base text-[#694955]">
          Reserve a celebration ice cream cake, plan private event catering, or stop by Melrose Place for an afternoon scoop.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Map & Info */}
        <div className="lg:col-span-6 space-y-6">
          <StoreMap />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-white border border-[#EFE0E5] space-y-1.5">
              <MapPin className="w-4 h-4 text-[#54162B]" />
              <h2 className="font-serif text-sm font-semibold text-[#2C131C]">Address</h2>
              <p className="text-xs text-[#694955] leading-relaxed">{settings.address}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#EFE0E5] space-y-1.5">
              <Clock className="w-4 h-4 text-[#54162B]" />
              <h2 className="font-serif text-sm font-semibold text-[#2C131C]">Opening Hours</h2>
              <p className="text-xs text-[#694955] leading-relaxed">{settings.openingHours}</p>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#EFE0E5] space-y-1.5">
              <Phone className="w-4 h-4 text-[#54162B]" />
              <h2 className="font-serif text-sm font-semibold text-[#2C131C]">Phone & WhatsApp</h2>
              <p className="text-xs text-[#694955] tabular-nums">{settings.phone}</p>
              <a
                href={buildGeneralWhatsAppUrl(settings)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#54162B] underline mt-1"
              >
                <MessageCircle className="w-3 h-3" />
                Chat on WhatsApp
              </a>
            </div>
            <div className="p-5 rounded-2xl bg-white border border-[#EFE0E5] space-y-1.5">
              <Mail className="w-4 h-4 text-[#54162B]" />
              <h2 className="font-serif text-sm font-semibold text-[#2C131C]">Email</h2>
              <p className="text-xs text-[#694955] break-all">{settings.email}</p>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-6">
          <form
            onSubmit={handleSubmit}
            className="p-7 md:p-9 rounded-3xl bg-white border border-[#EFE0E5] space-y-5"
          >
            <h2 className="font-serif text-2xl font-semibold text-[#2C131C]">Send a Message</h2>

            {sent ? (
              <div className="p-6 rounded-2xl bg-[#F9F1F3] border border-[#E7D2D9] space-y-3">
                <p className="font-serif text-lg text-[#54162B]">Message Sent</p>
                <p className="text-sm text-[#694955]">
                  Thank you for writing to {settings.brandName}. Our boutique concierge will get back to you within one business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="text-xs font-medium text-[#54162B] underline"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cnt-name" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                      Name *
                    </label>
                    <input
                      id="cnt-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FDF9F7] border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cnt-phone" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                      Phone
                    </label>
                    <input
                      id="cnt-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FDF9F7] border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cnt-email" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                    Email *
                  </label>
                  <input
                    id="cnt-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF9F7] border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                  />
                </div>

                <div>
                  <label htmlFor="cnt-subject" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                    Subject *
                  </label>
                  <select
                    id="cnt-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF9F7] border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                  >
                    <option>Custom Cake Inquiry</option>
                    <option>Private Event Catering</option>
                    <option>Order Support</option>
                    <option>Press & Collaborations</option>
                    <option>General Question</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="cnt-msg" className="block text-xs font-medium text-[#5E3A47] mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="cnt-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about your event date, preferred flavors, or question..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#FDF9F7] border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
                  />
                </div>

                {error && <p className="text-xs text-[#9B2242]">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Sending...' : 'Send Message'}
                </button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
