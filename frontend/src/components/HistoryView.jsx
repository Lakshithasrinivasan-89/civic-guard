import React, { useState } from 'react';
import { Eye, ShieldAlert, GitPullRequest, Calendar, MapPin, Landmark, Trash2, ChevronDown, ChevronUp, FileText, CheckCircle2, Circle } from 'lucide-react';

export default function HistoryView({ history, onDeleteComplaint, onUpdateComplaint, onUpdateComplaintChat, onNavigateToReport }) {
  const [expandedId, setExpandedId] = useState(null);
  const [filterSeverity, setFilterSeverity] = useState('All');
  const [filterDept, setFilterDept] = useState('All');

  // Edit complaint states
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  // Interactive follow-up chat states
  const [citizenMessage, setCitizenMessage] = useState('');
  const [isTypingId, setIsTypingId] = useState(null); // Tracks which card shows typing animation

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
    setEditingId(null); // Reset edit state on expand toggle
    setCitizenMessage('');
  };

  // Severity badge style helper
  const getSeverityBadge = (level) => {
    switch (level?.toLowerCase()) {
      case 'critical': return 'bg-rose-500/10 border-rose-500/30 text-rose-400';
      case 'high': return 'bg-amber-500/10 border-amber-500/30 text-amber-400';
      case 'medium': return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-455';
      case 'low': return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-450';
      default: return 'bg-slate-500/10 border-slate-500/30 text-slate-400';
    }
  };

  const departments = ['All', ...new Set(history.map(item => item.department).filter(Boolean))];
  const severities = ['All', 'Low', 'Medium', 'High', 'Critical'];

  const filteredHistory = history.filter(item => {
    const matchSeverity = filterSeverity === 'All' || item.severity?.toLowerCase() === filterSeverity.toLowerCase();
    const matchDept = filterDept === 'All' || item.department?.toLowerCase() === filterDept.toLowerCase();
    return matchSeverity && matchDept;
  });

  const resolveComplaintStatus = (item, index) => {
    if (index === 0) return 'Submitted';
    if (index === 1) return 'Under Review';
    if (index === 2) return 'Action Dispatched';
    return 'Resolved';
  };

  const getOfficerInitialMessage = (item) => {
    const officerName = item.bbmpOffice?.officer || 'Ward Officer';
    const dept = item.department || 'Municipal Operations';
    const category = item.category || 'civic issue';
    
    switch (dept.toLowerCase()) {
      case 'road maintenance':
        return `Dear Lakshitha, \n\nThank you for reporting the road hazard. We have registered your request regarding the ${category} at this location. A repair team has been allocated to patch and level the asphalt surface. The repair crew is scheduled to commence on-site works within 48 hours.\n\nWarm regards,\n${officerName}\nRoad Infrastructure Division, BBMP`;
      case 'sanitation':
        return `Dear Lakshitha, \n\nThank you for bringing this sanitation issue to our attention. We have logged your garbage dump report. A clearance crew and waste collection loader are scheduled to clear this location tomorrow morning.\n\nWarm regards,\n${officerName}\nSolid Waste Management, BBMP`;
      case 'water supply':
        return `Dear Lakshitha, \n\nWe acknowledge your water/sewerage complaint. Our site technicians have been dispatched to inspect the pipeline layout and shut off the water leakage. Repair works will conclude by tonight.\n\nWarm regards,\n${officerName}\nWater Supply & Sewerage Board`;
      case 'electricity department':
        return `Dear Lakshitha, \n\nThank you for reporting the electrical concern. We have registered your lighting issue. A grid technician has been allocated to inspect wiring lines and replace standard bulbs in the reported streetlight sector.\n\nWarm regards,\n${officerName}\nElectrical Engineering Division, BBMP`;
      case 'parks department':
        return `Dear Lakshitha, \n\nThank you for your report. A pruning and gardening crew has been scheduled to trim path blockages, clear fallen tree branches, and maintain safety in the reported park area.\n\nWarm regards,\n${officerName}\nHorticulture & Parks Wing, BBMP`;
      default:
        return `Dear Lakshitha, \n\nWe have received your civic complaint. The details have been dispatched to our local field inspector for immediate site validation and resolution routing.\n\nWarm regards,\n${officerName}\nGeneral Operations Wing, BBMP`;
    }
  };

  // Helper to compile chats
  const getComplaintChat = (item, status) => {
    if (item.chat && item.chat.length > 0) return item.chat;

    // Default first message from officer
    const initialText = getOfficerInitialMessage(item);
    return [
      {
        id: 'initial',
        sender: 'officer',
        text: initialText,
        timestamp: item.timestamp || Date.now()
      }
    ];
  };

  // Officer simulated replies
  const getOfficerFollowUpResponse = (item, userMsgText) => {
    const officerName = item.bbmpOffice?.officer?.split(' (')[0] || 'Officer';
    const text = userMsgText.toLowerCase();

    if (text.includes('when') || text.includes('how long') || text.includes('time') || text.includes('schedule')) {
      return `Hello Lakshitha, we understand this is urgent. The dispatched crew is working through the backlog in this sector. We have placed this issue on the priority schedule for early next week. We will update the status indicator as soon as they deploy.`;
    }
    
    if (text.includes('why') || text.includes('not resolved') || text.includes('pending') || text.includes('still')) {
      return `Hi Lakshitha, we apologize for the delay. The department is experiencing resource queues due to heavy monsoon rains water-logging several wards. We are monitoring this ticket closely and will ensure repairs are executed.`;
    }

    return `Thank you for the update, Lakshitha. We have logged your follow-up feedback directly in our municipal dispatch system. The assigned engineer ${officerName} has been notified.`;
  };

  // Handle sending message
  const handleSendMessage = (item, status) => {
    if (!citizenMessage.trim()) return;

    const chatHistory = getComplaintChat(item, status);
    const userMsg = {
      id: Date.now().toString(),
      sender: 'citizen',
      text: citizenMessage,
      timestamp: Date.now()
    };

    const updatedChat = [...chatHistory, userMsg];
    onUpdateComplaintChat(item.id, updatedChat);
    setCitizenMessage('');
    setIsTypingId(item.id);

    // Simulated reply typing delay
    setTimeout(() => {
      const officerText = getOfficerFollowUpResponse(item, userMsg.text);
      const finalChat = [...updatedChat, {
        id: (Date.now() + 1).toString(),
        sender: 'officer',
        text: officerText,
        timestamp: Date.now()
      }];
      onUpdateComplaintChat(item.id, finalChat);
      setIsTypingId(null);
    }, 1800);
  };

  const renderStatusTracker = (status) => {
    const steps = ['Submitted', 'Under Review', 'Action Dispatched', 'Resolved'];
    const currentStepIdx = steps.indexOf(status);

    return (
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-900/60">
        <h5 className="text-xs uppercase font-mono text-indigo-400 tracking-wider mb-4 font-semibold">Complaint Processing Status</h5>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0 relative">
          <div className="hidden md:block absolute left-4 right-4 top-4 h-0.5 bg-slate-800 -z-10">
            <div 
              className="h-full bg-indigo-500 transition-all duration-500" 
              style={{ width: `${(currentStepIdx / (steps.length - 1)) * 100}%` }}
            ></div>
          </div>

          {steps.map((step, idx) => {
            const isCompleted = idx <= currentStepIdx;
            const isActive = idx === currentStepIdx;

            return (
              <div key={step} className="flex md:flex-col items-center gap-3 md:gap-2 text-left md:text-center md:w-1/4 relative z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${
                  isCompleted 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'bg-slate-950 border-slate-800 text-slate-550'
                }`}>
                  {isCompleted ? <CheckCircle2 size={16} /> : <Circle size={12} />}
                </div>
                
                <div>
                  <p className={`text-xs font-bold ${isCompleted ? 'text-indigo-300' : 'text-slate-550'}`}>
                    {step}
                  </p>
                  {isActive && (
                    <span className="inline-block text-[9px] uppercase bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-1.5 rounded-full mt-0.5 font-semibold">
                      Active
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Back to Dashboard Navigation Option */}
      <div className="flex justify-start">
        <button
          onClick={onNavigateToReport}
          type="button"
          className="text-xs font-bold px-4 py-2.5 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-350 hover:text-white rounded-xl transition-all duration-200 active:scale-95 shadow-md"
        >
          Back to Dashboard
        </button>
      </div>

      {/* HEADER & FILTERS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/30 border border-slate-800 rounded-2xl p-4 glass-card animate-float">
        <div>
          <h3 className="font-bold text-slate-100 font-display text-lg">Filed Complaints Directory</h3>
          <p className="text-slate-500 text-xs mt-0.5">List of reports stored locally in browser storage.</p>
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div>
              <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Severity</label>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {severities.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-mono text-slate-500 uppercase mb-1">Department</label>
              <select
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 max-w-[150px] truncate"
              >
                {departments.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* COMPLAINTS LIST */}
      {filteredHistory.length === 0 ? (
        <div className="glass-card p-12 text-center flex flex-col items-center justify-center animate-float">
          <div className="p-4 bg-slate-950 border border-slate-855 rounded-full text-slate-655 mb-4">
            <Calendar size={28} />
          </div>
          <h4 className="text-lg font-bold text-slate-300">No Complaints Registered</h4>
          <p className="text-sm text-slate-500 max-w-sm mt-1 mb-6">
            {history.length === 0 
              ? "You haven't submitted any complaints yet. Navigate to the reporter page to get started."
              : "No reports match your selected filters. Try broadening your criteria."}
          </p>
          {history.length === 0 && (
            <button
              onClick={onNavigateToReport}
              className="btn-primary text-xs py-2.5 px-5 font-semibold"
            >
              Report New Issue
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4 animate-float">
          {filteredHistory.map((item, idx) => {
            const isExpanded = expandedId === item.id;
            const isEditing = editingId === item.id;
            const badgeStyle = getSeverityBadge(item.severity);
            const status = resolveComplaintStatus(item, idx);
            const chatLog = getComplaintChat(item, status);
            const officerName = item.bbmpOffice?.officer || 'Ward Officer';
            const officerAvatar = item.bbmpOffice?.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=150&h=150';

            return (
              <div 
                key={item.id} 
                className={`glass-card overflow-hidden transition-all duration-300 border ${
                  isExpanded ? 'border-indigo-500/40 bg-slate-900/50 shadow-indigo-500/5 shadow-xl' : 'border-slate-800/60'
                }`}
              >
                {/* Collapsed Header */}
                <div 
                  onClick={() => toggleExpand(item.id)}
                  className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-slate-900/10 transition-colors"
                >
                  <div className="space-y-1.5 flex-grow">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-bold text-slate-200 font-display">{item.category}</h4>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 border rounded-full ${badgeStyle}`}>
                        {item.severity}
                      </span>
                      <span className="text-[9px] uppercase font-semibold px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-indigo-400">
                        {status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-400 font-mono">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={12} className="text-slate-500" />
                        <span className="max-w-[200px] truncate">{item.location}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Landmark size={12} className="text-slate-500" />
                        <span>{item.department}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 border-slate-800 pt-3 sm:pt-0">
                    <span className="text-[10px] font-mono text-slate-500">
                      {item.timestamp ? new Date(item.timestamp).toLocaleDateString() : 'N/A'}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this complaint from your local history?')) {
                            onDeleteComplaint(item.id);
                          }
                        }}
                        className="p-2 hover:bg-rose-500/10 text-slate-500 hover:text-rose-400 rounded-lg transition-colors"
                        title="Delete Complaint"
                      >
                        <Trash2 size={14} />
                      </button>
                      <button type="button" className="p-2 bg-slate-950 border border-slate-800 text-slate-400 rounded-lg hover:text-white transition-colors">
                        {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-slate-800/80 bg-slate-950/20 p-5 space-y-5">
                    
                    {/* Status Stepper */}
                    {renderStatusTracker(status)}

                    {/* routed BBMP Office details */}
                    {item.bbmpOffice && (
                      <div className="bg-indigo-600/5 border border-indigo-500/15 rounded-xl p-4">
                        <h5 className="text-xs uppercase font-mono text-indigo-400 tracking-wider mb-2.5 font-semibold">Routed BBMP Ward Office</h5>
                        <div className="flex flex-col md:flex-row items-center gap-4 text-xs text-slate-350">
                          <img 
                            src={officerAvatar} 
                            alt={officerName} 
                            className="w-12 h-12 rounded-full object-cover border border-slate-800 shadow"
                          />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 flex-grow">
                            <div>
                              <strong className="text-slate-400 block mb-0.5">Office Branch</strong>
                              <span>{item.bbmpOffice.name}</span>
                              <span className="text-[10px] text-slate-500 block mt-0.5">{item.bbmpOffice.address}</span>
                            </div>
                            <div>
                              <strong className="text-slate-400 block mb-0.5">Assigned Staff Contact</strong>
                              <span>Officer: {officerName}</span>
                              <span className="text-[10px] text-indigo-300 block mt-0.5">Phone: {item.bbmpOffice.phone} | Email: {item.bbmpOffice.email}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* INTERACTIVE CITIZEN-OFFICER CHAT FEED */}
                    <div className="bg-slate-950/50 border border-slate-900 rounded-2xl p-4 space-y-4">
                      <h5 className="text-xs uppercase font-mono text-indigo-400 tracking-wider font-semibold border-b border-slate-900 pb-2">
                        Correspondence thread: Follow-Up Portal
                      </h5>
                      
                      {/* Chat Bubbles Container */}
                      <div className="space-y-3.5 max-h-80 overflow-y-auto pr-1">
                        {chatLog.map((msg) => {
                          const isOfficer = msg.sender === 'officer';
                          return (
                            <div 
                              key={msg.id} 
                              className={`flex gap-3 max-w-[85%] ${isOfficer ? 'mr-auto text-left' : 'ml-auto flex-row-reverse text-right'}`}
                            >
                              {isOfficer && (
                                <img 
                                  src={officerAvatar} 
                                  alt={officerName} 
                                  className="w-8 h-8 rounded-full object-cover border border-slate-800 flex-shrink-0 mt-0.5"
                                />
                              )}
                              <div className="space-y-1">
                                <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                                  isOfficer 
                                    ? 'bg-slate-900 border border-slate-850 text-slate-200' 
                                    : 'bg-indigo-600/80 text-white rounded-tr-none'
                                }`}>
                                  {/* Render text with line breaks */}
                                  <p className="whitespace-pre-line">{msg.text}</p>
                                </div>
                                <span className="text-[9px] font-mono text-slate-655 block">
                                  {isOfficer ? officerName.split(' (')[0] : 'Lakshitha'} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                              </div>
                            </div>
                          );
                        })}

                        {/* Officer Typing Indicator */}
                        {isTypingId === item.id && (
                          <div className="flex gap-3 max-w-[80%] mr-auto text-left items-center animate-pulse">
                            <img 
                              src={officerAvatar} 
                              alt={officerName} 
                              className="w-8 h-8 rounded-full object-cover border border-slate-800 flex-shrink-0"
                            />
                            <div className="bg-slate-900 border border-slate-850 px-4 py-2.5 rounded-2xl text-xs text-slate-500 font-mono italic">
                              {officerName.split(' (')[0]} is typing...
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Citizen Message Entry Form (No Icons on buttons) */}
                      <div className="border-t border-slate-900 pt-3">
                        <div className="flex gap-3">
                          <input
                            type="text"
                            value={citizenMessage}
                            onChange={(e) => setCitizenMessage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSendMessage(item, status);
                              }
                            }}
                            placeholder={`Ask ${officerName.split(' (')[0]} about the delay...`}
                            className="flex-grow bg-slate-950/70 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500/50"
                          />
                          <button
                            type="button"
                            onClick={() => handleSendMessage(item, status)}
                            disabled={!citizenMessage.trim() || isTypingId === item.id}
                            className="btn-primary text-xs font-semibold py-2 px-5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed shadow-none"
                          >
                            Send Message
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Visual descriptions and reasoning */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-350">
                      <div className="space-y-1">
                        <span className="text-xs uppercase font-mono tracking-wider text-slate-500 block">Issue Details</span>
                        <p className="leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-900/60 text-xs">{item.description}</p>
                      </div>
                      <div className="space-y-1">
                        <span className="text-xs uppercase font-mono tracking-wider text-slate-500 block">Severity & Routing Log</span>
                        <p className="leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-900/60 text-xs">
                          <strong>Severity Reasoning:</strong> {item.severityReason}<br/>
                          <strong className="block mt-2">Department Assignment:</strong> Routed to <strong>{item.department}</strong>. {item.routingReason}
                        </p>
                      </div>
                    </div>

                    {/* Complaint Text Box */}
                    <div className="space-y-3">
                      <span className="text-xs uppercase font-mono tracking-wider text-slate-500 flex items-center gap-1.5">
                        <FileText size={12} />
                        Generated Formal Complaint Letter
                      </span>
                      
                      {!isEditing ? (
                        <>
                          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-4 font-mono text-xs text-slate-300 leading-relaxed max-h-60 overflow-y-auto whitespace-pre-wrap">
                            {item.complaintText}
                          </div>
                          <div>
                            <button
                              onClick={() => {
                                setEditingId(item.id);
                                setEditText(item.complaintText);
                              }}
                              className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold rounded-lg hover:bg-slate-850 transition-all active:scale-95"
                            >
                              Edit Complaint Letter
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-2">
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            rows={8}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-xs text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 backdrop-blur-sm resize-none"
                            placeholder="Type letter modifications here..."
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                onUpdateComplaint(item.id, editText);
                                setEditingId(null);
                              }}
                              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg active:scale-95 transition-all"
                            >
                              Save Changes
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-700 rounded-lg text-xs font-semibold active:scale-95 transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
