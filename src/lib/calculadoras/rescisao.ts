// Motor da Calculadora de Rescisão — Lote 2 do portal (serviços).
//
// FONTES DAS REGRAS: especificação em
// ~/workspace/portal/servicos/especificacao-calculadoras.md (item 20 do
// backlog); benchmark contra calculadoras de mercado em
// ~/workspace/portal/benchmark-rescisao-2026-12-13.md; e o parecer do
// Claude (2ª instância da dupla jurídica), que fixou a tabela de
// incidência dos descontos implementada aqui.
//
// DESCONTOS (parecer do Claude, 13/12/2026):
// - Saldo de salário e aviso TRABALHADO: INSS + IRRF (base mensal) e FGTS.
// - Aviso INDENIZADO: sem INSS (STJ, Tema 478) e sem IRRF; com FGTS
//   (Súmula 305 do TST).
// - 13º salário (inclusive o avo da projeção): INSS em base própria,
//   apurada em separado; IRRF com tributação exclusiva (cálculo
//   separado); FGTS.
// - Férias indenizadas (vencidas, do período completado e proporcionais),
//   o 1/3 constitucional e a dobra do art. 137: sem INSS, sem IRRF,
//   sem FGTS.
// - Multas do FGTS (40%/20%): sem descontos. A multa do art. 477, § 8º,
//   NÃO entra (não é verba calculável sem o fato do atraso).
// - INSS progressivo por faixas e IRRF apurados DUAS vezes (base mensal
//   e base do 13º, separadas), com o redutor da Lei 15.270/2025.
//
// TABELAS DE 2026 — conferidas em fonte oficial em 13/12/2026:
// - INSS: Portaria Interministerial MPS/MF nº 13, de 09/01/2026
//   (tabela oficial de contribuição mensal do INSS, gov.br): faixas de
//   7,5% / 9% / 12% / 14%, teto de contribuição de R$ 8.475,55.
// - IRRF: página "Tributação de 2026" da Receita Federal (gov.br),
//   tabela mensal da Lei 15.191/2025; dedução por dependente de
//   R$ 189,59; desconto simplificado mensal de R$ 607,20.
// - Redutor: Lei 15.270/2025, art. 3º-A da Lei 9.250/1995 (texto da lei
//   no DOU): redução de até R$ 312,89 (teto legal expresso) para
//   rendimentos tributáveis de até R$ 5.000,00 — que zera o imposto
//   nessa faixa — e decresce linearmente até R$ 7.350,00.
//
// AJUSTES FINAIS DA DUPLA (Work + Claude, conferência de 13/12/2026):
// - INSS com TRUNCAMENTO por faixa (padrão eSocial): teto de
//   contribuição de R$ 988,07 (não R$ 988,09) e, na base de R$ 4.500,
//   R$ 431,50 (não R$ 431,51; a Kitcred apurava R$ 428,60).
// - Redutor do IRRF com o teto explícito de R$ 312,89 até R$ 5.000.
// - Fronteira das férias proporcionais: avo devido com 15 dias
//   computáveis (contagem inclusiva — decisão do Work).
// - Base da multa do FGTS na composição (c): valor para fins
//   rescisórios + pergunta sobre os depósitos da rescisão, com
//   exibição dupla (tese do TST/Tema 255 como principal e referência
//   do FGTS Digital abaixo, fora do líquido).

export type TipoDesligamento =
  | 'sem-justa-causa'
  | 'pedido-demissao'
  | 'acordo'
  | 'justa-causa'
  | 'fim-contrato-prazo'
  | 'rescisao-indireta';

export type SituacaoAviso =
  | 'trabalhado'
  | 'indenizado'
  | 'dispensado'
  | 'nao-cumprido';

export interface FeriasPeriodo {
  /** true = o leitor gozou as férias daquele período aquisitivo. */
  gozadas: boolean;
}

/** Resposta à pergunta da página: "O valor informado já inclui os
 * depósitos referentes a esta rescisão?" (composição (c) da dupla
 * para a base da multa do FGTS). Ausente = o motor usa a base como
 * está (equivalente a 'sim'), para compatibilidade com chamadas
 * antigas e com a suíte de regressão. */
export type FgtsIncluiRescisao = 'sim' | 'nao' | 'nao-sei';

export interface EntradaRescisao {
  admissao: string; // AAAA-MM-DD
  desligamento: string; // AAAA-MM-DD (último dia do contrato, antes da projeção)
  salarioBruto: number;
  /** Média mensal de comissões/adicionais habituais (composição da
   * remuneração-base). [VALIDAR: período e critério por verba — a
   * especificação sugere média dos últimos 12 meses como padrão.] */
  mediaVariaveis?: number;
  tipo: TipoDesligamento;
  aviso: SituacaoAviso;
  /** Férias por período aquisitivo COMPLETADO até o desligamento, na
   * ordem (índice 0 = primeiro período). Pergunta obrigatória por
   * período na página: sem saber se cada período foi gozado, a conta
   * subestima (período completado e não gozado = férias integrais
   * + 1/3; em dobro somente se o prazo de concessão também venceu).
   * Quando informado (array não vazio), substitui diasFeriasVencidas. */
  feriasPeriodos?: FeriasPeriodo[];
  /** Saldo de dias de férias já vencidas (período aquisitivo completo
   * não gozado). Caminho legado, mantido para os casos da
   * especificação (R4/R6); a página usa feriasPeriodos. */
  diasFeriasVencidas?: number;
  /** Férias vencidas fora do prazo de concessão (dobra — CLT, art. 137).
   * Só no caminho legado. */
  feriasVencidasEmDobro?: boolean;
  /** "Valor do FGTS para fins rescisórios deste contrato" — o saldo
   * do extrato informado pelo leitor (opcional). Sem ele, os
   * depósitos são estimados (8% × remuneração × meses). */
  saldoFgtsInformado?: number;
  /** Se o valor informado já inclui os depósitos referentes a esta
   * rescisão (FGTS sobre o saldo de salário, o 13º proporcional e o
   * aviso). 'nao'/'nao-sei' = o motor acrescenta os depósitos
   * pertinentes à base da multa (sem duplicar); 'nao-sei' marca a
   * estimativa com ressalva expressa. Só se aplica quando há valor
   * informado. */
  fgtsIncluiDepositosRescisao?: FgtsIncluiRescisao;
  /** Número de dependentes para o imposto de renda (dedução de
   * R$ 189,59 por dependente em cada base). */
  dependentes?: number;
  /** Pensão alimentícia descontada do líquido (opcional). Em
   * percentual, incide sobre o líquido antes dela (bruto do acerto
   * menos INSS e IRRF); em valor, é o montante fixo informado.
   * Também abate a base do IRRF (Lei 9.250/1995, art. 4º, II —
   * decisão da dupla de 13/12/2026). */
  pensaoAlimenticia?: { tipo: 'percentual' | 'valor'; valor: number };
}

