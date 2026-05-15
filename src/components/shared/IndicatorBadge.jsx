import React from 'react';
import { INDICATORS } from '../../constants/copy';

const TIER_STYLES = {
  bagus:    'bg-tier-bagus_bg text-tier-bagus',
  lumayan:  'bg-tier-lumayan_bg text-tier-lumayan',
  paspasan: 'bg-tier-paspasan_bg text-tier-paspasan',
  berat:    'bg-tier-berat_bg text-tier-berat',
  null:     'bg-neutral-100 text-neutral-400 italic',
};

const IndicatorBadge = ({ label, tier }) => {
  const tierKey = tier || 'null';
  const tierLabel = INDICATORS.tiers[tierKey] || INDICATORS.tiers.null;

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-neutral-500">{label}</span>
      <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${TIER_STYLES[tierKey]}`}>
        {tierLabel}
      </span>
    </div>
  );
};

export default IndicatorBadge;
