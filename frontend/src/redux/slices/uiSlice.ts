import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface UiState {
  darkMode: boolean;
  mobileMenuOpen: boolean;
  toasts: Toast[];
}

const initialState: UiState = {
  darkMode: false,
  mobileMenuOpen: false,
  toasts: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
    setDarkMode(state, action: PayloadAction<boolean>) {
      state.darkMode = action.payload;
    },
    toggleMobileMenu(state) {
      state.mobileMenuOpen = !state.mobileMenuOpen;
    },
    closeMobileMenu(state) {
      state.mobileMenuOpen = false;
    },
    pushToast(state, action: PayloadAction<{ message: string; type?: Toast['type'] }>) {
      state.toasts.push({
        id: Math.random().toString(36).slice(2),
        message: action.payload.message,
        type: action.payload.type || 'info',
      });
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  toggleDarkMode,
  setDarkMode,
  toggleMobileMenu,
  closeMobileMenu,
  pushToast,
  dismissToast,
} = uiSlice.actions;
export default uiSlice.reducer;
