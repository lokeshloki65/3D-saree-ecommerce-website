import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Clock } from 'lucide-react';
import DraggableAutoCarousel from './DraggableAutoCarousel';

/**
 * Kaavya V11 Full-Bleed Amazon / Flipkart-Style Hero Carousel + Interactive Draggable Drops:
 * - Sits flush directly under LIVE DEALS ticker (ZERO extra white gap!)
 * - Clean customer-friendly copy: "Cash on Delivery & Online Payments"
 * - ZERO "OFFER DEAL · XX% OFF" overlays cluttering product images
 * - Smooth rAF auto-glide + full mouse drag & mobile swipe (clean 2-up mobile cards!)
 */
export default function OffersSuperDealsStrip({
  banners = [],
  superDeals = [],
  onSelectBannerFilter,
  onSelectProduct,
}) {
  const activeBanners = banners.filter((b) => b.active !== false);
  const [slide, setSlide] = useState(0);
  const manualPauseRef = useRef(0);
  const [tickSec, setTickSec] = useState(4 * 3600 + 28 * 60 + 42);

  useEffect(() => {
    const t = setInterval(() => setTickSec((s) => (s > 0 ? s - 1 : 4 * 3600)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const t = setInterval(() => {
      if (Date.now() < manualPauseRef.current) return;
      setSlide((s) => (s + 1) % activeBanners.length);
    }, 3600);
    return () => clearInterval(t);
  }, [activeBanners.length]);

  const hrs = String(Math.floor(tickSec / 3600)).padStart(2, '0');
  const mins = String(Math.floor((tickSec % 3600) / 60)).padStart(2, '0');
  const secs = String(tickSec % 60).padStart(2, '0');

  const safeSlide = activeBanners.length ? slide % activeBanners.length : 0;
  const stepSlide = (delta) => {
    manualPauseRef.current = Date.now() + 5500;
    setSlide((s) => (s + delta + activeBanners.length) % activeBanners.length);
  };

  const slidingDeals =
    superDeals.length >= 8
      ? superDeals
      : [...superDeals, ...superDeals, ...superDeals].slice(0, Math.max(8, superDeals.length * 2));

  return (
    <div className="offers-suite v9-offers-suite v11-flush-offers">
      {/* FULL-SCREEN EDGE-TO-EDGE AMAZON / FLIPKART STYLE HERO CAROUSEL */}
      {activeBanners.length > 0 && (
        <div className="offers-carousel-shell v9-fullbleed-carousel">
          <div
            className="offers-carousel-track"
            style={{ transform: `translate3d(-${safeSlide * 100}%, 0, 0)` }}
          >
            {activeBanners.map((b, idx) => {
              const isCurrent = idx === safeSlide;
              return (
                <div
                  key={b.id}
                  className={`offers-banner-slide v9-fullbleed-slide ${isCurrent ? 'is-active-slide' : ''}`}
                  style={{ '--bnr-accent': b.accent || '#5B1024' }}
                >
                  {b.bgImg && (
                    <img
                      src={b.bgImg}
                      alt={b.title}
                      className={`obs-bg-photo v9-banner-img ${isCurrent ? 'is-zooming' : ''}`}
                    />
                  )}
                  <div className="obs-scrim v9-banner-scrim" />
                  <div className="v9-banner-inner">
                    <div className="obs-content v9-banner-copy">
                      <span className="obs-badge">{b.badge || 'LIMITED OFFER'}</span>
                      <h2>{b.title}</h2>
                      <p>{b.subtitle}</p>
                      <motion.button
                        whileHover={{ scale: 1.03, x: 2 }}
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        className="obs-cta-btn"
                        onClick={() =>
                          onSelectBannerFilter?.({
                            occasion: b.filterOccasion || 'All',
                            category: b.filterCategory || 'All',
                          })
                        }
                      >
                        <span>{b.cta || 'Shop Collection'}</span>
                        <ArrowRight size={15} />
                      </motion.button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {activeBanners.length > 1 && (
            <>
              <button type="button" className="v9-side-arrow left" onClick={() => stepSlide(-1)} aria-label="Previous banner">
                <ChevronLeft size={20} />
              </button>
              <button type="button" className="v9-side-arrow right" onClick={() => stepSlide(1)} aria-label="Next banner">
                <ChevronRight size={20} />
              </button>

              <div className="v9-banner-dots">
                {activeBanners.map((b, i) => (
                  <button
                    key={b.id}
                    type="button"
                    className={i === safeSlide ? 'active' : ''}
                    onClick={() => {
                      manualPauseRef.current = Date.now() + 5500;
                      setSlide(i);
                    }}
                    aria-label={`Banner ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* 8+ INTERACTIVE DRAGGABLE + AUTO-GLIDING LIMITED-TIME FLAGSHIP DROPS */}
      {slidingDeals.length > 0 && (
        <div className="fp-container explore-wide-container" style={{ paddingTop: 0, paddingBottom: 0 }}>
          <section className="super-deals-strip v11-shop-drops">
            <div className="sds-head">
              <div>
                <span className="pdp-region-label">TODAY&apos;S SUPER DEALS · CASH ON DELIVERY &amp; ONLINE PAYMENTS</span>
                <h3>Limited-Time Flagship Drops ({Math.max(8, superDeals.length)} Deals Live)</h3>
              </div>
              <div className="sds-timer-pill">
                <Clock size={14} />
                <span>Ends in {hrs}h : {mins}m : {secs}s</span>
              </div>
            </div>

            <DraggableAutoCarousel
              speed={0.62}
              ariaLabel="Limited-Time Flagship Drops"
              trackClassName="v11-sds-track"
            >
              {[...slidingDeals, ...slidingDeals].map((item, idx) => {
                const mrp = item.mrp || Math.round(item.price * 2);
                return (
                  <button
                    key={`${item.id}-slide-${idx}`}
                    type="button"
                    className="sds-card sds-marquee-card v11-clean-drop-card"
                    onClick={() => onSelectProduct(item)}
                  >
                    <div className="sds-img-box">
                      <img src={item.img} alt={item.name} loading="lazy" draggable="false" />
                    </div>
                    <div className="sds-info">
                      <small>{item.category}</small>
                      <strong>{item.name}</strong>
                      <div className="sds-price-pill-frame">
                        <span className="sds-price-live">₹{Number(item.price).toLocaleString('en-IN')}</span>
                        <del>₹{Number(mrp).toLocaleString('en-IN')}</del>
                      </div>
                    </div>
                  </button>
                );
              })}
            </DraggableAutoCarousel>
          </section>
        </div>
      )}
    </div>
  );
}
