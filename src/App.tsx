// src/App.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppRoutes from '@/routes/AppRoutes';
import Toasts from '@/components/Toasts';

/**
 * Main application component
 */
const App: React.FC = () => (
    <>
    <Toasts />
  <Routes>
    <Route path="/*" element={<AppRoutes />} />
    <Route path="*" element={<Navigate to="/auth" replace />} />
  </Routes>
  </>
);

export default App;
