import { DecisionPrewResponse, OfferPrewResponse } from '@/api/sessionAdminApi';
import {
    Role,
    RoundPhase,
    SessionState,
    SessionType,
  } from '@/types/enums';
  
  /* ---------- shared DTO ---------- */
  export interface UserResponse {
    id: string;
    nickname: string;
    role: Role;
    createdAt: string;
  }
  
  /* session preview inside RoundResponse */
  export interface SessionConfigResponse {
    sessionType: SessionType;
    numRounds: number;
    numTeams: number;
    numPlayers: number;
    roundSum: number;
    timeoutMoveSec: number;
  }
  export interface SessionPrewResponse {
    id: string;
    displayName: string;
    state: SessionState;
    createdAt: string;
    admin: UserResponse;
    openToConnect: boolean;
    config: SessionConfigResponse;
  }
  
  export interface RoundPrewResponse {
    id: string;
    roundNumber: number;
    roundPhase: RoundPhase;
  }
  
  /* ---------- round & offer DTO ---------- */
  export interface OfferCreatedResponse {
    id: string;
    round: RoundPrewResponse;
    proposer: UserResponse;
    responder: UserResponse;
    offerValue: number;
    createdAt: string;
  }
  
 export interface RoundResponse {
   id: string; // UUID
   roundNumber: number;
   roundPhase: RoundPhase;
   offers: OfferPrewResponse[];
   decisions: DecisionPrewResponse[];
   session: SessionPrewResponse;
 }
  
  /* ---------- commands ---------- */
  export interface CreateOfferCmd {
    amount: number;
  }
  export interface MakeDecisionCmd {
    offerId: string;
    decision: boolean;
  }
  