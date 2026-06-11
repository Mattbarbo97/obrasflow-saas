'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useEhDesktop } from '@/hooks/useEhDesktop'

const PUBLIC_PATHS = ['/login', '/cadastro', '/planos']

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const ehDesktop = useEhDesktop()

  useEffect(() => {
    if (loading) return

    const isPublic = PUBLIC_PATHS.some(p => pathname.startsWith(p))

    if (!user && !isPublic) {
      router.replace('/login')
      return
    }

    if (user && isPublic) {
      router.replace('/dashboard')
      return
    }

    if (profile?.primeiro_acesso && pathname !== '/primeiro-acesso') {
      router.replace('/primeiro-acesso')
      return
    }
  }, [user, profile, loading, pathname, router])

  useEffect(() => {
    if (!ehDesktop) return
    const params = new URLSearchParams(window.location.search)
    if (params.get('force') === 'mobile') return
    if (pathname.startsWith('/desktop')) return
    router.replace('/desktop' + pathname)
  }, [ehDesktop, pathname, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-slate-400 text-sm">Carregando...</span>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
