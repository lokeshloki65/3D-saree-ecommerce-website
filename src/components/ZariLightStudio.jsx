import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { ALL_PRODUCTS, resolveProduct } from '../data/collections';

/**
 * Kaavya V14 Creative Auto-Gliding Western & Indo-Western Dress Runway ("Modern Couture. Effortless Poise."):
 * - Replaces the old day/night Zari spectrum feature completely!
 * - Smooth 3D floating dress runway (Center Hero + depth-scaled flanking silhouettes) cycling through
 *   our modest luxury Western & Indo-Western gowns, midis, co-ords & shirt dresses!
 * - Full Touch-Swipe, Mouse-Drag & Arrow support + Direct Add to Bag / Buy Now / Inspect!
 */
export default function ZariLightStudio({ onSelectProduct, onAddToBag, onBuyNow, onOpenExplore }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const sectionRef = useRef(null);
  const pauseUntilRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });

  const items = useMemo(() => {
    const west = ALL_PRODUCTS.filter(
      (p) => p.category === 'Western & Indo-Western' && p.id !== 'west-casual-denim-edit'
    );
    const extra = ALL_PRODUCTS.filter((p) => p.category === 'Lehengas & Half-Sarees').slice(0, 2);
    return [...west, ...extra];
  }, []);

  const n = items.length;
  const safeIdx = n ? activeIdx % n : 0;
  const current = items[safeIdx] || items[0];

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
      if (!inView || swipeRef.current.active || Date.now() < pauseUntilRef.current) return;
      setActiveIdx((prev) => (prev + 1) % n);
    }, 2200);
    return () => {
      clearInterval(tid);
      io.disconnect();
    };
  }, [n]);

  const step = (d) => {
    pauseUntilRef.current = Date.now() + 4500;
    setActiveIdx((prev) => (prev + d + n) % n);
  };

  if (!current) return null;

  const makePayload = (item) => ({
    id: item.id,
    productId: item.id,
    name: item.name,
    price: item.price,
    qty: 1,
    img: item.img,
    tag: item.category,
  });

  return (
    <section ref={sectionRef} className="v14-modern-runway" id="zari-studio">
      <div className="section-shell">
        <div className="v14-mr-head">
          <div>
            <span className="kicker-wine">CONTEMPORARY EVENING &amp; INDO-WESTERN EDIT</span>
            <h2 className="couture-h2">Modern Couture. Effortless Poise.</h2>
            <p className="section-lead">
              Sculpted satin midis, embroidered sheer-cape gowns, and tailored co-ord sets gliding smoothly across our gallery runway.
            </p>
          </div>
          <button
            type="button"
            className="text-arrow-link"
            onClick={() => onOpenExplore?.({ category: 'Western & Indo-Western' })}
          >
            <span>Shop All Modern Couture</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {/* 3D FLOATING DRESS RUNWAY STAGE (Swipeable on Mobile + Draggable on Desktop!) */}
        <div
          className="v14-runway-stage"
          onPointerDown={(e) => {
            swipeRef.current = { active: true, startX: e.clientX, moved: false };
            pauseUntilRef.current = Date.now() + 4800;
          }}
          onPointerMove={(e) => {
            const st = swipeRef.current;
            if (!st.active) return;
            const dx = e.clientX - st.startX;
            if (Math.abs(dx) > 10) st.moved = true;
            if (Math.abs(dx) >= 44) {
              step(dx < 0 ? 1 : -1);
              st.startX = e.clientX;
            }
          }}
          onPointerUp={() => {
            const moved = swipeRef.current.moved;
            swipeRef.current.active = false;
            if (moved) setTimeout(() => { swipeRef.current.moved = false; }, 80);
          }}
          onPointerCancel={() => { swipeRef.current.active = false; }}
          onPointerLeave={() => { swipeRef.current.active = false; }}
        >
          <div className="v14-runway-bg-word" aria-hidden="true">COUTURE</div>
          <div className="v14-runway-plinth" aria-hidden="true" />

          {items.map((dress, idx) => {
            let diff = idx - safeIdx;
            if (diff > n / 2) diff -= n;
            if (diff < -n / 2) diff += n;
            const abs = Math.abs(diff);
            const isCenter = diff === 0;
            const visible = isMobile ? abs <= 1 : abs <= 2;

            const tx = diff * (isMobile ? 158 : 246);
            const ty = abs * 16;
            const sc = isCenter ? 1.06 : abs === 1 ? 0.78 : 0.6;
            const op = !visible ? 0 : isCenter ? 1 : abs === 1 ? 0.68 : 0.28;

            return (
              <button
                key={dress.id}
                type="button"
                className={`v14-dress-figure ${isCenter ? 'is-center' : ''}`}
                style={{
                  transform: `translate(-50%, 0) translate3d(${tx}px, ${ty}px, 0) scale(${sc})`,
                  zIndex: 20 - abs * 4,
                  opacity: op,
                  pointerEvents: visible ? 'auto' : 'none',
                  filter: isCenter ? 'none' : `blur(${abs * 0.45}px) saturate(0.9)`,
                }}
                onClick={() => {
                  if (swipeRef.current.moved) return;
                  if (isCenter) onSelectProduct?.(resolveProduct(dress));
                  else {
                    pauseUntilRef.current = Date.now() + 4500;
                    setActiveIdx(idx);
                  }
                }}
              >
                <img src={dress.img} alt={dress.name} loading="lazy" draggable="false" />
                <span className="v14-dress-shadow" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        {/* FLOATING EDITORIAL ACTION BAR BELOW RUNWAY */}
        <motion.div
          key={current.id}
          className="v14-runway-bar"
          initial={{ opacity: 0.45, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div className="v14-rb-nav">
            <button type="button" className="round-arrow small-arrow" onClick={() => step(-1)} aria-label="Previous dress">
              <ChevronLeft size={16} />
            </button>
            <div className="v14-rb-copy" onClick={() => onSelectProduct?.(resolveProduct(current))} style={{ cursor: 'pointer' }}>
              <small>{String(safeIdx + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · {current.occasion}</small>
              <strong>{current.name}</strong>
              <span className="v14-rb-price">
                ₹{Number(current.price).toLocaleString('en-IN')}
                {current.mrp && <del>₹{Number(current.mrp).toLocaleString('en-IN')}</del>}
              </span>
            </div>
            <button type="button" className="round-arrow small-arrow" onClick={() => step(1)} aria-label="Next dress">
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="v14-rb-actions">
            <button
              type="button"
              className="qv-add-btn compact-pill"
              onClick={(e) => onAddToBag?.(makePayload(current), e)}
            >
              <ShoppingBag size={14} />
              <span>Add to Bag</span>
            </button>
            <button
              type="button"
              className="wine-cta-btn compact"
              onClick={() => onBuyNow?.(makePayload(current))}
            >
              <span>Buy Now</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
