// Motor da Calculadora de Seguro-Desemprego — Lote 2 do portal.
//
// FONTES DAS REGRAS (conferidas em fonte oficial em 13/12/2026):
// - Lei nº 7.998/1990, com as alterações da Lei nº 13.134/2015:
//   art. 3º (requisitos e carências por solicitação), art. 4º, § 2º
//   (número de parcelas pelos meses trabalhados nos últimos 36 meses)
//   e art. 5º (valor da parcela pela média dos 3 últimos salários).
// - Tabela de cálculo da parcela de 2026: Ministério do Trabalho e
//   Emprego (MTE), notícia oficial no gov.br/SECOM "Governo do Brasil
//   reajusta valores do Seguro-Desemprego" (publicada em 12/01/2026,
//   https://www.gov.br/secom/pt-br/acompanhe-a-secom/noticias/2026/01/governo-do-brasil-reajusta-valores-do-seguro-desemprego),
//   com vigência a partir de 11/01/2026, reajuste de 3,90% (INPC) e
//   base na Resolução CODEFAT nº 957/2022:
//     · média até R$ 2.222,17 → parcela = média × 0,8
//     · média de R$ 2.222,18 a R$ 3.703,99 → parcela = R$ 1.777,74 +
//       0,5 × (média − R$ 2.222,17)
//     · média acima de R$ 3.703,99 → parcela fixa de R$ 2.518,65 (teto)
//     · piso: nenhuma parcela inferior ao salário mínimo.
// - Salário mínimo de 2026: R$ 1.621,00 — Decreto nº 12.797, de
//   23/12/2025 (Planalto, DOU de 24/12/2025), vigente desde 01/01/2026.
// - Carências (Lei 7.998/1990, art. 3º, I, redação da Lei
//   13.134/2015; confirmadas na página de Perguntas Frequentes do
//   Seguro-Desemprego do gov.br, https://www.gov.br/pt-br/temas/perguntas-frequentes-seguro-desemprego):
//     · 1ª solicitação: salários em pelo menos 12 meses nos últimos 18;
//     · 2ª solicitação: salários em pelo menos 9 meses nos últimos 12;
//     · 3ª solicitação ou mais: salário em cada um dos 6 meses
//       imediatamente anteriores à dispensa.
// - Prazo de requerimento: do 7º ao 120º dia contados da dispensa
//   (trabalhador formal) — Resolução CODEFAT nº 957/2022 e página de
//   Perguntas Frequentes do gov.br acima citada.
//
// ARREDONDAMENTO DA PARCELA (confirmado no texto da lei, Planalto,
// em 13/12/2026): Lei 7.998/1990, art. 4º, § 4º (incluído pela Lei
// 13.134/2015) — "nos casos em que o cálculo da parcela do
// seguro-desemprego resultar em valores decimais, o valor a ser pago
// deverá ser arredondado para a unidade inteira imediatamente
// superior". O motor aplica o § 4º às parcelas CALCULADAS pelas
// faixas 1 e 2. A 3ª faixa é o valor fixo publicado pelo MTE
// (R$ 2.518,65), mantido como publicado.
// TETO — DECIDIDO pela dupla em 13/12/2026 (modelo da exibição
// dupla): o valor PRINCIPAL é o teto oficial da tabela do MTE
// (R$ 2.518,65), rotulado como teto oficial; logo abaixo, como
// REFERÊNCIA, a parcela estimada após o arredondamento do § 4º
// (R$ 2.519,00), rotulada como estimativa de pagamento — sem
// prometer o valor maior como teto. As demais parcelas seguem o
// arredondamento para o inteiro superior, como acima.
//
// ⚠️ A página só pode ser PUBLICADA (deploy) depois da validação
// expressa da dupla jurídica, como as demais calculadoras do Lote 2.

// Arredondamento local (meio para cima, 2 casas) com guarda de épsilon
// contra erro de ponto flutuante: somas como 1.777,74 + 0,5 × 777,83 =
// 2.166,655 são armazenadas como 2.166,6549999… e, sem a guarda,
// arredondariam para 2.166,65 em vez de 2.166,66. Não reutiliza o
// arred2 de tabelas2026.ts por esse motivo (achado da bateria de
// 13/12/2026, casos S1/T1/T2/M1).
const arred2 = (v: number) => Math.round((v + 1e-9) * 100) / 100;

