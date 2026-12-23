import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SIGNATURE_MOODS, resolveProduct } from '../data/collections';

/**
 * Calm Continuous Smooth Slideshow Carousel (Six Moods):
 * - NEVER hijacks vertical mouse wheel scroll! Only horizontal swipe/trackpad or drag scrolls sideways!
 * - Smooth luxury runway pace (24px/s), pauses calmly on hover
 */
export default function SignatureWeaves({ onSelectProduct, onOpenExplore }) {
  const scrollerRef = useRef(null);
  const hoverRef = useRef(false);
  const pauseUntilRef = useRef(0);
  const draggingRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const loopItems = [...SIGNATURE_MOODS, ...SIGNATURE_MOODS];

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    let raf;
    let last = performance.now();
    let inView = true;

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '140px 0px' }
    );
    io.observe(el);

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (inView && !hoverRef.current && !draggingRef.current.active && Date.now() >= pauseUntilRef.current) {
        el.scrollLeft += dt * 52;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  const handleWheel = (e) => {
    const el = scrollerRef.current;
    if (!el) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      pauseUntilRef.current = Date.now() + 1400;
    } else if (e.shiftKey) {
      el.scrollLeft += e.deltaY;
      pauseUntilRef.current = Date.now() + 1400;
    }
  };

  return (
    <section className="weaves-section" id="weaves">
      <div className="section-shell">
        <div className="section-head-split">
          <div>
            <span className="kicker-wine">SIGNATURE WEAVES</span>
            <h2 className="couture-h2">Six Moods. Timeless Drapes.</h2>
          </div>
          <div className="head-right-stack">
            <p className="section-lead">
              Slow-gliding Kanchipuram and heritage silhouettes. Swipe sideways, drag smoothly, or tap any drape to open the full product view.
            </p>
            <button type="button" className="text-arrow-link" onClick={onOpenExplore}>
              <span>View All 82 Pieces</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="moods-marquee-track v15-nosel-track"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') hoverRef.current = true;
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') hoverRef.current = false;
          draggingRef.current.active = false;
        }}
        onTouchStart={() => {
          hoverRef.current = false;
          pauseUntilRef.current = Date.now() + 1600;
        }}
        onTouchMove={() => {
          hoverRef.current = false;
          pauseUntilRef.current = Date.now() + 1600;
        }}
        onTouchEnd={() => {
          hoverRef.current = false;
          pauseUntilRef.current = Date.now() + 1100;
        }}
        onWheel={handleWheel}
        onMouseDown={(e) => {
          const el = scrollerRef.current;
          if (!el) return;
          draggingRef.current = { active: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
          pauseUntilRef.current = Date.now() + 2000;
        }}
        onMouseMove={(e) => {
          if (!draggingRef.current.active || !scrollerRef.current) return;
          const dx = e.pageX - draggingRef.current.startX;
          if (Math.abs(dx) > 5) draggingRef.current.moved = true;
          scrollerRef.current.scrollLeft = draggingRef.current.scrollLeft - dx;
        }}
        onMouseUp={() => {
          const moved = draggingRef.current.moved;
          draggingRef.current.active = false;
          pauseUntilRef.current = Date.now() + 1300;
          if (moved) setTimeout(() => { draggingRef.current.moved = false; }, 60);
        }}
      >
        {loopItems.map((item, idx) => (
          <button
            key={`${item.id}-${idx}`}
            type="button"
            className="weave-arch-card slide-mood-card"
            style={{ '--arch-accent': item.accent, '--arch-tint': item.tint }}
            onClick={() => {
              if (!draggingRef.current.moved) {
                onSelectProduct(resolveProduct(item.id));
              }
            }}
          >
            <div className="arch-frame">
              <div className="arch-halo" />
              <img src={item.img} alt={item.title} loading="lazy" draggable="false" />
              <span className="arch-quick-pill">View Piece</span>
            </div>
            <div className="arch-meta">
              <strong>{item.title}</strong>
              <span>{item.region}</span>
              <em>{item.price}</em>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
