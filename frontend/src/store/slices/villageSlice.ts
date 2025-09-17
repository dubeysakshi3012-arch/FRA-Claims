import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Village, VillageFilters, ApiResponse } from '@shared/types';
import { villageService } from '../../services/villageService';

interface VillageState {
  villages: Village[];
  currentVillage: Village | null;
  loading: boolean;
  error: string | null;
  filters: VillageFilters;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

const initialState: VillageState = {
  villages: [],
  currentVillage: null,
  loading: false,
  error: null,
  filters: {},
  pagination: {
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    itemsPerPage: 10,
  },
};

// Async thunks
export const fetchVillages = createAsyncThunk(
  'villages/fetchVillages',
  async (params: { page?: number; limit?: number; filters?: VillageFilters }) => {
    const response = await villageService.getVillages(params);
    return response;
  }
);

export const fetchVillageById = createAsyncThunk(
  'villages/fetchVillageById',
  async (id: number) => {
    const response = await villageService.getVillageById(id);
    return response;
  }
);

export const searchVillages = createAsyncThunk(
  'villages/searchVillages',
  async (query: string) => {
    const response = await villageService.searchVillages(query);
    return response;
  }
);

export const createVillage = createAsyncThunk(
  'villages/createVillage',
  async (villageData: Partial<Village>) => {
    const response = await villageService.createVillage(villageData);
    return response;
  }
);

export const updateVillage = createAsyncThunk(
  'villages/updateVillage',
  async ({ id, data }: { id: number; data: Partial<Village> }) => {
    const response = await villageService.updateVillage(id, data);
    return response;
  }
);

export const deleteVillage = createAsyncThunk(
  'villages/deleteVillage',
  async (id: number) => {
    await villageService.deleteVillage(id);
    return id;
  }
);

const villageSlice = createSlice({
  name: 'villages',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<VillageFilters>) => {
      state.filters = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setCurrentVillage: (state, action: PayloadAction<Village | null>) => {
      state.currentVillage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch villages
      .addCase(fetchVillages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVillages.fulfilled, (state, action) => {
        state.loading = false;
        state.villages = action.payload.data.villages;
        state.pagination = action.payload.data.pagination;
      })
      .addCase(fetchVillages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch villages';
      })
      // Fetch village by ID
      .addCase(fetchVillageById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchVillageById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentVillage = action.payload.data;
      })
      .addCase(fetchVillageById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch village';
      })
      // Search villages
      .addCase(searchVillages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchVillages.fulfilled, (state, action) => {
        state.loading = false;
        state.villages = action.payload.data;
      })
      .addCase(searchVillages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to search villages';
      })
      // Create village
      .addCase(createVillage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createVillage.fulfilled, (state, action) => {
        state.loading = false;
        state.villages.unshift(action.payload.data);
      })
      .addCase(createVillage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create village';
      })
      // Update village
      .addCase(updateVillage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateVillage.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.villages.findIndex(v => v.id === action.payload.data.id);
        if (index !== -1) {
          state.villages[index] = action.payload.data;
        }
        if (state.currentVillage?.id === action.payload.data.id) {
          state.currentVillage = action.payload.data;
        }
      })
      .addCase(updateVillage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to update village';
      })
      // Delete village
      .addCase(deleteVillage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteVillage.fulfilled, (state, action) => {
        state.loading = false;
        state.villages = state.villages.filter(v => v.id !== action.payload);
        if (state.currentVillage?.id === action.payload) {
          state.currentVillage = null;
        }
      })
      .addCase(deleteVillage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to delete village';
      });
  },
});

export const { setFilters, clearError, setCurrentVillage } = villageSlice.actions;
export { villageSlice };
