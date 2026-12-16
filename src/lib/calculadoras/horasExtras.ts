// Motor da Calculadora de Horas Extras — Lote 2 do portal (serviços).
//
// FONTES DAS REGRAS: especificação em
// ~/workspace/portal/servicos/especificacao-calculadoras.md (seção 5,
// casos H1–H3); CF, art. 7º, XVI, e CLT, art. 59, § 1º (adicional de
// hora extra de NO MÍNIMO 50%); Lei 605/1949, art. 7º, e Súmula 172 do
// TST (reflexo das horas extras habituais no DSR). Benchmark de
// mercado e divergências classificadas em
// ~/workspace/portal/regressao-horas-extras/ (relatório da bateria).
//
// REGRAS APLICADAS:
// - Remuneração-base = salário bruto + média de variáveis (parcelas
//   habituais que compõem a remuneração — Súmula 264 do TST).
// - Valor da hora normal = remuneração ÷ divisor da jornada mensal
//   (220/200/180 ou divisor livre informado).
// - Cada faixa: horas × valor da hora × (1 + percentual da faixa).
//   Percentuais EDITÁVEIS; padrões: 50% (dia útil — mínimo
//   constitucional) e 100% (domingo/feriado — prática de norma
//   coletiva e pagamento em dobro do trabalho não compensado, Lei
//   605/1949 e Súmula 146 do TST; NÃO é mínimo constitucional).
// - Hora extra NOTURNA: converte-se PRIMEIRO a hora noturna reduzida
//   (52min30s = 1 hora; fator 8/7 — CLT, art. 73, § 1º) e só depois
//   se aplicam os adicionais: horas convertidas × valor da hora ×
//   (1 + % extra) × (1 + % noturno), com os dois percentuais
//   editáveis (padrões 50% e 20%). DECISÃO DA DUPLA de 13/12/2026
//   (convergência Work × Claude): a interface pergunta se o usuário
//   informa horas de RELÓGIO ou horas JÁ CONVERTIDAS
//   (`horasNoturnasModo`); sem a resposta, presume-se relógio.
//   Caso de controle do Work: hora de R$ 20,00 e 60 minutos reais
//   noturnos extraordinários a 50% = R$ 41,14.
// - PRORROGAÇÃO do trabalho noturno além das 5h: este motor NÃO
//   modela turno nem janela — recebe as horas noturnas já somadas
//   no mês. Não há, portanto, caminho separado de prorrogação a
//   alinhar: as horas prorrogadas além das 5h (Súmula 60, II, do
//   TST) entram no total informado e, no modo 'relogio', são
//   convertidas pela hora reduzida como as demais — porque às
//   prorrogações se aplica todo o capítulo do trabalho noturno
//   (CLT, art. 73, § 5º), mesma regra do motor de adicional
//   noturno (convergência da dupla Work + Claude de 13/12/2026).
// - DIVISOR: automático por data e jornada (decisão da dupla,
//   versão operacional do Work): divisor = jornada semanal × 5, com
//   as viradas da EC 141/2026 — jornada de 44h: divisor 220 até
//   15/12/2026, 210 de 16/12/2026 a 15/12/2027 (jornada de 42h) e 200
//   a partir de 16/12/2027 (jornada de 40h) (Portaria MTE 2.041/2026;
//   EC 141/2026). Dezembro de 2026 é mês misto: a data do cálculo
//   decide. O divisor MANUAL informado (ex.: de norma coletiva mais
//   favorável) sempre prevalece sobre o automático.
// - Reflexo no DSR — DOIS REGIMES (decisão da dupla): o clássico da
//   Súmula 172 do TST (subtotal das extras ÷ dias úteis × dias de
//   descanso, com os dias informados pelo usuário — nenhum calendário
//   é presumido; vale para períodos até 15/12/2026) e o da nova
//   disciplina (reflexo de 1/6 do subtotal, sem duplicar pela segunda
//   folga semanal da EC 141/2026; vale para períodos a partir de
//   16/12/2026, pela data de referência informada). O demonstrativo
//   declara qual regime foi aplicado.
// - Média de variáveis: média FÍSICA das horas × valor-hora atual
//   (critério por verba do pacote da dupla) — a média informada
//   compõe a remuneração-base da hora.
// - Arredondamento: 2 casas (meio para cima) na exibição final de cada
//   item; o valor da hora entra nas contas com precisão cheia.

