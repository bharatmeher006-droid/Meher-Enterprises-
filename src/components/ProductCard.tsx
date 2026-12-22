import { Check, Share2, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/store';
import { calculateUnitPrice, formatINR } from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  margin: number;
  isCopied: boolean;
  onMarginChange: (productId: number, value: string | number) => void;
  onShare: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  onInspect: (product: Product) => void;
}

const MARGIN_PRESETS = [50, 100, 150];

export function ProductCard({
  product,
  margin,
  isCopied,
  onMarginChange,
  onShare,
  onAddToCart,
  onInspect,
}: ProductCardProps) {
  const sellPrice = calculateUnitPrice(product.basePrice, margin);
  const inputId = `margin-input-${product.id}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#e6e2e8] bg-white transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_-12px_rgba(28,25,29,0.16)]">
      <button
        type="button"
        onClick={() => onInspect(product)}
        aria-label={`View details for ${product.title}`}
        className="relative aspect-[4/3] w-full shrink-0 cursor-pointer overflow-hidden bg-[#f2f0f3] text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
      >
        <ProductImage
          src={product.image}
          alt={product.imageAlt}
          title={product.title}
          className="transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-[#5d565f]">
          <span>{product.category}</span>
          <span aria-hidden="true">·</span>
          <span>{product.availability}</span>
        </div>

        <button
          type="button"
          onClick={() => onInspect(product)}
          className="font-display mt-1 cursor-pointer text-left text-[1.02rem] font-semibold leading-snug text-[#1c191d] transition-colors hover:text-[#9f2089] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {product.title}
        </button>

        <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-[#efecf1] pt-2.5">
          <div>
            <span className="block text-[11px] font-medium text-[#5d565f]">
              Wholesale base
            </span>
            <span className="tabular-nums text-sm font-medium text-[#3c363e]">
              ₹{formatINR(product.basePrice)}
            </span>
          </div>
          <div className="text-right">
            <span className="block text-[11px] font-medium text-[#5d565f]">
              Customer price
            </span>
            <span className="font-display tabular-nums text-lg font-bold text-[#1c191d]">
              ₹{formatINR(sellPrice)}
            </span>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="shrink-0 text-xs font-medium text-[#3c363e]"
          >
            Margin (₹)
          </label>
          <div className="flex items-center gap-1.5">
            <div className="hidden items-center gap-1 sm:flex">
              {MARGIN_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onMarginChange(product.id, preset)}
                  aria-label={`Set margin to ₹${preset} for ${product.title}`}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium tabular-nums transition-colors ${
                    margin === preset
                      ? 'bg-[#f8eff6] text-[#7d176b]'
                      : 'text-[#5d565f] hover:bg-[#f2f0f3] hover:text-[#1c191d]'
                  }`}
                >
                  +{preset}
                </button>
              ))}
            </div>
            <input
              id={inputId}
              type="number"
              min={0}
              max={50000}
              step={10}
              inputMode="numeric"
              value={margin}
              onChange={(e) => onMarginChange(product.id, e.target.value)}
              aria-label={`Reseller margin in rupees for ${product.title}`}
              className="tabular-nums w-20 rounded-md border border-[#d5cfd8] bg-[#faf9fb] px-2.5 py-1 text-right text-sm font-semibold text-[#1c191d] transition-colors focus:border-[#9f2089] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <button
            type="button"
            onClick={() => onShare(product)}
            aria-label={`Copy WhatsApp pitch for ${product.title}`}
            className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isCopied
                ? 'bg-[#eef6f1] text-[#1f6241]'
                : 'bg-[#f8eff6] text-[#7d176b] hover:bg-[#f0dfed]'
            }`}
          >
            {isCopied ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>WhatsApp Pitch</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.title} to cart`}
            className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9f2089] px-3 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#7d176b] focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}
