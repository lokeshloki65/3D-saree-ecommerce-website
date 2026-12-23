import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import AtelierPreloader from './components/AtelierPreloader';
import Navbar from './components/Navbar';
import CurtainHero from './components/CurtainHero';
import LiveDealsTicker from './components/LiveDealsTicker';
import SignatureWeaves from './components/SignatureWeaves';
import ChuridarShowcaseSection from './components/ChuridarShowcaseSection';
import TryTheLook from './components/TryTheLook';
import PickASilkFan from './components/PickASilkFan';
import BoutiqueRail from './components/BoutiqueRail';
import DrapedInLightWall from './components/DrapedInLightWall';
import FeelTheDrape from './components/FeelTheDrape';
import ZariLightStudio from './components/ZariLightStudio';
import ThreeSilksWeaver from './components/ThreeSilksWeaver';
import CartDrawer from './components/CartDrawer';
import FlyToBagLayer from './components/FlyToBagLayer';
import AuthFullPage from './components/AuthFullPage';
import ProductDetailPage from './components/ProductDetailPage';
import ExploreStorePage from './components/ExploreStorePage';
import OrdersFullPage from './components/OrdersFullPage';
import ProfileFullPage from './components/ProfileFullPage';
import AdminPortalPage from './components/AdminPortalPage';
import CheckoutFlowModal from './components/CheckoutFlowModal';
import MobileLiquidDock from './components/MobileLiquidDock';
import {
  ALL_PRODUCTS,
  DEFAULT_BANNERS,
  getInitialStockMap,
  resolveProduct,
} from './data/collections';
import {
  DEFAULT_ADDRESSES,
  DEFAULT_ORDERS,
  DEFAULT_REVIEWS,
  DEFAULT_TRANSACTIONS,
  loadJSON,
  saveJSON,
  storeKeys,
} from './utils/store';
import {
  firebaseSignOutUser,
  firestoreDeleteDoc,
  firestoreSetDoc,
  firestoreUpdateDoc,
  saveUserProfileFields,
  subscribeAuthUser,
  subscribeOrders,
  subscribeStaffIssues,
  subscribeStorefrontConfig,
  subscribeTransactions,
  subscribeUsersList,
} from './config/firebase';

const SEARCH_KEY = 'kaavya_search_terms_v7';
const ERRORS_KEY = 'kaavya_sys_errors_v7';
const EDITS_KEY = 'kaavya_prod_edits_v7';
const LOCAL_ORDERS_KEY = 'kaavya_local_orders_v8';
const LOCAL_TXNS_KEY = 'kaavya_local_txns_v8';
const STAFF_ISSUES_KEY = 'kaavya_staff_issues_v15';

function parseInitialRoute(catalog) {
  const path = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
  if (path === '/superadmin') return { stack: [{ type: 'home' }, { type: 'admin', portal: 'superadmin' }], openLogin: false };
  if (path === '/admin') return { stack: [{ type: 'home' }, { type: 'admin', portal: 'admin' }], openLogin: false };
  if (path === '/courier') return { stack: [{ type: 'home' }, { type: 'admin', portal: 'courier' }], openLogin: false };
  if (path === '/delivery') return { stack: [{ type: 'home' }, { type: 'admin', portal: 'delivery' }], openLogin: false };
  if (path === '/scanner') return { stack: [{ type: 'home' }, { type: 'admin', portal: 'scanner' }], openLogin: false };
  if (path === '/explore' || path === '/shop') return { stack: [{ type: 'home' }, { type: 'explore' }], openLogin: false };
  if (path === '/orders') return { stack: [{ type: 'home' }, { type: 'orders' }], openLogin: false };
  if (path === '/profile') return { stack: [{ type: 'home' }, { type: 'profile' }], openLogin: false };
  if (path === '/login') return { stack: [{ type: 'home' }], openLogin: true };
  if (path.startsWith('/product/')) {
    const slug = path.replace('/product/', '');
    return { stack: [{ type: 'home' }, { type: 'product', product: resolveProduct(slug, catalog) }], openLogin: false };
  }
  return { stack: [{ type: 'home' }], openLogin: false };
}

