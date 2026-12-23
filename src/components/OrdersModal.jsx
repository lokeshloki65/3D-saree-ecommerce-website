import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  PackageCheck,
  Award,
  Gift,
  Truck,
  Check,
  MapPin,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';

const STAGES = [
  { label: 'Order Confirmed', icon: PackageCheck },
  { label: 'Silk Mark QC', icon: Award },
  { label: 'Royal Box Packed', icon: Gift },
  { label: 'Insured Express', icon: Truck },
];

export default function OrdersModal({ open, orders, user, onClose, onStartShopping }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-glass-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="orders-modal-shell"
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="My Couture Orders"
          >
            <button type="button" className="modal-x-btn" onClick={onClose} aria-label="Close Orders">
              <X size={18} />
            </button>

            <div className="orders-head">
              <span className="kicker-wine">KAAVYA CLIENT CONCIERGE · LIVE TRACKING</span>
              <h3>My Couture Orders ({orders.length})</h3>
              {user && (
                <p>
                  Signed in as <strong>{user.name}</strong> · {user.phone}
                </p>
              )}
            </div>

            <div className="orders-scroll-list">
              {orders.length === 0 ? (
                <div className="orders-empty">
                  <ShoppingBag size={36} />
                  <strong>No couture orders placed yet</strong>
                  <p>Your Kanchipuram silk orders and live insured air courier updates will appear right here.</p>
                  <button type="button" className="wine-cta-btn compact" onClick={onStartShopping}>
                    Explore Collections
                  </button>
                </div>
              ) : (
                orders.map((order) => (
                  <div className="order-card" key={order.id}>
                    <div className="order-card-top">
                      <div>
                        <span className="order-id-chip">{order.id}</span>
                        <small className="order-date">{order.createdAt}</small>
                      </div>
                      <div className="order-pay-right">
                        <span className="order-paid-badge">
                          <ShieldCheck size={12} /> {order.paymentMethod}
                        </span>
                        <strong>₹{order.total.toLocaleString('en-IN')}</strong>
                      </div>
                    </div>

                    {/* Live 4-Stage Amazon/Flipkart-Style Luxury Timeline */}
                    <div className="order-timeline">
                      {STAGES.map((st, idx) => {
                        const Icon = st.icon;
                        const done = idx <= order.statusStage;
                        const active = idx === order.statusStage;
                        return (
                          <div className={`ot-step ${done ? 'is-done' : ''} ${active ? 'is-active' : ''}`} key={st.label}>
                            <div className="ot-dot">
                              {done ? <Check size={13} strokeWidth={3} /> : <Icon size={13} />}
                            </div>
                            <small>{st.label}</small>
                          </div>
                        );
                      })}
                    </div>

                    {/* Items inside this Order */}
                    <div className="order-items-strip">
                      {order.items.map((it, idx) => (
                        <div className="oi-chip" key={`${it.id}-${idx}`}>
                          <img src={it.img} alt={it.name} />
                          <div>
                            <strong>{it.name}</strong>
                            <small>
                              Qty {it.qty || 1} {it.blouseSize ? `· ${it.blouseSize}` : ''} · ₹{it.price.toLocaleString('en-IN')}
                            </small>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="order-card-foot">
                      <span>
                        <MapPin size={13} /> {order.address?.fullName} · {order.address?.city}, {order.address?.pincode}
                      </span>
                      <em>{order.eta}</em>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
