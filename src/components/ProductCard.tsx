import { Heart, Plus } from 'lucide-react';
import { formatCurrency } from '../lib/format';
import { useStore } from '../lib/storeContext';
import type { Product } from '../types';
import { DessertMedia } from './DessertMedia';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToCart, toggleWishlist, isWishlisted } = useStore();
  const saved = isWishlisted(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    const defaultSize = product.sizes[0] || { label: 'Standard', priceDelta: 0 };
    const defaultFlavor = product.flavors[0] || 'Signature';
    addToCart({
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      categoryName: product.categoryName,
      size: defaultSize.label,
      flavor: defaultFlavor,
      toppings: [],
      unitPrice: Number((product.price + defaultSize.priceDelta).toFixed(2)),
      quantity: 1,
    });
  };

  return (
    <article
      onClick={() => navigate('product', { slug: product.slug })}
      className="group flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-[#EFE0E5] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgba(84,22,43,0.18)] cursor-pointer"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F7ECEF]">
        <DessertMedia
          src={product.imageUrl}
          alt={product.name}
          title={product.name}
          subtitle={product.categoryName}
          tone={product.visualTone || 'rose'}
          className="w-full h-full"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={saved ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
          className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full glass-surface flex items-center justify-center text-[#54162B] shadow-sm transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#54162B]"
        >
          <Heart className="w-4 h-4" fill={saved ? '#54162B' : 'none'} strokeWidth={1.7} />
        </button>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-[#8A6170] mb-1.5">
          <span>{product.categoryName}</span>
          {(product.bestseller || product.seasonal) && (
            <>
              <span aria-hidden="true">·</span>
              <span>{product.bestseller ? 'Bestseller' : 'Seasonal'}</span>
            </>
          )}
        </div>

        <h3 className="font-serif text-lg font-semibold text-[#2C131C] leading-snug group-hover:text-[#54162B] transition-colors">
          {product.name}
        </h3>

        <p className="mt-1.5 text-sm text-[#694955] line-clamp-2 leading-relaxed flex-1">
          {product.description}
        </p>

        <div className="mt-5 pt-4 border-t border-[#F4E6EB] flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-[#8A6170] block">From</span>
            <span className="text-base font-semibold text-[#2C131C] tabular-nums">
              {formatCurrency(product.price)}
            </span>
          </div>
          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium bg-[#54162B] text-white hover:bg-[#6D1F3A] disabled:bg-[#D8C5CC] disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            {product.inStock ? 'Add' : 'Sold Out'}
          </button>
        </div>
      </div>
    </article>
  );
}
