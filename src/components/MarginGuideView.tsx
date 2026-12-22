import { useState } from 'react';
import { calculateEarningsProjection, formatINR } from '../utils/storeLogic';

interface MarginGuideViewProps {
  onBrowseCatalog: () => void;
}

const STEPS = [
  {
    number: '01.',
    title: 'Set your resale margin',
    body: 'Each catalog card displays the fixed wholesale base price. Add any rupee margin above it to generate your final customer-facing selling price instantly.',
  },
  {
    number: '02.',
    title: 'Share a clean WhatsApp pitch',
    body: 'Use Copy WhatsApp Pitch to copy ready-to-send product details, your selling price, and delivery terms. Your wholesale cost is never included in the message.',
  },
  {
    number: '03.',
    title: 'Place COD or UPI orders',
    body: 'Enter your customer’s delivery details at checkout. Every confirmed order tracks the wholesale subtotal separately from your earned margin profit.',
  },
];

export function MarginGuideView({ onBrowseCatalog }: MarginGuideViewProps) {
  const [avgMargin, setAvgMargin] = useState(150);
  const [ordersPerWeek, setOrdersPerWeek] = useState(12);

  const projection = calculateEarningsProjection(avgMargin, ordersPerWeek);

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="border-b border-[#e6e2e8] pb-6">
        <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#1c191d] sm:text-3xl">
          How Reselling Margins Work
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#5d565f]">
          A straightforward wholesale-to-customer pricing flow designed for
          Meher Enterprises partners.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        {STEPS.map((step) => (
          <div key={step.number} className="space-y-2 border-t border-[#e6e2e8] pt-5">
            <h2 className="font-display text-base font-bold text-[#1c191d]">
              {step.number} {step.title}
            </h2>
            <p className="text-sm leading-relaxed text-[#5d565f]">{step.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 rounded-2xl border border-[#e6e2e8] bg-white p-6 sm:p-8 lg:grid-cols-2 lg:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-[#1c191d]">
            Weekly Earnings Estimator
          </h2>
          <p className="mt-1.5 text-sm text-[#5d565f]">
            Adjust your typical margin per order and weekly order volume to
            estimate potential take-home profit.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <div className="flex items-center justify-between text-sm">
                <label
                  htmlFor="calc-margin"
                  className="font-medium text-[#3c363e]"
                >
                  Average margin per order
                </label>
                <span className="tabular-nums font-bold text-[#9f2089]">
                  ₹{formatINR(avgMargin)}
                </span>
              </div>
              <input
                id="calc-margin"
                type="range"
                min={50}
                max={600}
                step={10}
                value={avgMargin}
                onChange={(e) => setAvgMargin(Number(e.target.value))}
                className="mt-2 w-full accent-[#9f2089]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#79717c] tabular-nums">
                <span>₹50</span>
                <span>₹600</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-sm">
                <label
                  htmlFor="calc-orders"
                  className="font-medium text-[#3c363e]"
                >
                  Orders per week
                </label>
                <span className="tabular-nums font-bold text-[#9f2089]">
                  {ordersPerWeek} orders
                </span>
              </div>
              <input
                id="calc-orders"
                type="range"
                min={1}
                max={60}
                step={1}
                value={ordersPerWeek}
                onChange={(e) => setOrdersPerWeek(Number(e.target.value))}
                className="mt-2 w-full accent-[#9f2089]"
              />
              <div className="mt-1 flex justify-between text-[11px] text-[#79717c] tabular-nums">
                <span>1 order</span>
                <span>60 orders</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1 lg:gap-0 lg:divide-y lg:divide-[#efecf1]">
          <div className="flex items-baseline justify-between py-4 first:pt-0">
            <span className="text-sm text-[#5d565f]">Estimated weekly profit</span>
            <span className="font-display tabular-nums text-2xl font-bold text-[#1c191d]">
              ₹{formatINR(projection.weekly)}
            </span>
          </div>
          <div className="flex items-baseline justify-between py-4">
            <span className="text-sm text-[#5d565f]">Estimated monthly profit</span>
            <span className="font-display tabular-nums text-3xl font-bold text-[#1f6241]">
              ₹{formatINR(projection.monthly)}
            </span>
          </div>
          <div className="flex items-baseline justify-between py-4 last:pb-0">
            <span className="text-sm text-[#5d565f]">Estimated annual profit</span>
            <span className="font-display tabular-nums text-2xl font-bold text-[#1c191d]">
              ₹{formatINR(projection.yearly)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="min-h-[44px] cursor-pointer rounded-lg bg-[#9f2089] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b]"
        >
          Back to Catalog
        </button>
      </div>
    </section>
  );
}
