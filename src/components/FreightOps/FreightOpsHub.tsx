import React, { useState } from 'react';
import { Calculator, FileText, MessageSquareText, GitBranch, ArrowLeft } from 'lucide-react';
import { Job } from '../../types';
import { RateCard } from '../../types/freightOps';
import { RatesAndCalculatorPanel } from './RatesAndCalculatorPanel';
import { DocumentAiWorkspace } from './DocumentAiWorkspace';
import { AiInboxTriagePanel } from './AiInboxTriagePanel';
import { OpsWorkflowsAuditPanel } from './OpsWorkflowsAuditPanel';

export type FreightOpsSubTab = 'rates' | 'documents' | 'triage' | 'workflows';

interface FreightOpsHubProps {
  jobs: Job[];
  initialTab?: FreightOpsSubTab;
  onJobCreated?: (job: Job) => void;
  onOpenJob?: (jobId: string) => void;
  onUseRateForPostJob?: (rate: RateCard, calculatedTotal: number, formulaText: string) => void;
  onBack?: () => void;
}

const TABS: Array<{ id: FreightOpsSubTab; label: string; icon: React.ReactNode }> = [
  { id: 'rates', label: 'Rates & Calculators', icon: <Calculator className="w-4 h-4" /> },
  { id: 'documents', label: 'Document AI', icon: <FileText className="w-4 h-4" /> },
  { id: 'triage', label: 'Inbox & Thread AI', icon: <MessageSquareText className="w-4 h-4" /> },
  { id: 'workflows', label: 'Transit, Workflows & Audit', icon: <GitBranch className="w-4 h-4" /> },
];

export const FreightOpsHub: React.FC<FreightOpsHubProps> = ({
  jobs,
  initialTab = 'rates',
  onJobCreated,
  onOpenJob,
  onUseRateForPostJob,
  onBack,
}) => {
  const [subTab, setSubTab] = useState<FreightOpsSubTab>(initialTab);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B192C] via-[#0E2744] to-[#0A1628] border border-[#C9A86A]/40 p-5 sm:p-6 shadow-2xl text-white">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#C9A86A]">
              MAXIMUS Freight Operations Hub
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Tariffs, Charge Calculators, Document AI & Controls
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl">
              Smarter quoting, AI-assisted BL/AWB/AP Invoice review, email & WhatsApp triage, multi-leg transit tracking, and traceable automation — all with human-in-the-loop approval.
            </p>
          </div>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/10 text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Corridor Home</span>
            </button>
          )}
        </div>

        {/* Sub-Navigation */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-white/10">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                subTab === t.id
                  ? 'bg-[#C9A86A] text-slate-950 shadow-md'
                  : 'bg-slate-900/80 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Active Panel */}
      {subTab === 'rates' && (
        <RatesAndCalculatorPanel onUseRateForJob={onUseRateForPostJob} />
      )}
      {subTab === 'documents' && (
        <DocumentAiWorkspace
          jobs={jobs}
          onJobCreated={onJobCreated}
          onOpenJob={onOpenJob}
        />
      )}
      {subTab === 'triage' && (
        <AiInboxTriagePanel onOpenJob={onOpenJob} />
      )}
      {subTab === 'workflows' && (
        <OpsWorkflowsAuditPanel jobs={jobs} />
      )}
    </div>
  );
};
