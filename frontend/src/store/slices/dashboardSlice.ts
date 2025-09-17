import { createSlice } from '@reduxjs/toolkit';
import { DashboardStats } from '@shared/types';

interface DashboardState {
  stats: DashboardStats | null;
  loading: boolean;
  error: string | null;
}

const initialState: DashboardState = {
  stats: null,
  loading: false,
  error: null,
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setStats: (state, action) => {
      state.stats = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Add async thunks here
  },
});

export const { clearError, setStats } = dashboardSlice.actions;
export { dashboardSlice };
