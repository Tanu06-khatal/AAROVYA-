import React, { createContext, useContext, useState } from 'react';
import { NotificationItem } from '../types';
import { mockNotifications } from '../data/mockData';
import { IS_BACKEND_CONFIGURED } from '../services/apiClient';

interface ToastAlert {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

interface NotificationContextType {
  notifications: NotificationItem[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Only seed sample notifications in local standalone demo mode; when connected to Spring Boot backend, start empty until fetched
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    IS_BACKEND_CONFIGURED ? [] : mockNotifications
  );
  const [toasts, setToasts] = useState<ToastAlert[]>([]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'error' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        showToast,
      }}
    >
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="fixed top-[88px] right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)] sm:w-full pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto px-4 py-3.5 rounded-xl shadow-elevated border-2 border-l-4 flex items-center justify-between gap-3 text-sm font-semibold ${
              toast.type === 'success'
                ? 'bg-emerald-50 text-emerald-950 border-emerald-200 border-l-emerald-600'
                : toast.type === 'error'
                ? 'bg-rose-50 text-rose-950 border-rose-200 border-l-rose-600'
                : toast.type === 'warning'
                ? 'bg-amber-50 text-amber-950 border-amber-200 border-l-amber-500'
                : 'bg-sky-50 text-slate-900 border-sky-200 border-l-sky-600'
            }`}
          >
            <span className="leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              aria-label="Dismiss notification"
              className="px-2 py-1 text-xs rounded-lg hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary flex-shrink-0"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
