import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart } from 'lucide-react';

/**
 * Kaavya V11 Flight Animation Layer:
 * 1. Product thumbnail soaring into Bag on Add to Bag
 * 2. Crimson Heart Pop + Floating Heart Flight into Bag/Wishlist on Like (Desktop & Mobile!)
 * 3. Luminous landing ring burst on destination icon
 */
export default function FlyToBagLayer({ flights = [], heartFlights = [], bursts = [] }) {
  return (
    <div className="fly-bag-overlay" aria-hidden="true">
      {/* Product Add-to-Bag Flights */}
      <AnimatePresence>
        {flights.map((f) => {
          const ctrlX = (f.startX + f.endX) * 0.5 + (f.startX > f.endX ? -80 : 80);
          const ctrlY = Math.min(f.startY, f.endY) - 160;

          return (
            <motion.div
              key={f.uid}
              className="flying-saree-card"
              initial={{
                x: f.startX - 42,
                y: f.startY - 52,
                scale: 0.72,
                rotate: -8,
                opacity: 0.95,
              }}
              animate={{
                x: [f.startX - 42, f.startX - 42, ctrlX - 42, f.endX - 42],
                y: [f.startY - 52, f.startY - 78, ctrlY - 52, f.endY - 52],
                scale: [0.72, 1.12, 0.78, 0.16],
                rotate: [-8, -2, 12, 24],
                opacity: [0.95, 1, 0.96, 0.08],
              }}
              exit={{ opacity: 0, scale: 0.08 }}
              transition={{
                duration: 0.94,
                times: [0, 0.18, 0.62, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="fsc-halo" />
              <img src={f.img} alt="" />
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Crimson Heart Pop + Arc Flight to Wishlist / Bag Icon */}
      <AnimatePresence>
        {heartFlights.map((h) => {
          const ctrlX = (h.startX + h.endX) * 0.5 + (h.startX > h.endX ? -64 : 64);
          const ctrlY = Math.min(h.startY, h.endY) - 130;

          return (
            <React.Fragment key={h.uid}>
              {/* Instant Heart Pop Burst right above the liked product */}
              <motion.div
                className="v11-heart-pop-burst"
                style={{ left: h.startX, top: h.startY }}
                initial={{ scale: 0.35, opacity: 1, y: 0 }}
                animate={{ scale: [0.35, 1.55, 1.8], opacity: [1, 0.9, 0], y: -38 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
              >
                <Heart size={30} fill="#e11d48" color="#e11d48" />
              </motion.div>

              {/* Floating Crimson Heart gliding along a Bezier arc straight into Bag/Wishlist */}
              <motion.div
                className="v11-flying-heart-pill"
                initial={{
                  x: h.startX - 20,
                  y: h.startY - 20,
                  scale: 0.65,
                  opacity: 1,
                }}
                animate={{
                  x: [h.startX - 20, h.startX - 20, ctrlX - 20, h.endX - 20],
                  y: [h.startY - 20, h.startY - 48, ctrlY - 20, h.endY - 20],
                  scale: [0.65, 1.28, 0.95, 0.3],
                  rotate: [0, -10, 12, 0],
                  opacity: [1, 1, 0.98, 0.15],
                }}
                exit={{ opacity: 0, scale: 0.1 }}
                transition={{
                  duration: 0.86,
                  times: [0, 0.2, 0.62, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Heart size={20} fill="#ffffff" color="#ffffff" />
              </motion.div>
            </React.Fragment>
          );
        })}
      </AnimatePresence>

      {/* Landing Pulse Rings */}
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div
            key={b.uid}
            className={`bag-landing-burst ${b.tone === 'heart' ? 'is-heart-burst' : ''}`}
            style={{ left: b.x, top: b.y }}
            initial={{ scale: 0.4, opacity: 0.95 }}
            animate={{ scale: 2.35, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
