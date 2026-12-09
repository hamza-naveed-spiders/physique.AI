import React, { useState } from 'react';
import Navbar from './Navbar';

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      <Navbar />
      {/* Main content - offset for sidebar */}
      <main className="lg:ml-64 min-h-screen pt-14 lg:pt-0">
        <div className="p-4 md:p-6 lg:p-8 page-transition">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
