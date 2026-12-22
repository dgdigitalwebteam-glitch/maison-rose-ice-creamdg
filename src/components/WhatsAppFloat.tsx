import { MessageCircle } from 'lucide-react';
import { useStore } from '../lib/storeContext';
import { buildGeneralWhatsAppUrl } from '../lib/whatsapp';

export function WhatsAppFloat() {
  const { settings, route } = useStore();
  if (route.page === 'admin') return null;

  return (
    <a
      href={buildGeneralWhatsAppUrl(settings)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order via WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-[#54162B] text-white shadow-[0_12px_30px_-8px_rgba(84,22,43,0.45)] hover:bg-[#6D1F3A] hover:-translate-y-0.5 transition-all duration-200"
    >
      <MessageCircle className="w-4 h-4 shrink-0" />
      <span className="text-xs font-medium whitespace-nowrap hidden sm:inline">Order on WhatsApp</span>
    </a>
  );
}
