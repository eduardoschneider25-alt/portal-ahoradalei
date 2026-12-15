// Content Collections do portal — estrutura pronta para receber as seções da v1.
// Regra permanente: conteúdo jurídico (notícia, artigo, coluna) só entra nestas
// coleções com revisão do Work. Nenhum cálculo de serviço é publicado sem
// validação do Work.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const base = {
  titulo: z.string(),
  descricao: z.string(),
  data: z.coerce.date(),
  autor: z.string().default('Edu Schneider'),
  editoria: z.enum([
    'tribunais',
    'legislativo',
    'trabalhista',
    'consumidor',
    'empresas',
    'carreira',
    'previdenciario',
    'gestante',
    'acidente-de-trabalho',
    'trabalho-remoto',
    'estagiarios-aprendizes',
    'greves-negociacoes',
    'temporario-experiencia',
    'aplicativos',
    'servidor-publico',
    'trabalhador-rural',
    'igualdade-mulher',
    'construcao-civil',
    'saude-mental',
    'offshore',
    'atletas',
    'frigorificos',
    'vigilantes',
    'saude-enfermagem',
    'cuidadores',
    'familia-trabalho',
    'portuarios',
    'frentistas',
    'terceirizados',
    'aeronautas',
    'ferroviarios',
    'eletricitarios',
    'catadores',
    'bombeiros-civis',
  ]).optional(),
  tags: z.array(z.string()).default([]),
  rascunho: z.boolean().default(true),
  revisadoWork: z.boolean().default(false),
};

const noticias = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/noticias' }),
  schema: z.object({
    ...base,
    fonteNome: z.string(),
    fonteUrl: z.string().url(),
    processo: z.string().optional(),
    // Link direto para a decisão/acórdão na fonte oficial (item 9 do
    // backlog: matéria de tribunal traz o link para a decisão).
    decisaoUrl: z.string().url().optional(),
    // Cobertura de sessão (item 15 do backlog — matéria por sessão):
    // antes = nota explicativa (o corpo); durante = atualizações em
    // tempo real + placar parcial; depois = VOD oficial incorporado.
    // Todos opcionais: notícia comum não carrega nenhum destes campos.
    sessaoOrgao: z.string().optional(),
    placar: z.string().optional(),
    atualizacoes: z
      .array(z.object({ hora: z.string(), texto: z.string() }))
      .optional(),
    vodYoutubeId: z.string().optional(),
  }),
});

const artigos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/artigos' }),
  schema: z.object({ ...base }),
});

const colunas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/colunas' }),
  schema: z.object({ ...base, colunista: z.string() }),
});

const videos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/videos' }),
  schema: z.object({
    ...base,
    youtubeId: z.string(),
    duracao: z.string().optional(),
  }),
});

const podcasts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/podcasts' }),
  schema: z.object({
    ...base,
    episodio: z.number(),
    audioUrl: z.string().url().optional(),
    duracao: z.string().optional(),
  }),
});

const audios = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/audios' }),
  schema: z.object({
    ...base,
    audioUrl: z.string().url(),
    duracao: z.string().optional(),
  }),
});

// Jurisprudência (Projeto 29 — plano em ~/workspace/portal/jurisprudencia-plano.md).
// Cada registro é cópia literal de fonte oficial primária, com bloco de
// proveniência obrigatório (seção 3.2 do plano). `liberado` só vira true
// após o Portão de Lançamento (seção 8.7): auditoria da dupla jurídica
// (Work + Claude) + aprovação expressa do Edu. Item não liberado renderiza
// com selo de auditoria e noindex.
const jurisprudencia = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/jurisprudencia' }),
  schema: z.object({
    titulo: z.string(),
    tipo: z.enum([
      'sumula',
      'oj',
      'precedente-normativo',
      'tema-irr',
      'tema-rg',
      'tema-repetitivo',
      'acordao',
    ]),
    tribunal: z.string(),
    orgaoJulgador: z.string(),
    orgaoNome: z.string(),
    numeroEnunciado: z.number().optional(),
    numeroProcesso: z.string().optional(),
    processoParadigma: z.string().optional(),
    tribunalOrigem: z.string().optional(),
    relator: z.string().optional(),
    dataJulgamento: z.string().optional(),
    dataPublicacao: z.string().optional(),
    questao: z.string().optional(),
    situacao: z.enum(['vigente', 'alterado', 'cancelado', 'superado', 'sob-revisao']),
    situacaoFonte: z.string(),
    assuntosFonte: z.string().optional(),
    referenciaLegislativa: z.string().optional(),
    fonteNome: z.string(),
    fonteUrl: z.string().url(),
    fontePublicacao: z.string(),
    coletadoEm: z.string(),
    hashTexto: z.string(),
    hashQuestao: z.string().optional(),
    hashDocumento: z.string(),
    verificacaoEm: z.string(),
    verificacaoResultado: z.enum(['confere', 'divergente']),
    loteAuditoria: z.string(),
    // Tratamento de atualidade (reauditoria do Work, 13/12/2026): nota de
    // ressalva exibida em destaque na página do item e selo de tese
    // superada. Não altera o texto literal da fonte nem o `liberado`.
    notaAtualidade: z.string().optional(),
    teseSuperada: z.boolean().default(false),
    liberado: z.boolean().default(false),
  }),
});

export const collections = { noticias, artigos, colunas, videos, podcasts, audios, jurisprudencia };