// ================= constantes de 2026 (fontes no cabeçalho) =================
/** Salário mínimo de 2026 e piso da parcela (Decreto 12.797/2025). */
export const SALARIO_MINIMO_2026 = 1621.0;
/** Limite superior da 1ª faixa da tabela do MTE de 2026. */
export const FAIXA1_LIMITE_2026 = 2222.17;
/** Parcela-base da 2ª faixa (0,8 × limite da 1ª faixa). */
export const FAIXA2_BASE_2026 = 1777.74;
/** Limite superior da 2ª faixa da tabela do MTE de 2026. */
export const FAIXA2_LIMITE_2026 = 3703.99;
/** Teto da parcela em 2026 (valor fixo da 3ª faixa). */
export const TETO_PARCELA_2026 = 2518.65;

export type SolicitacaoSeguro = 1 | 2 | 3; // 3 = terceira ou mais

export type TipoDesligamentoSeguro =
  | 'sem-justa-causa'
  | 'rescisao-indireta'
  | 'fim-contrato-prazo'
  | 'pedido-demissao'
  | 'justa-causa'
  | 'acordo';

export interface EntradaSeguroDesemprego {
  /** Últimos 3 salários mensais antes da dispensa (R$). Ignorado se
   * `mediaInformada` for maior que zero. */
  salarios?: number[];
  /** Média dos últimos 3 salários já apurada pelo usuário (R$). */
  mediaInformada?: number;
  /** Meses trabalhados (com vínculo) nos últimos 36 meses — base do
   * número de parcelas (Lei 7.998/1990, art. 4º, § 2º). */
  mesesTrabalhados36: number;
  /** Meses com salário recebido dentro da janela da carência da
   * solicitação (últimos 18 meses na 1ª; últimos 12 na 2ª; os 6
   * imediatamente anteriores na 3ª ou mais). Se omitido, o motor
   * presume o menor entre `mesesTrabalhados36` e o tamanho da janela
   * — presunção sinalizada no resultado. */
  mesesCarencia?: number;
  /** Qual solicitação é esta: 1ª, 2ª ou 3ª ou mais. */
  solicitacao: SolicitacaoSeguro;
  /** Tipo de desligamento. */
  tipo: TipoDesligamentoSeguro;
  /** Data da dispensa, AAAA-MM-DD — base da janela de requerimento. */
  dataDispensa: string;
}

