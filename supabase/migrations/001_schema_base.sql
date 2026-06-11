-- ============================================================
-- ObrasFlow — Migration 001: Schema base multi-tenant
-- Executar no Supabase SQL Editor
-- ============================================================

-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- PLANOS
-- ============================================================
CREATE TABLE IF NOT EXISTS planos (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome       text NOT NULL UNIQUE,
  limite_usuarios int DEFAULT 10,
  limite_obras    int DEFAULT 3,
  preco_mensal    numeric(10,2),
  criado_em  timestamptz DEFAULT now()
);

INSERT INTO planos (nome, limite_usuarios, limite_obras, preco_mensal) VALUES
  ('starter',    10,  3,   197.00),
  ('pro',        50,  15,  497.00),
  ('enterprise', -1,  -1,  NULL)
ON CONFLICT (nome) DO NOTHING;

-- ============================================================
-- TENANTS
-- ============================================================
CREATE TABLE IF NOT EXISTS tenants (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome               text NOT NULL,
  cnpj               text UNIQUE,
  plano_id           uuid REFERENCES planos(id),
  status             text NOT NULL DEFAULT 'trial'
                     CHECK (status IN ('trial','ativo','suspenso','cancelado')),
  logo_url           text,
  cor_primaria       text NOT NULL DEFAULT '#0ea5e9',
  stripe_customer_id text,
  trial_expira_em    timestamptz DEFAULT (now() + interval '14 days'),
  criado_em          timestamptz DEFAULT now()
);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id             uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL REFERENCES tenants(id),
  nome           text NOT NULL,
  email          text NOT NULL,
  role           text NOT NULL DEFAULT 'operacao'
                 CHECK (role IN ('super_admin','admin','engenheiro','encarregado','financeiro','operacao')),
  ativo          boolean NOT NULL DEFAULT true,
  primeiro_acesso boolean NOT NULL DEFAULT true,
  avatar_url     text,
  criado_em      timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "profiles_select_own_tenant" ON profiles
  FOR SELECT USING (
    tenant_id = (SELECT tenant_id FROM profiles p2 WHERE p2.id = auth.uid())
    OR auth.uid() = id
  );

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Trigger: auto-criar profile ao registrar usuário (para cadastro via API usa upsert manual)
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  -- Profile criado manualmente via API route com service role
  RETURN NEW;
END;
$$;

-- ============================================================
-- OBRAS
-- ============================================================
CREATE TABLE IF NOT EXISTS obras (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id         uuid NOT NULL REFERENCES tenants(id),
  nome              text NOT NULL,
  numero_contrato   text,
  cliente_nome      text NOT NULL,
  endereco          text,
  cidade            text,
  uf                char(2),
  cep               text,
  latitude          numeric,
  longitude         numeric,
  data_inicio       date,
  data_fim_prevista date,
  valor_contrato    numeric(15,2),
  status            text NOT NULL DEFAULT 'ativa'
                    CHECK (status IN ('ativa','pausada','concluida','cancelada')),
  logo_cliente_url  text,
  cor_cliente       text,
  criado_em         timestamptz DEFAULT now()
);

ALTER TABLE obras ENABLE ROW LEVEL SECURITY;

CREATE POLICY "obras_tenant" ON obras
  FOR ALL USING (
    tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
  );

-- ============================================================
-- EQUIPES
-- ============================================================
CREATE TABLE IF NOT EXISTS equipes (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES tenants(id),
  obra_id        uuid REFERENCES obras(id),
  nome           text NOT NULL,
  responsavel_id uuid REFERENCES profiles(id),
  ativa          boolean NOT NULL DEFAULT true,
  criado_em      timestamptz DEFAULT now()
);

ALTER TABLE equipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "equipes_tenant" ON equipes
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE TABLE IF NOT EXISTS equipe_membros (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  equipe_id   uuid NOT NULL REFERENCES equipes(id) ON DELETE CASCADE,
  profile_id  uuid NOT NULL REFERENCES profiles(id),
  data_entrada date DEFAULT CURRENT_DATE,
  data_saida   date,
  ativo        boolean NOT NULL DEFAULT true
);

ALTER TABLE equipe_membros ENABLE ROW LEVEL SECURITY;
CREATE POLICY "equipe_membros_via_equipe" ON equipe_membros
  FOR ALL USING (
    equipe_id IN (SELECT id FROM equipes WHERE tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()))
  );

