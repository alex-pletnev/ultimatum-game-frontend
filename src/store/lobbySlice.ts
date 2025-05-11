// src/features/lobby/lobbySlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface LobbyUiState {      // ← экспортируем
  search: string;
  page: number;
  pageSize: number;
}

const initialState: LobbyUiState = {
  search: '',
  page: 0,
  pageSize: 30,
};

const lobbySlice = createSlice({
  name: 'lobbyUi',
  initialState,
  reducers: {
    setSearch(state, { payload }: PayloadAction<string>) {
      state.search = payload;
      state.page = 0;
    },
    setPage(state, { payload }: PayloadAction<number>) {
      state.page = payload;
    },
    setPageSize(state, { payload }: PayloadAction<number>) {
      state.pageSize = payload;
      state.page = 0;
    },
  },
});

export const { setSearch, setPage, setPageSize } = lobbySlice.actions;
export default lobbySlice.reducer;
