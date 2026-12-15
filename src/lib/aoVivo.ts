// Agenda ordinária de referência das transmissões ao vivo (item 13 do
// backlog; Estudo E, requisito R-E2 do caderno do portal).
//
// Regras permanentes do Estudo E:
// - Só entra EMBED OFICIAL do YouTube, testado. Em 2026-12-08 os IDs de
//   canal abaixo foram verificados um a um na página oficial de cada
//   canal no YouTube e o embed de live (endpoint
//   youtube.com/embed/live_stream?channel=<ID>) foi testado canal a
//   canal: a incorporação está LIBERADA nos cinco canais — STF, STJ,
//   TST, TSE e TV Justiça (resposta 200 do endpoint de embed e oEmbed
//   200 com iframe do vídeo ao vivo de cada canal). Por isso a página
//   exibe o PLAYER INCORPORADO durante a janela de transmissão; o botão
//   de link para o canal oficial fica como alternativa secundária.
// - Canal da TV Justiça verificado (referência para itens futuros da
//   agenda): "Rádio e TV Justiça", UC0qlZ5jxxueKNzUERcrllNw,
//   youtube.com/tvjusticaoficial — embed de live liberado no teste de
//   2026-12-08.
// - ATENÇÃO (correção de 2026-12-08, bug das 21:08): o teste acima prova
//   que a incorporação é PERMITIDA, não que o player se comporte quando
//   o canal NÃO está transmitindo: fora do ar, o embed live_stream
//   exibe a tela crua de erro do YouTube ("Este vídeo não está
//   disponível"). A agenda ordinária é só uma janela de relógio — a
//   sessão pode terminar antes, ser adiada ou não ocorrer (ex.: 08/12,
//   Dia da Justiça, sem sessão no TSE). Por isso a página /ao-vivo
//   monta o player com a API de iframe do YouTube e só o mantém se um
//   vídeo ao vivo de verdade for confirmado; sem transmissão, exibe o
//   estado próprio "Sem transmissão agora" + botão para o canal
//   oficial, com nova tentativa a cada 60s dentro da janela. NUNCA
//   voltar a exibir o embed live_stream sem essa verificação.
// - Nunca baixar, re-hospedar ou retransmitir sinal de tribunal.
// - A agenda semanal definitiva é reconstruída toda segunda-feira a
//   partir dos calendários oficiais de sessões de cada órgão (item 14
//   do backlog). Os horários abaixo são a agenda ORDINÁRIA de
//   referência; sessões extraordinárias e recessos alteram a grade.

export interface Transmissao {
  orgao: string;
  sessao: string;
  /** Dias da semana: 0 = domingo … 6 = sábado. */
  dias: number[];
  hora: number;
  minuto: number;
  /** Duração típica da janela de transmissão, em minutos. */
  duracaoMin: number;
  /** Canal oficial do órgão (YouTube ou site oficial). */
  canalUrl?: string;
  /** ID do canal oficial do órgão no YouTube (UC…), verificado na
   *  página do canal e com o embed de live testado (liberado em
   *  2026-12-08 para STF, STJ, TST, TSE e TV Justiça). Com ele, a
   *  página incorpora a transmissão ao vivo do canal
   *  (embed/live_stream?channel=<ID>) durante a janela da sessão. */
  youtubeChannelId?: string;
  /** ID de um vídeo específico oficial no YouTube — quando presente,
   *  tem prioridade sobre o live_stream do canal. Só preencher após o
   *  teste de incorporação do checklist (erros 101/150 = embed
   *  desativado). */
  youtubeId?: string;
}

