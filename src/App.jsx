import React, { useState } from 'react';
import { DataProvider, useData } from './context/DataContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import DataExplorer from './pages/DataExplorer';
import EDAPage from './pages/EDAPage';

const PAGES = {
  dashboard: { label: 'Dashboard', Component: Dashboard },
  explorer:  { label: 'Data Explorer', Component: DataExplorer },
  eda:       { label: 'Upload CSV', Component: EDAPage },
};

function AppShell() {
  const [page, setPage] = useState('dashboard');
  const { filteredRows, rows } = useData();
  const meta = rows.length
    ? `${filteredRows.length.toLocaleString()} of ${rows.length.toLocaleString()} companies`
    : null;
  const { Component } = PAGES[page];

  return (
    <Layout page={page} onNavigate={setPage} pages={PAGES} meta={meta}>
      <Component />
    </Layout>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppShell />
    </DataProvider>
  );
}
