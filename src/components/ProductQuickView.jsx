import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Star,
  Award,
  ShoppingBag,
  Zap,
  ShieldCheck,
  Truck,
  Sparkles,
  Check,
  MapPin,
} from 'lucide-react';

const BLOUSE_SIZES = ['32', '34', '36', '38', '40', 'Custom'];

export default function ProductQuickView({ product, onClose, onAddToBag, onBuyNow }) {
  const [tailorBlouse, setTailorBlouse] = useState(true);
  const [blouseSize, setBlouseSize] = useState('36');
  const [fallPico, setFallPico] = useState(true);
  const [pincode, setPincode] = useState('632006');
  const [pinChecked, setPinChecked] = useState(true);

  if (!product) return null;

  const basePrice = Number(product.price || product.priceNum || 58500);
  const mrpPrice = Number(product.mrp || product.mrpNum || Math.round(basePrice * 1.12));
  const tailorFee = tailorBlouse ? 6500 : 0;
  const finalPrice = basePrice + tailorFee;
  const savePct = Math.max(8, Math.round(((mrpPrice - basePrice) / mrpPrice) * 100));

  const buildCartPayload = () => ({
    id: `${product.id}-${tailorBlouse ? `b${blouseSize}` : 'saree'}`,
    name: product.name || product.title,
    price: finalPrice,
    qty: 1,
    img: product.img,
    tag: product.tag || product.region || 'Kanchipuram Silk',
    blouseSize: tailorBlouse ? `Size ${blouseSize} · Tailored` : 'Unstitched Blouse Piece',
    fallPico,
  });

  return (
    <AnimatePresence>
      <motion.div
        className="modal-glass-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="quickview-modal"
          initial={{ opacity: 0, scale: 0.92, y: 28 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label="Saree Quick View"
        >
          <button type="button" className="modal-x-btn" onClick={onClose} aria-label="Close Quick View">
            <X size={18} />
          </button>

          <div className="qv-grid">
            {/* Left Studio Spotlight Stage */}
            <div className="qv-visual-stage">
              <span className="qv-silkmark-badge">
                <Award size={13} /> SILK MARK CERTIFIED · {product.silkMark || 'SM-KNC-9042'}
              </span>
              <motion.img
                src={product.img}
                alt={product.name || product.title}
                className="qv-saree-img"
                whileHover={{ scale: 1.05, rotateY: 6 }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              />
              <div className="qv-trust-strip">
                <span><ShieldCheck size={13} /> Pure 24K Zari</span>
                <span><Truck size={13} /> Insured Express Air</span>
              </div>
            </div>

            {/* Right Amazon/Flipkart-Luxury Purchase Dossier */}
            <div className="qv-details">
              <span className="kicker-wine">{product.region || product.category || 'KAAVYA FLAGSHIP ATELIER'}</span>
              <h3 className="qv-title">{product.name || product.title}</h3>

              <div className="qv-rating-row">
                <span className="qv-star-pill">
                  <Star size={12} fill="currentColor" /> {product.rating || '4.9'}
                </span>
                <small>{product.reviews || 148} Verified Brides · In Stock at Chennai Flagship</small>
              </div>

              <div className="qv-price-block">
                <strong>₹{finalPrice.toLocaleString('en-IN')}</strong>
                <del>₹{(mrpPrice + tailorFee).toLocaleString('en-IN')}</del>
                <span className="qv-save-tag">{savePct}% Atelier Privilege</span>
              </div>

              <p className="qv-note">
                {product.note || 'Handwoven pure 3-ply mulberry silk crafted over 210 loom hours with authentic silver-core 24K gold zari.'}
              </p>

              {/* Interactive Couture Tailoring & Fall-Pico Options */}
              <div className="qv-options-card">
                <label className="qv-check-row">
                  <input
                    type="checkbox"
                    checked={fallPico}
                    onChange={(e) => setFallPico(e.target.checked)}
                  />
                  <div>
                    <strong>Complimentary Silk Fall &amp; Zari Pico</strong>
                    <small>Hand-finished by our Chennai master tailors</small>
                  </div>
                  <span className="qv-free-tag">FREE</span>
                </label>

                <label className="qv-check-row">
                  <input
                    type="checkbox"
                    checked={tailorBlouse}
                    onChange={(e) => setTailorBlouse(e.target.checked)}
                  />
                  <div>
                    <strong>Custom Embroidered Couture Blouse</strong>
                    <small>Padded silk lining · Perfect custom fit</small>
                  </div>
                  <span className="qv-addon-fee">+₹6,500</span>
                </label>

                {tailorBlouse && (
                  <div className="qv-size-row">
                    <span>Blouse Size (Inches):</span>
                    <div className="qv-size-pills">
                      {BLOUSE_SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          className={blouseSize === sz ? 'active' : ''}
                          onClick={() => setBlouseSize(sz)}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Pincode Delivery Estimator */}
              <div className="qv-pin-box">
                <MapPin size={15} />
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => {
                    setPincode(e.target.value.replace(/\D/g, ''));
                    setPinChecked(false);
                  }}
                  placeholder="Enter 6-digit pincode"
                />
                <button type="button" onClick={() => setPinChecked(pincode.length === 6)}>
                  Check
                </button>
              </div>
              {pinChecked && (
                <div className="qv-pin-ok">
                  <Check size={14} /> Free Insured Royal Box Delivery to <strong>{pincode}</strong> in 2–3 Days
                </div>
              )}

              {/* Primary E-Commerce Actions */}
              <div className="qv-cta-row">
                <button
                  type="button"
                  className="qv-add-btn"
                  onClick={(e) => {
                    onAddToBag(buildCartPayload(), e);
                    onClose();
                  }}
                >
                  <ShoppingBag size={16} />
                  <span>Add to Bag</span>
                </button>
                <button
                  type="button"
                  className="wine-cta-btn qv-buy-btn"
                  onClick={() => {
                    onBuyNow(buildCartPayload());
                    onClose();
                  }}
                >
                  <Zap size={16} fill="currentColor" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
