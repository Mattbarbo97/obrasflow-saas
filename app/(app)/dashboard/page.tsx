'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import MobileNav from '@/components/MobileNav'

interface Stats {
  obras: number
  rdos_mes: number
  os_abertas: number
  usuarios: number
}

export default function DashboardPage() {
  const { profile, tenant } = useAuth()
  const [stats, setStats] = useState<Stats>({ obras: 0, rdos_mes: 0, os_abertas: 0, usuarios: 0 })

  useEffect(() => {
    const load = async () => {
      if (!profile?.tenant_id) return
      const tid = profile.tenant_id

      const [obras, rdos, os, users] = await Promise.all([
        supabase.from('obras').select('id', { count: 'exact', head: true }).eq('tenant_id', tid).eq('status', 'ativa'),
        supabase.from('rdos').select('id', { count: 'exact', head: true }).eq('tenant_id', tid).gte('criado_em', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
        supabase.from('ordens_servico').select('id', { count: 'exact', head: true }).eq('tenant_id', tid).in('status', ['emitida', 'em_execucao']),
        supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('tenant_id', tid).eq('ativo', true),
      ])

      setStats({
        obras: obras.count ?? 0,
        rdos_mes: rdos.count ?? 0,
        os_abertas: os.count ?? 0,
        usuarios: users.count ?? 0,
      })
    }
    load()
  }, [profile])

  const hora = new Date().getHours()
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'

  return (
    <div className="min-h-screen bg-slate-950 pb-20 page-enter">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 pt-12 pb-6">
        <p className="text-slate-400 text-sm">{saudacao},</p>
        <h1 className="text-xl font-bold text-white">{profile?.nome?.split(' ')[0]}</h1>
        <p className="text-slate-500 text-xs mt-1">{tenant?.nome}</p>
      </div>

      <div className="px-4 py-5 flex flex-col gap-5">
        {/* Trial banner */}
        {tenant?.status === 'trial' && (
          <Link href="/configuracoes/plano" className="block bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4">
            <p className="text-amber-300 font-medium text-sm">⏳ Trial ativo</p>
            <p className="text-amber-400/70 text-xs mt-1">Faça upgrade para continuar após o período gratuito.</p>
          </Link>
        )}

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Obras ativas',    value: stats.obras,    icon: '🏗️', href: '/obras' },
            { label: 'RDOs este mês',   value: stats.rdos_mes, icon: '📋', href: '/obras' },
            { label: 'OS em aberto',    value: stats.os_abertas,icon: '⚙️', href: '/obras' },
            { label: 'Usuários ativos', value: stats.usuarios, icon: '👥', href: '/configuracoes/usuarios' },
          ].map(item => (
            <Link key={item.label} href={item.href} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-slate-700 transition-colors">
              <p className="text-2xl mb-1">{item.icon}</p>
              <p className="text-2xl font-bold text-white">{item.value}</p>
              <p className="text-slate-400 text-xs mt-1">{item.label}</p>
            </Link>
          ))}
        </div>

        {/* Quick actions */}
        <div>
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-3">Ações rápidas</p>
          <div className="flex flex-col gap-2">
            <Link href="/obras" className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 hover:border-slate-700 transition-colors">
              <span className="text-xl">🏗️</span>
              <div>
                <p className="text-white text-sm font-medium">Ver obras</p>
                <p className="text-slate-400 text-xs">Gerenciar obras e relatórios</p>
              </div>
              <span className="ml-auto text-slate-600">›</span>
            </Link>
            <Link href="/relatorios" className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 hover:border-slate-700 transition-colors">
              <span className="text-xl">📊</span>
              <div>
                <p className="text-white text-sm font-medium">Relatórios</p>
                <p className="text-slate-400 text-xs">Dashboard gerencial</p>
              </div>
              <span className="ml-auto text-slate-600">›</span>
            </Link>
          </div>
        </div>
      </div>

      <MobileNav />
    </div>
  )
}
