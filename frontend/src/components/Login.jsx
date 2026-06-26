import React, { useState } from 'react';
import { Shield, Key, Mail, AlertCircle, Info } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [showRecovery, setShowRecovery] = useState(false);

  const DEMO_EMAIL = 'citizen@civicguard.ai';
  const DEMO_PASSWORD = 'password123';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (email.toLowerCase().trim() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      const userData = {
        name: 'Lakshitha',
        email: DEMO_EMAIL,
        ward: 'Koramangala Ward 151',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256&h=256',
        role: 'Verified Bengaluru Citizen',
        totalComplaints: 0
      };
      onLoginSuccess(userData);
    } else {
      setError('Invalid email or password. Use the credentials below.');
    }
  };

  const handleQuickDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
    setShowRecovery(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-card p-8 shadow-2xl relative overflow-hidden">
        {/* Background Accent Gradients */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl -z-10"></div>

        {/* LOGO */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white rounded-2xl shadow-lg mb-3 shadow-indigo-500/10">
            <Shield size={28} />
          </div>
          <h2 className="text-3xl font-bold font-display bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CivicGuard AI
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-mono tracking-wider">SMART CITY MULTI-AGENT SYSTEM</p>
        </div>

        {/* CREDENTIALS NOTICE */}
        <div className="mb-6 p-4 bg-slate-950/70 border border-slate-800 rounded-xl">
          <span className="text-[10px] uppercase font-mono tracking-wider text-indigo-400 block mb-2">Citizen Credentials</span>
          <div className="flex justify-between items-center text-xs">
            <div className="text-slate-400">
              <p>Email: <span className="text-slate-200 font-mono select-all">citizen@civicguard.ai</span></p>
              <p className="mt-1">Pass: <span className="text-slate-200 font-mono select-all">password123</span></p>
            </div>
            <button
              onClick={handleQuickDemo}
              type="button"
              className="text-xs font-semibold px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg border border-indigo-500/20 transition-all active:scale-95"
            >
              Autofill
            </button>
          </div>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400 block" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Mail size={16} />
              </span>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="citizen@civicguard.ai"
                className="w-full glass-input pl-10 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-slate-400 block" htmlFor="password">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowRecovery(!showRecovery)}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
              >
                Forgot Password?
              </button>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                <Key size={16} />
              </span>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full glass-input pl-10 py-2.5 text-sm"
              />
            </div>
          </div>

          {showRecovery && (
            <div className="flex items-start gap-2.5 p-3.5 bg-indigo-500/5 border border-indigo-500/15 rounded-xl text-xs text-indigo-300 leading-relaxed animate-pulse-slow">
              <Info size={16} className="flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block mb-0.5">Mock Password Recovery:</strong>
                For hackathon demo purposes, recover using:
                <br />
                Email: <code className="text-slate-100 bg-slate-950 px-1 rounded select-all font-mono">citizen@civicguard.ai</code>
                <br />
                Password: <code className="text-slate-100 bg-slate-950 px-1 rounded select-all font-mono">password123</code>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs">
              <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full btn-primary py-2.5 text-sm mt-2 flex items-center justify-center transition-all active:scale-95"
          >
            <span>Login to Portal</span>
          </button>
        </form>
      </div>
    </div>
  );
}
