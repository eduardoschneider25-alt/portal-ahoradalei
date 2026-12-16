// Motor da Calculadora de Adicional Noturno — Lote 2 do portal (serviços).
//
// FONTES DAS REGRAS: especificação em
// ~/workspace/portal/servicos/especificacao-calculadoras.md, seção 6
// (casos N1–N3), e o texto da CLT (art. 73):
// - Período noturno urbano: das 22h às 5h do dia seguinte
//   (CLT, art. 73, § 2º).
// - Adicional mínimo de 20% sobre a hora diurna (CLT, art. 73, caput).
//   O percentual é EDITÁVEL: norma coletiva pode fixar percentual maior.
// - HORA NOTURNA REDUZIDA: a hora do trabalho noturno é computada como
//   de 52 minutos e 30 segundos (CLT, art. 73, § 1º) — fator de
//   conversão 60/52,5 = 8/7 ≈ 1,142857. Das 22h às 5h são 7 horas de
//   relógio e 8 horas noturnas pagas.
// - ESCOPO: somente trabalho URBANO. O trabalho rural tem regras
//   próprias (Lei 5.889/1973, art. 7º: janelas e percentual diferentes,
//   sem hora reduzida) e NÃO é coberto por este motor (caso N3 da
//   especificação) — a página declara isso expressamente.
//
// PRORROGAÇÃO APÓS AS 5H — DECISÃO DA DUPLA de 13/12/2026,
// REVISADA NO MESMO DIA por convergência posterior Work + Claude:
// aplicação AUTOMÁTICA CONDICIONADA (Súmula 60, II, do TST): quando
// a jornada informada cobre integralmente o horário noturno
// (22h–5h) e continua, as horas prorrogadas recebem o adicional —
// sem precisar de marcação do usuário (ele pode desligar
// expressamente com prorrogacaoApos5h = false). Condições: (i) o
// turno começa DENTRO da janela noturna (22h–5h); (ii) o turno cobre
// a janela sem interrupção até as 5h; (iii) o turno termina depois
// das 5h. E as horas PRORROGADAS são CONVERTIDAS pela hora noturna
// reduzida (fator 8/7), como as da janela: o art. 73, § 5º, da CLT
// manda aplicar às prorrogações do trabalho noturno TODO o capítulo
// do trabalho noturno — inclusive a hora reduzida do § 1º (mesma
// leitura do Manual de Cálculos do TRT-3). REVOGADA a leitura
// anterior, tomada da confirmação ao vivo na MilCalculadoras, de
// que as prorrogadas entrariam como horas cheias de 60 minutos sem
// conversão: o mercado simplifica; vale a dupla. Caso de controle:
// turno 23h–7h, salário R$ 2.200, 10 noites → 8h de relógio com
// adicional × 8/7 = 9,1429h pagas × R$ 2,00 = adicional de
// R$ 18,29 por noite e R$ 182,86 no mês. A jornada 12×36 tem
// tratamento próprio (CLT, art. 59-A) — sinalizada na página, sem
// modelagem automática neste motor.
// ARREDONDAMENTO DO TOTAL: o total do mês é apurado sobre o
// adicional EXATO da noite × noites, com arredondamento só no fim
// (sem arredondamento intermediário por noite); o adicional por
// noite exibido no demonstrativo é o valor exato arredondado.
//
// FORA DE ESCOPO (não calculados, só sinalizados):
// - Reflexo do adicional no DSR (Súmula 60, I, do TST) — a seção 6 da
//   especificação não o inclui nas saídas; calculadoras de mercado o
//   incluem como item separado. [PENDENTE DE VALIDAÇÃO/escopo]
// - Intervalo intrajornada: o turno informado é tratado como tempo
//   trabalhado integral; quem tem intervalo dentro da janela deve
//   informar o turno já descontado. [PENDENTE DE VALIDAÇÃO/escopo]
// - Média de variáveis: entra na remuneração-base somada ao salário
//   (mesma convenção das demais calculadoras da casa). [VALIDAR
//   período e critério — convenções gerais da especificação]

