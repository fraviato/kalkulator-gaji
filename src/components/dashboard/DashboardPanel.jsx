import React, { useState } from 'react';
import PanelTabs from './PanelTabs';
import ProvinceTab from './province/ProvinceTab';
import CompareTab from './compare/CompareTab';
import GapIndexTab from './gapindex/GapIndexTab';

const DashboardPanel = ({ selectedProvinceId, onProvinceChange }) => {
  const [activeTab, setActiveTab] = useState('compare');

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleProvinceSelect = (geoId) => {
    onProvinceChange(geoId);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-neutral-50">
      <PanelTabs activeTab={activeTab} onTabChange={handleTabChange} />
      <div className="flex-1 overflow-y-auto dashboard-scroll p-6">
        {activeTab === 'province' && (
          <ProvinceTab
            provinceId={selectedProvinceId}
          />
        )}
        {activeTab === 'compare' && (
          <CompareTab
            selectedProvinceId={selectedProvinceId}
            onProvinceChange={onProvinceChange}
          />
        )}
        {activeTab === 'gap' && (
          <GapIndexTab
            onProvinceClick={handleProvinceSelect}
          />
        )}
      </div>
    </div>
  );
};

export default DashboardPanel;
