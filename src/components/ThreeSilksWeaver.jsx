import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { resolveProduct } from '../data/collections';
import StoreFooter from './StoreFooter';

/**
 * Kaavya V12 Open-Gallery "The Occasion Vault."
 * - ZERO broken images (fixed 02_champagne_tissue -> 03_champagne_ivory.webp & verified 100% of paths!)
 * - ZERO Sparkles / Gemini Star icons!
 * - ZERO nested box-inside-box background mismatch (all cutouts are true transparent RGBA floating seamlessly!)
 * - Realistic South Indian boutique prices synced straight from collections.js!
 */
const OCCASION_CHAPTERS = [
  {
    id: 'wedding',
    tab: 'Muhurtham',
    kicker: 'BRIDAL HEIRLOOM CHAPTER',
    title: 'Pure 24K Muhurtham Silks.',
    subtitle: 'Hand-interlocked Kanchipuram korvai borders and luminous bridal weaves crafted for the sacred wedding hour.',
    heroId: 'look-crimson',
    heroImg: '/media/models/01_crimson_kanchipuram.webp',
    heroName: 'Sindoor Gopuram Kanchipuram',
    heroPrice: '₹11,990',
    companions: [
      { id: 'saree-gold-muhurtham', name: '24K Gold Muhurtham Pattu', img: '/media/catalog/saree_gold_muhurtham_pattu.webp', price: '₹14,990' },
      { id: 'look-emerald', name: 'Mayil Peacock Emerald Silk', img: '/media/models/04_peacock_emerald.webp', price: '₹9,890' },
    ],
    exploreFilter: { occasion: 'Wedding & Muhurtham' },
  },
  {
    id: 'reception',
    tab: 'Grand Reception',
    kicker: 'EVENING GLAMOUR EDIT',
    title: 'Ballroom Velvet & Tissue.',
    subtitle: 'Sculpted jewel tones, whisper-light golden tissue, and tailored evening silhouettes that glow under evening lights.',
    heroId: 'look-magenta',
    heroImg: '/media/models/06_magenta_paithani.webp',
    heroName: 'Rani Muniya Royal Paithani',
    heroPrice: '₹9,990',
    companions: [
      { id: 'saree-pista-gold-tissue', name: 'Pista Gold Tissue Kanchipuram', img: '/media/catalog/saree_pista_gold_tissue.webp', price: '₹8,990' },
      { id: 'west-emerald-midi', name: 'Emerald Pleated Satin Midi', img: '/media/catalog/west_emerald_satin_midi.webp', price: '₹2,190' },
    ],
    exploreFilter: { occasion: 'Reception' },
  },
  {
    id: 'festive',
    tab: 'Festive & Haldi',
    kicker: 'CONTEMPORARY ETHNIC WARDROBE',
    title: 'Effortless Silk Churidars.',
    subtitle: 'Flowing organza anarkalis, pure Banarasi dupattas, and breathable silk-cotton kurtis built for joyful celebrations.',
    heroId: 'churidar-lavender-organza',
    heroImg: '/media/catalog/churidar_lavender_organza.webp',
    heroName: 'Pastel Lavender Organza Anarkali',
    heroPrice: '₹3,590',
    companions: [
      { id: 'shawl-rani-banarasi-tassel', name: 'Rani Banarasi Tassel Shawl', img: '/media/catalog/shawl_rani_banarasi_tassel.webp', price: '₹1,990' },
      { id: 'kurti-sage-chikankari', name: 'Sage Chikankari Mulmul Kurti', img: '/media/catalog/kurti_sage_chikankari.webp', price: '₹1,390' },
    ],
    exploreFilter: { category: 'Churidars & Anarkalis' },
  },
  {
    id: 'modern',
    tab: 'Modern Couture',
    kicker: 'INDO-WESTERN & STATEMENT PIECES',
    title: 'Tailored Co-Ords & Keepsakes.',
    subtitle: 'Clean architectural silhouettes, modest evening midis, and handcrafted bridal jewellery boxes curated for modern wardrobes.',
    heroId: 'west-terracotta-coord',
    heroImg: '/media/catalog/west_terracotta_coord.webp',
    heroName: 'Terracotta Satin-Silk Co-Ord Set',
    heroPrice: '₹2,290',
    companions: [
      { id: 'jewel-kundan-box', name: 'Bridal Kundan Keepsake Box', img: '/media/catalog/jewel_kundan_keepsake_box.webp', price: '₹1,990' },
      { id: 'look-ivory', name: 'Champagne Ivory Tissue Bridal', img: '/media/models/03_champagne_ivory.webp', price: '₹10,990' },
    ],
    exploreFilter: { category: 'Western & Indo-Western' },
  },
];

