// src/api/gameApi.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/api/axiosBaseQuery';
import type { RoundResponse } from '@/types/gameDtos';

/** ----------------- API ----------------- */
export const gameApi = createApi({
  reducerPath: 'gameApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['CurrentRound'],
  endpoints: (builder) => ({
    /** Получить текущий раунд */
    getCurrentRound: builder.query<RoundResponse, string>({
      query: (id) => ({
        url: `/session/${id}/current-round`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [{ type: 'CurrentRound', id }],
    }),
  }),
});

export const { useGetCurrentRoundQuery, useLazyGetCurrentRoundQuery } = gameApi;
