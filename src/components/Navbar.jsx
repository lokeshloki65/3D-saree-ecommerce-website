import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import {
  AtelierBagIcon,
  AtelierOrdersIcon,
  AtelierProfileIcon,
  AtelierShopIcon,
} from './AtelierIcons';

const NAV_ITEMS = [
  { id: 'hero', label: 'Showroom' },
  { id: 'try-look', label: 'Try the Look' },
  { id: 'churidars', label: 'Churidars' },
  { id: 'pick-silk', label: 'Pick a Silk' },
  { id: 'the-rail', label: 'Mirror Edit' },
  { id: 'draped-light', label: 'Scroll Drape' },
  { id: 'weaver', label: 'Weave Studio' },
];

/**
 * Kaavya V15 Draggable Liquid-Pill Section Rail (Works on BOTH Desktop & Mobile!):
 * - Click / tap ANY tab -> smoothly glides straight to that section
 * - Drag the glowing active pill across tabs (e.g. Showroom -> Mirror Edit) -> live preview glide + instant scroll on release!
 */
function DraggableSectionRail({ activeSection, onJump, className = '', isMobileRail = false }) {
  const railRef = useRef(null);
  const [pillStyle, setPillStyle] = useState({ width: 0, x: 0, ready: false });
  const [dragPreviewId, setDragPreviewId] = useState(null);
  const [isDraggingPill, setIsDraggingPill] = useState(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    moved: false,
    pointerId: null,
    targetId: null,
  });

  const visualActiveId = dragPreviewId || activeSection || 'hero';

  const measurePill = useCallback((targetId) => {
    const rail = railRef.current;
    if (!rail) return;
    const btn = rail.querySelector(`[data-sec="${targetId}"]`);
    if (!btn) return;
    // offsetLeft / offsetWidth works cleanly inside horizontally scrollable mobile rails too!
    const w = btn.offsetWidth;
    const x = btn.offsetLeft;
    if (w > 0) {
      setPillStyle({ width: w, x, ready: true });
    }
  }, []);

  useEffect(() => {
    measurePill(visualActiveId);
    const id = setTimeout(() => measurePill(visualActiveId), 80);
    window.addEventListener('resize', () => measurePill(visualActiveId));
    return () => {
      clearTimeout(id);
    };
  }, [visualActiveId, measurePill]);

  // Keep the active pill smoothly centered in the mobile scrollable rail as the user scrolls the page
  useEffect(() => {
    if (!isMobileRail || isDraggingPill) return;
    const rail = railRef.current;
    if (!rail) return;
    const btn = rail.querySelector(`[data-sec="${visualActiveId}"]`);
    if (!btn) return;
    const desired = btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2;
    rail.scrollTo({ left: Math.max(0, desired), behavior: 'smooth' });
  }, [visualActiveId, isMobileRail, isDraggingPill]);

  const findTabAtClientX = (clientX) => {
    const rail = railRef.current;
    if (!rail) return null;
    const buttons = Array.from(rail.querySelectorAll('[data-sec]'));
    let closest = null;
    let minDist = Infinity;
    buttons.forEach((btn) => {
      const r = btn.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right) {
        closest = btn.getAttribute('data-sec');
        minDist = 0;
      } else {
        const mid = (r.left + r.right) / 2;
        const d = Math.abs(clientX - mid);
        if (d < minDist) {
          minDist = d;
          closest = btn.getAttribute('data-sec');
        }
      }
    });
    return closest;
  };

  const handlePointerDown = (e) => {
    const startTab = findTabAtClientX(e.clientX);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      moved: false,
      pointerId: e.pointerId,
      targetId: startTab,
    };
    try {
      railRef.current?.setPointerCapture?.(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e) => {
    const st = dragRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 7) {
      st.moved = true;
      if (!isDraggingPill) setIsDraggingPill(true);
    }
    if (!st.moved) return;

    // Auto-scroll mobile rail gently when finger nears left/right edge so user can drag from Showroom all the way to Weave Studio!
    const rail = railRef.current;
    if (isMobileRail && rail) {
      const rr = rail.getBoundingClientRect();
      if (e.clientX > rr.right - 44) rail.scrollLeft += 10;
      else if (e.clientX < rr.left + 44) rail.scrollLeft -= 10;
    }

    const hoveredId = findTabAtClientX(e.clientX);
    if (hoveredId && hoveredId !== st.targetId) {
      st.targetId = hoveredId;
      setDragPreviewId(hoveredId);
    }
  };

  const finishDrag = (e) => {
    const st = dragRef.current;
    if (!st.active) return;
    try {
      railRef.current?.releasePointerCapture?.(st.pointerId);
    } catch {}
    const wasDragged = st.moved;
    const finalTarget = st.targetId || findTabAtClientX(e?.clientX ?? st.startX);
    st.active = false;
    setIsDraggingPill(false);
    setDragPreviewId(null);

    if (wasDragged && finalTarget) {
      onJump(finalTarget);
      setTimeout(() => {
        st.moved = false;
      }, 80);
    } else {
      st.moved = false;
    }
  };

  return (
    <nav
      ref={railRef}
      className={`nav-rail v15-draggable-rail ${isDraggingPill ? 'is-pill-dragging' : ''} ${className}`}
      aria-label="Showroom Section Navigation"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
    >
      <div
        className={`nav-pill-bg ${isDraggingPill ? 'is-dragging' : ''}`}
        style={{
          width: `${pillStyle.width}px`,
          transform: `translateX(${pillStyle.x}px)`,
          opacity: pillStyle.ready ? 1 : 0,
        }}
      />
      {NAV_ITEMS.map((item) => (
        <button
          key={item.id}
          type="button"
          data-sec={item.id}
          className={`nav-btn ${visualActiveId === item.id ? 'active' : ''}`}
          onClick={() => {
            if (dragRef.current.moved) return;
            onJump(item.id);
          }}
        >
          {item.label}
        </button>
      ))}
    </nav>
  );
}

