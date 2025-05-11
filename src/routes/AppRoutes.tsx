import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import CircularProgress from '@mui/material/CircularProgress';

import PublicRoute from './PublicRoute';
import ProtectedRoute from './ProtectedRoute';

const Auth = lazy(() => import('@/pages/AuthPage'));
const Lobby = lazy(() => import('@/pages/LobbyPage'));
const CreateSession = lazy(() => import('@/pages/CreateSessionPage'));
const AdminRoom = lazy(() => import('@/pages/AdminRoomPage'));
// const GameBoard  = lazy(() => import('@/pages/GameBoard'));
// const AdminPanel = lazy(() => import('@/pages/AdminPanel'));
// const Statistics = lazy(() => import('@/pages/Statistics'));

const AppRoutes: React.FC = () => (
  <Suspense
    fallback={
      <div className="flex items-center justify-center h-screen">
        <CircularProgress />
      </div>
    }
  >
    <Routes>
      {/* Public */}
      <Route element={<PublicRoute />}>
        <Route path="auth" element={<Auth />} />
      </Route>

      {/* Protected */}
      <Route element={<ProtectedRoute />}>
        <Route index element={<Navigate to="lobby" replace />} />
        <Route path="lobby" element={<Lobby />} />
        <Route path="session/create" element={<CreateSession />} />
        <Route path="session/admin-room/:id" element={<AdminRoom />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  </Suspense>
);

export default AppRoutes;
