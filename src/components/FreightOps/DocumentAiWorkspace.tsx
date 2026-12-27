import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Building2,
  Ship,
  PackagePlus,
  Scale,
  Loader2,
} from 'lucide-react';
import { DocAiType, DocumentAiResult } from '../../types/freightOps';
import { Job } from '../../types';

interface DocumentAiWorkspaceProps {
  jobs: Job[];
  onJobCreated?: (job: Job) => void;
  onOpenJob?: (jobId: string) => void;
}

const DOC_TYPES: Array<{ id: DocAiType; label: string; desc: string }> = [
  { id: 'BL', label: 'Bill of Lading', desc: 'Containers, vessel, shipper/consignee, weight' },
  { id: 'AWB', label: 'Air Waybill', desc: 'Flight, airport codes, chargeable kg, shipper' },
  { id: 'AP_INVOICE', label: 'AP / Supplier Invoice', desc: 'Vendor matching, Partner check, cost lines' },
  { id: 'BOOKING_CONFIRMATION', label: 'Booking Confirmation', desc: 'ETD, cut-off, vessel, voyage, shipping line' },
  { id: 'EMAIL_QUOTE', label: 'Email / Quote Request', desc: 'Turn free-text requests into live jobs' },
];

const SAMPLES: Record<DocAiType, string> = {
  BL: `BILL OF LADING NO: MAEU-2026-884120
Shipper: Gulf Industrial Supplies LLC, Dubai
Consignee: Mukwano Agro-Exports Ltd, Kampala, Uganda
Vessel / Voyage: MAERSK NANDINI / 642W
Port of Loading: Jebel Ali (AEJEA)
Port of Discharge: Mombasa Port (KEMBA) - Final Dest: Kampala Namanve ICD
Container: MSKU9048211 (40ft HC), 24,500 KG, 61.5 CBM
Description: Food-grade packaging machinery parts & spare valves
Freight Collect: USD 2,850.00`,
  AWB: `AIR WAYBILL: 071-88491022
Carrier: Ethiopian Cargo (ET-3724)
Origin: DXB Dubai Intl | Destination: EBB Entebbe Intl
Shipper: Emirates MedTech FZCO
Consignee: Kampala Pharma Imports Ltd
Cargo: Cold-chain diagnostic kits (4 cartons)
Gross Weight: 320 KG | Chargeable Weight: 350 KG
Total Air Freight: USD 927.50`,
  AP_INVOICE: `SUPPLIER TAX INVOICE: INV-OFF-2026-994
From: Overseas Freight Fwd Ltd (Mombasa CFS Branch)
Bill To: MAXIMUS Global Transport Link
Ref Shipment: job-ke-ug-501 / Container MSKU9048211
Charges:
- KRA Customs Entry & T1 Bond Filing: USD 310.00
- CFS Handling & Extra Storage (2 days): USD 155.00
Total Payable: USD 465.00
Due Date: 2027-01-10`,
  BOOKING_CONFIRMATION: `BOOKING CONFIRMATION: BK-MSA-77419
Shipping Line: Maersk East Africa
Vessel: MAERSK KARUN | Voyage: 645S
Origin: Mombasa Port (KEMBA)
Destination: Jebel Ali (AEJEA)
ETD: 2027-01-08 | ETA: 2027-01-19
Doc Cut-Off: 2027-01-05 16:00 EAT
Equipment: 2 x 40ft HC (MSCU4410922, MSCU4410988)
Commodity: Washed Arabica Coffee Bags (42,000 KG)`,
  EMAIL_QUOTE: `Hi MAXIMUS team,
We need urgent flatbed transport for 22 tons of structural steel coils from Mombasa Port Berth 14 to Kampala Industrial Area next Monday.
Target budget is USD 2,750 / approx UGX 10,175,000.
WhatsApp contact: +256772551100 (David, Roofings Procurement).
Please share a private bidding link today.`,
};

