import { createSlice } from '@reduxjs/toolkit';
import { Scheme } from '@shared/types';

interface SchemeState {
  schemes: Scheme[];
  currentScheme: Scheme | null;
  loading: boolean;
  error: string | null;
}

const initialState: SchemeState = {
  schemes: [],
  currentScheme: null,
  loading: false,
  error: null,
};

const schemeSlice = createSlice({
  name: 'schemes',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentScheme: (state, action) => {
      state.currentScheme = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Add async thunks here
  },
});

export const { clearError, setCurrentScheme } = schemeSlice.actions;
export { schemeSlice };
