// src/api/axios.ts
import axios, {
    AxiosError,
    InternalAxiosRequestConfig,
    AxiosRequestConfig,
  } from 'axios';
  import { store } from '@/store';
  import { addToast } from '@/store/toastSlice';
  import { getToken } from '@/services/tokenService';
  import type { ApiErrorResponse } from '@/types/ApiErrorResponse';
  
  interface CsrfTokenResponse {
    token: string;
    headerName: string;
    parameterName: string;
  }
  
  let csrfToken: string | null = null;
  let csrfHeaderName = 'X-CSRF-TOKEN';
  let csrfPromise: Promise<void> | null = null;
  
  const API_BASE = 'http://localhost:8080/api/v1';
  
  async function fetchCsrf(): Promise<void> {
    if (csrfPromise) return csrfPromise;
    csrfPromise = axios
      .get<CsrfTokenResponse>(`${API_BASE}/csrf`, { withCredentials: true })
      .then((res) => {
        csrfToken = res.data.token;
        csrfHeaderName = res.data.headerName;
      })
      .finally(() => {
        csrfPromise = null;
      });
    return csrfPromise;
  }
  
  export const apiClient = axios.create({
    baseURL: API_BASE,
    withCredentials: true,
  });
    
  // request interceptor – ensure CSRF + JWT
  apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
    if (!csrfToken) {
      await fetchCsrf();
    }
    (config.headers as Record<string, string | undefined>)[csrfHeaderName] = csrfToken ?? '';
    const token = getToken();
    if (token) {
      (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
    }
    return config;
  });
  
  // response interceptor – handle CSRF 403 + error toasts
  apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError<ApiErrorResponse>) => {
      const original = error.config as (AxiosRequestConfig & { _retry?: boolean });
  
      // CSRF expired → refresh & retry once
      if (error.response?.status === 403 && !original._retry) {
        try {
          original._retry = true;
          await fetchCsrf();
          (original.headers as Record<string, string>)[csrfHeaderName] = csrfToken ?? '';
          return apiClient.request(original);
        } catch (e) {
          /* fall‑through to toast */
        }
      }
  
      // Push detailed toast
      if (error.response?.data) {
        const { status, error: errType, message, path, timestamp } = error.response.data as ApiErrorResponse;
        store.dispatch(
          addToast({
            severity: 'error',
            message: `Status: ${status}\nError: ${errType}\nMessage: ${message}\nPath: ${path}\nTime: ${new Date(timestamp).toLocaleString()}`,
            autoHideDuration: 6000,
          })
        );
      } else {
        store.dispatch(addToast({ severity: 'error', message: error.message, autoHideDuration: 5000 }));    
      }
      return Promise.reject(error);
    },
  );