import React from 'react';
import { Eye, ShieldAlert, GitPullRequest, FileText, CheckCircle2, Loader2 } from 'lucide-react';

export default function WorkflowTimeline({ currentStep }) {
  // Steps definitions
  const steps = [
    {
      id: 'detection',
      name: 'Agent 1: Issue Detection',
      role: 'Multimodal Computer Vision',
      desc: 'Analyzing image pixels, identifying the category, and outputting confidence score.',
      icon: Eye,
      color: 'from-blue-500 to-indigo-500',
      activeColor: 'text-indigo-400 border-indigo-500/50 shadow-indigo-500/20 shadow-lg',
    },
    {
      id: 'severity',
      name: 'Agent 2: Severity Assessment',
      role: 'Impact & Safety Evaluator',
      desc: 'Classifying the hazard level and outlining environmental or structural risk factors.',
      icon: ShieldAlert,
      color: 'from-amber-500 to-orange-500',
      activeColor: 'text-orange-400 border-orange-500/50 shadow-orange-500/20 shadow-lg',
    },
    {
      id: 'routing',
      name: 'Agent 3: Department Routing',
      role: 'Municipal Logistics Router',
      desc: 'Determining the correct government branch and detailing action justification.',
      icon: GitPullRequest,
      color: 'from-emerald-500 to-teal-500',
      activeColor: 'text-emerald-400 border-emerald-500/50 shadow-emerald-500/20 shadow-lg',
    },
    {
      id: 'complaint',
      name: 'Agent 4: Complaint Generation',
      role: 'Official Document Writer',
      desc: 'Compiling all parameters to draft a formal and actionable municipal ticket.',
      icon: FileText,
      color: 'from-purple-500 to-pink-500',
      activeColor: 'text-purple-400 border-purple-500/50 shadow-purple-500/20 shadow-lg',
    }
  ];

  // Helper to determine step status
  const getStepStatus = (stepId, index) => {
    const statusOrder = ['idle', 'detection', 'severity', 'routing', 'complaint', 'completed'];
    const currentIndex = statusOrder.indexOf(currentStep);
    const stepIndex = statusOrder.indexOf(stepId);

    if (currentStep === 'completed') return 'completed';
    if (currentIndex === stepIndex) return 'running';
    if (stepIndex < currentIndex) return 'completed';
    return 'idle';
  };

  return (
    <div className="w-full">
      <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
        <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-ping"></span>
        Multi-Agent AI Execution Flow
      </h3>

      <div className="relative pl-8 space-y-8 border-l border-slate-800 ml-4 py-2">
        {steps.map((step, idx) => {
          const status = getStepStatus(step.id, idx);
          const Icon = step.icon;

          return (
            <div key={step.id} className="relative group">
              {/* Animated Left Node/Dot */}
              <div className={`absolute -left-12 top-0.5 w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300 ${
                status === 'completed' 
                  ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                  : status === 'running'
                    ? 'bg-slate-900 border-indigo-500 text-indigo-400 animate-pulse ring-4 ring-indigo-500/10'
                    : 'bg-slate-950 border-slate-800 text-slate-600'
              }`}>
                {status === 'completed' ? (
                  <CheckCircle2 size={16} className="fill-emerald-500/10" />
                ) : status === 'running' ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <span className="text-xs font-semibold">{idx + 1}</span>
                )}
              </div>

              {/* Step Card Content */}
              <div className={`p-4 rounded-xl border transition-all duration-300 ${
                status === 'completed'
                  ? 'bg-slate-900/10 border-slate-800/40 opacity-70'
                  : status === 'running'
                    ? 'bg-slate-900/60 border-indigo-500/30 shadow-indigo-500/5 shadow-lg'
                    : 'bg-transparent border-transparent opacity-40'
              }`}>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-slate-950 border ${
                    status === 'running' 
                      ? 'border-indigo-500/30 text-indigo-400 shadow-md shadow-indigo-500/5' 
                      : 'border-slate-800 text-slate-400'
                  }`}>
                    <Icon size={18} />
                  </div>
                  <div>
                    <h4 className={`font-semibold text-sm md:text-base ${
                      status === 'running' ? 'text-indigo-300' : 'text-slate-200'
                    }`}>
                      {step.name}
                    </h4>
                    <span className="text-slate-500 text-[10px] uppercase tracking-wider font-mono">
                      {step.role}
                    </span>
                  </div>
                </div>

                {status === 'running' && (
                  <div className="mt-3">
                    <p className="text-slate-400 text-xs leading-relaxed">
                      {step.desc}
                    </p>
                    <div className="w-full bg-slate-950/60 h-1.5 rounded-full overflow-hidden mt-3 border border-slate-900">
                      <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-[loading-bar_2s_infinite] w-[40%]"></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Animation Utility for CSS */}
      <style>{`
        @keyframes loading-bar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(250%); }
        }
      `}</style>
    </div>
  );
}