export interface LinhaRescisao {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoRescisao {
  linhasAcerto: LinhaRescisao[]; // verbas brutas pagas no TRCT
  totalAcerto: number; // total bruto do acerto
  linhasDescontos: LinhaRescisao[]; // INSS, IRRF e pensão (valores positivos)
  totalDescontos: number;
  totalLiquido: number; // totalAcerto − totalDescontos (resultado principal)
  linhasFgts: LinhaRescisao[];
  /** Referência do FGTS Digital para a multa (base operacional do
   * sistema, que inclui o FGTS do aviso-prévio indenizado): exibida
   * menor e abaixo da multa principal (tese do TST), FORA das
   * linhasFgts e do totalFgts. Só existe quando difere da principal. */
  referenciaFgtsDigital?: LinhaRescisao;
  totalFgts: number; // saldo (informado ou estimado) + multa — bloco separado, NUNCA somado ao líquido
  sinais: string[];
  diasAvisoDevidos: number;
  dataProjetadaFim: string; // dd/mm/aaaa (com a projeção do aviso indenizado)
  avosDecimoTerceiro: number;
  avosFeriasProporcionais: number;
}

// ---------- utilidades de data ----------
function data(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}
function somarDias(dt: Date, dias: number): Date {
  const r = new Date(dt);
  r.setUTCDate(r.getUTCDate() + dias);
  return r;
}
function somarAnos(dt: Date, anos: number): Date {
  return new Date(Date.UTC(dt.getUTCFullYear() + anos, dt.getUTCMonth(), dt.getUTCDate()));
}
function ultimoDiaDoMes(dt: Date): boolean {
  const amanha = somarDias(dt, 1);
  return amanha.getUTCMonth() !== dt.getUTCMonth();
}
function formatarData(dt: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(dt.getUTCDate())}/${p(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
}
/** Anos completos entre duas datas (aniversários já ocorridos). */
function anosCompletos(inicio: Date, fim: Date): number {
  let anos = fim.getUTCFullYear() - inicio.getUTCFullYear();
  const aniversario = new Date(
    Date.UTC(inicio.getUTCFullYear() + anos, inicio.getUTCMonth(), inicio.getUTCDate()),
  );
  if (aniversario > fim) anos -= 1;
  return Math.max(0, anos);
}
/** Meses completos entre duas datas + dias restantes no mês parcial. */
function mesesEDias(inicio: Date, fim: Date): { meses: number; dias: number } {
  let meses =
    (fim.getUTCFullYear() - inicio.getUTCFullYear()) * 12 +
    (fim.getUTCMonth() - inicio.getUTCMonth());
  const marco = new Date(
    Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + meses, inicio.getUTCDate()),
  );
  if (marco > fim) meses -= 1;
  const marcoFinal = new Date(
    Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth() + meses, inicio.getUTCDate()),
  );
  const dias = Math.round((fim.getTime() - marcoFinal.getTime()) / 86400000) + 1;
  return { meses, dias };
}
const arred = (v: number) => Math.round(v * 100) / 100;
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- tabelas de 2026 (fontes oficiais no cabeçalho) ----------
/** INSS 2026 — faixas progressivas (Portaria Interministerial MPS/MF nº 13/2026). */
const FAIXAS_INSS_2026: { ate: number; aliquota: number }[] = [
  { ate: 1621.0, aliquota: 0.075 },
  { ate: 2902.84, aliquota: 0.09 },
  { ate: 4354.27, aliquota: 0.12 },
  { ate: 8475.55, aliquota: 0.14 }, // teto de contribuição
];
/** IRRF 2026 — tabela mensal (Lei 15.191/2025, página da RFB). */
const FAIXAS_IRRF_2026: { ate: number; aliquota: number; parcelaDeduzir: number }[] = [
  { ate: 2428.8, aliquota: 0, parcelaDeduzir: 0 },
  { ate: 2826.65, aliquota: 0.075, parcelaDeduzir: 182.16 },
  { ate: 3751.05, aliquota: 0.15, parcelaDeduzir: 394.16 },
  { ate: 4664.68, aliquota: 0.225, parcelaDeduzir: 675.49 },
  { ate: Number.POSITIVE_INFINITY, aliquota: 0.275, parcelaDeduzir: 908.73 },
];
const DEDUCAO_DEPENDENTE_2026 = 189.59;
const DESCONTO_SIMPLIFICADO_2026 = 607.2;

