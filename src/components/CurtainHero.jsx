import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';

const FRAME_COUNT = 112;
const pad3 = (n) => String(n).padStart(3, '0');
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export default function CurtainHero({ onExplore }) {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const imgsRef = useRef(new Array(FRAME_COUNT));
  const stateRef = useRef({ cur: 0, target: 0, lastIdx: -1 });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });

    const drawCover = (img) => {
      if (!img || !img.complete || img.naturalWidth === 0) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = cw / ch;
      let dw, dh, dx, dy;
      if (cr > ir) {
        dw = cw;
        dh = cw / ir;
        dx = 0;
        dy = (ch - dh) / 2;
      } else {
        dh = ch;
        dw = ch * ir;
        dx = (cw - dw) / 2;
        dy = 0;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.fillStyle = '#2A0710';
      ctx.fillRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nw = Math.floor(window.innerWidth * dpr);
      const nh = Math.floor(window.innerHeight * dpr);
      if (canvas.width !== nw || canvas.height !== nh) {
        canvas.width = nw;
        canvas.height = nh;
        stateRef.current.lastIdx = -1;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    const pri = [];
    const rest = [];
    for (let i = 0; i < FRAME_COUNT; i++) {
      if (i === 0 || i % 3 === 0) pri.push(i);
      else rest.push(i);
    }

    let priDone = 0;
    pri.forEach((idx) => {
      const im = new Image();
      im.onload = () => {
        if (idx === 0) drawCover(im);
        priDone++;
        if (priDone === pri.length) {
          rest.forEach((ri) => {
            const rim = new Image();
            rim.src = `/media/frames/curtain/f_${pad3(ri + 1)}.webp`;
            imgsRef.current[ri] = rim;
          });
        }
      };
      im.src = `/media/frames/curtain/f_${pad3(idx + 1)}.webp`;
      imgsRef.current[idx] = im;
    });

    let rafId;
    let lastReported = -1;
    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    if (sectionRef.current) io.observe(sectionRef.current);

    const loop = () => {
      if (isVisible && sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        const maxScroll = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight);
        const raw = clamp(-rect.top / maxScroll, 0, 1);
        stateRef.current.target = raw;
        stateRef.current.cur += (raw - stateRef.current.cur) * 0.2;

        const idx = clamp(Math.round(stateRef.current.cur * (FRAME_COUNT - 1)), 0, FRAME_COUNT - 1);
        if (idx !== stateRef.current.lastIdx) {
          let img = imgsRef.current[idx];
          if (!img || !img.complete || img.naturalWidth === 0) {
            for (let d = 1; d < 12; d++) {
              if (imgsRef.current[idx - d]?.complete && imgsRef.current[idx - d].naturalWidth > 0) {
                img = imgsRef.current[idx - d];
                break;
              }
              if (imgsRef.current[idx + d]?.complete && imgsRef.current[idx + d].naturalWidth > 0) {
                img = imgsRef.current[idx + d];
                break;
              }
            }
          }
          if (img && img.complete && img.naturalWidth > 0) {
            drawCover(img);
            stateRef.current.lastIdx = idx;
          }
        }

        const bucket = Math.round(stateRef.current.cur * 40);
        if (bucket !== lastReported) {
          lastReported = bucket;
          setProgress(stateRef.current.cur);
        }
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const curtainIntroOpacity = clamp(1 - progress * 4.5, 0, 1);
  const showroomMidOpacity = clamp((progress - 0.24) * 4.2, 0, 1) * clamp(1 - (progress - 0.52) * 6.0, 0, 1);
  const finalOverlayOpacity = clamp((progress - 0.68) * 4.5, 0, 1);

  return (
    <section className="curtain-runway" id="hero" ref={sectionRef}>
      <div className="curtain-sticky">
        <canvas ref={canvasRef} className="curtain-canvas v12-cinema-grade" />
        <div className="curtain-vignette v12-cinema-vignette" />

        {/* Phase 1: Pure Crimson & Gold Silk Curtain Title (Zero Star/Gemini Icon!) */}
        <div
          className="hero-stage-copy hero-phase-1"
          style={{
            opacity: curtainIntroOpacity,
            transform: `translateY(${(1 - curtainIntroOpacity) * -28}px)`,
            pointerEvents: curtainIntroOpacity > 0.2 ? 'auto' : 'none',
          }}
        >
          <span className="hero-eyebrow">HANDWOVEN IN KANCHIPURAM · PURE 24K ZARI</span>
          <h1 className="hero-display">
            Woven for the <span>Radiant.</span>
          </h1>
          <p className="hero-sub">
            Scroll down to part our pure mulberry silk curtain and step directly inside the Kaavya Flagship Atelier.
          </p>
          <button type="button" className="hero-scroll-pill" onClick={onExplore}>
            <span>Step Inside The Atelier</span>
            <ArrowDown size={15} />
          </button>
        </div>

        {/* Phase 2: Mid-Showroom Walk */}
        <div
          className="hero-corner-story left"
          style={{
            opacity: showroomMidOpacity,
            transform: `translateY(${(1 - showroomMidOpacity) * 20}px)`,
          }}
        >
          <span className="story-num">01 · THE FLAGSHIP ATELIER</span>
          <h2>Sixty Years of Royal Looms.</h2>
          <p>Handpicked 3-ply Kanchipuram silks illuminated beneath warm chandelier light.</p>
        </div>

        {/* Phase 3: Models Twirling In Grand Showroom */}
        <div
          className="hero-corner-story right"
          style={{
            opacity: finalOverlayOpacity,
            transform: `translateY(${(1 - finalOverlayOpacity) * 20}px)`,
          }}
        >
          <span className="story-num">02 · LIVING DRAPE</span>
          <h2>Made to Move With Grace.</h2>
          <p>Pure silver-core zari heavy enough to fall true, soft enough to dance in.</p>
        </div>

        {/* Clean Editorial Ticker Ribbon at Base of Hero */}
        <div className="silk-marquee" aria-hidden="true">
          <div className="silk-marquee-track">
            {[0, 1].map((dup) => (
              <div className="marquee-group" key={dup}>
                <span>PURE SILK MARK CERTIFIED</span>
                <i>·</i>
                <span>24K SILVER-CORE ZARI</span>
                <i>·</i>
                <span>KANCHIPURAM · BANARASI · PAITHANI</span>
                <i>·</i>
                <span>PRIVATE BRIDAL APPOINTMENTS</span>
                <i>·</i>
                <span>INSURED EXPRESS AIR DELIVERY</span>
                <i>·</i>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
