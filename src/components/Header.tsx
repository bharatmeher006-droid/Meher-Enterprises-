import { ShoppingBag } from 'lucide-react';
import type { StoreView } from '../types/store';

interface HeaderProps {
  activeView: StoreView;
  onNavigate: (view: StoreView) => void;
  cartCount: number;
  orderCount: number;
  onOpenCart: () => void;
}

const NAV_ITEMS: { id: StoreView; label: string }[] = [
  { id: 'catalog', label: 'Catalog' },
  { id: 'orders', label: 'Orders' },
  { id: 'guide', label: 'Margin Guide' },
];

export function Header({
  activeView,
  onNavigate,
  cartCount,
  orderCount,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e6e2e8] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="font-display shrink-0 cursor-pointer whitespace-nowrap text-left text-[1.1rem] font-extrabold tracking-[-0.02em] text-[#9f2089] transition-colors hover:text-[#7d176b] focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-[1.25rem]"
        >
          Meher Enterprises
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const suffix =
              item.id === 'orders' && orderCount > 0 ? ` (${orderCount})` : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 ${
                  isActive
                    ? 'text-[#1c191d]'
                    : 'text-[#5d565f] hover:text-[#1c191d]'
                }`}
              >
                {item.label}
                {suffix}
                <span
                  aria-hidden="true"
                  className={`absolute right-0 -bottom-0.5 left-0 h-0.5 bg-[#9f2089] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label={`Open shopping bag, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#9f2089] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#7d176b] focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-4 sm:text-sm"
        >
          <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="tabular-nums">Bag ({cartCount})</span>
        </button>
      </div>
    </header>
  );
}
