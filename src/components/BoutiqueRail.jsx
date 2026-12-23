import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowRight, ChevronLeft, ChevronRight, Sun, Flame, Moon } from 'lucide-react';
import { ALL_PRODUCTS, RAIL_ITEMS, resolveProduct } from '../data/collections';

const MIRROR_CATS = ['All Edit', 'Kanchipuram Pattu', 'Churidars & Anarkalis', 'Kurtis', 'Designer Blouses', 'Shawls & Dupattas'];

const STUDIO_LIGHTS = [
  { id: 'daylight', label: 'Daylight Gallery', icon: Sun, bg: 'radial-gradient(circle at 50% 24%, #ffffff 0%, #f6efe4 68%, #ebe0d0 100%)', sheen: 'rgba(255,255,255,0.55)' },
  { id: 'temple', label: 'Temple Lamp', icon: Flame, bg: 'radial-gradient(circle at 50% 22%, #fff8e6 0%, #f7e4bc 64%, #ebd09e 100%)', sheen: 'rgba(245,216,142,0.55)' },
  { id: 'ballroom', label: 'Evening Glow', icon: Moon, bg: 'radial-gradient(circle at 50% 20%, #fff6f8 0%, #f1dfe6 66%, #e5ced8 100%)', sheen: 'rgba(255,220,234,0.55)' },
];

/**
 * Kaavya V12 Illuminated Atelier Mirror + Interactive Hanging Garment Rail:
 * - ZERO Sparkles/Star icons (replaced with sleek Moon icon!)
 * - Interactive horizontal brushed-brass garment rail beneath the arched mirror (inspired by reference "Every silk, on the rail")
 * - Tap any hanging saree/blouse/churidar on the rail to step it right into the dressing mirror!
 */
