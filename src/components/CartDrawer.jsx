import React, { useMemo, useRef, useState } from 'react';
import {
  X,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Heart,
  RotateCcw,
  Plus,
  MapPin,
  Tag,
  CheckCircle2,
  Bookmark,
} from 'lucide-react';
import LuxurySelect from './LuxurySelect';

const GARMENT_SIZES = ['32', '34', '36', '38', '40', '42'];
const SAREE_BLOUSE_FITS = ['Unstitched', 'Size 34', 'Size 36', 'Size 38', 'Size 40'];

const QUICK_COUPONS = [
  { code: 'KAAVYA10', label: '10% Instant Off', minOrder: 499, calc: (sub) => Math.min(2500, Math.round(sub * 0.1)) },
  { code: 'SILK500', label: '₹500 Flat Off (₹3,999+)', minOrder: 3999, calc: () => 500 },
];

/**
 * Kaavya V15 Zero-Friction Enterprise Shopping Bag & Liked Drawer
 * Solves top Indian e-commerce (Flipkart/Amazon/Meesho/Myntra) cart pain points:
 *  - 1-Tap "Clear All" (Remove All) + 6-second instant Undo bar (zero accidental deletion regret!)
 *  - Inline Size / Blouse Fit switcher right inside Bag (no delete-and-re-add!)
 *  - 1-Tap "Save for Later" (Bag <-> Liked Items)
 *  - "Complete Your Look" Quick-Add carousel directly inside Bag
 *  - Upfront 6-digit Pincode Delivery & COD checker BEFORE checkout
 *  - 1-Tap Best Coupon picker + 100% Transparent Zero-Hidden-Fee Bill Breakdown (₹0 Platform Fee!)
 */
