// Motor de "Quanto vale a sua hora" — Lote 3 do portal.
//
// FONTES DAS REGRAS:
// - Valor da hora = remuneração mensal ÷ divisor da jornada. O
//   DIVISOR é o automático já homologado pela dupla jurídica no
//   motor de horas extras (./horasExtras, função divisorAutomatico):
//   jornada semanal × 5, com as viradas da EC 141/2026 (Portaria
//   MTE 2.041/2026) — para 44h semanais: 220 até 15/12/2026, 210 de
//   16/12/2026 a 15/12/2027 (42h) e 200 a partir de 16/12/2027 (40h).
//   Portaria confirmada na fonte na reauditoria da dupla
//   (13/12/2026): art. 10, caput e § 1º (divisores 210/200) e § 6º
//   (preservados os divisores mais favoráveis).
// - DIVISOR MANUAL NÃO PREVALECE IRRESTRITAMENTE (veto da
//   reauditoria da dupla, 13/12/2026): o divisor informado só
//   prevalece quando produz hora de valor MAIOR ou IGUAL à do
//   divisor legal (é o mais favorável — Portaria MTE 2.041/2026,
//   art. 10, § 6º). Divisor manual MAIOR que o legal (hora menor)
//   NÃO reduz a hora oficial: o resultado usa o divisor legal e o
//   valor com o divisor informado aparece apenas como linha
//   separada e rotulada de simulação. O aviso da Súmula 431 do
//   TST continua a ser emitido nesse caso.
// - Hora extra de 50%: mínimo constitucional (CF, art. 7º, XVI;
//   CLT, art. 59, § 1º). Hora extra de 100%: domingo/feriado
//   trabalhado SEM folga compensatória é pago EM DOBRO POR LEI
//   (Lei 605/1949, art. 9º; Súmula 146 do TST); fora dessa
//   hipótese, os 100% só existem se a convenção coletiva prever
//   — NÃO são mínimo constitucional, e a página diz isso
//   (correção da dupla, 13/12/2026).
// - Adicional noturno: 20% sobre a hora diurna (CLT, art. 73, caput)
//   e HORA NOTURNA REDUZIDA de 52min30s (CLT, art. 73, § 1º): uma
//   hora de relógio trabalhada entre 22h e 5h vale 8/7 de hora, e o
//   adicional incide sobre a hora já convertida — mesma leitura
//   homologada nos motores de horas extras e de adicional noturno.
//   Percentual editável (norma coletiva pode prever mais).
// - Valor do dia de trabalho: salário mensal ÷ 30 (salário-dia do
//   mensalista, mês comercial de 30 dias — prática consolidada dos
//   holerites; o art. 64, parágrafo único, da CLT NÃO sustenta a
//   generalização — fundamentação corrigida na reauditoria da
//   dupla, 13/12/2026). No salário mínimo, valem os valores
//   OFICIAIS do Decreto nº 12.797/2025: dia de R$ 54,04 e hora de
//   R$ 7,37 (NÃO R$ 54,03, que seria 1.621 ÷ 30).
// - Arredondamento: 2 casas na exibição de cada valor; as contas
//   usam o valor da hora com precisão cheia.

import { divisorAutomatico } from './horasExtras';

export interface EntradaValorHora {
  salarioBruto: number;
  /** Média mensal de variáveis habituais que compõem a remuneração. */
  mediaVariaveis?: number;
  /** Jornada semanal em horas (padrão 44) — base do divisor automático. */
  jornadaSemanal?: number;
  /** Divisor manual (norma coletiva): prevalece SOMENTE se for
   * mais favorável (menor ou igual ao legal); maior que o legal
   * não prevalece — vira linha de simulação. */
  divisor?: number;
  /** Data de referência AAAA-MM-DD (decide o divisor nas viradas da
   * EC 141/2026). Sem data, valem as regras anteriores a 16/12/2026. */
  dataReferencia?: string;
  /** Percentual do adicional noturno (padrão 20 — CLT, art. 73). */
  percentualNoturno?: number;
}