export default function BoutiqueRail({ onAddToBag, onBuyNow, onSelectProduct }) {
  const [activeCat, setActiveCat] = useState('All Edit');
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightId, setLightId] = useState('daylight');
  const [isDragging, setIsDragging] = useState(false);
  const sectionRef = useRef(null);
  const manualPauseRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);
  const activeLight = STUDIO_LIGHTS.find((l) => l.id === lightId) || STUDIO_LIGHTS[0];

  const items = useMemo(() => {
    const churidarsAndKurtis = ALL_PRODUCTS.filter(
      (p) => p.category === 'Churidars & Anarkalis' || p.category === 'Kurtis'
    ).slice(0, 6);
    const railMapped = RAIL_ITEMS.map((r) => ({
      ...resolveProduct(r.linkedId || r),
      mirrorImg: r.modelImg || r.img,
      railThumb: r.img || r.modelImg,
    }));
    const pool = [...railMapped, ...churidarsAndKurtis.map((p) => ({ ...p, mirrorImg: p.img, railThumb: p.img }))];
    const dedup = [];
    const seen = new Set();
    pool.forEach((p) => {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        dedup.push(p);
      }
    });
    if (activeCat === 'All Edit') return dedup.slice(0, 10);
    return dedup.filter((p) => p.category === activeCat);
  }, [activeCat]);

  const n = items.length;
  const safeIdx = n ? activeIdx % n : 0;
  const activeItem = items[safeIdx] || items[0];
  const prevItem = n > 1 ? items[(safeIdx - 1 + n) % n] : null;
  const nextItem = n > 1 ? items[(safeIdx + 1) % n] : null;

  useEffect(() => {
    if (n <= 1) return;
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const tid = setInterval(() => {
      if (!inView || Date.now() < manualPauseRef.current) return;
      setActiveIdx((i) => (i + 1) % n);
    }, 2800);
    return () => {
      clearInterval(tid);
      io.disconnect();
    };
  }, [n]);

  const step = (d) => {
    manualPauseRef.current = Date.now() + 4500;
    setActiveIdx((i) => (i + d + n) % n);
  };

  const handleMirrorDown = (e) => {
    if (e.target.closest('.maf-nav-arrows') || e.target.closest('.v11-mirror-lights')) return;
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
    setIsDragging(true);
    manualPauseRef.current = Date.now() + 4800;
  };
  const handleMirrorMove = (e) => {
    const st = swipeRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 10) st.moved = true;
    if (Math.abs(dx) >= 44) {
      step(dx < 0 ? 1 : -1);
      st.startX = e.clientX;
    }
  };
  const handleMirrorEnd = () => {
    if (!swipeRef.current.active) return;
    const wasMoved = swipeRef.current.moved;
    swipeRef.current.active = false;
    setIsDragging(false);
    if (wasMoved) setTimeout(() => { swipeRef.current.moved = false; }, 90);
  };
  const handleMirrorWheel = (e) => {
    const primary = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(primary) > 12) {
      if (Date.now() < wheelCoolRef.current) return;
      wheelCoolRef.current = Date.now() + 260;
      step(primary > 0 ? 1 : -1);
    }
  };

  if (!activeItem) return null;

  const makePayload = (item) => ({
    id: item.id,
    productId: item.id,
    name: item.name,
    price: item.price,
    qty: 1,
    img: item.mirrorImg || item.img,
    tag: item.category,
  });

  return (
    <section ref={sectionRef} className="mirror-atelier-section v10-mirror-centered v12-brass-rail-mirror" id="the-rail">
      <div className="section-shell">
        <div className="section-head-center">
          <span className="kicker-wine">THE DRESSING ROOM EDIT · EVERY SILK ON THE RAIL</span>
          <h2 className="couture-h2">Curated in the Mirror.</h2>
          <p className="section-lead">
            Pick any silk hanging along our brushed-brass atelier rail and test its drape under daylight, temple lamp, or evening glow.
          </p>

          <div className="rail-filter-pills" role="tablist">
            {MIRROR_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-pill ${activeCat === cat ? 'active' : ''}`}
                onClick={() => {
                  manualPauseRef.current = Date.now() + 4500;
                  setActiveCat(cat);
                  setActiveIdx(0);
                }}
              >
                <span>{cat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* CENTERED GRAND ARCHED MIRROR + FLOATING PREV/NEXT SILHOUETTES (SWIPEABLE!) */}
        <div
          className={`v10-mirror-trio v15-swipeable-stage ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handleMirrorDown}
          onPointerMove={handleMirrorMove}
          onPointerUp={handleMirrorEnd}
          onPointerCancel={handleMirrorEnd}
          onPointerLeave={handleMirrorEnd}
          onWheel={handleMirrorWheel}
        >
          {prevItem && (
            <button
              type="button"
              className="v10-mirror-wing left"
              onClick={() => step(-1)}
              aria-label={`Preview ${prevItem.name}`}
            >
              <img src={prevItem.mirrorImg || prevItem.img} alt={prevItem.name} loading="lazy" />
              <span>{prevItem.short || prevItem.name}</span>
            </button>
          )}

          <div className="mirror-arch-frame v10-hero-arch v11-luminous-mirror">
            {/* Interactive Dressing Room Lighting Switcher (ZERO Sparkle Icons!) */}
            <div className="v11-mirror-lights" role="group" aria-label="Dressing Room Lighting">
              {STUDIO_LIGHTS.map((l) => {
                const LIcon = l.icon;
                return (
                  <button
                    key={l.id}
                    type="button"
                    className={`v11-light-pill ${lightId === l.id ? 'is-active' : ''}`}
                    onClick={() => setLightId(l.id)}
                  >
                    <LIcon size={12} />
                    <span>{l.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="maf-brass-rim" style={{ '--mirror-sheen': activeLight.sheen }}>
              <div className="maf-glass-bg" style={{ background: activeLight.bg }} />
              <div className="v11-mirror-glint" aria-hidden="true" />
              <motion.button
                key={activeItem.id}
                type="button"
                className="maf-model-btn"
                initial={{ opacity: 0.35, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => onSelectProduct(resolveProduct(activeItem))}
              >
                <img src={activeItem.mirrorImg || activeItem.img} alt={activeItem.name} />
              </motion.button>
              <div className="maf-nav-arrows">
                <button type="button" className="round-arrow small-arrow" onClick={() => step(-1)} aria-label="Previous piece">
                  <ChevronLeft size={16} />
                </button>
                <button type="button" className="round-arrow small-arrow" onClick={() => step(1)} aria-label="Next piece">
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {nextItem && (
            <button
              type="button"
              className="v10-mirror-wing right"
              onClick={() => step(1)}
              aria-label={`Preview ${nextItem.name}`}
            >
              <img src={nextItem.mirrorImg || nextItem.img} alt={nextItem.name} loading="lazy" />
              <span>{nextItem.short || nextItem.name}</span>
            </button>
          )}
        </div>

        {/* INTERACTIVE BRUSHED-BRASS GARMENT RAIL BAR */}
        <div className="v12-garment-rail-bar">
          <div className="v12-brass-rod" aria-hidden="true" />
          <div className="v12-rail-hangers-row">
            {items.map((it, idx) => (
              <button
                key={it.id}
                type="button"
                className={`v12-hanger-slot ${idx === safeIdx ? 'is-active' : ''}`}
                onClick={() => {
                  manualPauseRef.current = Date.now() + 5500;
                  setActiveIdx(idx);
                }}
              >
                <span className="v12-hanger-hook" aria-hidden="true" />
                <img src={it.railThumb || it.img} alt={it.name} loading="lazy" />
                <small>{it.short || it.name}</small>
              </button>
            ))}
          </div>
        </div>

        {/* ANIMATED PRICE + QUICK BUY BAR RIGHT UNDER THE RAIL */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.id}
            className="v10-mirror-dock"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            <div className="vmd-info" onClick={() => onSelectProduct(resolveProduct(activeItem))} style={{ cursor: 'pointer' }}>
              <small>{activeItem.category} · {activeItem.occasion}</small>
              <strong>{activeItem.name}</strong>
              <span className="vmd-price">
                ₹{Number(activeItem.price).toLocaleString('en-IN')}
                {activeItem.mrp && <del>₹{Number(activeItem.mrp).toLocaleString('en-IN')}</del>}
              </span>
            </div>
            <div className="vmd-actions">
              <button
                type="button"
                className="qv-add-btn compact-pill"
                onClick={(e) => onAddToBag(makePayload(activeItem), e)}
              >
                <ShoppingBag size={14} />
                <span>Add to Bag</span>
              </button>
              <button
                type="button"
                className="wine-cta-btn compact"
                onClick={() => onBuyNow(makePayload(activeItem))}
              >
                <span>Buy Now</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
