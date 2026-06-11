export type Role = 'super_admin' | 'admin' | 'engenheiro' | 'encarregado' | 'financeiro' | 'operacao'

export type TenantStatus = 'trial' | 'ativo' | 'suspenso' | 'cancelado'

export type ObraStatus = 'ativa' | 'pausada' | 'concluida' | 'cancelada'

export type RdoStatus = 'rascunho' | 'enviado' | 'aprovado' | 'reprovado'

export type OsStatus = 'rascunho' | 'emitida' | 'em_execucao' | 'concluida' | 'cancelada'

export type OsPrioridade = 'baixa' | 'media' | 'alta' | 'urgente'

export type MedicaoStatus = 'rascunho' | 'submetido' | 'aprovado' | 'reprovado' | 'faturado'

export type ContratoStatus = 'ativo' | 'encerrado' | 'rescindido' | 'suspenso'

export type FaturaStatus = 'pendente' | 'emitida' | 'paga' | 'vencida' | 'cancelada'

export type OrcamentoStatus = 'rascunho' | 'aprovado' | 'revisao' | 'cancelado'

export type CategoriaItem = 'servicos' | 'materiais' | 'equipamentos' | 'mao_de_obra'

export interface Tenant {
  id: string
  nome: string
  cnpj?: string
  plano_id?: string
  status: TenantStatus
  logo_url?: string
  cor_primaria: string
  stripe_customer_id?: string
  trial_expira_em?: string
  criado_em: string
}

export interface Profile {
  id: string
  tenant_id: string
  nome: string
  email: string
  role: Role
  ativo: boolean
  primeiro_acesso: boolean
  avatar_url?: string
  criado_em: string
}

export interface Obra {
  id: string
  tenant_id: string
  nome: string
  numero_contrato?: string
  cliente_nome: string
  endereco?: string
  cidade?: string
  uf?: string
  cep?: string
  latitude?: number
  longitude?: number
  data_inicio?: string
  data_fim_prevista?: string
  valor_contrato?: number
  status: ObraStatus
  logo_cliente_url?: string
  cor_cliente?: string
  criado_em: string
}

export interface Equipe {
  id: string
  tenant_id: string
  obra_id?: string
  nome: string
  responsavel_id?: string
  ativa: boolean
  criado_em: string
}

export interface Rdo {
  id: string
  tenant_id: string
  obra_id: string
  equipe_id?: string
  numero_rdo?: number
  data: string
  turno?: string
  clima?: string
  temperatura?: number
  atividades?: string
  efetivo?: { funcao: string; quantidade: number }[]
  equipamentos?: { equipamento: string; quantidade: number; horas: number }[]
  ocorrencias?: string
  municipio?: string
  fotos?: { url: string; caption: string; lat?: number; lng?: number }[]
  assinatura_url?: string
  status: RdoStatus
  motivo_reprovacao?: string
  criado_por?: string
  aprovado_por?: string
  aprovado_em?: string
  criado_em: string
}

export interface Orcamento {
  id: string
  tenant_id: string
  obra_id: string
  versao: number
  descricao?: string
  status: OrcamentoStatus
  total_previsto?: number
  criado_por?: string
  aprovado_por?: string
  aprovado_em?: string
  criado_em: string
}

export interface OrcamentoItem {
  id: string
  orcamento_id: string
  tenant_id: string
  codigo_sinapi?: string
  descricao: string
  unidade: string
  quantidade: number
  preco_unitario: number
  preco_total?: number
  categoria?: CategoriaItem
  ordem: number
  criado_em: string
}

export interface OrdemServico {
  id: string
  tenant_id: string
  obra_id: string
  numero_os: string
  titulo: string
  descricao?: string
  responsavel_id?: string
  equipe_id?: string
  orcamento_item_id?: string
  data_emissao: string
  data_prazo?: string
  data_inicio_real?: string
  data_conclusao?: string
  prioridade: OsPrioridade
  status: OsStatus
  valor_estimado?: number
  valor_realizado?: number
  percentual_concluido: number
  fotos?: { url: string; caption: string }[]
  observacoes?: string
  criado_por?: string
  criado_em: string
}

export interface Medicao {
  id: string
  tenant_id: string
  obra_id: string
  orcamento_id?: string
  numero: number
  periodo_inicio: string
  periodo_fim: string
  status: MedicaoStatus
  total_medido?: number
  nota_fiscal?: string
  observacoes?: string
  criado_por?: string
  aprovado_por?: string
  aprovado_em?: string
  criado_em: string
}

export interface MedicaoItem {
  id: string
  medicao_id: string
  tenant_id: string
  orcamento_item_id: string
  descricao: string
  unidade: string
  quantidade_contratada?: number
  quantidade_anterior: number
  quantidade_atual: number
  quantidade_acumulada?: number
  percentual_acumulado?: number
  valor_unitario?: number
  valor_atual?: number
  valor_acumulado?: number
  criado_em: string
}

export interface Contrato {
  id: string
  tenant_id: string
  obra_id: string
  numero: string
  cliente_nome: string
  objeto?: string
  valor_total: number
  data_assinatura?: string
  data_inicio?: string
  data_fim?: string
  reajuste_indice?: string
  arquivo_url?: string
  status: ContratoStatus
  criado_em: string
}

export interface Fatura {
  id: string
  tenant_id: string
  contrato_id?: string
  medicao_id?: string
  numero_nf?: string
  valor: number
  data_emissao?: string
  data_vencimento?: string
  data_pagamento?: string
  status: FaturaStatus
  observacoes?: string
  criado_em: string
}
