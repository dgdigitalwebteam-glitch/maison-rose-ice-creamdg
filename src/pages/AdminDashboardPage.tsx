import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Database,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Tag,
  Trash2,
  Pencil,
  Check,
} from 'lucide-react';
import { ProductModal } from '../components/admin/ProductModal';
import {
  ADMIN_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
  sanitizeId,
  sanitizeSlug,
} from '../lib/firebase';
import { formatCurrency, formatShortDate } from '../lib/format';
import { useStore } from '../lib/storeContext';
import { buildOrderWhatsAppUrl } from '../lib/whatsapp';
import type {
  ContactMessage,
  Discount,
  Order,
  OrderStatus,
  Product,
  ProductSize,
  Review,
  StoreSettings,
  Subscriber,
} from '../types';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'discounts' | 'inbox' | 'settings';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Out for Delivery',
  'Completed',
  'Cancelled',
];

export function AdminDashboardPage() {
  const {
    authReady,
    user,
    isAdmin,
    loginWithGoogle,
    logout,
    products,
    categories,
    discounts,
    settings,
    dataSource,
    refreshPublicCatalog,
    seedStarterCatalogToFirestore,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [allDiscounts, setAllDiscounts] = useState<Discount[]>(discounts);
  const [loadingAdmin, setLoadingAdmin] = useState(false);
  const [seeding, setSeeding] = useState(false);

  // Modals / forms
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductModal, setShowProductModal] = useState(false);

  // Category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatOrder, setNewCatOrder] = useState('11');

  // Discount form
  const [discCode, setDiscCode] = useState('');
  const [discType, setDiscType] = useState<'percent' | 'fixed'>('percent');
  const [discValue, setDiscValue] = useState('15');
  const [discMinOrder, setDiscMinOrder] = useState('25');
  const [discDesc, setDiscDesc] = useState('');
  const [discExpires, setDiscExpires] = useState('2027-06-30');

  // Settings draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    setAllDiscounts(discounts);
  }, [discounts]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingAdmin(true);
    try {
      const [ordSnap, msgSnap, subSnap, revSnap, discSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'subscribers'), orderBy('subscribedAt', 'desc'), limit(200))),
        getDocs(query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'discounts'), limit(50))),
      ]);
      setOrders(ordSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) })));
      setMessages(msgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, 'id'>) })));
      setSubscribers(subSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Subscriber, 'id'>) })));
      setAllReviews(revSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Review, 'id'>) })));
      if (!discSnap.empty) {
        setAllDiscounts(discSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Discount, 'id'>) })));
      }
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoadingAdmin(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  // Analytics computed from real orders
  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((acc, o) => acc + (Number(o.total) || 0), 0),
    [orders],
  );
  const avgOrder = orders.length ? totalRevenue / Math.max(1, orders.filter((o) => o.status !== 'Cancelled').length) : 0;

  const statusChartData = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const s of ORDER_STATUSES) counts[s] = 0;
    for (const o of orders) {
      counts[o.status] = (counts[o.status] || 0) + 1;
    }
    return ORDER_STATUSES.map((status) => ({ status: status.replace('Out for Delivery', 'Delivery'), orders: counts[status] || 0 }));
  }, [orders]);

  // Auth Gate
  if (!authReady) {
    return (
      <div className="max-w-lg mx-auto px-6 py-28 text-center">
        <p className="text-sm text-[#694955]">Checking administrator session...</p>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto px-6 py-24">
        <div className="bg-white rounded-3xl border border-[#E7D2D9] p-10 text-center space-y-5">
          <div className="w-14 h-14 rounded-full bg-[#F4E3E8] text-[#54162B] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" strokeWidth={1.6} />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-[#340C1A]">Admin Console</h1>
          {!user ? (
            <>
              <p className="text-sm text-[#694955] leading-relaxed">
                Sign in with your authorized store administrator Google account to manage products, orders, discounts, and storefront settings.
              </p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await loginWithGoogle();
                  } catch {
                    showToast('Sign-in was cancelled or failed.');
                  }
                }}
                className="w-full py-3.5 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] transition-colors"
              >
                Sign In with Google
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-[#694955] leading-relaxed">
                Signed in as <span className="font-medium text-[#2C131C]">{user.email}</span>, which does not have administrator privileges. Authorized admin email: <span className="font-mono text-xs">{ADMIN_EMAIL}</span>.
              </p>
              <button
                type="button"
                onClick={() => void logout()}
                className="px-6 py-2.5 rounded-full border border-[#E7D2D9] text-sm font-medium text-[#54162B] hover:bg-[#F9F1F3]"
              >
                Sign Out
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Admin Mutations
  const handleSaveProduct = async (payload: {
    id?: string;
    name: string;
    categoryId: string;
    categoryName: string;
    description: string;
    price: number;
    imageUrl: string;
    sizes: ProductSize[];
    flavors: string[];
    toppings: string[];
    featured: boolean;
    bestseller: boolean;
    seasonal: boolean;
    inStock: boolean;
  }) => {
    const id = payload.id ? sanitizeId(payload.id) : sanitizeId(payload.name) + '-' + Date.now().toString(36).slice(-4);
    const slug = sanitizeSlug(payload.name) || id;
    try {
      if (payload.id) {
        const existingProd = products.find((p) => p.id === payload.id);
        if (existingProd?.createdAt) {
          await updateDoc(doc(db, 'products', id), {
            name: payload.name,
            slug,
            categoryId: payload.categoryId,
            categoryName: payload.categoryName,
            description: payload.description,
            price: payload.price,
            imageUrl: payload.imageUrl,
            sizes: payload.sizes,
            flavors: payload.flavors,
            toppings: payload.toppings,
            featured: payload.featured,
            bestseller: payload.bestseller,
            seasonal: payload.seasonal,
            inStock: payload.inStock,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'products', id), {
            name: payload.name,
            slug,
            categoryId: payload.categoryId,
            categoryName: payload.categoryName,
            description: payload.description,
            price: payload.price,
            imageUrl: payload.imageUrl,
            sizes: payload.sizes,
            flavors: payload.flavors,
            toppings: payload.toppings,
            featured: payload.featured,
            bestseller: payload.bestseller,
            seasonal: payload.seasonal,
            inStock: payload.inStock,
            rating: 5,
            reviewCount: 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        await setDoc(doc(db, 'products', id), {
          name: payload.name,
          slug,
          categoryId: payload.categoryId,
          categoryName: payload.categoryName,
          description: payload.description,
          price: payload.price,
          imageUrl: payload.imageUrl,
          sizes: payload.sizes,
          flavors: payload.flavors,
          toppings: payload.toppings,
          featured: payload.featured,
          bestseller: payload.bestseller,
          seasonal: payload.seasonal,
          inStock: payload.inStock,
          rating: 5,
          reviewCount: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await refreshPublicCatalog();
      showToast(payload.id ? 'Product updated' : 'Product added');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'products', id));
      await refreshPublicCatalog();
      showToast('Product deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCatName.trim().length < 2) return;
    const id = sanitizeId(newCatName);
    const slug = sanitizeSlug(newCatName);
    try {
      await setDoc(doc(db, 'categories', id), {
        name: newCatName.trim().slice(0, 80),
        slug,
        description: newCatDesc.trim().slice(0, 300),
        imageUrl: '',
        sortOrder: Number(newCatOrder) || 10,
        updatedAt: serverTimestamp(),
      });
      setNewCatName('');
      setNewCatDesc('');
      await refreshPublicCatalog();
      showToast('Category saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
      await refreshPublicCatalog();
      showToast('Category deleted');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
    }
  };

  const handleUpdateOrderStatus = async (order: Order, nextStatus: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o)));
      showToast(`Order ${order.orderNumber} → ${nextStatus}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleSaveDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = discCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (code.length < 2) return;
    try {
      await setDoc(doc(db, 'discounts', code), {
        code,
        type: discType,
        value: Number(discValue) || 10,
        minOrder: Number(discMinOrder) || 0,
        description: discDesc.trim().slice(0, 200),
        active: true,
        expiresAt: discExpires,
        updatedAt: serverTimestamp(),
      });
      setDiscCode('');
      setDiscDesc('');
      await loadAdminData();
      await refreshPublicCatalog();
      showToast(`Coupon ${code} saved`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `discounts/${code}`);
    }
  };

  const handleToggleDiscount = async (disc: Discount) => {
    try {
      await updateDoc(doc(db, 'discounts', disc.code), {
        active: !disc.active,
        updatedAt: serverTimestamp(),
      });
      await loadAdminData();
      await refreshPublicCatalog();
      showToast(`${disc.code} ${!disc.active ? 'activated' : 'paused'}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `discounts/${disc.code}`);
    }
  };

  const handleDeleteDiscount = async (code: string) => {
    try {
      await deleteDoc(doc(db, 'discounts', code));
      await loadAdminData();
      await refreshPublicCatalog();
      showToast(`${code} deleted`);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `discounts/${code}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(doc(db, 'settings', 'store'), {
        brandName: settingsDraft.brandName.trim(),
        heroHeadline: settingsDraft.heroHeadline.trim(),
        heroSubtitle: settingsDraft.heroSubtitle.trim(),
        promoBanner: settingsDraft.promoBanner.trim(),
        whatsappNumber: settingsDraft.whatsappNumber.trim(),
        phone: settingsDraft.phone.trim(),
        email: settingsDraft.email.trim(),
        address: settingsDraft.address.trim(),
        latitude: Number(settingsDraft.latitude) || 34.0837,
        longitude: Number(settingsDraft.longitude) || -118.3749,
        openingHours: settingsDraft.openingHours.trim(),
        deliveryFee: Math.max(0, Number(settingsDraft.deliveryFee) || 0),
        freeDeliveryThreshold: Math.max(0, Number(settingsDraft.freeDeliveryThreshold) || 0),
        instagramHandle: settingsDraft.instagramHandle.trim(),
        aboutStory: settingsDraft.aboutStory.trim(),
        seasonalNote: settingsDraft.seasonalNote.trim(),
        updatedAt: serverTimestamp(),
      });
      await refreshPublicCatalog();
      showToast('Store settings saved');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/store');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterCatalogToFirestore();
      await loadAdminData();
    } finally {
      setSeeding(false);
    }
  };

  const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'discounts', label: 'Discounts', icon: Tag },
    { id: 'inbox', label: 'Inbox & Reviews', icon: Mail },
    { id: 'settings', label: 'Content & Settings', icon: Settings },
  ];

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-8 md:py-12">
      {/* Top bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EFE0E5]">
        <div>
          <p className="text-xs font-medium tracking-[0.16em] text-[#8E4C63] uppercase">
            Boutique Management
          </p>
          <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#340C1A]">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {dataSource === 'seed' && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeed}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4E3E8] text-[#54162B] text-xs font-medium hover:bg-[#EBD2DA] disabled:opacity-60"
            >
              <Database className="w-3.5 h-3.5" />
              {seeding ? 'Syncing...' : 'Sync Starter Catalog'}
            </button>
          )}
          <span className="text-xs text-[#694955] px-2">{user.email}</span>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#E7D2D9] text-xs font-medium text-[#54162B] hover:bg-[#F9F1F3]"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8">
        {/* Sidebar nav */}
        <aside className="lg:col-span-3">
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-2 lg:pb-0">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors text-left ${
                    active
                      ? 'bg-[#54162B] text-white'
                      : 'text-[#5E3A47] hover:bg-[#F4E3E8]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 min-w-0">
          {tab === 'overview' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Total Revenue', value: formatCurrency(totalRevenue) },
                  { label: 'Total Orders', value: String(orders.length) },
                  { label: 'Average Order', value: formatCurrency(avgOrder) },
                  { label: 'Active Products', value: String(products.length) },
                ].map((stat) => (
                  <div key={stat.label} className="p-5 rounded-2xl bg-white border border-[#EFE0E5]">
                    <p className="text-xs text-[#8A6170]">{stat.label}</p>
                    <p className="font-serif text-2xl font-semibold text-[#2C131C] mt-1 tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#EFE0E5]">
                <h2 className="font-serif text-lg font-semibold text-[#2C131C] mb-5">
                  Orders by Status
                </h2>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={statusChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F4E6EB" />
                      <XAxis dataKey="status" tick={{ fontSize: 12, fill: '#694955' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#694955' }} />
                      <Tooltip />
                      <Bar dataKey="orders" fill="#54162B" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {loadingAdmin && <p className="text-xs text-[#8A6170]">Refreshing live store records...</p>}
            </div>
          )}

          {tab === 'products' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-2xl font-semibold text-[#2C131C]">Products ({products.length})</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setShowProductModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A]"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              <div className="bg-white rounded-2xl border border-[#EFE0E5] overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#EFE0E5] text-xs text-[#8A6170]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium text-right">Price</th>
                      <th className="px-4 py-3 font-medium">Availability</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F4E6EB]">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FDF9F7]">
                        <td className="px-4 py-3 font-medium text-[#2C131C]">{p.name}</td>
                        <td className="px-4 py-3 text-xs text-[#694955]">{p.categoryName}</td>
                        <td className="px-4 py-3 text-right tabular-nums">{formatCurrency(p.price)}</td>
                        <td className="px-4 py-3 text-xs text-[#5E3A47]">{p.inStock ? 'In Stock' : 'Sold Out'}</td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(p);
                              setShowProductModal(true);
                            }}
                            aria-label={`Edit ${p.name}`}
                            className="p-2 text-[#54162B] hover:bg-[#F4E3E8] rounded-full inline-flex"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteProduct(p.id)}
                            aria-label={`Delete ${p.name}`}
                            className="p-2 text-[#9B2242] hover:bg-[#FDF1F4] rounded-full inline-flex"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'categories' && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddCategory}
                className="p-6 rounded-2xl bg-white border border-[#EFE0E5] grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
              >
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Category Name</label>
                  <input
                    type="text"
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Tartlets"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Description</label>
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short category subtitle"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={newCatOrder}
                    onChange={(e) => setNewCatOrder(e.target.value)}
                    aria-label="Sort order"
                    className="w-16 px-2 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 rounded-full bg-[#54162B] text-white text-xs font-medium"
                  >
                    Add
                  </button>
                </div>
              </form>

              <div className="bg-white rounded-2xl border border-[#EFE0E5] divide-y divide-[#F4E6EB]">
                {categories.map((c) => (
                  <div key={c.id} className="px-5 py-3.5 flex items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm text-[#2C131C]">
                        {c.sortOrder}. {c.name}
                      </p>
                      <p className="text-xs text-[#8A6170]">{c.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteCategory(c.id)}
                      className="p-2 text-[#9B2242] hover:bg-[#FDF1F4] rounded-full"
                      aria-label={`Delete ${c.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#2C131C]">
                Customer Orders ({orders.length})
              </h2>
              {orders.length === 0 ? (
                <div className="p-12 rounded-2xl bg-white border border-[#EFE0E5] text-center text-sm text-[#694955]">
                  No orders have been placed in Firestore yet. Place a test order from the storefront checkout to see it appear here instantly.
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="p-5 rounded-2xl bg-white border border-[#EFE0E5] space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F4E6EB]">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#54162B]">{order.orderNumber}</p>
                        <p className="text-xs text-[#8A6170]">
                          {order.customerName} · {order.customerPhone} · {formatShortDate(order.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-[#2C131C] tabular-nums">
                          {formatCurrency(order.total)}
                        </span>
                        <select
                          value={order.status}
                          onChange={(e) => void handleUpdateOrderStatus(order, e.target.value as OrderStatus)}
                          aria-label={`Status for ${order.orderNumber}`}
                          className="px-3 py-1.5 rounded-full bg-[#F9F1F3] border border-[#E7D2D9] text-xs font-medium text-[#54162B]"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        <a
                          href={buildOrderWhatsAppUrl(settings, order)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Message customer on WhatsApp"
                          className="p-2 rounded-full bg-[#F4E3E8] text-[#54162B] hover:bg-[#EBD2DA]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                    <div className="text-xs text-[#5E3A47] space-y-1">
                      <p>
                        <strong>{order.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'}:</strong> {order.customerAddress} ({order.paymentMethod})
                      </p>
                      <p>
                        <strong>Items:</strong>{' '}
                        {order.items.map((it) => `${it.quantity}× ${it.name} (${it.size})`).join(' · ')}
                      </p>
                      {order.notes && <p><strong>Notes:</strong> {order.notes}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'discounts' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveDiscount}
                className="p-6 rounded-2xl bg-white border border-[#EFE0E5] grid grid-cols-1 sm:grid-cols-3 gap-4"
              >
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Coupon Code *</label>
                  <input
                    type="text"
                    required
                    value={discCode}
                    onChange={(e) => setDiscCode(e.target.value.toUpperCase())}
                    placeholder="SUMMER20"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Type</label>
                  <select
                    value={discType}
                    onChange={(e) => setDiscType(e.target.value as 'percent' | 'fixed')}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  >
                    <option value="percent">Percent (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Value *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={discValue}
                    onChange={(e) => setDiscValue(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Min Order ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={discMinOrder}
                    onChange={(e) => setDiscMinOrder(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Expires</label>
                  <input
                    type="date"
                    value={discExpires}
                    onChange={(e) => setDiscExpires(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-full bg-[#54162B] text-white text-xs font-medium"
                  >
                    Save Coupon
                  </button>
                </div>
                <div className="sm:col-span-3">
                  <input
                    type="text"
                    value={discDesc}
                    onChange={(e) => setDiscDesc(e.target.value)}
                    placeholder="Short promo description shown on Offers page"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
              </form>

              <div className="bg-white rounded-2xl border border-[#EFE0E5] divide-y divide-[#F4E6EB]">
                {allDiscounts.map((d) => (
                  <div key={d.code} className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#54162B]">
                        {d.code} · {d.type === 'percent' ? `${d.value}% off` : `${formatCurrency(d.value)} off`}
                      </p>
                      <p className="text-xs text-[#8A6170]">
                        Min {formatCurrency(d.minOrder)} · {d.active ? 'Active' : 'Paused'} · Exp {d.expiresAt || 'None'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleToggleDiscount(d)}
                        className="px-3.5 py-1.5 rounded-full border border-[#E7D2D9] text-xs font-medium text-[#54162B]"
                      >
                        {d.active ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteDiscount(d.code)}
                        aria-label={`Delete ${d.code}`}
                        className="p-2 text-[#9B2242] hover:bg-[#FDF1F4] rounded-full"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'inbox' && (
            <div className="space-y-8">
              <section className="space-y-3">
                <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Contact Messages ({messages.length})</h2>
                {messages.length === 0 ? (
                  <p className="text-xs text-[#8A6170]">No contact form messages yet.</p>
                ) : (
                  messages.map((m) => (
                    <div key={m.id} className="p-5 rounded-2xl bg-white border border-[#EFE0E5] space-y-1.5">
                      <div className="flex justify-between gap-2 text-xs text-[#8A6170]">
                        <span>{m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''}</span>
                        <span>{m.subject} · {m.status}</span>
                      </div>
                      <p className="text-sm text-[#2C131C]">{m.message}</p>
                    </div>
                  ))
                )}
              </section>

              <section className="space-y-3">
                <h2 className="font-serif text-xl font-semibold text-[#2C131C]">Guest Reviews ({allReviews.length})</h2>
                {allReviews.length === 0 ? (
                  <p className="text-xs text-[#8A6170]">No submitted reviews awaiting moderation.</p>
                ) : (
                  allReviews.map((r) => (
                    <div key={r.id} className="p-5 rounded-2xl bg-white border border-[#EFE0E5] flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#8A6170]">
                          {r.authorName} · {r.rating}/5 · {r.approved ? 'Published' : 'Pending'}
                        </p>
                        <p className="text-sm text-[#2C131C] mt-1">{r.comment}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {!r.approved && (
                          <button
                            type="button"
                            onClick={async () => {
                              await updateDoc(doc(db, 'reviews', r.id), { approved: true });
                              await loadAdminData();
                              await refreshPublicCatalog();
                              showToast('Review approved');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#54162B] text-white text-xs"
                          >
                            <Check className="w-3 h-3" />
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDoc(doc(db, 'reviews', r.id));
                            await loadAdminData();
                            await refreshPublicCatalog();
                            showToast('Review deleted');
                          }}
                          className="p-1.5 text-[#9B2242] hover:bg-[#FDF1F4] rounded-full"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-xl font-semibold text-[#2C131C]">
                  Newsletter Subscribers ({subscribers.length})
                </h2>
                <div className="p-4 rounded-2xl bg-white border border-[#EFE0E5] flex flex-wrap gap-3 text-xs text-[#5E3A47]">
                  {subscribers.length === 0 ? (
                    <span className="text-[#8A6170]">No subscribers yet.</span>
                  ) : (
                    subscribers.map((s) => <span key={s.id}>{s.email}</span>)
                  )}
                </div>
              </section>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="p-6 md:p-8 rounded-2xl bg-white border border-[#EFE0E5] space-y-5"
            >
              <h2 className="font-serif text-2xl font-semibold text-[#2C131C]">
                Website Content & Store Settings
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Brand Name</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.brandName}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, brandName: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">WhatsApp Number (digits with country code)</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.whatsappNumber}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Hero Headline</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.heroHeadline}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Hero Subtitle</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.heroSubtitle}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, heroSubtitle: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Promo Banner Text</label>
                  <input
                    type="text"
                    value={settingsDraft.promoBanner}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, promoBanner: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Delivery Fee ($)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={settingsDraft.deliveryFee}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, deliveryFee: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Free Delivery Threshold ($)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={settingsDraft.freeDeliveryThreshold}
                    onChange={(e) =>
                      setSettingsDraft({ ...settingsDraft, freeDeliveryThreshold: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Phone</label>
                  <input
                    type="text"
                    value={settingsDraft.phone}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Email</label>
                  <input
                    type="email"
                    value={settingsDraft.email}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Address</label>
                  <input
                    type="text"
                    required
                    value={settingsDraft.address}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Latitude (Map Pin)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settingsDraft.latitude}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, latitude: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5E3A47] mb-1">Longitude (Map Pin)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settingsDraft.longitude}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, longitude: Number(e.target.value) })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm tabular-nums"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Opening Hours</label>
                  <input
                    type="text"
                    value={settingsDraft.openingHours}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, openingHours: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">Seasonal Collection Note</label>
                  <textarea
                    rows={2}
                    value={settingsDraft.seasonalNote}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, seasonalNote: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#5E3A47] mb-1">About Us Story</label>
                  <textarea
                    rows={3}
                    value={settingsDraft.aboutStory}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, aboutStory: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7D2D9] text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="px-7 py-3 rounded-full bg-[#54162B] text-white text-sm font-medium hover:bg-[#6D1F3A] disabled:opacity-60"
              >
                {savingSettings ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          )}
        </div>
      </div>

      {showProductModal && (
        <ProductModal
          initial={editingProduct}
          categories={categories}
          onClose={() => setShowProductModal(false)}
          onSave={handleSaveProduct}
        />
      )}
    </div>
  );
}
