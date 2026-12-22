import { useState } from 'react';
import { X } from 'lucide-react';
import { DessertMedia } from '../components/DessertMedia';
import { GALLERY_ITEMS } from '../data/seedData';
import { useStore } from '../lib/storeContext';

export function GalleryPage() {
  const { settings } = useStore();
  const [selected, setSelected] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
          {settings.instagramHandle}
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A]">
          Parlor Gallery
        </h1>
        <p className="mt-3 text-base text-[#694955]">
          A visual journal of seasonal scoops, fluted sundae service, hand-dipped cones, and sculptural celebration cakes.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {GALLERY_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="group text-left bg-white rounded-3xl overflow-hidden border border-[#EFE0E5] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(84,22,43,0.18)]"
          >
            <div className="aspect-[4/3] overflow-hidden bg-[#F4E3E8]">
              <DessertMedia
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full"
                imgClassName="transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="p-5">
              <p className="text-xs text-[#8A6170] mb-1">{item.tag}</p>
              <h2 className="font-serif text-lg font-semibold text-[#2C131C]">{item.title}</h2>
              <p className="mt-1 text-xs text-[#694955] leading-relaxed">{item.caption}</p>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-[#2C131C]/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-[#FDF9F7] rounded-3xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full glass-surface flex items-center justify-center text-[#54162B]"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-[16/10] w-full bg-[#F4E3E8]">
              <DessertMedia src={selected.imageUrl} alt={selected.title} className="w-full h-full" />
            </div>
            <div className="p-6">
              <p className="text-xs text-[#8A6170]">{selected.tag}</p>
              <h3 className="font-serif text-2xl font-semibold text-[#2C131C] mt-1">{selected.title}</h3>
              <p className="text-sm text-[#694955] mt-1">{selected.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
