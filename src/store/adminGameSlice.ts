import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  SessionWithTeamsAndMembersResponse,
  RoundResponse,
  OfferCreatedResponse,
  DecisionMadeResponse,
} from '@/types/adminGameDtos';

export interface AdminGameState {
  session: SessionWithTeamsAndMembersResponse | null;
  round: RoundResponse | null;
  offers: OfferCreatedResponse[];    // все предложения (накапливаем)
  decisions: DecisionMadeResponse[]; // все решения
}

const initialState: AdminGameState = {
  session: null,
  round: null,
  offers: [],
  decisions: [],
};

const adminGameSlice = createSlice({
  name: 'adminGame',
  initialState,
  reducers: {
    setSession(state, { payload }: PayloadAction<SessionWithTeamsAndMembersResponse>) {
      state.session = payload;
    },
    setRound(state, { payload }: PayloadAction<RoundResponse>) {
      state.round = payload;
    },
    addOffer(state, { payload }: PayloadAction<OfferCreatedResponse>) {
      state.offers.unshift(payload);
    },
    addDecision(state, { payload }: PayloadAction<DecisionMadeResponse>) {
      state.decisions.unshift(payload);
    },
    clear(state) {
      Object.assign(state, initialState);
    },
  },
});

export const { setSession, setRound, addOffer, addDecision, clear } = adminGameSlice.actions;
export default adminGameSlice.reducer;
