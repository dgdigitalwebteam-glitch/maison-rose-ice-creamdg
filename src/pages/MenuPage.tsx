import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useStore } from '../lib/storeContext';

export function MenuPage() {
  const { products, categories, route, navigate } = useStore();
  const [searchText, setSearchText] = useState('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [onlyBestseller, setOnlyBestseller] = useState(false);
  const [onlySeasonal, setOnlySeasonal] = useState(false);
  const activeCategory = route.category || 'all';

  const filtered = useMemo(() => {
    let list = [...products];
    if (activeCategory !== 'all') {
      list = list.filter((p) => p.categoryId === activeCategory || p.categoryName.toLowerCase().replace(/\s+/g, '-') === activeCategory);
    }
    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.flavors.some((f) => f.toLowerCase().includes(q)),
      );
    }
    if (onlyBestseller) list = list.filter((p) => p.bestseller);
    if (onlySeasonal) list = list.filter((p) => p.seasonal);

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.bestseller) - Number(a.bestseller));

    return list;
  }, [products, activeCategory, searchText, onlyBestseller, onlySeasonal, sortBy]);

  const currentCategoryObj = categories.find((c) => c.slug === activeCategory || c.id === activeCategory);

  return (
    <div className="max-w-[1280px] mx-auto px-5 md:px-10 py-12 md:py-16">
      {/* Header */}
      <div className="max-w-2xl mb-10">
        <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase mb-2">
          Handcrafted Daily
        </p>
        <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#340C1A]">
          {currentCategoryObj ? currentCategoryObj.name : 'Our Menu'}
        </h1>
        <p className="mt-3 text-base text-[#694955] leading-relaxed">
          {currentCategoryObj
            ? currentCategoryObj.description
            : 'Explore ten signature categories crafted with pasture-raised cream, Sicilian nuts, Belgian chocolate, and seasonal botanicals.'}
        </p>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6">
        <button
          type="button"
          onClick={() => navigate('menu')}
          className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
            activeCategory === 'all'
              ? 'bg-[#54162B] text-white border-[#54162B]'
              : 'bg-white text-[#5E3A47] border-[#E7D2D9] hover:bg-[#F4E3E8]'
          }`}
        >
          All Creations ({products.length})
        </button>
        {categories.map((cat) => {
          const active = activeCategory === cat.slug || activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => navigate('menu', { category: cat.slug })}
              className={`px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors border ${
                active
                  ? 'bg-[#54162B] text-white border-[#54162B]'
                  : 'bg-white text-[#5E3A47] border-[#E7D2D9] hover:bg-[#F4E3E8]'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Search + Sort + Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 mb-8 border-b border-[#EFE0E5]">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#9E7382] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Filter by flavor, name, or ingredient..."
            className="w-full pl-10 pr-10 py-2.5 rounded-full bg-white border border-[#E7D2D9] text-sm text-[#2C131C] placeholder:text-[#A47D8B] focus:outline-none focus:border-[#54162B]"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9E7382] hover:text-[#54162B]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setOnlyBestseller((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
              onlyBestseller
                ? 'bg-[#F4E3E8] border-[#C86485] text-[#54162B]'
                : 'bg-white border-[#E7D2D9] text-[#694955] hover:bg-[#F9F1F3]'
            }`}
          >
            Bestsellers
          </button>
          <button
            type="button"
            onClick={() => setOnlySeasonal((v) => !v)}
            className={`px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
              onlySeasonal
                ? 'bg-[#F4E3E8] border-[#C86485] text-[#54162B]'
                : 'bg-white border-[#E7D2D9] text-[#694955] hover:bg-[#F9F1F3]'
            }`}
          >
            Seasonal
          </button>

          <div className="inline-flex items-center gap-2 pl-3 pr-3 py-1.5 rounded-full bg-white border border-[#E7D2D9]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#8A6170]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="bg-transparent text-xs font-medium text-[#2C131C] focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-[#EFE0E5]">
          <h2 className="font-serif text-2xl text-[#2C131C]">No creations found</h2>
          <p className="mt-2 text-sm text-[#694955]">
            Try clearing your search or choosing another dessert category.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              setOnlyBestseller(false);
              setOnlySeasonal(false);
              navigate('menu');
            }}
            className="mt-6 px-6 py-2.5 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
