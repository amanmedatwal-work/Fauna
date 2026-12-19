import initialProducts from './data/products.json';
import initialCategories from './data/categories.json';
import initialCoupons from './data/coupons.json';
import initialPincodes from './data/pincodes.json';
import initialReviews from './data/reviews.json';

const STORAGE_KEY = 'fauna_store_state_v1';

const defaultOrders = [
  {
    id: 'NA-2026-8412',
    createdAt: '2026-12-03T11:30:00Z',
    customerName: 'Aarav Malhotra',
    customerPhone: '9876543210',
    customerEmail: 'aarav@fauna.in',
    address: {
      fullName: 'Aarav Malhotra',
      phone: '9876543210',
      line1: '14 Altamount Road, Cumballa Hill',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
    },
    items: [
      {
        productId: 'prod-22',
        slug: 'nocturne-sequin-tie',
        name: 'Nocturne Cobalt & Sequin Tie',
        price: 1799,
        qty: 1,
        size: 'ONE SIZE',
        color: 'Electric Cobalt / Sequin',
        image: '/images/products/p22-1.webp',
      },
    ],
    paymentMethod: 'COD',
    paymentStatus: 'Pending',
    codConfirmed: true,
    codPartialPaid: 0,
    codRemaining: 1848,
    subtotal: 1799,
    discount: 0,
    shipping: 0,
    codFee: 49,
    tax: 0,
    onlineSavings: 0,
    total: 1848,
    status: 'Out for Delivery',
    deliveryOtp: '4921',
    attempts: 0,
    riskScore: 18,
    cashCollected: false,
    remittedToBrand: false,
    refund: null,
    etaDate: '2026-12-08',
    timeline: [
      { step: 'Placed', time: '03 Dec, 11:30 AM', done: true },
      { step: 'Confirmed', time: '03 Dec, 12:05 PM', done: true },
      { step: 'Packed', time: '04 Dec, 09:15 AM', done: true },
      { step: 'Shipped', time: '05 Dec, 06:40 PM', done: true },
      { step: 'Out for Delivery', time: '07 Dec, 09:00 AM', done: true },
      { step: 'Delivered', time: 'Pending', done: false },
    ],
  },
  {
    id: 'NA-2026-8390',
    createdAt: '2026-11-28T15:10:00Z',
    customerName: 'Aarav Malhotra',
    customerPhone: '9876543210',
    customerEmail: 'aarav@fauna.in',
    address: {
      fullName: 'Aarav Malhotra',
      phone: '9876543210',
      line1: '14 Altamount Road, Cumballa Hill',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
    },
    items: [
      {
        productId: 'prod-1',
        slug: 'architectural-wool-blazer',
        name: 'Architectural Wool Blazer',
        price: 4499,
        qty: 1,
        size: 'M',
        color: 'Obsidian Black',
        image: '/images/products/p1-1.webp',
      },
    ],
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    codConfirmed: true,
    codPartialPaid: 0,
    codRemaining: 0,
    subtotal: 4499,
    discount: 0,
    shipping: 0,
    codFee: 0,
    tax: 0,
    onlineSavings: 40,
    total: 4459,
    status: 'Delivered',
    deliveryOtp: '7710',
    attempts: 1,
    riskScore: 10,
    cashCollected: true,
    remittedToBrand: true,
    refund: null,
    etaDate: '2026-12-01',
    timeline: [
      { step: 'Placed', time: '28 Nov, 03:10 PM', done: true },
      { step: 'Confirmed', time: '28 Nov, 03:12 PM', done: true },
      { step: 'Packed', time: '29 Nov, 10:00 AM', done: true },
      { step: 'Shipped', time: '29 Nov, 07:30 PM', done: true },
      { step: 'Out for Delivery', time: '01 Dec, 09:20 AM', done: true },
      { step: 'Delivered', time: '01 Dec, 02:14 PM', done: true },
    ],
  },
];

const defaultUsers = [
  {
    id: 'usr-1',
    name: 'Aarav Malhotra',
    email: 'aarav@fauna.in',
    phone: '9876543210',
    refusals: 0,
    ordersCount: 2,
    isAdmin: false,
    addresses: [
      {
        id: 'addr-1',
        label: 'Mumbai Residence',
        fullName: 'Aarav Malhotra',
        phone: '9876543210',
        line1: '14 Altamount Road, Cumballa Hill',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        isDefault: true,
      },
    ],
    savedUpi: 'aarav@okaxis',
  },
];

