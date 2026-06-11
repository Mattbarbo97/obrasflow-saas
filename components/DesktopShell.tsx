'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { useRole } from '@/hooks/useRole'

const NAV_GESTAO = [
  { href: '/desktop/dashboard',  label: 'Dashboard',       icon: '📊' },
  { href: '/desktop/obras',      label: 'Obras',            icon: '🏗️' },
  { href: '/desktop/relatorios', label: 'Relatórios',       icon: '📋' },
]

const NAV_CADASTROS = [
  { href: '/desktop/configuracoes/usuarios', label: 'Usuários',  icon: '👥' },
  { href: '/desktop/configuracoes/empresa',  label: 'Empresa',   icon: '🏢' },
  { href: '/desktop/configuracoes/plano',    label: 'Plano',     icon: '💳' },
]

export default function DesktopShell({ children }: { children: React.ReactNode }) {
  const { profile, tenant, signOut } = useAuth()
  const { temPermissao } = useRole()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const NavItem = ({ href, label, icon }: { href: string; label: string; icon: string }) => {
    const active = pathname.startsWith(href)
    return (
      <Link
        href={href}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
          active
            ? 'bg-primary-600 text-white font-medium'
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`}
      >
        <span>{icon}</span>
        {sidebarOpen && <span>{label}</span>}
      </Link>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-60' : 'w-16'} transition-all duration-300 bg-slate-900 border-r border-slate-800 flex flex-col`}>
        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b border-slate-800 gap-3">
          {tenant?.logo_url ? (
            <img src={tenant.logo_url} alt="Logo" className="w-8 h-8 rounded object-contain" />
          ) : (
            <div className="w-8 h-8 rounded bg-primary-600 flex items-center justify-center text-white font-bold text-sm">
              {tenant?.nome?.charAt(0) ?? 'O'}
            </div>
          )}
          {sidebarOpen && (
            <span className="font-semibold text-white text-sm truncate">
              {tenant?.nome ?? 'ObrasFlow'}
            </span>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto">
          {sidebarOpen && (
            <p className="text-xs text-slate-500 uppercase tracking-wider px-3 py-1 mt-2">Gestão</p>
          )}
          {NAV_GESTAO.map(item => <NavItem key={item.href} {...item} />)}

          {temPermissao('admin') && (
            <>
              {sidebarOpen && (
                <p className="text-xs text-slate-500 uppercase tracking-wider px-3 py-1 mt-4">Cadastros</p>
              )}
              {NAV_CADASTROS.map(item => <NavItem key={item.href} {...item} />)}
            </>
          )}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-slate-800">
          <div className={`flex items-center gap-3 ${sidebarOpen ? '' : 'justify-center'}`}>
            <div className="w-8 h-8 rounded-full bg-primary-700 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
              {profile?.nome?.charAt(0) ?? '?'}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white truncate">{profile?.nome}</p>
                <p className="text-xs text-slate-400 truncate">{profile?.role}</p>
              </div>
            )}
          </div>
          {sidebarOpen && (
            <button
              onClick={signOut}
              className="mt-2 w-full text-xs text-slate-400 hover:text-red-400 transition-colors text-left px-1"
            >
              Sair
            </button>
          )}
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-slate-900/80 backdrop-blur border-b border-slate-800 flex items-center px-6 gap-4">
          <button
            onClick={() => setSidebarOpen(v => !v)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            ☰
          </button>

          <div className="flex-1" />

          {tenant?.status === 'trial' && (
            <Link
              href="/desktop/configuracoes/plano"
              className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3 py-1 rounded-full hover:bg-amber-500/30 transition-colors"
            >
              Trial ativo — Upgrade
            </Link>
          )}
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
