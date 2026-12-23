import React, { useRef, useState } from 'react';
import {
  AtelierBagIcon,
  AtelierHomeIcon,
  AtelierOrdersIcon,
  AtelierProfileIcon,
  AtelierShopIcon,
} from './AtelierIcons';

/**
 * Kaavya V12 Rock-Solid Liquid Glass Bottom Dock:
 * - ZERO vertical jumping during scroll (pure GPU transform + fixed safe-area anchor, zero Framer layout reflow!)
 * - BOTH instant 1-tap click AND smooth press-and-slide drag scrubbing across Home | Shop | Bag | Orders | Profile!
 */
export default function MobileLiquidDock({
  activeTab = 'home',
  bagCount = 0,
  bagPulseKey = 0,
  orderCount = 0,
  user = null,
  onSelectHome,
  onSelectExplore,
  onOpenBag,
  onOpenOrders,
  onOpenAccount,
}) {
  const pillRef = useRef(null);
  const scrubbingRef = useRef(false);
  const startXRef = useRef(0);
  const draggedRef = useRef(false);
  const [scrubIdx, setScrubIdx] = useState(null);

  const firstName = user ? (user.name || user.email || 'Profile').split(/[\s@]/)[0].slice(0, 7) : 'Sign In';

  const items = [
    { id: 'home', label: 'Home', icon: AtelierHomeIcon, onClick: onSelectHome },
    { id: 'explore', label: 'Shop', icon: AtelierShopIcon, onClick: onSelectExplore },
    { id: 'bag', label: 'Bag', icon: AtelierBagIcon, badge: bagCount, domId: 'mobile-dock-bag', onClick: onOpenBag },
    { id: 'orders', label: 'Orders', icon: AtelierOrdersIcon, badge: orderCount > 0 ? orderCount : 0, onClick: onOpenOrders },
    { id: 'account', label: firstName, icon: AtelierProfileIcon, isSignedIn: Boolean(user), onClick: onOpenAccount },
  ];

  const activeIdx = Math.max(0, items.findIndex((it) => it.id === activeTab));
  const visualIdx = scrubIdx !== null ? scrubIdx : activeIdx;

  const getIndexFromClientX = (clientX) => {
    const rect = pillRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return activeIdx;
    const rel = Math.max(0, Math.min(0.999, (clientX - rect.left) / rect.width));
    return Math.min(items.length - 1, Math.floor(rel * items.length));
  };

  const handlePointerDown = (e) => {
    scrubbingRef.current = true;
    startXRef.current = e.clientX;
    draggedRef.current = false;
  };

  const handlePointerMove = (e) => {
    if (!scrubbingRef.current) return;
    if (Math.abs(e.clientX - startXRef.current) > 14) {
      draggedRef.current = true;
      setScrubIdx(getIndexFromClientX(e.clientX));
    }
  };

  const finishScrub = (e) => {
    if (!scrubbingRef.current) return;
    scrubbingRef.current = false;
    if (draggedRef.current) {
      const idx = getIndexFromClientX(e.clientX);
      setScrubIdx(null);
      items[idx]?.onClick?.();
      setTimeout(() => {
        draggedRef.current = false;
      }, 60);
    } else {
      setScrubIdx(null);
    }
  };

  return (
    <nav className="mobile-liquid-dock v10-always-dock v11-liquid-swipe-dock v12-stable-dock" aria-label="Mobile Bottom Navigation">
      <div
        ref={pillRef}
        className={`mld-glass-pill ${scrubIdx !== null ? 'is-scrubbing' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishScrub}
        onPointerCancel={() => {
          scrubbingRef.current = false;
          setScrubIdx(null);
        }}
      >
        {/* Pure GPU CSS Transform Sliding Liquid Lens — ZERO vertical scroll jump! */}
        <span
          className="v11-liquid-lens v12-gpu-lens"
          aria-hidden="true"
          style={{
            transform: `translate3d(${visualIdx * 100}%, 0, 0) scale(${scrubIdx !== null ? 1.06 : 1})`,
          }}
        />

        {items.map((item, idx) => {
          const Icon = item.icon;
          const isActive = visualIdx === idx;
          return (
            <button
              key={item.id}
              id={item.domId}
              type="button"
              className={`mld-item ${isActive ? 'is-active' : ''}`}
              onClick={() => {
                if (!draggedRef.current) item.onClick?.();
              }}
              aria-label={item.label}
            >
              <span
                key={item.id === 'bag' ? `mbag-${bagPulseKey}` : item.id}
                className="mld-icon-wrap"
              >
                {item.id === 'account' && user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name || 'Profile'} className="mld-user-avatar" />
                ) : (
                  <Icon size={19} />
                )}
                {item.badge > 0 && <span className="mld-badge">{item.badge}</span>}
                {item.isSignedIn && <span className="mld-online-dot" />}
              </span>
              <span className="mld-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
