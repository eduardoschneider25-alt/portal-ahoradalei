// Motor da Consulta de Prazos — Lote 2 do portal (serviços, item 22).
//
// NATUREZA: diferente das calculadoras — não calcula dinheiro, conta
// PRAZOS trabalhistas de direito material e devolve DATAS. Só entra
// aqui o que tem fundamento legal expresso e citável, conferido no
// texto oficial (Planalto) em 13/12/2026. Tudo o mais é PENDENTE DE
// VALIDAÇÃO da dupla jurídica (Work × Claude) e está listado no fim
// deste cabeçalho e na página — a ferramenta NÃO é calculadora
// processual nesta versão.
//
// REGRAS IMPLEMENTADAS (fundamento expresso):
// (i)   Verbas rescisórias: pagamento e entrega dos documentos até 10
//       dias CORRIDOS contados do término do contrato — CLT, art. 477,
//       § 6º. A multa do § 8º é apenas SINALIZADA (equivale a um
//       salário, salvo se o trabalhador deu causa à mora); não é
//       calculada — depende do fato do atraso e do salário.
// (ii)  Seguro-desemprego: requerimento do 7º ao 120º dia subsequente
//       à dispensa. CORREÇÃO DE FUNDAMENTO registrada em 13/12/2026:
//       a tarefa citava "Lei 7.998/1990, art. 5º", mas o art. 5º trata
//       das parcelas; o marco inicial (a partir do 7º dia) está no
//       art. 6º da Lei 7.998/1990, e o limite de 120 dias NÃO está na
//       lei — vem da Resolução CODEFAT nº 957/2022 (sucessora da
//       Resolução nº 467/2005, art. 14), cuja legalidade foi
//       reconhecida pelo STJ no Tema repetitivo 1.136. Escopo: só o
//       trabalhador formal; o empregado doméstico tem janela própria
//       (7º ao 90º dia — LC 150/2015) e fica FORA desta versão.
// (iii) Prescrição: bienal de 2 anos do fim do contrato para ajuizar
//       e quinquenal de 5 anos de alcance — CLT, art. 11 (e CF, art.
//       7º, XXIX). ATENÇÃO: pela Súmula 308, I, do TST, o quinquênio
//       conta para trás da data do AJUIZAMENTO, não do fim do
//       contrato. Como a data do ajuizamento é escolha futura do
//       usuário, o motor mostra o corte quinquenal apenas na hipótese
//       expressa de ajuizamento no último dia do biênio.
// (iv)  Aviso-prévio proporcional: 30 dias + 3 por ano completo de
//       serviço, até o teto de 90 — Lei 12.506/2011, art. 1º e
//       parágrafo único. Devolve a data final projetada.
// (v)   13º salário: 1ª parcela até 30/11 e 2ª até 20/12 do ano —
//       Lei 4.090/1962 e Lei 4.749/1965, arts. 1º e 2º. Quando 20/12
//       não é dia útil, exibe também a data OPERACIONAL (último dia
//       útil anterior), como decidido na calculadora de 13º (em 2026:
//       20/12 é domingo → 18/12/2026).
// (vi)  Férias: pagamento até 2 dias antes do início do gozo — CLT,
//       art. 145; fim do período concessivo 12 meses após o fim do
//       aquisitivo — CLT, art. 134 (a dobra do art. 137 é apenas
//       sinalizada, nunca calculada).
//
// CONTAGEM: dias corridos, excluindo o dia do começo e incluindo o do
// vencimento (regra geral do art. 132 do Código Civil; nos prazos
// processuais, CPC, art. 224 e CLT, art. 775). O motor também conta
// dias ÚTEIS e, nos prazos curtos definidos em dias corridos (verbas
// e seguro-desemprego), devolve a data que resultaria da contagem em
// dias úteis APENAS como referência secundária rotulada — ela NÃO é o
// prazo legal.
//
// VENCIMENTO EM DIA NÃO ÚTIL — DECIDIDO pela dupla em 13/12/2026,
// por NATUREZA do prazo: (a) prazo de PAGAMENTO a cargo do
// EMPREGADOR (verbas rescisórias, 13º, pagamento de férias): exibe a
// data NOMINAL e a data ANTECIPADA para o último dia útil anterior,
// com o aviso — pagar depois do vencimento é atraso; (b) prazo para
// o TRABALHADOR agir (prescrição): PRORROGA para o primeiro dia útil
// seguinte (CC, art. 132, § 1º), exibindo nominal + prorrogada +
// aviso. Nos demais tipos (janela do seguro-desemprego, projeção do
// aviso-prévio, fim do concessivo), mantém-se o aviso cautelar
// anterior, sem ajuste automático.
//
// FERIADOS: tabela de feriados NACIONAIS de 2026 da Portaria MGI
// nº 11.460, de 29/12/2025 (DOU) — fonte oficial. Pontos facultativos
// federais (Carnaval, Corpus Christi etc.) NÃO são feriados e não
// entram. Para anos fora de 2026, o motor projeta os feriados
// nacionais de data fixa (Lei 662/1949, Lei 6.802/1980, Lei
// 10.607/2002 e Lei 14.759/2023) e a Sexta-feira Santa (data móvel),
// marcando a projeção com aviso. Feriados ESTADUAIS e MUNICIPAIS
// ficam FORA — a página avisa que o resultado pode mudar conforme o
// feriado local.
//
// PENDENTES DE VALIDAÇÃO (dupla jurídica) — FORA desta versão:
// - vencimento em dia não útil: DECIDIDO em 13/12/2026 por natureza
//   (antecipação nos pagamentos do empregador; prorrogação na
//   prescrição) — restam no aviso cautelar os tipos não listados;
// - marco inicial da prescrição bienal quando há aviso-prévio
//   indenizado (projeção — OJ 83 da SDI-1 do TST e tese repetitiva do
//   TST de 2025 dizem que o biênio flui do fim da projeção; é
//   jurisprudência, não texto expresso do art. 11);
// - interrupção/suspensão da prescrição (CLT, art. 11, §§ 1º–3º;
//   art. 440 — menor de 18 anos);
// - seguro-desemprego do empregado doméstico (janela de 90 dias);
// - prazos processuais (audiência, contestação, recurso — CLT, art.
//   775 e CPC): ferramenta separada, fora do escopo;
// - estabilidades (gestante, CIPA, acidentária) e seus marcos;
// - homologação e demais prazos administrativos (FGTS, CTPS, eSocial);
// - multa do art. 477, § 8º (sinalizada, não calculada) e dobra de
//   férias do art. 137 (sinalizada, não calculada).

