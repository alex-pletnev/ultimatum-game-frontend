/**
 * Backend enums, mirrored for the frontend.
 * Keep names/values 1-в-1, чтобы серверу ничего не маппить.
 */
export enum Role {
    ADMIN = 'ADMIN',
    PLAYER = 'PLAYER',
    OBSERVER = 'OBSERVER',
    NPC = 'NPC',
  }
  
  export enum RoundPhase {
    CREATED = 'CREATED',
    WAIT_OFFERS = 'WAIT_OFFERS',
    ALL_OFFERS_RECEIVED = 'ALL_OFFERS_RECEIVED',
    OFFERS_SENT = 'OFFERS_SENT',
    ALL_DECISIONS_RECEIVED = 'ALL_DECISIONS_RECEIVED',
    FINISHED = 'FINISHED',
  }
  
  export enum SessionState {
    CREATED = 'CREATED',
    RUNNING = 'RUNNING',
    FINISHED = 'FINISHED',
    ABORTED = 'ABORTED',
  }
  
  export enum SessionType {
    FREE_FOR_ALL = 'FREE_FOR_ALL',
    TEAM_BATTLE = 'TEAM_BATTLE',
  }
  