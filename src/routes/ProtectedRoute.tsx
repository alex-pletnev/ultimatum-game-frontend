// src/routes/ProtectedRoute.tsx
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { RootState } from '@/store';

/**
 * Рендерит дочерние маршруты, если есть token+userId, 
 * иначе кидает на /auth и сохраняет текущий путь в state для возможного return
 */
const ProtectedRoute: React.FC = () => {
  const { token, userId } = useSelector((s: RootState) => s.auth);
  const location = useLocation();

  if (!token || !userId) {
    return <Navigate to="/auth" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
