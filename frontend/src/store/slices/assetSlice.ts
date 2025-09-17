import { createSlice } from '@reduxjs/toolkit';
import { Asset } from '@shared/types';

interface AssetState {
  assets: Asset[];
  currentAsset: Asset | null;
  loading: boolean;
  error: string | null;
}

const initialState: AssetState = {
  assets: [],
  currentAsset: null,
  loading: false,
  error: null,
};

const assetSlice = createSlice({
  name: 'assets',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentAsset: (state, action) => {
      state.currentAsset = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Add async thunks here
  },
});

export const { clearError, setCurrentAsset } = assetSlice.actions;
export { assetSlice };
