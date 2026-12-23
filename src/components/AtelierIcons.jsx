import React from 'react';

/**
 * Custom Bespoke Luxury Editorial Icons for Kaavya Silks Navigation
 * Replaces generic stock checkmarks/ellipses with refined couture silhouettes.
 */
export function AtelierHomeIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5L12 3.5L21 10.5" />
      <path d="M5.5 9.5V20H18.5V9.5" />
      <path d="M9.5 20V14.5C9.5 13.1 10.6 12 12 12C13.4 12 14.5 13.1 14.5 14.5V20" />
    </svg>
  );
}

export function AtelierShopIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9H20L19 20H5L4 9Z" />
      <path d="M8.5 9V6.8C8.5 4.9 10.1 3.5 12 3.5C13.9 3.5 15.5 4.9 15.5 6.8V9" />
      <path d="M9.5 13.5H14.5" />
    </svg>
  );
}

export function AtelierOrdersIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2.8L20.2 7.2V16.8L12 21.2L3.8 16.8V7.2L12 2.8Z" />
      <path d="M3.8 7.2L12 11.6L20.2 7.2" />
      <path d="M12 11.6V21.2" />
      <path d="M8 5L16 9.3" />
    </svg>
  );
}

export function AtelierProfileIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8.2" r="3.6" />
      <path d="M4.8 19.6C5.9 16.1 8.7 14.3 12 14.3C15.3 14.3 18.1 16.1 19.2 19.6" />
    </svg>
  );
}

export function AtelierBagIcon({ size = 16 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="7.5" width="15" height="13" rx="3" />
      <path d="M9 7.5V6C9 4.3 10.3 3 12 3C13.7 3 15 4.3 15 6V7.5" />
      <circle cx="9.5" cy="11.5" r="0.8" fill="currentColor" />
      <circle cx="14.5" cy="11.5" r="0.8" fill="currentColor" />
    </svg>
  );
}
