import React from 'react';
import { formatRupiah } from '../../../utils/calculations';

function SalaryComparisonBars({ gaji, ump, khl, tanggungan }) {
  const multipliers = [1.0, 1.4, 1.75, 2.1, 2.5, 2.5];
  const pengeluaran = khl * multipliers[Math.min(tanggungan, 5)];

  const umpPct   = Math.min((gaji / ump) * 100, 100);
  const umpRatio = (gaji / ump).toFixed(2);
  const umpAbove = gaji >= ump;

  const khlPct   = Math.min((gaji / pengeluaran) * 100, 100);
  const khlRatio = Math.round((gaji / pengeluaran) * 100);
  const khlAbove = gaji >= pengeluaran;

  return (
    <div className="flex flex-col gap-3">

      {/* Bar 1 — Gaji vs UMP */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-neutral-500">Perbandingan gaji vs UMP</span>
          <span className={`text-xs font-bold ${umpAbove ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {umpRatio}x UMP
          </span>
        </div>
        <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${umpAbove ? 'bg-tier-bagus' : 'bg-tier-berat'}`}
            style={{ width: `${umpPct}%` }}
          />
        </div>
        <p className="text-xs text-neutral-400 mt-1">
          Standar UMP: {formatRupiah(ump)}
        </p>
      </div>

      {/* Bar 2 — Gaji vs KHL (total pengeluaran) */}
      <div>
        <div className="flex justify-between items-center mb-1">
          <span className="text-xs text-neutral-500">Estimasi hidup cukup</span>
          <span className={`text-xs font-bold ${khlAbove ? 'text-tier-bagus' : 'text-tier-berat'}`}>
            {khlRatio}% terpenuhi
          </span>
        </div>
        <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${khlAbove ? 'bg-tier-bagus' : 'bg-tier-berat'}`}
            style={{ width: `${khlPct}%` }}
          />
        </div>
        <p className="text-xs text-neutral-400 mt-1">
          KHL per kapita: {formatRupiah(khl)}
        </p>
      </div>

    </div>
  );
}

export default SalaryComparisonBars;
