import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  LayoutDashboard,
  Package,
  ClipboardList,
  Truck,
  Bike,
  CreditCard,
  Shield,
  Tag,
  Plus,
  Printer,
  Check,
  CheckCircle2,
  RefreshCcw,
  X,
  Phone,
  MapPin,
  Lock,
  LogOut,
  Upload,
  ExternalLink,
  Users,
  AlertCircle,
  AlertTriangle,
  Edit3,
  MessageSquare,
  ScanLine,
  Bug,
  Landmark,
  Search,
  Trash2,
  Bell,
  Send,
  ShoppingBag,
  Camera,
  UserCheck,
  Navigation,
} from 'lucide-react';
import { hasLiveRazorpayKey, isLiveModeKey } from '../config/razorpay';
import { hasRealEmailOtpConfig } from '../config/emailOtp';
import { firebaseAuthenticate, hasFirebaseConfig, roleDisplayName } from '../config/firebase';
import { hasCloudinaryConfig, uploadImageToCloudinary } from '../config/cloudinary';
import { printDailySalesReportPdf, printPackingSlipPdf } from '../utils/invoicePdf';
import LuxurySelect from './LuxurySelect';

const MASTER_SECRET_CODES = ['8362', '705277'];

const COURIERS = ['BlueDart Insured Air', 'DTDC Priority Silk', 'Delhivery Express', 'Kaavya Chauffeur Van'];
const HUB_CHECKPOINTS = [
  { hub: 'Kanchipuram Loom Vault', note: 'Silk Mark verified & sealed in tamper-proof royal box' },
  { hub: 'Chennai Airport Cargo Hub', note: 'Scanned & cleared for insured express air transit' },
  { hub: 'Destination City Hub', note: 'Arrived at local distribution facility' },
  { hub: 'Out for Hand-Delivery', note: 'Assigned to delivery executive with customer OTP' },
];
const STAGE_LABELS = ['Confirmed', 'Silk Mark QC', 'Royal Box Packed', 'Courier Dispatched', 'Delivered'];
const PRODUCT_CATEGORIES = [
  'Kanchipuram Pattu',
  'Designer Sarees',
  'Plain & Daily Sarees',
  'Churidars & Anarkalis',
  'Kurtis',
  'Lehengas & Half-Sarees',
  'Western & Indo-Western',
  'Designer Blouses',
  'Shawls & Dupattas',
  'Leggings & Accessories',
];

const ISSUE_CATEGORIES = [
  'Address / Phone Unreachable',
  'Customer Requested Reschedule',
  'Doorstep OTP / COD Issue',
  'Parcel Label / Packaging Damage',
  'Hub Delay / Transit Hold',
  'Order History / Cart Help Request',
  'Other Urgent Support',
];

// Portal-scoped tabs so Courier sees ONLY Courier tools, Delivery sees ONLY Delivery tools, Scanner sees ONLY Scanner, etc.!
const PORTAL_TABS = {
  superadmin: ['overview', 'inventory', 'orders', 'customers', 'issues', 'transactions', 'offers', 'scanner', 'courier', 'delivery', 'users', 'errors'],
  admin: ['overview', 'inventory', 'orders', 'customers', 'issues', 'transactions', 'offers', 'scanner', 'errors'],
  courier: ['courier', 'scanner', 'issues'],
  delivery: ['delivery', 'scanner', 'issues'],
  scanner: ['scanner', 'courier', 'delivery', 'issues'],
};

const ALL_TABS = [
  { id: 'overview', label: 'Overview', fullLabel: 'Executive Overview', icon: LayoutDashboard },
  { id: 'inventory', label: 'Stock', fullLabel: 'Products & Stock', icon: Package },
  { id: 'orders', label: 'Orders', fullLabel: 'Orders & Returns', icon: ClipboardList },
  { id: 'customers', label: 'Customers', fullLabel: 'Customers Directory', icon: UserCheck },
  { id: 'issues', label: 'Alerts', fullLabel: 'Courier & Staff Alerts', icon: Bell },
  { id: 'transactions', label: 'Payments', fullLabel: 'Today & Bank Ledger', icon: CreditCard },
  { id: 'offers', label: 'Banners', fullLabel: 'Banners & Deals', icon: Tag },
  { id: 'scanner', label: 'Scanner', fullLabel: 'QR / Order Scanner', icon: ScanLine },
  { id: 'courier', label: 'Courier', fullLabel: 'Courier Hub Scans', icon: Truck },
  { id: 'delivery', label: 'Delivery', fullLabel: 'Delivery Boy OTP', icon: Bike },
  { id: 'users', label: 'Staff', fullLabel: 'Staff & Secret Codes', icon: Users },
  { id: 'errors', label: 'Errors', fullLabel: 'System Errors', icon: Bug },
];

const TIME_FILTERS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Last 7 Days' },
  { id: 'month', label: 'This Month' },
  { id: 'year', label: 'This Year' },
  { id: 'all', label: 'All Time' },
];

function isInTimeWindow(tsValue, windowId) {
  if (windowId === 'all') return true;
  const ms = typeof tsValue === 'number' ? tsValue : Date.parse(tsValue || '');
  if (!ms || Number.isNaN(ms)) return true;
  const now = new Date();
  const d = new Date(ms);
  if (windowId === 'today') {
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
  }
  if (windowId === 'week') return Date.now() - ms <= 7 * 86400 * 1000;
  if (windowId === 'month') return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  if (windowId === 'year') return d.getFullYear() === now.getFullYear();
  return true;
}