export default function CartDrawer({
  open,
  items = [],
  catalog = [],
  wishlistItems = [],
  appliedCouponCode = '',
  onApplyCoupon,
  onClose,
  onRemove,
  onClearAll,
  onRestoreBag,
  onUpdateQty,
  onUpdateItemSpec,
  onSaveForLater,
  onQuickAddProduct,
  onCheckout,
  onSelectProduct,
  onToggleWishlist,
  onMoveWishlistToBag,
}) {
  const [activeTab, setActiveTab] = useState('bag'); // 'bag' | 'liked'
  const [undoBanner, setUndoBanner] = useState(null); // { label, snapshot }
  const undoTimerRef = useRef(null);
  const [pincode, setPincode] = useState('632006');
  const [pincodeResult, setPincodeResult] = useState('Insured Air by Thu · COD & Online Pay Ready');

  const subtotal = items.reduce((sum, it) => sum + Number(it.price || 0) * (it.qty || 1), 0);
  const mrpTotal = items.reduce((sum, it) => {
    const unitMrp = Number(it.mrp || Math.round(Number(it.price || 0) * 1.32));
    return sum + Math.max(unitMrp, Number(it.price || 0)) * (it.qty || 1);
  }, 0);
  const totalPieces = items.reduce((sum, it) => sum + (it.qty || 1), 0);

  const activeCouponObj = useMemo(() => {
    if (!appliedCouponCode) return null;
    const found = QUICK_COUPONS.find((c) => c.code === appliedCouponCode);
    if (!found || subtotal < found.minOrder) return null;
    return found;
  }, [appliedCouponCode, subtotal]);

  const couponSavings = activeCouponObj ? activeCouponObj.calc(subtotal) : 0;
  const grandTotal = Math.max(0, subtotal - couponSavings);
  const totalSavings = Math.max(0, mrpTotal - subtotal) + couponSavings;

  // Smart Quick-Add Suggestions directly inside the Bag (excludes items already in bag)
  const quickAddPool = useMemo(() => {
    const inBagIds = new Set(items.map((x) => x.productId || x.id));
    const priorityCats = ['Designer Blouses', 'Shawls & Dupattas', 'Leggings & Accessories', 'Kurtis', 'Churidars & Anarkalis'];
    const scored = (catalog || [])
      .filter((p) => p && p.img && !inBagIds.has(p.id))
      .sort((a, b) => {
        const ai = priorityCats.indexOf(a.category);
        const bi = priorityCats.indexOf(b.category);
        return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
      });
    return scored.slice(0, 10);
  }, [catalog, items]);

  const triggerUndo = (label, snapshot) => {
    clearTimeout(undoTimerRef.current);
    setUndoBanner({ label, snapshot });
    undoTimerRef.current = setTimeout(() => setUndoBanner(null), 6500);
  };

  const handleRemoveWithUndo = (idx) => {
    const snapshot = [...items];
    const target = items[idx];
    onRemove(idx);
    if (target) triggerUndo(`Removed "${target.name}"`, snapshot);
  };

  const handleClearAllWithUndo = () => {
    if (!items.length) return;
    const snapshot = [...items];
    onClearAll?.();
    triggerUndo(`Cleared all ${totalPieces} piece${totalPieces > 1 ? 's' : ''} from bag`, snapshot);
  };

  const handleUndoRestore = () => {
    if (!undoBanner?.snapshot) return;
    onRestoreBag?.(undoBanner.snapshot);
    clearTimeout(undoTimerRef.current);
    setUndoBanner(null);
  };

  const handleVerifyPincode = (e) => {
    e.preventDefault();
    const clean = pincode.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);
    if (clean.length !== 6) {
      setPincodeResult('Enter a valid 6-digit Indian pincode');
      return;
    }
    const isSouth = /^[56]/.test(clean);
    setPincodeResult(
      isSouth
        ? `Express Insured Air to ${clean} in 1–2 days · COD & Online Pay Available`
        : `Free Insured Air to ${clean} in 3–4 days · COD & Online Pay Available`
    );
  };

  const isGarmentItem = (item) => {
    const txt = `${item.tag || ''} ${item.category || ''} ${item.name || ''}`.toLowerCase();
    return /churidar|anarkali|kurti|dress|midi|gown|co-ord|lehenga|blouse|western|legging/.test(txt);
  };

  return (
    <>
      <div className={`drawer-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`cart-drawer v15-cart-drawer ${open ? 'is-open' : ''}`} aria-label="Couture Shopping Bag and Liked Items">
        <div className="cd-head">
          <div>
            <small>KAAVYA SILKS · ZERO HIDDEN FEES</small>
            <h3>{activeTab === 'bag' ? `Shopping Bag (${totalPieces})` : `Liked Pieces (${wishlistItems.length})`}</h3>
          </div>
          <div className="v15-cd-head-actions">
            {activeTab === 'bag' && items.length > 0 && (
              <button
                type="button"
                className="v15-clear-bag-btn"
                onClick={handleClearAllWithUndo}
                title="Remove all items from bag"
              >
                <Trash2 size={13} />
                <span>Clear All</span>
              </button>
            )}
            <button type="button" className="cd-close" onClick={onClose} aria-label="Close Bag">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Segmented Bag / Liked Items Switcher */}
        <div className="cd-mode-tabs">
          <button
            type="button"
            className={activeTab === 'bag' ? 'is-active' : ''}
            onClick={() => setActiveTab('bag')}
          >
            <ShoppingBag size={14} />
            <span>Bag ({totalPieces})</span>
          </button>
          <button
            type="button"
            className={activeTab === 'liked' ? 'is-active' : ''}
            onClick={() => setActiveTab('liked')}
          >
            <Heart size={14} fill={wishlistItems.length > 0 ? 'currentColor' : 'none'} />
            <span>Saved / Liked ({wishlistItems.length})</span>
          </button>
        </div>

        {/* Instant 1-Tap Undo Bar (Solves Accidental Deletion Frustration!) */}
        {undoBanner && (
          <div className="v15-undo-strip" role="status">
            <span>{undoBanner.label}</span>
            <button type="button" onClick={handleUndoRestore}>
              <RotateCcw size={13} /> Undo
            </button>
          </div>
        )}

        {activeTab === 'bag' && items.length > 0 && (
          <div className="cd-trust-banner v15-anti-friction-bar">
            <ShieldCheck size={14} />
            <span>₹0 Platform Fee · OTP Handover Protected · 7-Day Free Size Exchange</span>
          </div>
        )}

        <div className="cd-body">
          {activeTab === 'bag' ? (
            <>
              {/* Upfront Pincode Checker Inside Bag (No Checkout Surprise!) */}
              {items.length > 0 && (
                <form className="v15-cart-pin-box" onSubmit={handleVerifyPincode}>
                  <div className="v15-cp-row">
                    <MapPin size={14} />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="Delivery Pincode"
                      aria-label="Delivery Pincode"
                    />
                    <button type="submit">Check</button>
                  </div>
                  <small className="v15-cp-eta">
                    <CheckCircle2 size={12} /> {pincodeResult}
                  </small>
                </form>
              )}

              {items.length === 0 ? (
                <div className="cd-empty">
                  <ShoppingBag size={36} />
                  <strong>Your shopping bag is empty</strong>
                  <p>Add any Kanchipuram saree, churidar, kurti, or quick-add curated essentials right below.</p>
                  {wishlistItems.length > 0 && (
                    <button
                      type="button"
                      className="cd-view-liked-btn"
                      onClick={() => setActiveTab('liked')}
                    >
                      <Heart size={14} /> View Your {wishlistItems.length} Liked Piece{wishlistItems.length > 1 ? 's' : ''}
                    </button>
                  )}
                </div>
              ) : (
                items.map((item, idx) => {
                  const sizeOptions = isGarmentItem(item) ? GARMENT_SIZES : SAREE_BLOUSE_FITS;
                  const currentSize = item.size || item.blouseSize || sizeOptions[2];
                  return (
                    <div className="cd-item v15-cd-item" key={`${item.id}-${idx}`}>
                      <img
                        src={item.img}
                        alt={item.name}
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          onClose();
                          onSelectProduct?.(item);
                        }}
                      />
                      <div className="cd-item-info">
                        <small>{item.tag || 'Kaavya Couture'}</small>
                        <strong
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            onClose();
                            onSelectProduct?.(item);
                          }}
                        >
                          {item.name}
                        </strong>

                        {/* Inline Size / Fit Switcher (Custom Luxury Dropdown — Zero Native Android Grey Popup!) */}
                        <div className="v15-cart-inline-controls">
                          <div className="v15-cart-size-select">
                            <span>{isGarmentItem(item) ? 'Size:' : 'Blouse:'}</span>
                            <LuxurySelect
                              compact
                              label={isGarmentItem(item) ? 'Select Garment Size' : 'Select Blouse Fit'}
                              value={sizeOptions.includes(currentSize) ? currentSize : sizeOptions[0]}
                              options={sizeOptions}
                              onChange={(val) => onUpdateItemSpec?.(idx, { size: val, blouseSize: val })}
                            />
                          </div>

                          <button
                            type="button"
                            className="v15-save-later-link"
                            onClick={() => {
                              const snapshot = [...items];
                              onSaveForLater?.(idx, item);
                              triggerUndo(`Moved "${item.name}" to Saved`, snapshot);
                            }}
                          >
                            <Bookmark size={11} /> Save for Later
                          </button>
                        </div>

                        <div className="cd-price-qty-row">
                          <span className="v15-cd-price">
                            ₹{(Number(item.price || 0) * (item.qty || 1)).toLocaleString('en-IN')}
                          </span>
                          <div className="cd-qty-mini">
                            <button type="button" onClick={() => onUpdateQty(idx, -1)} aria-label="Decrease quantity">−</button>
                            <b>{item.qty || 1}</b>
                            <button type="button" onClick={() => onUpdateQty(idx, 1)} aria-label="Increase quantity">+</button>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cd-remove"
                        onClick={() => handleRemoveWithUndo(idx)}
                        aria-label="Remove item"
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })
              )}

              {/* 1-Tap Best Coupon Picker Inside Bag */}
              {items.length > 0 && (
                <div className="v15-cart-coupons">
                  <div className="v15-cc-head">
                    <Tag size={13} />
                    <span>Instant Boutique Offers (1-Tap Apply)</span>
                  </div>
                  <div className="v15-cc-pills">
                    {QUICK_COUPONS.map((c) => {
                      const eligible = subtotal >= c.minOrder;
                      const isApplied = appliedCouponCode === c.code && eligible;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          disabled={!eligible}
                          className={`v15-cc-pill ${isApplied ? 'is-applied' : ''}`}
                          onClick={() => onApplyCoupon?.(isApplied ? '' : c.code)}
                        >
                          <strong>{c.code}</strong>
                          <small>{eligible ? (isApplied ? 'Applied ✓' : c.label) : `Add ₹${(c.minOrder - subtotal).toLocaleString('en-IN')} more`}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick-Add Directly Inside Cart ("Complete Your Look") */}
              {quickAddPool.length > 0 && (
                <div className="v15-cart-quickadd">
                  <div className="v15-cqa-head">
                    <span>QUICK ADD TO BAG · COMPLETE THE LOOK</span>
                  </div>
                  <div className="v15-cqa-strip">
                    {quickAddPool.map((prod) => (
                      <div className="v15-cqa-card" key={prod.id}>
                        <img
                          src={prod.img}
                          alt={prod.name}
                          loading="lazy"
                          onClick={() => {
                            onClose();
                            onSelectProduct?.(prod);
                          }}
                        />
                        <div className="v15-cqa-meta">
                          <strong>{prod.short || prod.name}</strong>
                          <span>₹{Number(prod.price || 0).toLocaleString('en-IN')}</span>
                        </div>
                        <button
                          type="button"
                          className="v15-cqa-add-btn"
                          onClick={() => onQuickAddProduct?.(prod)}
                        >
                          <Plus size={12} /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : wishlistItems.length === 0 ? (
            <div className="cd-empty">
              <Heart size={36} />
              <strong>No saved pieces yet</strong>
              <p>Tap the heart icon anywhere or "Save for Later" in your bag to keep favorites ready here.</p>
            </div>
          ) : (
            <>
              <div className="v15-liked-top-bar">
                <span>{wishlistItems.length} saved piece{wishlistItems.length > 1 ? 's' : ''}</span>
                <button
                  type="button"
                  className="v15-move-all-btn"
                  onClick={() => {
                    wishlistItems.forEach((p) => onMoveWishlistToBag?.(p));
                    setActiveTab('bag');
                  }}
                >
                  <Plus size={13} /> Move All to Bag
                </button>
              </div>
              {wishlistItems.map((prod) => (
                <div className="cd-item cd-liked-card" key={prod.id}>
                  <img
                    src={prod.img}
                    alt={prod.name}
                    style={{ cursor: 'pointer' }}
                    onClick={() => {
                      onClose();
                      onSelectProduct?.(prod);
                    }}
                  />
                  <div className="cd-item-info">
                    <small>{prod.category}</small>
                    <strong
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        onClose();
                        onSelectProduct?.(prod);
                      }}
                    >
                      {prod.name}
                    </strong>
                    <div className="cd-liked-actions">
                      <span>₹{Number(prod.price || 0).toLocaleString('en-IN')}</span>
                      <button
                        type="button"
                        className="cd-move-bag-btn"
                        onClick={() => {
                          onMoveWishlistToBag?.(prod);
                          setActiveTab('bag');
                        }}
                      >
                        Add to Bag
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="cd-remove"
                    onClick={() => onToggleWishlist?.(prod.id)}
                    aria-label="Remove from Liked"
                    title="Remove from Liked"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        {activeTab === 'bag' && (
          <div className="cd-foot v15-cd-foot">
            {items.length > 0 && (
              <div className="v15-bill-summary">
                <div><span>Platform &amp; Handling Fee</span><b className="v15-free-tag">₹0 FREE</b></div>
                <div><span>Insured Air Delivery</span><b className="v15-free-tag">FREE</b></div>
                {couponSavings > 0 && (
                  <div><span>Coupon ({activeCouponObj.code})</span><b className="v15-save-tag">−₹{couponSavings.toLocaleString('en-IN')}</b></div>
                )}
                {totalSavings > 0 && (
                  <div className="v15-savings-note">You save ₹{totalSavings.toLocaleString('en-IN')} on this order</div>
                )}
              </div>
            )}
            <div className="cd-total-row">
              <span>Grand Total (All Taxes Included)</span>
              <strong>₹{grandTotal.toLocaleString('en-IN')}</strong>
            </div>
            <button
              type="button"
              className="wine-cta-btn full"
              disabled={items.length === 0}
              onClick={onCheckout}
            >
              <span>Proceed to Express Checkout</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
