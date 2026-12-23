import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShoppingBag,
  Heart,
  SlidersHorizontal,
  ArrowRight,
  Search,
  Check,
  X,
} from 'lucide-react';
import { getSmartRecommendations, interleaveMixedCatalog } from '../data/collections';
import StoreTopNav from './StoreTopNav';
import OffersSuperDealsStrip from './OffersSuperDealsStrip';
import LiveDealsTicker from './LiveDealsTicker';
import StoreFooter from './StoreFooter';
import LuxurySelect from './LuxurySelect';

const ALL_CATEGORIES = [
  'All',
  'Churidars & Anarkalis',
  'Kurtis',
  'Western & Indo-Western',
  'Kanchipuram Pattu',
  'Designer Sarees',
  'Jewellery & Accessories',
  'Plain & Daily Sarees',
  'Lehengas & Half-Sarees',
  'Designer Blouses',
  'Shawls & Dupattas',
  'Leggings & Accessories',
];

const SPOTLIGHT_SHELVES = [
  { cat: 'Churidars & Anarkalis', label: 'Silk Churidars', sub: 'Anarkalis & Haldi Suits', img: '/media/catalog/churidar_lavender_organza.webp' },
  { cat: 'Western & Indo-Western', label: 'Western & Co-Ords', sub: 'Gowns, Midis & Sets', img: '/media/catalog/west_terracotta_coord.webp' },
  { cat: 'Kurtis', label: 'Daily Kurtis', sub: 'Chikankari & Mulmul', img: '/media/catalog/kurti_sage_chikankari.webp' },
  { cat: 'Kanchipuram Pattu', label: 'Kanchipuram Pattu', sub: '24K Muhurtham Silks', img: '/media/catalog/saree_pista_gold_tissue.webp' },
  { cat: 'Jewellery & Accessories', label: 'Bridal Jewellery', sub: 'Kundan Keepsake Box', img: '/media/catalog/jewel_kundan_keepsake_box.webp' },
  { cat: 'Shawls & Dupattas', label: 'Banarasi Shawls', sub: '24K Gold Tassels', img: '/media/catalog/shawl_rani_banarasi_tassel.webp' },
];

const OCCASIONS = [
  'All',
  'Wedding & Muhurtham',
  'Reception',
  'Function & Festive',
  'Normal & Daily Elegance',
];

const COLORS = ['All', 'Red', 'Gold', 'Green', 'Blue', 'Pink', 'Purple', 'Orange'];

const PRICE_BUCKETS = [
  { id: 'all', label: 'All Prices' },
  { id: 'under500', label: 'Under ₹500 (Flash Deals)' },
  { id: 'under2k', label: '₹500 – ₹2,000' },
  { id: '2kto5k', label: '₹2,000 – ₹5,000' },
  { id: '5kto10k', label: '₹5,000 – ₹10,000' },
  { id: 'above10k', label: 'Bridal ₹10,000+' },
];

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

function isSubsequence(needle, hay) {
  let i = 0;
  for (let j = 0; j < hay.length && i < needle.length; j++) {
    if (needle[i] === hay[j]) i++;
  }
  return i === needle.length;
}

function fuzzyScoreProduct(product, rawQuery) {
  const q = rawQuery
    .trim()
    .toLowerCase()
    .replace(/chudithar|chudidhar|sudithar/g, 'churidar')
    .replace(/kurthi|kurti/g, 'kurti')
    .replace(/jwellery|jewelery|jhumka|jewelry/g, 'jewellery')
    .replace(/sari|sarees/g, 'saree')
    .replace(/pattu/g, 'pattu kanchipuram');
  if (!q) return 100;

  const hay = `${product.name} ${product.short || ''} ${product.category} ${product.occasion} ${product.colorFamily} ${product.weave} ${product.region} ${product.sku || ''}`.toLowerCase();
  if (hay.includes(q)) return 120;

  const words = hay.split(/[^a-z0-9]+/).filter((w) => w.length >= 2);
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  if (!tokens.length) return 0;

  let total = 0;
  for (const tok of tokens) {
    let bestTok = 0;
    for (const w of words) {
      if (w.includes(tok)) {
        bestTok = Math.max(bestTok, 50);
      } else if (tok.length >= 3 && isSubsequence(tok, w) && w.length - tok.length <= 4) {
        bestTok = Math.max(bestTok, 38);
      } else if (tok.length >= 4 && Math.abs(w.length - tok.length) <= 2) {
        const dist = levenshtein(tok, w);
        if (dist <= (tok.length >= 6 ? 2 : 1)) {
          bestTok = Math.max(bestTok, 42 - dist * 10);
        }
      }
    }
    total += bestTok;
  }
  return total;
}