export interface EntradaHorasExtras {
  salarioBruto: number;
  /** Média mensal de variáveis habituais (comissões/adicionais) que
   * compõem a remuneração-base da hora. */
  mediaVariaveis?: number;
  /** Divisor da jornada mensal (220, 200, 180 ou livre). Quando
   * informado (> 0), PREVALECE sobre o automático — é o campo para
   * o divisor de norma coletiva mais favorável. Sem ele, o motor
   * usa o divisor automático por data e jornada. */
  divisor?: number;
  /** Jornada semanal em horas (padrão 44) — base do divisor
   * automático (jornada × 5, com as viradas da EC 141/2026). */
  jornadaSemanal?: number;
  /** Data de referência do cálculo (AAAA-MM-DD): decide o divisor
   * automático nas viradas da EC 141/2026 e o regime do DSR
   * (clássico até 15/12/2026; nova disciplina de 16/12/2026 em
   * diante). Sem data, valem as regras anteriores a 16/12/2026. */
  dataReferencia?: string;
  /** Como as horas noturnas foram informadas: 'relogio' = horas de
   * relógio (o motor converte pela hora reduzida de 52min30s ANTES
   * dos adicionais); 'convertidas' = já são horas noturnas
   * reduzidas (usadas como estão). Padrão: 'relogio'. */
  horasNoturnasModo?: 'relogio' | 'convertidas';
  horasDiaUtil?: number;
  /** Percentual da faixa de dia útil (padrão 50 — mínimo da CF). */
  percentualDiaUtil?: number;
  horasDomingoFeriado?: number;
  /** Percentual da faixa de domingo/feriado (padrão 100 — prática/
   * norma coletiva, NÃO mínimo constitucional). */
  percentualDomingoFeriado?: number;
  horasNoturnas?: number;
  /** Percentual do adicional de hora extra sobre a hora noturna
   * (padrão 50). */
  percentualExtraNoturna?: number;
  /** Percentual do adicional noturno (padrão 20 — CLT, art. 73). */
  percentualNoturno?: number;
  /** Dias úteis do mês (informados pelo usuário; base do DSR). */
  diasUteis?: number;
  /** Dias de descanso (domingos/feriados) do mês, informados. */
  diasDescanso?: number;
}