export const DocumentAiWorkspace: React.FC<DocumentAiWorkspaceProps> = ({
  jobs,
  onJobCreated,
  onOpenJob,
}) => {
  const [docType, setDocType] = useState<DocAiType>('AP_INVOICE');
  const [rawText, setRawText] = useState(SAMPLES.AP_INVOICE);
  const [fileName, setFileName] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DocumentAiResult | null>(null);
  const [selectedPartner, setSelectedPartner] = useState('');
  const [agreedBudget, setAgreedBudget] = useState('310');
  const [matchedJobId, setMatchedJobId] = useState('');
  const [actionStatus, setActionStatus] = useState<{ msg: string; jobId?: string } | null>(null);

  const handleSelectType = (type: DocAiType) => {
    setDocType(type);
    setRawText(SAMPLES[type]);
    setResult(null);
    setError(null);
    setActionStatus(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result.slice(0, 15000));
      }
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!rawText.trim()) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    setActionStatus(null);
    try {
      const res = await fetch('/api/ai/parse-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentType: docType, rawText, fileName }),
      });
      const data = await res.json();
      if (!res.ok || !data.result) {
        setError(data.error || 'Document analysis failed.');
        return;
      }
      const parsed: DocumentAiResult = data.result;
      setResult(parsed);
      setSelectedPartner(
        parsed.partnerName || parsed.vendorCandidates?.[0]?.name || ''
      );
      setMatchedJobId(parsed.matchedJobId || jobs[0]?.id || '');
    } catch {
      setError('Network error while connecting to Document AI service.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCreateJobFromDoc = async () => {
    if (!result) return;
    const jobId = `job-ai-${Date.now().toString(36).slice(-5)}`;
    const weightTons = result.weightKg ? Math.max(1, Math.round(result.weightKg / 1000)) : 20;
    const amountUGX =
      result.currency === 'USD' && result.totalAmount
        ? Math.round(result.totalAmount * 3700)
        : result.totalAmount || 9250000;

    const newJob: Job = {
      id: jobId,
      clientId: 'client-doc-ai',
      clientName: result.consignee || result.shipper || selectedPartner || 'MAXIMUS Shipper',
      clientPhone: '+256700112233',
      title: `${result.cargoDescription ? result.cargoDescription.slice(0, 48) : docType + ' Shipment'} (${result.referenceNumber || jobId.toUpperCase()})`,
      cargoDescription: `${result.summary}${result.containerNumbers.length ? ` · Containers: ${result.containerNumbers.join(', ')}` : ''}`,
      weightTons,
      desiredVehicleType: weightTons >= 20 ? 'trailer' : 'fuso',
      category: 'General Freight',
      pickupLocation: { name: result.origin || 'Mombasa Port', address: result.origin || 'Mombasa Port, Kenya', lat: -4.0435, lng: 39.6682 },
      deliveryLocation: { name: result.destination || 'Kampala Namanve ICD', address: result.destination || 'Kampala Namanve ICD, Uganda', lat: 0.3476, lng: 32.5825 },
      estimatedDistanceKm: 1150,
      marketPriceEstimateUGX: amountUGX,
      clientBudgetUGX: amountUGX,
      adminFeeUGX: Math.round(amountUGX * 0.1),
      status: 'open',
      pickupDate: result.etd || 'Immediate',
      escrowStatus: 'none',
      createdAt: new Date().toISOString(),
      offers: [],
    };

    const res = await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob),
    });
    const data = await res.json();
    if (res.ok && data.job) {
      onJobCreated?.(data.job);
      setActionStatus({
        msg: `Created live cargo job #${data.job.id} from ${docType} review.`,
        jobId: data.job.id,
      });
    } else {
      setError(data.error || 'Could not create job.');
    }
  };

  const handleLogApVariance = async () => {
    if (!result) return;
    const billed = Number(result.totalAmount) || result.chargeLines.reduce((s, c) => s + c.amount, 0);
    const agreed = Number(agreedBudget) || 0;
    const res = await fetch('/api/ops/ap-variances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        invoiceRef: result.referenceNumber || `INV-${Date.now().toString().slice(-5)}`,
        partnerName: selectedPartner || 'Unmatched Vendor',
        jobId: matchedJobId || undefined,
        agreedAmount: agreed,
        billedAmount: billed,
        currency: result.currency || 'USD',
        notes: result.summary,
      }),
    });
    const data = await res.json();
    if (res.ok && data.variance) {
      setActionStatus({
        msg: `Logged AP check for ${data.variance.partnerName}: variance ${data.variance.currency} ${data.variance.varianceAmount > 0 ? '+' : ''}${data.variance.varianceAmount}.`,
      });
    }
  };

  const handleSaveBookingLeg = async () => {
    if (!result || !matchedJobId) return;
    const res = await fetch('/api/ops/transshipment-legs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jobId: matchedJobId,
        mode: result.shippingLine || result.vesselOrFlight ? 'ocean' : 'inland',
        fromLocation: result.origin || 'Origin Port',
        toLocation: result.destination || 'Destination Hub',
        carrierName: result.shippingLine || selectedPartner || 'Assigned Carrier',
        vesselOrPlate: `${result.vesselOrFlight || 'TBD'}${result.voyageNumber ? ' / ' + result.voyageNumber : ''}`,
        etd: result.etd || new Date().toISOString().slice(0, 10),
        eta: result.eta || result.cutoffDate || new Date().toISOString().slice(0, 10),
        status: 'planned',
        autoSyncFromCarrier: true,
        lastCarrierEvent: `Booking ${result.referenceNumber || ''} cut-off ${result.cutoffDate || 'N/A'}`,
      }),
    });
    if (res.ok) {
      setActionStatus({
        msg: `Added booking confirmation transit leg to shipment #${matchedJobId}.`,
        jobId: matchedJobId,
      });
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#C9A86A]" />
          <span>Document AI — Structured Review & Intake</span>
        </h3>
        <p className="text-xs text-slate-400">
          Extract BLs, AWBs, AP Invoices, Booking Confirmations, and Quote Requests. Every record requires your review before creating jobs or logging variances.
        </p>
      </div>

      {/* Doc Type Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {DOC_TYPES.map(dt => (
          <button
            key={dt.id}
            type="button"
            onClick={() => handleSelectType(dt.id)}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              docType === dt.id
                ? 'bg-[#132944] border-[#C9A86A] text-white'
                : 'bg-[#0E1E33] border-white/10 text-slate-300 hover:border-white/25'
            }`}
          >
            <div className="text-xs font-bold">{dt.label}</div>
            <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{dt.desc}</div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Input Side */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#C9A86A]" />
              <span>Document Text ({fileName || 'Sample loaded'})</span>
            </span>
            <label className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload .txt/.csv/.eml</span>
              <input type="file" accept=".txt,.csv,.eml,.md,.json" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
          <textarea
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            rows={12}
            className="w-full p-3 rounded-xl bg-slate-950 border border-white/10 text-xs font-mono text-slate-200 focus:outline-none focus:border-[#C9A86A]"
            placeholder="Paste Bill of Lading, AWB, AP Invoice, Booking Confirmation, or email quote request..."
          />
          <button
            type="button"
            disabled={analyzing}
            onClick={handleAnalyze}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A86A] to-[#a88748] text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{analyzing ? 'Extracting with Document AI...' : `Extract ${docType.replace('_', ' ')} Fields`}</span>
          </button>
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Review & Apply Side */}
        <div className="lg:col-span-6 p-4 rounded-2xl bg-[#0E1E33] border border-white/10 space-y-4">
          {!result ? (
            <div className="h-full min-h-[280px] flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
              <Sparkles className="w-8 h-8 text-[#C9A86A]/40" />
              <div className="text-sm font-bold text-slate-300">Ready for Review & Compare</div>
              <p className="text-xs max-w-xs">
                Run extraction to preview structured fields, vendor match candidates, booking cut-offs, and charge lines before applying anything to MAXIMUS.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                <div>
                  <span className="text-[10px] uppercase font-bold text-[#C9A86A]">Editable AI Extraction</span>
                  <h4 className="text-sm font-extrabold text-white">{result.referenceNumber || result.documentType}</h4>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-mono font-bold text-[11px]">
                  Confidence: {Math.round((result.confidence <= 1 ? result.confidence * 100 : result.confidence) || 0)}%
                </span>
              </div>

              <p className="text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-white/5">
                {result.summary}
              </p>

              {/* Key Fields Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/5">
                  <div className="text-[10px] text-slate-400">Origin → Destination</div>
                  <div className="font-bold text-white mt-0.5">{result.origin || '—'} → {result.destination || '—'}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/70 border border-white/5">
                  <div className="text-[10px] text-slate-400">Total / Weight</div>
                  <div className="font-bold text-white mt-0.5 font-mono">
                    {result.totalAmount ? `${result.currency || 'USD'} ${result.totalAmount.toLocaleString()}` : '—'}
                    {result.weightKg ? ` · ${result.weightKg.toLocaleString()} kg` : ''}
                  </div>
                </div>
                {(result.vesselOrFlight || result.shippingLine || result.etd) && (
                  <div className="col-span-2 p-2.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 flex flex-wrap gap-x-4 gap-y-1">
                    {result.shippingLine && <span><strong className="text-cyan-300">Line:</strong> {result.shippingLine}</span>}
                    {result.vesselOrFlight && <span><strong className="text-cyan-300">Vessel/Flight:</strong> {result.vesselOrFlight} {result.voyageNumber || ''}</span>}
                    {result.etd && <span><strong className="text-cyan-300">ETD:</strong> {result.etd}</span>}
                    {result.cutoffDate && <span><strong className="text-amber-300">Cut-off:</strong> {result.cutoffDate}</span>}
                  </div>
                )}
              </div>

              {/* Multi-Vendor Partner Picker (especially for AP Invoices) */}
              {(result.vendorCandidates.length > 0 || docType === 'AP_INVOICE') && (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 space-y-2">
                  <div className="flex items-center gap-1.5 font-bold text-white">
                    <Building2 className="w-3.5 h-3.5 text-[#C9A86A]" />
                    <span>Partner / Vendor Match</span>
                  </div>
                  <input
                    value={selectedPartner}
                    onChange={e => setSelectedPartner(e.target.value)}
                    placeholder="Confirm vendor/partner name"
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-white"
                  />
                  {result.vendorCandidates.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {result.vendorCandidates.map((cand, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setSelectedPartner(cand.name)}
                          className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold cursor-pointer ${
                            selectedPartner === cand.name
                              ? 'bg-[#C9A86A] text-slate-950 border-[#C9A86A]'
                              : 'bg-slate-900 text-slate-300 border-white/10'
                          }`}
                        >
                          {cand.name} ({Math.round((cand.confidence <= 1 ? cand.confidence * 100 : cand.confidence) || 0)}%)
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Charge Lines with Partner Column */}
              {result.chargeLines.length > 0 && (
                <div className="rounded-xl overflow-hidden border border-white/10">
                  <table className="w-full text-[11px]">
                    <thead className="bg-slate-900 text-slate-400">
                      <tr>
                        <th className="text-left px-3 py-2">Charge Line</th>
                        <th className="text-left px-2 py-2">Partner</th>
                        <th className="text-right px-3 py-2">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 bg-slate-950/60">
                      {result.chargeLines.map((line, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2 text-white">
                            {line.description}
                            {line.containerRef && <span className="ml-1 text-[10px] text-cyan-400 font-mono">[{line.containerRef}]</span>}
                          </td>
                          <td className="px-2 py-2 text-slate-400">{selectedPartner || '—'}</td>
                          <td className="px-3 py-2 text-right font-mono text-[#C9A86A] font-bold">
                            {line.currency} {line.amount.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Match existing shipment + AP comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Link to Active Shipment</label>
                  <select
                    value={matchedJobId}
                    onChange={e => setMatchedJobId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-white"
                  >
                    <option value="">Create new shipment</option>
                    {jobs.map(j => (
                      <option key={j.id} value={j.id}>{j.id} — {j.title.slice(0, 28)}</option>
                    ))}
                  </select>
                </div>
                {docType === 'AP_INVOICE' && (
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Agreed Rate ({result.currency || 'USD'})</label>
                    <input
                      type="number"
                      value={agreedBudget}
                      onChange={e => setAgreedBudget(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-white/10 text-white font-mono"
                    />
                  </div>
                )}
              </div>

              {result.warnings.length > 0 && (
                <div className="p-2.5 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-[11px] space-y-1">
                  {result.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Human-in-the-loop Action Buttons */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCreateJobFromDoc}
                  className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <PackagePlus className="w-4 h-4" />
                  <span>Confirm & Create Job</span>
                </button>
                {docType === 'AP_INVOICE' && (
                  <button
                    type="button"
                    onClick={handleLogApVariance}
                    className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Scale className="w-4 h-4" />
                    <span>Log Variance Check</span>
                  </button>
                )}
                {docType === 'BOOKING_CONFIRMATION' && matchedJobId && (
                  <button
                    type="button"
                    onClick={handleSaveBookingLeg}
                    className="flex-1 min-w-[160px] py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Ship className="w-4 h-4" />
                    <span>Add Transit Leg</span>
                  </button>
                )}
              </div>

              {actionStatus && (
                <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    {actionStatus.msg}
                  </span>
                  {actionStatus.jobId && onOpenJob && (
                    <button
                      type="button"
                      onClick={() => onOpenJob(actionStatus.jobId!)}
                      className="px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Link</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
