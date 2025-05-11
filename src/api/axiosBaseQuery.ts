// src/api/axiosBaseQuery.ts
import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import { AxiosError, AxiosRequestConfig } from 'axios';
import { apiClient } from '@/api/axios';
import { getUserId, setToken, setUserId } from '@/services/tokenService';
import { setCredentials, logout } from '@/store/authSlice';

export interface AxiosBaseQueryArgs {
  url: string;
  method?: AxiosRequestConfig['method'];
  data?: AxiosRequestConfig['data'];
  params?: AxiosRequestConfig['params'];
}

export const axiosBaseQuery = (): BaseQueryFn<
  AxiosBaseQueryArgs,
  unknown,
  unknown
> =>
  async (args, api) => {
    try {
      const result = await apiClient.request({
        url: args.url,
        method: args.method ?? 'GET',
        data: args.data,
        params: args.params,
      });
      return { data: result.data };
    } catch (axiosError) {
      const error = axiosError as AxiosError<any>;

      // try JWT refresh on 401
      if (error.response?.status === 401) {
        const uid = getUserId();
        if (uid) {
          try {
            const refresh = await apiClient.post<{ token: string }>('/auth/quick-login', { id: uid });
            const newToken = refresh.data.token;
            setToken(newToken);
            setUserId(uid);
            api.dispatch(setCredentials({ token: newToken }));
            const retry = await apiClient.request({
              url: args.url,
              method: args.method ?? 'GET',
              data: args.data,
              params: args.params,
            });
            return { data: retry.data };
          } catch {
            api.dispatch(logout());
          }
        } else {
          api.dispatch(logout());
        }
      }

      if (error.response) {
        return { error: { status: error.response.status, data: error.response.data } };
      }
      return { error: { status: 'FETCH_ERROR', data: error.message } };
    }
  };
