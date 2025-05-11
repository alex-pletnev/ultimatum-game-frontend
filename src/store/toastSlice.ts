import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from 'nanoid';

export type ToastSeverity = 'error' | 'info' | 'success' | 'warning';

export interface Toast {
  id: string;
  severity: ToastSeverity;
  message: string;
  autoHideDuration: number;
}

export interface ToastState {
  toasts: Toast[];
}

const initialState: ToastState = { toasts: [] };

const toastSlice = createSlice({
  name: 'toast',
  initialState,
  reducers: {
    addToast: {
      reducer(state, action: PayloadAction<Toast>) {
        state.toasts.push(action.payload);
      },
      prepare({ severity, message, autoHideDuration }: Omit<Toast, 'id'>) {
        return {
          payload: {
            id: nanoid(),
            severity,
            message,
            autoHideDuration: autoHideDuration ?? 5000,
          },
        };
      },
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter(t => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;