import React, { useState, useEffect } from 'react';
import { Shield, MapPin, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import WorkflowTimeline from './components/WorkflowTimeline';
import ResultCard from './components/ResultCard';
import Login from './components/Login';
import HistoryView from './components/HistoryView';
import ProfileView from './components/ProfileView';
import { analyzeCivicIssue, checkBackendStatus } from './services/api';

const PREFILL_DESCRIPTIONS = {
  'Pothole': 'A deep pothole has formed on the road surface, creating an immediate driving hazard and disrupting traffic flow.',
  'Garbage Dump': 'A large open pile of overflowing household waste and plastic bags discarded on the pavement, generating foul odors and sanitary risks.',
  'Broken Streetlight': 'A streetlight fixture with a broken light grid, leaving the pedestrian lane and road section in complete darkness during the night.',
  'Water Leakage': 'Pressurized clean water leaking from a broken municipal underground pipeline, flooding the street and creating local erosion.',
  'Fallen Tree': 'A medium-sized tree trunk that has fallen across the public pedestrian walkway, blocking foot traffic completely.',
  'Other': ''
};

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState('new-report'); // new-report, history, profile
  
  // Reporter states
  const [imageFile, setImageFile] = useState(null);
  const [location, setLocation] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [manualDescription, setManualDescription] = useState('');
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [workflowStep, setWorkflowStep] = useState('idle'); // idle, detection, severity, routing, complaint, completed
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  
  // History storage
  const [complaintHistory, setComplaintHistory] = useState([]);
  
  // Backend Status
  const [backendStatus, setBackendStatus] = useState({
    status: 'checking',
    mode: 'Checking connection...'
  });

  // Load history from localStorage on startup, but DO NOT auto-restore session (always start on Login page)
  useEffect(() => {
    const savedHistory = localStorage.getItem('civicguard_history');
    if (savedHistory) {
      setComplaintHistory(JSON.parse(savedHistory));
    }

    fetchBackendHealth();
  }, []);

  const fetchBackendHealth = async () => {
    try {
      setBackendStatus({ status: 'checking', mode: 'Connecting...' });
      const status = await checkBackendStatus();
      setBackendStatus({
        status: 'online',
        mode: 'System Online'
      });
    } catch (err) {
      setBackendStatus({
        status: 'offline',
        mode: 'System Offline'
      });
    }
  };

  // Auth Handlers
  const handleLoginSuccess = (userData) => {
    setCurrentUser(userData);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('new-report');
    resetForm();
  };

  const handleUpdateProfile = (updatedUser) => {
    setCurrentUser(updatedUser);
  };

  // Location Detection (Geolocation API with mock Bengaluru fallbacks)
  const detectGeolocation = () => {
    setIsDetectingLocation(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      setLocation("Koramangala 3rd Block, Bengaluru, KA");
      setIsDetectingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let detectedAddress = "Koramangala 5th Block, Bengaluru, KA";
        
        if (latitude > 12.92 && latitude < 12.94 && longitude > 77.62 && longitude < 77.64) {
          detectedAddress = `Koramangala Ward 151, Bengaluru (Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)})`;
        } else if (latitude > 12.97 && latitude < 12.99 && longitude > 77.63 && longitude < 77.65) {
          detectedAddress = `Indiranagar Ward 80, Bengaluru (Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)})`;
        } else {
          detectedAddress = `Bengaluru Urban (Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)})`;
        }

        setLocation(detectedAddress);
        setIsDetectingLocation(false);
      },
      (geoError) => {
        console.warn("Geolocation failed, using default coordinate.", geoError);
        setLocation("Koramangala 3rd Block, Bengaluru, Karnataka 560034");
        setIsDetectingLocation(false);
      },
      { timeout: 6000, enableHighAccuracy: true }
    );
  };

  // Complaint Filing Handler (Saves to History)
  const handleReportFiled = (complaintRecord) => {
    const updatedHistory = [complaintRecord, ...complaintHistory];
    setComplaintHistory(updatedHistory);
    localStorage.setItem('civicguard_history', JSON.stringify(updatedHistory));
  };

  // Update specific complaint record in history directory
  const handleUpdateComplaint = (id, updatedText) => {
    const updatedHistory = complaintHistory.map(item => {
      if (item.id === id) {
        return {
          ...item,
          complaintText: updatedText
        };
      }
      return item;
    });
    setComplaintHistory(updatedHistory);
    localStorage.setItem('civicguard_history', JSON.stringify(updatedHistory));
  };

  // Update specific complaint chat conversation logs
  const handleUpdateComplaintChat = (id, updatedChat) => {
    const updatedHistory = complaintHistory.map(item => {
      if (item.id === id) {
        return {
          ...item,
          chat: updatedChat
        };
      }
      return item;
    });
    setComplaintHistory(updatedHistory);
    localStorage.setItem('civicguard_history', JSON.stringify(updatedHistory));
  };

  // Delete Complaint from Local History
  const handleDeleteComplaint = (id) => {
    const updatedHistory = complaintHistory.filter(item => item.id !== id);
    setComplaintHistory(updatedHistory);
    localStorage.setItem('civicguard_history', JSON.stringify(updatedHistory));
  };

  // Pipeline execution
  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!imageFile || !location.trim() || !selectedCategory) return;

    setIsAnalyzing(true);
    setResults(null);
    setError(null);
    setWorkflowStep('detection');

    // Simulate agent steps with 2-second delays for visual flow
    const steps = ['detection', 'severity', 'routing', 'complaint'];
    let stepIdx = 0;
    
    const animationInterval = setInterval(() => {
      stepIdx++;
      if (stepIdx < steps.length) {
        setWorkflowStep(steps[stepIdx]);
      } else {
        clearInterval(animationInterval);
      }
    }, 2000);

    try {
      const startTime = Date.now();
      const apiResponse = await analyzeCivicIssue(imageFile, location, selectedCategory, manualDescription);
      
      const elapsed = Date.now() - startTime;
      const minAnimationDuration = 8000;
      const delayNeeded = Math.max(0, minAnimationDuration - elapsed);

      setTimeout(() => {
        clearInterval(animationInterval);
        setWorkflowStep('completed');
        setResults(apiResponse.data);
        setIsAnalyzing(false);
      }, delayNeeded);

    } catch (err) {
      clearInterval(animationInterval);
      setError(err.message || 'An error occurred during multi-agent processing.');
      setWorkflowStep('idle');
      setIsAnalyzing(false);
    }
  };

  const resetForm = () => {
    setImageFile(null);
    setLocation('');
    setSelectedCategory('');
    setManualDescription('');
    setResults(null);
    setError(null);
    setWorkflowStep('idle');
  };

  // If not logged in, render the login view (forces login on startup/refresh)
  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 md:py-10 min-h-screen flex flex-col justify-between">
      
      {/* HEADER NAVBAR */}
      <header className="mb-8 border-b border-slate-900 pb-5">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          {/* Logo Brand */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-purple-500 text-white rounded-xl shadow shadow-indigo-500/10">
              <Shield size={24} className="animate-float" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent font-display">
                CivicGuard AI
              </h1>
              <span className="text-[10px] text-slate-500 font-mono tracking-wider block -mt-1">SMART CITY MULTI-AGENT</span>
            </div>
          </div>

          {/* Navigation Tabs (Text Only Buttons) */}
          <nav className="flex items-center bg-slate-950/80 border border-slate-855 rounded-xl p-1 shadow-inner backdrop-blur-sm w-full md:w-auto overflow-x-auto">
            <button
              onClick={() => setActiveTab('new-report')}
              type="button"
              className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'new-report'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-455 hover:text-white'
              }`}
            >
              <span>New Report</span>
            </button>
            <button
              onClick={() => setActiveTab('history')}
              type="button"
              className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all relative ${
                activeTab === 'history'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-455 hover:text-white'
              }`}
            >
              <span>Complaints Directory</span>
              {complaintHistory.length > 0 && (
                <span className="absolute top-1 right-2 w-2 h-2 bg-rose-500 border border-slate-950 rounded-full"></span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              type="button"
              className={`px-5 py-2.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-455 hover:text-white'
              }`}
            >
              <span>My Profile</span>
            </button>
          </nav>

          {/* User Details & Health Status */}
          <div className="flex items-center gap-4 border-t md:border-t-0 border-slate-900 pt-3 md:pt-0 w-full md:w-auto justify-between md:justify-end">
            <div className="flex items-center gap-2">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border border-slate-800"
              />
              <div className="hidden xl:block text-left">
                <p className="text-xs font-bold text-slate-200 leading-none">{currentUser.name}</p>
                <span className="text-[10px] text-slate-500">{currentUser.ward}</span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-950/60 border border-slate-855 rounded-full">
              <span className={`w-1.5 h-1.5 rounded-full ${
                backendStatus.status === 'online' ? 'bg-emerald-500' : 'bg-rose-500'
              }`}></span>
              <span className="text-[10px] text-slate-450 font-mono">
                {backendStatus.mode}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="py-2 px-3 bg-slate-950 border border-slate-855 text-slate-500 hover:text-rose-400 hover:border-rose-505/20 rounded-lg transition-colors text-xs font-medium"
              title="Logout"
            >
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN VIEWPORT */}
      <main className="flex-grow">
        
        {activeTab === 'new-report' && (
          <>
            {workflowStep === 'idle' ? (
              <div className="max-w-2xl mx-auto glass-card p-6 md:p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl -z-10"></div>
                
                <h3 className="text-xl font-bold font-display text-slate-200 mb-5 border-b border-slate-900 pb-3">
                  Report a Civic Hazard
                </h3>

                <form onSubmit={handleAnalyze} className="space-y-6">
                  <div>
                    <label className="block text-slate-350 font-medium text-xs mb-2">
                      1. Visual Evidence (Image Upload)
                    </label>
                    <ImageUploader onImageSelect={setImageFile} />
                  </div>

                  {/* dropdown for manual categorization (Let AI option removed) */}
                  <div>
                    <label className="block text-slate-350 font-medium text-xs mb-2">
                      2. Issue Classification (Required)
                    </label>
                    <select
                      required
                      value={selectedCategory}
                      onChange={(e) => {
                        const cat = e.target.value;
                        setSelectedCategory(cat);
                        setManualDescription(cat ? PREFILL_DESCRIPTIONS[cat] : '');
                      }}
                      className="w-full bg-slate-950/60 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-250 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 backdrop-blur-sm"
                    >
                      <option value="">Select Issue Category</option>
                      <option value="Pothole">Pothole</option>
                      <option value="Garbage Dump">Garbage Dump</option>
                      <option value="Broken Streetlight">Broken Streetlight</option>
                      <option value="Water Leakage">Water Leakage</option>
                      <option value="Fallen Tree">Fallen Tree</option>
                      <option value="Other">Other (Write Custom Description)</option>
                    </select>
                  </div>

                  {/* Pre-filled editable description */}
                  {selectedCategory && (
                    <div className="space-y-2 animate-pulse-slow">
                      <label className="block text-slate-300 font-medium text-xs">
                        3. Adjust Issue Description
                      </label>
                      <textarea
                        required
                        value={manualDescription}
                        onChange={(e) => setManualDescription(e.target.value)}
                        placeholder="Detail the issue parameters..."
                        rows={3}
                        className="w-full bg-slate-950/50 border border-slate-850 rounded-xl px-4 py-2.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 backdrop-blur-sm resize-none"
                      />
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className="block text-slate-300 font-medium text-xs" htmlFor="location">
                        {selectedCategory ? '4. Incident Location' : '3. Incident Location'}
                      </label>
                      <button
                        type="button"
                        onClick={detectGeolocation}
                        disabled={isDetectingLocation}
                        className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors disabled:opacity-50"
                      >
                        {isDetectingLocation ? (
                          <span>Locating...</span>
                        ) : (
                          <span>Detect My Location</span>
                        )}
                      </button>
                    </div>

                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                        <MapPin size={16} />
                      </span>
                      <input
                        id="location"
                        type="text"
                        required
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Enter street name, ward, or click Detect Location"
                        className="w-full glass-input pl-10 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-455 text-xs leading-relaxed">
                      <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Execution Error: </span>
                        {error}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={!imageFile || !location.trim() || !selectedCategory}
                    className="w-full btn-primary py-3 text-sm flex items-center justify-center transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                  >
                    <span>Run Multi-Agent Diagnostics</span>
                  </button>
                </form>
              </div>
            ) : workflowStep !== 'completed' ? (
              
              /* ACTIVE TIMELINE PIPELINE */
              <div className="max-w-xl mx-auto glass-card p-6 md:p-8 shadow-2xl animate-float">
                <WorkflowTimeline currentStep={workflowStep} />
                
                <div className="mt-8 flex flex-col items-center justify-center border-t border-slate-850 pt-5">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500">
                    <RefreshCw size={12} className="animate-spin text-indigo-400" />
                    <span>Executing agents sequentially...</span>
                  </div>
                </div>
              </div>
            ) : (
              
              /* COMPLETED RESULTS PANELS */
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-900/30 border border-slate-855 rounded-2xl p-4 pl-6 glass-card">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
                      <CheckCircle size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 font-display text-sm md:text-base">Deliberation Completed</h3>
                      <p className="text-slate-400 text-xs">All agents analyzed the issue parameters successfully.</p>
                    </div>
                  </div>
                  <button
                    onClick={resetForm}
                    className="w-full sm:w-auto btn-secondary text-xs py-2.5 px-4 flex items-center justify-center"
                  >
                    <span>Analyze Another Image</span>
                  </button>
                </div>

                {/* Results block */}
                <ResultCard results={results} location={location} onReportFiled={handleReportFiled} />
              </div>
            )}
          </>
        )}

        {/* Tab 2: Complaints Directory */}
        {activeTab === 'history' && (
          <HistoryView 
            history={complaintHistory} 
            onDeleteComplaint={handleDeleteComplaint}
            onUpdateComplaint={handleUpdateComplaint}
            onUpdateComplaintChat={handleUpdateComplaintChat}
            onNavigateToReport={() => setActiveTab('new-report')}
          />
        )}

        {/* Tab 3: Citizen Profile */}
        {activeTab === 'profile' && (
          <ProfileView 
            user={currentUser} 
            history={complaintHistory}
            onLogout={handleLogout}
            onUpdateProfile={handleUpdateProfile}
            onBackToDashboard={() => setActiveTab('new-report')}
          />
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-12 border-t border-slate-950 pt-5 text-center text-slate-655 text-xs">
        <p>© 2026 CivicGuard AI. Built for Smart City Local Governance MVP.</p>
      </footer>
    </div>
  );
}