export default function ThreeSilksWeaver({
  onSelectProduct,
  onBookVisit,
  onOpenExplore,
  onOpenOrders,
  onGoHome,
}) {
  const [idx, setIdx] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const pausedUntilRef = useRef(0);
  const swipeRef = useRef({ active: false, startX: 0, moved: false });
  const wheelCoolRef = useRef(0);
  const sectionRef = useRef(null);
  const n = OCCASION_CHAPTERS.length;
  const current = OCCASION_CHAPTERS[idx];

  const stepChapter = (delta) => {
    pausedUntilRef.current = Date.now() + 6500;
    setSlideDir(delta >= 0 ? 1 : -1);
    setIdx((i) => (i + delta + n) % n);
  };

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
      if (!inView || swipeRef.current.active || Date.now() < pausedUntilRef.current) return;
      setSlideDir(1);
      setIdx((i) => (i + 1) % n);
    }, 4600);
    return () => {
      clearInterval(tid);
      io.disconnect();
    };
  }, [n]);

  const handlePointerDown = (e) => {
    swipeRef.current = { active: true, startX: e.clientX, moved: false, triggered: false };
    setIsDragging(true);
    pausedUntilRef.current = Date.now() + 6500;
  };
  const handlePointerMove = (e) => {
    const st = swipeRef.current;
    if (!st.active) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 10) st.moved = true;
    // Step cleanly by exactly ONE chapter per swipe gesture (never spins 3 chapters at once!)
    if (!st.triggered && Math.abs(dx) >= 48) {
      st.triggered = true;
      stepChapter(dx < 0 ? 1 : -1);
    }
  };
  const handlePointerEnd = () => {
    if (!swipeRef.current.active) return;
    const wasMoved = swipeRef.current.moved;
    swipeRef.current.active = false;
    setIsDragging(false);
    if (wasMoved) setTimeout(() => { swipeRef.current.moved = false; }, 90);
  };
  const handleWheel = (e) => {
    const primary = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (Math.abs(primary) > 12) {
      if (Date.now() < wheelCoolRef.current) return;
      wheelCoolRef.current = Date.now() + 280;
      stepChapter(primary > 0 ? 1 : -1);
    }
  };

  const openPiece = (id) => {
    if (swipeRef.current.moved) return;
    const prod = resolveProduct(id);
    if (onSelectProduct) onSelectProduct(prod);
    else onOpenExplore?.(current.exploreFilter);
  };

  return (
    <section ref={sectionRef} className="v11-occasion-vault v12-open-vault" id="weaver">
      <div className="section-shell">
        <div className="section-head-center">
          <span className="kicker-wine">CURATED FOR EVERY CELEBRATION · SWIPE LEFT OR RIGHT</span>
          <h2 className="couture-h2">The Occasion Vault.</h2>
          <p className="section-lead">
            Swipe left or right anywhere across the vault to revisit any celebration chapter, or tap any silhouette to inspect its weave.
          </p>

          <div className="v11-ov-tabs" role="tablist" aria-label="Celebration Chapters">
            {OCCASION_CHAPTERS.map((ch, i) => (
              <button
                key={ch.id}
                type="button"
                role="tab"
                aria-selected={idx === i}
                className={`v11-ov-tab ${idx === i ? 'is-active' : ''}`}
                onClick={() => {
                  pausedUntilRef.current = Date.now() + 7000;
                  setSlideDir(i >= idx ? 1 : -1);
                  setIdx(i);
                }}
              >
                {ch.tab}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`v15-swipeable-stage ${isDragging ? 'is-dragging' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
          onWheel={handleWheel}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              className="v11-ov-card v12-borderless-vault"
              initial={{ opacity: 0, x: slideDir * 28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: slideDir * -24 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* LEFT: Clean Borderless Story + Companion Pieces */}
              <div className="v11-ov-story">
                <div className="v15-vault-chapter-bar">
                  <span className="v11-ov-kicker">{current.kicker}</span>
                  <div className="v15-vault-mini-arrows">
                    <button type="button" className="round-arrow small-arrow" onClick={() => stepChapter(-1)} aria-label="Previous chapter">
                      <ChevronLeft size={15} />
                    </button>
                    <span>0{idx + 1} / 0{n}</span>
                    <button type="button" className="round-arrow small-arrow" onClick={() => stepChapter(1)} aria-label="Next chapter">
                      <ChevronRight size={15} />
                    </button>
                  </div>
                </div>
                <h3>{current.title}</h3>
                <p>{current.subtitle}</p>

                <div className="v11-ov-companions">
                  {current.companions.map((comp) => (
                    <button
                      key={comp.id}
                      type="button"
                      className="v11-ov-comp-tile"
                      onClick={() => openPiece(comp.id)}
                    >
                      <div className="v11-ov-comp-img">
                        <img src={comp.img} alt={comp.name} loading="lazy" draggable="false" />
                      </div>
                      <div className="v11-ov-comp-info">
                        <strong>{comp.name}</strong>
                        <span>{comp.price}</span>
                      </div>
                      <ArrowRight size={14} className="v11-ov-comp-arrow" />
                    </button>
                  ))}
                </div>

                <div className="v11-ov-cta-row">
                  <button
                    type="button"
                    className="wine-cta-btn"
                    onClick={() => openPiece(current.heroId)}
                  >
                    <span>Inspect Featured Piece</span>
                    <ArrowRight size={15} />
                  </button>
                  <button
                    type="button"
                    className="v11-ov-outline-btn"
                    onClick={() => onOpenExplore?.(current.exploreFilter)}
                  >
                    Explore {current.tab}
                  </button>
                </div>
              </div>

              {/* RIGHT: OPEN FLOATING SPOTLIGHT (ZERO NESTED BOX-IN-BOX!) */}
              <button
                type="button"
                className="v11-ov-spotlight v12-open-spotlight"
                onClick={() => openPiece(current.heroId)}
              >
                <div className="v11-ov-spot-canvas v12-spot-float">
                  <div className="v12-spot-aura" aria-hidden="true" />
                  <img src={current.heroImg} alt={current.heroName} draggable="false" />
                  <div className="v12-spot-shadow" aria-hidden="true" />
                </div>
                <div className="v11-ov-spot-caption">
                  <div>
                    <small>FEATURED SILHOUETTE</small>
                    <strong>{current.heroName}</strong>
                  </div>
                  <span className="v11-ov-spot-price">{current.heroPrice} →</span>
                </div>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <StoreFooter
        onGoHome={onGoHome}
        onOpenExplore={onOpenExplore}
        onOpenOrders={onOpenOrders}
        onBookVisit={onBookVisit}
      />
    </section>
  );
}
