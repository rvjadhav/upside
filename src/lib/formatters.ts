import type { SecularPillar } from '../types/upside';

export function formatCurrency(value: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCompactCurrency(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(1)}K`;
  }
  return formatCurrency(value, 0);
}

export function formatMarketCap(billions: number): string {
  if (billions >= 1000) {
    return `$${(billions / 1000).toFixed(2)}T`;
  }
  return `$${billions.toFixed(1)}B`;
}

export function formatSignedPct(value: number, decimals = 1): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatFlowMillions(millions: number): string {
  const abs = Math.abs(millions);
  const sign = millions > 0 ? '+' : millions < 0 ? '-' : '';
  if (abs >= 1000) {
    return `${sign}$${(abs / 1000).toFixed(2)}B`;
  }
  return `${sign}$${abs.toFixed(0)}M`;
}

export const PILLAR_COLORS: Record<SecularPillar, string> = {
  'AI Silicon & Foundry': 'var(--pillar-silicon)',
  'Custom & Optical Infra': 'var(--pillar-optical)',
  'Consumer & Emerging Ecosystems': 'var(--pillar-ecosystem)',
  'Physical AI & Orbital': 'var(--pillar-physical)',
};

export const ALL_PILLARS: SecularPillar[] = [
  'AI Silicon & Foundry',
  'Custom & Optical Infra',
  'Consumer & Emerging Ecosystems',
  'Physical AI & Orbital',
];
