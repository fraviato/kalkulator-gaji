import React from 'react';
import { PROVINCE_CARD } from '../../constants/copy';

const MetricRow = ({ label, value, unit, sourceCitation, nullMessage, yearCaveat }) => {
  const isNull = value === null || value === undefined;

  return (
    <div className="flex flex-col gap-1 py-3 border-b border-neutral-100 last:border-0">
      <span className="text-sm font-medium text-neutral-700">{label}</span>
      {isNull ? (
        <span className="text-sm text-neutral-400 italic">{nullMessage || PROVINCE_CARD.nullMetric}</span>
      ) : (
        <>
          <span className="text-2xl font-bold text-neutral-900 font-mono">{value}</span>
          {unit && <span className="text-xs text-neutral-500">{unit}</span>}
          {sourceCitation && (
            <span className="text-xs text-neutral-500">[{PROVINCE_CARD.sourcePrefix} {sourceCitation}]</span>
          )}
          {yearCaveat && (
            <span className="text-xs text-neutral-400 italic">{yearCaveat}</span>
          )}
        </>
      )}
    </div>
  );
};

export default MetricRow;
