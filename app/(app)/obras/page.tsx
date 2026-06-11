'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { supabase } from '@/lib/supabase'
import { Obra } from '@/types/database'
import MobileNav from '@/components/MobileNav'

const STATUS_LABEL: Record<string, string> = {
  ativa: 'Ativa', pausada: 'Pausada', concluida: 'Concluída', cancelada: 'Cancelada'
}
const STATUS_COLOR: Record<string, string> = {
  ativa: 'bg-emerald-500/20 text-emerald-300',
  pausada: 'bg-amber-500/20 text-amber-300',
  concluida: 'bg-slate-500/20 text-slate-300',
  cancelada: 'bg-red-500/20 text-red-300',
}

export default function ObrasPage() {
  const { profile } = useAuth()
  const [obras, setObras] = useState<Obra[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!profile?.tenant_id) return
      const { data } = await supabase
        .from('obras')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('criado_em', { ascending: false })
      setObras((data ?? []) as Obra[])
      setLoading(false)
    }
    load()
  }, [profile])

  return (
    <div className="min-h-screen bg-slate-950 pb-20 page-enter">
      <div className="bg-slate-900 border-b border-slate-800 px-4 pt-12 pb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Obras</h1>
        <Link
          href="/obras/nova"
          className="bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"
        >
          + Nova
        </Link>
      </div>

      <div className="px-4 py-4 flex flex-col gap-3">
        {loading && (
          <div className="flex justify-center py-10">
            <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!loading && obras.length === 0 && (
          <div className="text-center py-16">
            <p className="text-4xl mb-3">🏗️</p>
            <p className="text-slate-300 font-medium">Nenhuma obra cadastrada</p>
            <p className="text-slate-500 text-sm mt-1">Crie sua primeira obra para começar.</p>
            <Link href="/obras/nova" className="inline-block mt-4 bg-primary-600 text-white text-sm px-6 py-2.5 rounded-xl">
              Criar obra
            </Link>
          </div>
        )}

        {obras.map(obra => (
          <Link
            key={obra.id}
            href={`/obras/${obra.id}`}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2 hover:border-slate-700 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium text-sm truncate">{obra.nome}</p>
                <p className="text-slate-400 text-xs mt-0.5">{obra.cliente_nome}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${STATUS_COLOR[obra.status]}`}>
                {STATUS_LABEL[obra.status]}
              </span>
            </div>

            {(obra.cidade || obra.uf) && (
              <p className="text-slate-500 text-xs">
                📍 {[obra.cidade, obra.uf].filter(Boolean).join(' — ')}
              </p>
            )}

            {obra.valor_contrato && (
              <p className="text-slate-400 text-xs">
                💰 {obra.valor_contrato.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            )}
          </Link>
        ))}
      </div>

      <MobileNav />
    </div>
  )
}
