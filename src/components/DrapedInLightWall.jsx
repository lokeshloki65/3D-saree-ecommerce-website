import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Award, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { VELVET_GALLERY, resolveProduct } from '../data/collections';
import DraggableAutoCarousel from './DraggableAutoCarousel';

/**
 * Kaavya V15 Swipeable Scroll-Choreographed Gallery ("Draped in devotion. Worn in light.")
 * - Top Saree Ribbon is now a silky interactive DraggableAutoCarousel (swipe/drag left & right + auto-glide!)
 * - Centerpiece Stage ALSO supports touch swipe left/right, mouse drag, and horizontal wheel!
 */
export default function DrapedInLightWall({ onSelectProduct }) {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pauseUntilRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);
  const n = VELVET_GALLERY.length;

  useEffect(() => {
    const tid = setInterval(() => {
      if (swipeRef.current.active || Date.now() < pauseUntilRef.current) return;
      setActiveIdx((i) => (i + 1) % n);
    }, 3200);
    return () => clearInterval(tid);
  }, [n]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const descendY = useTransform(scrollYProgress, [0.1, 0.55, 0.88], [-28, 6, 22]);
  const descendScale = useTransform(scrollYProgress, [0.1, 0.52, 0.88], [0.94, 1.04, 1.01]);

  const current = VELVET_GALLERY[activeIdx];
  const resolvedCurrent = resolveProduct(current.id);
  const nextUp = VELVET_GALLERY[(activeIdx + 1) % n];
  const companions = [
    VELVET_GALLERY[(activeIdx + 1) % n],
    VELVET_GALLERY[(activeIdx + 2) % n],
    VELVET_GALLERY[(activeIdx + 3) % n],
  ];

  const selectIndex = (i) => {
    pauseUntilRef.current = Date.now() + 4800;
    setActiveIdx(((i % n) + n) % n);
  };

  const stepStage = (delta) => {
    pauseUntilRef.current = Date.now() + 4500;
    setActiveIdx((i) => (i + delta + n) % n);
  };

  const handleStageDown = (e) => {
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
    setIsDragging(true);
    pauseUntilRef.current = Date.now() + 4800;
  };
  const handleStageMove = (e) => {
    const st = swipeRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 10) st.moved = true;
    if (Math.abs(dx) >= 44) {
      stepStage(dx < 0 ? 1 : -1);
      st.startX = e.clientX;
    }
  };
  const handleStageEnd = () => {
    if (!swipeRef.current.active) return;
    const wasMoved = swipeRef.current.moved;
    swipeRef.current.active = false;
    setIsDragging(false);
    if (wasMoved) setTimeout(() => { swipeRef.current.moved = false; }, 90);
  };
  const handleStageWheel = (e) => {
    const primary = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(primary) > 12) {
      if (Date.now() < wheelCoolRef.current) return;
      wheelCoolRef.current = Date.now() + 260;
      stepStage(primary > 0 ? 1 : -1);
    }
  };

  return (
    <section ref={sectionRef} className="v10-drape-devotion" id="draped-light">
      <div className="section-shell">
        <div className="section-head-center">
          <span className="kicker-wine">SCROLL-CHOREOGRAPHED SILK GALLERY</span>
          <h2 className="couture-h2">Draped in devotion. Worn in light.</h2>
          <p className="section-lead">
            Swipe or scroll freely through our signature silk ribbon and centerpiece drape — tap any saree to step inside.
          </p>
        </div>

        {/* TOP INTERACTIVE SWIPEABLE + AUTO-GLIDING SAREE RIBBON */}
        <div className="v10-top-saree-strip v15-interactive-ribbon">
          <DraggableAutoCarousel
            speed={0.48}
            showArrows={false}
            ariaLabel="Heritage Saree Ribbon"
            trackClassName="v15-top-saree-drag-track"
          >
            {[...VELVET_GALLERY, ...VELVET_GALLERY].map((item, idx) => (
              <button
                key={`${item.id}-${idx}`}
                type="button"
                className={`v10-mini-drape-pill ${current.id === item.id ? 'is-active' : ''}`}
                onClick={() => selectIndex(idx % n)}
              >
                <img src={item.img} alt={item.name} loading="lazy" draggable="false" />
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.price}</span>
                </div>
              </button>
            ))}
          </DraggableAutoCarousel>
        </div>

        {/* DESKTOP BALANCED 3-COLUMN STAGE · MOBILE CLEAN SINGLE CENTERED SWIPEABLE SAREE */}
        <div className="v11-devotion-trio">
          {/* LEFT FLANK (Desktop Only): Atelier Provenance & Craft Dossier */}
          <aside className="v11-drape-flank v11-drape-flank-left">
            <span className="vdf-kicker">
              <Award size={13} /> ATELIER PROVENANCE
            </span>
            <h4>{current.name}</h4>
            <p className="vdf-note">
              {resolvedCurrent?.note || 'Hand-interlocked mulberry silk weave certified with pure Silk Mark authenticity and master finishing.'}
            </p>

            <div className="vdf-spec-list">
              <div>
                <small>ORIGIN &amp; WEAVE</small>
                <strong>{resolvedCurrent?.region || current.region}</strong>
              </div>
              <div>
                <small>ZARI &amp; FINISH</small>
                <strong>{resolvedCurrent?.zari || '24K Pure Gold Zari'}</strong>
              </div>
              <div>
                <small><Clock size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> LOOM HOURS</small>
                <strong>{resolvedCurrent?.hours || '180+ Master Hours'}</strong>
              </div>
            </div>

            <div className="vdf-quick-dots">
              {VELVET_GALLERY.slice(0, 6).map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={i === activeIdx ? 'is-active' : ''}
                  onClick={() => selectIndex(i)}
                  title={item.name}
                >
                  <img src={item.img} alt={item.name} loading="lazy" />
                </button>
              ))}
            </div>
          </aside>

          {/* CENTERPIECE SWIPEABLE + SCROLL-DESCENDING SAREE */}
          <div
            className={`v10-descend-stage v15-swipeable-stage ${isDragging ? 'is-dragging' : ''}`}
            onPointerDown={handleStageDown}
            onPointerMove={handleStageMove}
            onPointerUp={handleStageEnd}
            onPointerCancel={handleStageEnd}
            onPointerLeave={handleStageEnd}
            onWheel={handleStageWheel}
          >
            <div className="sdj-plinth-glow" aria-hidden="true" />
            <motion.div className="v10-descend-mover" style={{ y: descendY, scale: descendScale }}>
              <motion.button
                key={current.id}
                type="button"
                className="v10-descend-figure"
                initial={{ opacity: 0.35, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => {
                  if (swipeRef.current.moved) return;
                  onSelectProduct(resolvedCurrent);
                }}
              >
                <img src={current.img} alt={current.name} draggable="false" />
                <div className="sdj-floor-shadow" aria-hidden="true" />
              </motion.button>
            </motion.div>

            <div className="v15-stage-inline-nav">
              <button type="button" className="round-arrow small-arrow" onClick={() => stepStage(-1)} aria-label="Previous saree">
                <ChevronLeft size={16} />
              </button>
              <span className="v15-stage-counter">
                {String(activeIdx + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · Swipe Left / Right
              </span>
              <button type="button" className="round-arrow small-arrow" onClick={() => stepStage(1)} aria-label="Next saree">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* RIGHT FLANK (Desktop Only): Next Look Spotlight + Direct Action */}
          <aside className="v11-drape-flank v11-drape-flank-right">
            <span className="vdf-kicker">UP NEXT ON STAGE</span>
            <button
              type="button"
              className="vdf-next-card"
              onClick={() => selectIndex((activeIdx + 1) % n)}
            >
              <div className="vdf-next-img">
                <img src={nextUp.img} alt={nextUp.name} loading="lazy" />
              </div>
              <small>{nextUp.region}</small>
              <strong>{nextUp.name}</strong>
              <span>{nextUp.price} · Preview Now →</span>
            </button>

            <button
              type="button"
              className="wine-cta-btn vdf-full-btn"
              onClick={() => onSelectProduct(resolvedCurrent)}
            >
              <span>Inspect {current.price} Piece</span>
              <ArrowRight size={14} />
            </button>
          </aside>
        </div>

        {/* PRICE BAR DIRECTLY BELOW STAGE */}
        <div className="v10-descend-pricebar" style={{ margin: '24px auto 0' }}>
          <div>
            <small>{current.region}</small>
            <h3>{current.name}</h3>
          </div>
          <div className="vdp-right">
            <strong>{current.price}</strong>
            <button
              type="button"
              className="wine-cta-btn compact"
              onClick={() => onSelectProduct(resolvedCurrent)}
            >
              <span>Shop Piece</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* 3 COMPANION SILHOUETTES ANCHORED CLEANLY BELOW */}
        <div className="v10-companion-trio">
          {companions.map((piece) => (
            <button
              key={piece.id}
              type="button"
              className="v10-comp-card"
              onClick={() => onSelectProduct(resolveProduct(piece.id))}
            >
              <div className="vcc-img">
                <img src={piece.img} alt={piece.name} loading="lazy" />
              </div>
              <div className="vcc-meta">
                <small>{piece.region}</small>
                <strong>{piece.name}</strong>
                <span>{piece.price}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
