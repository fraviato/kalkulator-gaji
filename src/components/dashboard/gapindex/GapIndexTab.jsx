import React, { useState } from 'react';
import { useProvinceData } from '../../../context/ProvinceContext';
import { GAP_INDEX } from '../../../constants/copy';
import { GapBar } from './GapBar';
import GapIndexModal from './GapIndexModal';

const GapIndexTab = ({ onProvinceClick }) => {
  const { provinces } = useProvinceData();
  const [showModal, setShowModal] = useState(false);

  const validProvinces = provinces
    .filter(p => p.derived?.upah_gap_pct !== null && p.derived?.upah_gap_pct > 0)
    .sort((a, b) => b.derived.upah_gap_pct - a.derived.upah_gap_pct);

  const maxGapPct = validProvinces.length > 0 ? validProvinces[0].derived.upah_gap_pct : 1;

  const top5 = validProvinces.slice(0, 5);
  const bottom5 = validProvinces.slice(-5).reverse();

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-neutral-800">{GAP_INDEX.title}</h2>
        <p className="text-sm text-neutral-500 mt-1">{GAP_INDEX.subtitle}</p>
        <p className="text-xs text-neutral-400 mt-2">{GAP_INDEX.explanation}</p>
      </div>

      {validProvinces.length === 0 ? (
        <div className="text-center py-16 text-neutral-400">{GAP_INDEX.emptyState}</div>
      ) : (
        <>
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-500">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-neutral-300" />
              <span>{GAP_INDEX.legend.ump}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-brand-primary" />
              <span>{GAP_INDEX.legend.gap}</span>
            </div>
          </div>

          {/* Two columns */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left — top 5 */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-tier-bagus" />
                <h3 className="text-sm font-semibold text-neutral-700">
                  Pasar kerja paling kompetitif
                </h3>
              </div>
              <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-sm">
                {top5.map((p, i) => (
                  <GapBar
                    key={p.geo_id}
                    province={p}
                    rank={i + 1}
                    maxGapPct={maxGapPct}
                    onClick={onProvinceClick}
                  />
                ))}
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="text-xs text-brand-primary hover:underline text-left mt-1"
              >
                Lihat semua provinsi →
              </button>
            </div>

            {/* Right — bottom 5 */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-tier-paspasan" />
                <h3 className="text-sm font-semibold text-neutral-700">
                  Masih di sekitar batas minimum
                </h3>
              </div>
              <div className="bg-white rounded-xl border border-neutral-200 p-4 shadow-sm">
                {bottom5.map((p, i) => (
                  <GapBar
                    key={p.geo_id}
                    province={p}
                    rank={validProvinces.length - 4 + i}
                    maxGapPct={maxGapPct}
                    onClick={onProvinceClick}
                  />
                ))}
              </div>
              <button
                onClick={() => setShowModal(true)}
                className="text-xs text-brand-primary hover:underline text-left mt-1"
              >
                Lihat semua provinsi →
              </button>
            </div>
          </div>

          {/* Disclaimer */}
          <p className="text-xs text-neutral-400 italic">{GAP_INDEX.disclaimer}</p>
        </>
      )}

      {showModal && (
        <GapIndexModal
          provinces={validProvinces}
          maxGapPct={maxGapPct}
          onClose={() => setShowModal(false)}
          onProvinceClick={onProvinceClick}
        />
      )}
    </div>
  );
};

export default GapIndexTab;
