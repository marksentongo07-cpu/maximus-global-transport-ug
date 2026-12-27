import React, { useState } from 'react';
import {
  MessageSquareText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  ArrowRight,
  Quote,
} from 'lucide-react';
import { ThreadTriageResult, ThreadTriageAction } from '../../types/freightOps';

interface AiInboxTriagePanelProps {
  onOpenJob?: (jobId: string) => void;
}

const SAMPLE_THREAD = `Subject: URGENT — Booking Update & Extra Storage Costs (MSKU9048211)
From: ops@overseasfreight.example
We received updated notice from Maersk for job-ke-ug-501:
- Vessel MAERSK NANDINI / 642W arrived Mombasa Berth 19.
- Updated rail/truck cut-off is 2026-12-27 14:00 EAT.
- Per-container costs:
  * 40ft HC MSKU9048211: Ocean THC USD 280
  * 40ft HC MSKU9048211: CFS Extra Storage (2 days) USD 155
Client asked if offloading complete photo/POD can trigger MoMo escrow release immediately on arrival at Namanve ICD.`;

const SENTIMENT_STYLE: Record<'Calm' | 'Urgent' | 'Risk', string> = {
  Calm: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
  Urgent: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
  Risk: 'bg-rose-950/60 border-rose-500/40 text-rose-300',
};

export const AiInboxTriagePanel: React.FC<AiInboxTriagePanelProps> = ({
  onOpenJob,
}) => {
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('email');
  const [threadText, setThreadText] = useState(SAMPLE_THREAD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ThreadTriageResult | null>(null);
  const [appliedIds, setAppliedIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<string | null>(null);

  const handleTriage = async () => {
    if (!threadText.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    setAppliedIds({});
    try {
      const res = await fetch('/api/ai/triage-thread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadText, channel }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) {
        setError(data.error || 'Could not triage conversation thread.');
        return;
      }
      setResult(data.result);
    } catch {
      setError('Network error while contacting Inbox Triage Agent.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAction = async (action: ThreadTriageAction) => {
    if (action.type === 'create_pod_task') {
      await fetch('/api/ops/workflows/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          triggerType: 'pod_email_received',
          entityRef: result?.suggestedJobId || channel,
          summary: `${action.title}: ${action.detail}`,
        }),
      });
    } else if (action.type === 'add_cost_line' || action.type === 'flag_dispute') {
      await fetch('/api/ops/ap-variances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceRef: action.containerRef || `THREAD-${Date.now().toString().slice(-4)}`,
          partnerName: 'Confirmed from Conversation',
          jobId: result?.suggestedJobId,
          agreedAmount: 0,
          billedAmount: action.amount || 0,
          currency: action.currency || 'USD',
          notes: `${action.title} — ${action.sourceSnippet}`,
        }),
      });
    } else {
      await fetch('/api/audit-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actorType: 'user',
          actorName: 'Operations User',
          category: 'inbox_ai',
          action: `Approved AI Suggestion: ${action.title}`,
          detail: action.detail,
          entityRef: result?.suggestedJobId,
        }),
      });
    }

    setAppliedIds(prev => ({ ...prev, [action.id]: true }));
    setToast(`Approved & recorded: "${action.title}"`);
    setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
          <MessageSquareText className="w-5 h-5 text-[#C9A86A]" />
          <span>AI Thread Triage — Email & WhatsApp Summaries</span>
        </h3>
        <p className="text-xs text-slate-400">
          Paste any long carrier email or WhatsApp thread to get an executive summary, sentiment tag, extracted booking/container costs, and suggested actions — nothing runs until you approve it.
        </p>
      </div>

      {toast && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs font-medium">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Input */}
        <div className="lg:col-span-5 p-4 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-3">
          <div className="flex gap-2">
            {(['email', 'whatsapp'] as const).map(ch => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannel(ch)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize border cursor-pointer ${
                  channel === ch
                    ? 'bg-[#C9A86A] text-slate-950 border-[#C9A86A]'
                    : 'bg-slate-900 text-slate-300 border-white/10'
                }`}
              >
                {ch === 'whatsapp' ? 'WhatsApp Thread' : 'Email Thread'}
              </button>
            ))}
          </div>
          <textarea
            value={threadText}
            onChange={e => setThreadText(e.target.value)}
            rows={12}
            className="w-full p-3 rounded-xl bg-slate-950 border border-white/10 text-xs font-mono text-slate-200 focus:outline-none focus:border-[#C9A86A]"
            placeholder="Paste carrier email or WhatsApp conversation..."
          />
          <button
            type="button"
            disabled={loading}
            onClick={handleTriage}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A86A] to-[#a88748] text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? 'Analyzing Thread...' : 'Summarize & Suggest Actions'}</span>
          </button>
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Output */}
        <div className="lg:col-span-7 p-4 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-4">
          {!result ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
              <MessageSquareText className="w-8 h-8 text-[#C9A86A]/40" />
              <div className="text-sm font-bold text-slate-300">No Thread Analyzed Yet</div>
              <p className="text-xs max-w-sm">
                MAXIMUS will surface sentiment, booking dates, FCL/FTL costs, and grounded next steps linked to matching shipments.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg border font-bold text-[11px] ${SENTIMENT_STYLE[result.sentiment]}`}>
                    Sentiment: {result.sentiment}
                  </span>
                  {result.suggestedJobId && (
                    <button
                      type="button"
                      onClick={() => onOpenJob?.(result.suggestedJobId!)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-950/50 border border-cyan-500/30 text-cyan-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <span>Match: {result.suggestedJobId}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-white/5 space-y-1">
                <div className="text-[10px] uppercase font-bold text-[#C9A86A]">Executive Summary</div>
                <p className="text-slate-200 leading-relaxed">{result.summary}</p>
                <p className="text-[11px] text-slate-400">{result.sentimentReason}</p>
              </div>

              {result.extractedCharges.length > 0 && (
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <div className="px-3 py-1.5 bg-slate-900 text-[10px] font-bold uppercase text-slate-300">
                    Extracted FCL / FTL Charges
                  </div>
                  <div className="divide-y divide-white/5 bg-slate-950/60">
                    {result.extractedCharges.map((c, idx) => (
                      <div key={idx} className="px-3 py-2 flex items-center justify-between gap-2">
                        <span className="text-white">
                          {c.description}
                          {c.containerRef && <span className="ml-1.5 text-[10px] font-mono text-cyan-400">[{c.containerRef}]</span>}
                        </span>
                        <span className="font-mono font-bold text-[#C9A86A]">
                          {c.currency} {c.amount.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                <div className="text-[10px] uppercase font-bold text-slate-400">
                  Recommended Actions (Human-in-the-Loop Confirmation)
                </div>
                {result.recommendedActions.map(action => {
                  const done = appliedIds[action.id];
                  return (
                    <div key={action.id} className="p-3 rounded-xl bg-slate-950/80 border border-white/10 space-y-2">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-white">{action.title}</div>
                          <div className="text-slate-400 text-[11px]">{action.detail}</div>
                        </div>
                        <button
                          type="button"
                          disabled={done}
                          onClick={() => handleApproveAction(action)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                            done
                              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/40'
                              : 'bg-[#C9A86A] hover:bg-[#d8b878] text-slate-950'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{done ? 'Approved' : 'Confirm & Apply'}</span>
                        </button>
                      </div>
                      <div className="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border-l-2 border-[#C9A86A] text-[10px] text-slate-400 flex items-start gap-1.5 italic">
                        <Quote className="w-3 h-3 shrink-0 mt-0.5 text-[#C9A86A]" />
                        <span>"{action.sourceSnippet}"</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
