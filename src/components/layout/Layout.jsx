import React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children, onOpenFAQ, onOpenSumberData }) => {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-neutral-50 font-sans text-neutral-800">
      <Header onOpenFAQ={onOpenFAQ} onOpenSumberData={onOpenSumberData} />
      <main className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