function inssProgressivo(base: number): number {
  // Padrão eSocial (determinação do Work na conferência final da
  // dupla): TRUNCAMENTO por faixa em 2 casas, com aritmética em
  // centavos — cada faixa é truncada antes da soma. É o que faz o teto
  // de contribuição de 2026 ser R$ 988,07 (e não R$ 988,09, do
  // arredondamento único no final) e o INSS da base de R$ 4.500 ser
  // R$ 431,50 (e não R$ 431,51).
  let totalCentavos = 0;
  let anterior = 0;
  for (const f of FAIXAS_INSS_2026) {
    if (base <= anterior) break;
    const porcaoCentavos = Math.round((Math.min(base, f.ate) - anterior) * 100);
    totalCentavos += Math.floor(porcaoCentavos * f.aliquota + 1e-6);
    anterior = f.ate;
  }
  return totalCentavos / 100;
}
function irrfPelaTabela(base: number): number {
  if (base <= 0) return 0;
  const f = FAIXAS_IRRF_2026.find((x) => base <= x.ate) ?? FAIXAS_IRRF_2026[FAIXAS_IRRF_2026.length - 1];
  return Math.max(0, arred(base * f.aliquota - f.parcelaDeduzir));
}
/** Teto legal da redução na faixa de até R$ 5.000,00 (art. 3º-A da Lei
 * 9.250/1995, incluído pela Lei 15.270/2025). A trava é a forma legal
 * determinada pelo Work: a redução é de ATÉ R$ 312,89 — na prática,
 * zera o imposto dessa faixa, porque o imposto apurado nela não passa
 * desse valor; no 13º, com o desconto simplificado valendo também lá
 * (P&R IRPF 2026, pergunta 332), a trava atua do mesmo modo. */
const REDUCAO_MAXIMA_ATE_5000 = 312.89;
/** Redução da Lei 15.270/2025 (art. 3º-A da Lei 9.250/1995): para
 * rendimentos tributáveis até R$ 5.000,00, redução de até R$ 312,89
 * (teto expresso), limitada ao imposto; de R$ 5.000,01 a R$ 7.350,00,
 * reduz R$ 978,62 − 0,133145 × rendimentos (a faixa se mede pelo
 * rendimento ANTES das deduções); acima, nada. Aplica-se também ao
 * 13º, em cálculo separado (ver calcularIrrf). */
function reducaoLei15270(rendimentoTributavel: number, imposto: number): number {
  if (imposto <= 0 || rendimentoTributavel <= 0) return 0;
  if (rendimentoTributavel <= 5000) return Math.min(imposto, REDUCAO_MAXIMA_ATE_5000);
  if (rendimentoTributavel > 7350) return 0;
  const red = 978.62 - 0.133145 * rendimentoTributavel;
  return Math.max(0, Math.min(imposto, arred(red)));
}
/** IRRF de uma base, com deduções e o redutor. A base do 13º é
 * apurada em separado (tributação exclusiva), mas o DESCONTO
 * SIMPLIFICADO também vale nela, como alternativa às deduções
 * legais, quando mais benéfico (P&R IRPF 2026 da RFB, pergunta 332,
 * "Atenção", item 2 — decisão da dupla de 13/12/2026; antes o 13º
 * usava só as deduções legais). A pensão alimentícia judicial/
 * escritura compõe as deduções legais das duas bases (Lei
 * 9.250/1995, art. 4º, II) — na rescisão, ela é alocada primeiro à
 * base mensal e o restante à base do 13º (premissa registrada no
 * demonstrativo). */
function calcularIrrf(
  rendimento: number,
  inssDaBase: number,
  dependentes: number,
  ehDecimoTerceiro: boolean,
  pensao: number = 0,
): { valor: number; base: number; reducao: number } {
  void ehDecimoTerceiro;
  const deducoesLegais = inssDaBase + DEDUCAO_DEPENDENTE_2026 * dependentes + Math.max(0, pensao);
  const deducao = Math.max(deducoesLegais, DESCONTO_SIMPLIFICADO_2026);
  const base = Math.max(0, arred(rendimento - deducao));
  const imposto = irrfPelaTabela(base);
  const reducao = reducaoLei15270(rendimento, imposto);
  return { valor: arred(imposto - reducao), base, reducao };
}

