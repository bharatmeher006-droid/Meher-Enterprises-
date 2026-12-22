import { useEffect, useState } from 'react';
import { Check, Share2, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types/store';
import {
  buildWhatsAppPitch,
  calculateUnitPrice,
  formatINR,
} from '../utils/storeLogic';
import { ProductImage } from './ProductImage';

interface ProductDetailModalProps {
  product: Product | null;
  margin: number;
  onClose: () => void;
  onMarginChange: (productId: number, value: string | number) => void;
  onAddToCart: (product: Product, variant: string) => void;
  onShare: (product: Product, variant: string) => void;
}

export function ProductDetailModal({
  product,
  margin,
  onClose,
  onMarginChange,
  onAddToCart,
  onShare,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [copiedLocal, setCopiedLocal] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'Standard');
      setCopiedLocal(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const sellPrice = calculateUnitPrice(product.basePrice, margin);
  const pitchPreview = buildWhatsAppPitch(product, margin, selectedVariant);

  const handleCopy = () => {
    onShare(product, selectedVariant);
    setCopiedLocal(true);
    window.setTimeout(() => setCopiedLocal(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c191d]/45 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pdp-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#e6e2e8] bg-white shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#1c191d] shadow-sm transition-colors hover:bg-[#f2f0f3] focus-visible:outline-2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/3] bg-[#f2f0f3] md:aspect-auto md:min-h-[460px]">
            <ProductImage
              src={product.image}
              alt={product.imageAlt}
              title={product.title}
            />
          </div>

          <div className="flex flex-col p-6 sm:p-8">
            <div className="flex items-center gap-1.5 text-xs text-[#5d565f]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.availability}</span>
              <span aria-hidden="true">·</span>
              <span>{product.dispatchNote}</span>
            </div>

            <h2
              id="pdp-modal-title"
              className="font-display mt-2 text-2xl font-bold tracking-[-0.02em] text-[#1c191d]"
            >
              {product.title}
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-[#4f4951]">
              {product.description}
            </p>

            <div className="mt-5">
              <div className="text-xs font-semibold text-[#3c363e]">
                {product.variantLabel}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = selectedVariant === variant;
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#9f2089] bg-[#f8eff6] text-[#7d176b]'
                          : 'border-[#dcd6df] bg-white text-[#3c363e] hover:border-[#9f2089]/50'
                      }`}
                    >
                      {variant}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 border-t border-[#efecf1] pt-4">
              <div className="grid grid-cols-3 gap-3 text-left">
                <div>
                  <span className="block text-[11px] text-[#5d565f]">Base</span>
                  <span className="tabular-nums text-sm font-semibold text-[#3c363e]">
                    ₹{formatINR(product.basePrice)}
                  </span>
                </div>
                <div>
                  <label
                    htmlFor="pdp-margin-input"
                    className="block text-[11px] text-[#5d565f]"
                  >
                    Your margin (₹)
                  </label>
                  <input
                    id="pdp-margin-input"
                    type="number"
                    min={0}
                    max={50000}
                    step={10}
                    value={margin}
                    onChange={(e) => onMarginChange(product.id, e.target.value)}
                    className="tabular-nums mt-0.5 w-24 rounded-md border border-[#d5cfd8] bg-[#faf9fb] px-2 py-1 text-sm font-semibold text-[#1c191d] focus:border-[#9f2089] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-[#5d565f]">
                    Sell price
                  </span>
                  <span className="font-display tabular-nums text-xl font-bold text-[#9f2089]">
                    ₹{formatINR(sellPrice)}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-lg bg-[#f8f7f9] p-3">
              <div className="text-[11px] font-semibold text-[#5d565f]">
                WhatsApp pitch preview (base price hidden)
              </div>
              <pre className="mt-1.5 whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#3c363e]">
                {pitchPreview}
              </pre>
            </div>

            <ul className="mt-4 space-y-1 text-xs text-[#5d565f]">
              {product.specs.map((spec) => (
                <li key={spec}>• {spec}</li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleCopy}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors ${
                  copiedLocal
                    ? 'bg-[#eef6f1] text-[#1f6241]'
                    : 'bg-[#f8eff6] text-[#7d176b] hover:bg-[#f0dfed]'
                }`}
              >
                {copiedLocal ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Pitch Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Copy WhatsApp Pitch</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariant);
                  onClose();
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9f2089] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b]"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add to Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