-- ============================================================
-- RDOS
-- ============================================================
CREATE TABLE IF NOT EXISTS rdos (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           uuid NOT NULL REFERENCES tenants(id),
  obra_id             uuid NOT NULL REFERENCES obras(id),
  equipe_id           uuid REFERENCES equipes(id),
  numero_rdo          int,
  data                date NOT NULL,
  turno               text,
  clima               text,
  temperatura         numeric,
  atividades          text,
  efetivo             jsonb,
  equipamentos        jsonb,
  ocorrencias         text,
  municipio           text,
  fotos               jsonb,
  assinatura_url      text,
  status              text NOT NULL DEFAULT 'rascunho'
                      CHECK (status IN ('rascunho','enviado','aprovado','reprovado')),
  motivo_reprovacao   text,
  criado_por          uuid REFERENCES profiles(id),
  aprovado_por        uuid REFERENCES profiles(id),
  aprovado_em         timestamptz,
  criado_em           timestamptz DEFAULT now()
);

ALTER TABLE rdos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rdos_tenant" ON rdos
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- ORÇAMENTOS
-- ============================================================
CREATE TABLE IF NOT EXISTS orcamentos (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id     uuid NOT NULL REFERENCES tenants(id),
  obra_id       uuid NOT NULL REFERENCES obras(id),
  versao        int NOT NULL DEFAULT 1,
  descricao     text,
  status        text NOT NULL DEFAULT 'rascunho'
                CHECK (status IN ('rascunho','aprovado','revisao','cancelado')),
  criado_por    uuid REFERENCES profiles(id),
  aprovado_por  uuid REFERENCES profiles(id),
  aprovado_em   timestamptz,
  criado_em     timestamptz DEFAULT now()
);

ALTER TABLE orcamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orcamentos_tenant" ON orcamentos
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE TABLE IF NOT EXISTS orcamento_itens (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  orcamento_id   uuid NOT NULL REFERENCES orcamentos(id) ON DELETE CASCADE,
  tenant_id      uuid NOT NULL REFERENCES tenants(id),
  codigo_sinapi  text,
  descricao      text NOT NULL,
  unidade        text NOT NULL,
  quantidade     numeric(15,4) NOT NULL,
  preco_unitario numeric(15,4) NOT NULL,
  preco_total    numeric(15,2) GENERATED ALWAYS AS (quantidade * preco_unitario) STORED,
  categoria      text CHECK (categoria IN ('servicos','materiais','equipamentos','mao_de_obra')),
  ordem          int NOT NULL DEFAULT 0,
  criado_em      timestamptz DEFAULT now()
);

ALTER TABLE orcamento_itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "orcamento_itens_tenant" ON orcamento_itens
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- ORDENS DE SERVIÇO
-- ============================================================
CREATE TABLE IF NOT EXISTS ordens_servico (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id           uuid NOT NULL REFERENCES tenants(id),
  obra_id             uuid NOT NULL REFERENCES obras(id),
  numero_os           text NOT NULL,
  titulo              text NOT NULL,
  descricao           text,
  responsavel_id      uuid REFERENCES profiles(id),
  equipe_id           uuid REFERENCES equipes(id),
  orcamento_item_id   uuid REFERENCES orcamento_itens(id),
  data_emissao        date NOT NULL DEFAULT CURRENT_DATE,
  data_prazo          date,
  data_inicio_real    date,
  data_conclusao      date,
  prioridade          text NOT NULL DEFAULT 'media'
                      CHECK (prioridade IN ('baixa','media','alta','urgente')),
  status              text NOT NULL DEFAULT 'rascunho'
                      CHECK (status IN ('rascunho','emitida','em_execucao','concluida','cancelada')),
  valor_estimado      numeric(15,2),
  valor_realizado     numeric(15,2),
  percentual_concluido int NOT NULL DEFAULT 0,
  fotos               jsonb,
  observacoes         text,
  criado_por          uuid REFERENCES profiles(id),
  criado_em           timestamptz DEFAULT now()
);

ALTER TABLE ordens_servico ENABLE ROW LEVEL SECURITY;
CREATE POLICY "os_tenant" ON ordens_servico
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- MEDIÇÕES
-- ============================================================
CREATE TABLE IF NOT EXISTS medicoes (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id      uuid NOT NULL REFERENCES tenants(id),
  obra_id        uuid NOT NULL REFERENCES obras(id),
  orcamento_id   uuid REFERENCES orcamentos(id),
  numero         int NOT NULL,
  periodo_inicio date NOT NULL,
  periodo_fim    date NOT NULL,
  status         text NOT NULL DEFAULT 'rascunho'
                 CHECK (status IN ('rascunho','submetido','aprovado','reprovado','faturado')),
  total_medido   numeric(15,2),
  nota_fiscal    text,
  observacoes    text,
  criado_por     uuid REFERENCES profiles(id),
  aprovado_por   uuid REFERENCES profiles(id),
  aprovado_em    timestamptz,
  criado_em      timestamptz DEFAULT now()
);

