import { getState, setState, formatRs, hydrateProductPassport } from './store.js';

const delay = (ms = 140) => new Promise((r) => setTimeout(r, ms));

const DUMMYJSON_CATEGORY_MAP = {
  tailoring: ['womens-dresses', 'mens-shirts'],
  outerwear: ['womens-dresses', 'mens-shirts'],
  knitwear: ['tops'],
  footwear: ['womens-shoes', 'mens-shoes'],
  bags: ['womens-bags'],
  accessories: ['sunglasses', 'mens-watches', 'womens-watches'],
};

let freeApiSynced = false;

export const api = {
  /**
   * Syncs live fashion/dress/clothing image URLs from the free DummyJSON API
   * (https://dummyjson.com/products) into the store, preserving local CDN fallbacks.
   */
  async syncCatalogFromFreeApi() {
    if (freeApiSynced) return getState().products;
    try {
      const apiCats = [...new Set(Object.values(DUMMYJSON_CATEGORY_MAP).flat())];
      const responses = await Promise.all(
        apiCats.map((cat) =>
          fetch(`https://dummyjson.com/products/category/${cat}?limit=10`)
            .then((r) => (r.ok ? r.json() : { products: [] }))
            .catch(() => ({ products: [] }))
        )
      );
      const poolByApiCat = {};
      apiCats.forEach((cat, idx) => {
        poolByApiCat[cat] = (responses[idx]?.products || []).filter((item) => Array.isArray(item.images) && item.images.length > 0);
      });

      const buildApiInfo = (item) => {
        if (!item) return null;
        return {
          apiId: item.id ?? null,
          sku: item.sku || null,
          brand: item.brand || null,
          weight: item.weight != null ? `${item.weight}` : null,
          dimensions: item.dimensions
            ? `${item.dimensions.width} × ${item.dimensions.height} × ${item.dimensions.depth} cm`
            : null,
          warrantyInformation: item.warrantyInformation || null,
          shippingInformation: item.shippingInformation || null,
          returnPolicy: item.returnPolicy || null,
          availabilityStatus: item.availabilityStatus || null,
        };
      };

      const cursors = {};
      const s = getState();
      const updatedProducts = s.products.map((prod) => {
        // Keep the signature hero cobalt & sequin necktie image
        if (prod.id === 'prod-22') return prod;
        const mappedApiCats = DUMMYJSON_CATEGORY_MAP[prod.category];
        if (!mappedApiCats) return prod;
        // Prefer product's current DummyJSON slug if already synced from verified CDN,
        // and rotate/supplement additional gallery shots from live API response when available
        const apiCat = mappedApiCats[0];
        const items = [...(poolByApiCat[apiCat] || []), ...((mappedApiCats[1] && poolByApiCat[mappedApiCats[1]]) || [])];
        if (!items.length) return prod;
        // Match by normalized current image path slug if present so title & image always stay aligned
        const currentUrl = prod.images?.[0] || '';
        const matched = items.find((it) => it.images.some((u) => u === currentUrl));
        if (matched) {
          return { ...prod, images: matched.images.slice(0, 3), apiInfo: buildApiInfo(matched) };
        }
        const idx = cursors[prod.category] || 0;
        cursors[prod.category] = idx + 1;
        const picked = items[idx % items.length];
        return picked ? { ...prod, images: picked.images.slice(0, 3), apiInfo: buildApiInfo(picked) } : prod;
      });

      freeApiSynced = true;
      setState({ products: updatedProducts });
      return updatedProducts;
    } catch {
      return getState().products;
    }
  },

  async listProducts(filters = {}) {
    await delay(80);
    let list = [...getState().products];
    if (filters.category && filters.category !== 'all') {
      list = list.filter((p) => p.category === filters.category);
    }
    if (filters.brand && filters.brand !== 'all') {
      list = list.filter((p) => p.brand === filters.brand);
    }
    if (filters.tag === 'new') list = list.filter((p) => p.isNew);
    if (filters.tag === 'bestsellers') list = list.filter((p) => p.isBestSeller);
    if (filters.tag === 'sale') list = list.filter((p) => p.isOnSale);
    if (filters.codOnly) list = list.filter((p) => p.codEligible);
    if (filters.inStockOnly) list = list.filter((p) => p.stock > 0);
    if (filters.size) list = list.filter((p) => p.sizes.includes(filters.size));
    if (filters.color) {
      const colQ = filters.color.toLowerCase();
      list = list.filter((p) => p.colors?.some((c) => c.toLowerCase().includes(colQ)));
    }
    if (filters.minRating) list = list.filter((p) => p.rating >= Number(filters.minRating));
    if (filters.minPrice != null) list = list.filter((p) => p.price >= Number(filters.minPrice));
    if (filters.maxPrice != null) list = list.filter((p) => p.price <= Number(filters.maxPrice));
    if (filters.q) {
      const q = filters.q.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (filters.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (filters.sort === 'rating') list.sort((a, b) => b.rating - a.rating);
    else if (filters.sort === 'newest') list.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    return list;
  },

  async getProductBySlug(slug) {
    await delay(60);
    const raw = String(slug || '').trim();
    const found = getState().products.find((p) => p.slug === raw) || null;
    return found ? hydrateProductPassport(found) : null;
  },

  getProductByPassportCode(passportCode) {
    const clean = String(passportCode || '').trim();
    if (!clean) return null;
    // Strictly match opaque random passportCode — NEVER match internal productId
    const found =
      getState().products.find((p) => p.passportCode && p.passportCode === clean) ||
      null;
    return found ? hydrateProductPassport(found) : null;
  },

  async checkPincode(pincode) {
    await delay(120);
    const clean = String(pincode || '').trim();
    if (!/^\d{6}$/.test(clean)) {
      return { valid: false, serviceable: false, codAvailable: false, message: 'Enter a valid 6-digit pincode.' };
    }
    const found = getState().pincodes.find((p) => p.pincode === clean);
    setState({ lastPincode: clean });
    if (found) {
      return {
        valid: true,
        ...found,
        message: !found.serviceable
          ? `Delivery not available at ${clean} (${found.reason || 'Unserviceable'})`
          : found.codAvailable
          ? `COD available at ${clean} (${found.city}) — Est. ${found.etaDays} days`
          : `Prepaid only at ${clean} (${found.city}) — ${found.reason || 'COD not available'}`,
      };
    }
    // Generic serviceable fallback for valid 6-digit Indian pincodes
    const isCod = !clean.startsWith('79');
    return {
      valid: true,
      pincode: clean,
      city: 'Express Zone',
      state: 'India',
      serviceable: true,
      codAvailable: isCod,
      etaDays: 4,
      riskLevel: isCod ? 'LOW' : 'HIGH',
      message: isCod
        ? `COD available at your pincode ${clean} — Est. 4 days`
        : `COD not available at pincode ${clean} — Online payment available`,
    };
  },

  async validateCoupon(code, subtotal) {
    await delay(100);
    const clean = String(code || '').trim().toUpperCase();
    const coupon = getState().coupons.find((c) => c.code === clean && c.active);
    if (!coupon) return { ok: false, message: 'Invalid or inactive coupon code.' };
    if (subtotal < coupon.minOrder) {
      return { ok: false, message: `Minimum order of ${formatRs(coupon.minOrder)} required for ${coupon.code}.` };
    }
    const discount =
      coupon.type === 'percent'
        ? Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || 99999)
        : coupon.value;
    return { ok: true, coupon, discount, message: `Applied ${coupon.code}: Saved ${formatRs(discount)}` };
  },

  evaluateCodEligibility({ cart, pincodeInfo, user, address }) {
    const s = getState();
    const rules = s.codSettings;
    if (!rules.enabled) {
      return { eligible: false, reason: 'Cash on Delivery is currently disabled by admin.', riskScore: 50 };
    }

    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const phone = (address?.phone || user?.phone || '').trim();
    let riskScore = 12;

    if (rules.blocklistedPhones.includes(phone)) {
      return { eligible: false, reason: 'COD is restricted on this phone number due to prior order refusals.', riskScore: 95 };
    }
    if (user && user.refusals >= rules.maxRefusalsAllowed) {
      return { eligible: false, reason: `COD disabled after ${user.refusals} refused deliveries.`, riskScore: 92 };
    }
    if (pincodeInfo && !pincodeInfo.serviceable) {
      return { eligible: false, reason: pincodeInfo.message, riskScore: 80 };
    }
    if (pincodeInfo && !pincodeInfo.codAvailable) {
      return { eligible: false, reason: pincodeInfo.reason || 'COD not available at this pincode.', riskScore: 76 };
    }
    for (const item of cart) {
      const prod = s.products.find((p) => p.id === item.productId);
      if (!prod) continue;
      if (!prod.codEligible || rules.blockedProducts.includes(prod.id)) {
        return { eligible: false, reason: `"${prod.name}" is Prepaid Only (excluded from COD).`, riskScore: 45 };
      }
      if (rules.blockedCategories.includes(prod.category)) {
        return { eligible: false, reason: `Category "${prod.category}" is currently restricted to Prepaid.`, riskScore: 45 };
      }
    }
    if (subtotal < rules.minOrder) {
      return { eligible: false, reason: `COD requires a minimum cart value of ${formatRs(rules.minOrder)}.`, riskScore: 25 };
    }
    const isFirstTime = !user || (user.ordersCount || 0) === 0;
    const effectiveMax = isFirstTime ? Math.min(rules.maxOrder, rules.firstTimeLimit) : rules.maxOrder;
    if (subtotal > effectiveMax) {
      return {
        eligible: false,
        reason: isFirstTime
          ? `First-time COD limit is ${formatRs(effectiveMax)}. Choose online payment to proceed.`
          : `COD maximum limit is ${formatRs(effectiveMax)}.`,
        riskScore: 40,
      };
    }

    if (pincodeInfo?.riskLevel === 'MEDIUM') riskScore += 24;
    if (isFirstTime) riskScore += 14;
    if (subtotal > 3500) riskScore += 12;

    return { eligible: true, reason: 'Cash on Delivery eligible', riskScore: Math.min(99, riskScore) };
  },

  calculateTotals({ cart, coupon, paymentMethod, pincodeInfo }) {
    const s = getState();
    const rules = s.codSettings;
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

    let discount = 0;
    if (coupon && subtotal >= coupon.minOrder) {
      discount =
        coupon.type === 'percent'
          ? Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || 99999)
          : coupon.value;
    }

    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = afterDiscount >= 2500 || afterDiscount === 0 ? 0 : 149;

    let codFee = 0;
    let onlineSavings = 0;
    let partialAdvance = 0;

    if (paymentMethod === 'COD') {
      if (afterDiscount < rules.freeAbove) {
        codFee = rules.feeType === 'percent' ? Math.round((afterDiscount * rules.feeValue) / 100) : rules.feeValue;
      }
      if (rules.partialCodEnabled) {
        partialAdvance =
          rules.partialType === 'percent'
            ? Math.max(49, Math.round((afterDiscount * rules.partialValue) / 100))
            : rules.partialValue;
      }
    } else {
      onlineSavings = afterDiscount > 0 ? rules.onlineSavings : 0;
    }

    const taxable = Math.max(0, afterDiscount - onlineSavings);
    const tax = Math.round(taxable * 0.05); // 5% included atelier GST breakdown or added cleanly
    const total = Math.max(0, taxable + shipping + codFee);

    return {
      subtotal,
      discount,
      shipping,
      codFee,
      onlineSavings,
      tax,
      partialAdvance,
      codPayableOnDelivery: paymentMethod === 'COD' ? Math.max(0, total - partialAdvance) : 0,
      total,
    };
  },

  async sendOtp(phone) {
    await delay(140);
    if (!/^\d{10}$/.test(String(phone || '').trim())) {
      return { ok: false, message: 'Enter a valid 10-digit mobile number.' };
    }
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    return { ok: true, otp, message: `Demo OTP ${otp} sent to +91 ${phone}` };
  },

  async placeOrder({ address, paymentMethod, coupon, pincodeInfo, simulatePrepaidFail = false }) {
    await delay(220);
    const s = getState();
    const now = Date.now();
    // Rate limit & duplicate check (max 3 orders within 60 seconds)
    const recent = (s.rateLimitOrderTs || []).filter((t) => now - t < 60000);
    if (recent.length >= 3) {
      return { ok: false, message: 'Rate limit: Please wait a moment before placing another order.' };
    }

    if (paymentMethod !== 'COD' && simulatePrepaidFail) {
      return { ok: false, message: 'Payment gateway declined (Demo Failure). Please retry or switch to COD.' };
    }

    const totals = this.calculateTotals({ cart: s.cart, coupon, paymentMethod, pincodeInfo });
    const codEval = this.evaluateCodEligibility({ cart: s.cart, pincodeInfo, user: s.user, address });
    if (paymentMethod === 'COD' && !codEval.eligible) {
      return { ok: false, message: codEval.reason };
    }

    const id = `NA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const deliveryOtp = String(Math.floor(1000 + Math.random() * 9000));
    const etaDays = pincodeInfo?.etaDays || 3;
    const etaDate = new Date(now + etaDays * 86400000).toISOString().slice(0, 10);

    const timeLabel = new Date(now).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newOrder = {
      id,
      createdAt: new Date(now).toISOString(),
      customerName: address.fullName,
      customerPhone: address.phone,
      customerEmail: s.user?.email || 'guest@fauna.in',
      address: { ...address },
      items: s.cart.map((i) => ({ ...i })),
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? (totals.partialAdvance > 0 ? 'Partial Paid' : 'Pending') : 'Paid',
      codConfirmed: paymentMethod === 'COD' ? true : true,
      codPartialPaid: totals.partialAdvance,
      codRemaining: totals.codPayableOnDelivery,
      ...totals,
      status: 'Confirmed',
      deliveryOtp,
      attempts: 0,
      riskScore: codEval.riskScore,
      cashCollected: paymentMethod !== 'COD',
      remittedToBrand: paymentMethod !== 'COD',
      refund: null,
      etaDate,
      timeline: [
        { step: 'Placed', time: timeLabel, done: true },
        { step: 'Confirmed', time: timeLabel, done: true },
        { step: 'Packed', time: 'Pending', done: false },
        { step: 'Shipped', time: 'Pending', done: false },
        { step: 'Out for Delivery', time: 'Pending', done: false },
        { step: 'Delivered', time: 'Pending', done: false },
      ],
    };

    const notif = {
      id: `notif-${now}`,
      type: paymentMethod === 'COD' ? 'COD' : 'ORDER',
      title: `Order Confirmed — ${id}`,
      body:
        paymentMethod === 'COD'
          ? `Simulated SMS/WhatsApp: Your COD order ${id} is confirmed. Keep ${formatRs(totals.codPayableOnDelivery)} ready on ${etaDate}. Auto-cancels in 24h if unverified.`
          : `Prepaid order ${id} confirmed (${formatRs(totals.total)}). Saved ${formatRs(totals.onlineSavings)} via online payment!`,
      time: timeLabel,
      read: false,
    };

    // Decrement product stock
    const updatedProducts = s.products.map((p) => {
      const inCart = s.cart.find((c) => c.productId === p.id);
      return inCart ? { ...p, stock: Math.max(0, p.stock - inCart.qty) } : p;
    });

    const updatedUser = s.user ? { ...s.user, ordersCount: (s.user.ordersCount || 0) + 1 } : null;

    setState({
      orders: [newOrder, ...s.orders],
      notifications: [notif, ...s.notifications],
      cart: [],
      activeCoupon: null,
      products: updatedProducts,
      user: updatedUser,
      rateLimitOrderTs: [...recent, now],
    });

    return { ok: true, order: newOrder };
  },

  async addReview(review) {
    await delay(100);
    const newRev = {
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      verified: true,
      ...review,
    };
    const s = getState();
    const reviews = [newRev, ...s.reviews];
    const prodRevs = reviews.filter((r) => r.productSlug === review.productSlug);
    const avg = prodRevs.reduce((a, b) => a + b.rating, 0) / Math.max(1, prodRevs.length);
    const products = s.products.map((p) =>
      p.slug === review.productSlug ? { ...p, rating: Number(avg.toFixed(1)), reviewCount: p.reviewCount + 1 } : p
    );
    setState({ reviews, products });
    return newRev;
  },

  pushNotification(title, body, type = 'INFO') {
    const s = getState();
    const notif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type,
      title,
      body,
      time: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      read: false,
    };
    setState({ notifications: [notif, ...s.notifications] });
  },

  convertCodOrderToPrepaid(orderId) {
    const s = getState();
    const rules = s.codSettings;
    const orders = s.orders.map((o) => {
      if (o.id !== orderId || o.paymentMethod !== 'COD' || o.paymentStatus === 'Paid') return o;
      const newTotal = Math.max(0, o.total - o.codFee - rules.onlineSavings);
      return {
        ...o,
        paymentMethod: 'UPI (Switched)',
        paymentStatus: 'Paid',
        codFee: 0,
        onlineSavings: (o.onlineSavings || 0) + rules.onlineSavings,
        codRemaining: 0,
        total: newTotal,
        cashCollected: true,
        remittedToBrand: true,
      };
    });
    setState({ orders });
    this.pushNotification(
      `Paid Online — ${orderId}`,
      `Order ${orderId} switched to Prepaid UPI. COD fee removed and saved extra ${formatRs(rules.onlineSavings)}.`,
      'ORDER'
    );
  },

  updateOrderStatus(orderId, nextStatus, meta = {}) {
    const s = getState();
    const orderFlow = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];
    const nowLabel = new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

    const orders = s.orders.map((o) => {
      if (o.id !== orderId) return o;
      const idx = orderFlow.indexOf(nextStatus);
      let timeline = [...o.timeline];
      if (idx !== -1) {
        timeline = timeline.map((t, i) => ({
          ...t,
          done: i <= idx,
          time: i <= idx && t.time === 'Pending' ? nowLabel : t.time,
        }));
      }

      const updated = { ...o, status: nextStatus, timeline, ...meta };
      if (nextStatus === 'Delivered') {
        updated.paymentStatus = 'Paid';
        updated.cashCollected = true;
        updated.codRemaining = 0;
      }
      if (nextStatus === 'Cancelled' && o.paymentStatus === 'Paid') {
        updated.paymentStatus = 'Refunded';
        updated.refund = {
          mode: 'UPI / Source Account',
          amount: o.total,
          status: 'Refund Processed',
          steps: ['Requested', 'QC Verified', 'Remitted to UPI/Bank'],
        };
      }
      return updated;
    });

    setState({ orders });
    this.pushNotification(`Order ${orderId} — ${nextStatus}`, meta.note || `Status updated to ${nextStatus}.`, 'ORDER');
  },
};
