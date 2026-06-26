import React, { useState, useEffect } from 'react';
import { Eye, ShieldAlert, GitPullRequest, MapPin, Landmark, Phone } from 'lucide-react';
import { getNearestBbmpOffice } from '../utils/bbmpService';

export default function ResultCard({ results, location, onReportFiled }) {
  const [copied, setCopied] = useState(false);
  const [isFiled, setIsFiled] = useState(false);
  const [editableComplaintText, setEditableComplaintText] = useState('');
  
  if (!results) return null;

  const { detection, severity, routing, complaint } = results;
  const nearestOffice = getNearestBbmpOffice(location);

  // Sync state with incoming results
  useEffect(() => {
    if (complaint && complaint.complaintText) {
      setEditableComplaintText(complaint.complaintText);
      setIsFiled(false); // Reset filed state on new analysis
    }
  }, [complaint]);

  // Copy handler
  const handleCopy = () => {
    navigator.clipboard.writeText(editableComplaintText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Submit report handler
  const handleFileReport = () => {
    if (isFiled) return;
    
    const complaintRecord = {
      id: Date.now().toString(),
      category: detection.category,
      description: detection.description,
      severity: severity.severity,
      severityReason: severity.reasoning,
      department: routing.department,
      routingReason: routing.reasoning,
      complaintText: editableComplaintText, // Use the user-edited text
      bbmpOffice: nearestOffice,
      location: location,
      timestamp: Date.now()
    };
    
    onReportFiled(complaintRecord);
    setIsFiled(true);
  };

  // Severity style helper
  const getSeverityStyles = (level) => {
    switch (level?.toLowerCase()) {
      case 'critical':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
          dot: 'bg-rose-500',
          text: 'text-rose-405'
        };
      case 'high':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
          dot: 'bg-amber-500',
          text: 'text-amber-405'
        };
      case 'medium':
        return {
          bg: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-450',
          dot: 'bg-yellow-500',
          text: 'text-yellow-455'
        };
      case 'low':
        return {
          bg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-450',
          dot: 'bg-emerald-500',
          text: 'text-emerald-455'
        };
      default:
        return {
          bg: 'bg-slate-500/10 border-slate-500/30 text-slate-400',
          dot: 'bg-slate-500',
          text: 'text-slate-405'
        };
    }
  };

  const severityStyle = getSeverityStyles(severity.severity);

  return (
    <div className="space-y-6">
      
      {/* 3-COLUMN CARD GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 w-full mt-6">
        
        {/* LEFT COLUMN: Agent 1 & 2 - Detection & Severity */}
        <div className="space-y-6 flex flex-col justify-between">
          {/* Detection Card */}
          <div className="glass-card p-6 flex-grow flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-400">Agent 1 Output</span>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-[10px] font-medium">
                  <Eye size={10} />
                  Issue Detected
                </div>
              </div>
              
              <h4 className="text-2xl font-bold font-display text-slate-100 mb-2">
                {detection.category}
              </h4>
              
              <p className="text-sm text-slate-350 leading-relaxed mb-4">
                {detection.description}
              </p>
            </div>

            <div className="border-t border-slate-800/80 pt-4 mt-4">
              <div className="flex justify-between items-center text-xs text-slate-400 mb-1">
                <span>Detection Confidence</span>
                <span className="font-mono font-semibold text-slate-200">{detection.confidence}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                  style={{ width: `${detection.confidence}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Severity Assessment Card */}
          <div className={`glass-card p-6 border-l-4 ${severityStyle.bg} shadow-lg`}>
            <div className="flex justify-between items-start mb-3">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Agent 2 Output</span>
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-slate-950/40 border border-slate-855 rounded-full text-[10px] font-medium text-slate-350">
                <ShieldAlert size={10} />
                Severity Assessment
              </div>
            </div>

            <div className="flex items-center gap-2 mb-3">
              <span className={`w-2.5 h-2.5 rounded-full ${severityStyle.dot} animate-ping`}></span>
              <span className={`w-2.5 h-2.5 rounded-full ${severityStyle.dot} absolute`}></span>
              <span className="text-lg font-bold font-display text-slate-100">
                Urgency: <span className={severityStyle.text}>{severity.severity}</span>
              </span>
            </div>

            <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
              {severity.reasoning}
            </p>
          </div>
        </div>

        {/* CENTER COLUMN: Agent 3 & BBMP Office Routing */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 h-full flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">Agent 3 Output</span>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-300 text-[10px] font-medium">
                  <GitPullRequest size={10} />
                  Routing Details
                </div>
              </div>

              {/* Department Block */}
              <div className="flex items-center gap-3 p-3.5 bg-slate-950/50 border border-slate-850 rounded-xl mb-4">
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg">
                  <Landmark size={20} />
                </div>
                <div>
                  <span className="text-slate-500 text-[10px] uppercase tracking-wider font-mono">Assigned Department</span>
                  <h5 className="text-base font-bold font-display text-emerald-300">
                    {routing.department}
                  </h5>
                </div>
              </div>

              <p className="text-xs text-slate-355 leading-relaxed mb-5">
                {routing.reasoning}
              </p>

              {/* BBMP Ward Office Branch */}
              <div className="border-t border-slate-800/80 pt-4 space-y-3">
                <h5 className="text-xs uppercase font-mono tracking-wider text-indigo-400 font-semibold">Routed Local Branch</h5>
                <div className="space-y-2 text-xs text-slate-300 bg-slate-950/40 p-3 rounded-lg border border-slate-900/60">
                  <p className="font-bold text-slate-200">{nearestOffice.name}</p>
                  <p className="text-slate-400 text-[11px] leading-relaxed mt-1">{nearestOffice.address}</p>
                  <div className="flex items-center gap-1 text-[11px] text-indigo-300 mt-2 font-mono">
                    <Phone size={10} />
                    <span>Call: {nearestOffice.phone}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-1 italic">Officer: {nearestOffice.officer}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800/80 pt-4 mt-6">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <MapPin size={12} className="text-slate-500" />
                <span className="truncate">Incident Area: <strong className="text-slate-300">{location}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Agent 4 - Official Complaint (EDITABLE TEXTAREA) */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 h-full flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400">Agent 4 Output</span>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 bg-purple-500/10 border border-purple-500/20 rounded-full text-purple-300 text-[10px] font-medium">
                  Routing details
                </div>
              </div>

              <h5 className="text-sm font-bold font-display text-slate-100 mb-3 border-b border-slate-800 pb-2 truncate">
                {complaint.title}
              </h5>

              <textarea
                value={editableComplaintText}
                onChange={(e) => setEditableComplaintText(e.target.value)}
                className="w-full bg-slate-950/75 border border-slate-800 rounded-xl p-3.5 font-mono text-[11px] text-slate-300 h-64 overflow-y-auto leading-relaxed focus:outline-none focus:border-indigo-500/40 resize-none backdrop-blur-sm"
                title="Edit the complaint letter text before copying or filing"
                placeholder="Complaint text will generate here..."
              />
            </div>

            <button
              onClick={handleCopy}
              className="w-full mt-4 flex items-center justify-center bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-medium py-2.5 rounded-xl hover:bg-slate-850 transition-all active:scale-95"
            >
              {copied ? (
                <span className="text-emerald-400 font-semibold">Copied!</span>
              ) : (
                <span>Copy Complaint Letter</span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* CORE ACTION: REPORT TO BBMP & RECORD TO HISTORY */}
      <div className="w-full glass-card p-5 border-indigo-500/20 flex flex-col sm:flex-row justify-between items-center gap-4 bg-indigo-500/5 mt-6 shadow-indigo-500/5 shadow-inner">
        <div>
          <h4 className="font-bold text-slate-200 font-display">Confirm Report Submission</h4>
          <p className="text-slate-400 text-xs">File this issue directly with the routed {nearestOffice.name} and log it in your profile history.</p>
        </div>
        
        <button
          onClick={handleFileReport}
          disabled={isFiled}
          className={`w-full sm:w-auto font-semibold text-xs py-3 px-6 rounded-xl transition-all flex items-center justify-center ${
            isFiled
              ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 cursor-not-allowed shadow-none'
              : 'btn-primary active:scale-95'
          }`}
        >
          {isFiled ? (
            <span>Report Filed & Saved in History</span>
          ) : (
            <span>File Report to Ward Office</span>
          )}
        </button>
      </div>

    </div>
  );
}