export interface LinhaValorHora {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

/** Salário mínimo de 2026 e os valores oficiais do dia e da hora
 * (Decreto nº 12.797/2025). */
export const SALARIO_MINIMO_2026 = 1621.0;
export const SALARIO_MINIMO_DIA_2026 = 54.04;
export const SALARIO_MINIMO_HORA_2026 = 7.37;

export interface ResultadoValorHora {
  remuneracao: number;
  divisor: number;
  divisorOrigem: 'manual' | 'automatico';
  /** Divisor legal/automático da jornada na data de referência. */
  divisorLegal: number;
  /** Divisor manual informado que NÃO prevaleceu (maior que o
   * legal): fica registrado para a linha de simulação. */
  divisorInformado?: number;
  /** Valor da hora com o divisor informado não prevalente —
   * exibido apenas como simulação rotulada. */
  valorHoraDivisorInformado?: number;
  /** Percentual do adicional noturno aplicado. */
  percentualNoturno: number;
  /** Valor da hora normal (arredondado para exibição). */
  valorHora: number;
  horaExtra50: number;
  horaExtra100: number;
  /** Só o ADICIONAL noturno de 1 hora de relógio noturna (a hora
   * convertida × percentual), sem o valor da hora em si. */
  adicionalNoturnoPorHora: number;
  /** Valor de UMA HORA NOTURNA LEGAL (52min30s de relógio = 1
   * hora): hora normal com o adicional, SEM a conversão 8/7 — o
   * rótulo legal, distinto dos 60 minutos de relógio. */
  valorHoraNoturnaLegal: number;
  /** Valor total de 60 MINUTOS DE RELÓGIO trabalhados à noite:
   * hora convertida (8/7) com o adicional noturno. */
  valorHoraNoturna: number;
  /** Valor de um dia de trabalho (remuneração ÷ 30; no salário
   * mínimo, o valor oficial do Decreto 12.797/2025: R$ 54,04). */
  valorDia: number;
  linhas: LinhaValorHora[];
  sinais: string[];
}

const arred = (v: number) => Math.round(v * 100) / 100;
const naoNeg = (v: number | undefined) => (Number.isFinite(v) && (v as number) > 0 ? (v as number) : 0);
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function calcularValorHora(e: EntradaValorHora): ResultadoValorHora {
  const remuneracao = naoNeg(e.salarioBruto) + naoNeg(e.mediaVariaveis);
  const divisorManual = naoNeg(e.divisor);
  const divisorLegal = divisorAutomatico(naoNeg(e.jornadaSemanal) || 44, e.dataReferencia);
  // Prevalência limitada do divisor manual: só prevalece o que for
  // mais favorável (divisor menor ou igual ao legal = hora maior ou
  // igual). Manual maior que o legal NÃO prevalece — o oficial é o
  // legal e o informado vira linha de simulação (veto da
  // reauditoria da dupla, 13/12/2026).
  const manualPrevalece = divisorManual > 0 && divisorManual <= divisorLegal;
  const divisorOrigem: ResultadoValorHora['divisorOrigem'] = manualPrevalece
    ? 'manual'
    : 'automatico';
  const divisor = manualPrevalece ? divisorManual : divisorLegal;
  const divisorInformado =
    divisorManual > 0 && !manualPrevalece ? divisorManual : undefined;
  const valorHoraDivisorInformado =
    divisorInformado !== undefined ? arred(remuneracao / divisorInformado) : undefined;
  const pctNoturno =
    Number.isFinite(e.percentualNoturno) && (e.percentualNoturno as number) >= 0
      ? (e.percentualNoturno as number)
      : 20;

  const horaCheia = divisor > 0 ? remuneracao / divisor : 0;
  const valorHora = arred(horaCheia);
  const horaExtra50 = arred(horaCheia * 1.5);
  const horaExtra100 = arred(horaCheia * 2);
  // Hora noturna: converte PRIMEIRO (8/7) e aplica o adicional depois.
  const horaConvertida = horaCheia * (8 / 7);
  const adicionalNoturnoPorHora = arred(horaConvertida * (pctNoturno / 100));
  const valorHoraNoturna = arred(horaConvertida * (1 + pctNoturno / 100));
  // Hora noturna LEGAL: 52min30s de relógio já são 1 hora — vale a
  // hora normal com o adicional, sem a conversão 8/7 (rótulo
  // distinto dos 60 minutos de relógio, correção da reauditoria).
  const valorHoraNoturnaLegal = arred(horaCheia * (1 + pctNoturno / 100));
  // Salário-dia: remuneração ÷ 30; no salário mínimo, o valor
  // OFICIAL do Decreto 12.797/2025 (R$ 54,04), não 1.621 ÷ 30.
  const noMinimo = remuneracao === SALARIO_MINIMO_2026;
  const valorDia = noMinimo ? SALARIO_MINIMO_DIA_2026 : arred(remuneracao / 30);

  const linhas: LinhaValorHora[] = [
    {
      nome: 'Hora normal',
      valor: valorHora,
      baseLegal: 'Remuneração mensal ÷ divisor da jornada (CLT, art. 64)',
      detalhe: `R$ ${fmtValor(remuneracao)} ÷ ${divisor} = R$ ${fmtValor(valorHora)}`,
    },
    ...(divisorInformado !== undefined
      ? [
          {
            nome: `Simulação com o divisor informado por você (${divisorInformado})`,
            valor: valorHoraDivisorInformado as number,
            baseLegal:
              'Valor apenas para comparação: o divisor informado produz uma hora MENOR que a do divisor legal da jornada — o resultado oficial desta página usa o divisor legal',
            detalhe: `R$ ${fmtValor(remuneracao)} ÷ ${divisorInformado} = R$ ${fmtValor(valorHoraDivisorInformado as number)} (simulação, não é o valor oficial)`,
          },
        ]
      : []),
    {
      nome: 'Hora extra a 50%',
      valor: horaExtra50,
      baseLegal: 'CF, art. 7º, XVI, e CLT, art. 59, § 1º (adicional de hora extra de, no mínimo, 50% sobre a hora normal)',
      detalhe: `Hora normal × 1,5 = R$ ${fmtValor(horaExtra50)}`,
    },
    {
      nome: 'Hora extra a 100%',
      valor: horaExtra100,
      baseLegal: 'Lei 605/1949, art. 9º, e Súmula 146 do TST — Domingo/feriado trabalhado sem folga compensatória: em dobro, por lei. Outras horas a 100%: só se a convenção coletiva prever.',
      detalhe: `Hora normal × 2 = R$ ${fmtValor(horaExtra100)}`,
    },
    {
      nome: 'Hora noturna legal (52min30s de relógio = 1 hora)',
      valor: valorHoraNoturnaLegal,
      baseLegal: 'CLT, art. 73, § 1º (a hora noturna é reduzida: 52min30s de relógio contam como 1 hora inteira) e caput (adicional noturno mínimo de 20% sobre a hora diurna)',
      detalhe: `É o valor de UMA hora noturna legal: hora normal de R$ ${fmtValor(valorHora)} + ${pctNoturno}% de adicional = R$ ${fmtValor(valorHoraNoturnaLegal)} — sem conversão, porque a hora legal já é a unidade de 52min30s`,
    },
    {
      nome: '60 minutos de relógio à noite (entre 22h e 5h)',
      valor: valorHoraNoturna,
      baseLegal: 'CLT, art. 73, caput e § 1º: os 60 minutos de relógio equivalem a 8/7 de hora noturna legal, com o adicional sobre a hora já convertida',
      detalhe: `A hora de relógio vira ${(8 / 7).toLocaleString('pt-BR', { maximumFractionDigits: 4 })} hora paga (52min30s = 1h): R$ ${fmtValor(arred(horaConvertida))} + ${pctNoturno}% de adicional (R$ ${fmtValor(adicionalNoturnoPorHora)}) = R$ ${fmtValor(valorHoraNoturna)}`,
    },
    {
      nome: 'Dia de trabalho',
      valor: valorDia,
      baseLegal:
        'Remuneração mensal ÷ 30 (salário-dia do mensalista, mês comercial de 30 dias). No salário mínimo, valem os valores oficiais do Decreto nº 12.797/2025: dia de R$ 54,04 e hora de R$ 7,37',
      detalhe: noMinimo
        ? `Salário mínimo de 2026: o valor oficial do dia é R$ ${fmtValor(SALARIO_MINIMO_DIA_2026)} (Decreto nº 12.797/2025) — não é R$ 1.621,00 ÷ 30, que daria R$ 54,03`
        : `R$ ${fmtValor(remuneracao)} ÷ 30 = R$ ${fmtValor(valorDia)} por dia`,
    },
  ];

  const sinais: string[] = [];
  if (divisorInformado !== undefined) {
    sinais.push(
      `Atenção: você informou o divisor ${divisorInformado}, maior que o divisor legal da sua jornada (${divisorLegal} — Súmula 431 do TST): esse divisor reduz o valor da sua hora — confira a convenção.`,
    );
    sinais.push(
      `Por isso, o resultado oficial usa o divisor legal (${divisorLegal}); o valor com o divisor informado por você aparece no demonstrativo apenas como simulação. Um divisor mais favorável previsto em norma coletiva prevalece sobre o legal (Portaria MTE 2.041/2026, art. 10, § 6º).`,
    );
  } else if (divisorOrigem === 'automatico') {
    sinais.push(
      `O divisor ${divisor} foi calculado automaticamente pela jornada e pela data (jornada semanal × 5, com as viradas da EC 141/2026: para 44h semanais, 220 até 15/12/2026, 210 de 16/12/2026 a 15/12/2027 e 200 a partir de 16/12/2027 — Portaria MTE 2.041/2026). Se a sua norma coletiva prevê divisor mais favorável, informe-o: ele prevalece.`,
    );
  } else {
    sinais.push(
      `O divisor ${divisor} foi o informado por você (norma coletiva) e prevaleceu sobre o automático de ${divisorLegal} por ser mais favorável (Portaria MTE 2.041/2026, art. 10, § 6º).`,
    );
  }
  sinais.push(
    'O adicional noturno urbano é de, no mínimo, 20% (CLT, art. 73) e a hora noturna é reduzida: 52 minutos e 30 segundos contam como uma hora inteira. Trabalho noturno rural tem regras próprias (Lei 5.889/1973) e não entra nesta conta.',
  );
  sinais.push(
    'Estes são os valores BRUTOS da hora, antes de INSS e imposto de renda, e sem os reflexos das horas extras habituais em DSR, férias, 13º e FGTS. Para a conta completa de um mês de horas extras, use a Calculadora de Horas Extras do portal.',
  );

  return {
    remuneracao: arred(remuneracao),
    divisor,
    divisorOrigem,
    divisorLegal,
    divisorInformado,
    valorHoraDivisorInformado,
    percentualNoturno: pctNoturno,
    valorHora,
    horaExtra50,
    horaExtra100,
    adicionalNoturnoPorHora,
    valorHoraNoturnaLegal,
    valorHoraNoturna,
    valorDia,
    linhas,
    sinais,
  };
}
