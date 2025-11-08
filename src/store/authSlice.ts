// src/store/authSlise.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  getToken,
  getUserId,
  clearAllAuth,
  setToken as lsSetToken,
  setUserId as lsSetUserId,
} from '@/services/tokenService';

export interface AuthState {
  token: string | null;
  userId: string | null;
}

const initialState: AuthState = {
  token: getToken(),
  userId: getUserId(),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, { payload }: PayloadAction<{ token: string }>) => {
      console.debug(`[authSlice] setCredentials ->`, payload.token);
      state.token = payload.token;
      lsSetToken(payload.token);
    },
    setUserId: (state, { payload }: PayloadAction<string>) => {
      console.debug(`[authSlice] setUserId ->`, payload);
      state.userId = payload;
      lsSetUserId(payload);
    },
    logout: (state) => {
      console.debug(`[authSlice] logout`);
      state.token = null;
      state.userId = null;
      clearAllAuth();
    },
  },
});

export const { setCredentials, setUserId, logout } = authSlice.actions;
export default authSlice.reducer;
