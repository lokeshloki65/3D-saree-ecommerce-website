import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, ArrowRight, Check, Pause, Play } from 'lucide-react';
import { TRY_THE_LOOK, resolveProduct } from '../data/collections';

/**
 * Kaavya V12 Open Architectural Runway ("Try the Look."):
 * - Zero enclosed clunky boxes — open alabaster gallery runway inspired by editorial lookbooks!
 * - NEVER freezes when hovering or scrolling over the right details column!
 * - Clean 1.9s smooth glide rhythm + instant tap to switch or inspect any piece
 */
export default function TryTheLook({ activeIndex, onChangeIndex, onAddToBag, onBuyNow, onSelectProduct }) {
  const [includeBlouse, setIncludeBlouse] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const sectionRef = useRef(null);
  const manualPauseUntilRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);
  const activeRef = useRef(activeIndex);
  activeRef.current = activeIndex;

  const current = TRY_THE_LOOK[activeIndex];
  const n = TRY_THE_LOOK.length;

  useEffect(() => {
    if (userPaused) return;
    let inView = true;
    const io = new IntersectionObserver(
      (entries) => {
        inView = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const tid = setInterval(() => {
      if (!inView || swipeRef.current.active || Date.now() < manualPauseUntilRef.current) return;
      onChangeIndex((activeRef.current + 1) % n);
    }, 2200);
    return () => {
      clearInterval(tid);
      io.disconnect();
    };
  }, [userPaused, n, onChangeIndex]);

  const step = (delta) => {
    manualPauseUntilRef.current = Date.now() + 3800;
    onChangeIndex((activeRef.current + delta + n) % n);
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('.stage-controls')) return;
    swipeRef.current = { active: true, startX: e.clientX, moved: false };
    setIsDragging(true);
    manualPauseUntilRef.current = Date.now() + 4200;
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
    manualPauseUntilRef.current = Date.now() + 2600;
    if (wasMoved) {
      setTimeout(() => {
        swipeRef.current.moved = false;
      }, 90);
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

  const totalPrice = includeBlouse ? current.price + current.blousePrice : current.price;

  const makePayload = () => ({
    id: `${current.id}-${includeBlouse ? 'set' : 'saree'}`,
    productId: current.id,
    name: includeBlouse ? `${current.name} + Designer Blouse` : current.name,
    price: totalPrice,
    qty: 1,
    img: current.img,
    tag: includeBlouse ? 'Complete Saree + Blouse Look' : current.category,
  });

  return (
    <section ref={sectionRef} className="try-look-section v12-open-runway" id="try-look">
      <div className="section-shell">
        <div className="try-look-header">
          <div>
            <span className="kicker-wine">STYLED HEAD TO TOE · LIVE RUNWAY</span>
            <h2 className="couture-h2">Try the Look.</h2>
          </div>

          <div className="silk-jewel-dock" role="tablist" aria-label="Choose Silk Shade">
            {TRY_THE_LOOK.map((item, idx) => {
              const isAct = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  className={`jewel-spool-btn ${isAct ? 'is-active' : ''}`}
                  style={{ '--sw': item.swatch }}
                  onClick={() => {
                    manualPauseUntilRef.current = Date.now() + 5000;
                    onChangeIndex(idx);
                  }}
                >
                  <span className="jsb-ring">
                    <span className="jsb-orb" />
                  </span>
                  <span className="jsb-name">{item.short}</span>
                </button>
              );
            })}
            <button
              type="button"
              className="jsb-play-toggle"
              onClick={() => setUserPaused((p) => !p)}
              title={userPaused ? 'Resume Runway' : 'Pause Runway'}
              aria-label={userPaused ? 'Resume Runway' : 'Pause Runway'}
            >
              {userPaused ? <Play size={13} /> : <Pause size={13} />}
            </button>
          </div>
        </div>

        <div className="try-look-grid v12-runway-split">
          {/* LEFT: OPEN BORDERLESS FLOATING SILHOUETTE RUNWAY — FULL MOBILE SWIPE + DESKTOP DRAG & HORIZONTAL WHEEL! */}
          <div className="stage-column">
            <div
              className={`look-stage-canvas v12-borderless-stage v15-swipeable-stage ${isDragging ? 'is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              onWheel={handleWheel}
            >
              <div className="stage-watermark" aria-hidden="true">KAAVYA</div>
              <div className="v12-runway-arc-light" aria-hidden="true" />

              {TRY_THE_LOOK.map((look, idx) => {
                let diff = idx - activeIndex;
                if (diff > n / 2) diff -= n;
                if (diff < -n / 2) diff += n;
                const abs = Math.abs(diff);
                const isCenter = diff === 0;
                const visible = abs <= 2;

                const tx = diff * 192;
                const scale = isCenter ? 1.06 : abs === 1 ? 0.8 : 0.62;
                const opacity = isCenter ? 1 : abs === 1 ? 0.72 : 0.22;

                return (
                  <button
                    key={look.id}
                    type="button"
                    className={`stage-model-figure ${isCenter ? 'is-center' : ''}`}
                    style={{
                      transform: `translate(-50%, 0) translate3d(${tx}px, ${abs * 14}px, 0) scale(${scale})`,
                      zIndex: 20 - abs * 4,
                      opacity: visible ? opacity : 0,
                      pointerEvents: visible ? 'auto' : 'none',
                      filter: isCenter ? 'none' : `blur(${abs * 0.5}px) saturate(0.88)`,
                    }}
                    onClick={() => {
                      if (swipeRef.current.moved) return;
                      if (isCenter) {
                        onSelectProduct(resolveProduct(look));
                      } else {
                        manualPauseUntilRef.current = Date.now() + 4500;
                        onChangeIndex(idx);
                      }
                    }}
                    aria-label={isCenter ? `Inspect ${look.name}` : `Bring ${look.name} forward`}
                  >
                    <img src={look.img} alt={look.name} loading="eager" draggable="false" />
                    <span className="model-floor-shadow" aria-hidden="true" />
                  </button>
                );
              })}

              <div className="stage-controls">
                <button type="button" className="round-arrow" onClick={() => step(-1)} aria-label="Previous look">
                  <ChevronLeft size={18} />
                </button>
                <span className="stage-index-pill">
                  {String(activeIndex + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · {current.short}
                </span>
                <button type="button" className="round-arrow" onClick={() => step(1)} aria-label="Next look">
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: CLEAN BORDERLESS EDITORIAL STYLING PANEL (NEVER PAUSES RUNWAY ON HOVER!) */}
          <aside className="atelier-details-card v12-open-editorial">
            <div className="adc-top-row">
              <span className="adc-region">{current.region}</span>
              <button
                type="button"
                className="adc-open-pdp-link"
                onClick={() => onSelectProduct(resolveProduct(current))}
              >
                Full Details →
              </button>
            </div>

            <h3 className="adc-title">{current.name}</h3>
            <p className="adc-note">{current.note}</p>

            <div className="adc-specs-strip">
              <div><span>{current.hours}</span></div>
              <div><span>{current.zari}</span></div>
            </div>

            <div className="adc-garment-list">
              <div className="garment-row is-included" onClick={() => onSelectProduct(resolveProduct(current))}>
                <img src={current.hangerImg} alt={current.name} />
                <div className="gr-copy">
                  <small>HANDLOOM SAREE</small>
                  <strong>{current.weave}</strong>
                </div>
                <span className="gr-price">₹{current.price.toLocaleString('en-IN')}</span>
              </div>

              <button
                type="button"
                className={`garment-row toggleable ${includeBlouse ? 'is-included' : ''}`}
                onClick={() => setIncludeBlouse((v) => !v)}
              >
                <img src={current.blouseImg} alt={current.blouse} />
                <div className="gr-copy">
                  <small>PAIRED COUTURE BLOUSE</small>
                  <strong>{current.blouse}</strong>
                </div>
                <span className="gr-price">+₹{current.blousePrice.toLocaleString('en-IN')}</span>
                <span className={`gr-check ${includeBlouse ? 'checked' : ''}`}>
                  {includeBlouse && <Check size={12} strokeWidth={3} />}
                </span>
              </button>
            </div>

            <div className="adc-footer">
              <div className="adc-total">
                <div>
                  <small>COMPLETE ENSEMBLE TOTAL</small>
                  <strong>₹{totalPrice.toLocaleString('en-IN')}</strong>
                </div>
                <span className="adc-reviews">{current.reviews} Verified Orders</span>
              </div>

              <div className="adc-cta-pair">
                <button type="button" className="qv-add-btn" onClick={(e) => onAddToBag(makePayload(), e)}>
                  <ShoppingBag size={15} />
                  <span>Add to Bag</span>
                </button>
                <button type="button" className="wine-cta-btn" onClick={() => onBuyNow(makePayload())}>
                  <span>Buy Now</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
