import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Search } from 'lucide-react';
import {
  AtelierBagIcon,
  AtelierHomeIcon,
  AtelierOrdersIcon,
  AtelierProfileIcon,
  AtelierShopIcon,
} from './AtelierIcons';

/**
 * Pure Customer Storefront Top Navbar (ZERO Admin/Super Admin buttons!).
 * Bespoke luxury icons with tactile hover/tap spring physics — no generic checkmark icon on Profile.
 */
export default function StoreTopNav({
  activePage = 'explore',
  bagCount = 0,
  orderCount = 0,
  user = null,
  showSearch = false,
  searchQuery = '',
  onSearchChange,
  onBack,
  onGoHome,
  onOpenExplore,
  onOpenOrders,
  onOpenAccount,
  onOpenBag,
  bagTargetId = 'store-bag-target',
}) {
  const displayFirst = user ? (user.name || user.email || 'Profile').split(/[\s@]/)[0].slice(0, 10) : 'Sign In';
  const initials = user
    ? (user.name || user.email || 'K')
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase())
        .join('')
    : '';

  return (
    <header className="fp-topbar store-unified-bar">
      <div className="fp-topbar-inner store-nav-inner">
        <div className="sn-left">
          <motion.button whileTap={{ scale: 0.94 }} type="button" className="fp-back-btn sn-back" onClick={onBack} aria-label="Go Back">
            <ArrowLeft size={16} />
            <span className="sn-hide-xs">Back</span>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            className="sn-brand-btn"
            onClick={onGoHome}
            title="Return to Kaavya 3D Experience Home"
          >
            <svg viewBox="0 0 36 22" fill="none" width="22" height="14" aria-hidden="true">
              <path
                d="M18 2C15 8 14 13 18 18C22 13 21 8 18 2ZM18 18C12 16 8 11 5 6C7 13 10 18 18 18ZM18 18C24 16 28 11 31 6C29 13 26 18 18 18Z"
                fill="currentColor"
              />
              <circle cx="18" cy="20" r="1.6" fill="currentColor" />
            </svg>
            <span>KAAVYA</span>
          </motion.button>
        </div>

        {showSearch ? (
          <div className="explore-search-bar sn-search">
            <Search size={16} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search Pattu Sarees, Churidars, Kurtis, Blouses, ₹149 Deals…"
            />
          </div>
        ) : (
          <nav className="sn-center-links" aria-label="Store Navigation">
            <motion.button whileTap={{ scale: 0.95 }} type="button" className="sn-link" onClick={onGoHome}>
              <AtelierHomeIcon size={15} />
              <span>3D Home</span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              className={`sn-link ${activePage === 'explore' ? 'is-active' : ''}`}
              onClick={onOpenExplore}
            >
              <AtelierShopIcon size={15} />
              <span>Shop</span>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              className={`sn-link ${activePage === 'orders' ? 'is-active' : ''}`}
              onClick={onOpenOrders}
            >
              <AtelierOrdersIcon size={15} />
              <span>Orders{orderCount > 0 ? ` (${orderCount})` : ''}</span>
            </motion.button>
          </nav>
        )}

        <div className="sn-right">
          {showSearch && (
            <>
              <motion.button whileTap={{ scale: 0.95 }} type="button" className="sn-pill-btn sn-hide-md" onClick={onGoHome}>
                <AtelierHomeIcon size={14} />
                <span>3D Home</span>
              </motion.button>
              <motion.button whileTap={{ scale: 0.95 }} type="button" className="sn-pill-btn sn-hide-md" onClick={onOpenOrders}>
                <AtelierOrdersIcon size={14} />
                <span>Orders{orderCount > 0 ? ` (${orderCount})` : ''}</span>
              </motion.button>
            </>
          )}

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            className={`sn-pill-btn sn-hide-sm ${activePage === 'profile' ? 'is-active' : ''}`}
            onClick={onOpenAccount}
          >
            {user?.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name || 'Profile'} className="sn-avatar-mini v13-circle-avatar" />
            ) : (
              <AtelierProfileIcon size={15} />
            )}
            <span>{displayFirst}</span>
          </motion.button>

          <motion.button whileTap={{ scale: 0.95 }} id={bagTargetId} type="button" className="fp-bag-btn" onClick={onOpenBag}>
            <AtelierBagIcon size={16} />
            <span className="sn-hide-xs">Bag</span>
            <b>{bagCount}</b>
          </motion.button>
        </div>
      </div>
    </header>
  );
}
