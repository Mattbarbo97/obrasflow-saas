'use client'

import { useAuth } from '@/lib/auth-context'

export function useProfile() {
  const { profile, tenant, loading } = useAuth()
  return { profile, tenant, loading }
}
