import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { PHCNetwork } from './pages/PHCNetwork';
import { PHCDetail } from './pages/PHCDetail';
import { Inventory } from './pages/Inventory';
import { Forecast } from './pages/Forecast';
import { Alerts } from './pages/Alerts';
import { Redistribution } from './pages/Redistribution';
import { Workforce } from './pages/Workforce';
import { Emergency } from './pages/Emergency';
import { FederatedAI } from './pages/FederatedAI';
import { Simulation } from './pages/Simulation';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/phcs" element={<PHCNetwork />} />
          <Route path="/phc/:id" element={<PHCDetail />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/forecast" element={<Forecast />} />
          <Route path="/alerts" element={<Alerts />} />
          <Route path="/redistribution" element={<Redistribution />} />
          <Route path="/workforce" element={<Workforce />} />
          <Route path="/emergency" element={<Emergency />} />
          <Route path="/federated" element={<FederatedAI />} />
          <Route path="/simulation" element={<Simulation />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