export function calcularRescisao(e: EntradaRescisao): ResultadoRescisao {
  const adm = data(e.admissao);
  const desl = data(e.desligamento);
  const remuneracao = e.salarioBruto + (e.mediaVariaveis ?? 0);
  const diaria = remuneracao / 30; // convenção do mensalista [VALIDAR]
  const dependentes = Math.max(0, Math.floor(e.dependentes ?? 0));

  // ----- aviso-prévio (Lei 12.506/2011: 30 dias + 3 por ano completo, teto de 90)
  const anos = anosCompletos(adm, desl);
  const diasAviso = Math.min(90, 30 + 3 * anos);
  const avisoIndenizado =
    (e.tipo === 'sem-justa-causa' || e.tipo === 'rescisao-indireta') &&
    (e.aviso === 'indenizado' || e.aviso === 'dispensado');
  const avisoAcordo = e.tipo === 'acordo' && e.aviso === 'indenizado';
  const diasProjecao = avisoIndenizado ? diasAviso : avisoAcordo ? Math.floor(diasAviso / 2) : 0;
  const fimEfetivo = somarDias(desl, diasProjecao); // CLT, art. 487, § 1º

  const linhas: LinhaRescisao[] = [];
  // Bases de desconto (parecer do Claude): a base mensal reúne o saldo
  // de salário (e o aviso trabalhado, se um dia virar linha); o 13º tem
  // base própria. Aviso indenizado e férias indenizadas ficam fora.
  let valorSaldoSalario = 0;
  let valorDecimoTerceiro = 0;

  // ----- saldo de salário (dias trabalhados no mês do desligamento)
  const mesmoMes =
    adm.getUTCFullYear() === desl.getUTCFullYear() && adm.getUTCMonth() === desl.getUTCMonth();
  let diasSaldo: number;
  if (ultimoDiaDoMes(desl) && (!mesmoMes || adm.getUTCDate() === 1)) {
    diasSaldo = 30; // mês completo de trabalho do mensalista
  } else if (mesmoMes) {
    diasSaldo = desl.getUTCDate() - adm.getUTCDate() + 1;
  } else {
    diasSaldo = desl.getUTCDate();
  }
  valorSaldoSalario = arred(diaria * diasSaldo);
  linhas.push({
    nome: 'Saldo de salário',
    valor: valorSaldoSalario,
    baseLegal: 'CLT, art. 64 e prática do mensalista (salário ÷ 30 × dias trabalhados)',
    detalhe: `${diasSaldo} dia(s) trabalhado(s) no mês do desligamento`,
  });

  // ----- aviso-prévio indenizado / desconto do aviso não cumprido
  if (avisoIndenizado) {
    linhas.push({
      nome: 'Aviso-prévio indenizado',
      valor: arred(diaria * diasAviso),
      baseLegal: 'CLT, art. 487, § 1º, e Lei 12.506/2011 (30 dias + 3 por ano completo, até 90)',
      detalhe: `${diasAviso} dias; o período projeta o fim do contrato para ${formatarData(fimEfetivo)}`,
    });
  } else if (avisoAcordo) {
    // [VALIDAR: especificação, caso R3 — aviso do acordo "pela metade"]
    linhas.push({
      nome: 'Aviso-prévio indenizado (metade — acordo)',
      valor: arred((diaria * diasAviso) / 2),
      baseLegal: 'CLT, art. 484-A, I (no acordo, o aviso indenizado é pago pela metade)',
      detalhe: `${diasAviso} dias de aviso, pagos pela metade`,
    });
  } else if (e.tipo === 'pedido-demissao' && e.aviso === 'nao-cumprido') {
    // Especificação, caso R2: desconto do aviso não cumprido.
    // [VALIDAR: desconto limitado aos 30 dias do aviso legal]
    linhas.push({
      nome: 'Desconto do aviso-prévio não cumprido',
      valor: -arred(remuneracao),
      baseLegal: 'CLT, art. 487, § 2º (a falta do aviso pelo empregado autoriza o desconto)',
      detalhe: 'Desconto correspondente a 30 dias de salário',
    });
  }

  // ----- 13º proporcional (Lei 4.090/1962: 1/12 por mês; fração de 15+ dias = mês)
  // A contagem percorre mês a mês TODO o período entre o início do ano
  // do DESLIGAMENTO e o fim efetivo (com a projeção do aviso), somando
  // os avos de cada ano civil separadamente. Correção de 13/12/2026
  // (bug achado no benchmark): a versão anterior ancorava o início no
  // ano da data PROJETADA de fim — quando a projeção cruzava a virada
  // do ano (ex.: desligamento em 28/11/2026, projeção até 09/01/2027),
  // os avos do ano do desligamento eram descartados e o 13º zerava.
  // Fração projetada no ano seguinte com menos de 15 dias não gera avo
  // naquele ano (no exemplo: janeiro/2027 tem 9 dias → total 12/12).
  let avos13 = 0;
  if (e.tipo !== 'justa-causa') {
    const inicioAno = new Date(Date.UTC(desl.getUTCFullYear(), 0, 1));
    const inicio = adm > inicioAno ? adm : inicioAno;
    const avosPorAno = new Map<number, number>();
    let cursor = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1));
    while (cursor <= fimEfetivo) {
      const primeiro = cursor < inicio ? inicio : cursor;
      const ultimoMes = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0));
      const ultimo = ultimoMes < fimEfetivo ? ultimoMes : fimEfetivo;
      const diasNoMes = Math.round((ultimo.getTime() - primeiro.getTime()) / 86400000) + 1;
      if (diasNoMes >= 15) {
        avos13 += 1;
        const ano = cursor.getUTCFullYear();
        avosPorAno.set(ano, (avosPorAno.get(ano) ?? 0) + 1);
      }
      cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
    }
    if (avos13 > 0) {
      const recorte = [...avosPorAno.entries()]
        .map(([ano, avos]) => `${avos}/12 avos de ${ano}`)
        .join(' + ');
      valorDecimoTerceiro = arred((remuneracao * avos13) / 12);
      linhas.push({
        nome: '13º salário proporcional',
        valor: valorDecimoTerceiro,
        baseLegal: 'Lei 4.090/1962, art. 1º, § 2º (1/12 por mês; fração de 15 dias ou mais conta o mês inteiro)',
        detalhe: `${recorte} (contada a projeção do aviso indenizado, quando houver)`,
      });
    }
  }

  // ----- férias de períodos aquisitivos COMPLETADOS até o desligamento
  // Modelo por período (página): para cada período completado e NÃO
  // gozado, férias integrais + 1/3; em dobro (art. 137) somente quando
  // o prazo de concessão (12 meses após o aquisitivo) também venceu
  // antes do desligamento — achado do Claude no caso Marcos.
  if (e.feriasPeriodos && e.feriasPeriodos.length > 0) {
    e.feriasPeriodos.forEach((periodo, i) => {
      if (periodo.gozadas) return;
      const inicioPer = somarAnos(adm, i);
      const fimPer = somarDias(somarAnos(adm, i + 1), -1);
      const fimConcessivo = somarDias(somarAnos(adm, i + 2), -1);
      const emDobro = desl > fimConcessivo;
      const base = remuneracao * (emDobro ? 2 : 1);
      linhas.push({
        nome: emDobro
          ? `Férias vencidas em dobro + 1/3 (${i + 1}º período)`
          : `Férias vencidas + 1/3 (${i + 1}º período)`,
        valor: arred(base + base / 3),
        baseLegal: emDobro
          ? 'CLT, arts. 134 e 137 (dobra quando o prazo de concessão é ultrapassado) e CF, art. 7º, XVII (1/3)'
          : 'CLT, art. 146, e CF, art. 7º, XVII (adicional de 1/3)',
        detalhe: emDobro
          ? `Período de ${formatarData(inicioPer)} a ${formatarData(fimPer)} não gozado, e o prazo de concessão (até ${formatarData(fimConcessivo)}) também venceu: férias pagas em dobro`
          : `Período de ${formatarData(inicioPer)} a ${formatarData(fimPer)} completado e não gozado; o prazo de concessão vai até ${formatarData(fimConcessivo)}, por isso sem dobra`,
      });
    });
  } else {
    // ----- férias vencidas + 1/3 (caminho legado — casos R4/R6 da especificação)
    const diasVenc = e.diasFeriasVencidas ?? 0;
    if (diasVenc > 0) {
      const base = diaria * diasVenc * (e.feriasVencidasEmDobro ? 2 : 1);
      linhas.push({
        nome: e.feriasVencidasEmDobro
          ? 'Férias vencidas em dobro + 1/3'
          : 'Férias vencidas + 1/3',
        valor: arred(base + base / 3),
        baseLegal: e.feriasVencidasEmDobro
          ? 'CLT, arts. 134 e 137 (dobra quando o prazo de concessão é ultrapassado) e CF, art. 7º, XVII (1/3)'
          : 'CLT, art. 146, e CF, art. 7º, XVII (adicional de 1/3)',
        detalhe: `${diasVenc} dia(s) de férias vencidas${e.feriasVencidasEmDobro ? ', pagas em dobro' : ''}, com o terço constitucional`,
      });
    }
  }

  // ----- período aquisitivo COMPLETADO pela projeção do aviso indenizado:
  // se a projeção faz o contrato cruzar o aniversário da admissão, as
  // férias daquele período se completam e são devidas por inteiro
  // (não se confundem com as vencidas informadas pelo leitor, que são
  // de períodos anteriores ao desligamento). [VALIDAR]
  const periodosPelaProjecao =
    e.tipo !== 'justa-causa' ? anosCompletos(adm, fimEfetivo) - anosCompletos(adm, desl) : 0;
  if (periodosPelaProjecao > 0) {
    const base = remuneracao * periodosPelaProjecao;
    linhas.push({
      nome: 'Férias do período completado pelo aviso-prévio + 1/3',
      valor: arred(base + base / 3),
      baseLegal: 'CLT, arts. 146 e 487, § 1º (a projeção do aviso indenizado conta como tempo de serviço) e CF, art. 7º, XVII (1/3)',
      detalhe: 'A projeção do aviso indenizado completa o período aquisitivo em curso — as férias dele são pagas por inteiro',
    });
  }

  // ----- férias proporcionais + 1/3 (CLT, art. 146: fração de mais de 14 dias = mês)
  // FRONTEIRA (decisão do Work na conferência final): o avo é devido
  // quando os dias COMPUTÁVEIS — contando o primeiro e o último dia —
  // são >= 15, o que equivale a diferença entre datas >= 14. O `dias`
  // de mesesEDias já é a contagem INCLUSIVA (ele soma +1), portanto o
  // comparador correto sobre essa variável é `dias > 14` (≡ >= 15
  // computáveis). Alerta do Work: usar `>= 14` sobre a contagem
  // inclusiva concederia um avo a mais. Ex.: mês aquisitivo desde
  // 01/08/2026 — desligamento em 14/08 = 14 computáveis = sem avo;
  // em 15/08 = 15 computáveis = com avo (testes F13a–F13d da suíte).
  let avosFerias = 0;
  if (e.tipo !== 'justa-causa') {
    const inicioAquisitivo = new Date(
      Date.UTC(adm.getUTCFullYear() + anosCompletos(adm, fimEfetivo), adm.getUTCMonth(), adm.getUTCDate()),
    );
    const { meses, dias } = mesesEDias(inicioAquisitivo, fimEfetivo);
    avosFerias = Math.min(12, meses + (dias > 14 ? 1 : 0));
    if (avosFerias > 0) {
      const base = (remuneracao * avosFerias) / 12;
      linhas.push({
        nome: 'Férias proporcionais + 1/3',
        valor: arred(base + base / 3),
        baseLegal: 'CLT, art. 146 (fração superior a 14 dias conta como mês completo) e CF, art. 7º, XVII (1/3)',
        detalhe: `${avosFerias}/12 avos do período aquisitivo em curso`,
      });
    }
  }

  const totalAcerto = arred(linhas.reduce((s, l) => s + l.valor, 0));

  // ----- descontos (parecer do Claude): INSS e IRRF em duas bases
  // separadas — a mensal (saldo de salário) e a do 13º. Aviso indenizado
  // e férias indenizadas não sofrem desconto (STJ, Tema 478, para o INSS
  // do aviso; férias indenizadas são isentas por natureza).
  const linhasDescontos: LinhaRescisao[] = [];
  const baseMensal = valorSaldoSalario;
  const base13 = valorDecimoTerceiro;
  let inssMensal = 0;
  let inss13 = 0;
  if (baseMensal > 0) {
    inssMensal = inssProgressivo(baseMensal);
    linhasDescontos.push({
      nome: 'INSS sobre o saldo de salário',
      valor: inssMensal,
      baseLegal: 'Lei 8.212/1991 e Portaria Interministerial MPS/MF nº 13/2026 (tabela progressiva de 2026, apurada em separado)',
      detalhe: `Base de R$ ${fmtValor(baseMensal)} — alíquotas progressivas de 7,5% a 14% por faixa`,
    });
  }
  if (base13 > 0) {
    inss13 = inssProgressivo(base13);
    linhasDescontos.push({
      nome: 'INSS sobre o 13º salário',
      valor: inss13,
      baseLegal: 'Lei 8.212/1991 e Portaria Interministerial MPS/MF nº 13/2026 (o 13º tem base própria, apurada em separado)',
      detalhe: `Base de R$ ${fmtValor(base13)} — alíquotas progressivas de 7,5% a 14% por faixa`,
    });
  }

  // ----- pensão × IRRF (decisão da dupla, 13/12/2026): a pensão
  // judicial/escritura continua saindo do líquido, mas TAMBÉM abate a
  // base do IRRF (Lei 9.250/1995, art. 4º, II), alocada primeiro à
  // base mensal e o restante à base do 13º. Em percentual, a pensão é
  // % do líquido antes dela — que depende dos IRRFs, que dependem da
  // dedução dela: itera-se até o ponto fixo.
  const temPensao = !!(e.pensaoAlimenticia && e.pensaoAlimenticia.valor > 0);
  const apurarIrrfs = (pensaoTotal: number) => {
    const pensaoMensal = Math.min(Math.max(0, pensaoTotal), baseMensal);
    const pensao13 = Math.max(0, pensaoTotal - pensaoMensal);
    const m =
      baseMensal > 0
        ? calcularIrrf(baseMensal, inssMensal, dependentes, false, pensaoMensal)
        : { valor: 0, base: 0, reducao: 0 };
    const t =
      base13 > 0
        ? calcularIrrf(base13, inss13, dependentes, true, pensao13)
        : { valor: 0, base: 0, reducao: 0 };
    return { m, t, pensaoMensal, pensao13 };
  };
  let pensaoFinal = 0;
  let apur = apurarIrrfs(0);
  if (temPensao && e.pensaoAlimenticia!.tipo === 'valor') {
    pensaoFinal = arred(e.pensaoAlimenticia!.valor);
    apur = apurarIrrfs(pensaoFinal);
    const liquidoAntes = arred(totalAcerto - inssMensal - inss13 - apur.m.valor - apur.t.valor);
    pensaoFinal = Math.max(0, Math.min(pensaoFinal, Math.max(0, liquidoAntes)));
    apur = apurarIrrfs(pensaoFinal);
  } else if (temPensao) {
    const pctPensao = e.pensaoAlimenticia!.valor;
    let anterior = -1;
    for (let i = 0; i < 25 && Math.abs(pensaoFinal - anterior) >= 0.005; i++) {
      anterior = pensaoFinal;
      const liquidoAntes = arred(totalAcerto - inssMensal - inss13 - apur.m.valor - apur.t.valor);
      pensaoFinal = Math.max(0, Math.min(arred((Math.max(0, liquidoAntes) * pctPensao) / 100), Math.max(0, liquidoAntes)));
      apur = apurarIrrfs(pensaoFinal);
    }
  }
  const irrfMensal = apur.m.valor;
  const irrf13 = apur.t.valor;
  if (baseMensal > 0) {
    linhasDescontos.push({
      nome: 'Imposto de renda sobre o saldo de salário',
      valor: irrfMensal,
      baseLegal: 'Lei 9.250/1995 (tabela mensal de 2026) e Lei 15.270/2025 (redução do imposto)',
      detalhe:
        (apur.m.reducao > 0
          ? `Base de R$ ${fmtValor(apur.m.base)} após as deduções; a redução da Lei 15.270/2025 abateu R$ ${fmtValor(apur.m.reducao)} do imposto`
          : `Base de R$ ${fmtValor(apur.m.base)} após as deduções (INSS, dependentes e pensão, ou o desconto simplificado, o que for maior)`) +
        (apur.pensaoMensal > 0
          ? `; a pensão alimentícia abateu R$ ${fmtValor(apur.pensaoMensal)} desta base`
          : ''),
    });
  }
  if (base13 > 0) {
    linhasDescontos.push({
      nome: 'Imposto de renda sobre o 13º salário',
      valor: irrf13,
      baseLegal: 'Lei 9.250/1995 (tributação exclusiva do 13º, cálculo separado) e Lei 15.270/2025 (redução do imposto)',
      detalhe:
        (apur.t.reducao > 0
          ? `Base de R$ ${fmtValor(apur.t.base)} após as deduções; a redução da Lei 15.270/2025 abateu R$ ${fmtValor(apur.t.reducao)} do imposto`
          : `Base de R$ ${fmtValor(apur.t.base)} após as deduções (INSS, dependentes e pensão, ou o desconto simplificado, o que for maior — no 13º ele também vale, P&R IRPF 2026, pergunta 332)`) +
        (apur.pensao13 > 0 ? `; a pensão alimentícia abateu R$ ${fmtValor(apur.pensao13)} desta base` : ''),
    });
  }

  let totalDescontos = arred(inssMensal + inss13 + irrfMensal + irrf13);

  // ----- pensão alimentícia (opcional): sai do líquido já apurado
  // (o valor foi fixado acima, junto com os IRRFs que ela deduz)
  if (pensaoFinal > 0 && e.pensaoAlimenticia) {
    const liquidoAntes = arred(totalAcerto - totalDescontos);
    linhasDescontos.push({
      nome: 'Pensão alimentícia',
      valor: pensaoFinal,
      baseLegal:
        'Ordem judicial ou acordo homologado informado por você; a pensão também deduz da base do imposto de renda (Lei 9.250/1995, art. 4º, II)',
      detalhe:
        e.pensaoAlimenticia.tipo === 'percentual'
          ? `Pensão calculada como ${e.pensaoAlimenticia.valor}% do líquido antes da pensão (R$ ${fmtValor(liquidoAntes)})`
          : `Pensão calculada como valor fixo de R$ ${fmtValor(arred(e.pensaoAlimenticia.valor))} informado por você`,
    });
    totalDescontos = arred(totalDescontos + pensaoFinal);
  }

  const totalLiquido = arred(totalAcerto - totalDescontos);

  // ----- FGTS: valor para fins rescisórios + multa por tipo (bloco
  // separado do acerto: o saldo e a multa NÃO entram no líquido).
  // BASE DA MULTA — composição (c) da dupla (Work + Claude): a base é
  // o valor para fins rescisórios do contrato; se o valor informado
  // NÃO inclui os depósitos referentes a esta rescisão (ou o leitor
  // não sabe), o motor acrescenta os depósitos pertinentes — FGTS
  // sobre o saldo de salário e sobre o 13º proporcional — sem
  // duplicar o que já estiver na base e excluída qualquer
  // distribuição de resultados. O depósito sobre o aviso TRABALHADO
  // é o do próprio mês do desligamento (a verba do mês é o saldo de
  // salário), sem parcela separada no acerto.
  // EXIBIÇÃO DUPLA (dupla): a multa principal segue a tese do TST —
  // pelo Tema 255 (que reafirma a OJ 42, II, da SDI-1), a multa NÃO
  // incide sobre o FGTS do aviso-prévio indenizado. Abaixo dela, como
  // referência, o valor pela base operacional do FGTS Digital, que
  // inclui esse depósito. Sem valor informado, ambos são estimativa
  // (sem juros e correção).
  const mesesContrato = (() => {
    const { meses, dias } = mesesEDias(adm, desl);
    return meses + (dias > 14 ? 1 : 0);
  })();
  const fgtsInformado = !!(e.saldoFgtsInformado && e.saldoFgtsInformado > 0);
  const saldoFgts = fgtsInformado
    ? (e.saldoFgtsInformado as number)
    : arred(remuneracao * 0.08 * mesesContrato); // depósito mensal de 8% — Lei 8.036/1990, art. 15
  const percentualMulta =
    e.tipo === 'sem-justa-causa' || e.tipo === 'rescisao-indireta'
      ? 0.4
      : e.tipo === 'acordo'
        ? 0.2 // CLT, art. 484-A, II
        : 0;
  const respostaFgts = e.fgtsIncluiDepositosRescisao;
  const acrescentaDepositos =
    fgtsInformado && (respostaFgts === 'nao' || respostaFgts === 'nao-sei');
  const fgtsSobreSaldo = arred(valorSaldoSalario * 0.08);
  const fgtsSobre13 = arred(valorDecimoTerceiro * 0.08);
  const linhaAvisoIndenizado = linhas.find((l) => l.nome.startsWith('Aviso-prévio indenizado'));
  const fgtsSobreAvisoIndenizado = linhaAvisoIndenizado
    ? arred(linhaAvisoIndenizado.valor * 0.08)
    : 0;
  const depositosRescisao = acrescentaDepositos ? arred(fgtsSobreSaldo + fgtsSobre13) : 0;
  const baseMultaPrincipal = arred(saldoFgts + depositosRescisao);
  // A referência do FGTS Digital soma o FGTS do aviso indenizado à
  // base quando esse depósito ainda não está nela: no modo estimativa
  // (depósitos mensais estimados não o contêm) e nas respostas
  // 'nao'/'nao-sei'. Na resposta 'sim', a base informada já está
  // completa e não há referência separada.
  const fgtsAvisoNaReferencia =
    percentualMulta > 0 &&
    fgtsSobreAvisoIndenizado > 0 &&
    (!fgtsInformado || respostaFgts === 'nao' || respostaFgts === 'nao-sei')
      ? fgtsSobreAvisoIndenizado
      : 0;
  const baseMultaReferencia = arred(baseMultaPrincipal + fgtsAvisoNaReferencia);
  const ehEstimativaFgts = !fgtsInformado || respostaFgts === 'nao-sei';
  const notaEstimativaFgts = ehEstimativaFgts ? ' Estimativa (sem juros e correção).' : '';
  const rotuloTema255 =
    'Tema 255, que reafirma a OJ 42, II, da SDI-1; acórdão publicado em 29/08/2025';
  const linhasFgts: LinhaRescisao[] = [
    {
      nome: fgtsInformado
        ? 'Valor do FGTS para fins rescisórios deste contrato'
        : 'Depósitos do FGTS (estimativa)',
      valor: arred(saldoFgts),
      baseLegal: 'Lei 8.036/1990, art. 15 (depósito mensal de 8% da remuneração)',
      detalhe: fgtsInformado
        ? respostaFgts === 'nao'
          ? 'Valor informado por você, ainda sem os depósitos referentes a esta rescisão — eles são acrescentados na linha seguinte'
          : respostaFgts === 'sim'
            ? 'Valor informado por você, já incluindo os depósitos referentes a esta rescisão'
            : 'Valor informado por você (o do seu extrato da Caixa)'
        : `Estimativa sem juros nem atualização da Caixa: 8% × remuneração × ${mesesContrato} mese(s) de contrato`,
    },
  ];
  if (depositosRescisao > 0) {
    linhasFgts.push({
      nome: 'Depósitos do FGTS sobre as verbas desta rescisão',
      valor: depositosRescisao,
      baseLegal:
        'Lei 8.036/1990, arts. 15 e 18 (os depósitos devidos no contrato formam a base da multa)',
      detalhe:
        `8% sobre o saldo de salário (R$ ${fmtValor(fgtsSobreSaldo)}) e sobre o 13º proporcional (R$ ${fmtValor(fgtsSobre13)})` +
        (fgtsSobreAvisoIndenizado > 0
          ? '; o depósito sobre o aviso-prévio indenizado não entra nesta base (Tema 255 do TST) — ele só aparece na referência do FGTS Digital, mais abaixo'
          : '') +
        (respostaFgts === 'nao-sei'
          ? '. Como você não soube informar se o valor já incluía esses depósitos, eles foram acrescentados como estimativa — confira no extrato da Caixa'
          : ''),
    });
  }
  let referenciaFgtsDigital: LinhaRescisao | undefined;
  if (percentualMulta > 0) {
    const pctRotulo = `${percentualMulta * 100}%`;
    linhasFgts.push({
      nome: `Multa de ${pctRotulo} — valor devido pela jurisprudência do TST (${rotuloTema255})`,
      valor: arred(baseMultaPrincipal * percentualMulta),
      baseLegal:
        percentualMulta === 0.4
          ? 'Lei 8.036/1990, art. 18, § 1º (multa de 40% na dispensa sem justa causa); a base é formada pelos depósitos devidos no contrato, sem o FGTS do aviso-prévio indenizado (Tema 255 do TST; OJ 42, II, da SDI-1)'
          : 'CLT, art. 484-A, II (no acordo, a multa é de 20%); a base é formada pelos depósitos devidos no contrato, sem o FGTS do aviso-prévio indenizado (Tema 255 do TST; OJ 42, II, da SDI-1)',
      detalhe: `Base de R$ ${fmtValor(baseMultaPrincipal)}.${notaEstimativaFgts}`,
    });
    if (fgtsAvisoNaReferencia > 0) {
      referenciaFgtsDigital = {
        nome: `Multa de ${pctRotulo} — valor que pode aparecer na guia do FGTS Digital`,
        valor: arred(baseMultaReferencia * percentualMulta),
        baseLegal:
          'FGTS Digital (na base operacional do sistema entra o depósito sobre o aviso-prévio indenizado)',
        detalhe:
          'O sistema inclui o FGTS do aviso-prévio indenizado na base da multa.' +
          notaEstimativaFgts,
      };
    }
  }
  const totalFgts = arred(linhasFgts.reduce((s, l) => s + l.valor, 0));

  // ----- sinais (sem cálculo — orientação, como pede a especificação no caso R2)
  const sinais: string[] = [];
  if (e.tipo === 'sem-justa-causa' || e.tipo === 'rescisao-indireta') {
    sinais.push('Neste tipo de saída, em regra há direito ao saque do FGTS e ao seguro-desemprego (confira os requisitos na calculadora de seguro-desemprego do portal).');
  }
  if (e.tipo === 'fim-contrato-prazo') {
    // Correção da bateria final (caso T4): no término NATURAL do
    // prazo, em regra NÃO há seguro-desemprego — ele só cabe nas
    // hipóteses legais específicas (ex.: rescisão antecipada pelo
    // empregador, que segue as regras da dispensa sem justa causa).
    sinais.push('No término natural do contrato por prazo determinado, o saldo do FGTS pode ser sacado, mas em regra NÃO há seguro-desemprego nem multa do FGTS; o seguro-desemprego só é devido nas hipóteses legais específicas — por exemplo, quando o empregador encerra o contrato antes do prazo (rescisão antecipada, que segue as regras da dispensa sem justa causa).');
  }
  if (e.tipo === 'acordo') {
    sinais.push('No acordo (art. 484-A da CLT), o saque do FGTS é de até 80% do saldo — e não há seguro-desemprego.');
  }
  if (e.tipo === 'pedido-demissao') {
    sinais.push('No pedido de demissão, não há multa do FGTS, o saldo do FGTS não é liberado para saque nesta saída e não há seguro-desemprego.');
  }
  if (e.tipo === 'justa-causa') {
    sinais.push('Na dispensa por justa causa, restam o saldo de salário e as férias vencidas com 1/3; não há multa nem saque do FGTS nesta saída, nem seguro-desemprego.');
  }
  sinais.push(
    'Os descontos foram estimados pelas tabelas de 2026: INSS progressivo (Portaria Interministerial MPS/MF nº 13/2026) sobre o saldo de salário e sobre o 13º, em separado, e imposto de renda com a redução da Lei 15.270/2025. O aviso indenizado e as férias indenizadas não sofrem esses descontos. O FGTS (saldo e multa) aparece em bloco separado e não entra no líquido do acerto. Isto é uma simulação informativa: confira sempre pelo TRCT e pelo extrato oficial do FGTS.',
  );

  return {
    linhasAcerto: linhas,
    totalAcerto,
    linhasDescontos,
    totalDescontos,
    totalLiquido,
    linhasFgts,
    referenciaFgtsDigital,
    totalFgts,
    sinais,
    diasAvisoDevidos: diasAviso,
    dataProjetadaFim: formatarData(fimEfetivo),
    avosDecimoTerceiro: avos13,
    avosFeriasProporcionais: avosFerias,
  };
}
