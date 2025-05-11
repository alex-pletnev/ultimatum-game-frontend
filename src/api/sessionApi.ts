// src/api/sessionApi.ts
import { createApi } from '@reduxjs/toolkit/query/react';
import { axiosBaseQuery } from '@/api/axiosBaseQuery';
import { SessionType, SessionState, RoundPhase } from '@/types/enums';

/**
 * DTO for creating a session
 */
export interface SessionConfigDto {
  sessionType: SessionType;
  numRounds: number;
  numTeams: number;
  numPlayers: number;
  roundSum: number;
  timeoutMoveSec: number;
}

export interface CreateSessionRequest {
  displayName: string;
  state?: SessionState; // optional, defaults to CREATED on backend
  openToConnect: boolean;
  config: SessionConfigDto;
}

/**
 * Response DTO after creating a session
 */
export interface UserResponse {
  id: string;
  nickname: string;
  role: string;
  createdAt: string;
}

export interface RoundPreviewResponse {
  id: string;
  roundNumber: number;
  roundPhase: RoundPhase;
}

export interface TeamResponse {
  id: string;
  name: string;
  members: UserResponse[];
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
  currentRound?: RoundPreviewResponse | null;
  config: SessionConfigResponse;
  teams: TeamResponse[];
  members: UserResponse[];
  observers: UserResponse[];
}

/**
 * API slice dedicated to session creation (admin only)
 */
export const sessionApi = createApi({
    reducerPath: 'sessionApi',
    baseQuery: axiosBaseQuery(),
    endpoints: (builder) => ({
      createSession: builder.mutation<SessionWithTeamsAndMembersResponse, CreateSessionRequest>({
        query: (body) => ({ url: '/session', method: 'POST', data: body }),
      }),
    }),
  });
  
  export const { useCreateSessionMutation } = sessionApi;
  