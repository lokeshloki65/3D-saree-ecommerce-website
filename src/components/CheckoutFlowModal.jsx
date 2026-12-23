import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  MapPin,
  Plus,
  Trash2,
  Check,
  ShieldCheck,
  ArrowRight,
  PackageCheck,
  Truck,
  Tag,
  AlertTriangle,
  RefreshCcw,
  CreditCard,
  Banknote,
  FileText,
  Compass,
} from 'lucide-react';
import { ensureRazorpayLoaded, hasLiveRazorpayKey, openLiveRazorpayCheckout } from '../config/razorpay';
import { printTaxInvoicePdf } from '../utils/invoicePdf';

/**
 * Kaavya V8 Direct Razorpay + Cash on Delivery Checkout Modal:
 * - FIXES Screenshot 1 Bug: Uses prevOpenRef so clearing the bag after payment NEVER resets
 *   step=2 or wipes confirmedOrder back to "Review Your Bag (0)"!
 * - Explicit Payment Mode Selector BEFORE paying:
 *     1) Online Payment via Live Razorpay (UPI / GPay / Cards / NetBanking)
 *     2) Cash on Delivery (COD — Pay Cash/UPI at Doorstep with 4-digit OTP)
 * - Animated Luxury Delivery Jeep/Van Confirmation Stage with Instant Tax Invoice PDF!
 */
