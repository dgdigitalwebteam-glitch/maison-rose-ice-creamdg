import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { DessertMedia } from './DessertMedia';

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, categories, navigate } = useStore();
  const [queryText, setQueryText] = useState('');

  const matches = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.flavors.some((f) => f.toLowerCase().includes(q)),
    );
  }, [products, queryText]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4">
      <div
        className="absolute inset-0 bg-[#2C131C]/45 backdrop-blur-sm"
        onClick={() => setSearchOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-[#FDF9F7] rounded-3xl shadow-2xl border border-[#E7D2D9] overflow-hidden animate-fade-up">
        <div className="flex items-center gap-3 px-6 py-4 border-b border-[#EFE0E5]">
          <Search className="w-5 h-5 text-[#8A6170] shrink-0" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search flavors, gelato, sundaes, cakes..."
            className="flex-1 bg-transparent text-base text-[#2C131C] placeholder:text-[#A47D8B] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-6 space-y-5">
          {!queryText && (
            <div className="flex flex-wrap gap-2">
              {categories.slice(0, 6).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => navigate('menu', { category: cat.slug })}
                  className="px-3.5 py-1.5 rounded-full bg-white border border-[#E7D2D9] text-xs font-medium text-[#54162B] hover:bg-[#F4E3E8] transition-colors"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {matches.length === 0 ? (
            <p className="text-sm text-[#694955] text-center py-8">
              No desserts matched "{queryText}". Try "rose", "pistachio", or "cake".
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matches.slice(0, 8).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate('product', { slug: item.slug })}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#EFE0E5] hover:border-[#C86485] text-left transition-colors"
                >
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-[#F4E3E8]">
                    <DessertMedia
                      src={item.imageUrl}
                      alt={item.name}
                      tone={item.visualTone}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-serif font-semibold text-[#2C131C] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#8A6170]">{item.categoryName}</p>
                    <p className="text-xs font-semibold text-[#54162B] tabular-nums mt-0.5">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