const defaultNotifications = [
  {
    id: 'notif-1',
    type: 'COD',
    title: 'Out for Delivery — Order NA-2026-8412',
    body: 'Keep Rs 1,848 ready (Cash/UPI on Delivery). Share Delivery OTP 4921 with the FAUNA courier.',
    time: 'Today, 09:00 AM',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'ORDER',
    title: 'Delivered — Order NA-2026-8390',
    body: 'Your Architectural Wool Blazer has been delivered. Download your invoice from My Account.',
    time: '01 Dec, 02:14 PM',
    read: true,
  },
];

const defaultBanners = [
  {
    id: 'ban-1',
    title: 'AUTUMN / WINTER 2026',
    subtitle: 'Free Express Shipping above Rs 2,500 • Verified Cash on Delivery',
    active: true,
  },
  {
    id: 'ban-2',
    title: 'LIMITED ARCHIVE DROP',
    subtitle: 'Pay Online via UPI or Card & Save Rs 40 Instantly',
    active: true,
  },
];

const defaultCodSettings = {
  enabled: true,
  minOrder: 299,
  maxOrder: 5000,
  firstTimeLimit: 3500,
  maxRefusalsAllowed: 2,
  feeType: 'flat', // 'flat' | 'percent'
  feeValue: 49,
  freeAbove: 3999,
  onlineSavings: 40,
  partialCodEnabled: false,
  partialType: 'flat', // 'flat' | 'percent'
  partialValue: 99,
  blockedCategories: [],
  blockedProducts: ['prod-6'],
  blocklistedPhones: ['9999900000'],
  autoCancelHours: 24,
  maxDeliveryAttempts: 3,
};

function createInitialState() {
  return {
    products: initialProducts,
    categories: initialCategories,
    coupons: initialCoupons,
    pincodes: initialPincodes,
    reviews: initialReviews,
    banners: defaultBanners,
    codSettings: defaultCodSettings,
    cart: [
      {
        productId: 'prod-22',
        slug: 'nocturne-sequin-tie',
        name: 'Nocturne Cobalt & Sequin Tie',
        price: 1799,
        qty: 1,
        size: 'ONE SIZE',
        color: 'Electric Cobalt / Sequin',
        image: '/images/products/p22-1.webp',
      },
    ],
    savedForLater: [],
    wishlist: ['prod-1', 'prod-22'],
    recentlyViewed: ['prod-22', 'prod-1', 'prod-14'],
    activeCoupon: null,
    lastPincode: '400001',
    selectedPaymentMethod: 'COD',
    user: defaultUsers[0],
    users: defaultUsers,
    adminAuthenticated: false,
    orders: defaultOrders,
    notifications: defaultNotifications,
    newsletterSubscribed: false,
    cookiePreferences: null,
    promoPopupShown: false,
    rateLimitOrderTs: [],
    siteMaintenance: false,
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const base = createInitialState();

    // Sync upgraded CDN product/category images into any stale cached localStorage items
    const productById = new Map(base.products.map((p) => [p.id, p]));
    const catBySlug = new Map(base.categories.map((c) => [c.slug, c]));

    const products = Array.isArray(parsed.products)
      ? parsed.products.map((p) => {
          const fresh = productById.get(p.id);
          if (!fresh) return p;
          const hasLegacyImg = !p.images?.length || String(p.images[0]).startsWith('/images/products/');
          return hasLegacyImg ? { ...p, name: fresh.name, description: fresh.description, images: fresh.images } : p;
        })
      : base.products;

    const categories = Array.isArray(parsed.categories)
      ? parsed.categories.map((c) => {
          const fresh = catBySlug.get(c.slug);
          if (!fresh) return c;
          const hasLegacyImg = !c.image || String(c.image).startsWith('/images/categories/');
          return hasLegacyImg ? { ...c, name: fresh.name, tagline: fresh.tagline, image: fresh.image } : c;
        })
      : base.categories;

    const cart = Array.isArray(parsed.cart)
      ? parsed.cart.map((item) => {
          const fresh = productById.get(item.productId);
          return fresh && String(item.image || '').startsWith('/images/products/')
            ? { ...item, image: fresh.images[0] }
            : item;
        })
      : base.cart;

    return {
      ...base,
      ...parsed,
      products,
      categories,
      cart,
      codSettings: { ...base.codSettings, ...(parsed.codSettings || {}) },
    };
  } catch {
    return createInitialState();
  }
}

let state = loadState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getState() {
  return state;
}

export function setState(updater) {
  const patch = typeof updater === 'function' ? updater(state) : updater;
  state = { ...state, ...patch };
  persist();
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function resetDemoStore() {
  state = createInitialState();
  persist();
  listeners.forEach((fn) => fn(state));
}

export function formatRs(amount) {
  const num = Math.round(Number(amount) || 0);
  return `Rs ${num.toLocaleString('en-IN')}`;
}