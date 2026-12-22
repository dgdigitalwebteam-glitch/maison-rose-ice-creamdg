import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { STUDIO_IMAGES } from '../../data/seedData';
import type { Category, Product, ProductSize } from '../../types';

interface ProductModalProps {
  initial?: Product | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: {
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
  }) => Promise<void>;
}

const PRESET_LIST = [
  { label: 'Hero Rose Coupe', url: STUDIO_IMAGES.hero },
  { label: 'Gelato Trio', url: STUDIO_IMAGES.gelato },
  { label: 'Soft Serve Swirl', url: STUDIO_IMAGES.softServe },
  { label: 'Milkshake & Sundae', url: STUDIO_IMAGES.milkshake },
  { label: 'Waffle & Brownie', url: STUDIO_IMAGES.waffle },
  { label: 'Celebration Cake', url: STUDIO_IMAGES.cake },
];

export function ProductModal({ initial, categories, onClose, onSave }: ProductModalProps) {
  const [name, setName] = useState(initial?.name || '');
  const [categoryId, setCategoryId] = useState(initial?.categoryId || categories[0]?.id || 'premium-ice-cream');
  const [description, setDescription] = useState(initial?.description || '');
  const [price, setPrice] = useState(String(initial?.price ?? 9.5));
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || STUDIO_IMAGES.hero);
  const [flavorsText, setFlavorsText] = useState((initial?.flavors || ['Signature']).join(', '));
  const [toppingsText, setToppingsText] = useState((initial?.toppings || ['Chantilly Cream']).join(', '));
  const [sizesText, setSizesText] = useState(
    (initial?.sizes || [{ label: 'Single', priceDelta: 0 }, { label: 'Double', priceDelta: 4 }])
      .map((s) => `${s.label}:${s.priceDelta}`)
      .join(', '),
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [bestseller, setBestseller] = useState(initial?.bestseller ?? false);
  const [seasonal, setSeasonal] = useState(initial?.seasonal ?? false);
  const [inStock, setInStock] = useState(initial?.inStock ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxW = 720;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.72);
        if (compressed.length > 180000) {
          setError('Image is too large even after compression. Try a smaller photo or URL.');
          return;
        }
        setImageUrl(compressed);
        setError('');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const numPrice = Number(price);
    if (name.trim().length < 2) {
      setError('Product name must be at least 2 characters.');
      return;
    }
    if (!Number.isFinite(numPrice) || numPrice < 0 || numPrice > 5000) {
      setError('Enter a valid price between 0 and 5000.');
      return;
    }
    if (description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }

    const catObj = categories.find((c) => c.id === categoryId) || categories[0];
    const parsedSizes: ProductSize[] = sizesText
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .slice(0, 8)
      .map((entry) => {
        const [lbl, dlt] = entry.split(':').map((x) => x.trim());
        return { label: lbl || 'Standard', priceDelta: Math.max(0, Number(dlt) || 0) };
      });

    const flavors = flavorsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    const toppings = toppingsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);

    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        name: name.trim().slice(0, 120),
        categoryId: catObj.id,
        categoryName: catObj.name,
        description: description.trim().slice(0, 1000),
        price: Number(numPrice.toFixed(2)),
        imageUrl: imageUrl.trim(),
        sizes: parsedSizes.length ? parsedSizes : [{ label: 'Standard', priceDelta: 0 }],
        flavors: flavors.length ? flavors : ['Signature'],
        toppings,
        featured,
        bestseller,
        seasonal,
        inStock,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2C131C]/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#FDF9F7] rounded-3xl border border-[#E7D2D9] shadow-2xl">
        <div className="sticky top-0 bg-[#FDF9F7] px-6 py-4 border-b border-[#EFE0E5] flex items-center justify-between z-10">
          <h2 className="font-serif text-xl font-semibold text-[#2C131C]">
            {initial ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#54162B] hover:bg-[#F4E3E8]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E3A47] mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E3A47] mb-1">Category *</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E3A47] mb-1">Base Price ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm tabular-nums focus:outline-none focus:border-[#54162B]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5E3A47] mb-1">
                Sizes (format: Label:PriceDelta, comma-separated)
              </label>
              <input
                type="text"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                placeholder="Single:0, Double:4, Pint:8.5"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E3A47] mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#5E3A47] mb-1">Flavors (comma-separated)</label>
              <input
                type="text"
                value={flavorsText}
                onChange={(e) => setFlavorsText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E3A47] mb-1">Toppings (comma-separated)</label>
              <input
                type="text"
                value={toppingsText}
                onChange={(e) => setToppingsText(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-sm focus:outline-none focus:border-[#54162B]"
              />
            </div>
          </div>

          {/* Image Upload & Presets */}
          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-[#5E3A47]">Product Image</label>
            <div className="flex flex-wrap gap-2 items-center">
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL or upload a photo"
                className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white border border-[#E7D2D9] text-xs focus:outline-none focus:border-[#54162B]"
              />
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F4E3E8] text-[#54162B] text-xs font-medium cursor-pointer hover:bg-[#EBD2DA]">
                <Upload className="w-3.5 h-3.5" />
                Upload File
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {PRESET_LIST.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={`px-2.5 py-1 rounded-full text-[11px] border ${
                    imageUrl === preset.url
                      ? 'bg-[#54162B] text-white border-[#54162B]'
                      : 'bg-white text-[#5E3A47] border-[#E7D2D9]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-5 pt-2">
            {[
              { label: 'In Stock', checked: inStock, set: setInStock },
              { label: 'Featured', checked: featured, set: setFeatured },
              { label: 'Bestseller', checked: bestseller, set: setBestseller },
              { label: 'Seasonal', checked: seasonal, set: setSeasonal },
            ].map((flag) => (
              <label key={flag.label} className="inline-flex items-center gap-2 text-xs font-medium text-[#2C131C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={flag.checked}
                  onChange={(e) => flag.set(e.target.checked)}
                  className="accent-[#54162B] w-4 h-4 rounded"
                />
                {flag.label}
              </label>
            ))}
          </div>

          {error && <p className="text-xs text-[#9B2242] bg-[#FDF1F4] p-3 rounded-xl">{error}</p>}

          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#EFE0E5]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full border border-[#E7D2D9] text-xs font-medium text-[#5E3A47]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-full bg-[#54162B] text-white text-xs font-medium hover:bg-[#6D1F3A] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
