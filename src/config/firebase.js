// ============================================================================
// KAAVYA SILKS · REAL-TIME FIREBASE AUTH + CLOUD FIRESTORE ENGINE
// Project: d-website-1a894
// Features:
//  - Real Firebase Email/Password Auth + persistent session (onAuthStateChanged)
//  - Role Hierarchy: super_admin > admin > delivery > user
//  - Per-User isolated Orders, Transactions, Bag, Wishlist & Addresses
//  - Real-time onSnapshot listeners for Admin/Super Admin/Delivery/Storefront
//  - Zero composite index requirements (client-side timestamp sorting!)
// ============================================================================
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  inMemoryPersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut as fbSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim(),
  measurementId: (import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '').trim(),
};

export const BOOTSTRAP_SUPER_ADMIN_UIDS = ['FBjColSk59WWjpVFc7AGs1Vmkxk1'];
export const BOOTSTRAP_SUPER_ADMIN_EMAILS = ['lokesh152005@gmail.com', 'lokesh15152005@gmail.com'];
export const BOOTSTRAP_ADMIN_EMAILS = ['lokeshm0515@gmail.com'];

export function resolveUserRole(uid, email, storedRole) {
  const normEmail = (email || '').trim().toLowerCase();
  if (BOOTSTRAP_SUPER_ADMIN_UIDS.includes(uid) || BOOTSTRAP_SUPER_ADMIN_EMAILS.includes(normEmail)) {
    return 'super_admin';
  }
  if (storedRole && ['super_admin', 'admin', 'courier', 'delivery', 'user'].includes(storedRole)) {
    return storedRole;
  }
  if (BOOTSTRAP_ADMIN_EMAILS.includes(normEmail)) {
    return 'admin';
  }
  return 'user';
}

export function roleDisplayName(role) {
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'admin') return 'Store Admin';
  if (role === 'courier') return 'Courier Lead';
  if (role === 'delivery') return 'Delivery Boy';
  return 'Customer';
}

export function hasFirebaseConfig() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

let app = null;
let auth = null;
let db = null;

if (hasFirebaseConfig()) {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    // CRITICAL FOR ANDROID / iOS CAPACITOR WEBVIEWS:
    // Use browserLocalPersistence (localStorage) instead of IndexedDB so login NEVER deadlocks/hangs on mobile WebViews!
    try {
      auth = initializeAuth(app, {
        persistence: [browserLocalPersistence, inMemoryPersistence],
      });
    } catch {
      auth = getAuth(app);
    }
    // CRITICAL FOR MOBILE 4G/5G NETWORKS:
    // Force long-polling so Firestore real-time reads/writes NEVER stall on WebChannel in Android/iOS WebViews!
    try {
      db = initializeFirestore(app, {
        experimentalForceLongPolling: true,
      });
    } catch {
      db = getFirestore(app);
    }
  } catch (err) {
    console.warn('Firebase initialization skipped:', err);
  }
}

export { auth, db };

function withTimeout(promise, ms, label = 'timeout') {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(Object.assign(new Error(label), { code: `auth/${label}` })), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

function friendlyAuthError(code, err) {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email or password. Please verify your credentials.';
    case 'auth/user-not-found':
      return 'No account found with this email. Switch to Sign Up to create one.';
    case 'auth/email-already-in-use':
      return 'This email is already registered. Please switch to Log In.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a minute and try again.';
    case 'auth/network-request-failed':
    case 'auth/timeout':
      return 'Network timeout — please check your internet connection and tap Sign In again.';
    case 'auth/unauthorized-domain':
      return 'This app domain is not authorized yet in Firebase Auth settings.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is disabled in Firebase Console.';
    default: {
      const detail = code || err?.message || '';
      return detail
        ? `Sign-in failed (${detail}). Please check your internet and try again.`
        : 'Authentication could not be completed. Please try again.';
    }
  }
}

/**
 * Step 1 of Login / Sign Up: Validates real Firebase credentials BEFORE dispatching Email OTP
 * (or directly signs into Admin/Super Admin portals!).
 */
