// src/api/sessionAdminApi.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/api/axiosBaseQuery';
import {
  Role,
  RoundPhase,
  SessionState,
  SessionType,
} from '@/types/enums';

/** ----------------- DTOs ----------------- */
export interface UserResponse {
  id: string;
  nickname: string;
  role: Role;
  createdAt: string;
}

export interface TeamResponse {
  id: string;
  name: string;
  members: UserResponse[];
}

export interface RoundPreviewResponse {
  id: string;
  roundNumber: number;
  roundPhase: RoundPhase;
}

export interface SessionConfigResponse {
  sessionType: SessionType;
  numRounds: number;
  numTeams: number;
  numPlayers: number;
  roundSum: number;
  timeoutMoveSec: number;
}

export interface SessionWithTeamsAndMembersResponse {
  id: string;
  displayName: string;
  state: SessionState;
  createdAt: string;
  admin: UserResponse;
  openToConnect: boolean;
  currentRound: RoundPreviewResponse | null;
  config: SessionConfigResponse;
  teams: TeamResponse[];
  members: UserResponse[];
  observers: UserResponse[];
}

/** ----------------- API ----------------- */
export const sessionAdminApi = createApi({
  reducerPath: 'sessionAdminApi',
  baseQuery: axiosBaseQuery(),
  tagTypes: ['SessionDetails'],
  endpoints: (builder) => ({
    /** Получить сессию с командами и участниками */
    getSessionDetails: builder.query<
      SessionWithTeamsAndMembersResponse,
      string
    >({
      query: (id) => ({
        url: `/session/${id}/with-teams-and-members`,
        method: 'GET',
      }),
      providesTags: (_result, _error, id) => [
        { type: 'SessionDetails', id },
      ],
    }),
  }),
});

export const {
  useGetSessionDetailsQuery,
  useLazyGetSessionDetailsQuery,
  
} = sessionAdminApi;
