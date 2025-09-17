import { createSlice } from '@reduxjs/toolkit';
import { Recommendation } from '@shared/types';

interface RecommendationState {
  recommendations: Recommendation[];
  currentRecommendation: Recommendation | null;
  loading: boolean;
  error: string | null;
}

const initialState: RecommendationState = {
  recommendations: [],
  currentRecommendation: null,
  loading: false,
  error: null,
};

const recommendationSlice = createSlice({
  name: 'recommendations',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setCurrentRecommendation: (state, action) => {
      state.currentRecommendation = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Add async thunks here
  },
});

export const { clearError, setCurrentRecommendation } = recommendationSlice.actions;
export { recommendationSlice };