export interface LinhaSeguro {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoSeguroDesemprego {
  elegivel: boolean;
  /** Fundamento resumido da elegibilidade (ou da inelegibilidade). */
  fundamentoElegibilidade: string;
  tipoElegivel: boolean;
  carenciaExigida: number;
  carenciaApurada: number;
  carenciaPresumida: boolean;
  carenciaCumprida: boolean;
  janelaCarenciaMeses: number;
  mediaSalarial: number;
  /** Valor pela tabela do MTE, com centavos (antes do art. 4º, § 4º). */
  valorParcelaTabela: number;
  /** Valor a pagar da parcela (com o arredondamento do art. 4º, § 4º). */
  valorParcela: number;
  /** Teto oficial da tabela do MTE de 2026 (R$ 2.518,65) — valor
   * principal quando a parcela atinge o teto. */
  tetoOficial: number;
  /** Parcela estimada no teto após o arredondamento do art. 4º,
   * § 4º (R$ 2.519,00) — exibida só como referência/estimativa de
   * pagamento, nunca como teto. */
  parcelaEstimadaTeto: number;
  /** Verdadeiro quando a parcela calculada atingiu o teto oficial. */
  atingiuTeto: boolean;
  numeroParcelas: number;
  valorTotal: number;
  /** Janela de requerimento formatada: "27/11/2026 a 20/03/2027". */
  janelaRequerimento: string;
  janelaInicio: string; // dd/mm/aaaa (7º dia)
  janelaFim: string; // dd/mm/aaaa (120º dia)
  linhasCalculo: LinhaSeguro[]; // demonstrativo do valor da parcela
  linhasElegibilidade: LinhaSeguro[]; // demonstrativo da elegibilidade
  sinais: string[];
}

// ---------- utilidades ----------
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function data(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}
function formatarData(dt: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(dt.getUTCDate())}/${p(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
}
function somarDias(dt: Date, dias: number): Date {
  return new Date(dt.getTime() + dias * 86400000);
}

const TIPOS: Record<
  TipoDesligamentoSeguro,
  { rotulo: string; elegivel: boolean; explicacao: string; baseLegal: string }
> = {
  'sem-justa-causa': {
    rotulo: 'Dispensa sem justa causa',
    elegivel: true,
    explicacao:
      'A dispensa sem justa causa é a hipótese central do seguro-desemprego: o desemprego é involuntário.',
    baseLegal: 'Lei 7.998/1990, art. 3º, caput (desemprego involuntário) e art. 2º, I',
  },
  'rescisao-indireta': {
    rotulo: 'Rescisão indireta (falta grave da empresa)',
    elegivel: true,
    explicacao:
      'Reconhecida a rescisão indireta, o desligamento é tratado como dispensa sem justa causa para fins do benefício.',
    baseLegal: 'CLT, art. 483, combinada com a Lei 7.998/1990, art. 3º',
  },
  'fim-contrato-prazo': {
    rotulo: 'Fim de contrato por prazo determinado',
    elegivel: true,
    explicacao:
      'O término normal do contrato a termo (inclusive o de experiência) é desligamento involuntário e dá direito ao benefício, cumprida a carência.',
    baseLegal: 'Lei 7.998/1990, art. 3º (desemprego involuntário ao fim do contrato a termo)',
  },
  'pedido-demissao': {
    rotulo: 'Pedido de demissão',
    elegivel: false,
    explicacao:
      'Quem pede demissão não tem direito ao seguro-desemprego: o benefício é só para o desemprego involuntário.',
    baseLegal: 'Lei 7.998/1990, art. 3º, caput (exige desemprego involuntário)',
  },
  'justa-causa': {
    rotulo: 'Dispensa por justa causa',
    elegivel: false,
    explicacao:
      'A dispensa por justa causa não dá direito ao seguro-desemprego.',
    baseLegal: 'Lei 7.998/1990, art. 3º (o benefício pressupõe dispensa sem justa causa ou indireta)',
  },
  acordo: {
    rotulo: 'Acordo entre empregado e empresa (art. 484-A da CLT)',
    elegivel: false,
    explicacao:
      'O acordo do art. 484-A da CLT NÃO dá direito ao seguro-desemprego — a própria lei do acordo exclui o benefício, embora permita sacar 80% do FGTS.',
    baseLegal: 'CLT, art. 484-A, § 2º (a extinção por acordo não autoriza o ingresso no Programa do Seguro-Desemprego)',
  },
};

/** Carência por solicitação: meses de salário exigidos e janela de
 * contagem (Lei 7.998/1990, art. 3º, I, redação da Lei 13.134/2015). */
const CARENCIAS: Record<SolicitacaoSeguro, { exigidos: number; janela: number; texto: string }> = {
  1: {
    exigidos: 12,
    janela: 18,
    texto: 'pelo menos 12 meses de salário nos últimos 18 meses anteriores à dispensa',
  },
  2: {
    exigidos: 9,
    janela: 12,
    texto: 'pelo menos 9 meses de salário nos últimos 12 meses anteriores à dispensa',
  },
  3: {
    exigidos: 6,
    janela: 6,
    texto: 'salário em cada um dos 6 meses imediatamente anteriores à dispensa',
  },
};

/** Número de parcelas pelos meses trabalhados nos últimos 36 meses
 * (Lei 7.998/1990, art. 4º, § 2º, redação da Lei 13.134/2015).
 * Pressupõe a carência cumprida; sem carência, retorna 0. */
function numeroDeParcelas(solicitacao: SolicitacaoSeguro, meses36: number): number {
  if (meses36 >= 24) return 5;
  if (meses36 >= 12) return 4;
  if (solicitacao === 2 && meses36 >= 9) return 3;
  if (solicitacao === 3 && meses36 >= 6) return 3;
  return 0;
}

/** Valor da parcela pela TABELA do MTE de 2026 (com centavos, antes
 * do arredondamento do art. 4º, § 4º). */
export function valorParcelaTabelaPelaMedia(media: number): number {
  if (media <= 0) return 0;
  let parcela: number;
  if (media <= FAIXA1_LIMITE_2026) {
    parcela = media * 0.8;
  } else if (media <= FAIXA2_LIMITE_2026) {
    parcela = FAIXA2_BASE_2026 + (media - FAIXA1_LIMITE_2026) * 0.5;
  } else {
    parcela = TETO_PARCELA_2026;
  }
  return arred2(Math.min(TETO_PARCELA_2026, Math.max(SALARIO_MINIMO_2026, parcela)));
}

/** Valor a PAGAR da parcela: aplica o arredondamento da Lei
 * 7.998/1990, art. 4º, § 4º (valores decimais sobem para a unidade
 * inteira imediatamente superior) sobre o valor calculado pela
 * tabela. O teto da 3ª faixa é o valor fixo publicado pelo MTE e é
 * mantido como publicado no valor principal; a estimativa
 * arredondada do teto aparece só como referência (ver cabeçalho). */
export function valorParcelaPelaMedia(media: number): number {
  const tabela = valorParcelaTabelaPelaMedia(media);
  if (tabela <= 0) return 0;
  if (tabela >= TETO_PARCELA_2026) return tabela; // teto fixo do MTE (inclusive quando a fórmula da 2ª faixa o alcança exatamente, na média de R$ 3.703,99)
  return Math.ceil(tabela - 1e-9);
}

export function calcularSeguroDesemprego(e: EntradaSeguroDesemprego): ResultadoSeguroDesemprego {
  const tipo = TIPOS[e.tipo];
  const carencia = CARENCIAS[e.solicitacao];
  const meses36 = Math.max(0, Math.floor(e.mesesTrabalhados36));
  const carenciaPresumida = e.mesesCarencia === undefined;
  const carenciaApurada = carenciaPresumida
    ? Math.min(meses36, carencia.janela)
    : Math.min(carencia.janela, Math.max(0, Math.floor(e.mesesCarencia ?? 0)));
  const carenciaCumprida = carenciaApurada >= carencia.exigidos;

  // ----- média salarial (3 últimos salários)
  const salarios = (e.salarios ?? []).filter((s) => Number.isFinite(s) && s > 0);
  const mediaSalarial =
    (e.mediaInformada ?? 0) > 0
      ? arred2(e.mediaInformada as number)
      : salarios.length > 0
        ? arred2(salarios.reduce((a, b) => a + b, 0) / salarios.length)
        : 0;

  // ----- elegibilidade estimada
  const elegivel = tipo.elegivel && carenciaCumprida;
  const fundamentoElegibilidade = !tipo.elegivel
    ? tipo.explicacao
    : !carenciaCumprida
      ? `A carência não foi cumprida: para esta solicitação a lei exige ${carencia.texto}, e foram apurados ${carenciaApurada} mês(es) de salário na janela de contagem.`
      : `Desligamento involuntário (${tipo.rotulo.toLowerCase()}) e carência cumprida: ${carenciaApurada} mês(es) de salário na janela, acima do mínimo de ${carencia.exigidos}.`;

  const numeroParcelas = elegivel ? numeroDeParcelas(e.solicitacao, meses36) : 0;
  const valorParcelaTabela = valorParcelaTabelaPelaMedia(mediaSalarial);
  const valorParcelaReferencia = valorParcelaPelaMedia(mediaSalarial);
  const valorParcela = elegivel ? valorParcelaReferencia : 0;
  const valorTotal = arred2(valorParcela * numeroParcelas);
  // Exibição dupla do teto (decisão da dupla de 13/12/2026): o valor
  // principal no teto é o oficial do MTE; a estimativa arredondada
  // entra só como linha de referência no demonstrativo.
  const atingiuTeto = valorParcelaTabela >= TETO_PARCELA_2026;
  const parcelaEstimadaTeto = Math.ceil(TETO_PARCELA_2026 - 1e-9);

  // ----- janela de requerimento: 7º ao 120º dia da dispensa
  const dispensa = data(e.dataDispensa);
  const janelaInicio = somarDias(dispensa, 7);
  const janelaFim = somarDias(dispensa, 120);

  // ----- demonstrativo da elegibilidade
  const linhasElegibilidade: LinhaSeguro[] = [
    {
      nome: `Tipo de desligamento: ${tipo.rotulo}`,
      valor: 0,
      baseLegal: tipo.baseLegal,
      detalhe: tipo.explicacao,
    },
    {
      nome: `Carência da ${e.solicitacao === 3 ? '3ª solicitação ou mais' : `${e.solicitacao}ª solicitação`}: ${carenciaApurada} × ${carencia.exigidos} meses`,
      valor: 0,
      baseLegal: 'Lei 7.998/1990, art. 3º, I (redação da Lei 13.134/2015)',
      detalhe: `Exigência: ${carencia.texto}. Apurado: ${carenciaApurada} mês(es) de salário na janela de ${carencia.janela} meses${
        carenciaPresumida
          ? ' (presumido a partir dos meses trabalhados nos últimos 36 meses — confirme os meses com salário na janela)'
          : ''
      }. ${carenciaCumprida ? 'Carência cumprida.' : 'Carência NÃO cumprida.'}`,
    },
    {
      nome: `Meses trabalhados nos últimos 36 meses: ${meses36}`,
      valor: 0,
      baseLegal: 'Lei 7.998/1990, art. 4º, § 2º (redação da Lei 13.134/2015)',
      detalhe: elegivel
        ? `Faixa correspondente: ${numeroParcelas} parcela(s).`
        : 'Sem parcelas enquanto a elegibilidade não estiver completa.',
    },
  ];

  // ----- demonstrativo do valor da parcela
  const linhasCalculo: LinhaSeguro[] = [];
  if (mediaSalarial > 0) {
    const faixa =
      mediaSalarial <= FAIXA1_LIMITE_2026
        ? `1ª faixa (até R$ ${fmtValor(FAIXA1_LIMITE_2026)}): média × 0,8 = R$ ${fmtValor(arred2(mediaSalarial * 0.8))}`
        : mediaSalarial <= FAIXA2_LIMITE_2026
          ? `2ª faixa (R$ ${fmtValor(FAIXA1_LIMITE_2026)} a R$ ${fmtValor(FAIXA2_LIMITE_2026)}): R$ ${fmtValor(FAIXA2_BASE_2026)} + 0,5 × (média − R$ ${fmtValor(FAIXA1_LIMITE_2026)})`
          : `3ª faixa (acima de R$ ${fmtValor(FAIXA2_LIMITE_2026)}): valor fixo de R$ ${fmtValor(TETO_PARCELA_2026)}`;
    linhasCalculo.push({
      nome: 'Média dos últimos 3 salários',
      valor: mediaSalarial,
      baseLegal: 'Lei 7.998/1990, art. 5º (salário médio dos 3 meses anteriores à dispensa)',
      detalhe:
        (e.mediaInformada ?? 0) > 0
          ? 'Média informada por você'
          : `Média de ${salarios.map((s) => `R$ ${fmtValor(s)}`).join(', ')}`,
    });
    linhasCalculo.push({
      nome: 'Valor da parcela pela tabela de 2026',
      valor: valorParcelaTabela,
      baseLegal:
        'Tabela do MTE vigente desde 11/01/2026 (Resolução CODEFAT 957/2022), com piso no salário mínimo de R$ 1.621,00 (Decreto 12.797/2025)',
      detalhe: `${faixa}${
        arred2(mediaSalarial * 0.8) < SALARIO_MINIMO_2026 && mediaSalarial <= FAIXA1_LIMITE_2026
          ? ` — elevada ao piso de R$ ${fmtValor(SALARIO_MINIMO_2026)} (salário mínimo), porque a parcela nunca fica abaixo do mínimo`
          : ''
      }.`,
    });
    if (valorParcelaReferencia !== valorParcelaTabela) {
      linhasCalculo.push({
        nome: 'Valor a pagar da parcela (arredondamento da lei)',
        valor: valorParcelaReferencia,
        baseLegal:
          'Lei 7.998/1990, art. 4º, § 4º (incluído pela Lei 13.134/2015): resultando valor decimal, o valor a ser pago é arredondado para a unidade inteira imediatamente superior',
        detalhe: elegivel
          ? `A parcela calculada de R$ ${fmtValor(valorParcelaTabela)} é paga como R$ ${fmtValor(valorParcelaReferencia)}.`
          : 'Valor de referência — sem pagamento enquanto a elegibilidade não estiver completa.',
      });
    }
    if (atingiuTeto) {
      linhasCalculo.push({
        nome: 'Estimativa de pagamento no teto (referência)',
        valor: parcelaEstimadaTeto,
        baseLegal:
          'Lei 7.998/1990, art. 4º, § 4º (arredondamento para a unidade inteira imediatamente superior), aplicado como referência sobre o teto oficial',
        detalhe: `O teto oficial da tabela do MTE é R$ ${fmtValor(TETO_PARCELA_2026)} — é ele o valor principal desta conta. Pela regra do arredondamento, a estimativa de pagamento de uma parcela no teto é R$ ${fmtValor(parcelaEstimadaTeto)}; quem confirma o valor pago é o MTE, na análise do requerimento.`,
      });
    }
    if (numeroParcelas > 0) {
      linhasCalculo.push({
        nome: `Total estimado: ${numeroParcelas} × R$ ${fmtValor(valorParcela)}`,
        valor: valorTotal,
        baseLegal: 'Lei 7.998/1990, art. 4º (parcelas mensais e sucessivas)',
        detalhe: 'As parcelas são pagas mensalmente; o total é a soma simples das parcelas, sem correção.',
      });
    }
  }

  // ----- sinais
  const sinais: string[] = [];
  if (!tipo.elegivel) {
    sinais.push(`Atenção: ${tipo.explicacao}`);
  }
  if (tipo.elegivel && !carenciaCumprida) {
    sinais.push(
      `Faltam ${carencia.exigidos - carenciaApurada} mês(es) de salário na janela da carência para esta solicitação. Um novo vínculo pode completar a contagem — os meses de salário de empregos diferentes dentro da janela somam.`,
    );
  }
  if (elegivel) {
    sinais.push(
      `Peça o benefício entre ${formatarData(janelaInicio)} e ${formatarData(janelaFim)} (do 7º ao 120º dia após a dispensa), pelo aplicativo Carteira de Trabalho Digital, pelo portal gov.br ou numa unidade do Sine/SRTE. Quem perde o prazo de 120 dias perde o benefício desta dispensa.`,
    );
  } else {
    sinais.push(
      `Mesmo sem o benefício neste cenário, anote a janela de referência: para uma dispensa com direito, o pedido vai do 7º ao 120º dia — neste caso, de ${formatarData(janelaInicio)} a ${formatarData(janelaFim)}.`,
    );
  }
  sinais.push(
    'Além do tipo de desligamento e da carência, a lei exige estar desempregado ao pedir, não ter renda própria suficiente para o sustento da família e não estar recebendo benefício de prestação continuada da Previdência (exceto pensão por morte e auxílio-acidente) — pontos que esta calculadora não confere e que o MTE verifica no requerimento (Lei 7.998/1990, art. 3º).',
  );
  if (carenciaPresumida) {
    sinais.push(
      'A carência foi presumida a partir dos meses trabalhados nos últimos 36 meses. Se os seus meses com salário dentro da janela da carência (18, 12 ou 6 meses, conforme a solicitação) forem outros, ajuste o campo da carência para refazer a conta.',
    );
  }
  sinais.push(
    'Isto é uma simulação informativa, com a tabela do MTE vigente desde 11/01/2026. Quem decide o direito, o número de parcelas e o valor é o Ministério do Trabalho e Emprego, na análise do requerimento.',
  );

  return {
    elegivel,
    fundamentoElegibilidade,
    tipoElegivel: tipo.elegivel,
    carenciaExigida: carencia.exigidos,
    carenciaApurada,
    carenciaPresumida,
    carenciaCumprida,
    janelaCarenciaMeses: carencia.janela,
    mediaSalarial,
    valorParcelaTabela,
    valorParcela,
    tetoOficial: TETO_PARCELA_2026,
    parcelaEstimadaTeto,
    atingiuTeto,
    numeroParcelas,
    valorTotal,
    janelaRequerimento: `${formatarData(janelaInicio)} a ${formatarData(janelaFim)}`,
    janelaInicio: formatarData(janelaInicio),
    janelaFim: formatarData(janelaFim),
    linhasCalculo,
    linhasElegibilidade,
    sinais,
  };
}
