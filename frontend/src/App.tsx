import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box } from '@mui/material';
import { Navigation } from './components/Navigation';
import Dashboard from './pages/Dashboard';
import MapView from './pages/MapView';
import Villages from './pages/Villages';
import Claims from './pages/Claims';
import Assets from './pages/Assets';
import Schemes from './pages/Schemes';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <Navigation />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
      >
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/villages" element={<Villages />} />
          <Route path="/claims" element={<Claims />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/schemes" element={<Schemes />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Box>
    </Box>
  );
}

export default App;
