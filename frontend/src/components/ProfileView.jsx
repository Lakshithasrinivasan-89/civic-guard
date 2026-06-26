import React, { useState } from 'react';
import { User, Mail, MapPin, Award, ShieldAlert, FileText } from 'lucide-react';

export default function ProfileView({ user, history, onLogout, onUpdateProfile, onBackToDashboard }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editWard, setEditWard] = useState(user.ward);

  // Compute stats from history
  const totalReports = history.length;
  const criticalCount = history.filter(item => item.severity?.toLowerCase() === 'critical').length;
  const highCount = history.filter(item => item.severity?.toLowerCase() === 'high').length;
  const mediumCount = history.filter(item => item.severity?.toLowerCase() === 'medium').length;
  const lowCount = history.filter(item => item.severity?.toLowerCase() === 'low').length;

  const resolvedReports = history.filter((_, idx) => idx > 0 && idx % 3 === 0).length;
  const pendingReports = Math.max(0, totalReports - resolvedReports);

  const getBadge = (count) => {
    if (count >= 10) return { name: 'Civic Guardian Elite', desc: 'Reported 10+ civic issues', icon: Award, color: 'text-amber-400 border-amber-500/30 bg-amber-500/10' };
    if (count >= 5) return { name: 'Active Sentinel', desc: 'Reported 5+ civic issues', icon: Award, color: 'text-purple-400 border-purple-500/30 bg-purple-500/10' };
    return { name: 'Community Watcher', desc: 'Reporting local issues', icon: User, color: 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10' };
  };

  const badge = getBadge(totalReports);
  const BadgeIcon = badge.icon;

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      name: editName,
      email: editEmail,
      ward: editWard
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Back to Dashboard Navigation Option */}
      <div className="flex justify-start">
        <button
          onClick={onBackToDashboard}
          type="button"
          className="text-xs font-bold px-4 py-2.5 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-350 hover:text-white rounded-xl transition-all duration-200 active:scale-95 shadow-md"
        >
          Back to Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-float">
        
        {/* LEFT COLUMN: Profile info & Logout */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card p-6 flex flex-col items-center text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl -z-10"></div>
            
            <img
              src={user.avatar}
              alt={user.name}
              className="w-24 h-24 rounded-full object-cover border-2 border-indigo-500/40 shadow-xl mb-4"
            />

            {!isEditing ? (
              <>
                <h3 className="text-xl font-bold font-display text-slate-100">{user.name}</h3>
                <span className="text-xs font-semibold px-2.5 py-0.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-full mt-1.5">
                  {user.role}
                </span>

                <div className="w-full space-y-3.5 border-t border-slate-800/80 pt-5 mt-5 text-left text-sm text-slate-300">
                  <div className="flex items-center gap-3">
                    <Mail size={16} className="text-slate-500" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin size={16} className="text-slate-500" />
                    <span>{user.ward}</span>
                  </div>
                </div>

                <div className="w-full mt-6 space-y-2">
                  <button
                    onClick={() => setIsEditing(true)}
                    className="w-full flex items-center justify-center py-2.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 rounded-xl transition-all duration-200 text-xs active:scale-95"
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={onLogout}
                    className="w-full flex items-center justify-center py-2.5 border border-slate-850 hover:border-rose-500/30 hover:bg-rose-600/10 text-slate-400 hover:text-rose-400 rounded-xl transition-all duration-200 text-xs active:scale-95"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSave} className="w-full text-left space-y-4">
                <h4 className="font-bold text-sm text-slate-200 border-b border-slate-800 pb-2">Edit Citizen Profile</h4>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Citizen Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Email Address</label>
                  <input
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Registered Ward</label>
                  <input
                    type="text"
                    required
                    value={editWard}
                    onChange={(e) => setEditWard(e.target.value)}
                    className="w-full bg-slate-950/60 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="submit"
                    className="w-1/2 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold active:scale-95 transition-all"
                  >
                    Save Changes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditName(user.name);
                      setEditEmail(user.email);
                      setEditWard(user.ward);
                      setIsEditing(false);
                    }}
                    className="w-1/2 py-2 bg-slate-800 hover:bg-slate-755 text-slate-300 border border-slate-700 rounded-lg text-xs font-semibold active:scale-95 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Civic Badge Card */}
          <div className={`glass-card p-6 border ${badge.color}`}>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-slate-950/60 rounded-xl border border-white/5">
                <BadgeIcon size={20} />
              </div>
              <div>
                <h4 className="font-bold text-sm tracking-wide">Civic Status</h4>
                <p className="font-display font-bold text-base mt-0.5">{badge.name}</p>
                <p className="text-[11px] text-white/50 mt-1 leading-relaxed">{badge.desc}</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Statistics Dashboard */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Core Stats Overview */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-card p-4 text-center">
              <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider">Total Filed</span>
              <p className="text-3xl font-extrabold font-display text-slate-100 mt-1">{totalReports}</p>
            </div>
            <div className="glass-card p-4 text-center border-l-2 border-l-emerald-500/40">
              <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider">Resolved</span>
              <p className="text-3xl font-extrabold font-display text-emerald-400 mt-1">{resolvedReports}</p>
            </div>
            <div className="glass-card p-4 text-center border-l-2 border-l-amber-500/40">
              <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider">Pending</span>
              <p className="text-3xl font-extrabold font-display text-amber-400 mt-1">{pendingReports}</p>
            </div>
          </div>

          {/* Severity Breakdown */}
          <div className="glass-card p-6">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 font-mono mb-4 flex items-center gap-1.5">
              <ShieldAlert size={15} className="text-indigo-400" />
              Urgency Classification Breakdown
            </h4>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center text-xs text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span>Critical Urgency</span>
                  <span className="font-mono font-semibold">{criticalCount} reports</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="h-full bg-rose-500 rounded-full transition-all duration-500" 
                    style={{ width: `${totalReports ? (criticalCount / totalReports) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-500"></span>High Urgency</span>
                  <span className="font-mono font-semibold">{highCount} reports</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="h-full bg-amber-500 rounded-full transition-all duration-500" 
                    style={{ width: `${totalReports ? (highCount / totalReports) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-yellow-500"></span>Medium Urgency</span>
                  <span className="font-mono font-semibold">{mediumCount} reports</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="h-full bg-yellow-500 rounded-full transition-all duration-500" 
                    style={{ width: `${totalReports ? (mediumCount / totalReports) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-slate-300 mb-1.5">
                  <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500"></span>Low Urgency</span>
                  <span className="font-mono font-semibold">{lowCount} reports</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                    style={{ width: `${totalReports ? (lowCount / totalReports) * 100 : 0}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Log */}
          <div className="glass-card p-6">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-slate-400 font-mono mb-4 flex items-center gap-1.5">
              <FileText size={15} className="text-indigo-400" />
              Recent Account Actions
            </h4>
            <div className="divide-y divide-slate-800/80 text-xs text-slate-355">
              <div className="py-2.5 flex justify-between items-center">
                <span>Logged in to portal from local IP</span>
                <span className="text-slate-500">Just Now</span>
              </div>
              {totalReports > 0 && (
                <div className="py-2.5 flex justify-between items-center">
                  <span>Filed report for {history[0].category}</span>
                  <span className="text-slate-500">Recently</span>
                </div>
              )}
              <div className="py-2.5 flex justify-between items-center">
                <span>Portal registration verified</span>
                <span className="text-slate-500">Today</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
