import { create } from 'zustand'

import type { MemberAuthSessionResponse, MemberProfileResponse } from '@/lib/backend-client'

export interface MemberAuthState {
  session: MemberAuthSessionResponse | null
  profile: MemberProfileResponse | null
  isAuthenticated: boolean
  setSession: (session: MemberAuthSessionResponse) => void
  setProfile: (profile: MemberProfileResponse | null) => void
  clearSession: () => void
}

export const useMemberAuthStore = create<MemberAuthState>((set) => ({
  session: null,
  profile: null,
  isAuthenticated: false,
  setSession: (session) => set({ session, isAuthenticated: true }),
  setProfile: (profile) => set({ profile }),
  clearSession: () => set({ session: null, profile: null, isAuthenticated: false }),
}))
