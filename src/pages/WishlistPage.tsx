import { Heart } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../lib/storeContext';

export function WishlistPage() {
  const { products, wishlist, navigate } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16">
      <div className="mb-10">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
          Curated by You
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A]">
          Saved Favorites
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-20 bg-white rounded-3xl border border-[#EFE0E5] text-center px-6">
          <div className="w-14 h-14 rounded-full bg-[#F4E3E8] text-[#54162B] flex items-center justify-center mx-auto mb-4">
            <Heart className="w-6 h-6" strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-2xl text-[#2C131C]">No saved flavors yet</h2>
          <p className="mt-2 text-sm text-[#694955] max-w-sm mx-auto">
            Tap the heart icon on any gelato, sundae, or cake to keep it ready for your next craving.
          </p>
          <button
            type="button"
            onClick={() => navigate('menu')}
            className="mt-6 px-6 py-2.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A]"
          >
            Explore Menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
