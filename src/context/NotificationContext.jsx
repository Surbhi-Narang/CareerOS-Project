import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import './Notification.css';

const STORAGE_KEY = 'career_os_notifications';
const MAX_HISTORY_ITEMS = 30;
const AUTO_DISMISS_MS = 3000;

export const NotificationContext = createContext(null);

/**
 * Custom hook to access toast triggers and notification history.
 */
export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

function readStoredNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizeType(type) {
  if (type === 'error' || type === 'info' || type === 'success') {
    return type;
  }
  return 'info';
}

/**
 * NotificationProvider
 * Manages fixed top-right auto-dismissing toasts and localStorage notification history.
 */
export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState(() => readStoredNotifications());
  const timersRef = useRef({});

  // Sync notification history changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // Ignore storage quota errors
    }
  }, [notifications]);

  // Clear all pending toast timers on unmount
  useEffect(() => {
    const activeTimers = timersRef.current;
    return () => {
      Object.values(activeTimers).forEach((timerId) => clearTimeout(timerId));
    };
  }, []);

  // Remove a single toast popup and clear its auto-dismiss timer
  const removeToast = useCallback((id) => {
    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Trigger a toast popup and record it as unread in notification history
  const addToast = useCallback((message, type = 'success') => {
    if (!message) return;

    const safeType = normalizeType(type);
    const id = `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    // Add popup toast
    setToasts((prev) => [...prev, { id, message, type: safeType }]);

    // Auto-dismiss toast after 3 seconds
    timersRef.current[id] = setTimeout(() => {
      removeToast(id);
    }, AUTO_DISMISS_MS);

    // Prepend unread entry to notification history
    const historyEntry = {
      id,
      message,
      type: safeType,
      read: false,
      createdAt: new Date().toISOString(),
    };
    setNotifications((prev) => [historyEntry, ...prev].slice(0, MAX_HISTORY_ITEMS));
  }, [removeToast]);

  // Mark every notification in history as read
  const markAllAsRead = useCallback(() => {
    setNotifications((prev) =>
      prev.map((item) => (item.read ? item : { ...item, read: true }))
    );
  }, []);

  // Mark a single notification as read when clicked
  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const unreadCount = notifications.filter((item) => !item.read).length;

  const value = {
    addToast,
    notifications,
    unreadCount,
    markAllAsRead,
    markAsRead,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {/* Fixed top-right toast stack */}
      {toasts.length > 0 && (
        <div className="notification-toast-container" aria-live="polite">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`notification-toast notification-toast-${toast.type}`}
              role="status"
            >
              {toast.type === 'error' ? (
                <AlertCircle size={18} className="notification-toast-icon" />
              ) : toast.type === 'info' ? (
                <Info size={18} className="notification-toast-icon" />
              ) : (
                <CheckCircle2 size={18} className="notification-toast-icon" />
              )}

              <span className="notification-toast-message">{toast.message}</span>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="notification-toast-close"
                aria-label="Close notification"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </NotificationContext.Provider>
  );
}
