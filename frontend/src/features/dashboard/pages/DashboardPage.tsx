import { useDashboard } from '../hooks/useDashboard';
import { useAuthStore } from '../../../store/authStore';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  TrendingUp, Activity, ShoppingBag, Calendar, AlertTriangle, 
  ActivitySquare, DollarSign, Award, Users, Landmark, FileText 
} from 'lucide-react';

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6'];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const { data, isLoading, isError } = useDashboard();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-10 h-10 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin mx-auto" />
          <p className="text-zinc-500 text-sm font-semibold">Compiling dashboard data...</p>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
        Failed to load dashboard metrics. Please ensure you have selected a valid farm context.
      </div>
    );
  }

  const { type, stats, alerts } = data;

  return (
    <div className="space-y-6">
      
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/5 border border-emerald-500/15">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            Howdy, {user?.firstName}!
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Role: <span className="text-emerald-400 font-bold uppercase">{user?.role.replace('_', ' ')}</span>
            {type !== 'SUPER_ADMIN' && ' | Scoped to your active farm dashboard'}
          </p>
        </div>
        <div className="text-zinc-400 text-xs px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 self-start sm:self-auto">
          Today: <span className="text-white font-bold">{new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>

      {/* 2. KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {type === 'SUPER_ADMIN' ? (
          <>
            <KPICard title="Total Active Farms" value={stats.totalFarms} icon={Landmark} color="bg-purple-500/10 text-purple-400" />
            <KPICard title="Platform Users" value={stats.totalUsers} icon={Users} color="bg-blue-500/10 text-blue-400" />
            <KPICard title="Total Animals Registered" value={stats.totalAnimals} icon={Activity} color="bg-emerald-500/10 text-emerald-400" />
            <KPICard title="Monthly SaaS Revenue" value={`$${stats.monthlyRevenue.toFixed(2)}`} icon={DollarSign} color="bg-teal-500/10 text-teal-400" />
          </>
        ) : (
          <>
            <KPICard title="Total Livestock" value={stats.totalAnimals} icon={Activity} color="bg-emerald-500/10 text-emerald-400" />
            {stats.sickAnimals !== undefined && (
              <KPICard title="Animals Sick" value={stats.sickAnimals} icon={ActivitySquare} color={stats.sickAnimals > 0 ? "bg-red-500/10 text-red-400" : "bg-zinc-800/40 text-zinc-500"} />
            )}
            {stats.activePregnancies !== undefined && (
              <KPICard title="Pregnancies" value={stats.activePregnancies} icon={Calendar} color="bg-indigo-500/10 text-indigo-400" />
            )}
            {stats.lowInventoryCount !== undefined && (
              <KPICard title="Low Stock Warnings" value={stats.lowInventoryCount} icon={ShoppingBag} color={stats.lowInventoryCount > 0 ? "bg-amber-500/10 text-amber-400" : "bg-zinc-800/40 text-zinc-500"} />
            )}
          </>
        )}
      </div>

      {/* 3. Detailed Dashboard Layout split */}
      <div className="grid lg:grid-cols-12 gap-6">
        
        {/* Left main column: Charts/Census */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Platform Admins View */}
          {type === 'SUPER_ADMIN' && (
            <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText size={18} className="text-purple-400" /> System-wide Audit Trails
              </h3>
              <div className="divide-y divide-zinc-900">
                {data.recentLogs && data.recentLogs.map((log: any) => (
                  <div key={log.id} className="py-3 flex justify-between items-center text-xs">
                    <div>
                      <p className="font-bold text-white">{log.action}</p>
                      <p className="text-zinc-500 text-[10px]">Actor: {log.user} | Tenant: {log.farm}</p>
                    </div>
                    <span className="text-zinc-600">{new Date(log.createdAt).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Owners/Managers: Cashflow Chart */}
          {(type === 'FARM_OWNER' || type === 'FARM_MANAGER') && data.financials && (
            <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp size={18} className="text-emerald-400" /> Financial Cash Flow
                </h3>
                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Income</span>
                  <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Expenses</span>
                </div>
              </div>

              {data.financials.chartData.length === 0 ? (
                <div className="h-64 flex items-center justify-center border border-dashed border-zinc-800 rounded-xl text-xs text-zinc-500">
                  No financial transactions logged yet. Summary will display when sales or purchases are added.
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.financials.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                      <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 10 }} />
                      <YAxis stroke="#6b7280" style={{ fontSize: 10 }} />
                      <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff', borderRadius: 8, fontSize: 12 }} />
                      <Area type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                      <Area type="monotone" dataKey="Expense" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}

          {/* Veterinarians: Active Medical Treatment list */}
          {type === 'VETERINARIAN' && data.activeTreatments && (
            <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ActivitySquare size={18} className="text-red-400" /> Active Health Treatments
              </h3>
              {data.activeTreatments.length === 0 ? (
                <div className="p-8 border border-dashed border-zinc-800 rounded-xl text-center text-xs text-zinc-500">
                  No active sickness cases. All animals are healthy!
                </div>
              ) : (
                <div className="divide-y divide-zinc-900 overflow-hidden rounded-xl border border-zinc-850">
                  {data.activeTreatments.map((t: any) => (
                    <div key={t.id} className="p-4 bg-zinc-950/40 hover:bg-zinc-900/40 transition-colors flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white bg-zinc-800 px-2 py-0.5 rounded">Tag: {t.earTag}</span>
                          <span className="text-xs text-zinc-400 capitalize">{t.species} {t.name && `(${t.name})`}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-emerald-400 mt-2">Diagnosis: {t.diagnosis}</h4>
                        <p className="text-xs text-zinc-400 mt-0.5"><span className="text-zinc-500">Rx:</span> {t.treatment}</p>
                      </div>
                      <span className="text-[10px] text-zinc-500">{new Date(t.diagnosedAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Workers: Task checklist */}
          {type === 'WORKER' && data.tasks && (
            <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Award size={18} className="text-emerald-400" /> Today's Operations Checklist
              </h3>
              {data.tasks.length === 0 ? (
                <div className="p-8 border border-dashed border-zinc-800 rounded-xl text-center text-xs text-zinc-500">
                  No pending alerts or tasks for today.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.tasks.map((task: any) => (
                    <label 
                      key={task.id} 
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 hover:bg-zinc-850/50 cursor-pointer select-none transition-all"
                    >
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 mt-0.5 border border-zinc-700 bg-zinc-950 rounded text-emerald-500 focus:ring-0 cursor-pointer"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-white">{task.title}</h4>
                        <p className="text-[11px] text-zinc-400 mt-0.5">{task.description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Census breakdown chart for Owners */}
          {type === 'FARM_OWNER' && data.speciesCensus && (
            <div className="grid sm:grid-cols-12 gap-6">
              <div className="sm:col-span-6 glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
                <h3 className="text-sm font-bold text-white">Livestock Demographics</h3>
                {data.speciesCensus.length === 0 ? (
                  <div className="h-44 flex items-center justify-center text-xs text-zinc-500">No animals registered.</div>
                ) : (
                  <div className="h-44 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={data.speciesCensus}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={70}
                          paddingAngle={3}
                          dataKey="count"
                          nameKey="species"
                        >
                          {data.speciesCensus.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff', borderRadius: 8, fontSize: 10 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
              
              <div className="sm:col-span-6 glass-panel rounded-2xl p-6 border border-zinc-850 flex flex-col justify-center space-y-3">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Species Legend</h3>
                <div className="space-y-2">
                  {data.speciesCensus.map((item: any, index: number) => (
                    <div key={item.species} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="capitalize text-zinc-300 font-semibold">{item.species}s</span>
                      </div>
                      <span className="text-white font-bold">{item.count} head</span>
                    </div>
                  ))}
                  {data.speciesCensus.length === 0 && <span className="text-xs text-zinc-500">No data.</span>}
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right side: Alerts list panel */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel rounded-2xl p-6 border border-zinc-850 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-500" /> Operational Alerts
            </h3>
            
            {alerts && alerts.length === 0 ? (
              <div className="p-8 border border-dashed border-zinc-800 rounded-xl text-center text-xs text-zinc-500">
                All systems green. No active warnings or alarms.
              </div>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {alerts && alerts.map((alert: any, index: number) => {
                  let alertColor = "bg-amber-500/10 border-amber-500/20 text-amber-400";
                  if (alert.type === 'HEALTH_ALERT') alertColor = "bg-red-500/10 border-red-500/20 text-red-400";
                  if (alert.type === 'PREGNANCY_DUE') alertColor = "bg-indigo-500/10 border-indigo-500/20 text-indigo-400";

                  return (
                    <div key={index} className={`p-4 rounded-xl border text-xs leading-relaxed ${alertColor}`}>
                      <h4 className="font-bold flex items-center gap-1.5 mb-1.5 uppercase tracking-wide">
                        <AlertTriangle size={12} /> {alert.title}
                      </h4>
                      <p className="opacity-95">{alert.message}</p>
                      <span className="block mt-2 opacity-60 text-[9px]">{new Date(alert.createdAt).toLocaleDateString()}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

// KPI Subcomponent
function KPICard({ title, value, icon: Icon, color }: { title: string; value: any; icon: any; color: string }) {
  return (
    <div className="glass-panel rounded-2xl p-5 border border-zinc-850 flex items-center justify-between">
      <div className="space-y-1">
        <span className="text-[10px] sm:text-xs font-bold text-zinc-500 uppercase tracking-wider">{title}</span>
        <h3 className="text-xl sm:text-2xl font-extrabold text-white">{value}</h3>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={20} />
      </div>
    </div>
  );
}
