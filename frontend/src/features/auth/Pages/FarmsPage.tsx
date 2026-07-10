import { useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, Plus, Landmark, LogOut, ArrowRight, UserCircle } from 'lucide-react';

export default function FarmsPage() {
  const { logout, selectFarm, useProfileQuery, isAuthenticated } = useAuth();
  
  // Load profile and associated farms
  const { data: profile, isLoading, refetch } = useProfileQuery(isAuthenticated);

  // If not authenticated or query failed, show loading or refetch
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b13]">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mx-auto" />
          <p className="text-zinc-400 text-sm">Loading authorized farms...</p>
        </div>
      </div>
    );
  }

  const farms = profile?.farms || [];
  const user = profile?.user;

  return (
    <div className="min-h-screen relative flex flex-col justify-between bg-[#070b13] px-4 py-8 overflow-hidden">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-emerald-500/5 blur-[130px]" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] rounded-full bg-indigo-500/5 blur-[130px]" />

      {/* Header Panel */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between z-10 border-b border-zinc-800/60 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center text-black font-extrabold text-lg">P</div>
          <span className="text-lg font-bold text-white tracking-wider">PashuMitra</span>
        </div>
        <button
          onClick={() => logout()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white text-xs font-semibold cursor-pointer transition-all"
        >
          <LogOut size={14} /> Sign Out
        </button>
      </header>

      {/* Main Selector Dashboard */}
      <main className="max-w-4xl w-full mx-auto z-10 my-auto py-12 space-y-8">
        
        <div className="text-center max-w-lg mx-auto space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Select Active Farm</h1>
          <p className="text-zinc-400 text-sm">
            Hello, <span className="text-emerald-400 font-semibold">{user?.firstName} {user?.lastName}</span>. Choose a tenant farm context below to log in.
          </p>
        </div>

        {farms.length === 0 ? (
          /* Empty State: No farms assigned */
          <div className="glass-panel max-w-md mx-auto rounded-2xl p-8 border border-zinc-850 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-500 mx-auto border border-zinc-800">
              <Landmark size={28} />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">No Farms Registered</h3>
              <p className="text-zinc-400 text-xs px-4">
                You are not mapped to any active farms. Create your first livestock farm to start tracking animal records.
              </p>
            </div>
            <button
              onClick={() => alert('Farm creation will be implemented in Phase 4!')}
              className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/20 transition-all"
            >
              <Plus size={16} /> Register First Farm
            </button>
          </div>
        ) : (
          /* Farm Selector List */
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {farms.map((farm) => (
              <button
                key={farm.id}
                onClick={() => selectFarm(farm.id, farms)}
                className="glass-card hover:bg-zinc-800/35 border border-zinc-800/80 hover:border-emerald-500/40 rounded-2xl p-6 text-left space-y-4 cursor-pointer group transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Landmark size={20} />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider text-emerald-400 uppercase bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <UserCircle size={10} /> {farm.role.replace('_', ' ')}
                  </span>
                </div>
                
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors">
                    {farm.name}
                  </h3>
                  <p className="text-zinc-500 text-xs mt-0.5">Code: {farm.code}</p>
                </div>

                <div className="flex items-center text-xs font-semibold text-zinc-400 group-hover:text-white pt-2 transition-colors">
                  Enter Farm <ArrowRight size={14} className="ml-1 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </div>
              </button>
            ))}

            {/* Quick Register Another Farm card */}
            <button
              onClick={() => alert('Farm registration will be implemented in Phase 4!')}
              className="border border-dashed border-zinc-800 hover:border-zinc-700 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-2 cursor-pointer hover:bg-zinc-900/20 transition-all"
            >
              <div className="w-10 h-10 rounded-full border border-dashed border-zinc-700 flex items-center justify-center text-zinc-500">
                <Plus size={20} />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-zinc-300">Add New Farm</h4>
                <p className="text-zinc-500 text-[10px]">Create another isolated farm tenant</p>
              </div>
            </button>
          </div>
        )}

      </main>

      {/* Footer Branding */}
      <footer className="max-w-4xl w-full mx-auto text-center z-10 border-t border-zinc-900 pt-4">
        <p className="text-[10px] text-zinc-600">
          &copy; 2026 PashuMitra Livestock Farm Management. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}
