import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppPitch,
  calculateCartTotals,
  calculateEarningsProjection,
  calculateUnitPrice,
  filterAndSortProducts,
  generateOrderId,
  sanitizeMargin,
  summarizeOrders,
  validateCheckoutForm,
} from './storeLogic';
import type { OrderRecord, Product } from '../types/store';

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1,
    title: 'Cotton Printed Kurti',
    category: 'Fashion',
    basePrice: 349,
    suggestedMargin: 150,
    image: '/a.jpg',
    imageAlt: 'Kurti',
    availability: 'In Stock',
    dispatchNote: 'Ships in 48 hrs',
    variantLabel: 'Size',
    variants: ['S', 'M', 'L'],
    description: 'Pure cotton floral kurti',
    specs: ['Cotton'],
  },
  {
    id: 2,
    title: 'Running Sneakers',
    category: 'Footwear',
    basePrice: 549,
    suggestedMargin: 200,
    image: '/b.jpg',
    imageAlt: 'Sneakers',
    availability: 'In Stock',
    dispatchNote: 'Ships in 48 hrs',
    variantLabel: 'UK Size',
    variants: ['UK 8', 'UK 9'],
    description: 'Lightweight mesh running shoes',
    specs: ['Mesh'],
  },
];

test('sanitizeMargin clamps negative, non-numeric, and huge inputs', () => {
  assert.equal(sanitizeMargin(-40), 0);
  assert.equal(sanitizeMargin('abc'), 0);
  assert.equal(sanitizeMargin('125.6'), 126);
  assert.equal(sanitizeMargin(999999), 50000);
});

test('calculateUnitPrice adds sanitized margin to base price', () => {
  assert.equal(calculateUnitPrice(349, 150), 499);
  assert.equal(calculateUnitPrice(349, -20), 349);
});

test('calculateCartTotals computes base subtotal, profit, and customer total accurately', () => {
  const totals = calculateCartTotals(
    [
      { productId: 1, variant: 'M', qty: 2 },
      { productId: 2, variant: 'UK 8', qty: 1 },
    ],
    SAMPLE_PRODUCTS,
    { 1: 150, 2: 50 }
  );

  assert.equal(totals.itemCount, 3);
  assert.equal(totals.baseSubtotal, 349 * 2 + 549);
  assert.equal(totals.totalProfit, 150 * 2 + 50);
  assert.equal(totals.customerTotal, 499 * 2 + 599);
  assert.equal(totals.lineItems.length, 2);
});

test('filterAndSortProducts handles category, query, and margin sort', () => {
  const byCategory = filterAndSortProducts(SAMPLE_PRODUCTS, {
    category: 'Footwear',
    query: '',
    sortBy: 'featured',
    margins: {},
  });
  assert.equal(byCategory.length, 1);
  assert.equal(byCategory[0].id, 2);

  const byQuery = filterAndSortProducts(SAMPLE_PRODUCTS, {
    category: 'All',
    query: 'floral',
    sortBy: 'featured',
    margins: {},
  });
  assert.equal(byQuery.length, 1);
  assert.equal(byQuery[0].id, 1);

  const byMargin = filterAndSortProducts(SAMPLE_PRODUCTS, {
    category: 'All',
    query: '',
    sortBy: 'margin-desc',
    margins: { 1: 80, 2: 240 },
  });
  assert.equal(byMargin[0].id, 2);
});

test('buildWhatsAppPitch shows selling price and never leaks wholesale base price', () => {
  const pitch = buildWhatsAppPitch(SAMPLE_PRODUCTS[0], 150, 'M');
  assert.match(pitch, /Cotton Printed Kurti \(Size: M\)/);
  assert.match(pitch, /₹499/);
  assert.doesNotMatch(pitch, /349/);
});

test('validateCheckoutForm rejects invalid fields and accepts valid Indian checkout data', () => {
  const bad = validateCheckoutForm({
    customerName: 'A',
    phone: '12345',
    address: 'Short',
    pinCode: '56',
    paymentMethod: 'UPI',
    upiId: 'not-a-upi',
  });
  assert.equal(bad.isValid, false);
  assert.ok(bad.errors.customerName);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.address);
  assert.ok(bad.errors.pinCode);
  assert.ok(bad.errors.upiId);

  const good = validateCheckoutForm({
    customerName: 'Ananya Verma',
    phone: '9876543210',
    address: '42 MG Road, Indiranagar, Bengaluru',
    pinCode: '560038',
    paymentMethod: 'COD',
  });
  assert.equal(good.isValid, true);
  assert.deepEqual(good.errors, {});
});

test('generateOrderId, summarizeOrders, and calculateEarningsProjection compute correctly', () => {
  assert.equal(generateOrderId(0), 'ME-1001');
  assert.equal(generateOrderId(4), 'ME-1005');

  const sampleOrders: OrderRecord[] = [
    {
      id: 'ME-1001',
      createdAt: '2026-12-22T07:00:00Z',
      customerName: 'Ravi',
      phone: '9876543210',
      address: '12 Park Street, Kolkata',
      pinCode: '700016',
      paymentMethod: 'COD',
      status: 'Confirmed',
      items: [
        {
          productId: 1,
          title: 'Cotton Printed Kurti',
          variant: 'M',
          qty: 2,
          basePrice: 349,
          margin: 150,
          unitSellPrice: 499,
          lineTotal: 998,
          lineProfit: 300,
        },
      ],
      baseSubtotal: 698,
      totalProfit: 300,
      customerTotal: 998,
    },
  ];
  const summary = summarizeOrders(sampleOrders);
  assert.deepEqual(summary, {
    orderCount: 1,
    totalRevenue: 998,
    totalProfit: 300,
    totalUnits: 2,
  });

  const proj = calculateEarningsProjection(150, 10);
  assert.deepEqual(proj, { weekly: 1500, monthly: 6000, yearly: 78000 });
});