export const AGENDA_AO_VIVO: Transmissao[] = [
  {
    orgao: 'TST',
    sessao: 'Turmas — sessões de julgamento',
    dias: [3],
    hora: 9,
    minuto: 0,
    duracaoMin: 240,
    canalUrl: 'https://www.youtube.com/tst',
    youtubeChannelId: 'UC6PpjezXs_gRswQtqlo0bHA',
  },
  {
    orgao: 'TST',
    sessao: 'SDI-2 — sessão de julgamento (TV Justiça)',
    dias: [2],
    hora: 9,
    minuto: 0,
    duracaoMin: 240,
    canalUrl: 'https://www.youtube.com/tst',
    youtubeChannelId: 'UC6PpjezXs_gRswQtqlo0bHA',
  },
  {
    orgao: 'STF',
    sessao: 'Turmas — sessões de julgamento',
    dias: [2],
    hora: 14,
    minuto: 0,
    duracaoMin: 240,
    canalUrl: 'https://www.youtube.com/stf',
    youtubeChannelId: 'UCsW4QSB1USsu9ouuFUWe4Iw',
  },
  {
    orgao: 'STF',
    sessao: 'Plenário — sessão de julgamento',
    dias: [3, 4],
    hora: 14,
    minuto: 0,
    duracaoMin: 300,
    canalUrl: 'https://www.youtube.com/stf',
    youtubeChannelId: 'UCsW4QSB1USsu9ouuFUWe4Iw',
  },
  {
    orgao: 'STJ',
    sessao: 'Turmas — sessões de julgamento',
    dias: [2],
    hora: 14,
    minuto: 0,
    duracaoMin: 240,
    canalUrl: 'https://www.youtube.com/@stjnoticias',
    youtubeChannelId: 'UCfO_b7sApXI23VnsljvSAJg',
  },
  {
    orgao: 'STJ',
    sessao: 'Seções e Corte Especial — sessões de julgamento',
    dias: [3],
    hora: 14,
    minuto: 0,
    duracaoMin: 240,
    canalUrl: 'https://www.youtube.com/@stjnoticias',
    youtubeChannelId: 'UCfO_b7sApXI23VnsljvSAJg',
  },
  {
    orgao: 'TSE',
    sessao: 'Sessão plenária',
    dias: [4],
    hora: 10,
    minuto: 0,
    duracaoMin: 180,
    canalUrl: 'https://www.youtube.com/@justicaeleitoral',
    youtubeChannelId: 'UC1kilS1DdyYOEGItHPRukBw',
  },
  {
    orgao: 'TSE',
    sessao: 'Sessão plenária',
    dias: [2],
    hora: 19,
    minuto: 0,
    duracaoMin: 180,
    canalUrl: 'https://www.youtube.com/@justicaeleitoral',
    youtubeChannelId: 'UC1kilS1DdyYOEGItHPRukBw',
  },
];

// Registro de canais oficiais de tribunais/órgãos para o ao vivo
// (sprint 2026-12-11, projeto 65): o corpo da tarefa falava em "20 IDs
// já coletados", mas a varredura desta rodada em todo o workspace
// (portal, diretorias, painel e memória) NÃO localizou nenhuma lista
// de 20 IDs — os únicos IDs verificados na casa são os cinco abaixo,
// testados um a um em 2026-12-08 (ver o cabeçalho deste arquivo), mais
// a TV Justiça, registrada e testada na mesma data. NENHUM ID foi
// inventado para completar a conta: os demais órgãos entram neste
// registro somente com ID conferido na página oficial do canal.
export interface CanalAoVivo {
  orgao: string;
  canalUrl: string;
  youtubeChannelId: string;
  /** Situação da verificação do embed de live (2026-12-08). */
  embedLive: 'liberado' | 'nao-testado';
}
export const CANAIS_AO_VIVO: CanalAoVivo[] = [
  { orgao: 'STF', canalUrl: 'https://www.youtube.com/stf', youtubeChannelId: 'UCsW4QSB1USsu9ouuFUWe4Iw', embedLive: 'liberado' },
  { orgao: 'STJ', canalUrl: 'https://www.youtube.com/@stjnoticias', youtubeChannelId: 'UCfO_b7sApXI23VnsljvSAJg', embedLive: 'liberado' },
  { orgao: 'TST', canalUrl: 'https://www.youtube.com/tst', youtubeChannelId: 'UC6PpjezXs_gRswQtqlo0bHA', embedLive: 'liberado' },
  { orgao: 'TSE', canalUrl: 'https://www.youtube.com/@justicaeleitoral', youtubeChannelId: 'UC1kilS1DdyYOEGItHPRukBw', embedLive: 'liberado' },
  { orgao: 'TV Justiça', canalUrl: 'https://www.youtube.com/tvjusticaoficial', youtubeChannelId: 'UC0qlZ5jxxueKNzUERcrllNw', embedLive: 'liberado' },
];

export const NOMES_DIAS = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
] as const;
