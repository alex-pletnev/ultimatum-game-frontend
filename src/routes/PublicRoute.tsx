// src/routes/PublicRoute.tsx
import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import { RootState } from '@/store';

/**
 * Рендерит auth-маршруты, если нет token/userId;
 * если залогинен — кидает сразу на /lobby (главная)
 */
const PublicRoute: React.FC = () => {
  const { token, userId } = useSelector((s: RootState) => s.auth);

  if (token && userId) {
    return <Navigate to="/lobby" replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
