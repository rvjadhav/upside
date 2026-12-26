export type SecularPillar =
  | 'AI Silicon & Foundry'
  | 'Custom & Optical Infra'
  | 'Consumer & Emerging Ecosystems'
  | 'Physical AI & Orbital';

export type PortfolioTier = 'Core Anchor' | 'Structural Monopoly' | 'Asymmetric Multi-Bagger';

export type EarningsVerdict = 'HEIGHTENED' | 'REAFFIRMED' | 'MONITORING';

export interface ConvictionPillars {
  moat: number; // 0-100
  leadership: number; // 0-100
  tamExpansion: number; // 0-100
  revenueDurability: number; // 0-100
  valuationAsymmetry: number; // 0-100
  institutionalFlow: number; // 0-100
}

export interface ValuationMetrics {
  forwardPE: number | null;
  priceToSales: number;
  priceToFcf: number | null;
  ruleOf40: number;
  pctFrom52wHigh: number;
  high52w: number;
}

export interface GrowthProfile {
  ttmRevenueB: number;
  ttmRevGrowthPct: number;
  expectedRevCagrPct: number; // 3-5Y projected revenue CAGR
  expectedEpsCagrPct: number; // 3-5Y projected EPS/FCF CAGR
  operatingMarginPct: number;
  fcfMarginPct: number;
}

export interface UpsideTargets {
  horizonYears: number; // 4-year midpoint for 3-5Y window (2027-2030/31)
  bearTarget: number;
  baseTarget: number;
  bullTarget: number;
  analyst12mTarget: number;
  analystConsensus: string;
}

export interface LeadershipProfile {
  ceo: string;
  role: string;
  tenureYears: number;
  founderLed: boolean;
  trackRecord: string;
}

export interface EarningsCallAudit {
  quarterReported: string;
  callDate: string;
  verdict: EarningsVerdict;
  headline: string;
  keyMetrics: string[];
  guidanceShift: string;
  thesisBreakers: string[];
}

export interface PaperTrailData {
  elite50Holders: number;
  totalHolders: number;
  netEstFlowM: number;
  signalVerdict: string;
  tradeDeskScore: number | null;
}

export interface StockPick {
  rank: number;
  ticker: string;
  name: string;
  pillar: SecularPillar;
  tier: PortfolioTier;
  subSector: string;
  currentPrice: number;
  marketCapB: number;
  weightPct: number;
  convictionScore: number;
  pillars: ConvictionPillars;
  valuation: ValuationMetrics;
  growth: GrowthProfile;
  targets: UpsideTargets;
  oneLiner: string;
  whyItDeservesSpot: string;
  secularTailwind: string;
  moatDetails: string;
  competitionLandscape: string;
  tamAnalysis: string;
  leadership: LeadershipProfile;
  earningsAudit: EarningsCallAudit;
  paperTrail: PaperTrailData;
  quarterChangeNote: string;
}

export interface WatchlistCandidate {
  rank: number;
  ticker: string;
  name: string;
  pillar: SecularPillar;
  currentPrice: number;
  marketCapB: number;
  convictionScore: number;
  estBaseUpsidePct: number;
  promotionTrigger: string;
  whyOnBench: string;
  paperTrailElite50: number;
}

export interface ExitedStock {
  ticker: string;
  name: string;
  priorRank: number;
  priorWeightPct: number;
  exitPrice: number;
  exitReason: string;
  earningsCatalyst: string;
  destination: 'Watchlist' | 'Removed';
}

export interface QuarterSnapshot {
  quarterId: string; // e.g. "2026-Q4"
  label: string; // e.g. "Q4 2026"
  asOfDate: string; // YYYY-MM-DD
  horizonLabel: string; // e.g. "2027–2031 (3–5 Year)"
  isBaselineSeed?: boolean;
  macroThesisTitle: string;
  macroThesisSummary: string;
  earningsWindowSummary: string;
  methodologyNote: string;
  dataSources: string[];
  picks: StockPick[];
  watchlist: WatchlistCandidate[];
  exits: ExitedStock[];
}

export interface QuarterManifestEntry {
  quarterId: string;
  label: string;
  asOfDate: string;
  file: string;
  summary: string;
  changesCount: number;
}

export interface QuarterManifest {
  schemaVersion: number;
  latestQuarterId: string;
  lastMarketSyncUtc: string;
  quarters: QuarterManifestEntry[];
}

export type RankChangeKind = 'UP' | 'DOWN' | 'UNCHANGED' | 'NEW';

export interface StockQuarterDelta {
  ticker: string;
  name: string;
  currentRank: number;
  priorRank: number | null;
  rankDelta: number | null; // positive = climbed
  changeKind: RankChangeKind;
  currentWeightPct: number;
  priorWeightPct: number;
  weightDeltaPct: number;
  currentConviction: number;
  priorConviction: number | null;
  convictionDelta: number | null;
  currentBaseTarget: number;
  priorBaseTarget: number | null;
  targetDeltaPct: number | null;
  verdict: EarningsVerdict;
  whyChanged: string;
}

export interface QuarterDiffReport {
  currentQuarterId: string;
  priorQuarterId: string | null;
  hasComparison: boolean;
  rankMoversCount: number;
  newEntriesCount: number;
  exitsCount: number;
  weightTurnoverPct: number;
  deltas: StockQuarterDelta[];
  exits: ExitedStock[];
}
