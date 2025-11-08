import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type {
  RoundResponse,
  OfferCreatedResponse,
} from '@/types/gameDtos';

export interface GameState {
  round: RoundResponse | null;
  myOffer: OfferCreatedResponse | null;
}

const initialState: GameState = {
  round: null,
  myOffer: null,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setRound(state, { payload }: PayloadAction<RoundResponse>) {
      state.round = payload;
    },
    setMyOffer(state, { payload }: PayloadAction<OfferCreatedResponse>) {
      state.myOffer = payload;
    },
    clearMyOffer(state) {
      state.myOffer = null;
    },
  },
});

export const { setRound, setMyOffer, clearMyOffer } = gameSlice.actions;
export default gameSlice.reducer;