export default function Navbar({
  activeSection,
  bagCount,
  bagPulseKey,
  orderCount,
  user,
  isHomeView = true,
  onGoHome,
  onOpenExplore,
  onOpenBag,
  onOpenOrders,
  onOpenAccount,
}) {
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const displayFirst = user ? (user.name || user.email || 'Account').split(/[\s@]/)[0].slice(0, 10) : 'Sign In';

  return (
    <>
      <motion.div className="scroll-gold-ribbon" style={{ scaleX: smoothScaleX }} aria-hidden="true" />

      <header className={`couture-nav ${scrolled ? 'is-scrolled' : ''}`}>
        <button
          type="button"
          className="brand-crest"
          onClick={() => {
            if (onGoHome) onGoHome();
            else jumpTo('hero');
          }}
          aria-label="Kaavya Silks Home"
        >
          <span className="crest-lotus" aria-hidden="true">
            <svg viewBox="0 0 36 22" fill="none">
              <path
                d="M18 2C15 8 14 13 18 18C22 13 21 8 18 2ZM18 18C12 16 8 11 5 6C7 13 10 18 18 18ZM18 18C24 16 28 11 31 6C29 13 26 18 18 18Z"
                fill="currentColor"
              />
              <circle cx="18" cy="20" r="1.6" fill="currentColor" />
            </svg>
          </span>
          <span className="crest-text">
            <strong>KAAVYA</strong>
            <small>KANCHIPURAM · 1968</small>
          </span>
        </button>

        {/* DESKTOP DRAGGABLE + CLICKABLE SECTION PILL RAIL */}
        <DraggableSectionRail activeSection={activeSection} onJump={jumpTo} className="v15-desktop-sec-rail" />

        <div className="nav-actions">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            className="nav-icon-pill"
            onClick={onOpenExplore}
            aria-label="Explore All Collections"
          >
            <AtelierShopIcon size={15} />
            <span className="nav-pill-txt">Shop</span>
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            className="nav-icon-pill desktop-only-pill"
            onClick={onOpenOrders}
            aria-label="My Orders"
          >
            <AtelierOrdersIcon size={15} />
            <span className="nav-pill-txt">Orders</span>
            {orderCount > 0 && <span className="nav-mini-dot">{orderCount}</span>}
          </motion.button>

          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            className={`nav-icon-pill desktop-only-pill nav-user-chip ${user ? 'is-signed-in' : ''}`}
            onClick={onOpenAccount}
            aria-label={user ? 'My Profile' : 'Sign In'}
          >
            <span className="nuc-avatar">
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name || 'Profile'} className="v13-circle-avatar" />
              ) : (
                <AtelierProfileIcon size={14} />
              )}
            </span>
            <span className="nav-pill-txt">{displayFirst}</span>
          </motion.button>

          <motion.button
            id="desktop-nav-bag"
            key={`dbag-${bagPulseKey}`}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            className="bag-pill-btn desktop-only-pill"
            onClick={onOpenBag}
            animate={bagPulseKey > 0 ? { scale: [1, 1.18, 0.95, 1.05, 1] } : {}}
            transition={{ duration: 0.45 }}
            aria-label="Open Couture Bag"
          >
            <AtelierBagIcon size={15} />
            <span className="bag-label">Bag</span>
            <span className="bag-badge">{bagCount}</span>
          </motion.button>
        </div>
      </header>

      {/* MOBILE FLOATING DRAGGABLE + CLICKABLE SECTION PILL RAIL (Showroom -> Try the Look -> Churidars -> Pick a Silk -> Mirror Edit -> Scroll Drape -> Weave Studio!) */}
      {isHomeView && (
        <div className={`v15-mobile-sec-bar ${scrolled ? 'is-scrolled' : ''}`}>
          <DraggableSectionRail activeSection={activeSection} onJump={jumpTo} className="v15-mobile-sec-rail" isMobileRail />
        </div>
      )}
    </>
  );
}