// ---------- feriados nacionais ----------
/** Feriados nacionais de 2026 — Portaria MGI nº 11.460/2025 (DOU). */
export const FERIADOS_NACIONAIS_2026: Record<string, string> = {
  '2026-01-01': 'Confraternização Universal',
  '2026-04-03': 'Paixão de Cristo (Sexta-feira Santa)',
  '2026-04-21': 'Tiradentes',
  '2026-05-01': 'Dia Mundial do Trabalho',
  '2026-09-07': 'Independência do Brasil',
  '2026-10-12': 'Nossa Senhora Aparecida, Padroeira do Brasil',
  '2026-11-02': 'Finados',
  '2026-11-15': 'Proclamação da República',
  '2026-11-20': 'Dia Nacional de Zumbi e da Consciência Negra',
  '2026-12-25': 'Natal',
};

const FONTE_FERIADOS_2026 =
  'Portaria MGI nº 11.460, de 29 de dezembro de 2025 (Diário Oficial da União), que divulga os feriados nacionais de 2026';

/** Feriados nacionais de data fixa (qualquer ano): mês-dia → nome.
 * Leis 662/1949, 6.802/1980, 10.607/2002 e 14.759/2023. */
const FERIADOS_FIXOS: Record<string, string> = {
  '01-01': 'Confraternização Universal',
  '04-21': 'Tiradentes',
  '05-01': 'Dia Mundial do Trabalho',
  '09-07': 'Independência do Brasil',
  '10-12': 'Nossa Senhora Aparecida, Padroeira do Brasil',
  '11-02': 'Finados',
  '11-15': 'Proclamação da República',
  '11-20': 'Dia Nacional de Zumbi e da Consciência Negra',
  '12-25': 'Natal',
};

/** Sexta-feira Santa (Páscoa − 2 dias), pelo algoritmo da Páscoa. */
function sextaFeiraSanta(ano: number): Date {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31); // 3 = março, 4 = abril
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  const pascoa = new Date(Date.UTC(ano, mes - 1, dia));
  return new Date(pascoa.getTime() - 2 * 86400000);
}

