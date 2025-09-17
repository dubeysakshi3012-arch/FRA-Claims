import { configureStore } from '@reduxjs/toolkit';
import { villageSlice } from './slices/villageSlice';
import { claimSlice } from './slices/claimSlice';
import { assetSlice } from './slices/assetSlice';
import { schemeSlice } from './slices/schemeSlice';
import { recommendationSlice } from './slices/recommendationSlice';
import { dashboardSlice } from './slices/dashboardSlice';
import { mapSlice } from './slices/mapSlice';

export const store = configureStore({
  reducer: {
    villages: villageSlice.reducer,
    claims: claimSlice.reducer,
    assets: assetSlice.reducer,
    schemes: schemeSlice.reducer,
    recommendations: recommendationSlice.reducer,
    dashboard: dashboardSlice.reducer,
    map: mapSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