export async function firebaseAuthenticate({ mode, email, password, fullName, phone }) {
  const cleanEmail = (email || '').trim();
  if (!auth) {
    return { ok: false, error: 'Firebase Auth is not configured.' };
  }

  const runAuthCall = async () => {
    if (mode === 'signup') {
      const c = await withTimeout(
        createUserWithEmailAndPassword(auth, cleanEmail, password),
        14000,
        'timeout'
      );
      if (fullName) {
        withTimeout(updateProfile(c.user, { displayName: fullName.trim() }), 4000).catch(() => {});
      }
      return c;
    }
    return withTimeout(signInWithEmailAndPassword(auth, cleanEmail, password), 14000, 'timeout');
  };

  try {
    let cred;
    try {
      cred = await runAuthCall();
    } catch (firstErr) {
      // Automatic 1-time retry for transient mobile 4G/5G radio handoff glitches!
      if (firstErr?.code === 'auth/network-request-failed' || firstErr?.code === 'auth/timeout') {
        await new Promise((r) => setTimeout(r, 650));
        cred = await runAuthCall();
      } else {
        throw firstErr;
      }
    }

    const fbUser = cred.user;
    let existingData = null;
    if (db) {
      try {
        const snap = await withTimeout(getDoc(doc(db, 'users', fbUser.uid)), 3500, 'profile-read');
        if (snap.exists()) existingData = snap.data();
      } catch (err) {
        console.warn('Firestore user profile read notice:', err?.message);
      }
    }

    const role = resolveUserRole(fbUser.uid, fbUser.email, existingData?.role);
    const profilePayload = {
      uid: fbUser.uid,
      email: fbUser.email || cleanEmail,
      name: existingData?.name || fullName?.trim() || fbUser.displayName || cleanEmail.split('@')[0],
      phone: existingData?.phone || phone?.trim() || '',
      avatarUrl: existingData?.avatarUrl || '',
      role,
      status: existingData?.status || 'active',
      verified: true,
      updatedAt: new Date().toISOString(),
      createdAt: existingData?.createdAt || new Date().toISOString(),
    };

    if (db) {
      // Never block user login on a slow mobile tower write — finish within 2.5s or sync seamlessly in background!
      withTimeout(setDoc(doc(db, 'users', fbUser.uid), profilePayload, { merge: true }), 2500).catch((err) => {
        console.warn('Firestore user profile write notice:', err?.message);
      });
    }

    return { ok: true, user: profilePayload };
  } catch (err) {
    return { ok: false, code: err?.code, error: friendlyAuthError(err?.code, err) };
  }
}

export async function firebaseSignOutUser() {
  if (!auth) return;
  try {
    await fbSignOut(auth);
  } catch {
    // ignore
  }
}

/**
 * Keeps the active Firebase Auth user + live Firestore user document synchronized!
 */
export function subscribeAuthUser(onChange) {
  if (!auth) {
    onChange(null, null);
    return () => {};
  }
  let unsubUserDoc = null;
  const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
    if (unsubUserDoc) {
      unsubUserDoc();
      unsubUserDoc = null;
    }
    if (!fbUser) {
      onChange(null, null);
      return;
    }
    const baseRole = resolveUserRole(fbUser.uid, fbUser.email, null);
    const fallbackProfile = {
      uid: fbUser.uid,
      email: fbUser.email || '',
      name: fbUser.displayName || (fbUser.email || 'Member').split('@')[0],
      phone: '',
      avatarUrl: '',
      role: baseRole,
      status: 'active',
      verified: true,
    };

    if (!db) {
      onChange(fallbackProfile, null);
      return;
    }

    unsubUserDoc = onSnapshot(
      doc(db, 'users', fbUser.uid),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const role = resolveUserRole(fbUser.uid, fbUser.email, data.role);
          onChange({ ...fallbackProfile, ...data, uid: fbUser.uid, role }, data);
        } else {
          // Ensure doc exists cleanly
          setDoc(doc(db, 'users', fbUser.uid), { ...fallbackProfile, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, { merge: true }).catch(() => {});
          onChange(fallbackProfile, null);
        }
      },
      () => {
        onChange(fallbackProfile, null);
      }
    );
  });

  return () => {
    unsubAuth();
    if (unsubUserDoc) unsubUserDoc();
  };
}

export async function saveUserProfileFields(uid, patch) {
  if (!db || !uid) return false;
  try {
    await setDoc(doc(db, 'users', uid), { ...patch, updatedAt: new Date().toISOString() }, { merge: true });
    return true;
  } catch (err) {
    console.warn('saveUserProfileFields notice:', err?.message);
    return false;
  }
}

export async function firestoreSetDoc(collectionName, docId, payload, merge = true) {
  if (!db) return false;
  try {
    await setDoc(
      doc(db, collectionName, String(docId)),
      { ...payload, updatedAt: new Date().toISOString() },
      { merge }
    );
    return true;
  } catch (err) {
    console.warn(`Firestore setDoc (${collectionName}/${docId}) notice:`, err?.message);
    return false;
  }
}

export async function firestoreUpdateDoc(collectionName, docId, patch) {
  if (!db) return false;
  try {
    await updateDoc(doc(db, collectionName, String(docId)), { ...patch, updatedAt: new Date().toISOString() });
    return true;
  } catch (err) {
    try {
      await setDoc(doc(db, collectionName, String(docId)), { ...patch, updatedAt: new Date().toISOString() }, { merge: true });
      return true;
    } catch (err2) {
      console.warn(`Firestore updateDoc (${collectionName}/${docId}) notice:`, err2?.message);
      return false;
    }
  }
}

