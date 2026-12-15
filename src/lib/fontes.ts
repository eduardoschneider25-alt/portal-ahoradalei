// Fontes oficiais da seção de notícias (item 16 do backlog; decisão D13
// do caderno do portal). Lista ÚNICA usada pela página /noticias e pela
// rotina editorial: toda notícia do portal nasce de uma destas fontes,
// com crédito visível ("Fonte: X") e link para a matéria original.
//
// Regras permanentes:
// - NENHUMA notícia é publicada enquanto o formato da republicação
//   (pendência P1 do caderno) não for confirmado pelo Work — item 17.
// - Comentário próprio sobre notícia é conteúdo jurídico: só publica
//   com revisão do Work (campo `revisadoWork` da coleção `noticias`).
// - Documento interno de acompanhamento (verificação de endereços,
//   diligências e regras de uso): ~/workspace/portal/fontes/fontes-oficiais-noticias.md

export interface FonteOficial {
  /** Nome curto do órgão/agência, como aparece no crédito. */
  nome: string;
  /** Crédito exibido em cada matéria republicada. */
  credito: string;
  /** Página oficial de notícias da fonte. */
  url: string;
  /** Editorias do portal alimentadas por esta fonte. */
  editorias: string[];
  /** Ordem editorial: 1 = prioridade máxima (trabalhista). */
  prioridade: 1 | 2 | 3;
}

export const FONTES_OFICIAIS: FonteOficial[] = [
  {
    nome: 'TST',
    credito: 'Fonte: TST',
    url: 'https://www.tst.jus.br/noticias',
    editorias: ['trabalhista', 'tribunais'],
    prioridade: 1,
  },
  {
    nome: 'TRT-2 (SP)',
    credito: 'Fonte: TRT-2',
    url: 'https://ww2.trt2.jus.br/noticias/',
    editorias: ['trabalhista', 'tribunais'],
    prioridade: 1,
  },
  {
    nome: 'TRT-15 (Campinas)',
    credito: 'Fonte: TRT-15',
    url: 'https://portal.trt15.jus.br/noticias',
    editorias: ['trabalhista', 'tribunais'],
    prioridade: 1,
  },
  {
    nome: 'MPT',
    credito: 'Fonte: MPT',
    url: 'https://mpt.mp.br/',
    editorias: ['trabalhista'],
    prioridade: 1,
  },
  {
    nome: 'STF',
    credito: 'Fonte: STF',
    url: 'https://portal.stf.jus.br/noticias/',
    editorias: ['tribunais'],
    prioridade: 2,
  },
  {
    nome: 'STJ',
    credito: 'Fonte: STJ',
    url: 'https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/Noticias.aspx',
    editorias: ['tribunais', 'consumidor'],
    prioridade: 2,
  },
  {
    nome: 'CNJ',
    credito: 'Fonte: CNJ',
    url: 'https://www.cnj.jus.br/noticias/',
    editorias: ['tribunais', 'carreira'],
    prioridade: 2,
  },
  {
    nome: 'TJSP',
    credito: 'Fonte: TJSP',
    url: 'https://www.tjsp.jus.br/Noticias',
    editorias: ['tribunais', 'consumidor'],
    prioridade: 2,
  },
  {
    nome: 'TSE',
    credito: 'Fonte: TSE',
    url: 'https://www.tse.jus.br/comunicacao/noticias',
    editorias: ['tribunais', 'legislativo'],
    prioridade: 2,
  },
  {
    nome: 'Agência Brasil',
    credito: 'Fonte: Agência Brasil',
    url: 'https://agenciabrasil.ebc.com.br/justica',
    editorias: ['tribunais', 'legislativo', 'trabalhista'],
    prioridade: 2,
  },
  {
    nome: 'Câmara dos Deputados',
    credito: 'Fonte: Câmara dos Deputados',
    url: 'https://www.camara.leg.br/noticias',
    editorias: ['legislativo'],
    prioridade: 3,
  },
  {
    nome: 'Senado Federal',
    credito: 'Fonte: Senado Federal',
    url: 'https://www12.senado.leg.br/noticias',
    editorias: ['legislativo'],
    prioridade: 3,
  },
];
