# ObrasFlow SaaS

Plataforma SaaS multi-tenant para gestão completa de obras civis.

## Stack

- **Next.js 15** (App Router)
- **TypeScript** (strict)
- **Tailwind CSS**
- **Supabase** (Auth + PostgreSQL + Storage + Realtime)
- **Vercel** (deploy)

## Setup — Parte 1

### 1. Criar projeto Supabase

1. Acesse [supabase.com](https://supabase.com) → New Project
2. Anote: `Project URL` e `anon key` e `service_role key`

### 2. Rodar migrations

No **SQL Editor** do Supabase, execute em ordem:

```
supabase/migrations/001_schema_base.sql
```

### 3. Configurar variáveis de ambiente

```bash
cp .env.local.example .env.local
# Preencher com suas chaves do Supabase
```

### 4. Instalar dependências

```bash
npm install
```

### 5. Rodar localmente

```bash
npm run dev
```

### 6. Deploy no Vercel

```bash
git init
git add -A
git commit -m "feat: ObrasFlow Parte 1 — setup inicial"
git remote add origin https://github.com/SEU_USUARIO/obrasflow-saas.git
git push -u origin main
```

Configurar no Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_URL`

---

## Módulos (roadmap)

| Parte | Módulo | Status |
|-------|--------|--------|
| 1 | Auth + Tenant + AppShell | ✅ |
| 2 | Obras + RDO wizard | ⏳ |
| 3 | Orçamento + Ordem de Serviço | ⏳ |
| 4 | Medição / Boletim | ⏳ |
| 5 | Contrato + Faturamento | ⏳ |
| 6 | Painel admin + Stripe + PWA | ⏳ |

## Roles

| Role | Descrição |
|------|-----------|
| `super_admin` | Acesso global (todos os tenants) |
| `admin` | Gestão total da construtora |
| `engenheiro` | RDO, OS, Medição, aprovações |
| `encarregado` | Criar RDO e OS |
| `financeiro` | Contratos, faturas, orçamentos |
| `operacao` | Visualização de OS atribuídas |

## Desktop Detection

**NUNCA usar `window.innerWidth`** — sempre usar User-Agent via `useEhDesktop()`.  
Override via `?force=mobile` na URL.
