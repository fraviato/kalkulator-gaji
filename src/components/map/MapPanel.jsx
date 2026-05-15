import React, { useState } from 'react';
import IndonesiaMap from './IndonesiaMap';

const MapPanel = ({ selectedProvinceId, onProvinceClick, colorMap = {} }) => {
  const [mapMode, setMapMode] = useState('default');
  const [hintDismissed, setHintDismissed] = useState(false);

  const handleProvinceClick = (geoId) => {
    if (!hintDismissed && geoId) {
      setHintDismissed(true);
    }
    onProvinceClick(geoId);
  };

  return (
    <div className="w-full md:w-[480px] lg:w-[520px] h-[300px] md:h-screen md:sticky md:top-0 bg-white border-r border-neutral-200 flex flex-col relative">
      <div className="flex-1 p-4">
        <IndonesiaMap
          selectedProvinceId={selectedProvinceId}
          onProvinceClick={handleProvinceClick}
          colorMap={colorMap}
        />
      </div>

      {/* Map hint tooltip */}
      {!hintDismissed && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-sm border border-neutral-200">
            <p className="text-xs text-neutral-500">
              \uD83D\uDDFA\uFE0F Klik provinsi di peta untuk melihat profilnya
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default MapPanel;
