import React, { useEffect, useRef, useState } from 'react';
import { ShoppingBag, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { BRIDAL_ARCHES, resolveProduct } from '../data/collections';

/**
 * Clean Non-Overlapping 3-Slot Bridal Vault Runway:
 * - ZERO fast mouse-hover jitter (removed onMouseEnter switching!)
 * - Strictly 3 cleanly spaced slots (-1, 0, +1) so figures & text NEVER collide!
 * - Smooth continuous 2.2s auto-slide; click side figure to center her, click center to shop!
 */
export default function FeelTheDrape({ onAddToBag, onBuyNow, onSelectProduct }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [isDragging, setIsDragging] = useState(false);
  const manualPauseRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);
  const n = BRIDAL_ARCHES.length;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const tid = setInterval(() => {
      if (swipeRef.current.active || Date.now() < manualPauseRef.current) return;
      setActiveIdx((prev) => (prev + 1) % n);
    }, 2400);
    return () => clearInterval(tid);
  }, [n]);

  const current = BRIDAL_ARCHES[activeIdx];
  const step = (d) => {
    manualPauseRef.current = Date.now() + 4200;
    setActiveIdx((prev) => (prev + d + n) % n);
  };

  const handlePointerDown = (e) => {
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
    setIsDragging(true);
    manualPauseRef.current = Date.now() + 4800;
  };

  const handlePointerMove = (e) => {
    const st = swipeRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 10) st.moved = true;
    if (Math.abs(dx) >= 44) {
      step(dx < 0 ? 1 : -1);
      st.startX = e.clientX;
    }
  };

  const handlePointerEnd = () => {
    if (!swipeRef.current.active) return;
    const wasMoved = swipeRef.current.moved;
    swipeRef.current.active = false;
    setIsDragging(false);
    manualPauseRef.current = Date.now() + 2600;
    if (wasMoved) setTimeout(() => { swipeRef.current.moved = false; }, 90);
  };

  const handleWheel = (e) => {
    const primary = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(primary) > 12) {
      if (Date.now() < wheelCoolRef.current) return;
      wheelCoolRef.current = Date.now() + 260;
      step(primary > 0 ? 1 : -1);
    }
  };

  const makePayload = () => ({
    id: current.id,
    productId: current.id,
    name: `${current.title} Bridal Saree`,
    price: current.priceNum,
    qty: 1,
    img: current.img,
    tag: 'Bridal Edit',
  });

  return (
    <section className="drape-motion-section" id="feel-drape">
      <div className="section-shell">
        <div className="section-head-split">
          <div>
            <span className="kicker-wine">SILK IN MOTION</span>
            <h2 className="couture-h2">Feel the Drape.</h2>
          </div>
          <p className="section-lead">
            Pure 3-ply Kanchipuram silk moving in natural studio daylight — followed by our clean 3-stage Bridal Vault runway below.
          </p>
        </div>

        <div className="cinema-video-frame v12-cinema-drape-stage">
          <video
            src="/media/videos/feel_the_drape.mp4"
            poster="/media/frames/curtain/f_096.webp"
            preload="metadata"
            autoPlay
            loop
            muted
            playsInline
            className="drape-hd-video v12-drape-grade"
          />
          <div className="v12-drape-film-vignette" aria-hidden="true" />
          <div className="video-caption-overlay">
            <small>KANCHIPURAM BRIDAL EDITION</small>
            <strong>Pure 3-Ply Mulberry Silk · Hand-Spun Silver Core Zari</strong>
          </div>
        </div>

        {/* Clean 3-Slot Bridal Vault Runway (ZERO Overlapping Figures or Labels!) */}
        <div className="bridal-fan-block">
          <div className="bridal-fan-head">
            <span className="kicker-wine">THE BRIDAL VAULT</span>
            <h3>Heirloom Silhouettes for the Day That Matters.</h3>
          </div>

          <div
            className={`bridal-frameless-stage clean-3slot-stage v15-swipeable-stage ${isDragging ? 'is-dragging' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onPointerLeave={handlePointerEnd}
            onWheel={handleWheel}
          >
            {BRIDAL_ARCHES.map((piece, idx) => {
              let diff = idx - activeIdx;
              if (diff > n / 2) diff -= n;
              if (diff < -n / 2) diff += n;
              const abs = Math.abs(diff);
              const isMid = diff === 0;
              const isVisible = abs <= 1; // Strictly 3 crisp non-overlapping slots!

              const tx = diff * (isMobile ? 205 : 330);
              const ty = abs * (isMobile ? 16 : 22);
              const sc = isMid ? 1.04 : 0.78;

              return (
                <button
                  key={piece.id}
                  type="button"
                  className={`bridal-float-figure ${isMid ? 'is-center' : ''}`}
                  style={{
                    transform: `translate(-50%, 0) translate3d(${tx}px, ${ty}px, 0) scale(${sc})`,
                    zIndex: isMid ? 15 : 8,
                    opacity: isVisible ? (isMid ? 1 : 0.66) : 0,
                    pointerEvents: isVisible ? 'auto' : 'none',
                    filter: isMid ? 'none' : 'blur(0.7px) saturate(0.9)',
                  }}
                  onClick={() => {
                    if (swipeRef.current.moved) return;
                    if (isMid) {
                      onSelectProduct(resolveProduct(piece.id));
                    } else {
                      manualPauseRef.current = Date.now() + 4200;
                      setActiveIdx(idx);
                    }
                  }}
                >
                  <div className="bff-aura" aria-hidden="true" />
                  <img src={piece.img} alt={piece.title} loading="lazy" draggable="false" />
                  <div className="bff-pedestal" aria-hidden="true" />
                  {/* Label shown cleanly ONLY on center figure so side text NEVER overlaps! */}
                  <div className="bff-label" style={{ opacity: isMid ? 1 : 0 }}>
                    <small>{piece.sub}</small>
                    <strong>{piece.title}</strong>
                    <span>{piece.price}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="bridal-quick-bar">
            <div className="bqb-nav-group">
              <button type="button" className="round-arrow small-arrow" onClick={() => step(-1)} aria-label="Previous bridal piece">
                <ChevronLeft size={16} />
              </button>
              <span>
                Selected: <strong>{current.title}</strong> · {current.price}
              </span>
              <button type="button" className="round-arrow small-arrow" onClick={() => step(1)} aria-label="Next bridal piece">
                <ChevronRight size={16} />
              </button>
            </div>

            <div className="bridal-cta-pair">
              <button type="button" className="qv-add-btn compact-pill" onClick={(e) => onAddToBag(makePayload(), e)}>
                <ShoppingBag size={15} />
                <span>Add to Bag</span>
              </button>
              <button type="button" className="wine-cta-btn compact" onClick={() => onBuyNow(makePayload())}>
                <span>Buy Now</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
