import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X } from 'lucide-react';

/**
 * Kaavya V15 Custom Luxury Select Dropdown:
 * - Completely replaces ugly Android Chrome / iOS / OS native grey <select> dialogs!
 * - Desktop: Crisp warm-ivory floating menu anchored directly under the trigger button
 * - Mobile (<= 768px): Smooth luxury Wine & Gold bottom-sheet picker rendered via portal (never clipped!)
 */
export default function LuxurySelect({
  value,
  options = [],
  onChange,
  label = 'Select Option',
  placeholder = 'Choose…',
  disabled = false,
  compact = false,
  className = '',
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const [deskPos, setDeskPos] = useState({ top: 0, left: 0, width: 200 });

  const normalized = options.map((opt) =>
    typeof opt === 'string' ? { value: opt, label: opt } : opt
  );
  const activeOpt = normalized.find((o) => String(o.value) === String(value));

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const r = triggerRef.current?.getBoundingClientRect();
      if (!r) return;
      const w = Math.max(r.width, 210);
      const maxLeft = Math.max(12, window.innerWidth - w - 12);
      const spaceBelow = window.innerHeight - r.bottom;
      const openUp = spaceBelow < 230 && r.top > 240;
      setDeskPos({
        top: openUp ? Math.max(12, r.top - 220) : r.bottom + 6,
        left: Math.min(r.left, maxLeft),
        width: w,
      });
    };
    updatePosition();

    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  const handleSelect = (nextVal) => {
    onChange?.(nextVal);
    setOpen(false);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || label}
        className={`v15-lux-select-trigger ${compact ? 'is-compact' : ''} ${open ? 'is-open' : ''} ${className}`}
        onClick={(e) => {
          e.stopPropagation();
          if (!disabled) setOpen((v) => !v);
        }}
      >
        <span className="v15-lst-text">{activeOpt ? activeOpt.label : placeholder}</span>
        <ChevronDown size={compact ? 13 : 15} className="v15-lst-chev" />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          isMobile ? (
            <div
              className="v15-lux-sheet-backdrop"
              onClick={() => setOpen(false)}
              role="presentation"
            >
              <div
                ref={menuRef}
                className="v15-lux-sheet"
                role="listbox"
                aria-label={ariaLabel || label}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="v15-ls-handle" aria-hidden="true" />
                <div className="v15-ls-head">
                  <div>
                    <small>KAAVYA SELECTION</small>
                    <strong>{label}</strong>
                  </div>
                  <button
                    type="button"
                    className="v15-ls-close"
                    onClick={() => setOpen(false)}
                    aria-label="Close options"
                  >
                    <X size={16} />
                  </button>
                </div>
                <div className="v15-ls-list">
                  {normalized.map((opt) => {
                    const selected = String(opt.value) === String(value);
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className={`v15-ls-opt ${selected ? 'is-selected' : ''}`}
                        onClick={() => handleSelect(opt.value)}
                      >
                        <div className="v15-ls-opt-copy">
                          <span>{opt.label}</span>
                          {opt.sub && <small>{opt.sub}</small>}
                        </div>
                        <span className="v15-ls-radio">
                          {selected && <Check size={13} strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div
              ref={menuRef}
              className="v15-lux-desk-menu"
              role="listbox"
              aria-label={ariaLabel || label}
              style={{
                top: `${deskPos.top}px`,
                left: `${deskPos.left}px`,
                minWidth: `${deskPos.width}px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {normalized.map((opt) => {
                const selected = String(opt.value) === String(value);
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`v15-ldm-opt ${selected ? 'is-selected' : ''}`}
                    onClick={() => handleSelect(opt.value)}
                  >
                    <span>{opt.label}</span>
                    {selected && <Check size={14} />}
                  </button>
                );
              })}
            </div>
          ),
          document.body
        )}
    </>
  );
}
