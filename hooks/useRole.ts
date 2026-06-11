'use client'

import { useAuth } from '@/lib/auth-context'
import { Role } from '@/types/database'

const ROLE_HIERARCHY: Record<Role, number> = {
  super_admin: 6,
  admin: 5,
  engenheiro: 4,
  financeiro: 3,
  encarregado: 2,
  operacao: 1,
}

export function useRole() {
  const { profile } = useAuth()
  const role = profile?.role as Role | undefined

  const temPermissao = (minRole: Role): boolean => {
    if (!role) return false
    return (ROLE_HIERARCHY[role] ?? 0) >= (ROLE_HIERARCHY[minRole] ?? 0)
  }

  const ehRole = (r: Role | Role[]): boolean => {
    if (!role) return false
    if (Array.isArray(r)) return r.includes(role)
    return role === r
  }

  return { role, temPermissao, ehRole }
}