ALTER TABLE medicoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medicoes_tenant" ON medicoes
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE TABLE IF NOT EXISTS medicao_itens (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medicao_id            uuid NOT NULL REFERENCES medicoes(id) ON DELETE CASCADE,
  tenant_id             uuid NOT NULL REFERENCES tenants(id),
  orcamento_item_id     uuid NOT NULL REFERENCES orcamento_itens(id),
  descricao             text NOT NULL,
  unidade               text NOT NULL,
  quantidade_contratada numeric(15,4),
  quantidade_anterior   numeric(15,4) NOT NULL DEFAULT 0,
  quantidade_atual      numeric(15,4) NOT NULL DEFAULT 0,
  quantidade_acumulada  numeric(15,4) GENERATED ALWAYS AS (quantidade_anterior + quantidade_atual) STORED,
  percentual_acumulado  numeric(5,2),
  valor_unitario        numeric(15,4),
  valor_atual           numeric(15,2),
  valor_acumulado       numeric(15,2),
  criado_em             timestamptz DEFAULT now()
);

ALTER TABLE medicao_itens ENABLE ROW LEVEL SECURITY;
CREATE POLICY "medicao_itens_tenant" ON medicao_itens
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- CONTRATOS
-- ============================================================
CREATE TABLE IF NOT EXISTS contratos (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenants(id),
  obra_id          uuid NOT NULL REFERENCES obras(id),
  numero           text NOT NULL,
  cliente_nome     text NOT NULL,
  objeto           text,
  valor_total      numeric(15,2) NOT NULL,
  data_assinatura  date,
  data_inicio      date,
  data_fim         date,
  reajuste_indice  text,
  arquivo_url      text,
  status           text NOT NULL DEFAULT 'ativo'
                   CHECK (status IN ('ativo','encerrado','rescindido','suspenso')),
  criado_em        timestamptz DEFAULT now()
);

ALTER TABLE contratos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "contratos_tenant" ON contratos
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- FATURAS
-- ============================================================
CREATE TABLE IF NOT EXISTS faturas (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id        uuid NOT NULL REFERENCES tenants(id),
  contrato_id      uuid REFERENCES contratos(id),
  medicao_id       uuid REFERENCES medicoes(id),
  numero_nf        text,
  valor            numeric(15,2) NOT NULL,
  data_emissao     date,
  data_vencimento  date,
  data_pagamento   date,
  status           text NOT NULL DEFAULT 'pendente'
                   CHECK (status IN ('pendente','emitida','paga','vencida','cancelada')),
  observacoes      text,
  criado_em        timestamptz DEFAULT now()
);

ALTER TABLE faturas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "faturas_tenant" ON faturas
  FOR ALL USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- NOTIFICAÇÕES
-- ============================================================
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id  uuid NOT NULL REFERENCES tenants(id),
  profile_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint   text NOT NULL,
  p256dh     text NOT NULL,
  auth       text NOT NULL,
  criado_em  timestamptz DEFAULT now()
);

ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "push_own" ON push_subscriptions
  FOR ALL USING (profile_id = auth.uid());

CREATE TABLE IF NOT EXISTS notificacoes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id       uuid REFERENCES tenants(id),
  destinatario_id uuid REFERENCES profiles(id),
  tipo            text NOT NULL,
  titulo          text NOT NULL,
  corpo           text,
  lida            boolean NOT NULL DEFAULT false,
  dados           jsonb,
  criado_em       timestamptz DEFAULT now()
);

ALTER TABLE notificacoes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "notificacoes_own" ON notificacoes
  FOR ALL USING (destinatario_id = auth.uid());

-- ============================================================
-- AUDITORIA
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id    uuid REFERENCES tenants(id),
  profile_id   uuid REFERENCES profiles(id),
  tabela       text NOT NULL,
  registro_id  uuid,
  acao         text NOT NULL,
  dados_antes  jsonb,
  dados_depois jsonb,
  ip           text,
  criado_em    timestamptz DEFAULT now()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "audit_admin_only" ON audit_logs
  FOR SELECT USING (
    tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid())
    AND (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin','super_admin')
  );

-- Limpeza automática (retenção 1 ano)
CREATE OR REPLACE FUNCTION limpar_audit_antigos()
RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  DELETE FROM audit_logs WHERE criado_em < now() - interval '1 year';
END;
$$;

-- ============================================================
-- STORAGE BUCKETS
-- ============================================================
INSERT INTO storage.buckets (id, name, public) VALUES
  ('fotos-rdo', 'fotos-rdo', false),
  ('assinaturas', 'assinaturas', false),
  ('logos', 'logos', true),
  ('contratos-pdf', 'contratos-pdf', false)
ON CONFLICT (id) DO NOTHING;
