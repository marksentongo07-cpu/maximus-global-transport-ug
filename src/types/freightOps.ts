export type FreightMode = 'inland' | 'ocean' | 'air' | 'clearing';
export type RateSide = 'buy_carrier' | 'buy_agent' | 'sell_general' | 'sell_customer';
export type ChargeTypeAccess = 'both' | 'receivable_only' | 'payable_only';
export type CalculatorMode = 'fixed_plus_weight' | 'tiered_breaks' | 'percentage';

export interface TierBreak {
  min: number;
  max: number | null;
  rate: number;
}

export interface RateCard {
  id: string;
  name: string;
  mode: FreightMode;
  side: RateSide;
  chargeTypeAccess: ChargeTypeAccess;
  partnerName: string;
  customerName?: string;
  corridor: string;
  origin: string;
  destination: string;
  containerOrUnit: string;
  currency: 'USD' | 'UGX' | 'KES';
  buyCost: number;
  sellPrice: number;
  markupPercent: number;
  marginAmount: number;
  calculatorMode: CalculatorMode;
  fixedAmount?: number;
  unitRate?: number;
  unitLabel?: 'kg' | 'ton' | 'cbm' | 'container';
  tiers?: TierBreak[];
  percentageBasis?: 'freight_value' | 'cargo_value' | 'base_charge';
  percentageTiers?: TierBreak[];
  validUntil: string;
  registerDate: string;
  valueDate: string;
  updatedAt: string;
  notes?: string;
}

export type DocAiType =
  | 'BL'
  | 'AWB'
  | 'AP_INVOICE'
  | 'BOOKING_CONFIRMATION'
  | 'EMAIL_QUOTE';

export interface ExtractedChargeLine {
  description: string;
  amount: number;
  currency: string;
  unit?: string;
  containerRef?: string;
}

export interface VendorCandidate {
  name: string;
  confidence: number;
  source: string;
}

export interface DocumentAiResult {
  documentType: DocAiType;
  summary: string;
  confidence: number;
  shipper?: string;
  consignee?: string;
  partnerName?: string;
  referenceNumber?: string;
  vesselOrFlight?: string;
  voyageNumber?: string;
  shippingLine?: string;
  etd?: string;
  eta?: string;
  cutoffDate?: string;
  origin?: string;
  destination?: string;
  containerNumbers: string[];
  cargoDescription?: string;
  weightKg?: number;
  volumeCbm?: number;
  totalAmount?: number;
  currency?: string;
  chargeLines: ExtractedChargeLine[];
  vendorCandidates: VendorCandidate[];
  warnings: string[];
  matchedJobId?: string;
}

export interface ThreadTriageAction {
  id: string;
  type: 'create_job' | 'update_booking' | 'add_cost_line' | 'create_pod_task' | 'flag_dispute';
  title: string;
  detail: string;
  sourceSnippet: string;
  suggestedValue?: string;
  amount?: number;
  currency?: string;
  containerRef?: string;
}

export interface ThreadTriageResult {
  summary: string;
  sentiment: 'Calm' | 'Urgent' | 'Risk';
  sentimentReason: string;
  suggestedJobId?: string;
  suggestedJobReason?: string;
  bookingDetails?: {
    bookingNumber?: string;
    shippingLine?: string;
    vessel?: string;
    voyage?: string;
    etd?: string;
    cutoffDate?: string;
    origin?: string;
    destination?: string;
  };
  extractedCharges: ExtractedChargeLine[];
  recommendedActions: ThreadTriageAction[];
}

export type AuditActorType = 'system_ai' | 'user';

export interface AuditLogEntry {
  id: string;
  actorType: AuditActorType;
  actorName: string;
  category: 'rate' | 'document_ai' | 'inbox_ai' | 'transshipment' | 'workflow' | 'ap_variance' | 'job';
  action: string;
  detail: string;
  entityRef?: string;
  registerDate: string;
  valueDate: string;
  createdAt: string;
}

export interface TransshipmentLeg {
  id: string;
  jobId: string;
  sequence: number;
  mode: 'ocean' | 'inland' | 'air' | 'border';
  fromLocation: string;
  toLocation: string;
  carrierName: string;
  vesselOrPlate: string;
  etd: string;
  eta: string;
  status: 'planned' | 'in_transit' | 'arrived' | 'cleared';
  autoSyncFromCarrier: boolean;
  lastCarrierEvent?: string;
  updatedAt: string;
}

export interface WorkflowRule {
  id: string;
  name: string;
  triggerType: 'pod_email_received' | 'quote_charge_threshold' | 'booking_etd_changed' | 'ap_variance_detected';
  conditionSummary: string;
  actionSummary: string;
  thresholdAmount?: number;
  enabled: boolean;
  lastTriggeredAt?: string;
}

export interface WorkflowInstance {
  id: string;
  ruleId: string;
  ruleName: string;
  entityRef: string;
  status: 'awaiting_approval' | 'completed' | 'dismissed';
  summary: string;
  createdAt: string;
}

export interface ApVarianceRecord {
  id: string;
  invoiceRef: string;
  partnerName: string;
  jobId?: string;
  agreedAmount: number;
  billedAmount: number;
  varianceAmount: number;
  currency: string;
  status: 'open_review' | 'approved' | 'disputed';
  registerDate: string;
  valueDate: string;
  notes?: string;
}
