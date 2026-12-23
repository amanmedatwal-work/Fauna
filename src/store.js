import initialProducts from './data/products.json';
import initialCategories from './data/categories.json';
import initialCoupons from './data/coupons.json';
import initialPincodes from './data/pincodes.json';
import initialReviews from './data/reviews.json';

const STORAGE_KEY = 'fauna_store_state_v4';
const LEGACY_STORAGE_KEYS = ['fauna_store_state_v3', 'fauna_store_state_v2', 'fauna_store_state_v1'];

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

const initialProductById = new Map(initialProducts.map((p) => [p.id, p]));
const initialProductBySlug = new Map(initialProducts.map((p) => [p.slug, p]));

/**
 * Ensures any product object (from fresh JSON, stale localStorage, or HMR state)
 * carries its full QR Passport fields without overwriting saved admin edits.
 */
export function hydrateProductPassport(product) {
  if (!product) return product;
  const fresh = initialProductById.get(product.id) || initialProductBySlug.get(product.slug);
  if (!fresh) return product;

  const hasLegacyImg = !product.images?.length || String(product.images[0]).startsWith('/images/products/');
  const baseProd = hasLegacyImg
    ? { ...product, name: fresh.name, description: fresh.description, images: fresh.images }
    : product;

  return {
    ...baseProd,
    details: Array.isArray(baseProd.details) && baseProd.details.length ? baseProd.details : fresh.details,
    productId:
      baseProd.productId && !String(baseProd.productId).endsWith('-0000')
        ? baseProd.productId
        : fresh.productId,
    passportCode: baseProd.passportCode || fresh.passportCode,
    animalInspiration: baseProd.animalInspiration ?? fresh.animalInspiration,
    fabric: baseProd.fabric || baseProd.details?.[0] || fresh.fabric,
    fabricWeightGsm: baseProd.fabricWeightGsm || fresh.fabricWeightGsm,
    manufacturedIn: baseProd.manufacturedIn || fresh.manufacturedIn,
    washCare: Array.isArray(baseProd.washCare) && baseProd.washCare.length ? baseProd.washCare : fresh.washCare,
    authenticityToken: baseProd.authenticityToken || fresh.authenticityToken,
    verifiedAt: baseProd.verifiedAt ?? fresh.verifiedAt,
    sizeGuide: Array.isArray(baseProd.sizeGuide) && baseProd.sizeGuide.length ? baseProd.sizeGuide : fresh.sizeGuide,
    qrGeneratedAt: baseProd.qrGeneratedAt ?? fresh.qrGeneratedAt,
    qrVersion: Number(baseProd.qrVersion) >= 1 ? Number(baseProd.qrVersion) : fresh.qrVersion,
    qrSvg: baseProd.qrSvg || null,
    qrCenterMark: typeof baseProd.qrCenterMark === 'boolean' ? baseProd.qrCenterMark : true,
    apiInfo: baseProd.apiInfo || null,
  };
}

function hydrateAllProducts(products) {
  if (!Array.isArray(products) || !products.length) return initialProducts.map((p) => ({ ...p }));
  let changed = false;
  const next = products.map((p) => {
    const needsFill =
      !p.productId ||
      String(p.productId).endsWith('-0000') ||
      !p.passportCode ||
      !p.authenticityToken ||
      !p.fabric ||
      !Array.isArray(p.details) ||
      !p.details.length ||
      !Array.isArray(p.sizeGuide) ||
      !p.sizeGuide.length ||
      !Array.isArray(p.washCare) ||
      !p.washCare.length ||
      !(Number(p.qrVersion) >= 1);
    if (!needsFill) return p;
    const hydrated = hydrateProductPassport(p);
    if (hydrated !== p) changed = true;
    return hydrated;
  });
  return changed ? next : products;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const legacyRaw = !raw
      ? LEGACY_STORAGE_KEYS.map((k) => localStorage.getItem(k)).find(Boolean) || null
      : null;
    if (!raw && !legacyRaw) return createInitialState();

    const parsed = JSON.parse(raw || legacyRaw);
    const base = createInitialState();

    // Sync upgraded CDN images and backfill QR passport fields into any stale cached localStorage items
    const catBySlug = new Map(base.categories.map((c) => [c.slug, c]));

    let products;
    if (raw && Array.isArray(parsed.products)) {
      products = parsed.products.map((p) => hydrateProductPassport(p));
    } else if (legacyRaw) {
      // Migrating from v1: always start with clean verified catalog products from products.json,
      // then append any valid custom admin-created products that don't collide with seeded IDs.
      const seededIds = new Set(base.products.map((p) => p.id));
      const customProducts = Array.isArray(parsed.products)
        ? parsed.products.filter((p) => p && p.id && !seededIds.has(p.id) && p.name && p.price > 0)
        : [];
      products = [...base.products, ...customProducts];
    } else {
      products = base.products;
    }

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
          const fresh = initialProductById.get(item.productId);
          return fresh && String(item.image || '').startsWith('/images/products/')
            ? { ...item, image: fresh.images[0] }
            : item;
        })
      : base.cart;

    const migrated = {
      ...base,
      ...parsed,
      products,
      categories,
      cart,
      codSettings: { ...base.codSettings, ...(parsed.codSettings || {}) },
    };

    if (!raw && legacyRaw) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
      } catch {
        // ignore quota errors
      }
    }
    return migrated;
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
  // Self-heal stale in-memory state (e.g., Vite HMR after products.json schema updates)
  const hydratedProducts = hydrateAllProducts(state.products);
  if (hydratedProducts !== state.products) {
    state = { ...state, products: hydratedProducts };
    persist();
  }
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