export default function ExploreStorePage({
  catalog,
  banners,
  superDeals,
  initialFilter = null,
  stockMap,
  wishlistIds,
  bagCount,
  orderCount,
  user,
  addresses = [],
  selectedAddressId = '',
  onSelectAddress,
  onAddAddress,
  onEditAddress,
  historyIds,
  searchTerms = [],
  orders,
  onRecordSearch,
  onBack,
  onGoHome,
  onOpenOrders,
  onOpenAccount,
  onSelectProduct,
  onToggleWishlist,
  onAddToBag,
  onOpenBag,
}) {
  const [query, setQuery] = useState(initialFilter?.query || '');
  const [cat, setCat] = useState(initialFilter?.category || 'All');
  const [occasion, setOccasion] = useState(initialFilter?.occasion || 'All');
  const [color, setColor] = useState('All');
  const [priceBucket, setPriceBucket] = useState('all');
  const [onlySuperDeals, setOnlySuperDeals] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(28);
  const autoLoadRef = useRef(null);

  useEffect(() => {
    if (initialFilter?.category) setCat(initialFilter.category);
    if (initialFilter?.occasion) setOccasion(initialFilter.occasion);
    if (initialFilter?.query) setQuery(initialFilter.query);
    setVisibleLimit(28);
  }, [initialFilter]);

  // Flipkart-style continuous auto-load as user scrolls toward the bottom of the product grid
  useEffect(() => {
    const sentinel = autoLoadRef.current;
    const rootEl = document.getElementById('explore-scroll-root');
    if (!sentinel) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleLimit((prev) => (prev < 120 ? prev + 12 : prev));
        }
      },
      { root: rootEl || null, rootMargin: '220px 0px' }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [cat, occasion, color, priceBucket, query, sortBy]);

  useEffect(() => {
    const clean = query.trim();
    if (clean.length < 3) return;
    const t = setTimeout(() => onRecordSearch?.(clean), 650);
    return () => clearTimeout(t);
  }, [query, onRecordSearch]);

  const { matchedList, usedFallback } = useMemo(() => {
    const q = query.trim();
    let list = catalog.map((p) => ({
      item: p,
      score: q ? fuzzyScoreProduct(p, q) : 100,
    }));

    if (q) {
      list = list.filter((x) => x.score > 0);
    }

    list = list.filter(({ item: p }) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (occasion !== 'All' && p.occasion !== occasion) return false;
      if (color !== 'All' && p.colorFamily !== color) return false;
      if (onlySuperDeals && !(p.superDeal || p.price <= 250)) return false;
      if (priceBucket === 'under500' && p.price > 500) return false;
      if (priceBucket === 'under2k' && (p.price < 500 || p.price > 2000)) return false;
      if (priceBucket === '2kto5k' && (p.price < 2000 || p.price > 5000)) return false;
      if (priceBucket === '5kto10k' && (p.price < 5000 || p.price > 10000)) return false;
      if (priceBucket === 'above10k' && p.price < 10000) return false;
      return true;
    });

    if (sortBy === 'price-asc') list.sort((a, b) => a.item.price - b.item.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.item.price - a.item.price);
    else if (q) list.sort((a, b) => b.score - a.score);

    let items = list.map((x) => x.item);

    // ZERO DEAD-END EMPTY STATE
    if (items.length === 0) {
      const smart = interleaveMixedCatalog(
        getSmartRecommendations({
          historyIds,
          orders,
          searchTerms: q ? [q, ...searchTerms] : searchTerms,
          catalog,
          limit: 16,
        })
      );
      return { matchedList: smart, usedFallback: true };
    }

    // AMAZON / FLIPKART MIXED DISCOVERY INTERLEAVING (No wall of identical sarees when browsing All!)
    if (cat === 'All' && sortBy === 'featured' && !q) {
      items = interleaveMixedCatalog(items);
    }

    return { matchedList: items, usedFallback: false };
  }, [catalog, query, cat, occasion, color, priceBucket, onlySuperDeals, sortBy, historyIds, orders, searchTerms]);

  // Balanced rows of 4 with endless Explore More
  const displayedCards = useMemo(() => {
    if (!matchedList.length) return [];
    const targetCount = Math.max(8, Math.ceil(visibleLimit / 4) * 4);
    const out = [];
    for (let i = 0; i < targetCount; i++) {
      const item = matchedList[i % matchedList.length];
      out.push({ item, renderKey: `${item.id}-${i}` });
    }
    return out;
  }, [matchedList, visibleLimit]);

  const personalizedPicks = useMemo(
    () =>
      interleaveMixedCatalog(
        getSmartRecommendations({ historyIds, orders, searchTerms, catalog, limit: 12 })
      ).slice(0, 10),
    [historyIds, orders, searchTerms, catalog]
  );

  const clearAllFilters = () => {
    setQuery('');
    setCat('All');
    setOccasion('All');
    setColor('All');
    setPriceBucket('all');
    setOnlySuperDeals(false);
    setSortBy('featured');
  };

  return (
    <motion.div
      id="explore-scroll-root"
      className="fullpage-overlay explore-overlay"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.24 }}
    >
      <StoreTopNav
        activePage="explore"
        bagCount={bagCount}
        orderCount={orderCount}
        user={user}
        showSearch
        searchQuery={query}
        onSearchChange={setQuery}
        onBack={onBack}
        onGoHome={onGoHome}
        onOpenExplore={() => {}}
        onOpenOrders={onOpenOrders}
        onOpenAccount={onOpenAccount}
        onOpenBag={onOpenBag}
        bagTargetId="explore-bag-target"
      />

      {/* LIVE NEWS-CHANNEL EXPRESS TICKER */}
      <LiveDealsTicker
        deals={superDeals}
        banners={banners}
        showCardsStrip={false}
        onSelectProduct={onSelectProduct}
        onOpenExplore={() => {
          setOnlySuperDeals(true);
          setCat('All');
        }}
      />

      {/* FULL-BLEED AMAZON / FLIPKART HERO BANNER CAROUSEL DIRECTLY UNDER LIVE DEALS (ZERO WHITE GAP!) */}
      <OffersSuperDealsStrip
        banners={banners}
        superDeals={superDeals}
        onSelectBannerFilter={(f) => {
          if (f.occasion && f.occasion !== 'All') setOccasion(f.occasion);
          if (f.category && f.category !== 'All') setCat(f.category);
          document.getElementById('shop-catalog-anchor')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onSelectProduct={onSelectProduct}
      />

      <div className="fp-container explore-wide-container">
        {/* CURATED MULTI-CATEGORY SPOTLIGHT SHELF (Sarees, Churidars, Western, Kurtis, Jewellery, Shawls!) */}
        <section className="v9-category-shelf">
          {SPOTLIGHT_SHELVES.map((tile) => {
            const count = catalog.filter((p) => p.category === tile.cat).length;
            const active = cat === tile.cat;
            return (
              <motion.button
                key={tile.cat}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                className={`v9-cat-tile ${active ? 'is-active' : ''}`}
                onClick={() => {
                  setCat(active ? 'All' : tile.cat);
                  document.getElementById('shop-catalog-anchor')?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <div className="v9-ct-img">
                  <img src={tile.img} alt={tile.label} loading="lazy" />
                </div>
                <div className="v9-ct-meta">
                  <strong>{tile.label}</strong>
                  <small>{tile.sub} · {count}</small>
                </div>
              </motion.button>
            );
          })}
        </section>

        {/* FLIPKART-GRADE 2-COLUMN DESKTOP / TABLET / MOBILE CATALOG LAYOUT */}
        <div id="shop-catalog-anchor" className="shop-flipkart-layout">
          <aside className={`shop-filter-sidebar ${mobileFiltersOpen ? 'is-mobile-open' : ''}`}>
            <div className="sfs-head">
              <div>
                <SlidersHorizontal size={14} />
                <strong>Refine Boutique</strong>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="sfs-clear" onClick={clearAllFilters}>Reset</button>
                <button type="button" className="sfs-close-mob" onClick={() => setMobileFiltersOpen(false)} aria-label="Close Filters">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="sfs-group">
              <small>CATEGORIES ({catalog.length} PIECES)</small>
              <div className="sfs-radio-list">
                {ALL_CATEGORIES.map((c) => {
                  const cnt = c === 'All' ? catalog.length : catalog.filter((p) => p.category === c).length;
                  return (
                    <button
                      key={c}
                      type="button"
                      className={cat === c ? 'is-active' : ''}
                      onClick={() => {
                        setCat(c);
                        setMobileFiltersOpen(false);
                      }}
                    >
                      <span>{c}</span>
                      <em>{cnt}</em>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="sfs-group">
              <small>PRICE RANGE</small>
              <div className="sfs-radio-list">
                {PRICE_BUCKETS.map((pb) => (
                  <button
                    key={pb.id}
                    type="button"
                    className={priceBucket === pb.id ? 'is-active' : ''}
                    onClick={() => setPriceBucket(pb.id)}
                  >
                    <span>{pb.label}</span>
                    {priceBucket === pb.id && <Check size={13} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="sfs-group">
              <small>OCCASION</small>
              <div className="sfs-pill-wrap">
                {OCCASIONS.map((occ) => (
                  <button
                    key={occ}
                    type="button"
                    className={occasion === occ ? 'is-active' : ''}
                    onClick={() => setOccasion(occ)}
                  >
                    {occ}
                  </button>
                ))}
              </div>
            </div>

            <div className="sfs-group">
              <small>SHADE / COLOR</small>
              <div className="sfs-pill-wrap">
                {COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    className={color === col ? 'is-active' : ''}
                    onClick={() => setColor(col)}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>

            <div className="sfs-group">
              <label className="sfs-check-deal">
                <input
                  type="checkbox"
                  checked={onlySuperDeals}
                  onChange={(e) => setOnlySuperDeals(e.target.checked)}
                />
                <span>Today&apos;s Flash Deals Only</span>
              </label>
            </div>
          </aside>

          <div className="shop-catalog-main">
            <div className="explore-toolbar-head">
              <div>
                <span className="pdp-region-label">
                  {cat === 'All'
                    ? 'CURATED MULTI-CATEGORY MIX · SAREES, CHURIDARS, WESTERN, KURTIS & JEWELLERY'
                    : `KAAVYA FLAGSHIP · ${cat.toUpperCase()}`}
                </span>
                <h1 className="fp-page-title">
                  {cat === 'All' ? 'Explore Boutique' : cat}{' '}
                  <small style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink-muted)' }}>
                    ({matchedList.length} pieces)
                  </small>
                </h1>
              </div>

              <div className="explore-toolbar-right">
                <button
                  type="button"
                  className="sfs-mobile-trigger"
                  onClick={() => setMobileFiltersOpen(true)}
                >
                  <SlidersHorizontal size={14} />
                  <span>Filters</span>
                </button>
                <div className="explore-sort-box v15-sort-custom">
                  <LuxurySelect
                    value={sortBy}
                    onChange={setSortBy}
                    label="Sort Boutique Collection"
                    ariaLabel="Sort products"
                    options={[
                      { value: 'featured', label: 'Curated Mix', sub: 'Handpicked sarees, churidars & couture' },
                      { value: 'price-asc', label: 'Price: Low to High', sub: 'Starts from ₹149 essentials' },
                      { value: 'price-desc', label: 'Price: High to Low', sub: 'Grand bridal heirlooms first' },
                    ]}
                  />
                </div>
              </div>
            </div>

            <div className="shop-quick-cats">
              {['All', 'Churidars & Anarkalis', 'Western & Indo-Western', 'Kurtis', 'Kanchipuram Pattu', 'Jewellery & Accessories', 'Designer Sarees'].map((c) => (
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  key={c}
                  type="button"
                  className={cat === c ? 'is-active' : ''}
                  onClick={() => setCat(c)}
                >
                  {c}
                </motion.button>
              ))}
            </div>

            {usedFallback && (
              <div className="shop-fuzzy-notice">
                <Search size={16} />
                <div>
                  <strong>Showing closest couture matches &amp; recommendations for &ldquo;{query}&rdquo;</strong>
                  <span>Try tapping any category tile above or browsing our curated multi-category picks below.</span>
                </div>
                <button type="button" onClick={clearAllFilters}>Reset Filters</button>
              </div>
            )}

            {/* MIXED-CATEGORY BALANCED 4-COL DESKTOP / 3-COL TABLET / 2-COL MOBILE GRID */}
            <div className="ecom-cards-grid shop-4col-grid">
              {displayedCards.map(({ item, renderKey }, cardIdx) => {
                const qty = stockMap?.[item.id] ?? item.defaultStock ?? 8;
                const saved = wishlistIds.includes(item.id);
                const isDeal = Boolean(item.superDeal || item.price <= 250);
                return (
                  <article className={`ecom-card ${isDeal ? 'is-deal-card' : ''}`} key={renderKey}>
                    <div className="ec-media-wrap">
                      <button type="button" className="ec-media" onClick={() => onSelectProduct(item)}>
                        <img src={item.img} alt={item.name} loading={cardIdx < 8 ? 'eager' : 'lazy'} />
                        {qty <= 0 && <span className="ec-oos-tag">Out of Stock</span>}
                      </button>
                      <motion.button
                        whileTap={{ scale: 1.35 }}
                        type="button"
                        className={`ec-heart-btn ${saved ? 'is-saved' : ''}`}
                        onClick={(e) => onToggleWishlist(item.id, e)}
                        aria-label="Save to Liked Items"
                      >
                        <Heart size={15} fill={saved ? 'currentColor' : 'none'} />
                      </motion.button>
                    </div>

                    <div className="ec-body">
                      <small>{item.category} · {item.occasion}</small>
                      <button type="button" className="ec-title-btn" onClick={() => onSelectProduct(item)}>
                        {item.name}
                      </button>
                      {(isDeal || (qty > 0 && qty <= 5)) && (
                        <div className="ec-urgency-row">
                          {isDeal && <span className="limited-deal-pill">Limited time deal</span>}
                          {qty > 0 && qty <= 5 && <span className="low-stock-urgency">Only {qty} left!</span>}
                        </div>
                      )}
                      <div className="ec-foot">
                        <div className={isDeal ? 'ec-price-deal-badge' : ''}>
                          <strong>₹{Number(item.price).toLocaleString('en-IN')}</strong>
                          {item.mrp && <del>₹{Number(item.mrp).toLocaleString('en-IN')}</del>}
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          type="button"
                          className="ec-bag-btn"
                          disabled={qty <= 0}
                          onClick={(e) =>
                            onAddToBag(
                              {
                                id: item.id,
                                productId: item.id,
                                name: item.name,
                                price: item.price,
                                qty: 1,
                                img: item.img,
                                tag: item.category,
                              },
                              e
                            )
                          }
                        >
                          <ShoppingBag size={14} /> Add
                        </motion.button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Flipkart-Style Auto-Load Sentinel + Manual Fallback */}
            <div ref={autoLoadRef} className="pdp-load-more-wrap">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                className="pdp-btn-solid explore-infinite-btn"
                onClick={() => setVisibleLimit((v) => v + 12)}
              >
                <span>Explore More Silhouettes</span>
                <ArrowRight size={16} />
              </motion.button>
            </div>

            {personalizedPicks.length > 0 && (
              <section className="explore-reco-strip" style={{ marginTop: 44 }}>
                <div className="pdp-sec-head">
                  <div>
                    <span className="pdp-region-label">
                      {searchTerms.length > 0
                        ? `MATCHED TO YOUR SEARCHES (${searchTerms.slice(0, 3).join(' · ')})`
                        : 'SMART MULTI-CATEGORY AFFINITY'}
                    </span>
                    <h2>Picked Based on Your Searches &amp; Taste</h2>
                  </div>
                </div>
                <div className="pdp-hscroll-row">
                  {personalizedPicks.map((item) => (
                    <button
                      key={`aff-${item.id}`}
                      type="button"
                      className="pdp-mini-card"
                      onClick={() => onSelectProduct(item)}
                    >
                      <div className="pmc-img">
                        <img src={item.img} alt={item.name} loading="lazy" />
                      </div>
                      <small>{item.category}</small>
                      <strong>{item.name}</strong>
                      <span>₹{Number(item.price).toLocaleString('en-IN')}</span>
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      <StoreFooter
        onGoHome={onGoHome}
        onOpenExplore={(f) => {
          if (f?.category) setCat(f.category);
          if (f?.occasion) setOccasion(f.occasion);
          document.getElementById('explore-scroll-root')?.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenOrders={onOpenOrders}
      />
    </motion.div>
  );
}
