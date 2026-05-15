import React from 'react';
import { COMPARE } from '../../constants/copy';

const MetricRowCompare = ({ label, valueA, valueB, unit, higherIsBetter = true }) => {
  const isNullA = valueA === null || valueA === undefined;
  const isNullB = valueB === null || valueB === undefined;

  let highlightA = false;
  let highlightB = false;

  if (!isNullA && !isNullB) {
    if (valueA > valueB) {
      highlightA = higherIsBetter;
      highlightB = !higherIsBetter;
    } else if (valueB > valueA) {
      highlightA = !higherIsBetter;
      highlightB = higherIsBetter;
    }
  }

  const formatValue = (val) => {
    if (val === null || val === undefined) return COMPARE.nullCell;
    if (unit === 'currency') return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
    if (unit === 'percent') return `${val}%`;
    return val;
  };

  return (
    <div className="grid grid-cols-3 gap-4 py-3 border-b border-neutral-100 last:border-0 items-center">
      <span className="text-sm font-medium text-neutral-700">{label}</span>
      <span className={`text-sm font-mono ${highlightA ? 'text-tier-bagus font-semibold' : 'text-neutral-700'}`}>
        {formatValue(valueA)}
      </span>
      <span className={`text-sm font-mono ${highlightB ? 'text-tier-bagus font-semibold' : 'text-neutral-700'}`}>
        {formatValue(valueB)}
      </span>
    </div>
  );
};

export default MetricRowCompare;
