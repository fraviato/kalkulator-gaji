import React from 'react';
import { GAP_INDEX } from '../../../constants/copy';
import { computeGapIndexTier, formatNumber } from '../../../utils/calculations';

export const GapBar = ({ province, rank, maxGapPct, onClick }) => {
  const gapPct = province.derived?.upah_gap_pct;
  const tier = computeGapIndexTier(gapPct);

  if (tier === 'anomaly' || gapPct === null || gapPct === undefined) return null;

  const gapWidth = maxGapPct > 0 ? (gapPct / maxGapPct) * 60 : 0;

  const tierTextColor = {
    kompetitif: 'text-tier-bagus',
    moderat: 'text-tier-lumayan',
    minimum: 'text-tier-paspasan',
  }[tier] || 'text-neutral-500';

  const tierLabel = GAP_INDEX.tierLabels[tier] || '';

  return (
    <div
      className="cursor-pointer hover:bg-neutral-50 rounded-xl p-3 transition-colors"
      onClick={() => onClick(province.geo_id)}
    >
      {/* Row 1: name + description */}
      <div className="flex items-start justify-between gap-4 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400 w-4 text-right flex-shrink-0">{rank}</span>
          <span className="text-sm font-medium text-neutral-800">{province.name}</span>
        </div>
        <span className={`text-xs font-medium text-right flex-shrink-0 max-w-[120px] leading-tight line-clamp-2 ${tierTextColor}`}>
          {tierLabel}
        </span>
      </div>

      {/* Row 2: bar + percentage */}
      <div className="flex items-center gap-3 pl-6">
        <div className="flex-1 h-3 bg-neutral-100 rounded-full overflow-hidden relative">
          <div
            className="absolute left-0 top-0 h-full bg-neutral-300 rounded-full"
            style={{ width: '40%' }}
          />
          <div
            className="absolute top-0 h-full bg-brand-primary rounded-full transition-all duration-500"
            style={{ left: '40%', width: `${gapWidth}%` }}
          />
        </div>
        <span className="text-xs font-mono text-neutral-600 w-14 text-right flex-shrink-0">
          {gapPct.toFixed(1)}%
        </span>
      </div>

      {/* Row 3: bar labels */}
      <div className="flex items-center gap-3 pl-6 mt-0.5">
        <div className="flex-1 flex">
          <span className="text-xs text-neutral-400" style={{ width: '40%' }}>{GAP_INDEX.barLabels.ump}</span>
          <span className="text-xs text-neutral-400">{GAP_INDEX.barLabels.gap}</span>
        </div>
        <span className="w-14 flex-shrink-0" />
      </div>
    </div>
  );
};
