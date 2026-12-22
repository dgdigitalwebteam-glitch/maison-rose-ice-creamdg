import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  sanitizeId,
  testConnection,
} from './firebase';
import {
  DEFAULT_SETTINGS,
  SEED_CATEGORIES,
  SEED_DISCOUNTS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from '../data/seedData';
import type {
  CartItem,
  Category,
  Discount,
  Order,
  PageRoute,
  Product,
  Review,
  StoreSettings,
} from '../types';

const CART_STORAGE_KEY = 'maison_rose_cart_v1';
const WISHLIST_STORAGE_KEY = 'maison_rose_wishlist_v1';
const LAST_ORDER_KEY = 'maison_rose_last_order_v1';

export interface RouteState {
  page: PageRoute;
  slug?: string;
  category?: string;
}

function parseRouteFromHash(): RouteState {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { page: 'home' };
  const [segment, ...rest] = raw.split('?')[0].split('/').filter(Boolean);
  const queryPart = raw.includes('?') ? new URLSearchParams(raw.split('?')[1]) : null;
  const cat = queryPart?.get('category') || undefined;

  switch (segment) {
    case 'menu':
      return { page: 'menu', category: cat || rest[0] };
    case 'product':
      return { page: 'product', slug: rest[0] };
    case 'about':
      return { page: 'about' };
    case 'contact':
      return { page: 'contact' };
    case 'gallery':
      return { page: 'gallery' };
    case 'offers':
      return { page: 'offers' };
    case 'cart':
      return { page: 'cart' };
    case 'checkout':
      return { page: 'checkout' };
    case 'order-confirmation':
      return { page: 'order-confirmation', slug: rest[0] };
    case 'wishlist':
      return { page: 'wishlist' };
    case 'privacy':
      return { page: 'privacy' };
    case 'terms':
      return { page: 'terms' };
    case 'admin':
      return { page: 'admin' };
    default:
      return { page: 'home' };
  }
}

interface StoreContextValue {
  route: RouteState;
  navigate: (page: PageRoute, options?: { slug?: string; category?: string }) => void;
  products: Product[];
  categories: Category[];
  discounts: Discount[];
  reviews: Review[];
  settings: StoreSettings;
  dataSource: 'seed' | 'firestore';
  isLoadingData: boolean;
  refreshPublicCatalog: () => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  appliedDiscount: Discount | null;
  discountAmount: number;
  deliveryFee: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyDiscountCode: (code: string) => Promise<{ ok: boolean; message: string }>;
  removeDiscount: () => void;

  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  lastOrder: Order | null;
  setLastOrder: (order: Order | null) => void;

  toast: string | null;
  showToast: (msg: string) => void;

  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;

  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  seedStarterCatalogToFirestore: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<RouteState>(() => parseRouteFromHash());
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [discounts, setDiscounts] = useState<Discount[]>(SEED_DISCOUNTS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [dataSource, setDataSource] = useState<'seed' | 'firestore'>('seed');
  const [isLoadingData, setIsLoadingData] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [lastOrder, setLastOrderState] = useState<Order | null>(() => {
    try {
      const saved = localStorage.getItem(LAST_ORDER_KEY);
      return saved ? (JSON.parse(saved) as Order) : null;
    } catch {
      return null;
    }
  });

  const [appliedDiscount, setAppliedDiscount] = useState<Discount | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Persist cart / wishlist / last order locally
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const setLastOrder = useCallback((order: Order | null) => {
    setLastOrderState(order);
    try {
      if (order) {
        localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order));
      } else {
        localStorage.removeItem(LAST_ORDER_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  // Hash-based SEO-friendly routing
  useEffect(() => {
    const onHash = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback(
    (page: PageRoute, options?: { slug?: string; category?: string }) => {
      let hash = '#/';
      if (page === 'home') hash = '#/';
      else if (page === 'menu' && options?.category) {
        hash = `#/menu?category=${encodeURIComponent(options.category)}`;
      } else if (page === 'product' && options?.slug) {
        hash = `#/product/${encodeURIComponent(options.slug)}`;
      } else if (page === 'order-confirmation' && options?.slug) {
        hash = `#/order-confirmation/${encodeURIComponent(options.slug)}`;
      } else {
        hash = `#/${page}`;
      }
      if (window.location.hash !== hash) {
        window.location.hash = hash;
      } else {
        setRoute(parseRouteFromHash());
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      setSearchOpen(false);
    },
    [],
  );

  // Sync document title per route
  useEffect(() => {
    const brand = settings.brandName || 'Maison Rosé';
    const titles: Record<PageRoute, string> = {
      home: `${brand} – Luxury Artisanal Ice Cream & Patisserie`,
      menu: `Our Menu – ${brand}`,
      product: `${products.find((p) => p.slug === route.slug)?.name || 'Dessert'} – ${brand}`,
      about: `About Us – ${brand}`,
      contact: `Contact & Location – ${brand}`,
      gallery: `Gallery – ${brand}`,
      offers: `Special Offers & Coupons – ${brand}`,
      cart: `Your Bag – ${brand}`,
      checkout: `Checkout – ${brand}`,
      'order-confirmation': `Order Confirmed – ${brand}`,
      wishlist: `Saved Favorites – ${brand}`,
      privacy: `Privacy Policy – ${brand}`,
      terms: `Terms & Conditions – ${brand}`,
      admin: `Admin Dashboard – ${brand}`,
    };
    document.title = titles[route.page] || `${brand}`;
  }, [route, settings.brandName, products]);

  // Startup connection validation & auth state listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        if (nextUser.email === ADMIN_EMAIL && nextUser.emailVerified) {
          setIsAdmin(true);
        } else {
          try {
            const snap = await getDoc(doc(db, 'admins', nextUser.uid));
            setIsAdmin(snap.exists());
          } catch {
            setIsAdmin(false);
          }
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load public catalog from Firestore (overlaying bundled seed data when populated)
  const refreshPublicCatalog = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const [prodSnap, catSnap, discSnap, settingsSnap, reviewSnap] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(80))).catch(() => null),
        getDocs(query(collection(db, 'categories'), orderBy('sortOrder', 'asc'), limit(40))).catch(() => null),
        getDocs(query(collection(db, 'discounts'), where('active', '==', true), limit(20))).catch(() => null),
        getDoc(doc(db, 'settings', 'store')).catch(() => null),
        getDocs(query(collection(db, 'reviews'), where('approved', '==', true), limit(40))).catch(() => null),
      ]);

      let hasLive = false;
      if (prodSnap && !prodSnap.empty) {
        hasLive = true;
        setProducts(
          prodSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })),
        );
      } else {
        setProducts(SEED_PRODUCTS);
      }

      if (catSnap && !catSnap.empty) {
        hasLive = true;
        setCategories(
          catSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Category, 'id'>) })),
        );
      } else {
        setCategories(SEED_CATEGORIES);
      }

      if (discSnap && !discSnap.empty) {
        setDiscounts(
          discSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Discount, 'id'>) })),
        );
      } else {
        setDiscounts(SEED_DISCOUNTS);
      }

      if (settingsSnap && settingsSnap.exists()) {
        hasLive = true;
        setSettings({ ...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<StoreSettings>) });
      }

      if (reviewSnap && !reviewSnap.empty) {
        const liveReviews = reviewSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Review, 'id'>),
        }));
        setReviews([...liveReviews, ...SEED_REVIEWS.filter((sr) => !liveReviews.some((lr) => lr.id === sr.id))]);
      }

      setDataSource(hasLive ? 'firestore' : 'seed');
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicCatalog();
  }, [refreshPublicCatalog]);

  const loginWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setIsAdmin(false);
    showToast('Signed out successfully');
  }, [showToast]);

  const seedStarterCatalogToFirestore = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Please sign in as admin first.');
    try {
      const batch = writeBatch(db);
      for (const cat of SEED_CATEGORIES) {
        const ref = doc(db, 'categories', sanitizeId(cat.id));
        batch.set(ref, {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          imageUrl: cat.imageUrl,
          sortOrder: cat.sortOrder,
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of SEED_PRODUCTS) {
        const ref = doc(db, 'products', sanitizeId(prod.id));
        batch.set(ref, {
          name: prod.name,
          slug: prod.slug,
          categoryId: prod.categoryId,
          categoryName: prod.categoryName,
          description: prod.description,
          price: prod.price,
          imageUrl: prod.imageUrl,
          sizes: prod.sizes,
          flavors: prod.flavors,
          toppings: prod.toppings,
          featured: prod.featured,
          bestseller: prod.bestseller,
          seasonal: prod.seasonal,
          inStock: prod.inStock,
          rating: prod.rating,
          reviewCount: prod.reviewCount,
          dietary: prod.dietary || [],
          visualTone: prod.visualTone || 'rose',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const disc of SEED_DISCOUNTS) {
        const ref = doc(db, 'discounts', disc.code.toUpperCase());
        batch.set(ref, {
          code: disc.code.toUpperCase(),
          type: disc.type,
          value: disc.value,
          minOrder: disc.minOrder,
          description: disc.description,
          active: disc.active,
          expiresAt: disc.expiresAt,
          updatedAt: serverTimestamp(),
        });
      }
      batch.set(doc(db, 'settings', 'store'), {
        ...DEFAULT_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      // Keep reviews seeded gently outside big batch if desired
      await setDoc(doc(db, 'reviews', 'rev-1'), {
        authorName: SEED_REVIEWS[0].authorName,
        authorRole: SEED_REVIEWS[0].authorRole,
        rating: SEED_REVIEWS[0].rating,
        comment: SEED_REVIEWS[0].comment,
        approved: true,
        createdAt: serverTimestamp(),
      });
      await refreshPublicCatalog();
      showToast('Starter catalog synced to database');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
    }
  }, [refreshPublicCatalog, showToast]);

  // Cart operations
  const addToCart = useCallback(
    (item: Omit<CartItem, 'key'>) => {
      const sortedToppings = [...item.toppings].sort();
      const key = `${item.productId}|${item.size}|${item.flavor}|${sortedToppings.join(',')}`;
      setCart((prev) => {
        const existing = prev.find((c) => c.key === key);
        if (existing) {
          return prev.map((c) =>
            c.key === key ? { ...c, quantity: Math.min(30, c.quantity + item.quantity) } : c,
          );
        }
        return [...prev, { ...item, toppings: sortedToppings, key }];
      });
      showToast(`Added ${item.name} to your bag`);
      setCartOpen(true);
    },
    [showToast],
  );

  const updateCartQty = useCallback((key: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((c) => c.key !== key);
      return prev.map((c) => (c.key === key ? { ...c, quantity: Math.min(30, qty) } : c));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedDiscount(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, c) => acc + c.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => Number(cart.reduce((acc, c) => acc + c.unitPrice * c.quantity, 0).toFixed(2)),
    [cart],
  );

  const discountAmount = useMemo(() => {
    if (!appliedDiscount || !appliedDiscount.active) return 0;
    if (cartSubtotal < appliedDiscount.minOrder) return 0;
    if (appliedDiscount.type === 'percent') {
      return Number(((cartSubtotal * appliedDiscount.value) / 100).toFixed(2));
    }
    return Number(Math.min(cartSubtotal, appliedDiscount.value).toFixed(2));
  }, [appliedDiscount, cartSubtotal]);

  const deliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const afterDiscount = Math.max(0, cartSubtotal - discountAmount);
    return afterDiscount >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  }, [cart.length, cartSubtotal, discountAmount, settings.deliveryFee, settings.freeDeliveryThreshold]);

  const applyDiscountCode = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; message: string }> => {
      const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!code) return { ok: false, message: 'Enter a coupon code.' };

      let found: Discount | null = null;
      try {
        const snap = await getDoc(doc(db, 'discounts', code));
        if (snap.exists()) {
          found = { id: snap.id, ...(snap.data() as Omit<Discount, 'id'>) };
        }
      } catch {
        // fallback to in-memory discounts
      }
      if (!found) {
        found = discounts.find((d) => d.code.toUpperCase() === code) || null;
      }
      if (!found) return { ok: false, message: 'Coupon code not found.' };
      if (!found.active) return { ok: false, message: 'This coupon is no longer active.' };
      if (found.expiresAt && new Date(found.expiresAt + 'T23:59:59') < new Date()) {
        return { ok: false, message: 'This coupon has expired.' };
      }
      if (cartSubtotal < found.minOrder) {
        return {
          ok: false,
          message: `Minimum order of $${found.minOrder.toFixed(2)} required for ${found.code}.`,
        };
      }
      setAppliedDiscount(found);
      showToast(`Coupon ${found.code} applied`);
      return {
        ok: true,
        message:
          found.type === 'percent'
            ? `${found.value}% discount applied.`
            : `$${found.value.toFixed(2)} discount applied.`,
      };
    },
    [cartSubtotal, discounts, showToast],
  );

  const removeDiscount = useCallback(() => {
    setAppliedDiscount(null);
  }, []);

  // Wishlist
  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast],
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const value: StoreContextValue = {
    route,
    navigate,
    products,
    categories,
    discounts,
    reviews,
    settings,
    dataSource,
    isLoadingData,
    refreshPublicCatalog,
    cart,
    cartCount,
    cartSubtotal,
    appliedDiscount,
    discountAmount,
    deliveryFee,
    isCartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyDiscountCode,
    removeDiscount,
    wishlist,
    toggleWishlist,
    isWishlisted,
    lastOrder,
    setLastOrder,
    toast,
    showToast,
    searchOpen,
    setSearchOpen,
    authReady,
    user,
    isAdmin,
    loginWithGoogle,
    logout,
    seedStarterCatalogToFirestore,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