export interface EntradaAdicionalNoturno {
  salarioBruto: number;
  /** Média mensal de comissões/adicionais habituais (composição da
   * remuneração-base sobre a qual se apura o valor da hora). */
  mediaVariaveis?: number;
  /** Divisor da jornada mensal (220, 200, 180 ou outro informado). */
  jornadaMensal: number;
  /** Horário de início do turno, "HH:MM". */
  inicioTurno: string;
  /** Horário de fim do turno, "HH:MM". Se for menor ou igual ao
   * início, o turno cruza a meia-noite (termina no dia seguinte). */
  fimTurno: string;
  /** Noites trabalhadas no mês com esse mesmo turno. */
  noitesTrabalhadas: number;
  /** Percentual do adicional (padrão 20 — mínimo da CLT, art. 73,
   * caput; norma coletiva pode fixar percentual maior). */
  percentualAdicional?: number;
  /** Prorrogação após as 5h (Súmula 60, II, do TST): aplicada
   * AUTOMATICAMENTE quando o turno cobre a janela 22h–5h por
   * inteiro e continua (decisão da dupla de 13/12/2026). Só deixa
   * de aplicar se o usuário desligar expressamente (false). */
  prorrogacaoApos5h?: boolean;
  /** Jornada 12×36: tem tratamento próprio para o trabalho noturno
   * (CLT, art. 59-A) — quando marcada, o resultado traz o sinal de
   * orientação; o cálculo segue a regra geral exibida. */
  jornada12x36?: boolean;
}

