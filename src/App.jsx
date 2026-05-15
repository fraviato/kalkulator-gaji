import React, { useState } from 'react';
import { DataProvider } from './context/ProvinceContext';
import Layout from './components/layout/Layout';
import MapPanel from './components/map/MapPanel';
import DashboardPanel from './components/dashboard/DashboardPanel';
import FAQ from './components/faq/FAQ';
import { UI, SUMBER_DATA } from './constants/copy';

function App() {
  const [selectedProvinceId, setSelectedProvinceId] = useState('');
  const [showFAQ, setShowFAQ] = useState(false);
  const [showSumberData, setShowSumberData] = useState(false);

  const handleProvinceClick = (geoId) => {
    setSelectedProvinceId(geoId);
  };

  return (
    <DataProvider>
      <Layout onOpenFAQ={() => setShowFAQ(true)} onOpenSumberData={() => setShowSumberData(true)}>
        <MapPanel
          selectedProvinceId={selectedProvinceId}
          onProvinceClick={handleProvinceClick}
        />
        <DashboardPanel
          selectedProvinceId={selectedProvinceId}
          onProvinceChange={handleProvinceClick}
        />
      </Layout>

      {showFAQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">FAQ</h2>
              <button onClick={() => setShowFAQ(false)} className="text-neutral-400 hover:text-neutral-600">✕</button>
            </div>
            <FAQ />
          </div>
        </div>
      )}

      {showSumberData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">{UI.sumberDataModal.title}</h2>
              <button onClick={() => setShowSumberData(false)} className="text-neutral-400 hover:text-neutral-600">✕</button>
            </div>
            <p className="text-sm text-neutral-600 mb-4">{UI.sumberDataModal.intro}</p>
            <div className="space-y-4">
              {SUMBER_DATA.map((item, i) => (
                <div key={i} className="border-b border-neutral-100 pb-3">
                  <p className="text-sm font-medium text-neutral-800">{item.label}</p>
                  <p className="text-sm text-neutral-600">{item.source} — {item.year}</p>
                  {item.note && <p className="text-xs text-neutral-400 italic">{item.note}</p>}
                  <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-primary hover:underline">
                    {item.urlLabel}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DataProvider>
  );
}

export default App;
