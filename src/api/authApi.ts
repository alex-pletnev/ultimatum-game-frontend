// src/api/authApi.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/api/axiosBaseQuery';
import { setCredentials, setUserId } from '@/store/authSlice';
import { getUserId } from '@/services/tokenService';
import { Role } from '@/types/enums';

export interface JwtAuthenticationResponse {
  token: string;
}
export interface QuickRegisterBody {
  nickname: string;
  role: Role;
}
export interface QuickLoginBody {
  id: string;
}
export interface UserIdResponse {
  id: string;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['Auth'],
  endpoints: (builder) => ({
    quickRegister: builder.mutation<JwtAuthenticationResponse, QuickRegisterBody>({
      query: (body) => ({ url: '/auth/quick-register', method: 'POST', data: body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ token: data.token }));
          const user = await dispatch(authApi.endpoints.getCurrentUser.initiate()).unwrap();
          dispatch(setUserId(user.id));
        } catch (_) {}
      },
    }),
    quickLogin: builder.mutation<JwtAuthenticationResponse, QuickLoginBody>({
      query: (body) => ({ url: '/auth/quick-login', method: 'POST', data: body }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setCredentials({ token: data.token }));
          const uid = getUserId();
          if (!uid) {
            const user = await dispatch(authApi.endpoints.getCurrentUser.initiate()).unwrap();
            dispatch(setUserId(user.id));
          }
        } catch (_) {}
      },
    }),
    getCurrentUser: builder.query<UserIdResponse, void>({
      query: () => ({ url: '/user/id' }),
    }),
  }),
});

export const {
  useQuickRegisterMutation,
  useQuickLoginMutation,
  useGetCurrentUserQuery,
} = authApi;