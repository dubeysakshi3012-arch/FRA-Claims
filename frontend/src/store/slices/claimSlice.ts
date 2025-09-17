import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { FRAClaim } from '@shared/types';

interface ClaimState {
  claims: FRAClaim[];
  currentClaim: FRAClaim | null;
  loading: boolean;
  error: string | null;
}

const initialState: ClaimState = {
  claims: [],
  currentClaim: null,
  loading: false,
  error: null,
};

const claimSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentClaim: (state, action) => {
      state.currentClaim = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Add async thunks here
  },
});

export const { clearError, setCurrentClaim } = claimSlice.actions;
export { claimSlice };
