// src/hooks/useAuth.ts

import { useCallback } from 'react';
import { useQuickLoginMutation, useQuickRegisterMutation } from '@/api/authApi';
import { useAppDispatch, useAppSelector } from '@/store';
import { logout } from '@/store/authSlice';
import { Role } from '@/types/enums';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const [loginMut] = useQuickLoginMutation();
  const [registerMut] = useQuickRegisterMutation();
  const { token, userId } = useAppSelector((s) => s.auth);

  const login = useCallback((id: string) => loginMut({ id }), [loginMut]);
  const register = useCallback(
    (nickname: string, role: Role) => registerMut({ nickname, role }),
    [registerMut],
  );
  const signOut = useCallback(() => dispatch(logout()), [dispatch]);

  return { token, userId, login, register, signOut };
};