export default function App() {
  const [activeSection, setActiveSection] = useState('hero');
  const [lookIndex, setLookIndex] = useState(0);
  const [zariSplit, setZariSplit] = useState(50);
  const [weaverIds, setWeaverIds] = useState(['w-crimson', 'w-gold', 'w-emerald']);

  const [user, setUser] = useState(null);
  const [bag, setBag] = useState(() => loadJSON(storeKeys.BAG, []));
  const [wishlistIds, setWishlistIds] = useState(() => loadJSON(storeKeys.WISHLIST, []));
  const [addresses, setAddresses] = useState(() => loadJSON(storeKeys.ADDRESSES, DEFAULT_ADDRESSES));
  const [selectedAddressId, setSelectedAddressId] = useState(() => loadJSON(storeKeys.ADDRESSES, DEFAULT_ADDRESSES)[0]?.id || '');
  const [orders, setOrders] = useState(() => loadJSON(LOCAL_ORDERS_KEY, DEFAULT_ORDERS));
  const [transactions, setTransactions] = useState(() => loadJSON(LOCAL_TXNS_KEY, DEFAULT_TRANSACTIONS));
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [systemErrors, setSystemErrors] = useState(() => loadJSON(ERRORS_KEY, []));
  const [staffIssues, setStaffIssues] = useState(() => loadJSON(STAFF_ISSUES_KEY, []));
  const [cartCouponCode, setCartCouponCode] = useState('');

  const [customProducts, setCustomProducts] = useState([]);
  const [productEdits, setProductEdits] = useState(() => loadJSON(EDITS_KEY, {}));
  const [banners, setBanners] = useState(DEFAULT_BANNERS);
  const [stockMap, setStockMap] = useState(() => getInitialStockMap(ALL_PRODUCTS));
  const [reviewsByProduct, setReviewsByProduct] = useState(DEFAULT_REVIEWS);
  const [historyIds, setHistoryIds] = useState(() => loadJSON(storeKeys.HISTORY, []));
  const [searchTerms, setSearchTerms] = useState(() => loadJSON(SEARCH_KEY, []));

  // Merge Live Admin Custom Products + Full Field/Price/Spelling Edits (Even ₹0.20!)
  const fullCatalog = useMemo(() => {
    return [...customProducts, ...ALL_PRODUCTS].map((p) => {
      const ov = productEdits[p.id];
      if (!ov) return p;
      const mergedPrice = ov.price !== undefined ? Number(ov.price) : ov.offerPrice !== undefined ? Number(ov.offerPrice) : p.price;
      return {
        ...p,
        ...ov,
        price: mergedPrice,
        priceStr: `₹${mergedPrice.toLocaleString('en-IN')}`,
        superDeal: ov.superDeal !== undefined ? Boolean(ov.superDeal) : p.superDeal,
      };
    });
  }, [customProducts, productEdits]);

  const superDeals = useMemo(
    () => fullCatalog.filter((p) => p.superDeal || p.price <= 250),
    [fullCatalog]
  );

  const initRoute = useMemo(() => parseInitialRoute(ALL_PRODUCTS), []);
  const [viewStack, setViewStack] = useState(initRoute.stack);
  const savedHomeScrollRef = useRef(0);

  const [bagOpen, setBagOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(initRoute.openLogin);
  const [authReason, setAuthReason] = useState('');
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [flights, setFlights] = useState([]);
  const [heartFlights, setHeartFlights] = useState([]);
  const [bursts, setBursts] = useState([]);
  const [bagPulseKey, setBagPulseKey] = useState(0);

  const currentView = viewStack[viewStack.length - 1] || { type: 'home' };
  const totalBagPieces = bag.reduce((sum, it) => sum + (it.qty || 1), 0);

  // ==========================================================================
  // BULLETPROOF SINGLE-SOURCE BODY SCROLL LOCK (Permanently Fixes Returning to 3D Home!)
  // ==========================================================================
  const isOverlayOpen = currentView.type !== 'home' || authOpen || checkoutOpen || bagOpen;
  useEffect(() => {
    document.body.style.overflow = isOverlayOpen ? 'hidden' : '';
    document.documentElement.style.overflow = isOverlayOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isOverlayOpen]);

  // Persist local state smoothly
  useEffect(() => saveJSON(storeKeys.BAG, bag), [bag]);
  useEffect(() => saveJSON(storeKeys.WISHLIST, wishlistIds), [wishlistIds]);
  useEffect(() => saveJSON(storeKeys.ADDRESSES, addresses), [addresses]);
  useEffect(() => saveJSON(storeKeys.HISTORY, historyIds), [historyIds]);
  useEffect(() => saveJSON(SEARCH_KEY, searchTerms), [searchTerms]);
  useEffect(() => saveJSON(ERRORS_KEY, systemErrors), [systemErrors]);
  useEffect(() => saveJSON(EDITS_KEY, productEdits), [productEdits]);
  useEffect(() => saveJSON(LOCAL_ORDERS_KEY, orders), [orders]);
  useEffect(() => saveJSON(LOCAL_TXNS_KEY, transactions), [transactions]);
  useEffect(() => saveJSON(STAFF_ISSUES_KEY, staffIssues), [staffIssues]);

  // Sync user's live bag to their Firestore profile so Super Admin can assist / reset cart cleanly
  useEffect(() => {
    if (!user?.uid) return;
    const sanitized = bag.slice(0, 50).map((it) => ({
      id: String(it.id || ''),
      productId: String(it.productId || it.id || ''),
      name: String(it.name || 'Kaavya Piece').slice(0, 180),
      price: Number(it.price || 0),
      qty: Math.max(1, Math.min(50, Math.round(Number(it.qty || 1)))),
      img: String(it.img || '').slice(0, 1024),
      tag: String(it.tag || '').slice(0, 80),
      blouseSize: String(it.blouseSize || '').slice(0, 40),
      size: String(it.size || '').slice(0, 40),
    }));
    const tid = setTimeout(() => {
      saveUserProfileFields(user.uid, { bag: sanitized });
    }, 600);
    return () => clearTimeout(tid);
  }, [bag, user?.uid]);

  const logSystemError = useCallback((errObj) => {
    const entry = {
      id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      resolved: false,
      ...errObj,
    };
    setSystemErrors((prev) => [entry, ...prev].slice(0, 60));
  }, []);

  // Global Unhandled Runtime Error Capture -> Automatically Appears in Super Admin Errors Tab!
  useEffect(() => {
    const onWinErr = (e) => {
      if (!e?.message || e.message.includes('ResizeObserver')) return;
      logSystemError({
        type: 'RUNTIME_ERROR',
        severity: 'high',
        message: `${e.message} (${e.filename?.split('/').pop() || 'app'}:${e.lineno || 0})`,
      });
    };
    window.addEventListener('error', onWinErr);
    return () => window.removeEventListener('error', onWinErr);
  }, [logSystemError]);

  // 1. Live Firebase Auth + Per-User Profile / Addresses / Wishlist sync
  useEffect(() => {
    return subscribeAuthUser((profile, rawDoc) => {
      setUser(profile);
      if (profile && rawDoc) {
        if (Array.isArray(rawDoc.addresses)) setAddresses(rawDoc.addresses);
        if (Array.isArray(rawDoc.wishlistIds)) setWishlistIds(rawDoc.wishlistIds);
      } else if (!profile) {
        setOrders([]);
        setTransactions([]);
        setRegisteredUsers([]);
        setAddresses([]);
      }
    });
  }, []);

  // 2. Live Orders, Transactions, Users & Storefront Streams (Merged resiliently with local orders so orders NEVER vanish!)
  useEffect(() => {
    return subscribeOrders({ uid: user?.uid, role: user?.role || 'user' }, (liveList) => {
      if (!user) return;
      setOrders((prev) => {
        const map = new Map();
        prev.forEach((o) => map.set(o.id, o));
        liveList.forEach((o) => map.set(o.id, o));
        return Array.from(map.values()).sort(
          (a, b) => (b.createdAtMs || Date.parse(b.createdAt || '') || 0) - (a.createdAtMs || Date.parse(a.createdAt || '') || 0)
        );
      });
    });
  }, [user?.uid, user?.role]);

  useEffect(() => {
    return subscribeTransactions({ uid: user?.uid, role: user?.role || 'user' }, (liveList) => {
      if (!user) return;
      setTransactions((prev) => {
        const map = new Map();
        prev.forEach((t) => map.set(t.id, t));
        liveList.forEach((t) => map.set(t.id, t));
        return Array.from(map.values()).sort(
          (a, b) => (b.createdAtMs || Date.parse(b.createdAt || '') || 0) - (a.createdAtMs || Date.parse(a.createdAt || '') || 0)
        );
      });
    });
  }, [user?.uid, user?.role]);

  useEffect(() => {
    return subscribeUsersList(user?.role || 'user', setRegisteredUsers);
  }, [user?.role]);

  useEffect(() => {
    return subscribeStaffIssues(user?.role || 'user', (liveList) => {
      if (!user) return;
      setStaffIssues((prev) => {
        const map = new Map();
        prev.forEach((it) => map.set(it.id, it));
        liveList.forEach((it) => map.set(it.id, it));
        return Array.from(map.values()).sort(
          (a, b) => (b.createdAtMs || Date.parse(b.createdAt || '') || 0) - (a.createdAtMs || Date.parse(a.createdAt || '') || 0)
        );
      });
    });
  }, [user?.role, user]);

  useEffect(() => {
    return subscribeStorefrontConfig({
      onProducts: setCustomProducts,
      onBanners: (liveBanners) => {
        // Keep new V9 cinema banners visible if cloud only stored legacy banners
        if (Array.isArray(liveBanners) && liveBanners.length > 0) {
          const hasV9 = liveBanners.some((b) => String(b.bgImg || '').includes('/media/banners/'));
          setBanners(hasV9 ? liveBanners : DEFAULT_BANNERS);
        }
      },
      onOffers: (liveOffers) => setProductEdits((prev) => ({ ...prev, ...liveOffers })),
      onStock: (liveStock) => setStockMap((prev) => ({ ...prev, ...liveStock })),
      onReviews: (liveGrouped) => {
        setReviewsByProduct((prev) => {
          const merged = { ...DEFAULT_REVIEWS, ...prev };
          Object.entries(liveGrouped).forEach(([pid, list]) => {
            const base = DEFAULT_REVIEWS[pid] || [];
            const seen = new Set(list.map((r) => r.id));
            merged[pid] = [...list, ...base.filter((r) => !seen.has(r.id))];
          });
          return merged;
        });
      },
    });
  }, []);

  const personalOrdersCount = useMemo(() => {
    if (!user) return 0;
    return orders.filter(
      (o) =>
        (o.userId && o.userId === user.uid) ||
        (o.userEmail && user.email && o.userEmail.toLowerCase() === user.email.toLowerCase())
    ).length;
  }, [orders, user]);

  const showToast = useCallback(() => {
    // Floating pill toast popups disabled per user preference — in-place reactions & animations remain active.
  }, []);

  const syncUrlForView = useCallback(
    (view) => {
      try {
        let path = '/';
        if (view.type === 'explore') path = '/explore';
        else if (view.type === 'orders') path = '/orders';
        else if (view.type === 'profile') path = '/profile';
        else if (view.type === 'admin') {
          path =
            view.portal === 'superadmin'
              ? '/superadmin'
              : view.portal === 'courier'
              ? '/courier'
              : view.portal === 'delivery'
              ? '/delivery'
              : view.portal === 'scanner'
              ? '/scanner'
              : '/admin';
        } else if (view.type === 'product' && view.product) {
          const res = resolveProduct(view.product, fullCatalog);
          path = `/product/${res.slug}`;
        }
        if (window.location.pathname !== path) {
          window.history.pushState({ viewType: view.type }, '', path);
        }
      } catch {
        // ignore
      }
    },
    [fullCatalog]
  );

  const pushView = useCallback(
    (nextView) => {
      setBagOpen(false);
      setViewStack((prev) => {
        if (prev.length === 1 && prev[0].type === 'home') {
          savedHomeScrollRef.current = window.scrollY;
        }
        const top = prev[prev.length - 1];
        if (top.type === nextView.type && top.type !== 'product' && top.portal === nextView.portal) return prev;
        return [...prev, nextView];
      });
      syncUrlForView(nextView);
    },
    [syncUrlForView]
  );

  const popView = useCallback(() => {
    setViewStack((prev) => {
      if (prev.length <= 1) return [{ type: 'home' }];
      const nextStack = prev.slice(0, -1);
      const target = nextStack[nextStack.length - 1];
      syncUrlForView(target);
      if (target.type === 'home') {
        setTimeout(() => {
          document.body.style.overflow = '';
          document.documentElement.style.overflow = '';
          window.scrollTo({ top: savedHomeScrollRef.current, behavior: 'instant' });
        }, 20);
      }
      return nextStack;
    });
  }, [syncUrlForView]);

  const goHome = useCallback(() => {
    setBagOpen(false);
    setAuthOpen(false);
    setCheckoutOpen(false);
    setViewStack([{ type: 'home' }]);
    syncUrlForView({ type: 'home' });
    setTimeout(() => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 30);
  }, [syncUrlForView]);

  const navigateQuickLink = useCallback(
    (dest) => {
      if (dest === 'superadmin') pushView({ type: 'admin', portal: 'superadmin' });
      else if (dest === 'admin') pushView({ type: 'admin', portal: 'admin' });
      else if (dest === 'courier') pushView({ type: 'admin', portal: 'courier' });
      else if (dest === 'delivery') pushView({ type: 'admin', portal: 'delivery' });
      else if (dest === 'scanner') pushView({ type: 'admin', portal: 'scanner' });
      else if (dest === 'explore') pushView({ type: 'explore' });
      else if (dest === 'orders') pushView({ type: 'orders' });
    },
    [pushView]
  );

  useEffect(() => {
    const onPop = () => popView();
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [popView]);

  const openProductPage = useCallback(
    (rawProduct) => {
      const resolved = resolveProduct(rawProduct, fullCatalog);
      setHistoryIds((prev) => [resolved.id, ...prev.filter((id) => id !== resolved.id)].slice(0, 12));
      pushView({ type: 'product', product: resolved });
    },
    [pushView, fullCatalog]
  );

  const openExploreWithFilter = useCallback(
    (filterObj = null) => {
      pushView({ type: 'explore', filter: filterObj });
    },
    [pushView]
  );

  const handleRecordSearch = useCallback((term) => {
    setSearchTerms((prev) => [term, ...prev.filter((t) => t.toLowerCase() !== term.toLowerCase())].slice(0, 8));
  }, []);

  useEffect(() => {
    const ids = ['hero', 'try-look', 'churidars', 'pick-silk', 'the-rail', 'draped-light', 'zari-studio', 'weaver'];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { threshold: 0.25 }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const findActiveBagTarget = useCallback(() => {
    const candidateIds = ['pdp-bag-target', 'explore-bag-target', 'orders-bag-target', 'profile-bag-target', 'mobile-dock-bag', 'desktop-nav-bag'];
    for (const id of candidateIds) {
      const el = document.getElementById(id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.bottom <= window.innerHeight + 24 && r.top >= -10) {
        return r;
      }
    }
    return null;
  }, []);

  const handleToggleWishlist = useCallback(
    (prodId, sourceEvent) => {
      const willSave = !wishlistIds.includes(prodId);
      setWishlistIds((prev) => {
        const exists = prev.includes(prodId);
        const next = exists ? prev.filter((id) => id !== prodId) : [prodId, ...prev];
        if (user?.uid) saveUserProfileFields(user.uid, { wishlistIds: next });
        return next;
      });
      showToast(willSave ? 'Saved to Liked Items ♥' : 'Removed from Liked Items');

      // Launch Floating Crimson Heart Animation straight into Bag/Wishlist on BOTH Desktop & Mobile!
      if (willSave) {
        const targetRect = findActiveBagTarget();
        const srcRect = sourceEvent?.currentTarget?.getBoundingClientRect?.();
        const startX = srcRect ? srcRect.left + srcRect.width / 2 : window.innerWidth * 0.5;
        const startY = srcRect ? srcRect.top + srcRect.height / 2 : window.innerHeight * 0.48;
        const endX = targetRect ? targetRect.left + targetRect.width / 2 : window.innerWidth - 48;
        const endY = targetRect ? targetRect.top + targetRect.height / 2 : 34;
        const uid = `heart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setHeartFlights((prev) => [...prev, { uid, startX, startY, endX, endY }]);
        setTimeout(() => {
          setBagPulseKey((k) => k + 1);
          setBursts((prev) => [...prev, { uid: `hb-${uid}`, x: endX, y: endY, tone: 'heart' }]);
          setTimeout(() => {
            setHeartFlights((prev) => prev.filter((h) => h.uid !== uid));
            setBursts((prev) => prev.filter((b) => b.uid !== `hb-${uid}`));
          }, 600);
        }, 760);
      }
    },
    [wishlistIds, user?.uid, showToast, findActiveBagTarget]
  );

  const handleAddReview = useCallback(
    (prodId, reviewObj) => {
      setReviewsByProduct((prev) => ({
        ...prev,
        [prodId]: [reviewObj, ...(prev[prodId] || [])],
      }));
      firestoreSetDoc('reviews', reviewObj.id, reviewObj);
      showToast('Thank you — Your review is live');
    },
    [showToast]
  );

  const upsertBagItem = useCallback((item) => {
    setBag((prev) => {
      const idx = prev.findIndex((x) => x.id === item.id);
      if (idx !== -1) {
        return prev.map((x, i) => (i === idx ? { ...x, qty: (x.qty || 1) + (item.qty || 1) } : x));
      }
      return [{ ...item, qty: item.qty || 1 }, ...prev];
    });
  }, []);

  const handleAddToBag = useCallback(
    (item, sourceEvent) => {
      upsertBagItem(item);
      const targetRect = findActiveBagTarget();
      if (targetRect) {
        const srcRect = sourceEvent?.currentTarget?.getBoundingClientRect?.();
        const startX = srcRect ? srcRect.left + srcRect.width / 2 : window.innerWidth * 0.5;
        const startY = srcRect ? srcRect.top + srcRect.height / 2 : window.innerHeight * 0.55;
        const endX = targetRect.left + targetRect.width / 2;
        const endY = targetRect.top + targetRect.height / 2;
        const uid = `fly-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setFlights((prev) => [...prev, { uid, img: item.img, startX, startY, endX, endY }]);
        setTimeout(() => {
          setBagPulseKey((k) => k + 1);
          setBursts((prev) => [...prev, { uid: `b-${uid}`, x: endX, y: endY }]);
          setTimeout(() => {
            setFlights((prev) => prev.filter((f) => f.uid !== uid));
            setBursts((prev) => prev.filter((b) => b.uid !== `b-${uid}`));
          }, 620);
        }, 850);
      } else {
        setBagPulseKey((k) => k + 1);
      }
      showToast(`Added to Bag — ${item.name}`);
    },
    [upsertBagItem, showToast, findActiveBagTarget]
  );

  // Frictionless Amazon/Flipkart Flow: Browse freely; Buy Now / Checkout asks Sign In if guest!
  const handleBuyNow = useCallback(
    (item) => {
      upsertBagItem(item);
      if (!user) {
        setAuthReason('Sign in or create your account to complete insured checkout.');
        setPendingCheckout(true);
        setAuthOpen(true);
      } else {
        setCheckoutOpen(true);
      }
    },
    [upsertBagItem, user]
  );

  const handleStartCheckoutFromBag = useCallback(() => {
    setBagOpen(false);
    if (!user) {
      setAuthReason('Sign in to continue directly to express checkout.');
      setPendingCheckout(true);
      setAuthOpen(true);
    } else {
      setCheckoutOpen(true);
    }
  }, [user]);

  const handleUpdateQty = useCallback((idx, delta) => {
    setBag((prev) =>
      prev
        .map((it, i) => (i === idx ? { ...it, qty: (it.qty || 1) + delta } : it))
        .filter((it) => it.qty > 0)
    );
  }, []);

  const handleToggleSilk = useCallback((id) => {
    setWeaverIds((prev) => {
      if (prev.includes(id)) return prev;
      return [prev[1], prev[2], id];
    });
  }, []);

  const handleAddAddress = useCallback(
    (addr) => {
      setAddresses((prev) => {
        const next = [addr, ...prev];
        if (user?.uid) saveUserProfileFields(user.uid, { addresses: next });
        return next;
      });
      setSelectedAddressId(addr.id);
      showToast('Address saved to your profile in real time');
    },
    [user?.uid, showToast]
  );

  const handleEditAddress = useCallback(
    (addrId, patch) => {
      setAddresses((prev) => {
        const next = prev.map((a) => (a.id === addrId ? { ...a, ...patch } : a));
        if (user?.uid) saveUserProfileFields(user.uid, { addresses: next });
        return next;
      });
      showToast('Delivery address updated live');
    },
    [user?.uid, showToast]
  );

  const handleDeleteAddress = useCallback(
    (id) => {
      setAddresses((prev) => {
        const next = prev.filter((a) => a.id !== id);
        if (user?.uid) saveUserProfileFields(user.uid, { addresses: next });
        return next;
      });
    },
    [user?.uid]
  );

  const handleOrderComplete = useCallback(
    (newOrder) => {
      setOrders((prev) => [newOrder, ...prev.filter((o) => o.id !== newOrder.id)]);
      setStockMap((prev) => {
        const next = { ...prev };
        newOrder.items.forEach((it) => {
          const key = it.productId || it.id;
          if (typeof next[key] === 'number') {
            next[key] = Math.max(0, next[key] - (it.qty || 1));
          }
        });
        firestoreSetDoc('storeConfig', 'stock', { map: next });
        return next;
      });
      firestoreSetDoc('orders', newOrder.id, newOrder);
      setBag([]);
      showToast(
        /cash|cod/i.test(newOrder.paymentMethod || '')
          ? `Order ${newOrder.id} Confirmed (Cash on Delivery)`
          : `Order ${newOrder.id} Confirmed (Paid Online)`
      );
    },
    [showToast]
  );

  const handleRecordTransaction = useCallback((txn) => {
    setTransactions((prev) => [txn, ...prev.filter((t) => t.id !== txn.id)]);
    firestoreSetDoc('transactions', txn.id, txn);
  }, []);

  const handleCancelOrder = useCallback(
    (orderId, reason) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled', cancelReason: reason } : o))
      );
      firestoreUpdateDoc('orders', orderId, { status: 'cancelled', cancelReason: reason });
      showToast(`Order ${orderId} cancelled — Refund initiated`);
    },
    [showToast]
  );

  const handleRequestReturn = useCallback(
    (orderId, reason) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, returnStatus: 'Requested', returnReason: reason } : o))
      );
      firestoreUpdateDoc('orders', orderId, { returnStatus: 'Requested', returnReason: reason });
      showToast('Return request submitted — Admin will schedule pickup');
    },
    [showToast]
  );

  const handleAccountEntry = useCallback(() => {
    if (user) {
      pushView({ type: 'profile' });
    } else {
      setAuthReason('');
      setPendingCheckout(false);
      setAuthOpen(true);
    }
  }, [user, pushView]);

  const mobileActiveTab =
    authOpen || currentView.type === 'profile'
      ? 'account'
      : currentView.type === 'orders'
      ? 'orders'
      : bagOpen || checkoutOpen
      ? 'bag'
      : currentView.type === 'explore' || currentView.type === 'product'
      ? 'explore'
      : 'home';

  const showMobileDock = !authOpen && !checkoutOpen && currentView.type !== 'admin';

  return (
    <div className="atelier-app">
      <AtelierPreloader />

      <Navbar
        activeSection={activeSection}
        bagCount={totalBagPieces}
        bagPulseKey={bagPulseKey}
        orderCount={personalOrdersCount}
        user={user}
        isHomeView={currentView.type === 'home' && !authOpen && !checkoutOpen && !bagOpen}
        onGoHome={goHome}
        onOpenExplore={() => openExploreWithFilter(null)}
        onOpenBag={() => setBagOpen(true)}
        onOpenOrders={() => pushView({ type: 'orders' })}
        onOpenAccount={handleAccountEntry}
      />

      <main>
        <CurtainHero
          onExplore={() => {
            const el = document.getElementById('weaves');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* LIVE NEWS-CHANNEL EXPRESS TICKER + AUTO-SLIDING HOME OFFERS RIBBON */}
        <LiveDealsTicker
          deals={superDeals}
          banners={banners}
          showCardsStrip
          onSelectProduct={openProductPage}
          onOpenExplore={() => openExploreWithFilter(null)}
        />

        <SignatureWeaves
          onSelectProduct={openProductPage}
          onOpenExplore={() => openExploreWithFilter(null)}
        />

        <TryTheLook
          activeIndex={lookIndex}
          onChangeIndex={setLookIndex}
          onAddToBag={handleAddToBag}
          onBuyNow={handleBuyNow}
          onSelectProduct={openProductPage}
        />

        {/* DEDICATED SILK CHURIDARS & KURTIS EDITORIAL SHOWCASE */}
        <ChuridarShowcaseSection
          onSelectProduct={openProductPage}
          onAddToBag={handleAddToBag}
          onBuyNow={handleBuyNow}
          onOpenExplore={openExploreWithFilter}
        />

        <PickASilkFan onSelectProduct={openProductPage} />

        <BoutiqueRail
          onAddToBag={handleAddToBag}
          onBuyNow={handleBuyNow}
          onSelectProduct={openProductPage}
        />

        <DrapedInLightWall onSelectProduct={openProductPage} />

        <FeelTheDrape
          onAddToBag={handleAddToBag}
          onBuyNow={handleBuyNow}
          onSelectProduct={openProductPage}
        />

        <ZariLightStudio
          onSelectProduct={openProductPage}
          onAddToBag={handleAddToBag}
          onBuyNow={handleBuyNow}
          onOpenExplore={openExploreWithFilter}
        />

        <ThreeSilksWeaver
          onSelectProduct={openProductPage}
          onBookVisit={() => showToast('Private Bridal Trial Request Sent — Concierge: +91 73051 57325')}
          onOpenExplore={openExploreWithFilter}
          onOpenOrders={() => pushView({ type: 'orders' })}
          onGoHome={goHome}
        />
      </main>

      <AnimatePresence>
        {currentView.type === 'explore' && (
          <ExploreStorePage
            key={`view-explore-${JSON.stringify(currentView.filter || {})}`}
            catalog={fullCatalog}
            banners={banners}
            superDeals={superDeals}
            initialFilter={currentView.filter}
            stockMap={stockMap}
            wishlistIds={wishlistIds}
            bagCount={totalBagPieces}
            orderCount={personalOrdersCount}
            user={user}
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={setSelectedAddressId}
            onAddAddress={handleAddAddress}
            onEditAddress={handleEditAddress}
            historyIds={historyIds}
            searchTerms={searchTerms}
            orders={orders}
            onRecordSearch={handleRecordSearch}
            onBack={popView}
            onGoHome={goHome}
            onOpenOrders={() => pushView({ type: 'orders' })}
            onOpenAccount={handleAccountEntry}
            onSelectProduct={openProductPage}
            onToggleWishlist={handleToggleWishlist}
            onAddToBag={handleAddToBag}
            onOpenBag={() => setBagOpen(true)}
          />
        )}

        {currentView.type === 'product' && (
          <ProductDetailPage
            key={`view-pdp-${currentView.product?.id}`}
            product={currentView.product}
            catalog={fullCatalog}
            stockMap={stockMap}
            wishlistIds={wishlistIds}
            reviewsByProduct={reviewsByProduct}
            user={user}
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={setSelectedAddressId}
            onAddAddress={handleAddAddress}
            onEditAddress={handleEditAddress}
            bagCount={totalBagPieces}
            orderCount={personalOrdersCount}
            historyIds={historyIds}
            orders={orders}
            onBack={popView}
            onGoHome={goHome}
            onOpenExplore={() => openExploreWithFilter(null)}
            onOpenOrders={() => pushView({ type: 'orders' })}
            onOpenAccount={handleAccountEntry}
            onSelectProduct={(nextProd) => {
              const resolved = resolveProduct(nextProd, fullCatalog);
              setHistoryIds((prev) => [resolved.id, ...prev.filter((id) => id !== resolved.id)].slice(0, 12));
              setViewStack((prev) => [...prev.slice(0, -1), { type: 'product', product: resolved }]);
              syncUrlForView({ type: 'product', product: resolved });
            }}
            onToggleWishlist={handleToggleWishlist}
            onAddReview={handleAddReview}
            onAddToBag={handleAddToBag}
            onBuyNow={handleBuyNow}
            onOpenBag={() => setBagOpen(true)}
          />
        )}

        {currentView.type === 'orders' && (
          <OrdersFullPage
            key="view-orders"
            orders={orders}
            transactions={transactions}
            catalog={fullCatalog}
            user={user}
            bagCount={totalBagPieces}
            historyIds={historyIds}
            searchTerms={searchTerms}
            onBack={popView}
            onGoHome={goHome}
            onOpenExplore={() => openExploreWithFilter(null)}
            onOpenAccount={handleAccountEntry}
            onOpenBag={() => setBagOpen(true)}
            onOpenAuth={() => {
              setAuthReason('Sign in to access your private orders and invoices.');
              setPendingCheckout(false);
              setAuthOpen(true);
            }}
            onCancelOrder={handleCancelOrder}
            onRequestReturn={handleRequestReturn}
            onReportIssue={(err) => {
              logSystemError(err);
              showToast('Support issue logged — Our team will follow up shortly');
            }}
            onSelectProduct={openProductPage}
            onAddToBag={handleAddToBag}
          />
        )}

        {currentView.type === 'profile' && (
          <ProfileFullPage
            key="view-profile"
            user={user}
            addresses={addresses}
            ordersCount={personalOrdersCount}
            bagCount={totalBagPieces}
            onBack={popView}
            onGoHome={goHome}
            onOpenExplore={() => openExploreWithFilter(null)}
            onOpenBag={() => setBagOpen(true)}
            onUpdateUser={(u) => {
              setUser(u);
              if (u?.uid) {
                saveUserProfileFields(u.uid, { name: u.name, phone: u.phone, email: u.email, avatarUrl: u.avatarUrl || '' });
              }
              showToast('Profile saved');
            }}
            onAddAddress={handleAddAddress}
            onDeleteAddress={handleDeleteAddress}
            onOpenOrders={() => pushView({ type: 'orders' })}
            onOpenAuth={() => {
              setAuthReason('');
              setPendingCheckout(false);
              setAuthOpen(true);
            }}
            onNavigatePortal={navigateQuickLink}
            onSignOut={() => {
              firebaseSignOutUser();
              setUser(null);
              goHome();
              showToast('Signed out of Kaavya Silks');
            }}
          />
        )}

        {currentView.type === 'admin' && (
          <AdminPortalPage
            key={`view-admin-${currentView.portal || 'superadmin'}`}
            initialPortal={currentView.portal || 'superadmin'}
            user={user}
            onStaffAuthSuccess={(staffProfile) => {
              setUser(staffProfile);
              showToast(`Signed in — ${staffProfile.email}`);
            }}
            onStaffSignOut={() => {
              firebaseSignOutUser();
              setUser(null);
              goHome();
              showToast('Signed out of Operations OS');
            }}
            catalog={fullCatalog}
            stockMap={stockMap}
            banners={banners}
            orders={orders}
            transactions={transactions}
            systemErrors={systemErrors}
            staffIssues={staffIssues}
            registeredUsers={registeredUsers}
            onGoHome={goHome}
            onNavigatePath={navigateQuickLink}
            onCreateStaffIssue={(issueObj) => {
              setStaffIssues((prev) => [issueObj, ...prev.filter((i) => i.id !== issueObj.id)]);
              firestoreSetDoc('staff_issues', issueObj.id, issueObj);
              showToast('Alert sent live to Super Admin ✓');
            }}
            onUpdateStaffIssue={(issueId, patch) => {
              setStaffIssues((prev) => prev.map((i) => (i.id === issueId ? { ...i, ...patch } : i)));
              firestoreUpdateDoc('staff_issues', issueId, patch);
              showToast('Courier alert updated live');
            }}
            onDeleteOrder={(orderId) => {
              setOrders((prev) => prev.filter((o) => o.id !== orderId));
              firestoreDeleteDoc('orders', orderId);
              showToast(`Deleted order ${orderId}`);
            }}
            onDeleteAllOrders={(targetOrders) => {
              const ids = (targetOrders || orders).map((o) => o.id);
              const idSet = new Set(ids);
              setOrders((prev) => prev.filter((o) => !idSet.has(o.id)));
              ids.forEach((oid) => firestoreDeleteDoc('orders', oid));
              showToast(`Cleared ${ids.length} order record${ids.length === 1 ? '' : 's'}`);
            }}
            onClearCustomerCart={(targetUid) => {
              if (user?.uid && targetUid === user.uid) setBag([]);
              setRegisteredUsers((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, bag: [] } : u)));
              firestoreUpdateDoc('users', targetUid, { bag: [] });
              showToast('Customer cart cleared live');
            }}
            onAdminUpdateCustomer={(targetUid, patch) => {
              setRegisteredUsers((prev) => {
                const exists = prev.some((u) => u.uid === targetUid);
                if (exists) return prev.map((u) => (u.uid === targetUid ? { ...u, ...patch } : u));
                return [{ uid: targetUid, ...patch }, ...prev];
              });
              if (user?.uid && targetUid === user.uid) {
                setUser((prev) => (prev ? { ...prev, ...patch } : prev));
                if (Array.isArray(patch.addresses)) setAddresses(patch.addresses);
                if (Array.isArray(patch.bag)) setBag(patch.bag);
              }
              firestoreUpdateDoc('users', targetUid, patch);
              showToast('Customer profile updated live ✓');
            }}
            onAdjustStock={(prodId, delta) => {
              setStockMap((prev) => {
                const next = { ...prev, [prodId]: Math.max(0, (prev[prodId] ?? 8) + delta) };
                firestoreSetDoc('storeConfig', 'stock', { map: next });
                return next;
              });
              showToast('Stock updated live');
            }}
            onEditProduct={(prodId, patch, newStock) => {
              setProductEdits((prev) => {
                const next = { ...prev, [prodId]: { ...(prev[prodId] || {}), ...patch } };
                firestoreSetDoc('storeConfig', 'offers', { map: next });
                return next;
              });
              if (typeof newStock === 'number' && !Number.isNaN(newStock)) {
                setStockMap((prev) => {
                  const next = { ...prev, [prodId]: Math.max(0, newStock) };
                  firestoreSetDoc('storeConfig', 'stock', { map: next });
                  return next;
                });
              }
              showToast(`Updated "${patch.name}" (₹${patch.price}) live`);
            }}
            onAddProduct={(prodObj, initStock) => {
              setCustomProducts((prev) => [prodObj, ...prev]);
              setStockMap((prev) => {
                const next = { ...prev, [prodObj.id]: initStock };
                firestoreSetDoc('storeConfig', 'stock', { map: next });
                return next;
              });
              firestoreSetDoc('products', prodObj.id, prodObj);
              showToast(`Published "${prodObj.name}" live`);
            }}
            onUpdateBanner={(bnrId, patch) => {
              setBanners((prev) => {
                const next = prev.map((b) => (b.id === bnrId ? { ...b, ...patch } : b));
                firestoreSetDoc('storeConfig', 'banners', { items: next });
                return next;
              });
              showToast('Banner updated live');
            }}
            onToggleBanner={(bnrId) => {
              setBanners((prev) => {
                const next = prev.map((b) => (b.id === bnrId ? { ...b, active: b.active === false } : b));
                firestoreSetDoc('storeConfig', 'banners', { items: next });
                return next;
              });
            }}
            onAddBanner={(bnr) => {
              setBanners((prev) => {
                const next = [bnr, ...prev];
                firestoreSetDoc('storeConfig', 'banners', { items: next });
                return next;
              });
              showToast('New live banner published');
            }}
            onUpdateOrder={(orderId, patch) => {
              setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
              firestoreUpdateDoc('orders', orderId, patch);
              showToast(`Order ${orderId} updated live`);
            }}
            onUpdateTransaction={(txnId, patch) => {
              setTransactions((prev) => prev.map((t) => (t.id === txnId ? { ...t, ...patch } : t)));
              firestoreUpdateDoc('transactions', txnId, patch);
              showToast(`Transaction ${txnId} updated`);
            }}
            onResolveError={(errId) => {
              setSystemErrors((prev) => prev.map((e) => (e.id === errId ? { ...e, resolved: true } : e)));
              showToast('Issue marked resolved ✓');
            }}
            onUpdateUserRole={(targetUid, patch) => {
              setRegisteredUsers((prev) => prev.map((u) => (u.uid === targetUid ? { ...u, ...patch } : u)));
              firestoreUpdateDoc('users', targetUid, patch);
              showToast('User role updated');
            }}
            onAddDirectoryUser={(staffObj) => {
              setRegisteredUsers((prev) => [staffObj, ...prev]);
              firestoreSetDoc('users', staffObj.uid, staffObj);
              showToast(`Added ${staffObj.name} (${staffObj.role})`);
            }}
          />
        )}
      </AnimatePresence>

      {showMobileDock && (
        <MobileLiquidDock
          activeTab={mobileActiveTab}
          bagCount={totalBagPieces}
          bagPulseKey={bagPulseKey}
          orderCount={personalOrdersCount}
          user={user}
          onSelectHome={goHome}
          onSelectExplore={() => openExploreWithFilter(null)}
          onOpenBag={() => setBagOpen(true)}
          onOpenOrders={() => pushView({ type: 'orders' })}
          onOpenAccount={handleAccountEntry}
        />
      )}

      <FlyToBagLayer flights={flights} heartFlights={heartFlights} bursts={bursts} />

      <CartDrawer
        open={bagOpen}
        items={bag}
        catalog={fullCatalog}
        wishlistItems={fullCatalog.filter((p) => wishlistIds.includes(p.id))}
        appliedCouponCode={cartCouponCode}
        onApplyCoupon={(code) => {
          setCartCouponCode(code);
          if (code) showToast(`Applied ${code} coupon ✓`);
        }}
        onClose={() => setBagOpen(false)}
        onRemove={(idx) => setBag((prev) => prev.filter((_, i) => i !== idx))}
        onClearAll={() => {
          setBag([]);
          showToast('All items removed from bag');
        }}
        onRestoreBag={(snapshot) => {
          setBag(snapshot);
          showToast('Bag restored ✓');
        }}
        onUpdateQty={handleUpdateQty}
        onUpdateItemSpec={(idx, patch) => {
          setBag((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
        }}
        onSaveForLater={(idx, item) => {
          const pid = item.productId || item.id;
          if (pid && !wishlistIds.includes(pid)) {
            setWishlistIds((prev) => {
              const next = [pid, ...prev];
              if (user?.uid) saveUserProfileFields(user.uid, { wishlistIds: next });
              return next;
            });
          }
          setBag((prev) => prev.filter((_, i) => i !== idx));
          showToast(`Saved "${item.name}" for later ♥`);
        }}
        onQuickAddProduct={(prod) =>
          handleAddToBag({
            id: prod.id,
            productId: prod.id,
            name: prod.name,
            price: prod.price,
            mrp: prod.mrp,
            qty: 1,
            img: prod.img,
            tag: prod.category,
          })
        }
        onCheckout={handleStartCheckoutFromBag}
        onSelectProduct={openProductPage}
        onToggleWishlist={handleToggleWishlist}
        onMoveWishlistToBag={(prod) =>
          handleAddToBag({
            id: prod.id,
            productId: prod.id,
            name: prod.name,
            price: prod.price,
            mrp: prod.mrp,
            qty: 1,
            img: prod.img,
            tag: prod.category,
          })
        }
      />

      <AuthFullPage
        open={authOpen}
        reasonText={authReason}
        onClose={() => {
          setAuthOpen(false);
          setPendingCheckout(false);
        }}
        onAuthSuccess={(profile) => {
          setUser(profile);
          setAuthOpen(false);
          showToast(`Verified & Signed in as ${profile.name}`);
          if (pendingCheckout) {
            setPendingCheckout(false);
            setCheckoutOpen(true);
          }
        }}
      />

      <CheckoutFlowModal
        open={checkoutOpen}
        items={bag}
        user={user}
        addresses={addresses}
        initialCouponCode={cartCouponCode}
        onAddAddress={handleAddAddress}
        onDeleteAddress={handleDeleteAddress}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={(idx) => setBag((prev) => prev.filter((_, i) => i !== idx))}
        onOrderComplete={handleOrderComplete}
        onRecordTransaction={handleRecordTransaction}
        onLogSystemError={logSystemError}
        onClose={() => setCheckoutOpen(false)}
        onViewOrders={() => pushView({ type: 'orders' })}
        onContinueExplore={() => openExploreWithFilter(null)}
      />
    </div>
  );
}
