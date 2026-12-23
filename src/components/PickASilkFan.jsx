import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { REGIONAL_POSTERS, resolveProduct } from '../data/collections';

/**
 * Kaavya V13 Zero-Halo Warm-Alabaster Editorial Lookbook Deck ("Pick a Silk."):
 * - Luminous warm-pearl studio canvas inside rich jewel-tone magazine header/footer frames
 *   so hair, hands, and saree hems blend 100% invisibly with ZERO white edge halos even zoomed in!
 * - Full Touch-Swipe & Mouse-Drag gesture support + Horizontal Wheel swipe on Mobile & Desktop!
 */
export default function PickASilkFan({ onSelectProduct }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const [isDragging, setIsDragging] = useState(false);
  const sectionRef = useRef(null);
  const manualPauseRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);
  const n = REGIONAL_POSTERS.length;

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const tid = setInterval(() => {
      if (!inView || swipeRef.current.active || Date.now() < manualPauseRef.current) return;
      setActiveIdx((prev) => (prev + 1) % n);
    }, 1150);
    return () => {
      clearInterval(tid);
      io.disconnect();
    };
  }, [n]);

  const step = (d) => {
    manualPauseRef.current = Date.now() + 4500;
    setActiveIdx((prev) => (prev + d + n) % n);
  };

  const handlePointerDown = (e) => {
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
    setIsDragging(true);
    manualPauseRef.current = Date.now() + 5000;
  };

  const handlePointerMove = (e) => {
    const st = swipeRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 10) st.moved = true;
    if (Math.abs(dx) >= 46) {
      step(dx < 0 ? 1 : -1);
      st.startX = e.clientX;
    }
  };

  const handlePointerEnd = () => {
    if (!swipeRef.current.active) return;
    const wasMoved = swipeRef.current.moved;
    swipeRef.current.active = false;
    setIsDragging(false);
    if (wasMoved) {
      setTimeout(() => {
        swipeRef.current.moved = false;
      }, 80);
    }
  };

  const handleWheel = (e) => {
    const primary = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(primary) > 12) {
      if (Date.now() < wheelCoolRef.current) return;
      wheelCoolRef.current = Date.now() + 260;
      step(primary > 0 ? 1 : -1);
    }
  };

  const current = REGIONAL_POSTERS[activeIdx];

  return (
    <section ref={sectionRef} className="pick-silk-section v12-magazine-fan v13-ivory-fan" id="pick-silk">
      <div className="section-shell">
        <div className="section-head-center">
          <span className="kicker-wine">SEVEN HERITAGE &amp; COUTURE CHAPTERS</span>
          <h2 className="couture-h2">Pick a Silk.</h2>
          <p className="section-lead">
            Swipe or drag effortlessly through our couture lookbook chapters — tap any centered silhouette to step directly inside.
          </p>
        </div>

        <div
          className={`silk-deck-3d-stage v11-soft-edge-deck v13-swipe-stage ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onWheel={handleWheel}
        >
          {REGIONAL_POSTERS.map((card, idx) => {
            let diff = idx - activeIdx;
            if (diff > n / 2) diff -= n;
            if (diff < -n / 2) diff += n;
            const abs = Math.abs(diff);
            const isMid = diff === 0;
            const visible = isMobile ? abs <= 1 : abs <= 2;

            const tx = diff * (isMobile ? 166 : 258);
            const tz = isMid ? 70 : abs === 1 ? -40 : -155;
            const rotY = diff * (isMobile ? -9 : -15);
            const rotZ = diff * 2;
            const scale = isMid ? 1.03 : abs === 1 ? 0.87 : 0.72;
            const cardOpacity = !visible ? 0 : isMid ? 1 : abs === 1 ? 0.88 : 0.44;

            return (
              <button
                key={card.id}
                type="button"
                className={`silk-deck-card v13-alabaster-poster ${isMid ? 'is-center' : ''}`}
                style={{
                  '--poster-band': card.bg,
                  '--poster-accent': card.accent,
                  transform: `translate(-50%, 0) perspective(1350px) translate3d(${tx}px, ${abs * 14}px, ${tz}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
                  zIndex: 25 - abs * 5,
                  opacity: cardOpacity,
                  pointerEvents: visible ? 'auto' : 'none',
                }}
                onClick={() => {
                  if (swipeRef.current.moved) return;
                  if (isMid) {
                    onSelectProduct(resolveProduct(card.id));
                  } else {
                    manualPauseRef.current = Date.now() + 4500;
                    setActiveIdx(idx);
                  }
                }}
              >
                {/* Rich Jewel-Tone Magazine Header Band */}
                <div className="v13-poster-head" style={{ background: card.bg }}>
                  <div>
                    <small style={{ color: card.accent }}>{card.origin}</small>
                    <h3>{card.name}</h3>
                  </div>
                  <span className="v13-poster-num">0{idx + 1}</span>
                </div>

                {/* Pure Warm-Ivory Gallery Portrait Stage — 100% Zero Hair/Hand Cutout Halo! */}
                <div className="v13-poster-studio">
                  <div className="v13-poster-watermark" aria-hidden="true">
                    {card.name}
                  </div>
                  <img src={card.img} alt={card.name} loading="lazy" draggable="false" />
                </div>

                {/* Jewel-Tone Magazine Footer Strip */}
                <div className="v13-poster-foot" style={{ background: card.bg }}>
                  <span>{card.tagline} · {card.count}</span>
                  <strong>₹{Number(card.price).toLocaleString('en-IN')} <ArrowRight size={13} /></strong>
                </div>
              </button>
            );
          })}
        </div>

        <div className="silk-deck-controls">
          <button type="button" className="round-arrow" onClick={() => step(-1)} aria-label="Previous chapter">
            <ChevronLeft size={18} />
          </button>
          <span className="sdc-pill-readout">
            <b>{current.name}</b> · Swipe or Tap to Explore
          </span>
          <button type="button" className="round-arrow" onClick={() => step(1)} aria-label="Next chapter">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