export interface LinhaHorasExtras {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoHorasExtras {
  remuneracao: number;
  divisor: number;
  /** De onde saiu o divisor usado: manual informado (prevalece) ou
   * automático por data e jornada. */
  divisorOrigem: 'manual' | 'automatico';
  /** Horas noturnas após a conversão pela hora reduzida (iguais às
   * informadas quando o modo é 'convertidas'). */
  horasNoturnasConvertidas: number;
  /** Regime do reflexo no DSR aplicado: 'classico' (Súmula 172 do
   * TST) ou 'novo-1-6' (nova disciplina, reflexo de 1/6). */
  regimeDsr: 'classico' | 'novo-1-6';
  valorHoraNormal: number; // arredondado para exibição; contas usam precisão cheia
  linhas: LinhaHorasExtras[]; // faixas + DSR
  subtotalExtras: number;
  reflexoDsr: number;
  totalMes: number; // subtotalExtras + reflexoDsr (resultado principal)
  sinais: string[];
}

const arred = (v: number) => Math.round(v * 100) / 100;
const naoNeg = (v: number | undefined) => (Number.isFinite(v) && (v as number) > 0 ? (v as number) : 0);
const pct = (v: number | undefined, padrao: number) =>
  Number.isFinite(v) && (v as number) >= 0 ? (v as number) : padrao;
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtHoras = (v: number) =>
  v.toLocaleString('pt-BR', { maximumFractionDigits: 2 });

/** Divisor automático por jornada e data (EC 141/2026 — Portaria
 * MTE 2.041/2026): jornada × 5, com as viradas da jornada de 44h —
 * 220 até 15/12/2026, 210 de 16/12/2026 a 15/12/2027 (42h) e 200 a
 * partir de 16/12/2027 (40h). Para as demais jornadas, vale
 * jornada × 5 na data (a jornada informada já reflete a redução). */
export function divisorAutomatico(jornadaSemanal: number, dataReferencia?: string): number {
  const j = jornadaSemanal > 0 ? jornadaSemanal : 44;
  if (j === 44) {
    if (dataReferencia && dataReferencia >= '2027-12-16') return 200;
    if (dataReferencia && dataReferencia >= '2026-12-16') return 210;
    return 220;
  }
  return j * 5;
}

export function calcularHorasExtras(e: EntradaHorasExtras): ResultadoHorasExtras {
  const remuneracao = naoNeg(e.salarioBruto) + naoNeg(e.mediaVariaveis);
  const divisorManual = naoNeg(e.divisor);
  const divisorOrigem: ResultadoHorasExtras['divisorOrigem'] =
    divisorManual > 0 ? 'manual' : 'automatico';
  const divisor =
    divisorManual > 0
      ? divisorManual
      : divisorAutomatico(naoNeg(e.jornadaSemanal) || 44, e.dataReferencia);
  const valorHoraCheio = divisor > 0 ? remuneracao / divisor : 0;
  const valorHoraNormal = arred(valorHoraCheio);

  const hDU = naoNeg(e.horasDiaUtil);
  const pDU = pct(e.percentualDiaUtil, 50);
  const hDF = naoNeg(e.horasDomingoFeriado);
  const pDF = pct(e.percentualDomingoFeriado, 100);
  const hNot = naoNeg(e.horasNoturnas);
  const pExtraNot = pct(e.percentualExtraNoturna, 50);
  const pNot = pct(e.percentualNoturno, 20);

  const linhas: LinhaHorasExtras[] = [];

  const valorDU = arred(valorHoraCheio * (1 + pDU / 100) * hDU);
  linhas.push({
    nome: 'Horas extras em dia útil',
    valor: valorDU,
    baseLegal:
      'CF, art. 7º, XVI, e CLT, art. 59, § 1º (adicional de, no mínimo, 50% sobre a hora normal; percentual maior pode vir de norma coletiva)',
    detalhe: `${fmtHoras(hDU)} h × hora de R$ ${fmtValor(valorHoraNormal)} × (1 + ${pDU}%)`,
  });

  const valorDF = arred(valorHoraCheio * (1 + pDF / 100) * hDF);
  linhas.push({
    nome: 'Horas extras em domingo/feriado',
    valor: valorDF,
    baseLegal:
      'Lei 605/1949 e Súmula 146 do TST (trabalho em domingo/feriado não compensado é pago em dobro); o percentual de 100% é o padrão editável — prática e norma coletiva comum, não mínimo constitucional',
    detalhe: `${fmtHoras(hDF)} h × hora de R$ ${fmtValor(valorHoraNormal)} × (1 + ${pDF}%)`,
  });

  // Hora extra noturna: a conversão pela hora reduzida (52min30s =
  // 1h; fator 8/7) vem ANTES dos adicionais (decisão da dupla).
  const modoNoturno = e.horasNoturnasModo === 'convertidas' ? 'convertidas' : 'relogio';
  const hNotConv = modoNoturno === 'relogio' ? (hNot * 8) / 7 : hNot;
  const valorNot = arred(valorHoraCheio * (1 + pExtraNot / 100) * (1 + pNot / 100) * hNotConv);
  linhas.push({
    nome: 'Horas extras noturnas',
    valor: valorNot,
    baseLegal:
      'CLT, art. 73 (hora noturna reduzida de 52min30s e adicional noturno) combinado com o adicional de hora extra; a conversão da hora reduzida é feita ANTES dos adicionais, e os dois percentuais se compõem de forma multiplicativa: hora × (1 + % extra) × (1 + % noturno)',
    detalhe:
      modoNoturno === 'relogio'
        ? `${fmtHoras(hNot)} h de relógio = ${fmtHoras(hNotConv)} h noturnas reduzidas (52min30s = 1h) × hora de R$ ${fmtValor(valorHoraNormal)} × (1 + ${pExtraNot}%) × (1 + ${pNot}% de adicional noturno)`
        : `${fmtHoras(hNot)} h já convertidas (hora noturna reduzida) × hora de R$ ${fmtValor(valorHoraNormal)} × (1 + ${pExtraNot}%) × (1 + ${pNot}% de adicional noturno)`,
  });

  const subtotalExtras = arred(valorDU + valorDF + valorNot);

  // ----- reflexo no DSR: dois regimes, pela data de referência -----
  // clássico (Súmula 172 do TST): subtotal ÷ dias úteis × dias de
  // descanso informados — períodos até 15/12/2026.
  // novo (a partir de 16/12/2026): reflexo de 1/6 do subtotal, sem
  // duplicar pela segunda folga semanal da EC 141/2026.
  const regimeDsr: ResultadoHorasExtras['regimeDsr'] =
    e.dataReferencia && e.dataReferencia >= '2026-12-16' ? 'novo-1-6' : 'classico';
  const diasUteis = Math.floor(naoNeg(e.diasUteis));
  const diasDescanso = Math.floor(naoNeg(e.diasDescanso));
  let reflexoDsr = 0;
  if (regimeDsr === 'novo-1-6') {
    reflexoDsr = subtotalExtras > 0 ? arred(subtotalExtras / 6) : 0;
  } else if (diasUteis > 0 && subtotalExtras > 0) {
    reflexoDsr = arred((subtotalExtras / diasUteis) * diasDescanso);
  }
  linhas.push({
    nome: 'Reflexo estimado no DSR',
    valor: reflexoDsr,
    baseLegal:
      regimeDsr === 'novo-1-6'
        ? 'Nova disciplina do descanso semanal (EC 141/2026): o reflexo das horas extras habituais é estimado em 1/6 do subtotal, sem duplicar pela segunda folga semanal'
        : 'Lei 605/1949, art. 7º, e Súmula 172 do TST (horas extras habituais refletem no descanso semanal remunerado); a repercussão do DSR majorado vale a partir de 20/03/2023',
    detalhe:
      regimeDsr === 'novo-1-6'
        ? 'Regime aplicado: nova disciplina (período a partir de 16/12/2026) — reflexo de 1/6 do subtotal das extras'
        : diasUteis > 0
          ? `Regime aplicado: clássico (Súmula 172 do TST) — subtotal das extras ÷ ${diasUteis} dia(s) útil(is) × ${diasDescanso} dia(s) de descanso informados por você`
          : 'Informe os dias úteis e os dias de descanso do mês para estimar o reflexo',
  });

  const totalMes = arred(subtotalExtras + reflexoDsr);

  const sinais: string[] = [];
  if (hDU + hDF + hNot === 0) {
    sinais.push('Sem horas extras informadas, todos os valores ficam em zero — informe as horas do mês para ver a estimativa.');
  }
  if (regimeDsr === 'classico' && diasUteis === 0 && subtotalExtras > 0) {
    sinais.push('O reflexo no DSR não foi estimado: informe os dias úteis e os dias de descanso do mês (a ferramenta não presume calendário).');
  }
  if (divisorOrigem === 'automatico') {
    sinais.push(
      `O divisor ${divisor} foi calculado automaticamente pela jornada e pela data (jornada semanal × 5, com as viradas da EC 141/2026: para 44h semanais, 220 até 15/12/2026, 210 de 16/12/2026 a 15/12/2027 e 200 a partir de 16/12/2027). Se a sua norma coletiva prevê um divisor mais favorável, informe-o no campo do divisor — ele prevalece.`,
    );
  }
  sinais.push(
    'Os percentuais de cada faixa são editáveis: 50% em dia útil é o mínimo da Constituição (art. 7º, XVI); os 100% de domingo/feriado são o padrão de prática e de norma coletiva para o trabalho não compensado, não um mínimo constitucional — se a sua convenção coletiva prevê outro percentual, ajuste o campo antes de calcular.',
  );
  sinais.push(
    'Nas horas extras noturnas, a ferramenta converte primeiro a hora de relógio para a hora noturna reduzida (52min30s = 1 hora, CLT, art. 73, § 1º) e só depois aplica os dois adicionais de forma multiplicativa — hora × (1 + % da hora extra) × (1 + % do adicional noturno). Se você já informou as horas convertidas, marque a opção correspondente no formulário.',
  );
  sinais.push(
    'Isto é uma estimativa bruta do mês, sem descontos de INSS e imposto de renda e sem reflexos em férias, 13º salário e FGTS. Horas extras habituais também refletem nessas verbas — confira sempre pelo holerite e, em caso de divergência, com o sindicato ou um advogado.',
  );

  return {
    remuneracao: arred(remuneracao),
    divisor,
    divisorOrigem,
    horasNoturnasConvertidas: arred(hNotConv),
    regimeDsr,
    valorHoraNormal,
    linhas,
    subtotalExtras,
    reflexoDsr,
    totalMes,
    sinais,
  };
}
