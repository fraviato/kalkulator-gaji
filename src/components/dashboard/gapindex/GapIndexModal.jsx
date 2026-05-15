import React from 'react';
import { GapBar } from './GapBar';

const GapIndexModal = ({ provinces, maxGapPct, onClose, onProvinceClick }) => {
  const excludedCount = 38 - provinces.length;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Semua provinsi — Gap Index</h3>
          <button onClick={onClose} className="text-neutral-400 hover:text-neutral-600 text-xl">&times;</button>
        </div>

        <div className="space-y-1">
          {provinces.map((province, index) => (
            <GapBar
              key={province.geo_id}
              province={province}
              rank={index + 1}
              maxGapPct={maxGapPct}
              onClick={(geoId) => {
                onProvinceClick(geoId);
                onClose();
              }}
            />
          ))}
        </div>

        {excludedCount > 0 && (
          <p className="text-sm text-neutral-400 mt-4 text-center">
            {excludedCount} provinsi tidak ditampilkan karena data rata-rata upah belum tersedia.
          </p>
        )}
      </div>
    </div>
  );
};

export default GapIndexModal;