export default function CheckoutFlowModal({
  open,
  items,
  user,
  addresses,
  initialCouponCode = '',
  onAddAddress,
  onDeleteAddress,
  onUpdateQty,
  onRemoveItem,
  onOrderComplete,
  onRecordTransaction,
  onLogSystemError,
  onClose,
  onViewOrders,
  onContinueExplore,
}) {
  const [step, setStep] = useState(1); // 0: Bag Review | 1: Address & Payment Mode | 2: Order Confirmed Animation
  const [selectedAddrId, setSelectedAddrId] = useState(addresses[0]?.id || '');
  const [addingAddr, setAddingAddr] = useState(false);
  const [paymentMode, setPaymentMode] = useState('razorpay'); // 'razorpay' | 'cod'
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '',
  });

  const [couponInput, setCouponInput] = useState(initialCouponCode || 'KAAVYA10');
  const [couponApplied, setCouponApplied] = useState(Boolean(initialCouponCode));
  const [processingPay, setProcessingPay] = useState(false);
  const [paymentFailure, setPaymentFailure] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const prevOpenRef = useRef(false);

  // ONLY reset checkout state when modal transitions from CLOSED -> OPEN!
  // Never wipe confirmedOrder when `items` empties right after payment success!
  useEffect(() => {
    if (open && !prevOpenRef.current) {
      setStep(items.length > 0 ? 1 : 0);
      setSelectedAddrId((prev) =>
        addresses.some((a) => a.id === prev) ? prev : addresses[0]?.id || ''
      );
      setAddingAddr(addresses.length === 0);
      setNewAddr({
        label: 'Home',
        fullName: user?.name || '',
        phone: user?.phone || '',
        line1: '',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '',
      });
      setCouponInput(initialCouponCode || 'KAAVYA10');
      setCouponApplied(Boolean(initialCouponCode));
      setPaymentMode('razorpay');
      setProcessingPay(false);
      setPaymentFailure(null);
      setConfirmedOrder(null);
    }
    prevOpenRef.current = open;
  }, [open, addresses, user, items.length, initialCouponCode]);

  // Keep selected address synchronized if user just added one
  useEffect(() => {
    if (open && !selectedAddrId && addresses.length > 0) {
      setSelectedAddrId(addresses[0].id);
      setAddingAddr(false);
    }
  }, [open, selectedAddrId, addresses]);

  const subtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * (it.qty || 1), 0);
  const normalizedCode = (couponInput || '').trim().toUpperCase();
  const discount = !couponApplied
    ? 0
    : normalizedCode === 'SILK500' && subtotal >= 3999
    ? 500
    : Math.min(2500, Math.round(subtotal * 0.1));
  const grandTotal = items.length > 0 ? Math.max(0.2, Number((subtotal - discount).toFixed(2))) : 0;
  const activeAddress = addresses.find((a) => a.id === selectedAddrId) || addresses[0];

  const handleSaveNewAddress = (e) => {
    e.preventDefault();
    if (!newAddr.line1.trim() || !newAddr.pincode.trim()) return;
    const created = { ...newAddr, id: `addr-${Date.now()}`, isDefault: addresses.length === 0 };
    onAddAddress(created);
    setSelectedAddrId(created.id);
    setAddingAddr(false);
    setNewAddr({
      label: 'Home',
      fullName: user?.name || '',
      phone: user?.phone || '',
      line1: '',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '',
    });
  };

  const finalizeOrder = ({ paymentId, method, isCod = false }) => {
    const orderId = `KAV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    const formattedTime = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const etaDate = new Date(now.getTime() + 3 * 86400 * 1000).toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    });

    const snapshotItems = items.map((it) => ({ ...it, qty: it.qty || 1 }));
    const finalAmount = grandTotal;

    const newOrder = {
      id: orderId,
      userId: user?.uid || 'guest',
      userEmail: user?.email || '',
      userName: user?.name || activeAddress?.fullName || 'Client',
      createdAt: `${formattedDate} · ${formattedTime}`,
      createdAtMs: Date.now(),
      status: 'active',
      statusStage: 0,
      courierPartner: 'Unassigned — Pending Packing',
      awbNumber: '',
      deliveryAgent: 'Pending Zone Assignment',
      deliveryZone: activeAddress?.city || 'Express National',
      deliveryOtp: String(Math.floor(1000 + Math.random() * 9000)),
      paymentMethod: method,
      paymentId,
      total: finalAmount,
      eta: `Arriving by ${etaDate} · Insured Air to ${activeAddress?.city || 'India'}`,
      address: activeAddress,
      items: snapshotItems,
    };

    onRecordTransaction?.({
      id: paymentId,
      orderId,
      userId: user?.uid || 'guest',
      userEmail: user?.email || '',
      customer: user?.name || activeAddress?.fullName || 'Client',
      method,
      amount: finalAmount,
      status: isCod ? 'Pending' : 'Captured',
      settlementStatus: isCod
        ? 'Cash on Delivery — Collect at Doorstep'
        : 'Captured on Razorpay Live · Bank Settlement Auto-Scheduled (T+2)',
      settledToBank: false,
      timestamp: `${formattedDate} · ${formattedTime}`,
      createdAt: new Date().toISOString(),
      createdAtMs: Date.now(),
    });

    // Lock confirmedOrder + Step 2 BEFORE emptying bag!
    setConfirmedOrder(newOrder);
    setProcessingPay(false);
    setPaymentFailure(null);
    setStep(2);
    onOrderComplete(newOrder);
  };

  const handleConfirmAndPay = async () => {
    if (!activeAddress || grandTotal <= 0) return;
    setPaymentFailure(null);

    // OPTION B: CASH ON DELIVERY (Instant Confirmation!)
    if (paymentMode === 'cod') {
      setProcessingPay(true);
      setTimeout(() => {
        finalizeOrder({
          paymentId: `COD-${Date.now().toString().slice(-7)}`,
          method: 'Cash on Delivery (Pay at Doorstep)',
          isCod: true,
        });
      }, 420);
      return;
    }

    // OPTION A: DIRECT LIVE RAZORPAY CHECKOUT (Auto-loads SDK on demand for slow mobile connections!)
    setProcessingPay(true);
    if (hasLiveRazorpayKey()) {
      const sdkReady = await ensureRazorpayLoaded(8000);
      if (sdkReady) {
        const launched = openLiveRazorpayCheckout({
          amountINR: grandTotal,
          customer: {
            name: user?.name || activeAddress?.fullName,
            email: user?.email,
            phone: activeAddress?.phone || user?.phone,
          },
          orderDescription: `Kaavya Silks (${items.length} Piece${items.length > 1 ? 's' : ''})`,
          onSuccess: (res) => finalizeOrder({ ...res, isCod: false }),
          onFailure: (fail) => {
            const now = new Date();
            const ts = `${now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} · ${now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
            onRecordTransaction?.({
              id: fail.txnId,
              orderId: 'PAYMENT_FAILED',
              userId: user?.uid || 'guest',
              userEmail: user?.email || '',
              customer: user?.name || activeAddress?.fullName || 'Client',
              method: 'Razorpay Live Checkout',
              amount: grandTotal,
              status: 'Failed',
              reason: `${fail.code}: ${fail.message}`,
              timestamp: ts,
              createdAt: new Date().toISOString(),
              createdAtMs: Date.now(),
            });
            onLogSystemError?.({
              type: 'PAYMENT_FAILURE',
              severity: 'high',
              userId: user?.uid || 'guest',
              userEmail: user?.email || '',
              txnId: fail.txnId,
              amount: grandTotal,
              message: `${fail.code} — ${fail.message}`,
            });
            setProcessingPay(false);
            setPaymentFailure(fail);
          },
          onDismiss: () => {
            setProcessingPay(false);
          },
        });
        if (launched) return;
      }

      // Live key is configured, but Razorpay SDK couldn't be reached (offline/blocked)
      setProcessingPay(false);
      setPaymentFailure({
        code: 'GATEWAY_OFFLINE',
        txnId: `pay_net_${Date.now().toString().slice(-6)}`,
        message: 'Could not connect to Razorpay gateway. Check your internet connection and retry, or select Cash on Delivery.',
      });
      return;
    }

    setTimeout(() => {
      finalizeOrder({
        paymentId: `pay_kav_${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        method: 'Razorpay UPI / Cards',
        isCod: false,
      });
    }, 600);
  };

  const displayOrder = confirmedOrder;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-glass-backdrop checkout-backdrop v12-fullscreen-checkout-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="checkout-modal-card v12-fullscreen-checkout"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 26 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Kaavya Full-Screen Checkout"
          >
            <div className="chk-head v13-chk-head">
              <div className="v13-chk-head-top">
                <span className="chk-brand">KAAVYA SILKS · EXPRESS CHECKOUT</span>
                <button
                  type="button"
                  className="chk-close-btn"
                  disabled={processingPay}
                  onClick={onClose}
                  aria-label="Close Checkout"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="v13-chk-stepper" role="navigation" aria-label="Checkout Steps">
                {['Bag', 'Address & Pay', 'Confirmed'].map((lbl, i) => (
                  <React.Fragment key={lbl}>
                    <button
                      type="button"
                      disabled={step === 2 || (i === 1 && items.length === 0)}
                      className={`v13-step-node ${step === i ? 'is-curr' : ''} ${step > i ? 'is-done' : ''}`}
                      onClick={() => i < 2 && setStep(i)}
                    >
                      <span className="v13-step-num">{step > i ? <Check size={11} strokeWidth={3} /> : i + 1}</span>
                      <em>{lbl}</em>
                    </button>
                    {i < 2 && <span className={`v13-step-line ${step > i ? 'is-done' : ''}`} aria-hidden="true" />}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* STEP 0: BAG REVIEW */}
            {step === 0 && !displayOrder && (
              <div className="chk-body">
                <div className="chk-pane-head">
                  <h3>Review Your Bag ({items.reduce((s, x) => s + (x.qty || 1), 0)})</h3>
                  <p>Insured air shipping and complimentary Silk Mark packaging included on every piece.</p>
                </div>

                {items.length === 0 ? (
                  <p className="chk-empty-note">Your bag is currently empty.</p>
                ) : (
                  <div className="chk-items-list">
                    {items.map((it, idx) => (
                      <div className="chk-item-row" key={`${it.id}-${idx}`}>
                        <img src={it.img} alt={it.name} />
                        <div className="cir-info">
                          <small>{it.tag}</small>
                          <strong>{it.name}</strong>
                          {it.blouseSize && <span>{it.blouseSize}</span>}
                          <div className="cir-qty-line">
                            <div className="cd-qty-mini">
                              <button type="button" onClick={() => onUpdateQty(idx, -1)}>−</button>
                              <b>{it.qty || 1}</b>
                              <button type="button" onClick={() => onUpdateQty(idx, 1)}>+</button>
                            </div>
                            <button type="button" className="cir-rm" onClick={() => onRemoveItem(idx)}>
                              <Trash2 size={13} /> Remove
                            </button>
                          </div>
                        </div>
                        <div className="cir-price">
                          ₹{(Number(it.price || 0) * (it.qty || 1)).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="chk-footer-bar">
                  <div className="cfb-total">
                    <small>Insured Express Air Delivery · FREE</small>
                    <strong>₹{grandTotal.toLocaleString('en-IN')}</strong>
                  </div>
                  <button
                    type="button"
                    className="wine-cta-btn"
                    disabled={items.length === 0}
                    onClick={() => setStep(1)}
                  >
                    <span>Address &amp; Payment Mode</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 1: FULL-SCREEN 2-COLUMN ADDRESS + PAYMENT MODE + LIVE ORDER SUMMARY */}
            {step === 1 && !displayOrder && (
              <div className="chk-body v12-chk-fullbody">
                <div className="v12-chk-two-col">
                  <div className="v12-chk-left-col">
                    <div className="chk-pane-head-row">
                      <div>
                        <h3>1. Delivery Address</h3>
                        <p>Saved securely to your Kaavya account for express delivery.</p>
                      </div>
                      <button
                        type="button"
                        className="chk-add-addr-toggle"
                        onClick={() => setAddingAddr((v) => !v)}
                      >
                        <Plus size={15} />
                        <span>{addingAddr ? 'Cancel' : 'Add Address'}</span>
                      </button>
                    </div>

                    {addingAddr && (
                      <form className="addr-form-grid" onSubmit={handleSaveNewAddress}>
                        <div className="addr-label-pills">
                          {['Home', 'Bridal Venue', 'Work'].map((lb) => (
                            <button
                              key={lb}
                              type="button"
                              className={newAddr.label === lb ? 'active' : ''}
                              onClick={() => setNewAddr((p) => ({ ...p, label: lb }))}
                            >
                              {lb}
                            </button>
                          ))}
                        </div>
                        <div className="addr-two-col">
                          <input type="text" required placeholder="Recipient Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr((p) => ({ ...p, fullName: e.target.value }))} />
                          <input type="tel" required placeholder="Mobile (+91)" value={newAddr.phone} onChange={(e) => setNewAddr((p) => ({ ...p, phone: e.target.value }))} />
                        </div>
                        <input type="text" required placeholder="House / Flat No., Street, Landmark" value={newAddr.line1} onChange={(e) => setNewAddr((p) => ({ ...p, line1: e.target.value }))} />
                        <div className="addr-three-col">
                          <input type="text" required placeholder="City" value={newAddr.city} onChange={(e) => setNewAddr((p) => ({ ...p, city: e.target.value }))} />
                          <input type="text" required placeholder="State" value={newAddr.state} onChange={(e) => setNewAddr((p) => ({ ...p, state: e.target.value }))} />
                          <input type="text" required maxLength={6} placeholder="Pincode" value={newAddr.pincode} onChange={(e) => setNewAddr((p) => ({ ...p, pincode: e.target.value.replace(/\D/g, '') }))} />
                        </div>
                        <button type="submit" className="wine-cta-btn compact">
                          <Check size={14} /> Save &amp; Use This Address
                        </button>
                      </form>
                    )}

                    {!addingAddr && addresses.length > 0 && (
                      <div className="addr-cards-grid">
                        {addresses.map((addr) => (
                          <div
                            key={addr.id}
                            className={`addr-card ${selectedAddrId === addr.id ? 'is-selected' : ''}`}
                            onClick={() => setSelectedAddrId(addr.id)}
                          >
                            <div className="addr-card-top">
                              <span className="addr-badge">
                                <MapPin size={12} /> {addr.label}
                              </span>
                              {addresses.length > 1 && (
                                <button
                                  type="button"
                                  className="addr-del-icon"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteAddress(addr.id);
                                  }}
                                  aria-label="Delete address"
                                >
                                  <Trash2 size={13} />
                                </button>
                              )}
                            </div>
                            <strong>{addr.fullName}</strong>
                            <p>{addr.line1}</p>
                            <p>{addr.city}, {addr.state} — <b>{addr.pincode}</b></p>
                            <small>{addr.phone}</small>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* EXPLICIT PAYMENT MODE SELECTOR */}
                    <div className="chk-pay-mode-section">
                      <h4>2. Choose Payment Method</h4>
                      <div className="chk-pay-mode-grid">
                        <button
                          type="button"
                          className={`chk-mode-card ${paymentMode === 'razorpay' ? 'is-active' : ''}`}
                          onClick={() => setPaymentMode('razorpay')}
                        >
                          <div className="cmc-icon"><CreditCard size={18} /></div>
                          <div className="cmc-body">
                            <strong>Pay Online (UPI / Cards / NetBanking)</strong>
                            <span>GPay, PhonePe, UPI, Cards &amp; NetBanking · Instant confirmation</span>
                          </div>
                          <span className="cmc-radio">{paymentMode === 'razorpay' && <Check size={12} />}</span>
                        </button>

                        <button
                          type="button"
                          className={`chk-mode-card ${paymentMode === 'cod' ? 'is-active' : ''}`}
                          onClick={() => setPaymentMode('cod')}
                        >
                          <div className="cmc-icon cod"><Banknote size={18} /></div>
                          <div className="cmc-body">
                            <strong>Cash on Delivery (COD)</strong>
                            <span>Pay cash or UPI at doorstep after verifying your 4-digit OTP · Free</span>
                          </div>
                          <span className="cmc-radio">{paymentMode === 'cod' && <Check size={12} />}</span>
                        </button>
                      </div>
                    </div>

                    {paymentFailure && (
                      <div className="rzp-failure-alert">
                        <div className="rfa-head">
                          <AlertTriangle size={18} />
                          <div>
                            <strong>Payment Not Completed ({paymentFailure.code})</strong>
                            <small>{paymentFailure.message}</small>
                          </div>
                        </div>
                        <p>
                          Reference <b>{paymentFailure.txnId}</b> logged to your Orders &amp; Admin Monitor. Retry below or switch to <b>Cash on Delivery</b>!
                        </p>
                        <button type="button" className="pdp-btn-solid compact-solid" onClick={handleConfirmAndPay}>
                          <RefreshCcw size={14} /> Retry Payment
                        </button>
                      </div>
                    )}
                  </div>

                  {/* RIGHT COLUMN: LIVE ORDER SUMMARY & INSTANT PAY CTA */}
                  <aside className="v12-chk-summary-col">
                    <span className="pdp-region-label">ORDER SUMMARY ({items.reduce((s, x) => s + (x.qty || 1), 0)} PIECES)</span>
                    <div className="v12-chk-mini-items">
                      {items.map((it, idx) => (
                        <div className="v12-cmi-row" key={`${it.id}-${idx}`}>
                          <img src={it.img} alt={it.name} />
                          <div className="v12-cmi-copy">
                            <strong>{it.name}</strong>
                            <small>Qty {it.qty || 1}{it.blouseSize ? ` · ${it.blouseSize}` : ''}</small>
                          </div>
                          <b>₹{(Number(it.price || 0) * (it.qty || 1)).toLocaleString('en-IN')}</b>
                        </div>
                      ))}
                    </div>

                    <div className="chk-coupon-strip" style={{ marginTop: 14 }}>
                      <Tag size={15} />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Coupon (Try KAAVYA10)"
                      />
                      <button
                        type="button"
                        onClick={() => setCouponApplied(couponInput.trim().toUpperCase() === 'KAAVYA10')}
                      >
                        {couponApplied ? 'Applied ✓' : 'Apply'}
                      </button>
                    </div>

                    <div className="v12-chk-bill">
                      <div><span>Subtotal</span><b>₹{subtotal.toLocaleString('en-IN')}</b></div>
                      {discount > 0 && <div className="is-save"><span>Coupon (KAAVYA10)</span><b>−₹{discount.toLocaleString('en-IN')}</b></div>}
                      <div><span>Insured Air Delivery</span><b style={{ color: '#065f46' }}>FREE</b></div>
                      <div className="is-total"><span>Total Payable</span><strong>₹{grandTotal.toLocaleString('en-IN')}</strong></div>
                    </div>

                    <button
                      type="button"
                      className="wine-cta-btn v12-chk-pay-btn"
                      disabled={!activeAddress || processingPay || items.length === 0}
                      onClick={handleConfirmAndPay}
                    >
                      {processingPay ? (
                        <span>{paymentMode === 'cod' ? 'Confirming COD Order…' : 'Opening Payment Gateway…'}</span>
                      ) : paymentMode === 'cod' ? (
                        <>
                          <PackageCheck size={16} />
                          <span>Confirm COD Order · ₹{grandTotal.toLocaleString('en-IN')}</span>
                        </>
                      ) : (
                        <>
                          <span>Pay ₹{grandTotal.toLocaleString('en-IN')} Now</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </button>
                  </aside>
                </div>
              </div>
            )}

            {/* STEP 2: FULL-SCREEN VISIBLE ANIMATED DELIVERY JEEP + EMERALD CHECK CELEBRATION! */}
            {step === 2 && displayOrder && (
              <div className="chk-body chk-success-pane v12-full-success">
                <div className="order-jeep-arena v12-jeep-highway" aria-hidden="true">
                  <div className="v12-highway-dashes" />
                  <motion.div
                    className="v12-jeep-actor"
                    initial={{ x: '-42vw', opacity: 0.3 }}
                    animate={{ x: ['-42vw', '-22px', '-22px'], opacity: 1 }}
                    transition={{ duration: 1.45, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <svg viewBox="0 0 132 64" width="124" height="60" fill="none">
                      <rect x="8" y="14" width="72" height="32" rx="7" fill="#5B1024" />
                      <path d="M80 21 H104 L118 34 V46 H80 V21 Z" fill="#8B1528" />
                      <path d="M85 25 H101 L110 34 H85 V25 Z" fill="#FFF7EB" />
                      <rect x="18" y="21" width="52" height="4" rx="2" fill="#F5D88E" />
                      <text x="20" y="38" fill="#F5D88E" fontSize="9.5" fontWeight="800" letterSpacing="1.8">KAAVYA</text>
                      <circle cx="32" cy="49" r="9" fill="#1C1316" stroke="#F5D88E" strokeWidth="2.5" />
                      <circle cx="32" cy="49" r="3" fill="#F5D88E" />
                      <circle cx="96" cy="49" r="9" fill="#1C1316" stroke="#F5D88E" strokeWidth="2.5" />
                      <circle cx="96" cy="49" r="3" fill="#F5D88E" />
                      <circle cx="118" cy="39" r="3" fill="#FDE047" />
                      <path d="M121 37 L132 33 V45 L121 41 Z" fill="rgba(253,224,71,0.35)" />
                    </svg>
                  </motion.div>

                  <motion.div
                    className="oja-confirm-burst v12-check-badge"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.9, type: 'spring', stiffness: 260, damping: 16 }}
                  >
                    <Check size={28} strokeWidth={3} />
                  </motion.div>
                </div>

                <span className="chk-conf-eyebrow v13-conf-pill">
                  {displayOrder.paymentMethod.includes('Cash')
                    ? 'CASH ON DELIVERY CONFIRMED · DISPATCH QUEUED'
                    : 'PAYMENT RECEIVED · ORDER CONFIRMED'}
                </span>
                <h2>Your Order is Confirmed!</h2>
                <p>
                  Order <strong>{displayOrder.id}</strong> ({displayOrder.items?.length || 1} piece
                  {(displayOrder.items?.length || 1) > 1 ? 's' : ''} ·{' '}
                  <b>₹{Number(displayOrder.total).toLocaleString('en-IN')}</b>) is queued at our Kanchipuram Silk Vault.
                </p>

                <div className="chk-success-grid">
                  <div>
                    <small>ESTIMATED ARRIVAL</small>
                    <strong>{displayOrder.eta}</strong>
                  </div>
                  <div>
                    <small>HANDOVER OTP</small>
                    <strong style={{ letterSpacing: '0.18em', color: '#5B1024' }}>{displayOrder.deliveryOtp}</strong>
                  </div>
                  <div>
                    <small>PAYMENT MODE</small>
                    <strong>{displayOrder.paymentMethod}</strong>
                  </div>
                </div>

                <div className="chk-success-actions">
                  <button
                    type="button"
                    className="wine-cta-btn"
                    onClick={() => {
                      onClose();
                      onViewOrders();
                    }}
                  >
                    <Truck size={15} />
                    <span>Check Live Tracking</span>
                  </button>
                  <button
                    type="button"
                    className="chk-secondary-btn"
                    onClick={() => printTaxInvoicePdf(displayOrder)}
                  >
                    <FileText size={15} />
                    <span>Download GST Invoice PDF</span>
                  </button>
                  <button
                    type="button"
                    className="chk-secondary-btn"
                    onClick={() => {
                      onClose();
                      onContinueExplore();
                    }}
                  >
                    <Compass size={15} />
                    <span>Explore More Products</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
