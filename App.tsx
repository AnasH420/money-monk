
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Dashboard } from './pages/Dashboard';
import { IncomePage } from './pages/Income';
import { TransactionsPage } from './pages/Transactions';
import { CategoriesPage } from './pages/Categories';
import { SettingsPage } from './pages/Settings';
import { VaultPage } from './pages/Vault';
import { LaunchScreen } from './components/LaunchScreen';
import { db } from './services/db';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 1. Apply Theme immediately
    const savedTheme = db.getTheme();
    document.documentElement.style.setProperty('--accent', savedTheme);

    // 2. Simulate initial data loading / bootstrapping
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2200);

    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <AnimatePresence>
        {isLoading && <LaunchScreen />}
      </AnimatePresence>

      <HashRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/income" element={<IncomePage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/vault" element={<VaultPage />} />
        </Routes>
      </HashRouter>
    </>
  );
};

export default App;