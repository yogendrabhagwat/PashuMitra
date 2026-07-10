import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import NotificationBell from '../features/notifications/components/NotificationBell';
import { 
  Menu, X, Landmark, LayoutDashboard, CalendarRange, 
  Settings, LogOut, ChevronDown, UserCircle, 
  Activity, ActivitySquare, ShoppingBag, DollarSign
} from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, useProfileQuery, selectFarm } = useAuth();
  const { user, activeFarmId } = useAuthStore();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isFarmDropdownOpen, setIsFarmDropdownOpen] = useState(false);

  // Load user profile to display user's list of farms in the topbar selector
  const { data: profile } = useProfileQuery(!!user);
  
  const farms = profile?.farms || [];
  const currentFarm = farms.find(f => f.id === activeFarmId);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Animal Records', href: '/animals', icon: Activity },
    { name: 'Medical Health', href: '/health', icon: ActivitySquare },
    { name: 'Inventory Stock', href: '/inventory', icon: ShoppingBag },
    { name: 'Financial Ledger', href: '/finance', icon: DollarSign },
    { name: 'Farm Settings', href: '/settings', icon: Settings },
  ];

  const handleFarmSwitch = (farmId: string) => {
    selectFarm(farmId, farms);
    setIsFarmDropdownOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#070b13] flex text-zinc-300">
      
      {/* 1. Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-zinc-950 border-r border-zinc-900 shrink-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center gap-2 px-6 border-b border-zinc-900 bg-zinc-950">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-extrabold text-lg">P</div>
          <span className="text-lg font-bold text-white tracking-wider">PashuMitra</span>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
                  isActive 
                    ? 'bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-400' 
                    : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
                }`}
              >
                <item.icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* User Footer Panel */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <UserCircle size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-[10px] text-zinc-500 truncate">{currentFarm?.role.replace('_', ' ') || 'Staff'}</p>
            </div>
            <button
              onClick={() => logout()}
              title="Logout"
              className="text-zinc-500 hover:text-red-400 cursor-pointer transition-colors"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. Main content container */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        {/* Top Navbar */}
        <header className="h-16 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900 flex items-center justify-between px-4 sm:px-6 z-20 sticky top-0">
          
          {/* Left: Mobile Menu Trigger + Farm Selector */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="lg:hidden text-zinc-400 hover:text-white cursor-pointer"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Farm Selector Dropdown */}
            {farms.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setIsFarmDropdownOpen(!isFarmDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 text-left text-xs font-semibold text-white cursor-pointer transition-all"
                >
                  <Landmark size={14} className="text-emerald-400" />
                  <span className="max-w-[140px] sm:max-w-[200px] truncate">{currentFarm?.name || 'Select Farm'}</span>
                  <ChevronDown size={14} className="text-zinc-500" />
                </button>

                {isFarmDropdownOpen && (
                  <div className="absolute left-0 mt-1 w-64 glass-panel rounded-xl shadow-2xl border border-zinc-800 py-1.5 z-30">
                    <p className="px-3 py-1 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Switch Farm Tenant</p>
                    {farms.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => handleFarmSwitch(f.id)}
                        className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between cursor-pointer transition-colors ${
                          f.id === activeFarmId 
                            ? 'bg-emerald-500/10 text-emerald-400 font-bold' 
                            : 'text-zinc-300 hover:bg-zinc-900/60'
                        }`}
                      >
                        <span>{f.name}</span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400">{f.role.replace('_', ' ')}</span>
                      </button>
                    ))}
                    <div className="border-t border-zinc-800/80 mt-1.5 pt-1.5 px-1">
                      <Link
                        to="/farms"
                        className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        Manage All Farms
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right: Notifications + Profile Dropdown */}
          <div className="flex items-center gap-4">
            {/* Notification Bell */}
            <NotificationBell />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <UserCircle size={18} />
                </div>
                <ChevronDown size={14} className="text-zinc-500" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-1 w-48 glass-panel rounded-xl shadow-2xl border border-zinc-800 py-1.5 z-30">
                  <div className="px-3 py-2 border-b border-zinc-900">
                    <p className="text-xs font-bold text-white">{user?.firstName} {user?.lastName}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => logout()}
                    className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <LogOut size={14} /> Log Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 3. Mobile Navigation Menu drawer */}
        {isSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            {/* Backdrop */}
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsSidebarOpen(false)}
            />
            {/* Sidebar content drawer */}
            <nav className="relative flex flex-col w-64 bg-zinc-950 border-r border-zinc-900 h-full p-4 space-y-1">
              <div className="h-12 flex items-center gap-2 px-2 mb-6">
                <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-extrabold text-base">P</div>
                <span className="text-base font-bold text-white tracking-wider">PashuMitra</span>
              </div>
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all ${
                      isActive 
                        ? 'bg-emerald-500/10 border-l-2 border-emerald-500 text-emerald-400' 
                        : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
                    }`}
                  >
                    <item.icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}

        {/* Page Content viewport */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
}
