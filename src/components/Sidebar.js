import React from 'react';
import {
  BrandLogoIcon,
  DashboardIcon,
  UsersIcon,
  ClockIcon,
  CalendarIcon,
  ShoppingBagIcon,
  StarIcon,
  SettingsIcon,
} from './Icons';

const Sidebar = ({
  activeView,
  onSelectView,
  counts,
  userProfile,
  isOpen,
  onClose,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    {
      id: 'all',
      label: 'All Birthdays',
      icon: <UsersIcon />,
      count: counts.total,
    },
    {
      id: 'upcoming',
      label: 'Upcoming',
      icon: <ClockIcon />,
      count: counts.upcoming30,
    },
    { id: 'calendar', label: 'Calendar', icon: <CalendarIcon /> },
    {
      id: 'gifts',
      label: 'Gift Planner',
      icon: <ShoppingBagIcon />,
      count: counts.giftsPending,
    },
    {
      id: 'favorites',
      label: 'Favorites',
      icon: <StarIcon />,
      count: counts.favorites,
    },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> },
  ];

  const initials = (userProfile.name || 'Alex')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const handleNavClick = (id) => {
    onSelectView(id);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop${isOpen ? ' is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`sidebar${isOpen ? ' is-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-brand">
          <a
            href="#dashboard"
            className="brand-lockup"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('dashboard');
            }}
          >
            <span className="brand-mark">
              <BrandLogoIcon />
            </span>
            <span className="brand-name">Keepsake</span>
          </a>

          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            &times;
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-item${activeView === item.id ? ' is-active' : ''}`}
              onClick={() => handleNavClick(item.id)}
              aria-current={activeView === item.id ? 'page' : undefined}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span className="nav-count">{item.count}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="sidebar-profile"
            onClick={() => handleNavClick('settings')}
            title="Manage profile & preferences"
          >
            <span className="profile-avatar-badge" aria-hidden="true">
              {initials || 'K'}
            </span>
            <span className="profile-meta">
              <span className="profile-name">{userProfile.name}</span>
              <span className="profile-role">{userProfile.role}</span>
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
