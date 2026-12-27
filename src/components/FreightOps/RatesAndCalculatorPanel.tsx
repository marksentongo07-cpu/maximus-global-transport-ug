import React, { useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  Plus,
  Search,
  Copy,
  Check,
  Lock,
  Unlock,
  Trash2,
  ArrowRight,
  Printer,
  Ship,
  Plane,
  Truck,
  FileCheck,
  Calendar,
} from 'lucide-react';
import {
  RateCard,
  FreightMode,
  RateSide,
  ChargeTypeAccess,
  CalculatorMode,
} from '../../types/freightOps';
import { calculateAdvancedCharge } from '../../services/chargeCalculator';

interface RatesAndCalculatorPanelProps {
  onUseRateForJob?: (rate: RateCard, calculatedTotal: number, formulaText: string) => void;
}

const MODE_META: Record<FreightMode, { label: string; icon: React.ReactNode; color: string }> = {
  inland: { label: 'Inland', icon: <Truck className="w-3.5 h-3.5" />, color: 'text-amber-300 border-amber-500/30 bg-amber-500/10' },
  ocean: { label: 'Ocean', icon: <Ship className="w-3.5 h-3.5" />, color: 'text-cyan-300 border-cyan-500/30 bg-cyan-500/10' },
  air: { label: 'Air', icon: <Plane className="w-3.5 h-3.5" />, color: 'text-sky-300 border-sky-500/30 bg-sky-500/10' },
  clearing: { label: 'Clearing', icon: <FileCheck className="w-3.5 h-3.5" />, color: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10' },
};

const SIDE_LABELS: Record<RateSide, string> = {
  buy_carrier: 'Buy · Carrier',
  buy_agent: 'Buy · Agent',
  sell_general: 'Sell · General',
  sell_customer: 'Sell · Customer',
};

const ACCESS_LABELS: Record<ChargeTypeAccess, { label: string; style: string }> = {
  both: { label: 'Sales + Cost', style: 'text-slate-200 bg-slate-800 border-white/10' },
  receivable_only: { label: 'Receivable Only', style: 'text-emerald-300 bg-emerald-950/60 border-emerald-500/30' },
  payable_only: { label: 'Payable Only', style: 'text-amber-300 bg-amber-950/60 border-amber-500/30' },
};

export const RatesAndCalculatorPanel: React.FC<RatesAndCalculatorPanelProps> = ({
  onUseRateForJob,
}) => {
  const [rates, setRates] = useState<RateCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [modeFilter, setModeFilter] = useState<FreightMode | 'all'>('all');
  const [search, setSearch] = useState('');
  const [dateField, setDateField] = useState<'register' | 'value'>('register');
  const [fromDate, setFromDate] = useState('');
  const [selectedRateId, setSelectedRateId] = useState<string>('');
  const [preserveSellPrice, setPreserveSellPrice] = useState(true);
  const [editBuyDraft, setEditBuyDraft] = useState<string>('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [copiedFormula, setCopiedFormula] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Calculator inputs
  const [calcQuantity, setCalcQuantity] = useState<string>('24');
  const [calcBaseValue, setCalcBaseValue] = useState<string>('45000');

  // New rate form
  const [newName, setNewName] = useState('');
  const [newMode, setNewMode] = useState<FreightMode>('inland');
  const [newSide, setNewSide] = useState<RateSide>('sell_general');
  const [newAccess, setNewAccess] = useState<ChargeTypeAccess>('both');
  const [newPartner, setNewPartner] = useState('');
  const [newOrigin, setNewOrigin] = useState('Mombasa Port');
  const [newDest, setNewDest] = useState('Kampala ICD');
  const [newBuy, setNewBuy] = useState('2200');
  const [newSell, setNewSell] = useState('2600');
  const [newCalcMode, setNewCalcMode] = useState<CalculatorMode>('fixed_plus_weight');
  const [newFixed, setNewFixed] = useState('1900');
  const [newUnitRate, setNewUnitRate] = useState('25');
  const [newUnitLabel, setNewUnitLabel] = useState<'kg' | 'ton' | 'cbm' | 'container'>('ton');

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 3500);
  };

  const fetchRates = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (modeFilter !== 'all') params.set('mode', modeFilter);
      if (search.trim()) params.set('search', search.trim());
      if (fromDate) {
        params.set('dateField', dateField);
        params.set('from', fromDate);
      }
      const res = await fetch(`/api/rates?${params.toString()}`);
      const data = await res.json();
      const list: RateCard[] = Array.isArray(data.rates) ? data.rates : [];
      setRates(list);
      if (list.length > 0 && (!selectedRateId || !list.some(r => r.id === selectedRateId))) {
        setSelectedRateId(list[0].id);
        setEditBuyDraft(String(list[0].buyCost));
      }
    } catch {
      notify('Unable to load rate cards from server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeFilter, dateField, fromDate]);

  const visibleRates = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rates;
    return rates.filter(
      r =>
        r.name.toLowerCase().includes(q) ||
        r.partnerName.toLowerCase().includes(q) ||
        r.origin.toLowerCase().includes(q) ||
        r.destination.toLowerCase().includes(q) ||
        r.corridor.toLowerCase().includes(q)
    );
  }, [rates, search]);

  const selectedRate = useMemo(
    () => rates.find(r => r.id === selectedRateId) || visibleRates[0] || null,
    [rates, visibleRates, selectedRateId]
  );

  useEffect(() => {
    if (selectedRate) {
      setEditBuyDraft(String(selectedRate.buyCost));
      if (selectedRate.unitLabel === 'kg') setCalcQuantity('250');
      else if (selectedRate.unitLabel === 'container') setCalcQuantity('3');
      else setCalcQuantity('24');
    }
  }, [selectedRate?.id]);

  const calcResult = useMemo(() => {
    if (!selectedRate) return null;
    return calculateAdvancedCharge({
      mode: selectedRate.calculatorMode,
      fixedAmount: selectedRate.fixedAmount,
      unitRate: selectedRate.unitRate,
      quantity: Number(calcQuantity) || 0,
      unitLabel: selectedRate.unitLabel || 'ton',
      tiers: selectedRate.tiers,
      baseValue: Number(calcBaseValue) || 0,
      percentageTiers: selectedRate.percentageTiers,
      percentageBasis: selectedRate.percentageBasis,
      currency: selectedRate.currency,
    });
  }, [selectedRate, calcQuantity, calcBaseValue]);

  const handleUpdateBuyCost = async () => {
    if (!selectedRate) return;
    const buyVal = Number(editBuyDraft);
    if (!Number.isFinite(buyVal) || buyVal < 0) return;
    setSavingId(selectedRate.id);
    try {
      const res = await fetch(`/api/rates/${selectedRate.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyCost: buyVal,
          preserveSellPrice,
        }),
      });
      const data = await res.json();
      if (res.ok && data.rate) {
        setRates(prev => prev.map(r => (r.id === data.rate.id ? data.rate : r)));
        notify(
          preserveSellPrice
            ? `Buy cost updated to ${data.rate.currency} ${data.rate.buyCost}. Sell price kept at ${data.rate.sellPrice}; markup recalculated to ${data.rate.markupPercent}%.`
            : `Updated buy cost & adjusted sell price to ${data.rate.currency} ${data.rate.sellPrice}.`
        );
      } else {
        notify(data.error || 'Could not update rate.');
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateRate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const res = await fetch('/api/rates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          mode: newMode,
          side: newSide,
          chargeTypeAccess: newAccess,
          partnerName: newPartner.trim() || 'MAXIMUS Network Carrier',
          origin: newOrigin.trim(),
          destination: newDest.trim(),
          currency: 'USD',
          buyCost: Number(newBuy) || 0,
          sellPrice: Number(newSell) || 0,
          calculatorMode: newCalcMode,
          fixedAmount: Number(newFixed) || 0,
          unitRate: Number(newUnitRate) || 0,
          unitLabel: newUnitLabel,
          tiers:
            newCalcMode === 'tiered_breaks'
              ? [
                  { min: 0, max: 100, rate: Number(newUnitRate) || 3 },
                  { min: 101, max: 300, rate: Math.max(0.5, (Number(newUnitRate) || 3) * 0.85) },
                  { min: 301, max: null, rate: Math.max(0.5, (Number(newUnitRate) || 3) * 0.72) },
                ]
              : undefined,
          percentageBasis: newCalcMode === 'percentage' ? 'cargo_value' : undefined,
          percentageTiers:
            newCalcMode === 'percentage'
              ? [
                  { min: 0, max: 25000, rate: 1.5 },
                  { min: 25001, max: null, rate: 1.0 },
                ]
              : undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.rate) {
        setRates(prev => [data.rate, ...prev]);
        setSelectedRateId(data.rate.id);
        setShowAddForm(false);
        setNewName('');
        setNewPartner('');
        notify(`Rate card "${data.rate.name}" saved.`);
      }
    } catch {
      notify('Failed to create rate card.');
    }
  };

  const handleDeleteRate = async (id: string) => {
    const res = await fetch(`/api/rates/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setRates(prev => prev.filter(r => r.id !== id));
      if (selectedRateId === id) setSelectedRateId('');
      notify('Rate card deleted.');
    }
  };

  const handleCopyFormula = () => {
    if (!calcResult || !selectedRate) return;
    const text = `${selectedRate.name}\nCalculation: ${calcResult.formulaText}\n${calcResult.breakdownLines.join('\n')}`;
    navigator.clipboard?.writeText(text);
    setCopiedFormula(true);
    setTimeout(() => setCopiedFormula(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-extrabold text-white tracking-tight">
            Rates Management & Advanced Charge Calculators
          </h3>
          <p className="text-xs text-slate-400">
            Centralized buying & selling tariffs for Inland, Ocean, Air, and Clearing — with markup preservation and printable formulas.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm(v => !v)}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#C9A86A] to-[#a88748] text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{showAddForm ? 'Close Form' : 'New Rate Card'}</span>
        </button>
      </div>

      {feedback && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs font-medium">
          {feedback}
        </div>
      )}

      {/* New Rate Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateRate}
          className="p-5 rounded-2xl bg-[#0E1E33] border border-[#C9A86A]/40 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs"
        >
          <div className="sm:col-span-2">
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Rate Name</label>
            <input
              required
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="e.g. Mombasa CFS → Kampala ICD 20ft"
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white"
            />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Mode</label>
            <select value={newMode} onChange={e => setNewMode(e.target.value as FreightMode)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white">
              <option value="inland">Inland Haulage</option>
              <option value="ocean">Ocean Freight</option>
              <option value="air">Air Cargo</option>
              <option value="clearing">Customs Clearing</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Rate Side</label>
            <select value={newSide} onChange={e => setNewSide(e.target.value as RateSide)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white">
              <option value="buy_carrier">Buy · Carrier</option>
              <option value="buy_agent">Buy · Agent</option>
              <option value="sell_general">Sell · General</option>
              <option value="sell_customer">Sell · Customer</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Origin</label>
            <input value={newOrigin} onChange={e => setNewOrigin(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Destination</label>
            <input value={newDest} onChange={e => setNewDest(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Carrier / Agent</label>
            <input value={newPartner} onChange={e => setNewPartner(e.target.value)} placeholder="Partner company" className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Charge Permission</label>
            <select value={newAccess} onChange={e => setNewAccess(e.target.value as ChargeTypeAccess)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white">
              <option value="both">Sales + Cost</option>
              <option value="receivable_only">Receivable Only</option>
              <option value="payable_only">Payable Only</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Buy Cost (USD)</label>
            <input type="number" step="0.01" value={newBuy} onChange={e => setNewBuy(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Sell Price (USD)</label>
            <input type="number" step="0.01" value={newSell} onChange={e => setNewSell(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Calculator Mode</label>
            <select value={newCalcMode} onChange={e => setNewCalcMode(e.target.value as CalculatorMode)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white">
              <option value="fixed_plus_weight">Fixed + Weight</option>
              <option value="tiered_breaks">Flexible Tiered Breaks</option>
              <option value="percentage">Percentage of Value</option>
            </select>
          </div>
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Fixed / Base</label>
              <input type="number" value={newFixed} onChange={e => setNewFixed(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Unit Rate</label>
              <input type="number" step="0.01" value={newUnitRate} onChange={e => setNewUnitRate(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white" />
            </div>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Unit</label>
            <select value={newUnitLabel} onChange={e => setNewUnitLabel(e.target.value as any)} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white">
              <option value="ton">ton</option>
              <option value="kg">kg</option>
              <option value="cbm">cbm</option>
              <option value="container">container</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-3 flex items-end justify-end">
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer">
              Save Rate Card
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar with Register Date vs Value Date toggle */}
      <div className="flex flex-wrap items-center gap-2.5 p-3 rounded-2xl bg-[#0E1E33] border border-white/10">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search route, port, carrier..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-white/10 text-xs text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1">
          {(['all', 'inland', 'ocean', 'air', 'clearing'] as const).map(m => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                modeFilter === m
                  ? 'bg-[#C9A86A] text-slate-950'
                  : 'bg-slate-900 text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {m === 'all' ? 'All Modes' : MODE_META[m].label}
            </button>
          ))}
        </div>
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

      {/* Main Split: Rate List + Live Calculator & Markup Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Rate Cards */}
        <div className="lg:col-span-7 space-y-2.5">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-[#0E1E33] rounded-2xl border border-white/10">
              Loading centralized tariffs...
            </div>
          ) : visibleRates.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-[#0E1E33] rounded-2xl border border-white/10">
              No rate cards match your filter.
            </div>
          ) : (
            visibleRates.map(rate => {
              const isSelected = selectedRate?.id === rate.id;
              const meta = MODE_META[rate.mode];
              const access = ACCESS_LABELS[rate.chargeTypeAccess];
              return (
                <button
                  key={rate.id}
                  type="button"
                  onClick={() => setSelectedRateId(rate.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#132944] border-[#C9A86A] shadow-lg shadow-[#C9A86A]/10'
                      : 'bg-[#0E1E33] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-bold ${meta.color}`}>
                          {meta.icon}
                          {meta.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-lg bg-slate-900 border border-white/10 text-[10px] text-slate-300 font-semibold">
                          {SIDE_LABELS[rate.side]}
                        </span>
                        <span className={`px-2 py-0.5 rounded-lg border text-[10px] font-semibold ${access.style}`}>
                          {access.label}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-white">{rate.name}</h4>
                      <p className="text-[11px] text-slate-400">
                        {rate.partnerName} · {rate.origin} → {rate.destination} · Valid to {rate.validUntil}
                      </p>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[10px] text-slate-400">Buy → Sell ({rate.currency})</div>
                      <div className="text-sm font-black text-white">
                        {rate.buyCost.toLocaleString()} → <span className="text-[#C9A86A]">{rate.sellPrice.toLocaleString()}</span>
                      </div>
                      <div className={`text-[11px] font-bold ${rate.marginAmount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        Markup {rate.markupPercent}% ({rate.marginAmount >= 0 ? '+' : ''}{rate.marginAmount.toLocaleString()})
                      </div>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Advanced Charge Calculator & Markup Preservation */}
        <div className="lg:col-span-5">
          {selectedRate ? (
            <div className="p-5 rounded-2xl bg-[#0E1E33] border border-[#C9A86A]/40 space-y-4 sticky top-24">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#C9A86A] uppercase tracking-wider">
                    <Calculator className="w-3.5 h-3.5" />
                    <span>Live Charge Calculator</span>
                  </div>
                  <h4 className="text-sm font-extrabold text-white mt-0.5">{selectedRate.name}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteRate(selectedRate.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                  title="Delete rate card"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Calculator Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {selectedRate.calculatorMode === 'percentage' ? (
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Cargo / Freight Value ({selectedRate.currency})
                    </label>
                    <input
                      type="number"
                      value={calcBaseValue}
                      onChange={e => setCalcBaseValue(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white font-mono"
                    />
                  </div>
                ) : (
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                      Quantity ({selectedRate.unitLabel || 'ton'})
                    </label>
                    <input
                      type="number"
                      value={calcQuantity}
                      onChange={e => setCalcQuantity(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/10 text-white font-mono"
                    />
                  </div>
                )}
              </div>

              {/* Tier table preview when applicable */}
              {selectedRate.calculatorMode === 'tiered_breaks' && selectedRate.tiers && (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 text-[11px] space-y-1">
                  <div className="font-bold text-slate-300 mb-1">Flexible Breaks ({selectedRate.unitLabel})</div>
                  {selectedRate.tiers.map((t, i) => (
                    <div key={i} className="flex justify-between font-mono text-slate-400">
                      <span>{t.min}–{t.max ?? '+'} {selectedRate.unitLabel}</span>
                      <span className="text-white">{selectedRate.currency} {t.rate.toLocaleString()}/{selectedRate.unitLabel}</span>
                    </div>
                  ))}
                </div>
              )}

              {selectedRate.calculatorMode === 'percentage' && selectedRate.percentageTiers && (
                <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 text-[11px] space-y-1">
                  <div className="font-bold text-slate-300 mb-1">Percentage Tiers ({selectedRate.percentageBasis?.replace(/_/g, ' ')})</div>
                  {selectedRate.percentageTiers.map((t, i) => (
                    <div key={i} className="flex justify-between font-mono text-slate-400">
                      <span>{selectedRate.currency} {t.min.toLocaleString()}–{t.max ? t.max.toLocaleString() : '+'}</span>
                      <span className="text-white">{t.rate}%</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Calculated Output (Printable Formula) */}
              {calcResult && (
                <div className="p-3.5 rounded-xl bg-black/40 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-bold text-emerald-400">Calculated Total</span>
                    <span className="text-lg font-black text-white font-mono">
                      {selectedRate.currency} {calcResult.total.toLocaleString()}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-300 bg-slate-950/80 p-2 rounded-lg border border-white/5">
                    {calcResult.formulaText}
                  </div>
                  <ul className="text-[11px] text-slate-400 space-y-0.5 list-disc list-inside">
                    {calcResult.breakdownLines.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyFormula}
                      className="flex-1 py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedFormula ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedFormula ? 'Formula Copied' : 'Copy Formula'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Sell-Price Preservation Control */}
              <div className="p-3.5 rounded-xl bg-slate-950/70 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-white">Update Supplier Buy Cost</span>
                  <button
                    type="button"
                    onClick={() => setPreserveSellPrice(v => !v)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                      preserveSellPrice
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                    }`}
                  >
                    {preserveSellPrice ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    <span>{preserveSellPrice ? 'Sell Price Locked' : 'Recalc Sell Price'}</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 leading-snug">
                  When locked, changing buying cost keeps the quoted selling price intact and recalculates markup % only.
                </p>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    value={editBuyDraft}
                    onChange={e => setEditBuyDraft(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-white/10 text-xs text-white font-mono"
                  />
                  <button
                    type="button"
                    disabled={savingId === selectedRate.id}
                    onClick={handleUpdateBuyCost}
                    className="px-4 py-1.5 rounded-lg bg-[#C9A86A] hover:bg-[#d8b878] text-slate-950 text-xs font-extrabold cursor-pointer disabled:opacity-50"
                  >
                    {savingId === selectedRate.id ? 'Saving...' : 'Apply'}
                  </button>
                </div>
              </div>

              {onUseRateForJob && calcResult && (
                <button
                  type="button"
                  onClick={() => onUseRateForJob(selectedRate, calcResult.total, calcResult.formulaText)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#C9A86A] to-[#a88748] text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Use Rate in Post Cargo Job</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-2xl bg-[#0E1E33] border border-white/10 text-center text-xs text-slate-400">
              Select a rate card to launch the charge calculator.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
