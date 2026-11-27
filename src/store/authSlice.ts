import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import { isRealtimeDbConfigured } from '../lib/firebase';
import {
  deleteInquiryInRtdb,
  pushInquiryToRtdb,
  updateInquiryStatusInRtdb,
} from '../services/realtimeDb';

export interface AdminUser {
  username: string;
  role: string;
  loggedInAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  createdAt: string;
  status: 'New' | 'Reviewed';
}

export interface AuthState {
  isAuthenticated: boolean;
  user: AdminUser | null;
  loginError: string | null;
  inquiries: ContactInquiry[];
}

const STORAGE_KEY = 'portfolio_admin_session';

const DEMO_USER = import.meta.env.VITE_ADMIN_USERNAME || 'admin';
const DEMO_PASS = import.meta.env.VITE_ADMIN_PASSWORD || 'Admin@123';

function loadSession(): AdminUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminUser;
    if (parsed && typeof parsed.username === 'string') {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

const initialUser = loadSession();

const initialState: AuthState = {
  isAuthenticated: Boolean(initialUser),
  user: initialUser,
  loginError: null,
  inquiries: isRealtimeDbConfigured
    ? []
    : [
        {
          id: 'inq-1',
          name: 'Sample Recruiter',
          email: 'talent@example.com',
          subject: '.NET 8 + React Full Stack Role',
          createdAt: 'Initial sample',
          status: 'New',
        },
      ],
};

export const submitInquiryThunk = createAsyncThunk<
  void,
  { name: string; email: string; subject: string }
>('auth/submitInquiry', async (payload, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    await pushInquiryToRtdb(payload);
    return;
  }
  dispatch(addInquiry(payload));
});

export const toggleInquiryStatusThunk = createAsyncThunk<
  void,
  ContactInquiry
>('auth/toggleInquiryStatus', async (inquiry, { dispatch }) => {
  if (isRealtimeDbConfigured) {
    const nextStatus = inquiry.status === 'New' ? 'Reviewed' : 'New';
    await updateInquiryStatusInRtdb(inquiry.id, nextStatus);
    return;
  }
  dispatch(toggleInquiryStatus(inquiry.id));
});

export const removeInquiryThunk = createAsyncThunk<void, string>(
  'auth/removeInquiry',
  async (id, { dispatch }) => {
    if (isRealtimeDbConfigured) {
      await deleteInquiryInRtdb(id);
      return;
    }
    dispatch(deleteInquiry(id));
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearLoginError(state) {
      state.loginError = null;
    },
    login(
      state,
      action: PayloadAction<{ username: string; password: string }>,
    ) {
      const username = action.payload.username.trim();
      const password = action.payload.password;

      if (!username || !password) {
        state.loginError = 'Username and password are required.';
        return;
      }

      if (username !== DEMO_USER || password !== DEMO_PASS) {
        state.loginError = 'Invalid username or password.';
        return;
      }

      const sessionUser: AdminUser = {
        username,
        role: 'Portfolio Admin',
        loggedInAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      state.isAuthenticated = true;
      state.user = sessionUser;
      state.loginError = null;

      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(sessionUser));
      } catch {
        // Ignore storage errors
      }
    },
    logout(state) {
      state.isAuthenticated = false;
      state.user = null;
      state.loginError = null;

      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    },
    setInquiriesFromRtdb(state, action: PayloadAction<ContactInquiry[]>) {
      state.inquiries = action.payload;
    },
    addInquiry(
      state,
      action: PayloadAction<{ name: string; email: string; subject: string }>,
    ) {
      state.inquiries.unshift({
        id: `inq-${Date.now()}`,
        name: action.payload.name.trim() || 'Guest',
        email: action.payload.email.trim() || 'Not provided',
        subject: action.payload.subject.trim() || 'General collaboration',
        createdAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        status: 'New',
      });
    },
    toggleInquiryStatus(state, action: PayloadAction<string>) {
      const item = state.inquiries.find((inq) => inq.id === action.payload);
      if (item) {
        item.status = item.status === 'New' ? 'Reviewed' : 'New';
      }
    },
    deleteInquiry(state, action: PayloadAction<string>) {
      state.inquiries = state.inquiries.filter(
        (inq) => inq.id !== action.payload,
      );
    },
  },
});

export const {
  clearLoginError,
  login,
  logout,
  setInquiriesFromRtdb,
  addInquiry,
  toggleInquiryStatus,
  deleteInquiry,
} = authSlice.actions;

type AuthRoot = { auth: AuthState };

export const selectIsAuthenticated = (state: AuthRoot): boolean =>
  state.auth.isAuthenticated;

export const selectAuthUser = (state: AuthRoot): AdminUser | null =>
  state.auth.user;

export const selectLoginError = (state: AuthRoot): string | null =>
  state.auth.loginError;

export const selectInquiries = (state: AuthRoot): ContactInquiry[] =>
  state.auth.inquiries;

export default authSlice.reducer;
