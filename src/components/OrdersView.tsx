import { useState } from 'react';
import { ChevronDown, ChevronUp, Package } from 'lucide-react';
import type { OrderRecord } from '../types/store';
import { formatINR, summarizeOrders } from '../utils/storeLogic';

interface OrdersViewProps {
  orders: OrderRecord[];
  onBrowseCatalog: () => void;
  onClearHistory: () => void;
}

export function OrdersView({
  orders,
  onBrowseCatalog,
  onClearHistory,
}: OrdersViewProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    orders[0]?.id ?? null
  );
  const [confirmClear, setConfirmClear] = useState(false);

  const summary = summarizeOrders(orders);

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e6e2e8] pb-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#1c191d] sm:text-3xl">
            Orders & Margin Earnings
          </h1>
          <p className="mt-1.5 text-sm text-[#5d565f]">
            Review placed customer orders, payment modes, and your cumulative
            reseller margin.
          </p>
        </div>

        {orders.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <span className="text-xs text-[#5d565f]">
                  Clear all saved orders?
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="cursor-pointer rounded-lg bg-[#b3261e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8e1c16]"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="cursor-pointer rounded-lg border border-[#d5cfd8] bg-white px-3 py-1.5 text-xs font-semibold text-[#3c363e] hover:bg-[#f8f7f9]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="cursor-pointer rounded-lg border border-[#d5cfd8] bg-white px-3.5 py-2 text-xs font-semibold text-[#5d565f] transition-colors hover:border-[#b3261e]/40 hover:text-[#b3261e]"
              >
                Clear History
              </button>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e6e2e8] bg-white p-5">
          <span className="block text-xs font-medium text-[#5d565f]">
            Orders placed
          </span>
          <span className="font-display tabular-nums mt-1.5 block text-2xl font-bold text-[#1c191d]">
            {summary.orderCount}
          </span>
          <span className="mt-0.5 block text-xs text-[#6b646e]">
            {summary.totalUnits} total unit{summary.totalUnits === 1 ? '' : 's'}
          </span>
        </div>

        <div className="rounded-xl border border-[#e6e2e8] bg-white p-5">
          <span className="block text-xs font-medium text-[#5d565f]">
            Customer revenue
          </span>
          <span className="font-display tabular-nums mt-1.5 block text-2xl font-bold text-[#1c191d]">
            ₹{formatINR(summary.totalRevenue)}
          </span>
          <span className="mt-0.5 block text-xs text-[#6b646e]">
            COD and UPI combined
          </span>
        </div>

        <div className="rounded-xl border border-[#e6e2e8] bg-white p-5">
          <span className="block text-xs font-medium text-[#5d565f]">
            Margin profit earned
          </span>
          <span className="font-display tabular-nums mt-1.5 block text-2xl font-bold text-[#1f6241]">
            ₹{formatINR(summary.totalProfit)}
          </span>
          <span className="mt-0.5 block text-xs text-[#6b646e]">
            Net above wholesale base
          </span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-[#e6e2e8] bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f8eff6] text-[#9f2089]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-4 text-lg font-semibold text-[#1c191d]">
            No orders placed yet
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#5d565f]">
            Once you submit a customer order from the bag drawer, its receipt
            and your margin profit will appear here.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-5 min-h-[42px] cursor-pointer rounded-lg bg-[#9f2089] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#7d176b]"
          >
            Browse Catalog
          </button>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => {
            const isOpen = expandedId === order.id;
            const dateLabel = new Date(order.createdAt).toLocaleDateString(
              'en-IN',
              { day: 'numeric', month: 'short', year: 'numeric' }
            );
            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-xl border border-[#e6e2e8] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : order.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#faf9fb]"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="font-display font-bold text-[#1c191d]">
                        {order.id}
                      </span>
                      <span aria-hidden="true" className="text-[#b8b0bc]">
                        ·
                      </span>
                      <span className="text-[#3c363e]">
                        {order.customerName}
                      </span>
                      <span aria-hidden="true" className="text-[#b8b0bc]">
                        ·
                      </span>
                      <span className="text-xs text-[#5d565f]">
                        {dateLabel}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-[#5d565f]">
                      {order.status} · {order.paymentMethod} · PIN{' '}
                      {order.pinCode}
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <span className="tabular-nums block text-sm font-bold text-[#1c191d]">
                        ₹{formatINR(order.customerTotal)}
                      </span>
                      <span className="tabular-nums block text-xs font-medium text-[#1f6241]">
                        Profit ₹{formatINR(order.totalProfit)}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp
                        className="h-4 w-4 shrink-0 text-[#5d565f]"
                        aria-hidden="true"
                      />
                    ) : (
                      <ChevronDown
                        className="h-4 w-4 shrink-0 text-[#5d565f]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-[#efecf1] bg-[#faf9fb] px-5 py-4 text-sm">
                    <p className="text-xs text-[#5d565f]">
                      Deliver to: {order.customerName}, {order.address}, PIN{' '}
                      {order.pinCode} · Phone {order.phone}
                    </p>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full min-w-[440px] text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#e6e2e8] text-[#5d565f]">
                            <th className="py-2 pr-3 font-medium">Item</th>
                            <th className="py-2 pr-3 font-medium">Qty</th>
                            <th className="py-2 pr-3 font-medium text-right">
                              Base
                            </th>
                            <th className="py-2 pr-3 font-medium text-right">
                              Margin
                            </th>
                            <th className="py-2 font-medium text-right">
                              Total
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#efecf1]">
                          {order.items.map((line) => (
                            <tr key={`${line.productId}-${line.variant}`}>
                              <td className="py-2.5 pr-3 text-[#1c191d]">
                                {line.title}{' '}
                                <span className="text-[#5d565f]">
                                  ({line.variant})
                                </span>
                              </td>
                              <td className="tabular-nums py-2.5 pr-3 text-[#3c363e]">
                                {line.qty}
                              </td>
                              <td className="tabular-nums py-2.5 pr-3 text-right text-[#3c363e]">
                                ₹{formatINR(line.basePrice)}
                              </td>
                              <td className="tabular-nums py-2.5 pr-3 text-right font-medium text-[#1f6241]">
                                +₹{formatINR(line.margin)}
                              </td>
                              <td className="tabular-nums py-2.5 text-right font-semibold text-[#1c191d]">
                                ₹{formatINR(line.lineTotal)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
