'use client'

import { useEffect } from 'react'
import { memberAuthApi } from '@/lib/backend-client'
import { useMemberAuthStore } from '@/stores/memberAuthStore'

type MemberAuthProviderProps = {
  children: React.ReactNode
}

/**
 * Rehydrates the in-memory member session on app load.
 *
 * The access token is intentionally kept in memory only; persistence relies on
 * the httpOnly `dm_member_refresh` cookie. On mount we exchange that cookie for
 * a fresh access token via `/member-auth/refresh`, then load the profile so the
 * header can greet the member by name. A failed refresh simply means the
 * visitor is not authenticated.
 */
export function MemberAuthProvider({ children }: MemberAuthProviderProps) {
  const setSession = useMemberAuthStore((state) => state.setSession)
  const setProfile = useMemberAuthStore((state) => state.setProfile)
  const clearSession = useMemberAuthStore((state) => state.clearSession)

  useEffect(() => {
    let cancelled = false

    const bootstrap = async () => {
      try {
        const session = await memberAuthApi.refresh()

        if (cancelled) {
          return
        }

        setSession(session)

        try {
          const profile = await memberAuthApi.getProfile(session.accessToken)

          if (!cancelled) {
            setProfile(profile)
          }
        } catch {
          // Profile is optional for the authenticated state; ignore failures.
        }
      } catch {
        if (!cancelled) {
          clearSession()
        }
      }
    }

    void bootstrap()

    return () => {
      cancelled = true
    }
  }, [clearSession, setProfile, setSession])

  return <>{children}</>
}
