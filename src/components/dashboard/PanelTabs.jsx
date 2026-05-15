import React from 'react';
import { TABS } from '../../constants/copy';

const PanelTabs = ({ activeTab, onTabChange }) => {
  const tabs = [
    { key: 'compare', label: TABS.compare },
    { key: 'province', label: TABS.province },
    { key: 'gap', label: TABS.gap },
  ];

  return (
    <div className="flex border-b border-neutral-200 bg-white sticky top-0 z-10">
      {tabs.map(tab => (
        <button
          key={tab.key}
          onClick={() => onTabChange(tab.key)}
          className={`px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === tab.key
              ? 'text-brand-primary border-b-2 border-brand-primary'
              : 'text-neutral-500 hover:text-neutral-700'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default PanelTabs;