// ---------- utilidades de data (UTC, como nos demais motores) ----------
const DIA_MS = 86400000;
function data(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}
function iso(dt: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}
const DIAS_SEMANA = [
  'domingo',
  'segunda-feira',
  'terça-feira',
  'quarta-feira',
  'quinta-feira',
  'sexta-feira',
  'sábado',
];
function formatarData(dt: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(dt.getUTCDate())}/${p(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
}
function somarDias(dt: Date, dias: number): Date {
  return new Date(dt.getTime() + dias * DIA_MS);
}
/** Soma meses/anos civis com trava no fim do mês (29/02 + 1 ano = 28/02). */
function somarMeses(dt: Date, meses: number): Date {
  const total = dt.getUTCFullYear() * 12 + dt.getUTCMonth() + meses;
  const ano = Math.floor(total / 12);
  const mes = total % 12;
  const ultimoDia = new Date(Date.UTC(ano, mes + 1, 0)).getUTCDate();
  return new Date(Date.UTC(ano, mes, Math.min(dt.getUTCDate(), ultimoDia)));
}
function anosCompletos(inicio: Date, fim: Date): number {
  let anos = fim.getUTCFullYear() - inicio.getUTCFullYear();
  if (somarMeses(inicio, anos * 12) > fim) anos -= 1;
  return Math.max(0, anos);
}

/** Nome do feriado nacional na data, ou null. Fora de 2026, usa a
 * projeção de feriados fixos + Sexta-feira Santa e o chamador deve
 * sinalizar a projeção. */
export function feriadoNacional(dt: Date): string | null {
  const chave = iso(dt);
  if (FERIADOS_NACIONAIS_2026[chave]) return FERIADOS_NACIONAIS_2026[chave];
  const md = chave.slice(5);
  if (FERIADOS_FIXOS[md]) return FERIADOS_FIXOS[md];
  if (iso(sextaFeiraSanta(dt.getUTCFullYear())) === chave) {
    return 'Paixão de Cristo (Sexta-feira Santa)';
  }
  return null;
}
export function ehDiaUtil(dt: Date): boolean {
  const dow = dt.getUTCDay();
  return dow !== 0 && dow !== 6 && feriadoNacional(dt) === null;
}
function proximoDiaUtil(dt: Date): Date {
  let d = somarDias(dt, 1);
  while (!ehDiaUtil(d)) d = somarDias(d, 1);
  return d;
}
function ultimoDiaUtilAte(dt: Date): Date {
  let d = new Date(dt);
  while (!ehDiaUtil(d)) d = somarDias(d, -1);
  return d;
}
/** Data alcançada contando `n` dias ÚTEIS a partir de `base`
 * (exclui o dia do começo). Referência secundária — não é prazo legal
 * quando a lei fala em dias corridos. */
function somarDiasUteis(base: Date, n: number): Date {
  let d = new Date(base);
  let restam = n;
  while (restam > 0) {
    d = somarDias(d, 1);
    if (ehDiaUtil(d)) restam -= 1;
  }
  return d;
}
/** Dias úteis no intervalo (base, fim] — exclui a base, inclui o fim. */
function contarDiasUteis(base: Date, fim: Date): number {
  let n = 0;
  let d = new Date(base);
  while (d < fim) {
    d = somarDias(d, 1);
    if (ehDiaUtil(d)) n += 1;
  }
  return n;
}

// ---------- tipos ----------
export type TipoPrazo =
  | 'verbas-rescisorias'
  | 'seguro-desemprego'
  | 'prescricao'
  | 'aviso-previo'
  | 'decimo-terceiro'
  | 'ferias-pagamento'
  | 'ferias-concessivo';

export interface EntradaPrazos {
  tipo: TipoPrazo;
  /** Data-base (AAAA-MM-DD), conforme o tipo:
   * verbas/seguro/prescrição: desligamento ou fim do contrato;
   * aviso-prévio: data da comunicação do desligamento;
   * férias-pagamento: data de início do gozo;
   * férias-concessivo: data do fim do período aquisitivo;
   * 13º: ignorada (usa `ano`). */
  dataBase?: string;
  /** Admissão — obrigatória só no aviso-prévio (anos completos). */
  admissao?: string;
  /** Ano do 13º — obrigatório só no tipo decimo-terceiro. */
  ano?: number;
}

export interface MarcoContagem {
  data: string; // dd/mm/aaaa
  dataComSemana: string;
  rotulo: string;
}

export interface LinhaPrazo {
  nome: string;
  dataFinal: string; // dd/mm/aaaa
  dataFinalComSemana: string;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoPrazos {
  tipo: TipoPrazo;
  titulo: string;
  dataBase: string; // dd/mm/aaaa ('' no 13º)
  /** Data final nominal — o resultado principal. */
  dataFinal: string;
  dataFinalComSemana: string;
  diaDaSemanaFinal: string;
  /** Dias corridos contados (negativo no pagamento de férias). */
  diasCorridos: number;
  /** Dias úteis dentro do intervalo contado (referência). */
  diasUteisNoIntervalo: number;
  /** Data que resultaria da contagem em dias úteis — referência
   * secundária rotulada; só nos prazos curtos em dias corridos. */
  dataReferenciaDiasUteis?: string;
  /** Data inicial da janela (só seguro-desemprego). */
  dataInicial?: string;
  dataInicialComSemana?: string;
  /** 13º: data operacional da 2ª parcela (último dia útil até 20/12). */
  dataOperacional?: string;
  dataOperacionalComSemana?: string;
  /** Aviso-prévio: dias devidos e anos completos considerados. */
  diasAvisoDevidos?: number;
  anosCompletosServico?: number;
  /** Prescrição: corte quinquenal na hipótese declarada no detalhe. */
  corteQuinquenal?: string;
  corteQuinquenalComSemana?: string;
  /** Fim de semana/feriado no vencimento + ressalva da prorrogação. */
  vencimentoDiaNaoUtil: boolean;
  motivoDiaNaoUtil?: string; // 'sábado' | 'domingo' | 'feriado nacional: X'
  /** Próximo dia útil após o vencimento — exibido SÓ dentro do aviso
   * de prorrogação pendente, nunca como data do prazo. */
  proximoDiaUtil?: string;
  proximoDiaUtilComSemana?: string;
  /** Data ajustada pela decisão da dupla de 13/12/2026, quando o
   * vencimento cai em dia não útil: ANTECIPAÇÃO (último dia útil
   * anterior) nos prazos de pagamento do empregador; PRORROGAÇÃO
   * (primeiro dia útil seguinte, CC, art. 132, § 1º) nos prazos
   * para o trabalhador agir. */
  dataAjustada?: string;
  dataAjustadaComSemana?: string;
  tipoAjuste?: 'antecipacao' | 'prorrogacao';
  feriadosProjetados: boolean; // true se alguma data cai fora de 2026
  linhas: LinhaPrazo[];
  contagem: MarcoContagem[]; // demonstrativo resumido da contagem
  baseLegal: string;
  sinais: string[];
}

// ---------- avisos comuns ----------
const AVISO_FERIADO_LOCAL =
  'A conta considera apenas os feriados NACIONAIS. Feriados estaduais e municipais da sua cidade não entram — se houver feriado local perto do vencimento, o resultado prático pode mudar. Confira o calendário oficial do seu município.';

function avisoProrrogacao(r: {
  dataFinal: Date;
  motivo: string;
}): string {
  const prox = proximoDiaUtil(r.dataFinal);
  return (
    `ATENÇÃO — ponto pendente de validação jurídica: o vencimento cai em ${r.motivo}. ` +
    `A data exibida é a NOMINAL, contada em dias corridos, e este portal NÃO a prorroga automaticamente: ` +
    `a prorrogação para o próximo dia útil (${formatarData(prox)}, ${DIAS_SEMANA[prox.getUTCDay()]}) é regra dos prazos PROCESSUAIS ` +
    `(CPC, art. 224, § 1º; CLT, art. 775) e não se aplica automaticamente aos prazos de direito material. ` +
    `Pode haver entendimento de prorrogação no seu caso — não conte com ela sem confirmar com a empresa, o sindicato ou um advogado. ` +
    `A conduta segura é cumprir o prazo até o último dia útil ANTERIOR ao vencimento.`
  );
}

/** Aviso DECIDIDO (dupla, 13/12/2026) para prazo de PAGAMENTO do
 * empregador com vencimento em dia não útil: antecipação. */
function avisoAntecipacaoPagamento(r: { dataFinal: Date; motivo: string }): string {
  const ant = ultimoDiaUtilAte(r.dataFinal);
  return (
    `O vencimento nominal cai em ${r.motivo}. Como é prazo de PAGAMENTO a cargo do empregador, o pagamento deve ser ANTECIPADO para o último dia útil anterior: ${formatarData(ant)} (${DIAS_SEMANA[ant.getUTCDay()]}) — pagar depois do vencimento caracteriza atraso. As duas datas estão exibidas no resultado: a nominal (a da lei) e a antecipada (a do pagamento).`
  );
}

/** Aviso DECIDIDO (dupla, 13/12/2026) para prazo do TRABALHADOR com
 * vencimento em dia não útil: prorrogação (CC, art. 132, § 1º). */
function avisoProrrogacaoTrabalhador(r: { dataFinal: Date; motivo: string }): string {
  const prox = proximoDiaUtil(r.dataFinal);
  return (
    `O vencimento nominal cai em ${r.motivo}. Sendo prazo para o trabalhador agir, ele se PRORROGA para o primeiro dia útil seguinte: ${formatarData(prox)} (${DIAS_SEMANA[prox.getUTCDay()]}) — regra do art. 132, § 1º, do Código Civil (o prazo que termina em dia não útil considera-se prorrogado até o dia útil subsequente). As duas datas estão exibidas no resultado. Mesmo assim, não deixe para o último dia: imprevistos e divergências de calendário local podem custar o direito.`
  );
}

/** Campos de ajuste (decisão da dupla) para compor o resultado. */
function camposAjuste(
  fim: Date,
  tipo: 'antecipacao' | 'prorrogacao',
): Pick<ResultadoPrazos, 'dataAjustada' | 'dataAjustadaComSemana' | 'tipoAjuste'> {
  const d = tipo === 'antecipacao' ? ultimoDiaUtilAte(fim) : proximoDiaUtil(fim);
  return {
    dataAjustada: formatarData(d),
    dataAjustadaComSemana: `${formatarData(d)} (${DIAS_SEMANA[d.getUTCDay()]})`,
    tipoAjuste: tipo,
  };
}

function montarContagem(
  base: Date,
  fim: Date,
  rotuloBase: string,
  rotuloFim: string,
): MarcoContagem[] {
  const marcos: MarcoContagem[] = [
    {
      data: formatarData(base),
      dataComSemana: `${formatarData(base)} (${DIAS_SEMANA[base.getUTCDay()]})`,
      rotulo: `${rotuloBase} — dia do começo, EXCLUÍDO da contagem`,
    },
  ];
  const total = Math.round((fim.getTime() - base.getTime()) / DIA_MS);
  if (total > 1 && total <= 31) {
    // dia a dia resumido: primeiro dia contado + marcos semanais + fim
    const primeiro = somarDias(base, 1);
    marcos.push({
      data: formatarData(primeiro),
      dataComSemana: `${formatarData(primeiro)} (${DIAS_SEMANA[primeiro.getUTCDay()]})`,
      rotulo: '1º dia contado',
    });
    for (let d = 7; d < total; d += 7) {
      const m = somarDias(base, d);
      marcos.push({
        data: formatarData(m),
        dataComSemana: `${formatarData(m)} (${DIAS_SEMANA[m.getUTCDay()]})`,
        rotulo: `${d}º dia contado`,
      });
    }
  } else if (total > 31) {
    for (let m = 1; ; m++) {
      const marco = somarMeses(base, m);
      if (marco >= fim) break;
      marcos.push({
        data: formatarData(marco),
        dataComSemana: `${formatarData(marco)} (${DIAS_SEMANA[marco.getUTCDay()]})`,
        rotulo: `${m} ${m === 1 ? 'mês' : 'meses'} após o marco inicial`,
      });
    }
  }
  marcos.push({
    data: formatarData(fim),
    dataComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
    rotulo: `${rotuloFim} — dia do vencimento, INCLUÍDO na contagem`,
  });
  return marcos;
}

function infoVencimento(fim: Date) {
  const dow = fim.getUTCDay();
  const feriado = feriadoNacional(fim);
  let motivo: string | undefined;
  if (feriado) motivo = `feriado nacional (${feriado})`;
  else if (dow === 6) motivo = 'sábado';
  else if (dow === 0) motivo = 'domingo';
  const naoUtil = motivo !== undefined;
  const prox = naoUtil ? proximoDiaUtil(fim) : undefined;
  return {
    vencimentoDiaNaoUtil: naoUtil,
    motivoDiaNaoUtil: motivo,
    proximoDiaUtil: prox ? formatarData(prox) : undefined,
    proximoDiaUtilComSemana: prox
      ? `${formatarData(prox)} (${DIAS_SEMANA[prox.getUTCDay()]})`
      : undefined,
  };
}

// ---------- motor ----------
export function consultarPrazo(e: EntradaPrazos): ResultadoPrazos {
  const sinaisComuns: string[] = [AVISO_FERIADO_LOCAL];

  if (e.tipo === 'decimo-terceiro') {
    const ano = Math.floor(e.ano ?? 2026);
    const prazo1 = new Date(Date.UTC(ano, 10, 30));
    const prazo2 = new Date(Date.UTC(ano, 11, 20));
    const operacional = ultimoDiaUtilAte(prazo2);
    const antecipada = operacional.getTime() !== prazo2.getTime();
    const info = infoVencimento(prazo2);
    const sinais = [
      'A 1ª parcela (adiantamento) é paga até 30 de novembro, sem descontos; a 2ª parcela, até 20 de dezembro, já com o INSS e o imposto de renda do 13º inteiro descontados.',
    ];
    if (antecipada) {
      sinais.push(
        `Em ${ano}, o dia 20 de dezembro cai em ${DIAS_SEMANA[prazo2.getUTCDay()]}: o prazo legal da 2ª parcela é ${formatarData(prazo2)}, mas o pagamento deve ser ANTECIPADO para o último dia útil anterior, ${formatarData(operacional)} (${DIAS_SEMANA[operacional.getUTCDay()]}). Aqui não há prorrogação: a prática consolidada é antecipar, porque o pagamento precisa estar feito até o dia 20.`,
      );
    }
    if (ano !== 2026) {
      sinais.push(
        'Fora de 2026, os dias úteis foram apurados com os feriados nacionais de data fixa e a Sexta-feira Santa projetados — confira o calendário oficial do ano consultado.',
      );
    }
    sinais.push(...sinaisComuns);
    return {
      tipo: e.tipo,
      titulo: `Prazos do 13º salário de ${ano}`,
      dataBase: '',
      dataFinal: formatarData(prazo2),
      dataFinalComSemana: `${formatarData(prazo2)} (${DIAS_SEMANA[prazo2.getUTCDay()]})`,
      diaDaSemanaFinal: DIAS_SEMANA[prazo2.getUTCDay()],
      diasCorridos: 0,
      diasUteisNoIntervalo: 0,
      dataOperacional: formatarData(operacional),
      dataOperacionalComSemana: `${formatarData(operacional)} (${DIAS_SEMANA[operacional.getUTCDay()]})`,
      ...(antecipada ? camposAjuste(prazo2, 'antecipacao') : {}),
      vencimentoDiaNaoUtil: info.vencimentoDiaNaoUtil,
      motivoDiaNaoUtil: info.motivoDiaNaoUtil,
      feriadosProjetados: ano !== 2026,
      linhas: [
        {
          nome: '1ª parcela (adiantamento) — pagamento até',
          dataFinal: formatarData(prazo1),
          dataFinalComSemana: `${formatarData(prazo1)} (${DIAS_SEMANA[prazo1.getUTCDay()]})`,
          baseLegal: 'Lei 4.749/1965, art. 2º (adiantamento de metade do 13º, pago entre fevereiro e 30 de novembro)',
        },
        {
          nome: '2ª parcela — prazo legal',
          dataFinal: formatarData(prazo2),
          dataFinalComSemana: `${formatarData(prazo2)} (${DIAS_SEMANA[prazo2.getUTCDay()]})`,
          baseLegal: 'Lei 4.749/1965, art. 1º (13º salário pago até 20 de dezembro)',
          detalhe: antecipada
            ? `Em ${ano}, 20/12 é ${DIAS_SEMANA[prazo2.getUTCDay()]} — vale a data operacional abaixo`
            : undefined,
        },
        ...(antecipada
          ? [
              {
                nome: '2ª parcela — data operacional (antecipação)',
                dataFinal: formatarData(operacional),
                dataFinalComSemana: `${formatarData(operacional)} (${DIAS_SEMANA[operacional.getUTCDay()]})`,
                baseLegal:
                  'Lei 4.749/1965, art. 1º — quando 20/12 não é dia útil, o pagamento é antecipado para o último dia útil anterior (mesmo critério da calculadora de 13º do portal)',
              },
            ]
          : []),
      ],
      contagem: [],
      baseLegal:
        'Lei 4.090/1962 (gratificação natalina) e Lei 4.749/1965, arts. 1º e 2º (1ª parcela até 30/11; 2ª parcela até 20/12)',
      sinais,
    };
  }

  if (!e.dataBase) throw new Error('dataBase é obrigatória para este tipo de prazo.');
  const base = data(e.dataBase);
  const projetados = base.getUTCFullYear() !== 2026;

  switch (e.tipo) {
    case 'verbas-rescisorias': {
      const fim = somarDias(base, 10);
      const info = infoVencimento(fim);
      const sinais = [
        'O prazo de 10 dias é CORRIDO e vale ao mesmo tempo para o PAGAMENTO das verbas e para a ENTREGA dos documentos que comprovam a comunicação do desligamento (CLT, art. 477, § 6º).',
        'Se a empresa atrasar, a lei prevê multa em favor do empregado equivalente a UM salário, além de multa administrativa — CLT, art. 477, § 8º. Esta ferramenta apenas SINALIZA a multa: ela não é calculada aqui, porque depende do fato do atraso e do salário, e não é devida quando, comprovadamente, o próprio trabalhador deu causa ao atraso.',
        'A contagem exclui o dia do término do contrato e inclui o dia do vencimento (regra geral do art. 132 do Código Civil, aplicada ao art. 477 pela OJ 162 da SDI-1 do TST).',
      ];
      if (info.vencimentoDiaNaoUtil) sinais.push(avisoAntecipacaoPagamento({ dataFinal: fim, motivo: info.motivoDiaNaoUtil! }));
      if (projetados || fim.getUTCFullYear() !== 2026) {
        sinais.push('Parte do período cai fora de 2026: os feriados foram projetados pelos feriados nacionais de data fixa e pela Sexta-feira Santa. A tabela oficial conferida é a de 2026 (Portaria MGI nº 11.460/2025).');
      }
      sinais.push(...sinaisComuns);
      return {
        tipo: e.tipo,
        titulo: 'Prazo para o pagamento das verbas rescisórias',
        dataBase: formatarData(base),
        dataFinal: formatarData(fim),
        dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
        diaDaSemanaFinal: DIAS_SEMANA[fim.getUTCDay()],
        diasCorridos: 10,
        diasUteisNoIntervalo: contarDiasUteis(base, fim),
        dataReferenciaDiasUteis: `${formatarData(somarDiasUteis(base, 10))} — apenas referência: é a data que resultaria se os 10 dias fossem ÚTEIS; o prazo legal é em dias CORRIDOS`,
        ...info,
        ...(info.vencimentoDiaNaoUtil ? camposAjuste(fim, 'antecipacao') : {}),
        feriadosProjetados: projetados || fim.getUTCFullYear() !== 2026,
        linhas: [
          {
            nome: 'Pagamento das verbas e entrega dos documentos — até',
            dataFinal: formatarData(fim),
            dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            baseLegal: 'CLT, art. 477, § 6º (até 10 dias contados a partir do término do contrato)',
            detalhe: '10 dias corridos, excluído o dia do término e incluído o do vencimento',
          },
        ],
        contagem: montarContagem(base, fim, 'Término do contrato', '10º dia corrido'),
        baseLegal: 'CLT, art. 477, § 6º (prazo) e § 8º (multa por atraso, apenas sinalizada)',
        sinais,
      };
    }

    case 'seguro-desemprego': {
      const inicio = somarDias(base, 7);
      const fim = somarDias(base, 120);
      const info = infoVencimento(fim);
      const sinais = [
        'A janela é do 7º ao 120º dia subsequentes à dispensa, contados em dias corridos: antes do 7º dia o sistema ainda não recebe o pedido; depois do 120º, em regra, perde-se o benefício daquela dispensa.',
        'Fundamento em duas camadas: o início (a partir do 7º dia) está no art. 6º da Lei nº 7.998/1990; o limite de 120 dias está na Resolução CODEFAT nº 957/2022 — a legalidade desse limite foi reconhecida pelo STJ (Tema repetitivo 1.136).',
        'Escopo desta consulta: trabalhador formal (CLT). O empregado doméstico tem janela própria e menor (do 7º ao 90º dia) e NÃO está coberto por esta versão — ponto registrado como pendente de validação.',
        'Ter a janela aberta não garante o benefício: é preciso cumprir os demais requisitos (dispensa sem justa causa, tempo mínimo de salário, não ter renda própria etc.), conferidos no pedido.',
      ];
      if (info.vencimentoDiaNaoUtil) sinais.push(avisoProrrogacao({ dataFinal: fim, motivo: info.motivoDiaNaoUtil! }));
      sinais.push(...sinaisComuns);
      return {
        tipo: e.tipo,
        titulo: 'Janela para requerer o seguro-desemprego',
        dataBase: formatarData(base),
        dataFinal: formatarData(fim),
        dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
        diaDaSemanaFinal: DIAS_SEMANA[fim.getUTCDay()],
        diasCorridos: 120,
        diasUteisNoIntervalo: contarDiasUteis(base, fim),
        dataReferenciaDiasUteis: `${formatarData(somarDiasUteis(base, 120))} — apenas referência: é a data que resultaria se os 120 dias fossem ÚTEIS; a janela legal é em dias CORRIDOS`,
        dataInicial: formatarData(inicio),
        dataInicialComSemana: `${formatarData(inicio)} (${DIAS_SEMANA[inicio.getUTCDay()]})`,
        ...info,
        feriadosProjetados: projetados || fim.getUTCFullYear() !== 2026,
        linhas: [
          {
            nome: 'Primeiro dia para requerer (7º dia)',
            dataFinal: formatarData(inicio),
            dataFinalComSemana: `${formatarData(inicio)} (${DIAS_SEMANA[inicio.getUTCDay()]})`,
            baseLegal: 'Lei nº 7.998/1990, art. 6º (requerimento a partir do 7º dia subsequente à rescisão)',
          },
          {
            nome: 'Último dia para requerer (120º dia)',
            dataFinal: formatarData(fim),
            dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            baseLegal: 'Resolução CODEFAT nº 957/2022 (limite de 120 dias; legalidade reconhecida pelo STJ, Tema 1.136)',
          },
        ],
        contagem: montarContagem(base, fim, 'Data da dispensa', '120º dia (fim da janela)'),
        baseLegal:
          'Lei nº 7.998/1990, art. 6º (início no 7º dia) e Resolução CODEFAT nº 957/2022 (limite de 120 dias)',
        sinais,
      };
    }

    case 'prescricao': {
      const fim = somarMeses(base, 24);
      const corte = somarMeses(fim, -60);
      const info = infoVencimento(fim);
      const sinais = [
        'São dois prazos combinados (CLT, art. 11; CF, art. 7º, XXIX): o BIENAL — até 2 anos depois do fim do contrato para ajuizar a reclamação — e o QUINQUENAL — a ação alcança os créditos dos 5 anos anteriores ao ajuizamento.',
        `O corte quinquenal exibido (${formatarData(corte)}) vale SOMENTE na hipótese de a ação ser ajuizada no último dia do biênio (${formatarData(fim)}): pela Súmula 308, I, do TST, os 5 anos contam para trás da data do AJUIZAMENTO. Ajuizando antes, o corte anda junto, dia a dia.`,
        'PENDENTE DE VALIDAÇÃO: se o aviso-prévio foi INDENIZADO, a jurisprudência do TST (OJ 83 da SDI-1 e tese em recurso repetitivo) entende que o biênio só começa ao fim da PROJEÇÃO do aviso. Esta ferramenta conta do fim do contrato informado — se o seu aviso foi indenizado, informe como data-base o fim da projeção e confirme o ponto com um advogado.',
        'Interrupções e suspensões da prescrição (por exemplo, ajuizamento anterior e a regra do menor de 18 anos, CLT, art. 440) não são calculadas aqui — ponto pendente de validação.',
      ];
      if (info.vencimentoDiaNaoUtil) sinais.push(avisoProrrogacaoTrabalhador({ dataFinal: fim, motivo: info.motivoDiaNaoUtil! }));
      sinais.push(...sinaisComuns);
      return {
        tipo: e.tipo,
        titulo: 'Prescrição para reclamar créditos trabalhistas',
        dataBase: formatarData(base),
        dataFinal: formatarData(fim),
        dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
        diaDaSemanaFinal: DIAS_SEMANA[fim.getUTCDay()],
        diasCorridos: Math.round((fim.getTime() - base.getTime()) / DIA_MS),
        diasUteisNoIntervalo: contarDiasUteis(base, fim),
        corteQuinquenal: formatarData(corte),
        corteQuinquenalComSemana: `${formatarData(corte)} (${DIAS_SEMANA[corte.getUTCDay()]})`,
        ...info,
        ...(info.vencimentoDiaNaoUtil ? camposAjuste(fim, 'prorrogacao') : {}),
        feriadosProjetados: true,
        linhas: [
          {
            nome: 'Último dia para ajuizar (prescrição bienal)',
            dataFinal: formatarData(fim),
            dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            baseLegal: 'CLT, art. 11 (pretensão exercida até 2 anos após a extinção do contrato); CF, art. 7º, XXIX',
          },
          {
            nome: 'Corte quinquenal (se ajuizar no último dia do biênio)',
            dataFinal: formatarData(corte),
            dataFinalComSemana: `${formatarData(corte)} (${DIAS_SEMANA[corte.getUTCDay()]})`,
            baseLegal: 'CLT, art. 11 (alcance de 5 anos) e Súmula 308, I, do TST (5 anos contados do ajuizamento)',
            detalhe: 'Créditos exigíveis antes desta data ficam fora do alcance nessa hipótese',
          },
        ],
        contagem: montarContagem(base, fim, 'Fim do contrato', '2 anos (fim do biênio)'),
        baseLegal: 'CLT, art. 11; CF, art. 7º, XXIX; Súmula 308, I, do TST (marco do quinquênio)',
        sinais,
      };
    }

    case 'aviso-previo': {
      if (!e.admissao) throw new Error('admissao é obrigatória para o aviso-prévio.');
      const adm = data(e.admissao);
      const anos = anosCompletos(adm, base);
      const dias = Math.min(90, 30 + 3 * anos);
      const fim = somarDias(base, dias);
      const info = infoVencimento(fim);
      const sinais = [
        `Anos completos de serviço até a comunicação: ${anos}. Aviso devido: 30 dias + 3 por ano completo = ${30 + 3 * anos}${dias === 90 && 30 + 3 * anos > 90 ? ', limitado ao teto de 90' : ''} dia(s) (Lei nº 12.506/2011, art. 1º e parágrafo único).`,
        'A data final é a PROJEÇÃO do fim do contrato a partir da data da comunicação do desligamento. O período do aviso, mesmo indenizado, integra o tempo de serviço (CLT, art. 487, § 1º) — é essa data projetada que vale para a baixa na CTPS e para os reflexos em 13º e férias.',
        'A proporcionalidade (3 dias por ano) vale para o aviso dado pela EMPRESA. No pedido de demissão, o aviso do empregado é de 30 dias — ponto que a página sinaliza e que segue para validação da dupla nesta ferramenta.',
      ];
      if (info.vencimentoDiaNaoUtil) sinais.push(avisoProrrogacao({ dataFinal: fim, motivo: info.motivoDiaNaoUtil! }));
      sinais.push(...sinaisComuns);
      return {
        tipo: e.tipo,
        titulo: 'Aviso-prévio proporcional — data final projetada',
        dataBase: formatarData(base),
        dataFinal: formatarData(fim),
        dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
        diaDaSemanaFinal: DIAS_SEMANA[fim.getUTCDay()],
        diasCorridos: dias,
        diasUteisNoIntervalo: contarDiasUteis(base, fim),
        diasAvisoDevidos: dias,
        anosCompletosServico: anos,
        ...info,
        feriadosProjetados: projetados || fim.getUTCFullYear() !== 2026,
        linhas: [
          {
            nome: `Fim projetado do aviso-prévio (${dias} dias)`,
            dataFinal: formatarData(fim),
            dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            baseLegal: 'Lei nº 12.506/2011, art. 1º e parágrafo único (30 dias + 3 por ano completo, até 90)',
            detalhe: `${anos} ano(s) completo(s) de serviço até a comunicação do desligamento`,
          },
        ],
        contagem: montarContagem(base, fim, 'Comunicação do desligamento', `${dias}º dia do aviso`),
        baseLegal: 'Lei nº 12.506/2011, art. 1º e parágrafo único; CLT, art. 487, § 1º (integração ao tempo de serviço)',
        sinais,
      };
    }

    case 'ferias-pagamento': {
      const fim = somarDias(base, -2);
      const info = infoVencimento(fim);
      const sinais = [
        'O pagamento da remuneração das férias — e do abono, quando houver — deve ser feito até 2 dias antes do início do descanso (CLT, art. 145), já com o terço constitucional somado.',
        'Atraso no pagamento: o STF (ADPF 501) afastou a dobra automática por atraso de pagamento quando as férias são gozadas na época certa — a dobra do art. 137 é a da concessão fora do período concessivo. Esta ferramenta não calcula penalidade alguma por atraso de pagamento.',
      ];
      if (info.vencimentoDiaNaoUtil) {
        sinais.push(
          `O dia limite cai em ${info.motivoDiaNaoUtil}: como o prazo é de ANTECEDÊNCIA (pagar ATÉ 2 dias antes), a conduta segura é pagar no último dia útil ANTERIOR a ${formatarData(fim)} — nunca depois. A prorrogação para o dia útil seguinte não se aplica a prazo de antecedência.`,
        );
      }
      sinais.push(...sinaisComuns);
      return {
        tipo: e.tipo,
        titulo: 'Prazo para o pagamento das férias',
        dataBase: formatarData(base),
        dataFinal: formatarData(fim),
        dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
        diaDaSemanaFinal: DIAS_SEMANA[fim.getUTCDay()],
        diasCorridos: -2,
        diasUteisNoIntervalo: 0,
        ...info,
        ...(info.vencimentoDiaNaoUtil ? camposAjuste(fim, 'antecipacao') : {}),
        feriadosProjetados: projetados || fim.getUTCFullYear() !== 2026,
        linhas: [
          {
            nome: 'Pagamento das férias — até (2 dias antes do gozo)',
            dataFinal: formatarData(fim),
            dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            baseLegal: 'CLT, art. 145 (pagamento até 2 dias antes do início do período de gozo)',
          },
        ],
        contagem: [
          {
            data: formatarData(fim),
            dataComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            rotulo: 'Dia limite do pagamento',
          },
          {
            data: formatarData(base),
            dataComSemana: `${formatarData(base)} (${DIAS_SEMANA[base.getUTCDay()]})`,
            rotulo: 'Início do gozo das férias (2 dias depois do limite)',
          },
        ],
        baseLegal: 'CLT, art. 145',
        sinais,
      };
    }

    case 'ferias-concessivo': {
      const fim = somarMeses(base, 12);
      const info = infoVencimento(fim);
      const sinais = [
        'O período concessivo são os 12 meses seguintes ao fim do aquisitivo: é dentro dele que a empresa deve conceder o gozo das férias (CLT, art. 134). Quem escolhe a época é a empresa (art. 136), com aviso escrito de 30 dias (art. 135).',
        'Se as férias forem concedidas DEPOIS desta data, a remuneração correspondente é paga em DOBRO (CLT, art. 137) — esta ferramenta apenas sinaliza a dobra; não calcula valor algum.',
        'A data-base esperada é o ÚLTIMO dia do período aquisitivo (em geral, a véspera do aniversário de admissão). Ex.: admitido em 01/03/2025, o aquisitivo termina em 28/02/2026 e o concessivo, em 28/02/2027.',
      ];
      if (info.vencimentoDiaNaoUtil) sinais.push(avisoProrrogacao({ dataFinal: fim, motivo: info.motivoDiaNaoUtil! }));
      sinais.push(...sinaisComuns);
      return {
        tipo: e.tipo,
        titulo: 'Fim do período concessivo de férias',
        dataBase: formatarData(base),
        dataFinal: formatarData(fim),
        dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
        diaDaSemanaFinal: DIAS_SEMANA[fim.getUTCDay()],
        diasCorridos: Math.round((fim.getTime() - base.getTime()) / DIA_MS),
        diasUteisNoIntervalo: contarDiasUteis(base, fim),
        ...info,
        feriadosProjetados: true,
        linhas: [
          {
            nome: 'Último dia do período concessivo',
            dataFinal: formatarData(fim),
            dataFinalComSemana: `${formatarData(fim)} (${DIAS_SEMANA[fim.getUTCDay()]})`,
            baseLegal: 'CLT, art. 134 (concessão nos 12 meses subsequentes à aquisição do direito)',
            detalhe: 'Concessão depois desta data atrai a dobra do art. 137 (apenas sinalizada)',
          },
        ],
        contagem: montarContagem(base, fim, 'Fim do período aquisitivo', '12 meses (fim do concessivo)'),
        baseLegal: 'CLT, art. 134 (período concessivo) e art. 137 (dobra, apenas sinalizada)',
        sinais,
      };
    }
  }
}

export { FONTE_FERIADOS_2026 };
