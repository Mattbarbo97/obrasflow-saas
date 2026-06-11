'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { Obra } from '@/types/database'

const TABS = [
  { id: 'rdo',       label: 'RDO',       icon: '📋' },
  { id: 'os',        label: 'OS',        icon: '⚙️' },
  { id: 'orcamento', label: 'Orçamento', icon: '💰' },
  { id: 'medicoes',  label: 'Medição',   icon: '📐' },
  { id: 'contrato',  label: 'Contrato',  icon: '📄' },
]

export default function ObraDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [obra, setObra] = useState<Obra | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('obras').select('*').eq('id', id).single()
      .then(({ data }) => { setObra(data as Obra); setLoading(false) })
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="w-6 h-6 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )

  if (!obra) return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3">
      <p className="text-slate-400">Obra não encontrada.</p>
      <button onClick={() => router.back()} className="text-primary-400 text-sm">Voltar</button>
    </div>
  )

  return (
    <div className="min-h-screen bg-slate-950 pb-6 page-enter">
      {/* Header */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 pt-12 pb-4">
        <button onClick={() => router.back()} className="text-slate-400 text-sm mb-3">‹ Obras</button>
        <h1 className="text-lg font-bold text-white">{obra.nome}</h1>
        <p className="text-slate-400 text-sm">{obra.cliente_nome}</p>
      </div>

      {/* Info rápida */}
      <div className="px-4 py-4 grid grid-cols-2 gap-3">
        {obra.cidade && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <p className="text-slate-500 text-xs">Localização</p>
            <p className="text-white text-sm mt-0.5">{obra.cidade}{obra.uf ? ` — ${obra.uf}` : ''}</p>
          </div>
        )}
        {obra.valor_contrato && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <p className="text-slate-500 text-xs">Valor contrato</p>
            <p className="text-white text-sm mt-0.5">
              {obra.valor_contrato.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>
        )}
        {obra.data_inicio && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <p className="text-slate-500 text-xs">Início</p>
            <p className="text-white text-sm mt-0.5">
              {new Date(obra.data_inicio).toLocaleDateString('pt-BR')}
            </p>
          </div>
        )}
        {obra.data_fim_prevista && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
            <p className="text-slate-500 text-xs">Prazo</p>
            <p className="text-white text-sm mt-0.5">
              {new Date(obra.data_fim_prevista).toLocaleDateString('pt-BR')}
            </p>
          </div>
        )}
      </div>

      {/* Módulos */}
      <div className="px-4">
        <p className="text-slate-400 text-xs uppercase tracking-wider mb-3">Módulos</p>
        <div className="flex flex-col gap-2">
          {TABS.map(tab => (
            <Link
              key={tab.id}
              href={`/obras/${id}/${tab.id}`}
              className="flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3.5 hover:border-slate-700 transition-colors"
            >
              <span className="text-xl">{tab.icon}</span>
              <span className="text-white font-medium text-sm">{tab.label}</span>
              <span className="ml-auto text-slate-600">›</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
