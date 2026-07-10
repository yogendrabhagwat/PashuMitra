import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { ShieldCheck, UserCheck, Lock, Mail, Users, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoggingIn, loginError } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    login({ email, password });
  };

  // Demo accounts helper
  const handleQuickLogin = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    login({ email: demoEmail, password: demoPassword });
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#070b13] px-4 py-12 overflow-hidden">
      {/* Decorative Blur Blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[120px]" />

      <div className="max-w-5xl w-full grid md:grid-cols-12 gap-8 items-center z-10">
        
        {/* Branding & Marketing Column */}
        <div className="md:col-span-6 space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <ShieldCheck size={14} /> Smart Livestock SaaS Platform
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Manage your livestock with <span className="text-emerald-400 bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">PashuMitra</span>
          </h1>
          
          <p className="text-zinc-400 text-base md:text-lg max-w-md">
            The next generation enterprise SaaS platform for cow, buffalo, sheep, goat, and pig farms. Track lineage, health, deworming, vaccines, and cash flow in real-time.
          </p>

          {/* Key Value Badges */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/80">
              <h3 className="text-lg font-semibold text-white">Multi-Tenant</h3>
              <p className="text-xs text-zinc-500">Fully isolated farm databases</p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/80">
              <h3 className="text-lg font-semibold text-white">RBAC Control</h3>
              <p className="text-xs text-zinc-500">Owner, Manager, Vet & Worker access</p>
            </div>
          </div>
        </div>

        {/* Login Form & Demo Accounts Column */}
        <div className="md:col-span-6 space-y-6">
          {/* Glassmorphism Card */}
          <div className="glass-panel rounded-2xl shadow-2xl p-8 border border-zinc-800">
            <h2 className="text-2xl font-bold text-white text-center mb-1">Welcome Back</h2>
            <p className="text-zinc-400 text-sm text-center mb-6">Enter your farm account details</p>

            {loginError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs mb-4 text-center">
                {(loginError as any)?.response?.data?.message || 'Login failed. Please check credentials.'}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@farm.com"
                    className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg pl-10 pr-4 py-2.5 text-white text-sm outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 mb-1">Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-zinc-500">
                    <Lock size={16} />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-zinc-900/80 border border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 rounded-lg pl-10 pr-4 py-2.5 text-white text-sm outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-black font-semibold text-sm rounded-lg py-2.5 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
              >
                {isLoggingIn ? 'Logging in...' : 'Sign In'} <ArrowRight size={16} />
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-zinc-500 text-xs">
                Don't have an account?{' '}
                <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-semibold underline">
                  Register Farm Owner
                </Link>
              </p>
            </div>
          </div>

          {/* Quick Login Section */}
          <div className="p-6 rounded-xl bg-zinc-900/40 border border-zinc-800/60">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Users size={14} className="text-emerald-400" /> Demo Accounts (Quick Login)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleQuickLogin('admin@pashumitra.com', 'Admin@123')}
                disabled={isLoggingIn}
                className="flex items-center justify-start gap-2.5 p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 hover:bg-zinc-800/80 text-left text-xs cursor-pointer transition-all"
              >
                <div className="w-8 h-8 rounded-md bg-purple-500/10 flex items-center justify-center text-purple-400 font-bold">SA</div>
                <div>
                  <h4 className="font-semibold text-white">Super Admin</h4>
                  <p className="text-[10px] text-zinc-500">Platform Admin</p>
                </div>
              </button>

              <button
                onClick={() => handleQuickLogin('owner@pashumitra.com', 'Owner@123')}
                disabled={isLoggingIn}
                className="flex items-center justify-start gap-2.5 p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 hover:bg-zinc-800/80 text-left text-xs cursor-pointer transition-all"
              >
                <div className="w-8 h-8 rounded-md bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold">FO</div>
                <div>
                  <h4 className="font-semibold text-white">Farm Owner</h4>
                  <p className="text-[10px] text-zinc-500">Full Farm Access</p>
                </div>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
