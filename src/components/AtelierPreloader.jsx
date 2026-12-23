import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Kaavya V16 Luxury Silk-Lotus Preloader & Asset Warmer:
 * - Pure GPU-accelerated 60fps animation (smooth on BOTH old Android 7/iOS 13 AND new flagships!)
 * - Actively preloads key editorial & hero images before revealing the storefront so there is
 *   zero jarring image pop-in when entering the 3D Showroom!
 * - Auto-dismisses cleanly once images are warm (min 1.15s reveal, max 2.2s hard cap so slow
 *   mobile connections NEVER get stuck!).
 */
const WARMUP_IMAGES = [
  '/media/editorial/login_atelier_hero.webp',
  '/media/editorial/hero_curtain_poster.webp',
  '/media/rail/rail_01_crimson.webp',
  '/media/rail/rail_02_gold.webp',
];

export default function AtelierPreloader() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(18);

  useEffect(() => {
    let alive = true;
    let loaded = 0;
    const total = WARMUP_IMAGES.length;
    const startTs = Date.now();

    const finishWhenReady = () => {
      if (!alive) return;
      const elapsed = Date.now() - startTs;
      const waitMore = Math.max(0, 1120 - elapsed);
      setProgress(100);
      setTimeout(() => {
        if (alive) setVisible(false);
      }, waitMore + 140);
    };

    // Smooth visual pulse up to 85% while images warm up
    const tick = setInterval(() => {
      setProgress((p) => (p < 86 ? p + 9 : p));
    }, 140);

    // Preload hero & showroom images gently into browser/WebView cache
    WARMUP_IMAGES.forEach((src) => {
      const img = new Image();
      const doneOne = () => {
        loaded += 1;
        if (alive) {
          setProgress((p) => Math.max(p, Math.round(25 + (loaded / total) * 70)));
          if (loaded >= total) {
            clearInterval(tick);
            finishWhenReady();
          }
        }
      };
      img.onload = doneOne;
      img.onerror = doneOne;
      img.src = src;
    });

    // Hard safety cap so even offline/slow devices enter smoothly within 2.1s
    const hardCap = setTimeout(() => {
      clearInterval(tick);
      if (alive) {
        setProgress(100);
        setVisible(false);
      }
    }, 2100);

    return () => {
      alive = false;
      clearInterval(tick);
      clearTimeout(hardCap);
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="atelier-preloader v16-gpu-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <div className="ap-silk-aurora" />
          <div className="ap-scrim" />

          <div className="ap-inner">
            {/* Orbiting Luxury Champagne Halo + 3-Petal Kaavya Lotus Convergence */}
            <motion.div
              className="ap-lotus-stage v16-lotus-halo-wrap"
              initial={{ scale: 0.86, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="v16-halo-ring" />
              <svg viewBox="0 0 120 78" width="108" height="70" fill="none" className="ap-lotus-svg">
                <defs>
                  <linearGradient id="lotusGold" x1="0" y1="0" x2="120" y2="78">
                    <stop offset="0%" stopColor="#FFF0C2" />
                    <stop offset="50%" stopColor="#E6B95C" />
                    <stop offset="100%" stopColor="#B88732" />
                  </linearGradient>
                </defs>

                <motion.path
                  d="M60 60 C40 53 27 37 17 20 C23 44 34 60 60 60 Z"
                  fill="url(#lotusGold)"
                  initial={{ x: -38, y: -10, rotate: -24, opacity: 0 }}
                  animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: '60px 60px' }}
                />

                <motion.path
                  d="M60 60 C80 53 93 37 103 20 C97 44 86 60 60 60 Z"
                  fill="url(#lotusGold)"
                  initial={{ x: 38, y: -10, rotate: 24, opacity: 0 }}
                  animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: '60px 60px' }}
                />

                <motion.path
                  d="M60 6 C50 26 47 43 60 60 C73 43 70 26 60 6 Z"
                  fill="url(#lotusGold)"
                  initial={{ y: 26, scale: 0.65, opacity: 0 }}
                  animate={{ y: 0, scale: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: '60px 60px' }}
                />

                <motion.circle
                  cx="60"
                  cy="69"
                  r="4.5"
                  fill="#FFF0C2"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.38 }}
                />
              </svg>
            </motion.div>

            <motion.span
              className="ap-brand"
              initial={{ opacity: 0, y: 10, letterSpacing: '0.4em' }}
              animate={{ opacity: 1, y: 0, letterSpacing: '0.28em' }}
              transition={{ duration: 0.52, delay: 0.22 }}
            >
              KAAVYA
            </motion.span>
            <motion.small
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.9 }}
              transition={{ duration: 0.42, delay: 0.36 }}
            >
              KANCHIPURAM · EST. 1968
            </motion.small>

            {/* Ultra-sleek silky gold loading thread */}
            <div className="v16-preloader-track" aria-hidden="true">
              <div className="v16-preloader-fill" style={{ width: `${Math.min(100, progress)}%` }} />
            </div>
            <span className="v16-preloader-hint">UNVEILING 3D SILK SHOWROOM</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
