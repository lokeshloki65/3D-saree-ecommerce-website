import React from 'react';
import {
  MessageCircle,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  RotateCcw,
  Banknote,
} from 'lucide-react';

/**
 * Kaavya V12 Royal Wine & Antique Gold Luxury Footer:
 * - Rich burgundy-plum & brushed-gold editorial styling (replaces flat black!)
 * - Unified full customer directory cleanly responsive across Desktop, Tablet & Mobile
 * - STRICT RULE: ZERO Admin / Super Admin / Staff links anywhere in this footer!
 */
export default function StoreFooter({ onOpenExplore, onOpenOrders, onGoHome, onBookVisit }) {
  const waUrl =
    'https://wa.me/917305157325?text=Hello%20Kaavya%20Silks%20Concierge%2C%20I%20would%20like%20assistance%20with%20my%20order%20or%20couture%20selection.';

  return (
    <footer className="kaavya-enterprise-footer v12-royal-footer">
      {/* Top 4-Pillar Trust Strip */}
      <div className="kef-trust-band">
        <div className="kef-trust-item">
          <ShieldCheck size={18} />
          <div>
            <strong>100% Silk Mark Certified</strong>
            <span>Pure 3-ply Kanchipuram &amp; Banarasi weaves</span>
          </div>
        </div>
        <div className="kef-trust-item">
          <Truck size={18} />
          <div>
            <strong>Free Insured Express Air</strong>
            <span>Pan-India sealed vault dispatch in 24 hrs</span>
          </div>
        </div>
        <div className="kef-trust-item">
          <Banknote size={18} />
          <div>
            <strong>Cash on Delivery &amp; Online Pay</strong>
            <span>Pay via UPI, Cards, or Cash at your doorstep</span>
          </div>
        </div>
        <div className="kef-trust-item">
          <RotateCcw size={18} />
          <div>
            <strong>7-Day Easy Return &amp; Exchange</strong>
            <span>Hassle-free doorstep pickup &amp; instant support</span>
          </div>
        </div>
      </div>

      {/* Unified Luxury Multi-Column Customer Directory (Cleanly Responsive on Desktop, Tablet & Mobile!) */}
      <div className="kef-main-grid">
        <div className="kef-brand-col">
          <button type="button" className="kef-logo-btn" onClick={onGoHome}>
            <svg viewBox="0 0 36 22" fill="none" width="26" height="16" aria-hidden="true">
              <path
                d="M18 2C15 8 14 13 18 18C22 13 21 8 18 2ZM18 18C12 16 8 11 5 6C7 13 10 18 18 18ZM18 18C24 16 28 11 31 6C29 13 26 18 18 18Z"
                fill="#F5D88E"
              />
              <circle cx="18" cy="20" r="1.6" fill="#F5D88E" />
            </svg>
            <span>KAAVYA SILKS</span>
          </button>
          <p className="kef-brand-desc">
            Direct Kanchipuram loom house &amp; contemporary South Indian women&apos;s boutique crafting Muhurtham Pattu sarees, silk churidars, kurtis, and modest evening couture since 1968.
          </p>
          <a href={waUrl} target="_blank" rel="noreferrer" className="kef-wa-cta">
            <MessageCircle size={16} />
            <div>
              <strong>Chat with Our Agent on WhatsApp</strong>
              <span>+91 73051 57325 · Live Stylist &amp; Order Desk</span>
            </div>
          </a>
        </div>

        <div className="kef-col">
          <small>ABOUT &amp; HERITAGE</small>
          <button type="button" onClick={onGoHome}>Kaavya 3D Flagship Home</button>
          <button type="button" onClick={() => onOpenExplore?.({ occasion: 'Wedding & Muhurtham' })}>Kanchipuram Loom House</button>
          <button type="button" onClick={() => onOpenExplore?.({ occasion: 'Reception' })}>2026–2027 Bridal &amp; Reception Edit</button>
          <button type="button" onClick={() => onBookVisit?.()}>Book Private Bridal Trial</button>
          <a href={waUrl} target="_blank" rel="noreferrer">Wholesale &amp; Trousseau Desk</a>
        </div>

        <div className="kef-col">
          <small>SHOP COLLECTIONS</small>
          <button type="button" onClick={() => onOpenExplore?.({ category: 'Kanchipuram Pattu' })}>Kanchipuram Pattu Sarees</button>
          <button type="button" onClick={() => onOpenExplore?.({ category: 'Churidars & Anarkalis' })}>Silk Churidars &amp; Anarkalis</button>
          <button type="button" onClick={() => onOpenExplore?.({ category: 'Kurtis' })}>Handloom &amp; Daily Kurtis</button>
          <button type="button" onClick={() => onOpenExplore?.({ category: 'Western & Indo-Western' })}>Modest Western Couture</button>
          <button type="button" onClick={() => onOpenExplore?.({ category: 'Leggings & Accessories' })}>Today&apos;s ₹149–₹249 Flash Deals</button>
        </div>

        <div className="kef-col">
          <small>CONSUMER POLICY &amp; HELP</small>
          <button type="button" onClick={onOpenOrders}>Track Live Order &amp; Scans</button>
          <button type="button" onClick={onOpenOrders}>7-Day Returns &amp; Replacements</button>
          <button type="button" onClick={onOpenOrders}>Download GST Tax Invoice</button>
          <a href={waUrl} target="_blank" rel="noreferrer">Cash on Delivery &amp; Payment FAQ</a>
          <a href={waUrl} target="_blank" rel="noreferrer">Silk Mark Authenticity Guarantee</a>
        </div>

        <div className="kef-col kef-office-col">
          <small>REGISTERED FLAGSHIP OFFICE</small>
          <p className="kef-office-line">
            <MapPin size={13} />
            <span>Kaavya Silks Direct Pvt. Ltd., No. 18 Gandhi Road, Kanchipuram &amp; Nungambakkam, Chennai, Tamil Nadu — 631501</span>
          </p>
          <a href="tel:+917305157325" className="kef-contact-link">
            <Phone size={13} />
            <span>+91 73051 57325 (10 AM – 9 PM IST)</span>
          </a>
          <a href="mailto:lokesh152005@gmail.com" className="kef-contact-link">
            <Mail size={13} />
            <span>lokesh152005@gmail.com</span>
          </a>
          <div className="kef-cin">Silk Mark Lic: CSB-TN-KNC-1968-0412 · GSTIN: 33AABCK1968L1Z5</div>
        </div>
      </div>

      {/* Bottom Legal & Payment Chips Bar */}
      <div className="kef-bottom-bar">
        <span>© {new Date().getFullYear()} Kaavya Silks Direct Flagship · Crafted by Innovation Hacks (LokiUX)</span>
        <div className="kef-pay-chips">
          <span>100% Secure Online Pay</span>
          <span>UPI &amp; Cards</span>
          <span>Cash on Delivery</span>
          <span>Insured Air Cargo</span>
        </div>
      </div>
    </footer>
  );
}
