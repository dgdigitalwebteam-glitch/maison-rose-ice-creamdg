import { ArrowRight } from 'lucide-react';
import { DessertMedia } from '../components/DessertMedia';
import { STUDIO_IMAGES } from '../data/seedData';
import { useStore } from '../lib/storeContext';

export function AboutPage() {
  const { settings, navigate } = useStore();

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-20 space-y-20">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-5">
          <p className="text-xs font-medium tracking-[0.18em] text-[#8E4C63] uppercase">
            Our Craft & Heritage
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A] leading-tight">
            Slow-churned elegance, composed every morning.
          </h1>
          <p className="text-base text-[#5E3A47] leading-relaxed">
            {settings.aboutStory}
          </p>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => navigate('menu')}
              className="px-7 py-3.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] inline-flex items-center gap-2"
            >
              Taste the Menu
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4E3E8]">
            <DessertMedia
              src={STUDIO_IMAGES.gelato}
              alt="Artisanal Italian gelato trio in cream stoneware"
              className="w-full h-full"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-[#EFE0E5]">
        <div>
          <p className="font-serif text-3xl font-semibold text-[#54162B] tabular-nums">01.</p>
          <h2 className="font-serif text-xl font-semibold text-[#2C131C] mt-3">
            Single-Origin Sourcing
          </h2>
          <p className="mt-2 text-sm text-[#694955] leading-relaxed">
            Sicilian Bronte pistachios, organic Damascus rose petals, Madagascar Bourbon vanilla beans, and Valrhona 70% dark chocolate in every batch.
          </p>
        </div>
        <div>
          <p className="font-serif text-3xl font-semibold text-[#54162B] tabular-nums">02.</p>
          <h2 className="font-serif text-xl font-semibold text-[#2C131C] mt-3">
            Low-Overrun Churning
          </h2>
          <p className="mt-2 text-sm text-[#694955] leading-relaxed">
            We rest our French custard bases overnight for 18 hours before slow-churning at low air volume, creating unmistakable velvet density.
          </p>
        </div>
        <div>
          <p className="font-serif text-3xl font-semibold text-[#54162B] tabular-nums">03.</p>
          <h2 className="font-serif text-xl font-semibold text-[#2C131C] mt-3">
            Sculpted Patisserie Finish
          </h2>
          <p className="mt-2 text-sm text-[#694955] leading-relaxed">
            From fluted coupe sundaes to gold-leafed celebration ice cream cakes, every order leaves our counter dressed for the occasion.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4E3E8]">
          <DessertMedia src={STUDIO_IMAGES.milkshake} alt="Parlor crystal coupe service" className="w-full h-full" />
        </div>
        <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-[#F4E3E8]">
          <DessertMedia src={STUDIO_IMAGES.waffle} alt="Warm Liège waffle and brownie" className="w-full h-full" />
        </div>
      </section>
    </div>
  );
}