export async function firestoreDeleteDoc(collectionName, docId) {
  if (!db) return false;
  try {
    await deleteDoc(doc(db, collectionName, String(docId)));
    return true;
  } catch (err) {
    console.warn(`Firestore deleteDoc (${collectionName}/${docId}) notice:`, err?.message);
    return false;
  }
}

/**
 * Real-time Orders stream:
 * - Super Admin / Store Admin / Delivery Boy -> ALL orders live!
 * - Regular Customer -> ONLY orders belonging to their uid!
 * - Signed out -> empty list (zero cross-user leakage!)
 */
export function subscribeOrders({ uid, role }, onUpdate) {
  if (!db || !uid) {
    onUpdate([]);
    return () => {};
  }
  const isStaff = ['super_admin', 'admin', 'courier', 'delivery'].includes(role);
  const q = isStaff
    ? collection(db, 'orders')
    : query(collection(db, 'orders'), where('userId', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAtMs || Date.parse(b.createdAt || '') || 0) - (a.createdAtMs || Date.parse(a.createdAt || '') || 0));
      onUpdate(list);
    },
    (err) => {
      console.warn('Orders live listener notice:', err?.message);
    }
  );
}

/**
 * Real-time Razorpay Transactions stream:
 * - Super Admin / Store Admin -> ALL transactions live!
 * - Customer -> ONLY own transactions!
 */
export function subscribeTransactions({ uid, role }, onUpdate) {
  if (!db || !uid) {
    onUpdate([]);
    return () => {};
  }
  const isAdminStaff = ['super_admin', 'admin'].includes(role);
  const q = isAdminStaff
    ? collection(db, 'transactions')
    : query(collection(db, 'transactions'), where('userId', '==', uid));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAtMs || Date.parse(b.createdAt || '') || 0) - (a.createdAtMs || Date.parse(a.createdAt || '') || 0));
      onUpdate(list);
    },
    (err) => {
      console.warn('Transactions live listener notice:', err?.message);
    }
  );
}

/**
 * Real-time Registered Users & Staff stream for Super Admin & Store Admin!
 */
export function subscribeUsersList(role, onUpdate) {
  if (!db || !['super_admin', 'admin'].includes(role)) {
    onUpdate([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'users'),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ uid: d.id, ...d.data() }))
        .sort((a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0));
      onUpdate(list);
    },
    (err) => {
      console.warn('Users live listener notice:', err?.message);
    }
  );
}

/**
 * Real-time Courier / Delivery / Staff -> Super Admin Issue Alerts stream!
 */
export function subscribeStaffIssues(role, onUpdate) {
  if (!db || !['super_admin', 'admin', 'courier', 'delivery'].includes(role)) {
    onUpdate([]);
    return () => {};
  }
  return onSnapshot(
    collection(db, 'staff_issues'),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAtMs || Date.parse(b.createdAt || '') || 0) - (a.createdAtMs || Date.parse(a.createdAt || '') || 0));
      onUpdate(list);
    },
    (err) => {
      console.warn('Staff issues listener notice:', err?.message);
    }
  );
}

/**
 * Public Real-Time Storefront Sync:
 * Custom Products, Live Banners, Per-Product Today's Offers, Live Stock & Verified Reviews!
 */
export function subscribeStorefrontConfig({ onProducts, onBanners, onOffers, onStock, onReviews }) {
  if (!db) return () => {};
  const unsubs = [];

  unsubs.push(
    onSnapshot(
      collection(db, 'products'),
      (snap) => {
        const prods = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0));
        onProducts?.(prods);
      },
      () => {}
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'storeConfig', 'banners'),
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data()?.items)) {
          onBanners?.(snap.data().items);
        }
      },
      () => {}
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'storeConfig', 'offers'),
      (snap) => {
        if (snap.exists() && snap.data()?.map) {
          onOffers?.(snap.data().map);
        }
      },
      () => {}
    )
  );

  unsubs.push(
    onSnapshot(
      doc(db, 'storeConfig', 'stock'),
      (snap) => {
        if (snap.exists() && snap.data()?.map) {
          onStock?.(snap.data().map);
        }
      },
      () => {}
    )
  );

  unsubs.push(
    onSnapshot(
      collection(db, 'reviews'),
      (snap) => {
        const grouped = {};
        snap.docs.forEach((d) => {
          const r = { id: d.id, ...d.data() };
          if (!r.productId) return;
          if (!grouped[r.productId]) grouped[r.productId] = [];
          grouped[r.productId].push(r);
        });
        Object.keys(grouped).forEach((k) => {
          grouped[k].sort((a, b) => (Date.parse(b.createdAt || '') || 0) - (Date.parse(a.createdAt || '') || 0));
        });
        onReviews?.(grouped);
      },
      () => {}
    )
  );

  return () => unsubs.forEach((u) => u?.());
}
