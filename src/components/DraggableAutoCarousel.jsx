import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Kaavya V11 Draggable + Touch-Swipable + Smooth Auto-Gliding Horizontal Carousel:
 * - Auto-scrolls effortlessly at 60fps via requestAnimationFrame & wraps seamlessly
 * - Click-and-drag with mouse on desktop, swipe freely with finger on mobile/tablet, or click arrows
 * - Smart drag distance threshold (6px) so clicking any product card ALWAYS opens cleanly, while dragging never misfires a click!
 */
export default function DraggableAutoCarousel({
  children,
  className = '',
  trackClassName = '',
  speed = 0.65,
  showArrows = true,
  ariaLabel = 'Interactive Deal Carousel',
}) {
  const scrollRef = useRef(null);
  const pauseUntilRef = useRef(0);
  const hoverRef = useRef(false);
  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startScroll: 0,
    moved: false,
  });
  const [isDragging, setIsDragging] = useState(false);

  // Smooth rAF continuous auto-scroll — pauses automatically when offscreen for locked 60fps mobile!
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let rafId = 0;
    let lastTs = performance.now();
    let inView = true;

    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(el);

    const tick = (now) => {
      const dt = Math.min(40, now - lastTs);
      lastTs = now;
      if (inView && !hoverRef.current && !dragStateRef.current.active && Date.now() >= pauseUntilRef.current) {
        const half = el.scrollWidth / 2;
        if (half > el.clientWidth * 0.5) {
          el.scrollLeft += speed * (dt / 16.67);
          if (el.scrollLeft >= half) {
            el.scrollLeft -= half;
          } else if (el.scrollLeft < 1) {
            el.scrollLeft += half;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [speed]);

  const pauseBriefly = (ms = 2200) => {
    pauseUntilRef.current = Date.now() + ms;
  };

  const handlePointerDown = (e) => {
    // Let touch devices use native buttery momentum scrolling & NEVER leave hover stuck!
    if (e.pointerType === 'touch') {
      hoverRef.current = false;
      pauseBriefly(1800);
      return;
    }
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startScroll: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
    pauseBriefly(2200);
  };

  const handlePointerMove = (e) => {
    const st = dragStateRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 6) {
      st.moved = true;
    }
    const el = scrollRef.current;
    if (el && st.moved) {
      el.scrollLeft = st.startScroll - dx;
      const half = el.scrollWidth / 2;
      if (half > 0) {
        if (el.scrollLeft < 2) {
          el.scrollLeft += half;
          st.startScroll = el.scrollLeft;
          st.startX = e.clientX;
        } else if (el.scrollLeft >= half) {
          el.scrollLeft -= half;
          st.startScroll = el.scrollLeft;
          st.startX = e.clientX;
        }
      }
    }
  };

  const endDrag = () => {
    if (!dragStateRef.current.active) return;
    const wasMoved = dragStateRef.current.moved;
    dragStateRef.current.active = false;
    setIsDragging(false);
    pauseBriefly(1400);
    if (wasMoved) {
      // Keep moved flag true for one tick so capture-phase click ignores accidental drag-release click
      setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 60);
    }
  };

  const handleClickCapture = (e) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const scrollByStep = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    pauseBriefly(1800);
    el.scrollBy({ left: dir * Math.min(340, el.clientWidth * 0.78), behavior: 'smooth' });
  };

  const handleWheel = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
      pauseBriefly(1600);
    } else if (e.shiftKey && Math.abs(e.deltaY) > 2) {
      el.scrollLeft += e.deltaY;
      pauseBriefly(1600);
    }
  };

  return (
    <div
      className={`v11-drag-carousel-wrap ${className}`}
      onPointerEnter={(e) => {
        // ONLY pause on true desktop mouse hover — NEVER freeze permanently on mobile touch!
        if (e.pointerType === 'mouse') {
          hoverRef.current = true;
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === 'mouse') {
          hoverRef.current = false;
        }
        endDrag();
      }}
    >
      {showArrows && (
        <>
          <button
            type="button"
            className="v11-dc-arrow left"
            onClick={() => scrollByStep(-1)}
            aria-label="Scroll left"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            className="v11-dc-arrow right"
            onClick={() => scrollByStep(1)}
            aria-label="Scroll right"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}

      <div
        ref={scrollRef}
        className={`v11-drag-scrollport ${isDragging ? 'is-dragging' : ''}`}
        role="region"
        aria-label={ariaLabel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onTouchStart={() => {
          hoverRef.current = false;
          pauseBriefly(1600);
        }}
        onTouchMove={() => {
          hoverRef.current = false;
          pauseBriefly(1600);
        }}
        onTouchEnd={() => {
          hoverRef.current = false;
          pauseBriefly(1100);
        }}
        onTouchCancel={() => {
          hoverRef.current = false;
          pauseBriefly(1100);
        }}
        onWheel={handleWheel}
        onClickCapture={handleClickCapture}
      >
        <div className={`v11-drag-track ${trackClassName}`}>{children}</div>
      </div>
    </div>
  );
}
