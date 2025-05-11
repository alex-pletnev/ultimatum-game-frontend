// src/store/index.ts
import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { authApi } from '@/api/authApi';
import authReducer from '@/store/authSlice';
import { lobbyApi } from '@/api/lobbyApi';
import lobbyReducer from '@/store/lobbySlice';
import toastReducer, { ToastState } from '@/store/toastSlice';
import { sessionAdminApi } from '@/api/sessionAdminApi';  


export const store = configureStore({
  reducer: {
    auth: authReducer,
    lobbyUi: lobbyReducer,
    toast: toastReducer,
    [authApi.reducerPath]: authApi.reducer,
    [lobbyApi.reducerPath]: lobbyApi.reducer,
    [sessionAdminApi.reducerPath]: sessionAdminApi.reducer, 

  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false })
      .concat(authApi.middleware)
      .concat(lobbyApi.middleware)
      .concat(sessionAdminApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
