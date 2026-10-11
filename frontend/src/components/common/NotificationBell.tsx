import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  CheckCheck,
  Inbox,
  AlertCircle,
  Info,
  CheckCircle2,
  Ticket,
  ShoppingBag,
  DollarSign,
  Megaphone,
} from 'lucide-react';
import { api } from '../../lib/api';
import { getSocket } from '../../lib/socket';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';

export interface SystemNotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  metadata?: any;
  createdAt: string;
}

export const NotificationBell: React.FC<{ isCollapsed?: boolean }> = ({ isCollapsed = false }) => {
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useUIStore();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch unread count & recent notifications
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      const res = await api.get('/notifications?limit=15');
      return res.data?.data as {
        notifications: SystemNotificationItem[];
        unreadCount: number;
      };
    },
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  // Real-time socket listener for notifications
  useEffect(() => {
    if (!isAuthenticated) return;
    const socket = getSocket();

    const handleNewNotification = (notif: SystemNotificationItem) => {
      queryClient.setQueryData(['notifications'], (old: any) => {
        if (!old) return { notifications: [notif], unreadCount: 1 };
        const existing = old.notifications || [];
        // Avoid duplicate
        if (existing.some((n: any) => n.id === notif.id)) return old;
        return {
          notifications: [notif, ...existing],
          unreadCount: (old.unreadCount || 0) + 1,
        };
      });

      // Show toast alert
      addToast({
        type: notif.type === 'ERROR' ? 'error' : notif.type === 'SUCCESS' ? 'success' : 'info',
        title: notif.title,
        message: notif.message,
      });
    };

    socket.on('notification', handleNewNotification);
    return () => {
      socket.off('notification', handleNewNotification);
    };
  }, [isAuthenticated, queryClient, addToast]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Mark single notification as read
  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.patch(`/notifications/${id}/read`);
      return id;
    },
    onSuccess: (id) => {
      queryClient.setQueryData(['notifications'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notifications: old.notifications.map((n: SystemNotificationItem) =>
            n.id === id ? { ...n, isRead: true } : n
          ),
          unreadCount: Math.max(0, (old.unreadCount || 0) - 1),
        };
      });
    },
  });

  // Mark all notifications as read
  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await api.patch('/notifications/read-all');
    },
    onSuccess: () => {
      queryClient.setQueryData(['notifications'], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          notifications: old.notifications.map((n: SystemNotificationItem) => ({ ...n, isRead: true })),
          unreadCount: 0,
        };
      });
    },
  });

  if (!isAuthenticated) return null;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'SUCCESS':
        return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case 'WARNING':
      case 'ERROR':
        return <AlertCircle className="w-4 h-4 text-rose-500" />;
      case 'TICKET':
        return <Ticket className="w-4 h-4 text-blue-500" />;
      case 'ORDER':
        return <ShoppingBag className="w-4 h-4 text-purple-500" />;
      case 'FINANCE':
        return <DollarSign className="w-4 h-4 text-amber-500" />;
      case 'ANNOUNCEMENT':
        return <Megaphone className="w-4 h-4 text-indigo-500" />;
      default:
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const formatTimeAgo = (dateStr: string) => {
    try {
      const diffMs = Date.now() - new Date(dateStr).getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `${diffDays}d ago`;
    } catch {
      return '';
    }
  };

  return (
    <div className="relative inline-block" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        title="Notifications"
        className={`relative p-2 rounded-xl text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors border border-transparent hover:border-neutral-200 ${
          isCollapsed ? 'w-10 h-10 flex items-center justify-center' : ''
        }`}
      >
        <Bell className="w-4 h-4 text-neutral-700" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-black leading-none text-white bg-rose-600 rounded-full shadow-sm animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white border border-neutral-200 shadow-2xl py-0 z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="px-4 py-3 bg-neutral-50/80 border-b border-neutral-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-neutral-900">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700">
                  {unreadCount} new
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
                className="text-[11px] font-medium text-neutral-500 hover:text-black flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-neutral-100">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-neutral-400">Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div className="py-12 px-4 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 mb-3">
                  <Inbox className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-neutral-700">No notifications yet</p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  You're all caught up on alerts, tickets, and updates!
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => {
                    if (!notif.isRead) {
                      markReadMutation.mutate(notif.id);
                    }
                  }}
                  className={`p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                    notif.isRead ? 'bg-white hover:bg-neutral-50/70' : 'bg-blue-50/40 hover:bg-blue-50/80'
                  }`}
                >
                  <div className="mt-0.5 shrink-0 p-1.5 rounded-lg bg-neutral-100">
                    {getTypeIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={`text-xs truncate ${
                          notif.isRead ? 'font-semibold text-neutral-800' : 'font-bold text-neutral-900'
                        }`}
                      >
                        {notif.title}
                      </p>
                      <span className="text-[10px] text-neutral-400 shrink-0 font-medium">
                        {formatTimeAgo(notif.createdAt)}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-600 mt-0.5 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                  {!notif.isRead && (
                    <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
