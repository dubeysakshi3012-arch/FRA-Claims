import { createSlice } from '@reduxjs/toolkit';
import { MapBounds, MapLayer } from '@shared/types';

interface MapState {
  bounds: MapBounds | null;
  layers: MapLayer[];
  selectedVillage: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: MapState = {
  bounds: null,
  layers: [],
  selectedVillage: null,
  loading: false,
  error: null,
};

const mapSlice = createSlice({
  name: 'map',
  initialState,
  reducers: {
    setBounds: (state, action) => {
      state.bounds = action.payload;
    },
    setLayers: (state, action) => {
      state.layers = action.payload;
    },
    setSelectedVillage: (state, action) => {
      state.selectedVillage = action.payload;
    },
    toggleLayer: (state, action) => {
      const layerId = action.payload;
      const layer = state.layers.find(l => l.id === layerId);
      if (layer) {
        layer.visible = !layer.visible;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Add async thunks here
  },
});

export const { setBounds, setLayers, setSelectedVillage, toggleLayer, clearError } = mapSlice.actions;
export { mapSlice };
