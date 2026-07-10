import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { apiClient } from '../../../lib/axios';
import { Bell, X, CheckCheck, Landmark, ShieldAlert, HeartHandshake, AlertTriangle, MessageSquare } from 'lucide-react';

interface NotificationItem {
  id: string;
  farmId: string | null;
  userId: string;
  title: string;
  message: string;
  type: 'HEALTH_ALERT' | 'INVENTORY_LOW' | 'PREGNANCY_DUE' | 'TASK_DUE' | 'SYSTEM';
  isRead: boolean;
  createdAt: string;
}

export default function NotificationBell() {
  const { accessToken, activeFarmId } = useAuthStore();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [toast, setToast] = useState<NotificationItem | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // 1. Fetch recent notification history
  const loadNotifications = async () => {
    if (!accessToken || !activeFarmId) return;
    try {
      const res = await apiClient.get<NotificationItem[]>('/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Failed to load notifications history', err);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [accessToken, activeFarmId]);

  // 2. Establish SSE Push connection
  useEffect(() => {
    if (!accessToken) return;

    const sseUrl = `${apiClient.defaults.baseURL || 'http://localhost:5000/api'}/notifications/sse?token=${accessToken}`;
    const eventSource = new EventSource(sseUrl);

    eventSource.onmessage = (event) => {
      try {
        const payload: NotificationItem = JSON.parse(event.data);
        
        // 1. Prepend to state list
        setNotifications((prev) => [payload, ...prev]);

        // 2. Trigger global overlay toast popup
        setToast(payload);

        // 3. Auto-clear toast after 5s
        setTimeout(() => {
          setToast((curr) => (curr?.id === payload.id ? null : curr));
        }, 5000);
      } catch (err) {
        console.error('Error parsing SSE event data', err);
      }
    };

    eventSource.onerror = () => {
      console.warn('SSE notification stream closed or interrupted. Browser will auto-reconnect...');
    };

    return () => {
      eventSource.close();
    };
  }, [accessToken]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkRead = async (id: string) => {
    try {
      await apiClient.put(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiClient.post('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  // Icon mapping helper
  const getIcon = (type: string) => {
    switch (type) {
      case 'INVENTORY_LOW':
        return <AlertTriangle size={14} className="text-amber-400" />;
      case 'HEALTH_ALERT':
        return <ShieldAlert size={14} className="text-red-400" />;
      case 'TASK_DUE':
        return <HeartHandshake size={14} className="text-indigo-400" />;
      default:
        return <MessageSquare size={14} className="text-emerald-400" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      
      {/* Notification Bell Trigger */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-8 h-8 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4 h-4 rounded-full bg-emerald-500 text-[8px] font-black text-black flex items-center justify-center px-1 ring-2 ring-zinc-950 animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 glass-panel rounded-2xl shadow-2xl border border-zinc-800 overflow-hidden z-40 animate-scale-up">
          
          <div className="px-4 py-3 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Alerts & Notifications</span>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllRead}
                className="text-[10px] text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-0.5 cursor-pointer"
              >
                <CheckCheck size={10} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-zinc-900">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-zinc-500 text-xs">No notifications recorded yet.</div>
            ) : (
              notifications.map((item) => (
                <div 
                  key={item.id}
                  onClick={() => !item.isRead && handleMarkRead(item.id)}
                  className={`p-3 text-xs flex gap-2.5 transition-colors cursor-pointer ${
                    item.isRead ? 'bg-transparent text-zinc-450 hover:bg-zinc-900/20' : 'bg-emerald-500/5 text-white hover:bg-emerald-500/10'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{getIcon(item.type)}</div>
                  <div className="flex-1 space-y-0.5">
                    <p className="font-bold">{item.title}</p>
                    <p className="text-[10px] text-zinc-400 leading-normal">{item.message}</p>
                    <p className="text-[8px] text-zinc-650 pt-1">{new Date(item.createdAt).toLocaleTimeString()}</p>
                  </div>
                  {!item.isRead && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 self-center" />
                  )}
                </div>
              ))
            )}
          </div>

        </div>
      )}

      {/* ==========================================
          GLOBAL FLOATING TOAST POPUP (TOP-RIGHT)
          ========================================== */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 w-full max-w-sm glass-panel bg-zinc-950/90 border border-emerald-500/30 rounded-2xl p-4 shadow-2xl flex items-start gap-3 animate-slide-in">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 mt-0.5">
            {getIcon(toast.type)}
          </div>
          <div className="flex-1">
            <h4 className="text-xs font-black text-white">{toast.title}</h4>
            <p className="text-[10px] text-zinc-450 leading-relaxed mt-0.5">{toast.message}</p>
          </div>
          <button 
            onClick={() => setToast(null)}
            className="text-zinc-500 hover:text-white p-0.5 rounded hover:bg-zinc-900 cursor-pointer"
          >
            <X size={12} />
          </button>
        </div>
      )}

    </div>
  );
}
