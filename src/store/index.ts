import { configureStore, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Consent, Provision } from '../types'

interface AuthState {
  isAuthenticated: boolean
  user: {
    id: string
    name: string
    email: string
  } | null
  organization: {
    id: string
    name: string
  } | null
  env: string
}

const initialAuthState: AuthState = {
  isAuthenticated: false,
  user: null,
  organization: null,
  env: 'dev'
}

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    login: (state, action: PayloadAction<{ user: AuthState['user']; organization: AuthState['organization']; env: string }>) => {
      state.isAuthenticated = true
      state.user = action.payload.user
      state.organization = action.payload.organization
      state.env = action.payload.env
    },
    logout: (state) => {
      state.isAuthenticated = false
      state.user = null
      state.organization = null
      state.env = 'dev'
    }
  }
})

interface ConsentState {
  consents: Consent[]
  loading: boolean
}

const consentSlice = createSlice({
  name: 'consent',
  initialState: {
    consents: [] as Consent[],
    loading: false
  } as ConsentState,
  reducers: {
    setConsents: (state, action: PayloadAction<Consent[]>) => {
      state.consents = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    }
  }
})

interface ProvisionState {
  provisions: Provision[]
  loading: boolean
}

const provisionSlice = createSlice({
  name: 'provision',
  initialState: {
    provisions: [] as Provision[],
    loading: false
  } as ProvisionState,
  reducers: {
    setProvisions: (state, action: PayloadAction<Provision[]>) => {
      state.provisions = action.payload
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    }
  }
})

export const { login, logout } = authSlice.actions
export const { setConsents, setLoading: setConsentLoading } = consentSlice.actions
export const { setProvisions, setLoading: setProvisionLoading } = provisionSlice.actions

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    consent: consentSlice.reducer,
    provision: provisionSlice.reducer
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch