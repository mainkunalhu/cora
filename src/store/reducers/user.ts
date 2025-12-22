import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

export interface UserData {
  uid: string | null;
  name: string | null;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export interface UserState {
  user: UserData | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const initialState: UserState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginSuccess: (state, action: PayloadAction<UserData>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.isLoading = false;
    },

    logoutSuccess: state => {
      state.user = null;
      state.isAuthenticated = false;
      state.isLoading = false;
    },

    stopLoading: state => {
      state.isLoading = false;
    },
  },
});

export const { loginSuccess, logoutSuccess, stopLoading } = userSlice.actions;

export default userSlice.reducer;
