import React from 'react';
import { MenuIcon, SunIcon, MoonIcon, PlusIcon } from './Icons';

const VIEW_LABELS = {
  dashboard: 'Dashboard',
  all: 'All Birthdays',
  upcoming: 'Upcoming',
  calendar: 'Calendar',
  gifts: 'Gift Planner',
  favorites: 'Favorites',
  settings: 'Settings',
};

const TopBar = ({
  activeView,
  theme,
  onToggleTheme,
  onOpenAddModal,
  onOpenMobileMenu,
}) => {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <MenuIcon />
        </button>

        <div className="breadcrumb-trail" aria-label="Breadcrumb">
          <span className="breadcrumb-prefix">Keepsake</span>
          <span className="breadcrumb-prefix" aria-hidden="true">/</span>
          <span className="breadcrumb-current">
            {VIEW_LABELS[activeView] || 'Dashboard'}
          </span>
        </div>
      </div>

      <div className="topbar-actions">
        <button
          type="button"
          className="icon-action-btn"
          onClick={onToggleTheme}
          aria-label={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
          title={
            theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
          }
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>

        <button
          type="button"
          className="primary-cta-btn"
          onClick={onOpenAddModal}
        >
          <PlusIcon />
          <span>Add Birthday</span>
        </button>
      </div>
    </header>
  );
};

export default TopBar;
