//src/api/lobbyApi.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/api/axiosBaseQuery';
import { Role, RoundPhase, SessionState, SessionType } from '@/types/enums';

/* ---------- DTO ---------- */
export interface UserResponse {
  id: string;
  nickname: string;
  role: Role;
  createdAt: string;
}

export interface RoundPreviewResponse {
  id: string;
  roundNumber: number;
  roundPhase: RoundPhase;
}

export interface TeamPreviewResponse {
  id: string;
  name: string;
  members: UserResponse[];
}

export interface SessionConfigResponse {
  sessionType: SessionType;
// etc.
}

export interface SessionResponse {
  id: string;
  displayName: string;
  state: SessionState;
  createdAt: string;
  admin: UserResponse;
  openToConnect: boolean;
  rounds: RoundPreviewResponse[];
  config: SessionConfigResponse;
  teams: TeamPreviewResponse[];
  currentRound?: RoundPreviewResponse | null;
}

export interface Page<T> {
  content: T[];
  first: boolean;
  last: boolean;
  number: number;
  totalElements: number;
  totalPages: number;
  size: number;
}

export interface JoinSessionResponse {
  id: string;
  teams: TeamPreviewResponse[];
}

/* ---------- API ---------- */
export const lobbyApi = createApi({
    reducerPath: 'lobbyApi',
    baseQuery: axiosBaseQuery(),
    tagTypes: ['CurrentUser', 'Sessions'],
    endpoints: (builder) => ({
      getCurrentUser: builder.query<UserResponse, void>({
        query: () => ({ url: '/user' }),
        providesTags: ['CurrentUser'],
      }),
      getSessions: builder.query<Page<SessionResponse>, { page?: number; pageSize?: number; s?: string }>({
        query: ({ page = 0, pageSize = 30, s = '' }) => ({
          url: '/session',
          params: { page, pageSize, s },
        }),
        providesTags: (_r, _e, { page }) => [{ type: 'Sessions', id: page }],
      }),
      joinSession: builder.mutation<JoinSessionResponse, { sessionId: string; teamId?: string }>({
        query: ({ sessionId, teamId }) => ({
          url: `/session/${sessionId}/join`,
          method: 'POST',
          params: teamId ? { teamId } : undefined,
        }),
      }),
      joinSessionAsObserver: builder.mutation<JoinSessionResponse, { sessionId: string }>({
        query: ({ sessionId }) => ({
          url: `/session/${sessionId}/join/observer`,
          method: 'POST',
        }),
      }),
    }),
  });
  
  export const {
    useGetCurrentUserQuery,
    useGetSessionsQuery,
    useLazyGetSessionsQuery,
    useJoinSessionMutation,
    useJoinSessionAsObserverMutation,
  } = lobbyApi;
