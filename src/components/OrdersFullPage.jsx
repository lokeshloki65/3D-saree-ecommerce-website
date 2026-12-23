import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  PackageCheck,
  Award,
  Gift,
  Truck,
  Check,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  FileText,
  XCircle,
  Printer,
  X,
  LogIn,
  RotateCcw,
  AlertTriangle,
  MessageSquare,
  MessageCircle,
  Eye,
} from 'lucide-react';
import { getSmartRecommendations, resolveProduct } from '../data/collections';
import { printTaxInvoicePdf } from '../utils/invoicePdf';
import StoreTopNav from './StoreTopNav';
import StoreFooter from './StoreFooter';

const VERTICAL_STAGES = [
  { label: 'Order Confirmed', desc: 'Your order is reserved at Kaavya Kanchipuram Flagship.', icon: PackageCheck },
  { label: 'Silk Mark Quality Check', desc: 'Master inspector verifies 24K zari seal & weave integrity.', icon: Award },
  { label: 'Royal Box Packed', desc: 'Tamper-proof heirloom presentation box sealed with AWB.', icon: Gift },
  { label: 'Courier Insured Air Transit', desc: 'Dispatched via priority air courier with live hub scans.', icon: Truck },
  { label: 'Delivered & OTP Verified', desc: 'Handed over safely upon 4-digit customer OTP match.', icon: Check },
];

const QUICK_ISSUE_CHIPS = [
  'UPI / Card charged twice',
  'Need delivery date change',
  'Request blouse / size help',
  'Courier tracking delay',
];

const CANCEL_REASONS = [
  'Change delivery address or date',
  'Want to switch colorway / size',
  'Ordered by mistake',
  'Other reason',
];

const RETURN_REASONS = [
  'Shade / weave looked slightly different in person',
  'Need blouse / garment size exchange',
  'Packaging or seal arrived damaged',
  'Other reason',
];

