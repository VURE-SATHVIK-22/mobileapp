import { configureStore } from '@reduxjs/toolkit';
import plantationReducer from './slices/plantationSlice';
import authReducer from './slices/authSlice';
import syncReducer from './slices/syncSlice';

export const store = configureStore({
  reducer: {
    plantation: plantationReducer,
    auth: authReducer,
    sync: syncReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;