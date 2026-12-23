import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ALL_PRODUCTS } from '../data/collections';

/**
 * Kaavya V13 Continuous Auto-Flowing Churidars & Kurtis Collection:
 * - Cycles smoothly across ALL 16 Churidars & Kurtis (not stuck on only 4!)
 * - Cleanly animates through Sets 1 → 2 → 3 → 4 automatically with smooth upward slide transitions,
 *   while the active spotlight glides calmly across all items in order!
 * - Pure transparent RGBA studio cutouts with ZERO rectangular box edges!
 */
export default function ChuridarShowcaseSection({ onSelectProduct, onAddToBag, onBuyNow, onOpenExplore }) {
  const [group, setGroup] = useState('All Ethnic');
  const [activeGlobalIdx, setActiveGlobalIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const sectionRef = useRef(null);
  const pauseUntilRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);

  const items = useMemo(() => {
    const churidars = ALL_PRODUCTS.filter((p) => p.category === 'Churidars & Anarkalis');
    const kurtis = ALL_PRODUCTS.filter((p) => p.category === 'Kurtis');
    if (group === 'Churidars & Anarkalis') return churidars;
    if (group === 'Kurtis') return kurtis;
    const mixed = [];
    const maxLen = Math.max(churidars.length, kurtis.length);
    for (let i = 0; i < maxLen; i++) {
      if (churidars[i]) mixed.push(churidars[i]);
      if (kurtis[i]) mixed.push(kurtis[i]);
    }
    return mixed;
  }, [group]);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / 4));

  // Automatically flow smoothly through ALL 16 Churidars & Kurtis one by one (Set 1 -> 2 -> 3 -> 4!)
  useEffect(() => {
    if (totalItems <= 1) return;
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const tid = setInterval(() => {
      if (!inView || Date.now() < pauseUntilRef.current) return;
      setActiveGlobalIdx((prev) => (prev + 1) % totalItems);
    }, 2400);
    return () => {
      clearInterval(tid);
      io.disconnect();
    };
  }, [totalItems]);

  const safeIdx = totalItems ? activeGlobalIdx % totalItems : 0;
  const safePage = Math.floor(safeIdx / 4);
  const slotInPage = safeIdx % 4;
  const current = items[safeIdx] || items[0];

  const pageFour = useMemo(() => {
    if (!items.length) return [];
    const start = safePage * 4;
    const slice = items.slice(start, start + 4);
    while (slice.length < Math.min(4, items.length)) {
      slice.push(items[(start + slice.length) % items.length]);
    }
    return slice;
  }, [items, safePage]);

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

  const stepPage = (delta) => {
    pauseUntilRef.current = Date.now() + 5000;
    const nextPage = (safePage + delta + totalPages) % totalPages;
    setActiveGlobalIdx((nextPage * 4) % totalItems);
  };

  const stepItem = (delta) => {
    pauseUntilRef.current = Date.now() + 4500;
    setActiveGlobalIdx((prev) => (prev + delta + totalItems) % totalItems);
  };

  const handleSwipeDown = (e) => {
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
    setIsDragging(true);
    pauseUntilRef.current = Date.now() + 5000;
  };
  const handleSwipeMove = (e) => {
    const st = swipeRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 10) st.moved = true;
    if (Math.abs(dx) >= 46) {
      stepItem(dx < 0 ? 1 : -1);
      st.startX = e.clientX;
    }
  };
  const handleSwipeEnd = () => {
    if (!swipeRef.current.active) return;
    const wasMoved = swipeRef.current.moved;
    swipeRef.current.active = false;
    setIsDragging(false);
    if (wasMoved) setTimeout(() => { swipeRef.current.moved = false; }, 90);
  };
  const handleSwipeWheel = (e) => {
    const primary = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(primary) > 12) {
      if (Date.now() < wheelCoolRef.current) return;
      wheelCoolRef.current = Date.now() + 260;
      stepItem(primary > 0 ? 1 : -1);
    }
  };

  return (
    <section ref={sectionRef} className="churidar-editorial-section v12-churidar-calm" id="churidars">
      <div className="section-shell">
        <div className="ces-header">
          <div>
            <span className="kicker-wine">
              CONTEMPORARY ETHNIC COUTURE · {String(safeIdx + 1).padStart(2, '0')} / {String(totalItems).padStart(2, '0')} LIVE
            </span>
            <h2 className="couture-h2">Silk Churidars &amp; Kurtis.</h2>
          </div>

          <div className="ces-tabs">
            {['All Ethnic', 'Churidars & Anarkalis', 'Kurtis'].map((g) => (
              <button
                key={g}
                type="button"
                className={group === g ? 'is-active' : ''}
                onClick={() => {
                  pauseUntilRef.current = Date.now() + 5000;
                  setGroup(g);
                  setActiveGlobalIdx(0);
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`ces-v10-grid v15-swipeable-stage ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handleSwipeDown}
          onPointerMove={handleSwipeMove}
          onPointerUp={handleSwipeEnd}
          onPointerCancel={handleSwipeEnd}
          onPointerLeave={handleSwipeEnd}
          onWheel={handleSwipeWheel}
        >
          {/* LEFT: PURE STUDIO WHITE FLOATING HERO */}
          <div className="ces-v10-hero v12-pure-canvas">
            <div
              className="ces-v10-hero-stage v12-seamless-stage"
              onClick={() => {
                if (!swipeRef.current.moved) onSelectProduct(current);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectProduct(current)}
            >
              <motion.img
                key={current.id}
                src={current.img}
                alt={current.name}
                draggable="false"
                initial={{ opacity: 0.3, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>

            <div className="ces-v10-hero-foot">
              <div>
                <h3>{current.name}</h3>
                <div className="ces-v10-price">
                  <strong>₹{Number(current.price).toLocaleString('en-IN')}</strong>
                  {current.mrp && <del>₹{Number(current.mrp).toLocaleString('en-IN')}</del>}
                </div>
              </div>
              <div className="ces-v10-actions">
                <button
                  type="button"
                  className="qv-add-btn compact-pill"
                  onClick={(e) => onAddToBag(makePayload(current), e)}
                >
                  <ShoppingBag size={14} />
                  <span>Add to Bag</span>
                </button>
                <button
                  type="button"
                  className="wine-cta-btn compact"
                  onClick={() => onBuyNow(makePayload(current))}
                >
                  <span>Buy Now</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: AUTO-FLOWING MULTI-SET 2x2 GALLERY (CYCLES ALL 16 CHURIDARS & KURTIS SMOOTHLY!) */}
          <div className="ces-v10-right">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${group}-page-${safePage}`}
                className="ces-v10-2x2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                {pageFour.map((item, idx) => {
                  const isSelected = idx === slotInPage;
                  const targetGlobal = (safePage * 4 + idx) % totalItems;
                  return (
                    <article
                      key={`${safePage}-${item.id}-${idx}`}
                      className={`ces-v10-mini-card v12-calm-card ${isSelected ? 'is-spotlighted' : ''}`}
                      onMouseEnter={() => {
                        pauseUntilRef.current = Date.now() + 4500;
                        setActiveGlobalIdx(targetGlobal);
                      }}
                    >
                      <button
                        type="button"
                        className="cv10-media v12-seamless-media"
                        onClick={() => onSelectProduct(item)}
                      >
                        <img src={item.img} alt={item.name} loading="lazy" />
                      </button>
                      <div className="cv10-body">
                        <button type="button" className="cv10-name" onClick={() => onSelectProduct(item)}>
                          {item.name}
                        </button>
                        <div className="cv10-foot">
                          <strong>₹{Number(item.price).toLocaleString('en-IN')}</strong>
                          <button
                            type="button"
                            className="cv10-add"
                            onClick={(e) => onAddToBag(makePayload(item), e)}
                          >
                            <ShoppingBag size={12} /> Add
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            <div className="v12-ces-bottom-bar">
              {totalPages > 1 && (
                <div className="v12-ces-pager">
                  <button type="button" className="round-arrow small-arrow" onClick={() => stepPage(-1)} aria-label="Previous 4 looks">
                    <ChevronLeft size={15} />
                  </button>
                  <span>Set {safePage + 1} / {totalPages}</span>
                  <button type="button" className="round-arrow small-arrow" onClick={() => stepPage(1)} aria-label="Next 4 looks">
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}

              <button
                type="button"
                className="ces-view-all-card"
                onClick={() => onOpenExplore({ category: group === 'All Ethnic' ? 'Churidars & Anarkalis' : group })}
              >
                <span>Explore All {items.length} Churidars &amp; Kurtis</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
