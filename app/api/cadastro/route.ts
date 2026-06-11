import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST(req: NextRequest) {
  try {
    const { nomeEmpresa, cnpj, nomeAdmin, email, senha } = await req.json()

    if (!nomeEmpresa || !nomeAdmin || !email || !senha) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando.' }, { status: 400 })
    }

    // 1. Buscar plano starter
    const { data: plano } = await supabaseAdmin
      .from('planos')
      .select('id')
      .eq('nome', 'starter')
      .single()

    // 2. Criar tenant
    const { data: tenant, error: tenantError } = await supabaseAdmin
      .from('tenants')
      .insert({ nome: nomeEmpresa, cnpj: cnpj || null, plano_id: plano?.id ?? null })
      .select('id')
      .single()

    if (tenantError || !tenant) {
      return NextResponse.json({ error: 'Erro ao criar empresa.' }, { status: 500 })
    }

    // 3. Criar usuário no Supabase Auth
    const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    })

    if (authError || !authUser.user) {
      // Rollback tenant
      await supabaseAdmin.from('tenants').delete().eq('id', tenant.id)
      const msg = authError?.message?.includes('already registered')
        ? 'Este e-mail já está em uso.'
        : 'Erro ao criar usuário.'
      return NextResponse.json({ error: msg }, { status: 400 })
    }

    // 4. Criar profile como admin
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .upsert({
        id: authUser.user.id,
        tenant_id: tenant.id,
        nome: nomeAdmin,
        email,
        role: 'admin',
        primeiro_acesso: false,
      })

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(authUser.user.id)
      await supabaseAdmin.from('tenants').delete().eq('id', tenant.id)
      return NextResponse.json({ error: 'Erro ao configurar perfil.' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[cadastro]', err)
    return NextResponse.json({ error: 'Erro interno.' }, { status: 500 })
  }
}