export default function OrdersFullPage({
  orders,
  transactions,
  catalog,
  user,
  bagCount,
  historyIds,
  searchTerms,
  onBack,
  onGoHome,
  onOpenExplore,
  onOpenAccount,
  onOpenBag,
  onOpenAuth,
  onCancelOrder,
  onRequestReturn,
  onReportIssue,
  onSelectProduct,
  onAddToBag,
}) {
  const [detailOrder, setDetailOrder] = useState(null);
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [returnTargetId, setReturnTargetId] = useState(null);
  const [returnReason, setReturnReason] = useState(RETURN_REASONS[0]);
  const [issueText, setIssueText] = useState('');
  const [showIssueBox, setShowIssueBox] = useState(false);

  const myOrders = useMemo(() => {
    if (!user) return [];
    return orders.filter(
      (o) =>
        (o.userId && user.uid && o.userId === user.uid) ||
        (o.userEmail && user.email && o.userEmail.toLowerCase() === user.email.toLowerCase())
    );
  }, [orders, user]);

  const myFailedPayments = useMemo(() => {
    if (!user) return [];
    return (transactions || []).filter(
      (t) =>
        t.status === 'Failed' &&
        ((t.userId && t.userId === user.uid) ||
          (t.userEmail && user.email && t.userEmail.toLowerCase() === user.email.toLowerCase()))
    );
  }, [transactions, user]);

  const recommendations = useMemo(
    () => getSmartRecommendations({ historyIds, orders: myOrders, searchTerms, catalog, limit: 8 }),
    [historyIds, myOrders, searchTerms, catalog]
  );

  const handleIssueSubmit = (e, orderIdRef = '') => {
    e.preventDefault();
    if (!issueText.trim()) return;
    onReportIssue?.({
      type: 'CUSTOMER_SUPPORT_ISSUE',
      severity: 'medium',
      userId: user?.uid || 'guest',
      userEmail: user?.email || '',
      message: `${orderIdRef ? `[Order ${orderIdRef}] ` : ''}${issueText.trim()}`,
    });
    setIssueText('');
    setShowIssueBox(false);
  };

  return (
    <motion.div
      className="fullpage-overlay"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.24 }}
    >
      <StoreTopNav
        activePage="orders"
        bagCount={bagCount}
        orderCount={myOrders.length}
        user={user}
        onBack={onBack}
        onGoHome={onGoHome}
        onOpenExplore={onOpenExplore}
        onOpenOrders={() => {}}
        onOpenAccount={onOpenAccount}
        onOpenBag={onOpenBag}
        bagTargetId="orders-bag-target"
      />

      <div className="fp-container">
        <div className="fp-page-header orders-header-split">
          <div>
            <span className="pdp-region-label">KAAVYA DIRECT FLAGSHIP · LIVE ORDERS &amp; TRACKING</span>
            <h1 className="fp-page-title">Your Couture Orders ({myOrders.length})</h1>
            {user && (
              <p className="fp-page-sub">
                Account: <strong>{user.name}</strong> ({user.email}) · Strictly private to your account.
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a
              href="https://wa.me/917305157325?text=Hello%20Kaavya%20Silks%20Support%2C%20I%20need%20assistance%20with%20my%20order."
              target="_blank"
              rel="noreferrer"
              className="foc-wa-mini-btn"
            >
              <MessageCircle size={14} />
              <span>Chat with Agent</span>
            </a>
            {user && (
              <button
                type="button"
                className="foc-action-btn"
                onClick={() => setShowIssueBox((v) => !v)}
              >
                <AlertTriangle size={14} />
                <span>{showIssueBox ? 'Close Help' : 'Instant Issue Report'}</span>
              </button>
            )}
          </div>
        </div>

        {/* INSTANT ISSUE REPORTER WITH QUICK CHIPS */}
        {showIssueBox && user && (
          <form className="write-review-card" style={{ marginBottom: 20 }} onSubmit={(e) => handleIssueSubmit(e)}>
            <h4>Instant Order / Payment Issue Report (Alerts Our Support &amp; Admin Desk Live)</h4>
            <div className="quick-issue-chips">
              {QUICK_ISSUE_CHIPS.map((ch) => (
                <button key={ch} type="button" onClick={() => setIssueText(ch)}>
                  {ch}
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              required
              placeholder="Describe your issue (e.g., UPI deducted, delivery query, or invoice help)…"
              value={issueText}
              onChange={(e) => setIssueText(e.target.value)}
            />
            <button type="submit" className="pdp-btn-solid compact-solid">
              Submit Instant Report
            </button>
          </form>
        )}

        {/* FAILED PAYMENTS ALERT */}
        {user && myFailedPayments.length > 0 && (
          <div className="rzp-failure-alert" style={{ marginBottom: 22 }}>
            <div className="rfa-head">
              <AlertTriangle size={18} />
              <div>
                <strong>Incomplete / Failed Payment Attempts ({myFailedPayments.length})</strong>
                <small>If any amount was debited, your bank receives an automatic refund within 3–5 working days.</small>
              </div>
            </div>
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {myFailedPayments.slice(0, 3).map((fp) => (
                <div key={fp.id} style={{ fontSize: 12.5, display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <span>Ref <b>{fp.id}</b> · ₹{Number(fp.amount || 0).toLocaleString('en-IN')} ({fp.timestamp})</span>
                  <span>{fp.reason || 'Payment declined'}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {!user ? (
          <div className="fp-empty-state">
            <LogIn size={36} />
            <strong>Sign in to view your personal orders</strong>
            <p>Every customer&apos;s orders, live vertical tracking, and GST PDF invoices are protected privately.</p>
            <button type="button" className="pdp-btn-solid" onClick={onOpenAuth}>
              <span>Sign In Directly</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : myOrders.length === 0 ? (
          <div className="fp-empty-state">
            <ShoppingBag size={36} />
            <strong>No orders placed yet on this account</strong>
            <p>
              Explore our flagship Kanchipuram sarees, churidars, kurtis, or ₹149 flash deals with Cash on Delivery &amp; Secure Online Payments!
            </p>
            <button type="button" className="pdp-btn-solid" onClick={onOpenExplore}>
              <span>Start Shopping</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="fp-orders-list">
            {myOrders.map((order) => {
              const isCancelled = order.status === 'cancelled';
              const stageIdx = order.statusStage ?? 0;
              const isDelivered = stageIdx >= 4;

              return (
                <article className={`fp-order-card ${isCancelled ? 'is-cancelled' : ''}`} key={order.id}>
                  <div className="foc-top">
                    <div className="foc-id-group">
                      <span className="order-id-chip">{order.id}</span>
                      <span className="foc-date">Placed on {order.createdAt}</span>
                      {isCancelled && <span className="foc-cancelled-tag">Cancelled · Refund Initiated</span>}
                      {isDelivered && !isCancelled && <span className="foc-delivered-tag">Delivered ✓</span>}
                      {order.returnStatus && <span className="foc-return-pill">Return: {order.returnStatus}</span>}
                    </div>
                    <div className="foc-right-total">
                      <span className="order-paid-badge">
                        <ShieldCheck size={12} /> {order.paymentMethod}
                      </span>
                      <strong>₹{Number(order.total || 0).toLocaleString('en-IN')}</strong>
                    </div>
                  </div>

                  {/* LIVE ADMIN STATUS MESSAGE */}
                  {order.adminMessage && (
                    <div className="foc-admin-notice">
                      <MessageSquare size={15} />
                      <div>
                        <small>LIVE UPDATE FROM KAAVYA FLAGSHIP DESK</small>
                        <p>{order.adminMessage}</p>
                      </div>
                    </div>
                  )}

                  {/* COMPACT ITEMS PREVIEW + PER-ORDER FULL DETAILS BUTTON */}
                  <div className="foc-items-grid">
                    {(order.items || []).map((it, idx) => (
                      <button
                        type="button"
                        className="foc-item-btn"
                        key={`${it.id}-${idx}`}
                        onClick={() => onSelectProduct(resolveProduct(it.productId || it, catalog))}
                      >
                        <img src={it.img} alt={it.name} />
                        <div>
                          <small>{it.tag}</small>
                          <strong>{it.name}</strong>
                          <span>
                            Qty {it.qty || 1} {it.blouseSize ? `· ${it.blouseSize}` : ''} · ₹
                            {Number(it.price || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <span className="foc-inspect-hint">View Piece →</span>
                      </button>
                    ))}
                  </div>

                  {/* FLIPKART / AMAZON VERTICAL ONE-BELOW-ANOTHER TRACKING TIMELINE */}
                  {!isCancelled && (
                    <div className="vertical-order-tracker">
                      {VERTICAL_STAGES.map((st, idx) => {
                        const Icon = st.icon;
                        const done = idx <= stageIdx;
                        const current = idx === stageIdx;
                        return (
                          <div key={st.label} className={`vot-row ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}`}>
                            <div className="vot-rail">
                              <span className="vot-node">
                                {done ? <Check size={12} strokeWidth={3} /> : <Icon size={12} />}
                              </span>
                              {idx < VERTICAL_STAGES.length - 1 && <span className="vot-line" />}
                            </div>
                            <div className="vot-content">
                              <strong>{st.label}</strong>
                              <small>{st.desc}</small>
                              {idx === 3 && Array.isArray(order.trackingLogs) && order.trackingLogs.length > 0 && (
                                <div className="vot-hub-scans">
                                  {order.trackingLogs.map((lg, li) => (
                                    <div key={li} className="vot-scan-item">
                                      <b>{lg.hub}</b> — {lg.note} <em>({lg.time})</em>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* QUICK ORDER ACTIONS BAR */}
                  <div className="foc-actions-row">
                    <button
                      type="button"
                      className="pdp-btn-solid compact-solid"
                      onClick={() => setDetailOrder(order)}
                    >
                      <Eye size={14} />
                      <span>Click for All Order Details</span>
                    </button>

                    <button
                      type="button"
                      className="foc-action-btn"
                      onClick={() => printTaxInvoicePdf(order)}
                    >
                      <FileText size={14} />
                      <span>Download / Print Tax PDF</span>
                    </button>

                    {!isCancelled && stageIdx <= 1 && (
                      <button
                        type="button"
                        className="foc-action-btn danger"
                        onClick={() => setCancelTargetId(order.id)}
                      >
                        <XCircle size={14} />
                        <span>Cancel Order</span>
                      </button>
                    )}

                    {!isCancelled && isDelivered && !order.returnStatus && (
                      <button
                        type="button"
                        className="foc-action-btn"
                        onClick={() => setReturnTargetId(order.id)}
                      >
                        <RotateCcw size={14} />
                        <span>Request 7-Day Return</span>
                      </button>
                    )}
                  </div>

                  {/* Inline Cancel Box */}
                  {cancelTargetId === order.id && (
                    <div className="foc-inline-drawer">
                      <strong>Why would you like to cancel {order.id}?</strong>
                      <div className="foc-reason-chips">
                        {CANCEL_REASONS.map((r) => (
                          <button
                            key={r}
                            type="button"
                            className={cancelReason === r ? 'active' : ''}
                            onClick={() => setCancelReason(r)}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="foc-action-btn danger"
                          onClick={() => {
                            onCancelOrder(order.id, cancelReason);
                            setCancelTargetId(null);
                          }}
                        >
                          Confirm Cancellation
                        </button>
                        <button type="button" className="foc-action-btn" onClick={() => setCancelTargetId(null)}>
                          Keep Order
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Inline Return Box */}
                  {returnTargetId === order.id && (
                    <div className="foc-inline-drawer">
                      <strong>Request 7-Day Easy Return / Replacement for {order.id}</strong>
                      <div className="foc-reason-chips">
                        {RETURN_REASONS.map((r) => (
                          <button
                            key={r}
                            type="button"
                            className={returnReason === r ? 'active' : ''}
                            onClick={() => setReturnReason(r)}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="pdp-btn-solid compact-solid"
                          onClick={() => {
                            onRequestReturn(order.id, returnReason);
                            setReturnTargetId(null);
                          }}
                        >
                          Submit Return Request
                        </button>
                        <button type="button" className="foc-action-btn" onClick={() => setReturnTargetId(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* SMART RECOMMENDATIONS BELOW ORDERS */}
        {recommendations.length > 0 && (
          <section className="pdp-section-block" style={{ marginTop: 42 }}>
            <div className="pdp-sec-head">
              <div>
                <span className="pdp-region-label">PICKED FOR YOUR WARDROBE</span>
                <h2>Complete Your Festive Ensemble</h2>
              </div>
            </div>
            <div className="ecom-cards-grid">
              {recommendations.slice(0, 4).map((item) => (
                <article className="ecom-card" key={item.id}>
                  <button type="button" className="ec-media" onClick={() => onSelectProduct(item)}>
                    <img src={item.img} alt={item.name} loading="lazy" />
                    <span className="ec-cat-pill">{item.category}</span>
                  </button>
                  <div className="ec-body">
                    <small>{item.occasion}</small>
                    <button type="button" className="ec-title-btn" onClick={() => onSelectProduct(item)}>
                      {item.name}
                    </button>
                    <div className="ec-foot">
                      <strong>₹{Number(item.price).toLocaleString('en-IN')}</strong>
                      <button
                        type="button"
                        className="ec-bag-btn"
                        onClick={(e) =>
                          onAddToBag(
                            { id: item.id, productId: item.id, name: item.name, price: item.price, qty: 1, img: item.img, tag: item.category },
                            e
                          )
                        }
                      >
                        <ShoppingBag size={14} /> Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ENTERPRISE CUSTOMER FOOTER WITH WHATSAPP AGENT CONTACT INSIDE ORDERS */}
      <StoreFooter onGoHome={onGoHome} onOpenExplore={onOpenExplore} onOpenOrders={() => {}} />

      {/* SINGLE-ORDER COMPLETE DETAILS & INSTANT TAX INVOICE MODAL */}
      {detailOrder && (
        <div className="modal-glass-backdrop" onClick={() => setDetailOrder(null)}>
          <div className="invoice-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-x-btn" onClick={() => setDetailOrder(null)} aria-label="Close">
              <X size={18} />
            </button>
            <div className="inv-head">
              <div>
                <span className="inv-brand">KAAVYA SILKS · COMPLETE ORDER RECORD</span>
                <small>Kanchipuram Flagship · GSTIN 33AABCK1968L1Z5</small>
              </div>
              <div className="inv-meta">
                <strong>{detailOrder.id}</strong>
                <span>{detailOrder.createdAt}</span>
                <span>Handover OTP: <b style={{ letterSpacing: 2 }}>{detailOrder.deliveryOtp}</b></span>
              </div>
            </div>

            <div className="inv-billto">
              <small><MapPin size={12} /> SHIPPING &amp; COURIER DETAILS</small>
              <strong>{detailOrder.address?.fullName}</strong>
              <p>
                {detailOrder.address?.line1}, {detailOrder.address?.city}, {detailOrder.address?.state} —{' '}
                <b>{detailOrder.address?.pincode}</b>
              </p>
              <small>
                Mobile: {detailOrder.address?.phone} · Courier: <b>{detailOrder.courierPartner || 'Insured Express Air'}</b>
                {detailOrder.awbNumber ? ` · AWB ${detailOrder.awbNumber}` : ''}
              </small>
            </div>

            <table className="inv-table">
              <thead>
                <tr><th>Item</th><th>Qty</th><th>Rate</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {(detailOrder.items || []).map((it, i) => (
                  <tr key={i}>
                    <td>
                      <strong>{it.name}</strong>
                      {it.blouseSize && <div className="inv-sub">{it.blouseSize}</div>}
                    </td>
                    <td>{it.qty || 1}</td>
                    <td>₹{Number(it.price || 0).toLocaleString('en-IN')}</td>
                    <td>₹{Number((it.price || 0) * (it.qty || 1)).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="inv-total-row">
              <span>{detailOrder.paymentMethod}</span>
              <strong>Total: ₹{Number(detailOrder.total || 0).toLocaleString('en-IN')} (Incl. 5% GST)</strong>
            </div>

            <div className="inv-actions" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="pdp-btn-solid" onClick={() => printTaxInvoicePdf(detailOrder)}>
                <Printer size={15} /> Print / Save GST Tax PDF (Instant)
              </button>
              <a
                href={`https://wa.me/917305157325?text=${encodeURIComponent(`Hello Kaavya Silks, I have a question regarding my order ${detailOrder.id}.`)}`}
                target="_blank"
                rel="noreferrer"
                className="foc-wa-mini-btn"
              >
                <MessageCircle size={15} /> Chat with Agent about {detailOrder.id}
              </a>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