export interface LinhaAdicionalNoturno {
  nome: string;
  valor: number;
  unidade: 'horas' | 'reais';
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoAdicionalNoturno {
  remuneracaoBase: number; // salário + média de variáveis
  valorHoraNormal: number; // remuneração-base ÷ divisor
  percentualAdicional: number;
  /** Minutos de relógio dentro da janela 22h–5h, por noite. */
  minutosJanelaPorNoite: number;
  /** Minutos prorrogados após as 5h (aplicação automática
   * condicionada da Súmula 60, II), por noite. */
  minutosProrrogadosPorNoite: number;
  /** Horas de relógio COM adicional por noite (janela + prorrogação). */
  horasRelogioPorNoite: number;
  /** Horas pagas por noite, após a hora noturna reduzida (fator 8/7). */
  horasReduzidasPorNoite: number;
  horasRelogioMes: number;
  horasReduzidasMes: number;
  adicionalPorHora: number; // valor do adicional de 1 hora noturna reduzida
  adicionalPorNoite: number;
  totalAdicionalMes: number; // resultado principal
  linhas: LinhaAdicionalNoturno[];
  sinais: string[];
}

const arred = (v: number) => Math.round(v * 100) / 100;
const arred4 = (v: number) => Math.round(v * 10000) / 10000;
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtHoras = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Fator da hora noturna reduzida: 60 ÷ 52,5 = 8/7 (CLT, art. 73, § 1º). */
export const FATOR_HORA_REDUZIDA = 8 / 7;

function paraMinutos(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

// Janelas noturnas urbanas em minutos contados a partir da meia-noite
// do dia em que o turno pode começar (a janela 22h–5h cruza a
// meia-noite, por isso aparece em três posições da linha de 48h):
// [-120, 300] = 22h da véspera às 5h; [1320, 1740] = 22h às 5h do dia
// seguinte; [2760, 3180] = 22h do dia seguinte às 5h (turnos longos).
const JANELAS: [number, number][] = [
  [-120, 300],
  [1320, 1740],
  [2760, 3180],
];

function intersecao(aIni: number, aFim: number, bIni: number, bFim: number): number {
  return Math.max(0, Math.min(aFim, bFim) - Math.max(aIni, bIni));
}

export function calcularAdicionalNoturno(e: EntradaAdicionalNoturno): ResultadoAdicionalNoturno {
  const remuneracao = (e.salarioBruto || 0) + (e.mediaVariaveis ?? 0);
  const divisor = e.jornadaMensal > 0 ? e.jornadaMensal : 220;
  const percentual = e.percentualAdicional ?? 20;
  const noites = Math.max(0, Math.floor(e.noitesTrabalhadas || 0));

  const valorHoraExato = divisor > 0 ? remuneracao / divisor : 0;

  // ----- o turno na linha do tempo (minutos; cruza a meia-noite se preciso)
  const ini = paraMinutos(e.inicioTurno);
  let fim = paraMinutos(e.fimTurno);
  if (fim <= ini) fim += 1440; // turno que vira a noite termina no dia seguinte
  const duracao = fim - ini;

  // ----- trecho noturno: interseção do turno com a janela 22h–5h
  let minutosJanela = 0;
  for (const [jIni, jFim] of JANELAS) {
    minutosJanela += intersecao(ini, fim, jIni, jFim);
  }

  // ----- prorrogação após as 5h: AUTOMÁTICA CONDICIONADA (Súmula
  // 60, II, do TST — decisão da dupla de 13/12/2026): aplica quando
  // o turno começa dentro da janela, cobre a janela até as 5h sem
  // interrupção e continua depois das 5h; só não aplica se o
  // usuário desligar expressamente (prorrogacaoApos5h === false).
  let minutosProrrogados = 0;
  if (e.prorrogacaoApos5h !== false && minutosJanela > 0 && duracao > 0) {
    for (const [jIni, jFim] of JANELAS) {
      const comecaDentro = ini >= jIni && ini < jFim;
      // cobre a janela sem interrupção até o fim dela e termina depois:
      const cobreAteOFim = fim > jFim && ini < jFim;
      if (comecaDentro && cobreAteOFim) {
        minutosProrrogados = fim - jFim;
        break;
      }
    }
  }

  const minutosComAdicional = minutosJanela + minutosProrrogados;
  const horasRelogioNoiteExatas = minutosComAdicional / 60;
  // Horas pagas: TODAS as horas com adicional — as da janela e as
  // PRORROGADAS — são convertidas pela hora reduzida (8/7): às
  // prorrogações do trabalho noturno aplica-se todo o capítulo do
  // trabalho noturno (CLT, art. 73, § 5º), inclusive o § 1º.
  const horasReduzidasNoiteExatas = horasRelogioNoiteExatas * FATOR_HORA_REDUZIDA;
  const adicionalHoraExato = valorHoraExato * (percentual / 100);
  const adicionalNoiteExato = horasReduzidasNoiteExatas * adicionalHoraExato;

  const valorHoraNormal = arred(valorHoraExato);
  const adicionalPorHora = arred(adicionalHoraExato);
  const horasRelogioPorNoite = arred4(horasRelogioNoiteExatas);
  const horasReduzidasPorNoite = arred4(horasReduzidasNoiteExatas);
  const horasRelogioMes = arred4(horasRelogioNoiteExatas * noites);
  const horasReduzidasMes = arred4(horasReduzidasNoiteExatas * noites);
  const adicionalPorNoite = arred(adicionalNoiteExato);
  // Total do mês: adicional EXATO da noite × noites, com
  // arredondamento só no fim (sem arredondamento intermediário).
  const totalAdicionalMes = arred(adicionalNoiteExato * noites);

  // ----- demonstrativo itemizado (cada linha com a sua base legal)
  const linhas: LinhaAdicionalNoturno[] = [
    {
      nome: 'Remuneração-base do mês',
      valor: arred(remuneracao),
      unidade: 'reais',
      baseLegal: 'CLT, art. 73 (o adicional incide sobre a hora normal, apurada da remuneração)',
      detalhe:
        (e.mediaVariaveis ?? 0) > 0
          ? `Salário bruto de R$ ${fmtValor(e.salarioBruto)} + média de variáveis de R$ ${fmtValor(e.mediaVariaveis ?? 0)}`
          : 'Salário bruto informado',
    },
    {
      nome: 'Valor da hora normal',
      valor: valorHoraNormal,
      unidade: 'reais',
      baseLegal: 'CLT, art. 64 (salário mensal dividido pelo divisor da jornada)',
      detalhe: `R$ ${fmtValor(remuneracao)} ÷ ${divisor} horas`,
    },
    {
      nome: 'Horas noturnas de relógio por noite',
      valor: horasRelogioPorNoite,
      unidade: 'horas',
      baseLegal: 'CLT, art. 73, § 2º (trabalho noturno urbano: das 22h às 5h do dia seguinte)',
      detalhe:
        minutosProrrogados > 0
          ? `${fmtHoras(minutosJanela / 60)} h dentro da janela 22h–5h + ${fmtHoras(minutosProrrogados / 60)} h prorrogadas após as 5h (Súmula 60, II, do TST — aplicação automática)`
          : `Trecho do turno ${e.inicioTurno}–${e.fimTurno} que cai entre 22h e 5h`,
    },
  ];
  if (minutosProrrogados > 0) {
    linhas.push({
      nome: 'Horas prorrogadas após as 5h, por noite',
      valor: arred4(minutosProrrogados / 60),
      unidade: 'horas',
      baseLegal: 'Súmula 60, II, do TST (adicional mantido nas horas prorrogadas quando a jornada cobre integralmente o período noturno e continua) e CLT, art. 73, § 5º (às prorrogações do trabalho noturno aplica-se todo o capítulo do trabalho noturno) — aplicação automática',
      detalhe: 'Também são convertidas pela hora reduzida de 52min30s (CLT, art. 73, § 1º): o § 5º do art. 73 estende às prorrogações todas as regras do trabalho noturno, inclusive a hora reduzida',
    });
  }
  linhas.push(
    {
      nome: 'Horas noturnas pagas por noite (hora reduzida)',
      valor: horasReduzidasPorNoite,
      unidade: 'horas',
      baseLegal: 'CLT, art. 73, § 1º (a hora noturna é computada como de 52 minutos e 30 segundos)',
      detalhe:
        minutosProrrogados > 0
          ? `${fmtHoras(horasRelogioNoiteExatas)} h de relógio com adicional (${fmtHoras(minutosJanela / 60)} h da janela + ${fmtHoras(minutosProrrogados / 60)} h prorrogadas) × 8/7 (60 ÷ 52,5) = ${fmtHoras(horasReduzidasNoiteExatas)} h pagas`
          : `${fmtHoras(horasRelogioNoiteExatas)} h de relógio × 8/7 (60 ÷ 52,5) = ${fmtHoras(horasReduzidasNoiteExatas)} h pagas`,
    },
    {
      nome: 'Horas noturnas pagas no mês',
      valor: horasReduzidasMes,
      unidade: 'horas',
      baseLegal: 'CLT, art. 73, § 1º (hora noturna reduzida), aplicada às noites trabalhadas no mês',
      detalhe: `${fmtHoras(horasReduzidasNoiteExatas)} h por noite × ${noites} noite(s)`,
    },
    {
      nome: 'Adicional por hora noturna',
      valor: adicionalPorHora,
      unidade: 'reais',
      baseLegal: 'CLT, art. 73, caput (acréscimo de, no mínimo, 20% sobre a hora diurna)',
      detalhe: `${percentual}% de R$ ${fmtValor(valorHoraExato)} (valor da hora normal)`,
    },
    {
      nome: 'Adicional por noite',
      valor: adicionalPorNoite,
      unidade: 'reais',
      baseLegal: 'CLT, art. 73, caput e § 1º (percentual sobre a hora, com a hora noturna reduzida)',
      detalhe: `${fmtHoras(horasReduzidasNoiteExatas)} h pagas × R$ ${fmtValor(adicionalHoraExato)}`,
    },
    {
      nome: 'Adicional noturno total do mês',
      valor: totalAdicionalMes,
      unidade: 'reais',
      baseLegal: 'CLT, art. 73 (adicional noturno urbano)',
      detalhe: `${fmtHoras(horasReduzidasNoiteExatas * noites)} h pagas no mês × R$ ${fmtValor(adicionalHoraExato)} (adicional por hora) — apurado sem arredondamento intermediário, com arredondamento só no fim`,
    },
  );

  // ----- sinais (orientação, sem cálculo)
  const sinais: string[] = [];
  sinais.push(
    'Esta calculadora cobre somente o trabalho noturno URBANO (CLT, art. 73). O trabalho rural tem regras próprias — janelas, percentual e hora sem redução, pela Lei 5.889/1973 — e não é calculado aqui.',
  );
  if (minutosJanela === 0 && minutosProrrogados === 0) {
    sinais.push(
      'O turno informado não cai no período noturno urbano (22h às 5h): por isso o adicional é zero. Se o seu horário muda de um dia para outro, calcule noite a noite com o turno de cada dia.',
    );
  }
  if (e.prorrogacaoApos5h === false && minutosJanela > 0) {
    sinais.push(
      'A prorrogação após as 5h foi desligada por você: só a janela 22h–5h entrou na conta. Pela Súmula 60, II, do TST, quando a jornada cobre integralmente o período noturno e continua, as horas prorrogadas também recebem o adicional — a ferramenta aplica isso automaticamente quando a opção não é desligada.',
    );
  }
  if (minutosProrrogados > 0) {
    sinais.push(
      'As horas após as 5h entraram automaticamente como prorrogadas (Súmula 60, II, do TST): a jornada cobre integralmente o período noturno e continua. Elas também são convertidas pela hora reduzida de 52min30s, porque às prorrogações do trabalho noturno se aplicam todas as regras do capítulo (CLT, art. 73, § 5º).',
    );
  }
  if (e.jornada12x36) {
    sinais.push(
      'Jornada 12×36: o trabalho noturno nessa escala tem tratamento próprio (CLT, art. 59-A) e a remuneração mensal costuma já abranger o período de descanso; o adicional noturno das horas efetivamente trabalhadas entre 22h e 5h segue devido, mas confira a sua convenção coletiva e o holerite — esta conta usa a regra geral.',
    );
  }
  if (percentual > 20) {
    sinais.push(
      `Você usou ${percentual}% — acima do mínimo de 20% da CLT. Percentuais maiores costumam vir da convenção ou do acordo coletivo da categoria: confira o documento da sua categoria.`,
    );
  }
  sinais.push(
    'O reflexo do adicional noturno no descanso semanal remunerado (DSR) não está incluído nesta estimativa — ele depende dos dias úteis e dos repousos do mês. O turno é tratado como tempo trabalhado integral: se há intervalo de descanso dentro da noite, informe o turno já descontado do intervalo.',
  );
  sinais.push(
    'Isto é uma simulação informativa, feita no seu aparelho com os dados que você informou: confira sempre pelo holerite e pela convenção coletiva da sua categoria.',
  );

  return {
    remuneracaoBase: arred(remuneracao),
    valorHoraNormal,
    percentualAdicional: percentual,
    minutosJanelaPorNoite: minutosJanela,
    minutosProrrogadosPorNoite: minutosProrrogados,
    horasRelogioPorNoite,
    horasReduzidasPorNoite,
    horasRelogioMes,
    horasReduzidasMes,
    adicionalPorHora,
    adicionalPorNoite,
    totalAdicionalMes,
    linhas,
    sinais,
  };
}
