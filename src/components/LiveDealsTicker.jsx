import React from 'react';
import { ArrowRight } from 'lucide-react';
import DraggableAutoCarousel from './DraggableAutoCarousel';

/**
 * Kaavya V11 Live News-Channel Express Ticker + Interactive Draggable Boutique Drops
 * - Drag with mouse, swipe on mobile, OR watch smooth auto-glide
 * - ZERO "OFFER XX% OFF" overlays cluttering product photos
 * - ZERO "Razorpay" brand jargon on public shopper strips ("Cash on Delivery & Online Payments")
 */
export default function LiveDealsTicker({
  deals = [],
  banners = [],
  showCardsStrip = false,
  onSelectProduct,
  onOpenExplore,
}) {
  const activeBanners = (banners || []).filter((b) => b.active !== false);
  const tickerItems = [
    ...activeBanners.map((b) => `${b.badge || 'LIVE OFFER'} · ${b.title}`),
    ...deals.slice(0, 8).map((d) => `FLASH DROP: ${d.name} at ₹${Number(d.price).toLocaleString('en-IN')}`),
    'CASH ON DELIVERY & ONLINE PAYMENTS AVAILABLE',
    'FREE INSURED AIR DELIVERY & 7-DAY EASY RETURNS ACROSS INDIA',
    'NEW CHURIDARS, ANARKALIS & KURTIS NOW LIVE IN THE BOUTIQUE',
  ];

  const expandedDeals =
    deals.length >= 8
      ? deals
      : [...deals, ...deals, ...deals].slice(0, Math.max(8, deals.length * 2));

  return (
    <div className="live-deals-broadcast">
      {/* 1-Line News-Channel Continuous Express Ticker */}
      <div className="news-express-ticker" role="marquee" aria-label="Kaavya Live Flash Deals">
        <span className="net-badge">LIVE DEALS</span>
        <div className="net-viewport">
          <div className="net-track">
            {[...tickerItems, ...tickerItems].map((line, i) => (
              <button
                key={i}
                type="button"
                className="net-item"
                onClick={() => onOpenExplore?.()}
              >
                <span className="net-dot" />
                <span>{line}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Auto-Gliding + Manually Draggable Home Offer Cards Strip */}
      {showCardsStrip && expandedDeals.length > 0 && (
        <section className="home-offers-ribbon v11-home-drops">
          <div className="section-shell hor-head">
            <div>
              <span className="kicker-wine">TODAY&apos;S LIVE OFFERS · CASH ON DELIVERY &amp; ONLINE PAYMENTS</span>
              <h3 className="hor-title">Limited-Time Boutique Drops</h3>
            </div>
            <button type="button" className="hor-see-all" onClick={() => onOpenExplore?.()}>
              <span>Shop All Deals</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* FULL EDGE-TO-EDGE VIEWPORT RIBBON — ZERO LEFT/RIGHT GAPS! */}
          <div className="v12-fullbleed-drops-rail">
            <DraggableAutoCarousel
              speed={0.85}
              ariaLabel="Limited-Time Boutique Drops"
              trackClassName="v11-hor-track"
            >
              {[...expandedDeals, ...expandedDeals].map((deal, idx) => {
                const mrp = deal.mrp || Math.round(deal.price * 1.4);
                return (
                  <button
                    key={`${deal.id}-${idx}`}
                    type="button"
                    className="hor-deal-card v11-clean-drop-card"
                    onClick={() => onSelectProduct?.(deal)}
                  >
                    <div className="hor-card-img">
                      <img src={deal.img} alt={deal.name} loading="lazy" draggable="false" />
                    </div>
                    <div className="hor-card-meta">
                      <small>{deal.category}</small>
                      <strong>{deal.name}</strong>
                      <div className="hor-price-frame">
                        <span className="hor-live-price">₹{Number(deal.price).toLocaleString('en-IN')}</span>
                        <del>₹{Number(mrp).toLocaleString('en-IN')}</del>
                      </div>
                    </div>
                  </button>
                );
              })}
            </DraggableAutoCarousel>
          </div>
        </section>
      )}
    </div>
  );
}