export default function AdminPortalPage({
  initialPortal = 'superadmin', // 'superadmin' | 'admin' | 'courier' | 'delivery' | 'scanner'
  user,
  onStaffAuthSuccess,
  onStaffSignOut,
  catalog = [],
  stockMap = {},
  banners = [],
  orders = [],
  transactions = [],
  systemErrors = [],
  staffIssues = [],
  registeredUsers = [],
  onGoHome,
  onNavigatePath,
  onAdjustStock,
  onEditProduct,
  onAddProduct,
  onUpdateBanner,
  onToggleBanner,
  onAddBanner,
  onUpdateOrder,
  onDeleteOrder,
  onDeleteAllOrders,
  onClearCustomerCart,
  onAdminUpdateCustomer,
  onCreateStaffIssue,
  onUpdateStaffIssue,
  onUpdateTransaction,
  onResolveError,
  onUpdateUserRole,
  onAddDirectoryUser,
}) {
  const userRole = user?.role || 'user';
  const isSuperAdmin = userRole === 'super_admin';
  const isAdminOrSuper = ['super_admin', 'admin'].includes(userRole);

  const hasAccess =
    (initialPortal === 'superadmin' && userRole === 'super_admin') ||
    (initialPortal === 'admin' && ['super_admin', 'admin'].includes(userRole)) ||
    (initialPortal === 'courier' && ['super_admin', 'admin', 'courier', 'delivery'].includes(userRole)) ||
    (initialPortal === 'delivery' && ['super_admin', 'admin', 'delivery'].includes(userRole)) ||
    (initialPortal === 'scanner' && ['super_admin', 'admin', 'courier', 'delivery'].includes(userRole));

  // Enforce strict role-appropriate menu visibility
  const resolvedPortalKey = useMemo(() => {
    if (userRole === 'delivery') return initialPortal === 'scanner' ? 'scanner' : 'delivery';
    if (userRole === 'courier') return initialPortal === 'scanner' ? 'scanner' : 'courier';
    if (userRole === 'admin' && initialPortal === 'superadmin') return 'admin';
    return PORTAL_TABS[initialPortal] ? initialPortal : 'admin';
  }, [userRole, initialPortal]);

  const allowedTabs = useMemo(() => {
    const base = PORTAL_TABS[resolvedPortalKey] || PORTAL_TABS.delivery;
    if (userRole === 'courier') return base.filter((t) => ['courier', 'scanner', 'issues'].includes(t));
    if (userRole === 'delivery') return base.filter((t) => ['delivery', 'scanner', 'issues'].includes(t));
    return base;
  }, [resolvedPortalKey, userRole]);

  const [tab, setTab] = useState(allowedTabs[0] || 'overview');

  // Staff Login Gate + Secret Code Lock (8362 / 705277 / Custom Per-Staff Code)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [pinVerified, setPinVerified] = useState(() => {
    try {
      return sessionStorage.getItem('kaavya_exec_pin_ok') === '1';
    } catch {
      return false;
    }
  });
  const [secretCodeInput, setSecretCodeInput] = useState('');
  const [pinStage, setPinStage] = useState('entry');
  const [deliveryZoneFilter, setDeliveryZoneFilter] = useState('ALL');

  // Inventory & Stock Restock
  const [invSearch, setInvSearch] = useState('');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [addingProd, setAddingProd] = useState(false);
  const [editingProd, setEditingProd] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'Kanchipuram Pattu',
    occasion: 'Wedding & Muhurtham',
    colorFamily: 'Red',
    weave: 'Pure Handloom Mulberry Silk',
    zari: 'Pure 24K Gold Zari',
    note: '',
    mrp: '1990',
    price: '999',
    stock: '12',
    superDeal: true,
    img: '/media/catalog/saree_gold_muhurtham_pattu.webp',
  });

  // Banners
  const [editingBannerId, setEditingBannerId] = useState(null);
  const [bannerDraft, setBannerDraft] = useState(null);
  const [newBanner, setNewBanner] = useState({
    badge: 'FLASH OFFER',
    title: '',
    subtitle: '',
    cta: 'Shop Now',
    accent: '#5B1024',
    filterOccasion: 'Wedding & Muhurtham',
    bgImg: '/media/editorial/login_atelier_hero.webp',
  });

  // Orders & Super Admin Cleanup
  const [orderSearch, setOrderSearch] = useState('');
  const [confirmClearAllOrders, setConfirmClearAllOrders] = useState(false);
  const [packingOrder, setPackingOrder] = useState(null);
  const [msgDrafts, setMsgDrafts] = useState({});
  const [otpInputs, setOtpInputs] = useState({});
  const [courierChoice, setCourierChoice] = useState({});
  const [customScanNote, setCustomScanNote] = useState({});

  // Customers Directory & Full Live Inspector Modal
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [custModalTab, setCustModalTab] = useState('profile'); // 'profile' | 'addresses' | 'orders' | 'bag'
  const [custDraft, setCustDraft] = useState(null);
  const [editingAddrIdx, setEditingAddrIdx] = useState(-1);
  const [addrDraft, setAddrDraft] = useState(null);
  const [addingCustAddr, setAddingCustAddr] = useState(false);
  const [newCustAddr, setNewCustAddr] = useState({ label: 'Home', fullName: '', phone: '', line1: '', city: 'Chennai', state: 'Tamil Nadu', pincode: '' });
  const [custOrderMsg, setCustOrderMsg] = useState({});

  // Courier / Delivery Live Issue Reporter + Super Admin Popup Toast!
  const [issueDraft, setIssueDraft] = useState({ orderId: '', category: ISSUE_CATEGORIES[0], priority: 'urgent', message: '' });
  const [replyDrafts, setReplyDrafts] = useState({});
  const [popupIssue, setPopupIssue] = useState(null);
  const seenIssueIdsRef = useRef(new Set((staffIssues || []).map((i) => i.id)));

  // QR / Order Barcode Scanner State
  const [scanQuery, setScanQuery] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Transactions Time Filter + Detail Modal
  const [timeWindow, setTimeWindow] = useState('today');
  const [txnSearch, setTxnSearch] = useState('');
  const [selectedTxn, setSelectedTxn] = useState(null);

  // Super Admin Add Staff Form
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    staffId: '',
    secretCode: '8362',
    phone: '',
    role: 'delivery',
  });

  useEffect(() => {
    setTab(allowedTabs[0] || 'overview');
  }, [resolvedPortalKey, allowedTabs]);

  // Real-Time Live Popup Alert for Super Admin & Store Admin whenever a new open Courier/Delivery issue arrives!
  useEffect(() => {
    if (!isAdminOrSuper || !pinVerified) return;
    const newestOpen = (staffIssues || []).find(
      (iss) => iss.status === 'open' && !seenIssueIdsRef.current.has(iss.id)
    );
    if (newestOpen) {
      seenIssueIdsRef.current.add(newestOpen.id);
      setPopupIssue(newestOpen);
    }
  }, [staffIssues, isAdminOrSuper, pinVerified]);

  // Clean up live camera stream when leaving scanner tab
  useEffect(() => {
    if (tab !== 'scanner' && streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      setCameraActive(false);
    }
  }, [tab]);

  // Unified Customer Directory (Combines Firestore `users` + any customer emails seen in Orders!)
  const customerDirectory = useMemo(() => {
    const map = new Map();
    (registeredUsers || []).forEach((u) => {
      const key = (u.email || u.uid || '').toLowerCase();
      if (!key) return;
      map.set(key, { ...u });
    });
    (orders || []).forEach((o) => {
      const key = (o.userEmail || o.userId || '').toLowerCase();
      if (!key) return;
      if (!map.has(key)) {
        map.set(key, {
          uid: o.userId || key,
          name: o.address?.fullName || o.userName || 'Customer',
          email: o.userEmail || '',
          phone: o.address?.phone || '',
          role: 'user',
          status: 'active',
          addresses: o.address ? [o.address] : [],
          bag: [],
        });
      }
    });
    return Array.from(map.values()).map((u) => {
      const uOrders = (orders || []).filter(
        (o) => (u.uid && o.userId === u.uid) || (u.email && o.userEmail && o.userEmail.toLowerCase() === u.email.toLowerCase())
      );
      const uSpend = uOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total || 0), 0);
      return { ...u, orderCount: uOrders.length, totalSpend: uSpend, ordersList: uOrders };
    });
  }, [registeredUsers, orders]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customerDirectory;
    return customerDirectory.filter(
      (c) =>
        String(c.email || '').toLowerCase().includes(q) ||
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.phone || '').toLowerCase().includes(q) ||
        String(c.uid || '').toLowerCase().includes(q)
    );
  }, [customerDirectory, customerSearch]);

  // Sync selectedCustomer modal with latest live orders/cart!
  const liveSelectedCustomer = useMemo(() => {
    if (!selectedCustomer) return null;
    return (
      customerDirectory.find(
        (c) => c.uid === selectedCustomer.uid || (c.email && selectedCustomer.email && c.email.toLowerCase() === selectedCustomer.email.toLowerCase())
      ) || selectedCustomer
    );
  }, [selectedCustomer, customerDirectory]);

  const openCustomerInspector = (cust, initialSubTab = 'profile') => {
    setSelectedCustomer(cust);
    setCustModalTab(initialSubTab);
    setCustDraft({
      name: cust.name || '',
      email: cust.email || '',
      phone: cust.phone || '',
      role: cust.role || 'user',
      status: cust.status || 'active',
    });
    setEditingAddrIdx(-1);
    setAddrDraft(null);
    setAddingCustAddr(false);
    setNewCustAddr({
      label: 'Home',
      fullName: cust.name || '',
      phone: cust.phone || '',
      line1: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
    });
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return (orders || []).filter(
      (o) =>
        String(o.id || '').toLowerCase().includes(q) ||
        String(o.userEmail || '').toLowerCase().includes(q) ||
        String(o.address?.fullName || o.userName || '').toLowerCase().includes(q) ||
        String(o.address?.phone || '').toLowerCase().includes(q) ||
        String(o.address?.city || '').toLowerCase().includes(q) ||
        String(o.awbNumber || '').toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  // Filtered Transactions & Live Today's Payments
  const filteredTxns = useMemo(() => {
    return (transactions || []).filter((t) => {
      const inWindow = isInTimeWindow(t.createdAt || t.createdAtMs, timeWindow);
      if (!inWindow) return false;
      if (!txnSearch.trim()) return true;
      const q = txnSearch.trim().toLowerCase();
      return (
        String(t.id || '').toLowerCase().includes(q) ||
        String(t.customer || '').toLowerCase().includes(q) ||
        String(t.userEmail || '').toLowerCase().includes(q) ||
        String(t.orderId || '').toLowerCase().includes(q)
      );
    });
  }, [transactions, timeWindow, txnSearch]);

  const todaysPaymentsList = useMemo(() => {
    const todayTxns = (transactions || []).filter((t) => isInTimeWindow(t.createdAt || t.createdAtMs, 'today'));
    const todayCodOrders = (orders || [])
      .filter((o) => o.status !== 'cancelled' && /cash|cod/i.test(o.paymentMethod || '') && isInTimeWindow(o.createdAt || o.createdAtMs, 'today'))
      .filter((o) => !todayTxns.some((t) => t.orderId === o.id))
      .map((o) => ({
        id: `COD-${o.id}`,
        orderId: o.id,
        customer: o.address?.fullName || o.userName || 'Customer',
        userEmail: o.userEmail || '',
        method: 'Cash on Delivery',
        amount: Number(o.total || 0),
        status: (o.statusStage ?? 0) >= 4 ? 'Collected (COD)' : 'COD Pending',
        timestamp: o.createdAt || 'Today',
      }));
    return [...todayTxns, ...todayCodOrders];
  }, [transactions, orders]);

  const analytics = useMemo(() => {
    const calcRev = (win) =>
      (transactions || [])
        .filter((t) => t.status === 'Captured' && isInTimeWindow(t.createdAt || t.createdAtMs, win))
        .reduce((s, t) => s + Number(t.amount || 0), 0);

    const todayOnlineRev = calcRev('today');
    const todayCodRev = (orders || [])
      .filter((o) => o.status !== 'cancelled' && /cash|cod/i.test(o.paymentMethod || '') && isInTimeWindow(o.createdAt || o.createdAtMs, 'today'))
      .reduce((s, o) => s + Number(o.total || 0), 0);

    const settledToBank = (transactions || [])
      .filter((t) => t.status === 'Captured' && t.settledToBank)
      .reduce((s, t) => s + Number(t.amount || 0), 0);

    const pendingRazorpay = (transactions || [])
      .filter((t) => t.status === 'Captured' && !t.settledToBank)
      .reduce((s, t) => s + Number(t.amount || 0), 0);

    const failedTxns = (transactions || []).filter((t) => t.status === 'Failed').length;
    const openErrors = (systemErrors || []).filter((e) => !e.resolved).length;
    const openIssues = (staffIssues || []).filter((i) => i.status !== 'resolved').length;
    const returnRequests = (orders || []).filter((o) => o.returnStatus === 'Requested').length;

    return {
      todayRev: todayOnlineRev + todayCodRev,
      todayOnlineRev,
      todayCodRev,
      weekRev: calcRev('week'),
      monthRev: calcRev('month'),
      yearRev: calcRev('year'),
      allRev: calcRev('all'),
      settledToBank,
      pendingRazorpay,
      failedTxns,
      openErrors,
      openIssues,
      returnRequests,
      activeOrders: (orders || []).filter((o) => o.status !== 'cancelled' && (o.statusStage ?? 0) < 4).length,
      deliveredOrders: (orders || []).filter((o) => o.status !== 'cancelled' && (o.statusStage ?? 0) >= 4).length,
      lowStockCount: catalog.filter((p) => (stockMap[p.id] ?? p.defaultStock ?? 8) <= 4).length,
    };
  }, [transactions, systemErrors, staffIssues, orders, catalog, stockMap]);

  const filteredCatalog = useMemo(() => {
    return catalog.filter((p) => {
      const qty = stockMap[p.id] ?? p.defaultStock ?? 8;
      if (onlyLowStock && qty > 4) return false;
      if (!invSearch.trim()) return true;
      const q = invSearch.trim().toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      );
    });
  }, [catalog, stockMap, invSearch, onlyLowStock]);

  // Scanner Order Match
  const scannedOrder = useMemo(() => {
    const q = scanQuery.trim().toLowerCase();
    if (!q) return null;
    return (
      (orders || []).find(
        (o) =>
          String(o.id || '').toLowerCase().includes(q) ||
          String(o.awbNumber || '').toLowerCase().includes(q) ||
          String(o.address?.phone || '').toLowerCase().includes(q) ||
          String(o.userEmail || '').toLowerCase().includes(q)
      ) || null
    );
  }, [orders, scanQuery]);

  // Selected Transaction User History Lookup
  const selectedTxnHistory = useMemo(() => {
    if (!selectedTxn) return { userOrders: [], userTxns: [] };
    const match = (rec) =>
      (selectedTxn.userId && rec.userId === selectedTxn.userId) ||
      (selectedTxn.userEmail && rec.userEmail && rec.userEmail.toLowerCase() === selectedTxn.userEmail.toLowerCase());
    return {
      userOrders: (orders || []).filter(match),
      userTxns: (transactions || []).filter(match),
    };
  }, [selectedTxn, orders, transactions]);

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    const res = await firebaseAuthenticate({
      mode: 'signin',
      email: loginEmail.trim(),
      password: loginPass,
    });
    setSigningIn(false);

    if (!res.ok) {
      setLoginError(res.error);
      return;
    }

    const r = res.user.role;
    const permitted =
      (initialPortal === 'superadmin' && r === 'super_admin') ||
      (initialPortal === 'admin' && ['super_admin', 'admin'].includes(r)) ||
      (initialPortal === 'courier' && ['super_admin', 'admin', 'courier', 'delivery'].includes(r)) ||
      (initialPortal === 'delivery' && ['super_admin', 'admin', 'delivery'].includes(r)) ||
      (initialPortal === 'scanner' && ['super_admin', 'admin', 'courier', 'delivery'].includes(r));

    if (!permitted) {
      setLoginError(`Account ${res.user.email} (${roleDisplayName(r)}) is not authorized for /${initialPortal}.`);
      return;
    }
    onStaffAuthSuccess(res.user);
  };

  const handleSecretCodeSubmit = (e) => {
    e?.preventDefault?.();
    const entered = secretCodeInput.trim();
    const myDirEntry = (registeredUsers || []).find(
      (u) => u.uid === user?.uid || (u.email && user?.email && u.email.toLowerCase() === user.email.toLowerCase())
    );
    const allowedCodes = new Set(MASTER_SECRET_CODES);
    if (myDirEntry?.secretCode) allowedCodes.add(String(myDirEntry.secretCode).trim());
    if (user?.secretCode) allowedCodes.add(String(user.secretCode).trim());

    if (allowedCodes.has(entered)) {
      setPinStage('success');
      try {
        sessionStorage.setItem('kaavya_exec_pin_ok', '1');
      } catch {}
      setTimeout(() => {
        setPinVerified(true);
        setPinStage('entry');
      }, 450);
    } else {
      setPinStage('error');
      setTimeout(() => {
        setSecretCodeInput('');
        setPinStage('entry');
      }, 720);
    }
  };

  const handleStartCameraScanner = async () => {
    if (cameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setCameraActive(false);
      setCameraStatus('');
      return;
    }
    try {
      setCameraStatus('Requesting rear camera…');
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraStatus('Point camera at Kaavya Packing Slip QR / Barcode');
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
          const poll = async () => {
            if (!streamRef.current || !videoRef.current) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue) {
                setScanQuery(codes[0].rawValue);
                setCameraStatus(`Scanned: ${codes[0].rawValue}`);
                streamRef.current.getTracks().forEach((t) => t.stop());
                streamRef.current = null;
                setCameraActive(false);
                return;
              }
            } catch {}
            if (streamRef.current) requestAnimationFrame(poll);
          };
          requestAnimationFrame(poll);
        } else {
          setCameraStatus('Camera active — enter or paste Order ID / AWB below for instant lookup');
        }
      }, 150);
    } catch {
      setCameraStatus('Camera access unavailable on HTTP LAN — enter Order ID, AWB, or Phone below for instant scan!');
    }
  };

  const handleUploadImage = async (file, onDone) => {
    if (!file) return;
    setUploadingPhoto(true);
    const res = await uploadImageToCloudinary(file);
    if (res?.url) onDone(res.url);
    setUploadingPhoto(false);
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProd.name.trim()) return;
    const priceNum = Math.max(0.01, Number(newProd.price) || 0.2);
    const mrpNum = Math.max(priceNum, Number(newProd.mrp) || priceNum);
    const stockNum = Math.max(0, Number(newProd.stock) || 0);
    onAddProduct(
      {
        id: `custom-${Date.now()}`,
        slug: newProd.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        sku: `KAV-${Math.floor(2000 + Math.random() * 7999)}`,
        variantGroup: newProd.category.toLowerCase().replace(/[^a-z]+/g, '-'),
        name: newProd.name.trim(),
        short: newProd.name.split(' ').slice(0, 2).join(' '),
        category: newProd.category,
        occasion: newProd.occasion,
        region: 'Kaavya Flagship Vault',
        weave: newProd.weave || 'Pure Handloom Silk',
        hours: '160 Artisan Hours',
        zari: newProd.zari || 'Pure 24K Zari',
        price: priceNum,
        mrp: mrpNum,
        priceStr: `₹${priceNum.toLocaleString('en-IN')}`,
        superDeal: Boolean(newProd.superDeal),
        rating: 5.0,
        reviews: 1,
        silkMark: `SM-KAV-${Math.floor(1000 + Math.random() * 8999)}`,
        swatch: '#8B1528',
        colorFamily: newProd.colorFamily,
        img: newProd.img,
        hangerImg: newProd.img,
        note: newProd.note.trim() || 'Added via Kaavya Executive OS.',
        defaultStock: stockNum,
        stock: stockNum,
        createdAt: new Date().toISOString(),
      },
      stockNum
    );
    setAddingProd(false);
    setNewProd((p) => ({ ...p, name: '', note: '' }));
  };

  const handleSaveProductEdit = (e) => {
    e.preventDefault();
    if (!editingProd) return;
    const priceNum = Math.max(0.01, Number(editingProd.price));
    const mrpNum = Math.max(priceNum, Number(editingProd.mrp) || priceNum);
    const stockNum = Math.max(0, Number(editingProd.stock));
    onEditProduct(
      editingProd.id,
      {
        name: editingProd.name.trim(),
        category: editingProd.category,
        occasion: editingProd.occasion,
        note: editingProd.note,
        img: editingProd.img,
        price: priceNum,
        mrp: mrpNum,
        priceStr: `₹${priceNum.toLocaleString('en-IN')}`,
        superDeal: Boolean(editingProd.superDeal),
      },
      stockNum
    );
    setEditingProd(null);
  };

  const handleScanCheckpoint = (ord, checkpoint) => {
    const nowTime = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
    const prevLogs = Array.isArray(ord.trackingLogs) ? ord.trackingLogs : [];
    const nextLogs = [{ hub: checkpoint.hub, note: checkpoint.note, time: nowTime }, ...prevLogs];
    const nextStage =
      checkpoint.hub.includes('Out for') || checkpoint.hub.includes('Cargo') || checkpoint.hub.includes('Destination')
        ? Math.max(3, ord.statusStage ?? 0)
        : Math.max(2, ord.statusStage ?? 0);

    onUpdateOrder(ord.id, {
      trackingLogs: nextLogs,
      statusStage: nextStage,
      courierPartner: courierChoice[ord.id] || ord.courierPartner || COURIERS[0],
      awbNumber: ord.awbNumber || `AWB-KAV-${Math.floor(100000 + Math.random() * 899999)}`,
    });
  };

  const handleDeliveryVerify = (ord) => {
    const entered = (otpInputs[ord.id] || '').trim();
    if (!entered || entered !== String(ord.deliveryOtp || '')) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const prevLogs = Array.isArray(ord.trackingLogs) ? ord.trackingLogs : [];
    onUpdateOrder(ord.id, {
      statusStage: 4,
      status: 'delivered',
      deliveredAt: nowTime,
      trackingLogs: [{ hub: 'Delivered to Customer', note: `Hand-delivered · OTP ${entered} verified`, time: nowTime }, ...prevLogs],
    });
  };

  const handleSubmitStaffIssue = (e) => {
    e.preventDefault();
    if (!issueDraft.message.trim()) return;
    const nowMs = Date.now();
    const issueObj = {
      id: `ISS-${nowMs}`,
      senderUid: user?.uid || 'staff',
      senderName: user?.name || roleDisplayName(userRole),
      senderEmail: user?.email || '',
      senderRole: ['super_admin', 'admin', 'courier', 'delivery'].includes(userRole) ? userRole : 'courier',
      orderId: issueDraft.orderId.trim(),
      category: issueDraft.category,
      priority: issueDraft.priority || 'urgent',
      message: issueDraft.message.trim(),
      status: 'open',
      adminReply: '',
      createdAt: new Date().toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
      createdAtMs: nowMs,
    };
    onCreateStaffIssue?.(issueObj);
    setIssueDraft({ orderId: '', category: ISSUE_CATEGORIES[0], priority: 'urgent', message: '' });
  };

  // Pick top 5 role-specific tabs for the Floating Mobile Bottom Dock!
  const mobileDockTabs = useMemo(() => {
    const preferredOrder =
      resolvedPortalKey === 'courier'
        ? ['courier', 'scanner', 'issues']
        : resolvedPortalKey === 'delivery'
        ? ['delivery', 'scanner', 'issues']
        : resolvedPortalKey === 'scanner'
        ? ['scanner', 'courier', 'delivery', 'issues']
        : ['overview', 'inventory', 'orders', 'customers', 'issues'];
    return preferredOrder
      .filter((id) => allowedTabs.includes(id))
      .map((id) => ALL_TABS.find((t) => t.id === id))
      .filter(Boolean);
  }, [resolvedPortalKey, allowedTabs]);

  // CREDENTIAL LOCK SCREEN
  if (!hasAccess) {
    const titleMap = {
      superadmin: 'Super Admin Command Login',
      admin: 'Store Admin Operations Login',
      courier: 'Courier Hub Login',
      delivery: 'Delivery Boy Login',
      scanner: 'Parcel Scanner Login',
    };

    return (
      <motion.div className="fullpage-overlay exec-lock-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="exec-lock-card">
          <button type="button" className="fp-back-btn" onClick={onGoHome} style={{ marginBottom: 18 }}>
            <ArrowLeft size={15} /> Back to Storefront
          </button>
          <div className="alc-head">
            <span className="alc-icon exec-icon-gold"><Lock size={20} /></span>
            <div>
              <small>PRIVATE STAFF PORTAL · /{initialPortal}</small>
              <h2>{titleMap[initialPortal] || 'Staff Sign In'}</h2>
            </div>
          </div>
          <p className="alc-sub">
            Sign in with your authorized account to unlock role-specific Kaavya Silks operations.
          </p>

          {user && !hasAccess && (
            <div className="alc-err" style={{ marginBottom: 14 }}>
              Signed in as <strong>{user.email}</strong> ({roleDisplayName(user.role)}), which does not have access to <code>/{initialPortal}</code>.
            </div>
          )}

          <form className="auth-clean-form" onSubmit={handleStaffLogin}>
            <div className="acf-group">
              <label>Staff Email</label>
              <div className="acf-input">
                <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="Enter authorized staff email" />
              </div>
            </div>
            <div className="acf-group">
              <label>Password</label>
              <div className="acf-input">
                <input type="password" required value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="Enter staff password" />
              </div>
            </div>
            {loginError && (
              <div className="alc-err" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={15} />
                <span>{loginError}</span>
              </div>
            )}
            <button type="submit" className="auth-primary-btn" disabled={signingIn}>
              <Shield size={16} />
              <span>{signingIn ? 'Verifying Credentials…' : `Continue to /${initialPortal}`}</span>
            </button>
          </form>
        </div>
      </motion.div>
    );
  }

  // SECRET CODE GATE (8362 / 705277 / Custom Staff Code)
  if (hasAccess && !pinVerified) {
    return (
      <motion.div className="fullpage-overlay exec-lock-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="exec-lock-card exec-pin-card">
          <button type="button" className="fp-back-btn" onClick={onGoHome} style={{ marginBottom: 16 }}>
            <ArrowLeft size={15} /> Back to Storefront
          </button>
          <div className="alc-head">
            <span className={`alc-icon ${pinStage === 'success' ? 'exec-icon-ok' : pinStage === 'error' ? 'exec-icon-err' : 'exec-icon-gold'}`}>
              {pinStage === 'success' ? <Check size={20} /> : <Shield size={20} />}
            </span>
            <div>
              <small>SECRET ACCESS CODE · /{resolvedPortalKey}</small>
              <h2>Enter Staff Secret Code</h2>
            </div>
          </div>
          <p className="alc-sub">
            Signed in as <strong>{user?.email}</strong> ({roleDisplayName(user?.role)}). Enter your 4-digit or 6-digit secret code to load your role menu.
          </p>

          <motion.form
            onSubmit={handleSecretCodeSubmit}
            animate={pinStage === 'error' ? { x: [0, -10, 10, -7, 7, 0] } : pinStage === 'success' ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 0.4 }}
            style={{ margin: '18px 0 14px', display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              required
              placeholder="Enter 4-digit or 6-digit secret code"
              value={secretCodeInput}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                setSecretCodeInput(digits);
                if (MASTER_SECRET_CODES.includes(digits)) {
                  setPinStage('success');
                  try { sessionStorage.setItem('kaavya_exec_pin_ok', '1'); } catch {}
                  setTimeout(() => { setPinVerified(true); setPinStage('entry'); }, 400);
                }
              }}
              className={`v14-secret-code-input ${pinStage === 'error' ? 'has-err' : ''}`}
              aria-label="Staff Secret Code"
            />
            <button type="submit" className="auth-primary-btn">
              <Lock size={15} />
              <span>Unlock /{resolvedPortalKey}</span>
            </button>
          </motion.form>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: 'var(--ink-muted)' }}>
            <span>
              {pinStage === 'error'
                ? 'Incorrect secret code — please try again'
                : pinStage === 'success'
                ? 'Code Verified ✓ Loading Workspace…'
                : 'Enter authorized 4-digit or 6-digit code'}
            </span>
            <button type="button" className="foc-action-btn" onClick={onStaffSignOut}>
              Switch Account
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  const portalHeadingMap = {
    superadmin: 'SUPER ADMIN OS',
    admin: 'STORE ADMIN OS',
    courier: 'COURIER HUB',
    delivery: 'DELIVERY PARTNER',
    scanner: 'PARCEL SCANNER',
  };

  return (
    <motion.div
      className="fullpage-overlay exec-os-shell v15-exec-responsive"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.22 }}
    >
      {/* REAL-TIME COURIER / DELIVERY ISSUE POPUP FOR SUPER ADMIN & STORE ADMIN! */}
      <AnimatePresence>
        {popupIssue && isAdminOrSuper && (
          <motion.div
            className="v15-live-issue-popup"
            initial={{ opacity: 0, y: -32, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24, scale: 0.96 }}
            role="alert"
          >
            <div className="vlip-icon"><Bell size={18} /></div>
            <div className="vlip-body">
              <small>NEW {String(popupIssue.senderRole || 'STAFF').toUpperCase()} ALERT {popupIssue.orderId ? `· ${popupIssue.orderId}` : ''}</small>
              <strong>{popupIssue.category}</strong>
              <p>{popupIssue.senderName}: &ldquo;{popupIssue.message}&rdquo;</p>
            </div>
            <div className="vlip-actions">
              <button
                type="button"
                className="vlip-reply-btn"
                onClick={() => {
                  setTab('issues');
                  setPopupIssue(null);
                }}
              >
                Reply Now
              </button>
              <button type="button" className="vlip-dismiss" onClick={() => setPopupIssue(null)} aria-label="Dismiss">
                <X size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE-FRIENDLY EXECUTIVE TOP HEADER */}
      <header className="exec-topbar v15-exec-topbar">
        <div className="exec-topbar-inner">
          <div className="exec-tb-left">
            <button type="button" className="exec-ghost-btn" onClick={onGoHome} aria-label="Storefront">
              <ArrowLeft size={15} />
              <span className="sn-hide-xs">Store</span>
            </button>
            <div className="exec-brand-tag">
              <strong className="v15-live-brand-row">
                <span>KAAVYA · {portalHeadingMap[resolvedPortalKey] || 'OPS'}</span>
                <em className="v15-live-sync-dot">LIVE</em>
              </strong>
              <small>{roleDisplayName(user?.role)} · {user?.email}</small>
            </div>
          </div>

          <div className="exec-tb-right">
            {analytics.openIssues > 0 && allowedTabs.includes('issues') && (
              <button type="button" className="exec-alert-chip" onClick={() => setTab('issues')}>
                <Bell size={13} /> <span>{analytics.openIssues}</span>
              </button>
            )}
            <button type="button" className="exec-ghost-btn" onClick={onStaffSignOut}>
              <LogOut size={14} />
              <span className="sn-hide-xs">Sign Out</span>
            </button>
          </div>
        </div>

        {/* MOBILE HORIZONTAL ROLE MENU BAR (Always Smoothly Scrollable on Phone!) */}
        <div className="v15-exec-mobile-rail" role="tablist" aria-label="Portal Sections">
          {ALL_TABS.filter((t) => allowedTabs.includes(t.id)).map((t) => {
            const Icon = t.icon;
            const badge =
              t.id === 'issues' && analytics.openIssues > 0
                ? analytics.openIssues
                : t.id === 'orders' && analytics.activeOrders > 0
                ? analytics.activeOrders
                : t.id === 'customers'
                ? customerDirectory.length
                : null;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`v15-emr-pill ${tab === t.id ? 'is-active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <Icon size={14} />
                <span>{t.label}</span>
                {badge !== null && <em>{badge}</em>}
              </button>
            );
          })}
        </div>
      </header>

      <div className="exec-layout v15-exec-layout">
        {/* DESKTOP SIDEBAR */}
        <aside className="exec-sidebar v15-exec-desktop-sidebar">
          <div className="exec-side-group">
            {ALL_TABS.filter((t) => allowedTabs.includes(t.id)).map((t) => {
              const Icon = t.icon;
              const badge =
                t.id === 'issues' && analytics.openIssues > 0
                  ? analytics.openIssues
                  : t.id === 'errors' && analytics.openErrors > 0
                  ? analytics.openErrors
                  : t.id === 'orders' && analytics.activeOrders > 0
                  ? analytics.activeOrders
                  : t.id === 'customers'
                  ? customerDirectory.length
                  : null;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`exec-nav-item ${tab === t.id ? 'is-active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  <Icon size={16} />
                  <span>{t.fullLabel}</span>
                  {badge !== null && <em className="exec-nav-badge">{badge}</em>}
                </button>
              );
            })}
          </div>

          {isAdminOrSuper && (
            <div className="exec-side-urls">
              <small>SWITCH ROLE WORKSPACE</small>
              <div className="exec-url-list">
                {[
                  ...(isSuperAdmin ? [{ label: '/superadmin', path: 'superadmin' }] : []),
                  { label: '/admin', path: 'admin' },
                  { label: '/courier', path: 'courier' },
                  { label: '/delivery', path: 'delivery' },
                  { label: '/scanner', path: 'scanner' },
                ].map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    className={resolvedPortalKey === r.path ? 'is-current-route' : ''}
                    onClick={() => onNavigatePath(r.path)}
                  >
                    <span>{r.label}</span>
                    <ExternalLink size={11} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* MAIN EXECUTIVE WORKSPACE */}
        <main className="exec-workspace v15-exec-workspace">
          {/* =================================================================
              1. EXECUTIVE OVERVIEW & LIVE TODAY'S PAYMENTS FEED
             ================================================================= */}
          {tab === 'overview' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">LIVE TODAY&apos;S PAYMENTS &amp; STORE OPERATIONS</span>
                  <h1>Executive Command Overview</h1>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {isSuperAdmin && (
                    <div className="v15-role-switch-inline">
                      {['superadmin', 'admin', 'courier', 'delivery', 'scanner'].map((p) => (
                        <button
                          key={p}
                          type="button"
                          className={resolvedPortalKey === p ? 'is-active' : ''}
                          onClick={() => onNavigatePath(p)}
                        >
                          /{p}
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    className="pdp-btn-solid compact-solid"
                    onClick={() =>
                      printDailySalesReportPdf({
                        windowLabel: 'Today & Live Ledger',
                        orders,
                        transactions: todaysPaymentsList.length ? todaysPaymentsList : filteredTxns,
                      })
                    }
                  >
                    <Printer size={14} /> Sales PDF
                  </button>
                </div>
              </div>

              {/* TODAY'S LIVE PAYMENTS KPI STRIP */}
              <div className="exec-rev-strip">
                <button
                  type="button"
                  className="exec-kpi accent-wine exec-kpi-clickable"
                  onClick={() => {
                    setTimeWindow('today');
                    setTab('transactions');
                  }}
                >
                  <small>TODAY&apos;S TOTAL PAYMENTS →</small>
                  <strong>₹{analytics.todayRev.toLocaleString('en-IN')}</strong>
                  <span>Online ₹{analytics.todayOnlineRev.toLocaleString('en-IN')} · COD ₹{analytics.todayCodRev.toLocaleString('en-IN')}</span>
                </button>
                <button
                  type="button"
                  className="exec-kpi exec-kpi-clickable"
                  onClick={() => setTab('orders')}
                >
                  <small>ACTIVE ORDERS →</small>
                  <strong>{analytics.activeOrders} Live</strong>
                  <span>{analytics.deliveredOrders} delivered · {analytics.returnRequests} return req</span>
                </button>
                <button
                  type="button"
                  className="exec-kpi exec-kpi-clickable"
                  onClick={() => setTab('customers')}
                >
                  <small>REGISTERED CUSTOMERS →</small>
                  <strong>{customerDirectory.length}</strong>
                  <span>Search by email, inspect orders &amp; cart</span>
                </button>
                <button
                  type="button"
                  className={`exec-kpi exec-kpi-clickable ${analytics.openIssues > 0 ? 'danger-card' : 'ok-card'}`}
                  onClick={() => setTab('issues')}
                >
                  <small>COURIER &amp; STAFF ALERTS →</small>
                  <strong>{analytics.openIssues} Open</strong>
                  <span>{analytics.lowStockCount} low-stock SKUs need restock</span>
                </button>
              </div>

              {/* LIVE TODAY'S PAYMENTS FEED RIGHT ON THE OVERVIEW! */}
              <div className="exec-card">
                <div className="v15-card-head-row">
                  <div>
                    <span className="exec-eyebrow">LIVE STREAM</span>
                    <h3 style={{ marginBottom: 0 }}>Today&apos;s Incoming Payments ({todaysPaymentsList.length})</h3>
                  </div>
                  <button
                    type="button"
                    className="foc-action-btn"
                    onClick={() => {
                      setTimeWindow('today');
                      setTab('transactions');
                    }}
                  >
                    Full Ledger →
                  </button>
                </div>

                {todaysPaymentsList.length === 0 ? (
                  <div className="admin-empty-box" style={{ marginTop: 12 }}>
                    No payments recorded yet today. New UPI, Card, and Cash on Delivery orders appear here instantly!
                  </div>
                ) : (
                  <div className="v15-today-pay-list">
                    {todaysPaymentsList.slice(0, 8).map((p) => (
                      <div key={p.id} className="v15-today-pay-row">
                        <div className="vtpr-left">
                          <strong>{p.customer || 'Customer'}</strong>
                          <small>{p.orderId} · {p.method} · {p.timestamp}</small>
                        </div>
                        <div className="vtpr-right">
                          <strong>₹{Number(p.amount || 0).toLocaleString('en-IN')}</strong>
                          <span className={`at-status-pill ${String(p.status).includes('Captured') || String(p.status).includes('Collected') ? 'ok' : String(p.status).includes('Fail') ? 'oos' : 'low'}`}>
                            {p.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="exec-two-col">
                <div className="exec-card v15-premium-analytics-card">
                  <span className="exec-eyebrow">LIVE PAYMENT CHANNEL SPLIT</span>
                  <h3>Revenue Breakdown &amp; Gateway Health</h3>
                  {(() => {
                    const totalToday = Math.max(1, analytics.todayOnlineRev + analytics.todayCodRev);
                    const onlinePct = Math.round((analytics.todayOnlineRev / totalToday) * 100);
                    const codPct = 100 - onlinePct;
                    return (
                      <div className="v15-rev-visual">
                        <div className="v15-rv-bar">
                          <div className="v15-rv-online" style={{ width: `${Math.max(4, onlinePct)}%` }} />
                          <div className="v15-rv-cod" style={{ width: `${Math.max(4, codPct)}%` }} />
                        </div>
                        <div className="v15-rv-legend">
                          <span><i className="dot-online" /> Online: ₹{analytics.todayOnlineRev.toLocaleString('en-IN')} ({onlinePct}%)</span>
                          <span><i className="dot-cod" /> COD: ₹{analytics.todayCodRev.toLocaleString('en-IN')} ({codPct}%)</span>
                        </div>
                      </div>
                    );
                  })()}
                  <div className="admin-env-list" style={{ marginTop: 12 }}>
                    <div><span>Bank Settled Total</span><b className="ok">₹{analytics.settledToBank.toLocaleString('en-IN')}</b></div>
                    <div><span>Pending T+2 Payout</span><b className="demo">₹{analytics.pendingRazorpay.toLocaleString('en-IN')}</b></div>
                    <div><span>Payment Gateway</span><b className={hasLiveRazorpayKey() ? 'ok' : 'demo'}>{isLiveModeKey() ? 'LIVE Active' : 'Active'}</b></div>
                    <div><span>Email OTP &amp; Cloud Sync</span><b className={hasFirebaseConfig() && hasRealEmailOtpConfig() ? 'ok' : 'demo'}>Online &amp; Synced</b></div>
                  </div>
                </div>

                <div className="exec-card">
                  <h3>Quick Staff Operations</h3>
                  <div className="admin-quick-btns">
                    <button type="button" className="pdp-btn-outline compact-outline" onClick={() => { setOnlyLowStock(true); setTab('inventory'); }}>
                      Restock Low Stock ({analytics.lowStockCount})
                    </button>
                    <button type="button" className="pdp-btn-outline compact-outline" onClick={() => setTab('customers')}>
                      Search Customers ({customerDirectory.length})
                    </button>
                    <button type="button" className="pdp-btn-outline compact-outline" onClick={() => setTab('scanner')}>
                      Open QR / Order Scanner
                    </button>
                    <button type="button" className="pdp-btn-outline compact-outline" onClick={() => setTab('issues')}>
                      Courier &amp; Delivery Inbox ({analytics.openIssues})
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =================================================================
              2. PRODUCTS, PRICING & INSTANT STOCK RESTOCK (+1 / +5 / +10!)
             ================================================================= */}
          {tab === 'inventory' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">LIVE CATALOG &amp; INSTANT RESTOCK · NO MINIMUM PRICE LIMIT</span>
                  <h1>Products &amp; Stock ({filteredCatalog.length})</h1>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`foc-action-btn ${onlyLowStock ? 'danger solid' : ''}`}
                    onClick={() => setOnlyLowStock((v) => !v)}
                  >
                    <AlertTriangle size={14} /> {onlyLowStock ? 'Showing Low Stock ✓' : `Low Stock Only (${analytics.lowStockCount})`}
                  </button>
                  <button type="button" className="pdp-btn-solid compact-solid" onClick={() => setAddingProd((v) => !v)}>
                    <Plus size={15} /> <span>{addingProd ? 'Close Form' : 'Add Product'}</span>
                  </button>
                </div>
              </div>

              {addingProd && (
                <form className="exec-card exec-form-card" onSubmit={handleCreateProduct}>
                  <h3>Add New Product (Syncs Live Instantly)</h3>
                  <div className="admin-upload-row">
                    <img src={newProd.img} alt="Preview" className="admin-upload-preview" />
                    <label className="admin-upload-btn">
                      <Upload size={15} />
                      <span>{uploadingPhoto ? 'Uploading…' : 'Upload Photo'}</span>
                      <input type="file" accept="image/*" hidden onChange={(e) => handleUploadImage(e.target.files?.[0], (url) => setNewProd((p) => ({ ...p, img: url })))} />
                    </label>
                  </div>
                  <div className="addr-two-col">
                    <input type="text" required placeholder="Product Title" value={newProd.name} onChange={(e) => setNewProd((p) => ({ ...p, name: e.target.value }))} />
                    <LuxurySelect
                      label="Product Category"
                      value={newProd.category}
                      options={PRODUCT_CATEGORIES}
                      onChange={(val) => setNewProd((p) => ({ ...p, category: val }))}
                    />
                  </div>
                  <div className="addr-three-col">
                    <input type="number" step="0.01" min="0.01" required placeholder="Price INR" value={newProd.price} onChange={(e) => setNewProd((p) => ({ ...p, price: e.target.value }))} />
                    <input type="number" step="0.01" min="0.01" required placeholder="MRP INR" value={newProd.mrp} onChange={(e) => setNewProd((p) => ({ ...p, mrp: e.target.value }))} />
                    <input type="number" min="0" required placeholder="Initial Stock Qty" value={newProd.stock} onChange={(e) => setNewProd((p) => ({ ...p, stock: e.target.value }))} />
                  </div>
                  <input type="text" placeholder="Full Product Description" value={newProd.note} onChange={(e) => setNewProd((p) => ({ ...p, note: e.target.value }))} />
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
                    <input type="checkbox" checked={newProd.superDeal} onChange={(e) => setNewProd((p) => ({ ...p, superDeal: e.target.checked }))} />
                    Feature in Today&apos;s Super Deals strip
                  </label>
                  <button type="submit" className="pdp-btn-solid compact-solid"><Check size={15} /> Publish Product Live</button>
                </form>
              )}

              <div className="exec-search-box">
                <Search size={15} />
                <input type="text" value={invSearch} onChange={(e) => setInvSearch(e.target.value)} placeholder="Search saree, churidar, kurti, price, or SKU…" />
              </div>

              {/* RESPONSIVE PRODUCT CARDS / GRID (Works Cleanly on Both 390px Mobile & Desktop!) */}
              <div className="v15-inv-cards-grid">
                {filteredCatalog.map((item) => {
                  const qty = stockMap[item.id] ?? item.defaultStock ?? 8;
                  const isLow = qty <= 4;
                  return (
                    <div key={item.id} className={`v15-inv-card ${isLow ? 'is-low-stock' : ''}`}>
                      <div className="vic-top">
                        <img src={item.img} alt={item.name} loading="lazy" />
                        <div className="vic-info">
                          <small>{item.category} · {item.sku}</small>
                          <strong>{item.name}</strong>
                          <div className="vic-price-line">
                            <b>₹{Number(item.price).toLocaleString('en-IN')}</b>
                            {item.mrp && <del>₹{Number(item.mrp).toLocaleString('en-IN')}</del>}
                            <span className={`at-status-pill ${qty === 0 ? 'oos' : isLow ? 'low' : 'ok'}`}>
                              {qty === 0 ? 'Out of Stock' : isLow ? `Low: ${qty} left` : `${qty} in stock`}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="vic-controls">
                        <div className="vic-restock-group" aria-label="Quick stock adjustment">
                          <button type="button" onClick={() => onAdjustStock(item.id, -1)}>−1</button>
                          <b>{qty}</b>
                          <button type="button" onClick={() => onAdjustStock(item.id, 1)}>+1</button>
                          <button type="button" className="vic-boost" onClick={() => onAdjustStock(item.id, 5)}>+5</button>
                          <button type="button" className="vic-boost" onClick={() => onAdjustStock(item.id, 10)}>+10</button>
                        </div>
                        <button
                          type="button"
                          className="foc-action-btn"
                          onClick={() =>
                            setEditingProd({
                              ...item,
                              price: String(item.price),
                              mrp: String(item.mrp || item.price),
                              stock: String(qty),
                            })
                          }
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =================================================================
              3. ORDERS, RETURNS & SUPER ADMIN ORDER HISTORY DELETE
             ================================================================= */}
          {tab === 'orders' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">FULFILLMENT · LIVE CUSTOMER ALERTS · RETURNS</span>
                  <h1>Orders &amp; History ({filteredOrders.length})</h1>
                </div>
                {isSuperAdmin && orders.length > 0 && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    {!confirmClearAllOrders ? (
                      <button
                        type="button"
                        className="foc-action-btn danger"
                        onClick={() => setConfirmClearAllOrders(true)}
                      >
                        <Trash2 size={14} /> Clear All Order History
                      </button>
                    ) : (
                      <div className="v15-confirm-strip">
                        <span>Delete ALL {orders.length} orders permanently?</span>
                        <button
                          type="button"
                          className="foc-action-btn danger solid"
                          onClick={() => {
                            onDeleteAllOrders?.(orders);
                            setConfirmClearAllOrders(false);
                          }}
                        >
                          Confirm Delete All
                        </button>
                        <button type="button" className="foc-action-btn" onClick={() => setConfirmClearAllOrders(false)}>
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="exec-search-box">
                <Search size={15} />
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search by Order ID, Customer Email, Name, Phone, City, or AWB…"
                />
              </div>

              {filteredOrders.length === 0 ? (
                <div className="admin-empty-box">No orders match your search yet.</div>
              ) : (
                <div className="admin-orders-stack">
                  {filteredOrders.map((ord) => {
                    const st = ord.statusStage ?? 0;
                    const cancelled = ord.status === 'cancelled';
                    return (
                      <div className="exec-card" key={ord.id}>
                        <div className="aor-top">
                          <div>
                            <span className="order-id-chip">{ord.id}</span>
                            <strong>{ord.address?.fullName || ord.userName} ({ord.userEmail}) · {ord.address?.city}</strong>
                            <small>{ord.createdAt} · {ord.paymentMethod} · ₹{Number(ord.total || 0).toLocaleString('en-IN')} · OTP: <b>{ord.deliveryOtp}</b></small>
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                            <span className={`at-status-pill ${cancelled ? 'oos' : st >= 4 ? 'ok' : 'low'}`}>
                              {cancelled ? 'Cancelled' : STAGE_LABELS[st] || 'Processing'}
                            </span>
                            {ord.returnStatus && <span className="at-status-pill oos">Return: {ord.returnStatus}</span>}
                          </div>
                        </div>

                        <div className="aor-items" style={{ margin: '10px 0' }}>
                          {(ord.items || []).map((it, i) => <span key={i}>{it.qty || 1}× {it.name}</span>)}
                        </div>

                        <div className="exec-msg-row">
                          <MessageSquare size={15} />
                          <input
                            type="text"
                            placeholder="Push live delivery update to customer's Orders screen…"
                            value={msgDrafts[ord.id] ?? ord.adminMessage ?? ''}
                            onChange={(e) => setMsgDrafts((m) => ({ ...m, [ord.id]: e.target.value }))}
                          />
                          <button
                            type="button"
                            className="foc-action-btn"
                            onClick={() => onUpdateOrder(ord.id, { adminMessage: (msgDrafts[ord.id] ?? '').trim() })}
                          >
                            Push
                          </button>
                        </div>

                        <div className="aor-actions" style={{ marginTop: 12 }}>
                          {!cancelled && st < 4 && (
                            <button
                              type="button"
                              className="pdp-btn-solid compact-solid"
                              onClick={() => onUpdateOrder(ord.id, { statusStage: Math.min(4, st + 1) })}
                            >
                              Advance → {STAGE_LABELS[Math.min(4, st + 1)]}
                            </button>
                          )}
                          {ord.returnStatus === 'Requested' && (
                            <button
                              type="button"
                              className="foc-action-btn danger solid"
                              onClick={() => onUpdateOrder(ord.id, { returnStatus: 'Pickup Scheduled' })}
                            >
                              Approve Return Pickup
                            </button>
                          )}
                          {ord.returnStatus === 'Pickup Scheduled' && (
                            <button
                              type="button"
                              className="foc-action-btn"
                              onClick={() => onUpdateOrder(ord.id, { returnStatus: 'Refunded' })}
                            >
                              Mark Refunded ✓
                            </button>
                          )}
                          <button type="button" className="foc-action-btn" onClick={() => setPackingOrder(ord)}>
                            <Printer size={14} /> Packing Slip
                          </button>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              className="foc-action-btn danger"
                              onClick={() => onDeleteOrder?.(ord.id)}
                            >
                              <Trash2 size={14} /> Delete Order
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              4. CUSTOMERS DIRECTORY & DEEP INSPECTOR (EMAIL SEARCH, ORDERS, CART!)
             ================================================================= */}
          {tab === 'customers' && isAdminOrSuper && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">LIVE CUSTOMER CRM · INSPECT ORDERS, ADDRESSES &amp; CARTS</span>
                  <h1>Customers Directory ({customerDirectory.length} Total)</h1>
                </div>
              </div>

              <div className="exec-search-box">
                <Search size={15} />
                <input
                  type="text"
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  placeholder="Search customer by Email ID, Full Name, Mobile Phone, or UID…"
                />
              </div>

              {filteredCustomers.length === 0 ? (
                <div className="admin-empty-box">No customers match &ldquo;{customerSearch}&rdquo;.</div>
              ) : (
                <div className="v15-customers-grid">
                  {filteredCustomers.map((c) => (
                    <div
                      key={c.uid || c.email}
                      className="v15-customer-card"
                      onClick={() => openCustomerInspector(c, 'profile')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && openCustomerInspector(c, 'profile')}
                    >
                      <div className="vcc-head">
                        <div className="vcc-avatar">
                          {c.avatarUrl ? <img src={c.avatarUrl} alt={c.name} /> : <span>{(c.name || 'C')[0].toUpperCase()}</span>}
                        </div>
                        <div className="vcc-title">
                          <strong>{c.name || 'Kaavya Member'}</strong>
                          <small>{c.email || 'No email'}</small>
                        </div>
                        <span className={`at-status-pill ${c.role === 'user' || !c.role ? 'ok' : 'low'}`}>
                          {roleDisplayName(c.role || 'user')}
                        </span>
                      </div>

                      <div className="v15-uid-pill-row">
                        <span className="v15-uid-chip">UID: {String(c.uid || '').slice(0, 18)}{String(c.uid || '').length > 18 ? '…' : ''}</span>
                        <span className="v15-uid-edit-hint"><Edit3 size={11} /> Manage Live</span>
                      </div>

                      <div className="vcc-metrics">
                        <div><small>ORDERS</small><strong>{c.orderCount}</strong></div>
                        <div><small>TOTAL SPENT</small><strong>₹{Number(c.totalSpend || 0).toLocaleString('en-IN')}</strong></div>
                        <div><small>IN BAG</small><strong>{Array.isArray(c.bag) ? c.bag.length : 0}</strong></div>
                      </div>

                      <div className="vcc-foot">
                        <span>{c.phone || 'Tap to add phone / address'}</span>
                        <b>Edit Profile, Orders &amp; Bag →</b>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              5. COURIER & DELIVERY LIVE ISSUE ALERTS + ADMIN REPLIES
             ================================================================= */}
          {tab === 'issues' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">REAL-TIME STAFF COMMUNICATION · LIVE POPUP ALERTS</span>
                  <h1>
                    {isAdminOrSuper
                      ? `Courier & Delivery Alerts (${analytics.openIssues} Open)`
                      : 'Report Issue / Message Super Admin'}
                  </h1>
                </div>
              </div>

              {/* Staff / Courier / Delivery Issue Composer */}
              <form className="exec-card exec-form-card" onSubmit={handleSubmitStaffIssue}>
                <h3>
                  {isAdminOrSuper
                    ? 'Post Urgent Operations Note / Dispatch Broadcast'
                    : 'Send Live Alert to Super Admin (Pops Up Instantly!)'}
                </h3>
                <div className="addr-two-col">
                  <LuxurySelect
                    label="Select Issue Category"
                    value={issueDraft.category}
                    options={ISSUE_CATEGORIES}
                    onChange={(val) => setIssueDraft((d) => ({ ...d, category: val }))}
                  />
                  <input
                    type="text"
                    placeholder="Order ID (optional, e.g. KAV-2026-...)"
                    value={issueDraft.orderId}
                    onChange={(e) => setIssueDraft((d) => ({ ...d, orderId: e.target.value }))}
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe the exact issue (e.g. Customer asked to clear order history / Phone unreachable at doorstep / Hub address clarification)…"
                  value={issueDraft.message}
                  onChange={(e) => setIssueDraft((d) => ({ ...d, message: e.target.value }))}
                />
                <button type="submit" className="pdp-btn-solid compact-solid">
                  <Send size={14} /> Send Live Alert Now
                </button>
              </form>

              {/* Live Thread Feed */}
              {(staffIssues || []).length === 0 ? (
                <div className="admin-empty-box">
                  No courier or delivery alerts yet. Any issue reported from /courier or /delivery pops up here in real time!
                </div>
              ) : (
                <div className="admin-orders-stack">
                  {staffIssues.map((iss) => (
                    <div key={iss.id} className={`exec-card v15-issue-card ${iss.status === 'open' ? 'is-open-alert' : ''}`}>
                      <div className="aor-top">
                        <div>
                          <span className={`at-status-pill ${iss.status === 'resolved' ? 'ok' : iss.status === 'acknowledged' ? 'low' : 'oos'}`}>
                            {iss.status === 'resolved' ? 'Resolved ✓' : iss.status === 'acknowledged' ? 'In Progress' : 'OPEN ALERT'}
                          </span>
                          <strong style={{ marginTop: 6 }}>{iss.category} {iss.orderId ? `· ${iss.orderId}` : ''}</strong>
                          <small>From: {iss.senderName} ({roleDisplayName(iss.senderRole)}) · {iss.createdAt}</small>
                        </div>
                      </div>

                      <p className="v15-issue-msg">{iss.message}</p>

                      {iss.adminReply && (
                        <div className="v15-admin-reply-box">
                          <strong>Super Admin Reply:</strong> {iss.adminReply}
                        </div>
                      )}

                      {isAdminOrSuper && iss.status !== 'resolved' && (
                        <div className="exec-msg-row" style={{ marginTop: 10 }}>
                          <MessageSquare size={15} />
                          <input
                            type="text"
                            placeholder="Type direct fix / instructions back to courier or delivery executive…"
                            value={replyDrafts[iss.id] ?? iss.adminReply ?? ''}
                            onChange={(e) => setReplyDrafts((r) => ({ ...r, [iss.id]: e.target.value }))}
                          />
                          <button
                            type="button"
                            className="foc-action-btn"
                            onClick={() =>
                              onUpdateStaffIssue?.(iss.id, {
                                status: 'acknowledged',
                                adminReply: (replyDrafts[iss.id] ?? '').trim() || 'Received — fixing right now.',
                              })
                            }
                          >
                            Reply
                          </button>
                          <button
                            type="button"
                            className="pdp-btn-solid compact-solid"
                            onClick={() =>
                              onUpdateStaffIssue?.(iss.id, {
                                status: 'resolved',
                                adminReply: (replyDrafts[iss.id] ?? iss.adminReply ?? '').trim() || 'Resolved by Super Admin ✓',
                                resolvedBy: user?.email || 'Super Admin',
                                resolvedAt: new Date().toISOString(),
                              })
                            }
                          >
                            <Check size={13} /> Resolve
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              6. DEDICATED MOBILE-FIRST QR / ORDER BARCODE SCANNER (/scanner)
             ================================================================= */}
          {tab === 'scanner' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">INSTANT PARCEL LOOKUP · HUB CHECKPOINT &amp; DOORSTEP OTP</span>
                  <h1>QR &amp; Order Barcode Scanner</h1>
                </div>
                <button type="button" className="pdp-btn-solid compact-solid" onClick={handleStartCameraScanner}>
                  <Camera size={15} /> {cameraActive ? 'Stop Camera' : 'Start Live Camera Scan'}
                </button>
              </div>

              {cameraActive && (
                <div className="v15-scanner-camera-box">
                  <video ref={videoRef} playsInline muted className="v15-scanner-video" />
                  <div className="v15-scanner-reticle" aria-hidden="true" />
                </div>
              )}
              {cameraStatus && <p style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--wine)' }}>{cameraStatus}</p>}

              <div className="exec-search-box">
                <ScanLine size={16} />
                <input
                  type="text"
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  placeholder="Scan or type Order ID (KAV-...), AWB Number, or Customer Phone…"
                />
                {scanQuery && (
                  <button type="button" className="foc-action-btn" onClick={() => setScanQuery('')}>Clear</button>
                )}
              </div>

              {/* Quick tap recent active orders if staff wants 1-tap selection */}
              {!scanQuery && orders.filter((o) => o.status !== 'cancelled').length > 0 && (
                <div className="v15-quick-order-chips">
                  <small>RECENT ACTIVE PARCELS (TAP TO LOAD):</small>
                  <div>
                    {orders.filter((o) => o.status !== 'cancelled').slice(0, 6).map((o) => (
                      <button key={o.id} type="button" onClick={() => setScanQuery(o.id)}>
                        {o.id} · {o.address?.city}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {scannedOrder ? (
                <div className="exec-card v15-scanned-order-card">
                  <div className="aor-top">
                    <div>
                      <span className="order-id-chip">{scannedOrder.id}</span>
                      <strong>{scannedOrder.address?.fullName} · {scannedOrder.address?.city} ({scannedOrder.address?.pincode})</strong>
                      <small>{scannedOrder.address?.line1} · Phone: {scannedOrder.address?.phone}</small>
                      <small>₹{Number(scannedOrder.total || 0).toLocaleString('en-IN')} · {scannedOrder.paymentMethod}</small>
                    </div>
                    <span className={`at-status-pill ${(scannedOrder.statusStage ?? 0) >= 4 ? 'ok' : 'low'}`}>
                      {STAGE_LABELS[scannedOrder.statusStage ?? 0] || 'Active'}
                    </span>
                  </div>

                  {/* Courier Hub Scan Buttons */}
                  <div className="exec-scan-pills">
                    {HUB_CHECKPOINTS.map((cp) => (
                      <button key={cp.hub} type="button" className="exec-scan-btn" onClick={() => handleScanCheckpoint(scannedOrder, cp)}>
                        <ScanLine size={13} /> {cp.hub}
                      </button>
                    ))}
                  </div>

                  {/* Delivery OTP Box right inside Scanner */}
                  {(scannedOrder.statusStage ?? 0) < 4 && scannedOrder.status !== 'cancelled' && (
                    <div className="aor-delivery-otp" style={{ marginTop: 14 }}>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="Customer 4-Digit Handover OTP"
                        value={otpInputs[scannedOrder.id] || ''}
                        onChange={(e) => setOtpInputs((p) => ({ ...p, [scannedOrder.id]: e.target.value.replace(/\D/g, '') }))}
                      />
                      <button type="button" className="pdp-btn-solid compact-solid" onClick={() => handleDeliveryVerify(scannedOrder)}>
                        <Check size={14} /> Verify OTP &amp; Deliver
                      </button>
                    </div>
                  )}
                </div>
              ) : scanQuery.trim() ? (
                <div className="admin-empty-box">No parcel found matching &ldquo;{scanQuery}&rdquo;.</div>
              ) : null}
            </div>
          )}

          {/* =================================================================
              7. COURIER HUB SCAN CONSOLE (/courier)
             ================================================================= */}
          {tab === 'courier' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">COURIER DISPATCH HUB · AWB &amp; CHECKPOINT SCANS</span>
                  <h1>Courier Parcels ({orders.filter((o) => o.status !== 'cancelled').length})</h1>
                </div>
                <button type="button" className="foc-action-btn danger" onClick={() => setTab('issues')}>
                  <Bell size={14} /> Report Issue to Admin
                </button>
              </div>

              {orders.filter((o) => o.status !== 'cancelled').length === 0 ? (
                <div className="admin-empty-box">No active parcels waiting for courier hub scanning.</div>
              ) : (
                <div className="admin-orders-stack">
                  {orders
                    .filter((o) => o.status !== 'cancelled')
                    .map((ord) => (
                      <div className="exec-card" key={ord.id}>
                        <div className="aor-top">
                          <div>
                            <span className="order-id-chip">{ord.id}</span>
                            <strong>{ord.address?.fullName} — {ord.address?.city} ({ord.address?.pincode})</strong>
                            <small>Courier: <b>{ord.courierPartner || 'Unassigned'}</b> {ord.awbNumber ? `· AWB: ${ord.awbNumber}` : ''}</small>
                          </div>
                          <LuxurySelect
                            compact
                            label="Assign Courier Partner"
                            value={courierChoice[ord.id] || ord.courierPartner || COURIERS[0]}
                            options={COURIERS}
                            onChange={(val) => setCourierChoice((p) => ({ ...p, [ord.id]: val }))}
                          />
                        </div>

                        <div className="exec-scan-pills">
                          {HUB_CHECKPOINTS.map((cp) => (
                            <button key={cp.hub} type="button" className="exec-scan-btn" onClick={() => handleScanCheckpoint(ord, cp)}>
                              <ScanLine size={13} /> {cp.hub}
                            </button>
                          ))}
                        </div>

                        <div className="exec-msg-row" style={{ marginTop: 10 }}>
                          <input
                            type="text"
                            placeholder="Custom Hub Checkpoint (e.g. Vellore Katpadi Hub)"
                            value={customScanNote[ord.id] || ''}
                            onChange={(e) => setCustomScanNote((m) => ({ ...m, [ord.id]: e.target.value }))}
                          />
                          <button
                            type="button"
                            className="pdp-btn-solid compact-solid"
                            onClick={() => {
                              const txt = (customScanNote[ord.id] || '').trim();
                              if (!txt) return;
                              handleScanCheckpoint(ord, { hub: txt, note: 'Package scanned at courier checkpoint' });
                              setCustomScanNote((m) => ({ ...m, [ord.id]: '' }));
                            }}
                          >
                            Stamp
                          </button>
                        </div>

                        <div className="aor-actions" style={{ marginTop: 10 }}>
                          <button type="button" className="foc-action-btn" onClick={() => setPackingOrder(ord)}>
                            <Printer size={13} /> Packing Slip
                          </button>
                          <button
                            type="button"
                            className="foc-action-btn danger"
                            onClick={() => {
                              setIssueDraft((d) => ({ ...d, orderId: ord.id }));
                              setTab('issues');
                            }}
                          >
                            <AlertTriangle size={13} /> Flag Order Issue
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              8. DELIVERY BOY FIELD CONSOLE (/delivery) — ONLY DELIVERY TOOLS!
             ================================================================= */}
          {tab === 'delivery' && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">DELIVERY PARTNER CONSOLE · CALL, NAVIGATE &amp; VERIFY 4-DIGIT OTP</span>
                  <h1>My Assigned Deliveries</h1>
                </div>
                <button type="button" className="foc-action-btn danger" onClick={() => setTab('issues')}>
                  <Bell size={14} /> Report Delivery Issue
                </button>
              </div>

              <div className="exec-time-pills">
                {['ALL', ...Array.from(new Set(orders.map((o) => o.deliveryZone || o.address?.city).filter(Boolean)))].map((z) => (
                  <button
                    key={z}
                    type="button"
                    className={deliveryZoneFilter === z ? 'active' : ''}
                    onClick={() => setDeliveryZoneFilter(z)}
                  >
                    {z === 'ALL' ? 'All Zones' : z}
                  </button>
                ))}
              </div>

              {orders.filter((o) => o.status !== 'cancelled' && (deliveryZoneFilter === 'ALL' || (o.deliveryZone || o.address?.city) === deliveryZoneFilter)).length === 0 ? (
                <div className="admin-empty-box">No active deliveries in this zone right now.</div>
              ) : (
                <div className="admin-orders-stack">
                  {orders
                    .filter((o) => o.status !== 'cancelled' && (deliveryZoneFilter === 'ALL' || (o.deliveryZone || o.address?.city) === deliveryZoneFilter))
                    .map((ord) => {
                      const delivered = (ord.statusStage ?? 0) >= 4;
                      const isCod = /cash|cod/i.test(ord.paymentMethod || '');
                      const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${ord.address?.line1 || ''} ${ord.address?.city || ''} ${ord.address?.pincode || ''}`
                      )}`;
                      return (
                        <div className="exec-card" key={ord.id}>
                          <div className="aor-top">
                            <div>
                              <span className="order-id-chip">{ord.id}</span>
                              <strong>{ord.address?.fullName}</strong>
                              <small><MapPin size={12} /> {ord.address?.line1}, {ord.address?.city} — {ord.address?.pincode}</small>
                              <small>
                                {isCod ? (
                                  <b style={{ color: '#b45309' }}>COLLECT COD CASH: ₹{Number(ord.total || 0).toLocaleString('en-IN')}</b>
                                ) : (
                                  <b style={{ color: '#059669' }}>PREPAID ONLINE · ₹0 TO COLLECT</b>
                                )}
                              </small>
                            </div>
                            <span className={`at-status-pill ${delivered ? 'ok' : 'low'}`}>
                              {delivered ? `Delivered · ${ord.deliveredAt || 'Done'}` : 'Out for Handover'}
                            </span>
                          </div>

                          <div className="aor-actions" style={{ marginTop: 10 }}>
                            {ord.address?.phone && (
                              <a href={`tel:${ord.address.phone}`} className="foc-action-btn">
                                <Phone size={13} /> Call Customer
                              </a>
                            )}
                            <a href={mapsUrl} target="_blank" rel="noreferrer" className="foc-action-btn">
                              <Navigation size={13} /> Open Maps
                            </a>
                            <button
                              type="button"
                              className="foc-action-btn danger"
                              onClick={() => {
                                setIssueDraft((d) => ({ ...d, orderId: ord.id, category: 'Address / Phone Unreachable' }));
                                setTab('issues');
                              }}
                            >
                              <AlertTriangle size={13} /> Report Issue
                            </button>
                          </div>

                          {!delivered ? (
                            <div className="aor-delivery-otp" style={{ marginTop: 12 }}>
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={4}
                                placeholder="Enter Customer 4-Digit OTP"
                                value={otpInputs[ord.id] || ''}
                                onChange={(e) => setOtpInputs((p) => ({ ...p, [ord.id]: e.target.value.replace(/\D/g, '') }))}
                              />
                              <button type="button" className="pdp-btn-solid compact-solid" onClick={() => handleDeliveryVerify(ord)}>
                                <Check size={14} /> Verify OTP &amp; Mark Delivered
                              </button>
                            </div>
                          ) : (
                            <div className="aor-delivered-note" style={{ marginTop: 10 }}>
                              <CheckCircle2 size={15} /> Handover OTP verified &amp; synced live!
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              9. BANNERS & DEALS EDITOR
             ================================================================= */}
          {tab === 'offers' && isAdminOrSuper && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">LIVE SHOP SLIDESHOW CONTROL</span>
                  <h1>Banners &amp; Deals ({banners.length})</h1>
                </div>
              </div>

              <div className="exec-card">
                <h3>Active &amp; Paused Shop Banners</h3>
                <div className="admin-orders-stack">
                  {banners.map((b) => {
                    const isEd = editingBannerId === b.id;
                    return (
                      <div key={b.id} className="exec-banner-row">
                        {isEd && bannerDraft ? (
                          <div className="exec-form-card" style={{ width: '100%' }}>
                            <div className="admin-upload-row">
                              <img src={bannerDraft.bgImg} alt="" style={{ width: 96, height: 54, objectFit: 'cover', borderRadius: 10 }} />
                              <label className="admin-upload-btn">
                                <Upload size={14} /> Upload Image
                                <input type="file" accept="image/*" hidden onChange={(e) => handleUploadImage(e.target.files?.[0], (url) => setBannerDraft((d) => ({ ...d, bgImg: url })))} />
                              </label>
                            </div>
                            <div className="addr-two-col">
                              <input type="text" value={bannerDraft.badge} onChange={(e) => setBannerDraft((d) => ({ ...d, badge: e.target.value }))} placeholder="Badge" />
                              <input type="text" value={bannerDraft.cta} onChange={(e) => setBannerDraft((d) => ({ ...d, cta: e.target.value }))} placeholder="Button CTA" />
                            </div>
                            <input type="text" value={bannerDraft.title} onChange={(e) => setBannerDraft((d) => ({ ...d, title: e.target.value }))} placeholder="Headline" />
                            <input type="text" value={bannerDraft.subtitle} onChange={(e) => setBannerDraft((d) => ({ ...d, subtitle: e.target.value }))} placeholder="Subtitle" />
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                className="pdp-btn-solid compact-solid"
                                onClick={() => {
                                  onUpdateBanner(b.id, bannerDraft);
                                  setEditingBannerId(null);
                                  setBannerDraft(null);
                                }}
                              >
                                <Check size={14} /> Save Banner
                              </button>
                              <button type="button" className="foc-action-btn" onClick={() => setEditingBannerId(null)}>Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <img src={b.bgImg || '/media/editorial/login_atelier_hero.webp'} alt="" className="ebr-thumb" />
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <span className="at-sku">{b.badge}</span>
                              <strong>{b.title}</strong>
                              <small style={{ display: 'block', color: 'var(--ink-muted)' }}>{b.subtitle}</small>
                            </div>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button type="button" className="foc-action-btn" onClick={() => { setEditingBannerId(b.id); setBannerDraft({ ...b }); }}>
                                <Edit3 size={13} /> Edit
                              </button>
                              <button type="button" className="foc-action-btn" onClick={() => onToggleBanner(b.id)}>
                                {b.active === false ? 'Enable' : 'Pause'}
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <form
                className="exec-card exec-form-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newBanner.title.trim()) return;
                  onAddBanner({ ...newBanner, id: `bnr-${Date.now()}`, active: true });
                  setNewBanner((p) => ({ ...p, title: '', subtitle: '' }));
                }}
              >
                <h3>Create New Shop Offer Banner</h3>
                <div className="addr-two-col">
                  <input type="text" required placeholder="Badge (e.g. FESTIVE SALE)" value={newBanner.badge} onChange={(e) => setNewBanner((p) => ({ ...p, badge: e.target.value }))} />
                  <input type="text" required placeholder="Button CTA" value={newBanner.cta} onChange={(e) => setNewBanner((p) => ({ ...p, cta: e.target.value }))} />
                </div>
                <input type="text" required placeholder="Headline" value={newBanner.title} onChange={(e) => setNewBanner((p) => ({ ...p, title: e.target.value }))} />
                <input type="text" required placeholder="Subtitle" value={newBanner.subtitle} onChange={(e) => setNewBanner((p) => ({ ...p, subtitle: e.target.value }))} />
                <button type="submit" className="pdp-btn-solid compact-solid"><Plus size={14} /> Publish Banner Live</button>
              </form>
            </div>
          )}

          {/* =================================================================
              10. PAYMENTS & BANK SETTLEMENT LEDGER
             ================================================================= */}
          {tab === 'transactions' && isAdminOrSuper && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">LIVE PAYMENTS · TODAY&apos;S COLLECTIONS &amp; BANK PAYOUTS</span>
                  <h1>
                    Payments Ledger ({filteredTxns.length}) · ₹
                    {filteredTxns.filter((t) => t.status === 'Captured').reduce((s, t) => s + Number(t.amount || 0), 0).toLocaleString('en-IN')}
                  </h1>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <a href="https://dashboard.razorpay.com/app/settlements" target="_blank" rel="noreferrer" className="foc-action-btn">
                    <ExternalLink size={13} /> Settlements
                  </a>
                  <button
                    type="button"
                    className="pdp-btn-solid compact-solid"
                    onClick={() =>
                      printDailySalesReportPdf({
                        windowLabel: TIME_FILTERS.find((f) => f.id === timeWindow)?.label || 'All Time',
                        orders,
                        transactions: filteredTxns,
                      })
                    }
                  >
                    <Printer size={13} /> Sales PDF
                  </button>
                </div>
              </div>

              <div className="exec-time-pills">
                {TIME_FILTERS.map((tf) => (
                  <button key={tf.id} type="button" className={timeWindow === tf.id ? 'active' : ''} onClick={() => setTimeWindow(tf.id)}>
                    {tf.label}
                  </button>
                ))}
              </div>

              <div className="exec-search-box">
                <Search size={15} />
                <input type="text" value={txnSearch} onChange={(e) => setTxnSearch(e.target.value)} placeholder="Search by Payment ID, Customer Name, Email, or Order ID…" />
              </div>

              <div className="v15-txn-cards-stack">
                {filteredTxns.length === 0 ? (
                  <div className="admin-empty-box">No payments recorded in this period yet.</div>
                ) : (
                  filteredTxns.map((t) => (
                    <div key={t.id} className="exec-card v15-txn-card" onClick={() => setSelectedTxn(t)} style={{ cursor: 'pointer' }}>
                      <div className="aor-top">
                        <div>
                          <span className="at-sku">{t.id}</span>
                          <strong>{t.customer} · ₹{Number(t.amount || 0).toLocaleString('en-IN')}</strong>
                          <small>{t.userEmail || t.userId} · {t.method} · {t.timestamp}</small>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                          <span className={`at-status-pill ${t.status === 'Captured' ? 'ok' : t.status === 'Failed' ? 'oos' : 'low'}`}>
                            {t.status}
                          </span>
                          {t.status === 'Captured' && (
                            <button
                              type="button"
                              className={`exec-settle-btn ${t.settledToBank ? 'is-settled' : ''}`}
                              onClick={() =>
                                onUpdateTransaction(t.id, {
                                  settledToBank: !t.settledToBank,
                                  settlementStatus: !t.settledToBank
                                    ? `Settled to Bank ✓ (${new Date().toLocaleDateString('en-IN')})`
                                    : 'Pending T+2 Bank Settlement',
                                })
                              }
                            >
                              <CheckCircle2 size={13} />
                              <span>{t.settledToBank ? 'In Bank ✓' : 'Mark Bank ✓'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* =================================================================
              11. ERRORS & PAYMENT FAILURES
             ================================================================= */}
          {tab === 'errors' && isAdminOrSuper && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">LIVE PAYMENT FAILURES &amp; RUNTIME MONITOR</span>
                  <h1>System Errors ({(systemErrors || []).length})</h1>
                </div>
              </div>
              {(systemErrors || []).length === 0 ? (
                <div className="admin-empty-box">Zero unresolved runtime errors or payment failures!</div>
              ) : (
                <div className="admin-orders-stack">
                  {systemErrors.map((err) => (
                    <div className="exec-card" key={err.id}>
                      <div className="aor-top">
                        <div>
                          <span className={`at-status-pill ${err.resolved ? 'ok' : 'oos'}`}>
                            {err.resolved ? 'Resolved ✓' : err.type || 'ERROR'}
                          </span>
                          <strong style={{ marginTop: 6 }}>{err.message}</strong>
                          <small>{err.timestamp} · {err.userEmail || 'Guest'}</small>
                        </div>
                        {!err.resolved && (
                          <button type="button" className="pdp-btn-solid compact-solid" onClick={() => onResolveError(err.id)}>
                            <Check size={14} /> Resolve
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =================================================================
              12. SUPER ADMIN STAFF, ROLES & SECRET CODES
             ================================================================= */}
          {tab === 'users' && isSuperAdmin && (
            <div className="exec-pane">
              <div className="exec-pane-head">
                <div>
                  <span className="exec-eyebrow">SUPER ADMIN RBAC · ASSIGN ROLE &amp; SECRET ACCESS CODES</span>
                  <h1>Staff &amp; Secret Codes ({registeredUsers.length})</h1>
                </div>
              </div>

              <form
                className="exec-card exec-form-card"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newStaff.name.trim() || !newStaff.email.trim()) return;
                  onAddDirectoryUser({
                    uid: newStaff.staffId.trim() || `staff-${Date.now()}`,
                    staffId: newStaff.staffId.trim() || '',
                    name: newStaff.name.trim(),
                    email: newStaff.email.trim().toLowerCase(),
                    phone: newStaff.phone.trim(),
                    role: newStaff.role,
                    secretCode: (newStaff.secretCode || '8362').replace(/\D/g, '').slice(0, 6) || '8362',
                    status: 'active',
                    createdAt: new Date().toISOString(),
                  });
                  setNewStaff({ name: '', email: '', staffId: '', secretCode: '8362', phone: '', role: 'delivery' });
                }}
              >
                <h3>Add Staff Account (Email, Staff ID, Role &amp; Secret Code)</h3>
                <div className="addr-three-col">
                  <input type="text" required placeholder="Full Name" value={newStaff.name} onChange={(e) => setNewStaff((s) => ({ ...s, name: e.target.value }))} />
                  <input type="email" required placeholder="Staff Email Address" value={newStaff.email} onChange={(e) => setNewStaff((s) => ({ ...s, email: e.target.value }))} />
                  <LuxurySelect
                    label="Select Staff Role"
                    value={newStaff.role}
                    options={[
                      { value: 'delivery', label: 'Delivery Boy', sub: 'Field handover OTP & maps' },
                      { value: 'courier', label: 'Courier Lead', sub: 'Hub checkpoints & parcel scans' },
                      { value: 'admin', label: 'Store Admin', sub: 'Orders, stock & customer care' },
                      { value: 'super_admin', label: 'Super Admin', sub: 'Full executive command' },
                      { value: 'user', label: 'Customer', sub: 'Standard shopper account' },
                    ]}
                    onChange={(val) => setNewStaff((s) => ({ ...s, role: val }))}
                  />
                </div>
                <div className="addr-three-col">
                  <input type="text" placeholder="Staff User ID / Firebase UID" value={newStaff.staffId} onChange={(e) => setNewStaff((s) => ({ ...s, staffId: e.target.value }))} />
                  <input type="text" inputMode="numeric" maxLength={6} placeholder="Secret Code (e.g. 8362 or 705277)" value={newStaff.secretCode} onChange={(e) => setNewStaff((s) => ({ ...s, secretCode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} />
                  <input type="tel" placeholder="Mobile Phone" value={newStaff.phone} onChange={(e) => setNewStaff((s) => ({ ...s, phone: e.target.value }))} />
                </div>
                <button type="submit" className="pdp-btn-solid compact-solid"><Plus size={14} /> Save Staff &amp; Secret Code</button>
              </form>

              <div className="v15-staff-cards-stack">
                {registeredUsers.map((u) => {
                  const isSelf = u.uid === user?.uid;
                  return (
                    <div key={u.uid} className="exec-card v15-staff-card">
                      <div className="aor-top">
                        <div>
                          <strong>{u.name || 'Member'}</strong>
                          <small>{u.email} · UID: {u.uid}</small>
                          {u.secretCode && <small style={{ color: 'var(--wine)', fontWeight: 700 }}>Secret Code: {u.secretCode}</small>}
                        </div>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                          <LuxurySelect
                            compact
                            disabled={isSelf}
                            label={`Role for ${u.name || u.email}`}
                            value={u.role || 'user'}
                            options={[
                              { value: 'user', label: 'Customer' },
                              { value: 'delivery', label: 'Delivery Boy' },
                              { value: 'courier', label: 'Courier Lead' },
                              { value: 'admin', label: 'Store Admin' },
                              { value: 'super_admin', label: 'Super Admin' },
                            ]}
                            onChange={(val) => onUpdateUserRole(u.uid, { role: val })}
                          />
                          <button
                            type="button"
                            disabled={isSelf}
                            className="foc-action-btn"
                            onClick={() => onUpdateUserRole(u.uid, { status: u.status === 'suspended' ? 'active' : 'suspended' })}
                          >
                            {u.status === 'suspended' ? 'Suspended' : 'Active'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MOBILE FLOATING LIQUID GLASS ROLE DOCK (Matches Customer Mobile App Experience!) */}
      <nav className="v15-staff-mobile-dock" aria-label="Staff Quick Navigation">
        {mobileDockTabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          const badge =
            t.id === 'issues' && analytics.openIssues > 0
              ? analytics.openIssues
              : t.id === 'orders' && analytics.activeOrders > 0
              ? analytics.activeOrders
              : null;
          return (
            <button
              key={t.id}
              type="button"
              className={`v15-smd-btn ${active ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span className="v15-smd-icon">
                <Icon size={18} />
                {badge !== null && <b>{badge}</b>}
              </span>
              <small>{t.label}</small>
            </button>
          );
        })}
      </nav>

      {/* FULL LIVE CUSTOMER COMMAND SHEET (EDIT PROFILE, ADDRESSES, ORDERS & BAG IN REAL TIME!) */}
      {liveSelectedCustomer && custDraft && (
        <div className="modal-glass-backdrop" onClick={() => setSelectedCustomer(null)}>
          <div className="invoice-sheet v15-customer-modal v15-customer-command-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-x-btn" onClick={() => setSelectedCustomer(null)} aria-label="Close">
              <X size={18} />
            </button>

            <div className="v15-ccs-hero">
              <div className="vcc-avatar v15-ccs-avatar">
                {liveSelectedCustomer.avatarUrl ? (
                  <img src={liveSelectedCustomer.avatarUrl} alt={liveSelectedCustomer.name} />
                ) : (
                  <span>{(liveSelectedCustomer.name || 'C')[0].toUpperCase()}</span>
                )}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <span className="pdp-region-label">LIVE CUSTOMER COMMAND · REAL-TIME FIRESTORE SYNC</span>
                <h3 style={{ margin: '2px 0' }}>{liveSelectedCustomer.name || 'Customer'}</h3>
                <span className="v15-uid-chip">UID: {liveSelectedCustomer.uid}</span>
              </div>
            </div>

            {/* 4 Clean Sub-Tabs Inside Customer Inspector */}
            <div className="v15-ccs-tabs" role="tablist">
              <button type="button" className={custModalTab === 'profile' ? 'is-active' : ''} onClick={() => setCustModalTab('profile')}>
                Profile &amp; Fix
              </button>
              <button type="button" className={custModalTab === 'addresses' ? 'is-active' : ''} onClick={() => setCustModalTab('addresses')}>
                Addresses ({Array.isArray(liveSelectedCustomer.addresses) ? liveSelectedCustomer.addresses.length : 0})
              </button>
              <button type="button" className={custModalTab === 'orders' ? 'is-active' : ''} onClick={() => setCustModalTab('orders')}>
                Orders ({liveSelectedCustomer.ordersList?.length || 0})
              </button>
              <button type="button" className={custModalTab === 'bag' ? 'is-active' : ''} onClick={() => setCustModalTab('bag')}>
                Bag ({Array.isArray(liveSelectedCustomer.bag) ? liveSelectedCustomer.bag.length : 0})
              </button>
            </div>

            {/* SUB-TAB 1: EDIT CUSTOMER PROFILE LIVE */}
            {custModalTab === 'profile' && (
              <form
                className="exec-form-card"
                style={{ marginTop: 14 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  const patch = {
                    name: custDraft.name.trim() || 'Kaavya Member',
                    email: custDraft.email.trim().toLowerCase(),
                    phone: custDraft.phone.trim(),
                  };
                  if (isSuperAdmin && liveSelectedCustomer.uid !== user?.uid) {
                    patch.role = custDraft.role;
                    patch.status = custDraft.status;
                  }
                  onAdminUpdateCustomer?.(liveSelectedCustomer.uid, patch);
                }}
              >
                <div className="addr-two-col">
                  <label className="pf-field">
                    <span>Full Name</span>
                    <input type="text" required value={custDraft.name} onChange={(e) => setCustDraft((d) => ({ ...d, name: e.target.value }))} />
                  </label>
                  <label className="pf-field">
                    <span>Mobile Phone</span>
                    <input type="tel" value={custDraft.phone} onChange={(e) => setCustDraft((d) => ({ ...d, phone: e.target.value }))} placeholder="+91 98765 43210" />
                  </label>
                </div>
                <label className="pf-field">
                  <span>Email Address</span>
                  <input type="email" required value={custDraft.email} onChange={(e) => setCustDraft((d) => ({ ...d, email: e.target.value }))} />
                </label>

                {isSuperAdmin && liveSelectedCustomer.uid !== user?.uid && (
                  <div className="addr-two-col">
                    <label className="pf-field">
                      <span>Account Role</span>
                      <LuxurySelect
                        label="Account Role"
                        value={custDraft.role}
                        options={[
                          { value: 'user', label: 'Customer' },
                          { value: 'delivery', label: 'Delivery Boy' },
                          { value: 'courier', label: 'Courier Lead' },
                          { value: 'admin', label: 'Store Admin' },
                          { value: 'super_admin', label: 'Super Admin' },
                        ]}
                        onChange={(val) => setCustDraft((d) => ({ ...d, role: val }))}
                      />
                    </label>
                    <label className="pf-field">
                      <span>Account Status</span>
                      <LuxurySelect
                        label="Account Status"
                        value={custDraft.status}
                        options={[
                          { value: 'active', label: 'Active' },
                          { value: 'suspended', label: 'Suspended' },
                        ]}
                        onChange={(val) => setCustDraft((d) => ({ ...d, status: val }))}
                      />
                    </label>
                  </div>
                )}

                <button type="submit" className="pdp-btn-solid compact-solid">
                  <Check size={15} /> Save Customer Profile Live
                </button>
              </form>
            )}

            {/* SUB-TAB 2: EDIT / ADD / DELETE CUSTOMER DELIVERY ADDRESSES LIVE */}
            {custModalTab === 'addresses' && (
              <div className="v15-cm-section" style={{ borderTop: 'none', marginTop: 10 }}>
                <div className="v15-cm-head">
                  <h4><MapPin size={14} /> Saved Delivery Addresses</h4>
                  <button type="button" className="foc-action-btn" onClick={() => setAddingCustAddr((v) => !v)}>
                    <Plus size={13} /> {addingCustAddr ? 'Cancel' : 'Add Address'}
                  </button>
                </div>

                {addingCustAddr && (
                  <form
                    className="exec-form-card"
                    style={{ padding: 12, borderRadius: 12, background: '#faf6ef', marginBottom: 10 }}
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newCustAddr.line1.trim() || !newCustAddr.pincode.trim()) return;
                      const prevAddrs = Array.isArray(liveSelectedCustomer.addresses) ? liveSelectedCustomer.addresses : [];
                      const nextAddrs = [{ ...newCustAddr, id: `addr-${Date.now()}`, isDefault: prevAddrs.length === 0 }, ...prevAddrs];
                      onAdminUpdateCustomer?.(liveSelectedCustomer.uid, { addresses: nextAddrs });
                      setAddingCustAddr(false);
                      setNewCustAddr({ label: 'Home', fullName: liveSelectedCustomer.name || '', phone: liveSelectedCustomer.phone || '', line1: '', city: 'Chennai', state: 'Tamil Nadu', pincode: '' });
                    }}
                  >
                    <div className="addr-two-col">
                      <input type="text" required placeholder="Recipient Name" value={newCustAddr.fullName} onChange={(e) => setNewCustAddr((a) => ({ ...a, fullName: e.target.value }))} />
                      <input type="tel" required placeholder="Phone" value={newCustAddr.phone} onChange={(e) => setNewCustAddr((a) => ({ ...a, phone: e.target.value }))} />
                    </div>
                    <input type="text" required placeholder="Flat / Street / Landmark" value={newCustAddr.line1} onChange={(e) => setNewCustAddr((a) => ({ ...a, line1: e.target.value }))} />
                    <div className="addr-three-col">
                      <input type="text" required placeholder="City" value={newCustAddr.city} onChange={(e) => setNewCustAddr((a) => ({ ...a, city: e.target.value }))} />
                      <input type="text" required placeholder="State" value={newCustAddr.state} onChange={(e) => setNewCustAddr((a) => ({ ...a, state: e.target.value }))} />
                      <input type="text" required maxLength={6} placeholder="Pincode" value={newCustAddr.pincode} onChange={(e) => setNewCustAddr((a) => ({ ...a, pincode: e.target.value.replace(/\D/g, '') }))} />
                    </div>
                    <button type="submit" className="pdp-btn-solid compact-solid"><Check size={14} /> Save New Address Live</button>
                  </form>
                )}

                {(!Array.isArray(liveSelectedCustomer.addresses) || liveSelectedCustomer.addresses.length === 0) ? (
                  <small style={{ color: 'var(--ink-muted)' }}>No saved addresses yet. Use &ldquo;Add Address&rdquo; above to assist this customer.</small>
                ) : (
                  <div className="v15-cm-list" style={{ maxHeight: 280 }}>
                    {liveSelectedCustomer.addresses.map((addr, idx) => (
                      <div key={addr.id || idx} className="v15-cm-order-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                        {editingAddrIdx === idx && addrDraft ? (
                          <div className="exec-form-card">
                            <div className="addr-two-col">
                              <input type="text" value={addrDraft.fullName || ''} onChange={(e) => setAddrDraft((a) => ({ ...a, fullName: e.target.value }))} placeholder="Recipient Name" />
                              <input type="tel" value={addrDraft.phone || ''} onChange={(e) => setAddrDraft((a) => ({ ...a, phone: e.target.value }))} placeholder="Phone" />
                            </div>
                            <input type="text" value={addrDraft.line1 || ''} onChange={(e) => setAddrDraft((a) => ({ ...a, line1: e.target.value }))} placeholder="Street / Door No." />
                            <div className="addr-three-col">
                              <input type="text" value={addrDraft.city || ''} onChange={(e) => setAddrDraft((a) => ({ ...a, city: e.target.value }))} placeholder="City" />
                              <input type="text" value={addrDraft.state || ''} onChange={(e) => setAddrDraft((a) => ({ ...a, state: e.target.value }))} placeholder="State" />
                              <input type="text" maxLength={6} value={addrDraft.pincode || ''} onChange={(e) => setAddrDraft((a) => ({ ...a, pincode: e.target.value.replace(/\D/g, '') }))} placeholder="Pincode" />
                            </div>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button
                                type="button"
                                className="pdp-btn-solid compact-solid"
                                onClick={() => {
                                  const nextAddrs = liveSelectedCustomer.addresses.map((x, i) => (i === idx ? addrDraft : x));
                                  onAdminUpdateCustomer?.(liveSelectedCustomer.uid, { addresses: nextAddrs });
                                  setEditingAddrIdx(-1);
                                  setAddrDraft(null);
                                }}
                              >
                                <Check size={13} /> Save Fix Live
                              </button>
                              <button type="button" className="foc-action-btn" onClick={() => { setEditingAddrIdx(-1); setAddrDraft(null); }}>
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                            <div>
                              <strong>{addr.fullName} ({addr.label || 'Home'})</strong>
                              <small>{addr.line1}, {addr.city}, {addr.state} — {addr.pincode}</small>
                              <small>{addr.phone}</small>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                className="foc-action-btn"
                                onClick={() => {
                                  setEditingAddrIdx(idx);
                                  setAddrDraft({ ...addr });
                                }}
                              >
                                <Edit3 size={12} /> Edit
                              </button>
                              <button
                                type="button"
                                className="foc-action-btn danger"
                                onClick={() => {
                                  const nextAddrs = liveSelectedCustomer.addresses.filter((_, i) => i !== idx);
                                  onAdminUpdateCustomer?.(liveSelectedCustomer.uid, { addresses: nextAddrs });
                                }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 3: MANAGE ALL CUSTOMER ORDERS & LIVE UPDATES */}
            {custModalTab === 'orders' && (
              <div className="v15-cm-section" style={{ borderTop: 'none', marginTop: 10 }}>
                <div className="v15-cm-head">
                  <h4><ClipboardList size={14} /> Order History ({liveSelectedCustomer.ordersList?.length || 0} · ₹{Number(liveSelectedCustomer.totalSpend || 0).toLocaleString('en-IN')})</h4>
                  {isSuperAdmin && (liveSelectedCustomer.ordersList?.length || 0) > 0 && (
                    <button type="button" className="foc-action-btn danger" onClick={() => onDeleteAllOrders?.(liveSelectedCustomer.ordersList)}>
                      <Trash2 size={13} /> Clear All Orders
                    </button>
                  )}
                </div>
                {(liveSelectedCustomer.ordersList || []).length === 0 ? (
                  <small style={{ color: 'var(--ink-muted)' }}>No orders placed by this customer yet.</small>
                ) : (
                  <div className="v15-cm-list" style={{ maxHeight: 300 }}>
                    {liveSelectedCustomer.ordersList.map((o) => {
                      const st = o.statusStage ?? 0;
                      return (
                        <div key={o.id} className="v15-cm-order-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <div>
                              <strong>{o.id}</strong> · ₹{Number(o.total || 0).toLocaleString('en-IN')} · <span className="at-status-pill low">{o.status === 'cancelled' ? 'Cancelled' : STAGE_LABELS[st]}</span>
                              <small>{o.createdAt} · {(o.items || []).map((i) => `${i.qty || 1}× ${i.name}`).join(', ')}</small>
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {o.status !== 'cancelled' && st < 4 && (
                                <button type="button" className="foc-action-btn" onClick={() => onUpdateOrder(o.id, { statusStage: Math.min(4, st + 1) })}>
                                  Advance →
                                </button>
                              )}
                              {isSuperAdmin && (
                                <button type="button" className="foc-action-btn danger" onClick={() => onDeleteOrder?.(o.id)}>
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="exec-msg-row">
                            <input
                              type="text"
                              placeholder="Send live update message directly to this order…"
                              value={custOrderMsg[o.id] ?? o.adminMessage ?? ''}
                              onChange={(e) => setCustOrderMsg((m) => ({ ...m, [o.id]: e.target.value }))}
                            />
                            <button type="button" className="foc-action-btn" onClick={() => onUpdateOrder(o.id, { adminMessage: (custOrderMsg[o.id] ?? '').trim() })}>
                              Send
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SUB-TAB 4: LIVE SHOPPING BAG FIXER */}
            {custModalTab === 'bag' && (
              <div className="v15-cm-section" style={{ borderTop: 'none', marginTop: 10 }}>
                <div className="v15-cm-head">
                  <h4><ShoppingBag size={14} /> Active Shopping Bag ({Array.isArray(liveSelectedCustomer.bag) ? liveSelectedCustomer.bag.length : 0})</h4>
                  {isSuperAdmin && Array.isArray(liveSelectedCustomer.bag) && liveSelectedCustomer.bag.length > 0 && (
                    <button type="button" className="foc-action-btn danger" onClick={() => onClearCustomerCart?.(liveSelectedCustomer.uid)}>
                      <Trash2 size={13} /> Clear Customer Cart
                    </button>
                  )}
                </div>
                {Array.isArray(liveSelectedCustomer.bag) && liveSelectedCustomer.bag.length > 0 ? (
                  <div className="v15-cm-list">
                    {liveSelectedCustomer.bag.map((it, i) => (
                      <div key={i} className="v15-cm-row">
                        <span>{it.qty || 1}× {it.name}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <b>₹{Number(it.price || 0).toLocaleString('en-IN')}</b>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              className="foc-action-btn danger"
                              onClick={() => {
                                const nextBag = liveSelectedCustomer.bag.filter((_, idx) => idx !== i);
                                onAdminUpdateCustomer?.(liveSelectedCustomer.uid, { bag: nextBag });
                              }}
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <small style={{ color: 'var(--ink-muted)' }}>Bag is currently empty.</small>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* FULL PRODUCT EDIT MODAL */}
      {editingProd && (
        <div className="modal-glass-backdrop" onClick={() => setEditingProd(null)}>
          <form className="invoice-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveProductEdit}>
            <button type="button" className="modal-x-btn" onClick={() => setEditingProd(null)} aria-label="Close"><X size={18} /></button>
            <span className="pdp-region-label">EDIT PRODUCT · NO MINIMUM PRICE LIMIT</span>
            <h3 style={{ margin: '6px 0 16px' }}>Edit {editingProd.name}</h3>
            <div className="admin-upload-row" style={{ marginBottom: 12 }}>
              <img src={editingProd.img} alt="" className="admin-upload-preview" />
              <label className="admin-upload-btn">
                <Upload size={14} /> {uploadingPhoto ? 'Uploading…' : 'Replace Photo'}
                <input type="file" accept="image/*" hidden onChange={(e) => handleUploadImage(e.target.files?.[0], (url) => setEditingProd((p) => ({ ...p, img: url })))} />
              </label>
            </div>
            <div className="exec-form-card">
              <input type="text" required value={editingProd.name} onChange={(e) => setEditingProd((p) => ({ ...p, name: e.target.value }))} placeholder="Product Name" />
              <div className="addr-three-col">
                <label className="pf-field">
                  <span>Live Price (₹)</span>
                  <input type="number" step="0.01" min="0.01" required value={editingProd.price} onChange={(e) => setEditingProd((p) => ({ ...p, price: e.target.value }))} />
                </label>
                <label className="pf-field">
                  <span>MRP (₹)</span>
                  <input type="number" step="0.01" min="0.01" required value={editingProd.mrp} onChange={(e) => setEditingProd((p) => ({ ...p, mrp: e.target.value }))} />
                </label>
                <label className="pf-field">
                  <span>Live Stock Qty</span>
                  <input type="number" min="0" required value={editingProd.stock} onChange={(e) => setEditingProd((p) => ({ ...p, stock: e.target.value }))} />
                </label>
              </div>
              <textarea rows={3} value={editingProd.note || ''} onChange={(e) => setEditingProd((p) => ({ ...p, note: e.target.value }))} placeholder="Description" />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700 }}>
                <input type="checkbox" checked={Boolean(editingProd.superDeal)} onChange={(e) => setEditingProd((p) => ({ ...p, superDeal: e.target.checked }))} />
                Show in Today&apos;s Super Deals strip
              </label>
              <button type="submit" className="pdp-btn-solid"><Check size={15} /> Save All Changes Live</button>
            </div>
          </form>
        </div>
      )}

      {/* TRANSACTION AUDIT MODAL */}
      {selectedTxn && (
        <div className="modal-glass-backdrop" onClick={() => setSelectedTxn(null)}>
          <div className="invoice-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-x-btn" onClick={() => setSelectedTxn(null)} aria-label="Close"><X size={18} /></button>
            <span className="pdp-region-label">PAYMENT &amp; BANK SETTLEMENT AUDIT</span>
            <h3 style={{ margin: '6px 0 14px' }}>Transaction {selectedTxn.id}</h3>

            <div className="exec-audit-grid">
              <div><small>USER UID</small><strong>{selectedTxn.userId || 'Guest'}</strong></div>
              <div><small>CUSTOMER</small><strong>{selectedTxn.customer} ({selectedTxn.userEmail})</strong></div>
              <div><small>AMOUNT &amp; METHOD</small><strong>₹{Number(selectedTxn.amount || 0).toLocaleString('en-IN')} · {selectedTxn.method}</strong></div>
              <div><small>ORDER REF</small><strong>{selectedTxn.orderId}</strong></div>
            </div>

            <div className="exec-payout-flow">
              <div className="epf-step is-done">
                <CheckCircle2 size={16} />
                <div><strong>Customer Paid</strong><small>{selectedTxn.timestamp}</small></div>
              </div>
              <div className={`epf-step ${selectedTxn.settledToBank ? 'is-done' : ''}`}>
                <Landmark size={16} />
                <div>
                  <strong>{selectedTxn.settledToBank ? 'Settled to Bank ✓' : 'Pending T+2 Bank Payout'}</strong>
                  <small>{selectedTxn.settlementStatus || 'Toggle once settled'}</small>
                </div>
              </div>
            </div>

            {selectedTxn.status === 'Captured' && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                <button
                  type="button"
                  className="pdp-btn-solid compact-solid"
                  onClick={() => {
                    const nextVal = !selectedTxn.settledToBank;
                    const patch = {
                      settledToBank: nextVal,
                      settlementStatus: nextVal ? `Settled to Bank ✓ (${new Date().toLocaleDateString('en-IN')})` : 'Pending T+2 Payout',
                    };
                    onUpdateTransaction(selectedTxn.id, patch);
                    setSelectedTxn((prev) => ({ ...prev, ...patch }));
                  }}
                >
                  <CheckCircle2 size={15} /> {selectedTxn.settledToBank ? 'Bank Settled ✓' : 'Mark Settled ✓'}
                </button>
                <button
                  type="button"
                  className="foc-action-btn danger"
                  onClick={() => {
                    onUpdateTransaction(selectedTxn.id, { status: 'Refunded' });
                    setSelectedTxn((prev) => ({ ...prev, status: 'Refunded' }));
                  }}
                >
                  <RefreshCcw size={14} /> Mark Refunded
                </button>
              </div>
            )}

            <h4 style={{ marginBottom: 8 }}>Customer Orders ({selectedTxnHistory.userOrders.length})</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 180, overflowY: 'auto' }}>
              {selectedTxnHistory.userOrders.map((o) => (
                <div key={o.id} style={{ padding: 10, borderRadius: 10, background: 'var(--ivory)', fontSize: 12.5 }}>
                  <strong>{o.id}</strong> · ₹{Number(o.total || 0).toLocaleString('en-IN')} · {o.createdAt}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PACKING SLIP MODAL */}
      {packingOrder && (
        <div className="modal-glass-backdrop" onClick={() => setPackingOrder(null)}>
          <div className="invoice-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-x-btn" onClick={() => setPackingOrder(null)} aria-label="Close"><X size={18} /></button>
            <div className="inv-head">
              <div><span className="inv-brand">KAAVYA SILKS · PACKING SLIP</span><small>Kanchipuram Flagship Vault Dispatch</small></div>
              <div className="inv-meta"><strong>{packingOrder.id}</strong><span>AWB: {packingOrder.awbNumber || 'Pending Scan'}</span><span>OTP: {packingOrder.deliveryOtp}</span></div>
            </div>
            <div className="inv-billto">
              <small>SHIP TO</small>
              <strong>{packingOrder.address?.fullName}</strong>
              <p>{packingOrder.address?.line1}, {packingOrder.address?.city}, {packingOrder.address?.state} — {packingOrder.address?.pincode}</p>
              <small>{packingOrder.address?.phone}</small>
            </div>
            <table className="inv-table">
              <thead><tr><th>Item</th><th>Qty</th><th>Amount</th></tr></thead>
              <tbody>
                {(packingOrder.items || []).map((it, i) => (
                  <tr key={i}>
                    <td><strong>{it.name}</strong>{it.blouseSize ? <div className="inv-sub">{it.blouseSize}</div> : null}</td>
                    <td>{it.qty || 1}</td>
                    <td>₹{(it.price * (it.qty || 1)).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="inv-actions">
              <button type="button" className="pdp-btn-solid" onClick={() => printPackingSlipPdf(packingOrder)}><Printer size={15} /> Print / Save Packing Slip PDF</button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
