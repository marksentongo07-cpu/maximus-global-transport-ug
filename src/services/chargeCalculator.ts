import { CalculatorMode, TierBreak } from '../types/freightOps';

export interface ChargeCalcInput {
  mode: CalculatorMode;
  fixedAmount?: number;
  unitRate?: number;
  quantity: number;
  unitLabel?: string;
  tiers?: TierBreak[];
  baseValue?: number;
  percentageTiers?: TierBreak[];
  percentageBasis?: string;
  currency: string;
}

export interface ChargeCalcResult {
  total: number;
  formulaText: string;
  appliedTierLabel?: string;
  breakdownLines: string[];
}

export function calculateAdvancedCharge(input: ChargeCalcInput): ChargeCalcResult {
  const qty = Math.max(0, Number(input.quantity) || 0);
  const baseVal = Math.max(0, Number(input.baseValue) || 0);
  const cur = input.currency || 'USD';
  const unit = input.unitLabel || 'kg';

  if (input.mode === 'fixed_plus_weight') {
    const fixed = Math.max(0, Number(input.fixedAmount) || 0);
    const rate = Math.max(0, Number(input.unitRate) || 0);
    const variablePart = qty * rate;
    const total = round2(fixed + variablePart);
    const formulaText = `${cur} ${fixed.toLocaleString()} fixed + (${qty.toLocaleString()} ${unit} × ${cur} ${rate.toLocaleString()}/${unit}) = ${cur} ${total.toLocaleString()}`;
    return {
      total,
      formulaText,
      breakdownLines: [
        `Fixed Handling / Base Fee: ${cur} ${fixed.toLocaleString()}`,
        `Variable Charge (${qty.toLocaleString()} ${unit} × ${cur} ${rate.toLocaleString()}): ${cur} ${round2(variablePart).toLocaleString()}`,
      ],
    };
  }

  if (input.mode === 'tiered_breaks') {
    const tiers = (input.tiers || []).slice().sort((a, b) => a.min - b.min);
    const matched = tiers.find(t => qty >= t.min && (t.max === null || qty <= t.max)) || tiers[tiers.length - 1];
    if (!matched) {
      return {
        total: 0,
        formulaText: 'No tiered break configured',
        breakdownLines: [],
      };
    }
    const tierRange = matched.max === null ? `${matched.min}+ ${unit}` : `${matched.min}–${matched.max} ${unit}`;
    const total = round2(qty * matched.rate);
    const formulaText = `${qty.toLocaleString()} ${unit} in break [${tierRange}] × ${cur} ${matched.rate.toLocaleString()}/${unit} = ${cur} ${total.toLocaleString()}`;
    return {
      total,
      appliedTierLabel: tierRange,
      formulaText,
      breakdownLines: [
        `Matched Volume/Weight Break: ${tierRange}`,
        `Unit Rate Applied: ${cur} ${matched.rate.toLocaleString()} per ${unit}`,
        `Extended Total (${qty.toLocaleString()} × ${matched.rate.toLocaleString()}): ${cur} ${total.toLocaleString()}`,
      ],
    };
  }

  // percentage mode
  const pTiers = (input.percentageTiers || []).slice().sort((a, b) => a.min - b.min);
  const matched = pTiers.find(t => baseVal >= t.min && (t.max === null || baseVal <= t.max)) || pTiers[pTiers.length - 1];
  const pct = matched ? matched.rate : Math.max(0, Number(input.unitRate) || 0);
  const basisLabel = (input.percentageBasis || 'cargo_value').replace(/_/g, ' ');
  const rangeLabel = matched
    ? matched.max === null
      ? `${cur} ${matched.min.toLocaleString()}+`
      : `${cur} ${matched.min.toLocaleString()}–${matched.max.toLocaleString()}`
    : 'Flat %';
  const total = round2((baseVal * pct) / 100);
  const formulaText = `${pct}% of ${basisLabel} (${cur} ${baseVal.toLocaleString()}, range [${rangeLabel}]) = ${cur} ${total.toLocaleString()}`;
  return {
    total,
    appliedTierLabel: rangeLabel,
    formulaText,
    breakdownLines: [
      `Calculation Basis (${basisLabel}): ${cur} ${baseVal.toLocaleString()}`,
      `Applicable Value Range: ${rangeLabel}`,
      `Percentage Rate: ${pct}%`,
      `Calculated Charge: ${cur} ${total.toLocaleString()}`,
    ],
  };
}

export function recalculateWithPreservedSell(buyCost: number, currentSellPrice: number, preserveSellPrice: boolean, fallbackMarkupPct?: number) {
  const safeBuy = Math.max(0, Number(buyCost) || 0);
  let sell = Math.max(0, Number(currentSellPrice) || 0);
  if (!preserveSellPrice && typeof fallbackMarkupPct === 'number') {
    sell = round2(safeBuy * (1 + fallbackMarkupPct / 100));
  }
  const marginAmount = round2(sell - safeBuy);
  const markupPercent = safeBuy > 0 ? round2((marginAmount / safeBuy) * 100) : 0;
  return {
    buyCost: round2(safeBuy),
    sellPrice: round2(sell),
    marginAmount,
    markupPercent,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
