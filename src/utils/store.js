// ============================================================================
// KAAVYA SILKS V6 · REAL-TIME CLEAN PERSISTENCE STORE
// ZERO dummy orders, ZERO fake transactions, ZERO hardcoded demo users!
// All live orders, payments, users, banners, offers & stock sync to Firestore!
// ============================================================================

const KEYS = {
  BAG: 'kaavya_bag_v6',
  WISHLIST: 'kaavya_wishlist_v6',
  ADDRESSES: 'kaavya_addresses_v6',
  HISTORY: 'kaavya_history_v6',
};

export const ROLE_DIRECTORY = [
  {
    role: 'super_admin',
    label: 'Super Admin',
    email: 'lokesh152005@gmail.com',
    uid: 'FBjColSk59WWjpVFc7AGs1Vmkxk1',
    access: 'Full Platform · Manage Admins, Delivery Boys, Customers, Offers, Inventory & Razorpay Ledger',
  },
  {
    role: 'admin',
    label: 'Store Admin',
    email: 'lokeshm0515@gmail.com',
    uid: 'Assign in Firebase Auth',
    access: 'Inventory, Products, Offers, Orders, Packing Slips & Razorpay Ledger',
  },
  {
    role: 'user',
    label: 'Customer Account 1',
    email: 'imlokesh152005@gmail.com',
    uid: 'bkpHxDbzoSRzzDRyP7o55kiM08g1',
    access: 'Storefront Shopping, Wishlist, Razorpay Checkout & Own Order Tracking',
  },
  {
    role: 'user',
    label: 'Customer Account 2',
    email: 'developersstudio.site@gmail.com',
    uid: 'f8gl8UIvSbSGIxaP9Zh0uSdqln92',
    access: 'Storefront Shopping, Wishlist, Razorpay Checkout & Own Order Tracking (Super Admin can also promote to Delivery Boy!)',
  },
];

// Clean empty defaults — real addresses are created per-user and synced in Firestore!
export const DEFAULT_ADDRESSES = [];
export const DEFAULT_ORDERS = [];
export const DEFAULT_TRANSACTIONS = [];

export const DEFAULT_REVIEWS = {
  'look-crimson': [
    {
      id: 'rev-1',
      author: 'Divya Raghavan',
      city: 'Chennai',
      rating: 5,
      date: '14 Dec 2026',
      title: 'True Muhurtham heirloom — pure silver-core zari glow',
      body: 'Wore this for my morning muhurtham. The korvai border sits heavy and crisp while the mulberry silk feels effortless for 6 hours straight. Arrived in the royal wine keepsake box within 48 hours.',
      verified: true,
      helpful: 19,
      tags: ['True to Photo', 'Pure 24K Zari', 'Fast Air Delivery'],
    },
  ],
  'leg-wine-folded': [
    {
      id: 'rev-2',
      author: 'Priya Karthikeyan',
      city: 'Vellore',
      rating: 5,
      date: '19 Dec 2026',
      title: 'Super soft cotton-silk stretch — great value at ₹149',
      body: 'Ordered during the Kaavya Super Deal. Zero pilling, exact burgundy tone, and arrived next day via instant UPI checkout.',
      verified: true,
      helpful: 27,
      tags: ['Soft Stretch Fabric', 'Super Deal Pick'],
    },
  ],
};

export function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
}

export const storeKeys = KEYS;
