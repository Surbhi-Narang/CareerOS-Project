import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, LogOut, LayoutDashboard, Briefcase, Kanban, BookOpen, ChevronRight, Sun, Moon, Bell, CheckCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../context/ThemeContext';
import { useNotifications } from '../../context/NotificationContext';
import './Navbar.css';

// Format ISO timestamp into a short readable label for notification history
function formatNotifTime(isoString) {
  if (!isoString) return '';
  try {
    const diffSec = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
    if (diffSec < 60) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    return new Date(isoString).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

/**
 * NotificationBell Dropdown (shown for logged-in users)
 */
function NotificationBell() {
  const { notifications, unreadCount, markAllAsRead, markAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside or pressing Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const recentNotifications = notifications.slice(0, 8);

  return (
    <div className="notif-menu-wrapper" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="notif-bell-btn"
        aria-label="Notifications"
        aria-expanded={isOpen}
        title="Notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {isOpen && (
        <div className="notif-dropdown" role="menu">
          <div className="notif-dropdown-header">
            <span className="notif-dropdown-title">Notifications</span>
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="notif-mark-all-btn"
            >
              <CheckCheck size={14} />
              <span>Mark all as read</span>
            </button>
          </div>

          <div className="notif-dropdown-list">
            {recentNotifications.length === 0 ? (
              <p className="notif-empty-msg">No notifications yet.</p>
            ) : (
              recentNotifications.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => markAsRead(item.id)}
                  className={`notif-item ${!item.read ? 'is-unread' : ''}`}
                >
                  <span className={`notif-type-dot dot-${item.type || 'info'}`} />
                  <div className="notif-item-body">
                    <p className="notif-item-msg">{item.message}</p>
                    <span className="notif-item-time">{formatNotifTime(item.createdAt)}</span>
                  </div>
                  {!item.read && <span className="notif-unread-dot" aria-label="Unread" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Navbar Component (Shared)
 * Sticky header with conditional auth navigation, responsive drawer, theme toggle, and toast logout.
 */
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavClick = (anchorId) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${anchorId}`);
      return;
    }
    const element = document.querySelector(anchorId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="navbar-header">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-logo" aria-label="CareerOS Home">
          <div className="logo-icon-box" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 15L9 10L13 14L20 7" />
              <path d="M14 7H20V13" />
            </svg>
          </div>
          <span className="brand-wordmark">
            Career<span className="logo-accent">OS</span>
          </span>
        </Link>

        {/* Desktop Navigation Links - Conditional based on Auth State */}
        <nav className="navbar-desktop-nav" aria-label="Main Navigation">
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
            Home
          </Link>

          {isAuthenticated ? (
            /* Logged In Navigation */
            <>
              <Link to="/dashboard" className={`nav-link nav-icon-link ${location.pathname === '/dashboard' ? 'active' : ''}`}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
              <Link to="/jobs" className={`nav-link nav-icon-link ${location.pathname === '/jobs' ? 'active' : ''}`}>
                <Briefcase size={16} />
                <span>Jobs</span>
              </Link>
              <Link to="/tracker" className={`nav-link nav-icon-link ${location.pathname === '/tracker' ? 'active' : ''}`}>
                <Kanban size={16} />
                <span>Tracker</span>
              </Link>
              <Link to="/interview-prep" className={`nav-link nav-icon-link ${location.pathname.startsWith('/interview-prep') ? 'active' : ''}`}>
                <BookOpen size={16} />
                <span>Prep Portal</span>
              </Link>
            </>
          ) : (
            /* Logged Out Visitor Navigation */
            <>
              <button onClick={() => handleNavClick('#problem')} className="nav-link nav-btn-link">
                Why Us
              </button>
              <button onClick={() => handleNavClick('#features')} className="nav-link nav-btn-link">
                Features
              </button>
              <button onClick={() => handleNavClick('#how-it-works')} className="nav-link nav-btn-link">
                How It Works
              </button>
              <Link to="/interview-prep" className={`nav-link nav-icon-link ${location.pathname.startsWith('/interview-prep') ? 'active' : ''}`}>
                <BookOpen size={16} />
                <span>Prep Portal</span>
              </Link>
            </>
          )}
        </nav>

        {/* Desktop Auth Actions & Theme Toggle */}
        <div className="navbar-auth-actions">
          {/* Theme Toggle Button (Sun/Moon) */}
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {isAuthenticated ? (
            <div className="auth-user-dropdown">
              <NotificationBell />
              <Link to="/profile" className="user-badge-link" title="Click to view & edit profile">
                <div className="user-badge">
                  <img src={user?.avatarUrl} alt={user?.name} className="user-avatar" />
                  <span className="user-name">{user?.name}</span>
                </div>
              </Link>
              <button onClick={handleLogout} className="btn-icon" aria-label="Log out" title="Log out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/signin" className="btn btn-outline">
                Sign In
              </Link>
              <Link to="/signup" className="btn btn-primary nav-icon-link">
                <span>Get Started</span>
                <ChevronRight size={16} />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Header Actions (Bell + Theme Toggle + Hamburger) */}
        <div className="navbar-mobile-actions">
          {isAuthenticated && <NotificationBell />}
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {/* Mobile Hamburger Toggle */}
          <button
            className="navbar-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-drawer">
          <nav className="mobile-nav-links">
            <Link to="/" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link">
              Home
            </Link>

            {isAuthenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link nav-icon-link">
                  <LayoutDashboard size={18} />
                  <span>Dashboard</span>
                </Link>
                <Link to="/jobs" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link nav-icon-link">
                  <Briefcase size={18} />
                  <span>Jobs</span>
                </Link>
                <Link to="/tracker" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link nav-icon-link">
                  <Kanban size={18} />
                  <span>Tracker</span>
                </Link>
                <Link to="/interview-prep" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link nav-icon-link">
                  <BookOpen size={18} />
                  <span>Prep Portal</span>
                </Link>

                <div className="mobile-auth-divider" />

                <div className="mobile-user-section">
                  <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="mobile-user-info user-badge-link">
                    <img src={user?.avatarUrl} alt={user?.name} className="user-avatar-lg" />
                    <div>
                      <p className="mobile-user-name">{user?.name}</p>
                      <p className="mobile-user-email">{user?.email}</p>
                    </div>
                  </Link>
                  <button onClick={handleLogout} className="btn btn-outline w-full nav-icon-link justify-center mt-2">
                    <LogOut size={18} />
                    <span>Log Out</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <button onClick={() => handleNavClick('#problem')} className="mobile-nav-link text-left">
                  Why Us
                </button>
                <button onClick={() => handleNavClick('#features')} className="mobile-nav-link text-left">
                  Features
                </button>
                <button onClick={() => handleNavClick('#how-it-works')} className="mobile-nav-link text-left">
                  How It Works
                </button>
                <Link to="/interview-prep" onClick={() => setMobileMenuOpen(false)} className="mobile-nav-link nav-icon-link">
                  <BookOpen size={18} />
                  <span>Prep Portal</span>
                </Link>

                <div className="mobile-auth-divider" />

                <div className="mobile-auth-buttons">
                  <Link to="/signin" onClick={() => setMobileMenuOpen(false)} className="btn btn-outline w-full">
                    Sign In
                  </Link>
                  <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary w-full nav-icon-link justify-center">
                    <span>Get Started</span>
                    <ChevronRight size={16} />
                  </Link>
                </div>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
