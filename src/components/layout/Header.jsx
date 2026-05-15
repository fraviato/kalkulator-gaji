import React from 'react';
import { HEADER, FOOTER } from '../../constants/copy';

const Header = ({ onOpenFAQ, onOpenSumberData }) => {
  return (
    <header className="flex items-center justify-between px-6 h-12 border-b border-neutral-200 bg-white flex-shrink-0">
      {/* Left: logo + name */}
      <div className="flex items-center gap-2">
        <div className="bg-brand-primary p-1.5 rounded-lg">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <span className="text-sm font-bold text-neutral-900">{HEADER.appName}</span>
      </div>

      {/* Right: nav links */}
      <nav className="flex items-center gap-5">
        <button onClick={onOpenFAQ} className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors">
          {FOOTER.faq}
        </button>
        <button onClick={onOpenFAQ} className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors">
          {FOOTER.metodologi}
        </button>
        <button onClick={onOpenSumberData} className="text-xs text-neutral-500 hover:text-neutral-800 transition-colors">
          {FOOTER.sumberData}
        </button>
      </nav>
    </header>
  );
};

export default Header;
