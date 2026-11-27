import { configureStore } from '@reduxjs/toolkit';
import adminReducer from './adminSlice';
import authReducer from './authSlice';
import portfolioReducer from './portfolioSlice';
import uiReducer from './uiSlice';

export const store = configureStore({
  reducer: {
    admin: adminReducer,
    auth: authReducer,
    ui: uiReducer,
    portfolio: portfolioReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
