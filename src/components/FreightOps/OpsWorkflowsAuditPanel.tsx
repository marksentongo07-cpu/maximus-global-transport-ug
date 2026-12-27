import React, { useEffect, useState } from 'react';
import {
  Route,
  GitBranch,
  History,
  Bot,
  User,
  Plus,
  CheckCircle2,
  XCircle,
  Scale,
  Play,
  Calendar,
  RefreshCw,
} from 'lucide-react';
import {
  TransshipmentLeg,
  WorkflowRule,
  WorkflowInstance,
  AuditLogEntry,
  ApVarianceRecord,
  AuditActorType,
} from '../../types/freightOps';
import { Job } from '../../types';

interface OpsWorkflowsAuditPanelProps {
  jobs: Job[];
}

export const OpsWorkflowsAuditPanel: React.FC<OpsWorkflowsAuditPanelProps> = ({ jobs }) => {
  const [legs, setLegs] = useState<TransshipmentLeg[]>([]);
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [instances, setInstances] = useState<WorkflowInstance[]>([]);
  const [variances, setVariances] = useState<ApVarianceRecord[]>([]);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);

  const [selectedJobId, setSelectedJobId] = useState<string>('job-ke-ug-501');
  const [actorFilter, setActorFilter] = useState<'all' | AuditActorType>('all');
  const [dateField, setDateField] = useState<'register' | 'value'>('register');
  const [fromDate, setFromDate] = useState('');

  // Add leg form
  const [newFrom, setNewFrom] = useState('');
  const [newTo, setNewTo] = useState('');
  const [newCarrier, setNewCarrier] = useState('');
  const [newPlate, setNewPlate] = useState('');
  const [newMode, setNewMode] = useState<TransshipmentLeg['mode']>('inland');

  const fetchAll = async () => {
    const auditParams = new URLSearchParams();
    if (actorFilter !== 'all') auditParams.set('actorType', actorFilter);
    if (fromDate) {
      auditParams.set('dateField', dateField);
      auditParams.set('from', fromDate);
    }

    const [legsRes, wfRes, apRes, audRes] = await Promise.all([
      fetch(`/api/ops/transshipment-legs?jobId=${encodeURIComponent(selectedJobId)}`),
      fetch('/api/ops/workflows'),
      fetch('/api/ops/ap-variances'),
      fetch(`/api/audit-logs?${auditParams.toString()}`),
    ]);
    const [legsData, wfData, apData, audData] = await Promise.all([
      legsRes.json(),
      wfRes.json(),
      apRes.json(),
      audRes.json(),
    ]);
    setLegs(legsData.legs || []);
    setRules(wfData.rules || []);
    setInstances(wfData.instances || []);
    setVariances(apData.variances || []);
    setLogs(audData.logs || []);
  };

  useEffect(() => {
    fetchAll().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedJobId, actorFilter, dateField, fromDate]);

  const handleAddLeg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFrom.trim() || !newTo.trim()) return;
    const res = await fetch('/api/ops/transshipment-legs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: selectedJobId,
        mode: newMode,
        fromLocation: newFrom.trim(),
        toLocation: newTo.trim(),
        carrierName: newCarrier.trim() || 'MAXIMUS Carrier',
        vesselOrPlate: newPlate.trim() || 'TBD',
      }),
    });
    if (res.ok) {
      setNewFrom('');
      setNewTo('');
      setNewCarrier('');
      setNewPlate('');
      fetchAll();
    }
  };

  const handleUpdateLeg = async (leg: TransshipmentLeg, patch: Partial<TransshipmentLeg>) => {
    await fetch(`/api/ops/transshipment-legs/${leg.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    fetchAll();
  };

  const handleToggleRule = async (rule: WorkflowRule) => {
    await fetch(`/api/ops/workflows/${rule.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: !rule.enabled }),
    });
    fetchAll();
  };

  const handleTriggerRule = async (rule: WorkflowRule) => {
    await fetch('/api/ops/workflows/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ruleId: rule.id,
        entityRef: selectedJobId,
        summary: `Manual run of "${rule.name}" against ${selectedJobId}.`,
      }),
    });
    fetchAll();
  };

  const handleResolveInstance = async (id: string, status: 'completed' | 'dismissed') => {
    await fetch(`/api/ops/workflow-instances/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchAll();
  };

  const jobOptions = Array.from(
    new Set(['job-ke-ug-501', ...jobs.map(j => j.id)])
  );

  return (
    <div className="space-y-6">
      {/* 1. Transshipment / Transit Legs Editor */}
      <section className="p-5 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <Route className="w-4 h-4 text-[#C9A86A]" />
              <span>Multi-Leg Transit & Transshipment Editor</span>
            </h3>
            <p className="text-xs text-slate-400">
              Manage Ocean, Border (OSBP), and Inland legs with optional automatic sync from carrier updates.
            </p>
          </div>
          <select
            value={selectedJobId}
            onChange={e => setSelectedJobId(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white font-mono"
          >
            {jobOptions.map(id => (
              <option key={id} value={id}>{id}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2.5">
          {legs.length === 0 ? (
            <div className="p-4 rounded-xl bg-slate-950/60 border border-white/5 text-xs text-slate-400">
              No transit legs logged for {selectedJobId} yet. Add the first leg below.
            </div>
          ) : (
            legs.map(leg => (
              <div
                key={leg.id}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#C9A86A]/20 text-[#C9A86A] font-mono font-bold text-[10px]">
                      Leg {leg.sequence} · {leg.mode.toUpperCase()}
                    </span>
                    <span className="font-bold text-white">{leg.fromLocation} → {leg.toLocation}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {leg.carrierName} · <span className="font-mono text-slate-300">{leg.vesselOrPlate}</span> · ETD {leg.etd} / ETA {leg.eta}
                  </div>
                  {leg.lastCarrierEvent && (
                    <div className="text-[11px] text-cyan-300">{leg.lastCarrierEvent}</div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateLeg(leg, { autoSyncFromCarrier: !leg.autoSyncFromCarrier })}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border flex items-center gap-1 cursor-pointer ${
                      leg.autoSyncFromCarrier
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-white/10 text-slate-400'
                    }`}
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{leg.autoSyncFromCarrier ? 'Auto-Sync ON' : 'Manual'}</span>
                  </button>
                  <select
                    value={leg.status}
                    onChange={e => handleUpdateLeg(leg, { status: e.target.value as TransshipmentLeg['status'] })}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 border border-white/10 text-[11px] text-white font-semibold"
                  >
                    <option value="planned">Planned</option>
                    <option value="in_transit">In Transit</option>
                    <option value="arrived">Arrived</option>
                    <option value="cleared">Cleared</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleAddLeg} className="grid grid-cols-1 sm:grid-cols-6 gap-2 text-xs pt-2 border-t border-white/5">
          <select value={newMode} onChange={e => setNewMode(e.target.value as any)} className="px-2.5 py-2 rounded-xl bg-slate-950 border border-white/10 text-white">
            <option value="inland">Inland</option>
            <option value="border">Border OSBP</option>
            <option value="ocean">Ocean</option>
            <option value="air">Air</option>
          </select>
          <input value={newFrom} onChange={e => setNewFrom(e.target.value)} placeholder="From location" className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          <input value={newTo} onChange={e => setNewTo(e.target.value)} placeholder="To location" className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          <input value={newCarrier} onChange={e => setNewCarrier(e.target.value)} placeholder="Carrier name" className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          <input value={newPlate} onChange={e => setNewPlate(e.target.value)} placeholder="Vessel / Truck plate" className="px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          <button type="submit" className="px-3 py-2 rounded-xl bg-[#C9A86A] text-slate-950 font-extrabold flex items-center justify-center gap-1 cursor-pointer">
            <Plus className="w-3.5 h-3.5" />
            <span>Add Leg</span>
          </button>
        </form>
      </section>

      {/* 2. Workflows & AP Variances */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <section className="lg:col-span-7 p-5 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-4">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#C9A86A]" />
            <span>Workflow Templates & Instance Monitor</span>
          </h3>
          <div className="space-y-2">
            {rules.map(rule => (
              <div key={rule.id} className="p-3 rounded-xl bg-slate-950/70 border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="space-y-0.5 max-w-md">
                  <div className="font-bold text-white">{rule.name}</div>
                  <div className="text-[11px] text-slate-400">{rule.conditionSummary}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleRule(rule)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      rule.enabled
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-slate-900 border-white/10 text-slate-400'
                    }`}
                  >
                    {rule.enabled ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    disabled={!rule.enabled}
                    onClick={() => handleTriggerRule(rule)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[10px] font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
                  >
                    <Play className="w-3 h-3" />
                    <span>Run</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-white/10">
            <div className="text-[10px] uppercase font-bold text-slate-400">Recent Workflow Runs</div>
            {instances.slice(0, 5).map(inst => (
              <div key={inst.id} className="p-2.5 rounded-xl bg-slate-950/50 border border-white/5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div>
                  <span className="font-mono text-[#C9A86A] font-bold mr-2">[{inst.entityRef}]</span>
                  <span className="text-slate-200">{inst.summary}</span>
                </div>
                {inst.status === 'awaiting_approval' ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleResolveInstance(inst.id, 'completed')}
                      className="px-2 py-0.5 rounded bg-emerald-600 text-white font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleResolveInstance(inst.id, 'dismissed')}
                      className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3 h-3" /> Dismiss
                    </button>
                  </div>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 capitalize font-semibold">
                    {inst.status}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 p-5 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-3">
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Scale className="w-4 h-4 text-[#C9A86A]" />
            <span>AP Rate Variance Queue</span>
          </h3>
          <div className="space-y-2.5">
            {variances.map(v => (
              <div key={v.id} className="p-3 rounded-xl bg-slate-950/70 border border-white/10 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-white">{v.invoiceRef}</span>
                  <span className={`font-mono font-bold ${v.varianceAmount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {v.varianceAmount > 0 ? '+' : ''}{v.currency} {v.varianceAmount.toLocaleString()}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400">
                  {v.partnerName} · Agreed {v.agreedAmount} vs Billed {v.billedAmount}
                </div>
                <div className="text-[10px] text-slate-500">
                  Register: {v.registerDate} · Value: {v.valueDate}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 3. Activity & Audit Log (System/AI vs Manual User) */}
      <section className="p-5 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-[#C9A86A]" />
              <span>Activity & Audit Log</span>
            </h3>
            <p className="text-xs text-slate-400">
              Separate automated System / AI extractions from Manual User changes for full accountability.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['all', 'system_ai', 'user'] as const).map(f => (
              <button
                key={f}
                type="button"
                onClick={() => setActorFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  actorFilter === f
                    ? 'bg-[#C9A86A] text-slate-950'
                    : 'bg-slate-900 text-slate-300 border border-white/10'
                }`}
              >
                {f === 'system_ai' && <Bot className="w-3.5 h-3.5" />}
                {f === 'user' && <User className="w-3.5 h-3.5" />}
                <span>{f === 'all' ? 'All Events' : f === 'system_ai' ? 'System / AI' : 'Manual User'}</span>
              </button>
            ))}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300 bg-slate-950 border border-white/10 rounded-xl px-2 py-1">
              <Calendar className="w-3.5 h-3.5 text-[#C9A86A]" />
              <select
                value={dateField}
                onChange={e => setDateField(e.target.value as 'register' | 'value')}
                className="bg-transparent text-white font-semibold focus:outline-none"
              >
                <option value="register" className="bg-slate-900">Register Date</option>
                <option value="value" className="bg-slate-900">Value Date</option>
              </select>
              <input
                type="date"
                value={fromDate}
                onChange={e => setFromDate(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="divide-y divide-white/5 rounded-xl overflow-hidden border border-white/10 bg-slate-950/60 max-h-96 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No audit entries match this filter.</div>
          ) : (
            logs.map(log => (
              <div key={log.id} className="p-3.5 flex flex-wrap items-start justify-between gap-2 text-xs">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.actorType === 'system_ai'
                          ? 'bg-cyan-950/60 text-cyan-300 border border-cyan-500/30'
                          : 'bg-amber-950/60 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {log.actorType === 'system_ai' ? <Bot className="w-3 h-3" /> : <User className="w-3 h-3" />}
                      {log.actorType === 'system_ai' ? 'System / AI' : 'Manual User'}
                    </span>
                    <span className="font-bold text-white">{log.action}</span>
                    {log.entityRef && (
                      <span className="font-mono text-[10px] text-[#C9A86A]">[{log.entityRef}]</span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-300">{log.detail}</p>
                </div>
                <div className="text-right text-[10px] font-mono text-slate-500 shrink-0">
                  <div>Reg: {log.registerDate}</div>
                  <div>Val: {log.valueDate}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
