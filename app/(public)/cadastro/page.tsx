'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface FormData {
  nomeEmpresa: string
  cnpj: string
  nomeAdmin: string
  email: string
  senha: string
  confirmarSenha: string
}

export default function CadastroPage() {
  const router = useRouter()
  const [passo, setPasso] = useState(1)
  const [form, setForm] = useState<FormData>({
    nomeEmpresa: '', cnpj: '', nomeAdmin: '', email: '', senha: '', confirmarSenha: ''
  })
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)

  const atualizar = (campo: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [campo]: e.target.value }))

  const proximoPasso = () => {
    setErro('')
    if (passo === 1) {
      if (!form.nomeEmpresa.trim()) { setErro('Informe o nome da empresa.'); return }
      setPasso(2)
    }
  }

  const handleCadastro = async () => {
    setErro('')
    if (!form.nomeAdmin.trim()) { setErro('Informe seu nome.'); return }
    if (!form.email.trim()) { setErro('Informe o e-mail.'); return }
    if (form.senha.length < 8) { setErro('Senha deve ter pelo menos 8 caracteres.'); return }
    if (form.senha !== form.confirmarSenha) { setErro('As senhas não coincidem.'); return }

    setLoading(true)
    try {
      const res = await fetch('/api/cadastro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nomeEmpresa: form.nomeEmpresa,
          cnpj: form.cnpj,
          nomeAdmin: form.nomeAdmin,
          email: form.email,
          senha: form.senha,
        }),
      })
      const json = await res.json()
      if (!res.ok) { setErro(json.error ?? 'Erro ao criar conta.'); return }
      router.replace('/login?cadastro=ok')
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center px-4">
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="w-14 h-14 rounded-2xl bg-primary-600 flex items-center justify-center text-3xl">🏗️</div>
        <h1 className="text-2xl font-bold text-white">ObrasFlow</h1>
        <p className="text-slate-400 text-sm">Comece gratuitamente — 14 dias de trial</p>
      </div>

      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4">
        {/* Progresso */}
        <div className="flex items-center gap-2 mb-2">
          {[1, 2].map(n => (
            <div key={n} className={`flex-1 h-1 rounded-full transition-colors ${n <= passo ? 'bg-primary-500' : 'bg-slate-700'}`} />
          ))}
        </div>

        <h2 className="text-lg font-semibold text-white">
          {passo === 1 ? 'Sua empresa' : 'Seus dados'}
        </h2>

        {passo === 1 && (
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Nome da empresa *</label>
              <input
                type="text"
                value={form.nomeEmpresa}
                onChange={atualizar('nomeEmpresa')}
                placeholder="Ex: Construtora Silva Ltda"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">CNPJ (opcional)</label>
              <input
                type="text"
                value={form.cnpj}
                onChange={atualizar('cnpj')}
                placeholder="00.000.000/0000-00"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>
        )}

        {passo === 2 && (
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Seu nome *</label>
              <input
                type="text"
                value={form.nomeAdmin}
                onChange={atualizar('nomeAdmin')}
                placeholder="Nome completo"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">E-mail *</label>
              <input
                type="email"
                value={form.email}
                onChange={atualizar('email')}
                placeholder="seu@email.com"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Senha *</label>
              <input
                type="password"
                value={form.senha}
                onChange={atualizar('senha')}
                placeholder="Mínimo 8 caracteres"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Confirmar senha *</label>
              <input
                type="password"
                value={form.confirmarSenha}
                onChange={atualizar('confirmarSenha')}
                placeholder="Repita a senha"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>
        )}

        {erro && (
          <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
            {erro}
          </p>
        )}

        {passo === 1 ? (
          <button
            onClick={proximoPasso}
            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-medium py-3 rounded-xl transition-colors"
          >
            Continuar
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setPasso(1)}
              className="flex-1 bg-slate-700 hover:bg-slate-600 text-white font-medium py-3 rounded-xl transition-colors"
            >
              Voltar
            </button>
            <button
              onClick={handleCadastro}
              disabled={loading}
              className="flex-1 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-medium py-3 rounded-xl transition-colors"
            >
              {loading ? 'Criando...' : 'Criar conta'}
            </button>
          </div>
        )}

        <p className="text-center text-sm text-slate-400">
          Já tem conta?{' '}
          <Link href="/login" className="text-primary-400 hover:text-primary-300">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
