import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../lib/storeContext';
import type { PageRoute } from '../types';

const NAV_ITEMS: { label: string; page: PageRoute }[] = [
  { label: 'Menu', page: 'menu' },
  { label: 'Offers', page: 'offers' },
  { label: 'Gallery', page: 'gallery' },
  { label: 'About', page: 'about' },
  { label: 'Contact', page: 'contact' },
];

export function Header() {
  const {
    route,
    navigate,
    settings,
    cartCount,
    setCartOpen,
    setSearchOpen,
    wishlist,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PageRoute) => {
    setMobileOpen(false);
    navigate(page);
  };

  return (
    <>
      <header className="sticky top-0 z-40 glass-nav border-b border-[#EFE0E5]">
        <div className="max-w-[1280px] mx-auto px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="font-serif text-xl md:text-2xl font-semibold tracking-tight text-[#54162B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#54162B] rounded"
          >
            {settings.brandName}
          </button>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5E3A47]"
          >
            {NAV_ITEMS.map((item) => {
              const active = route.page === item.page || (item.page === 'menu' && route.page === 'product');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#54162B] ${
                    active ? 'text-[#54162B]' : ''
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#54162B]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact action group */}
          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search menu"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] transition-colors"
            >
              <Search className="w-4 h-4" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => handleNav('wishlist')}
              aria-label={`Saved favorites (${wishlist.length})`}
              className="hidden sm:flex relative w-10 h-10 rounded-full items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] transition-colors"
            >
              <Heart className="w-4 h-4" strokeWidth={1.8} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#C86485] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A] transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span>Bag</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-[#2C131C]/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-0 right-0 bottom-0 w-72 max-w-[82vw] bg-[#FDF9F7] shadow-2xl p-6 flex flex-col justify-between animate-fade-up">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#EFE0E5]">
                <span className="font-serif text-xl font-semibold text-[#54162B]">
                  {settings.brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-6 flex flex-col gap-1">
                {[{ label: 'Home', page: 'home' as PageRoute }, ...NAV_ITEMS, { label: 'Saved Favorites', page: 'wishlist' as PageRoute }, { label: 'Cart', page: 'cart' as PageRoute }, { label: 'Admin Dashboard', page: 'admin' as PageRoute }].map(
                  (item) => (
                    <button
                      key={item.page}
                      type="button"
                      onClick={() => handleNav(item.page)}
                      className={`text-left px-3 py-3 rounded-xl text-sm font-medium transition-colors ${
                        route.page === item.page
                          ? 'bg-[#F4E3E8] text-[#54162B]'
                          : 'text-[#4B2D38] hover:bg-[#F9F1F3]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ),
                )}
              </nav>
            </div>
            <div className="pt-5 border-t border-[#EFE0E5] text-xs text-[#7D5765] space-y-1">
              <p>{settings.openingHours}</p>
              <p>{settings.phone}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
