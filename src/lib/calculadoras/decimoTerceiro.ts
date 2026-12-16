// Motor da Calculadora de 13º Salário — Lote 2 do portal (serviços).
//
// FONTES DAS REGRAS: especificação em
// ~/workspace/portal/servicos/especificacao-calculadoras.md (seção 3,
// casos D1–D3); Lei 4.090/1962 (1/12 por mês, fração de 15 dias ou
// mais conta o mês inteiro); Lei 4.749/1965 (1ª parcela/adiantamento
// até 30/11, sem descontos; 2ª parcela até 20/12); tabelas de 2026 em
// tabelas2026.ts (INSS progressivo com truncamento eSocial e IRRF com
// tributação exclusiva do 13º — base própria, cálculo separado — e o
// redutor da Lei 15.270/2025 com o teto de R$ 312,89 fixado pela dupla
// jurídica em 13/12/2026).
//
// DECISÕES DA DUPLA APLICADAS EM 13/12/2026 (pacote único):
// - Desconto simplificado TAMBÉM no 13º: alternativa às deduções
//   legais, quando mais benéfico (P&R IRPF 2026 da RFB, pergunta 332,
//   "Atenção", item 2) — ver calcularIrrf em tabelas2026.ts.
// - Pensão alimentícia judicial/escritura deduz da base do IRRF do
//   13º (P&R IRPF 2026, pergunta 332, inciso I; Lei 9.250/1995,
//   art. 4º, II), compondo as deduções legais.
// - 1ª parcela: é metade da remuneração do MÊS ANTERIOR ao
//   adiantamento (Lei 4.749/1965, art. 2º); o valor efetivamente
//   recebido, quando informado, prevalece e não é recalculado.
// - Afastamentos: controle MANUAL mantido (meses declarados pelo
//   usuário, sem exclusão automática presumida), com a orientação por
//   tipo exibida na página e no resultado (doença com benefício do
//   INSS acima de 15 dias: meses em benefício não contam; acidente de
//   trabalho não reduz — Súmula 46 do TST; licença-maternidade não
//   reduz; faltas injustificadas: o mês com menos de 15 dias
//   computáveis não conta). Contagem: 1/12 por mês civil com pelo
//   menos 15 dias computáveis.
// - Média de variáveis do 13º: a dos meses do ANO DE REFERÊNCIA
//   (critério por verba do pacote da dupla).
//
// A contagem de avos reproduz a lógica mês a mês do motor da rescisão
// (rescisao.ts), ancorada no ANO CIVIL de referência: percorre os
// meses de janeiro a dezembro do ano, do mês da admissão em diante,
// somando 1 avo por mês com 15 dias ou mais trabalhados.

import { inssProgressivo, calcularIrrf, arred2 } from './tabelas2026';

export interface EntradaDecimoTerceiro {
  /** Data de admissão, AAAA-MM-DD. */
  admissao: string;
  /** Ano civil do 13º calculado (padrão: 2026). */
  anoReferencia?: number;
  /** Salário bruto mensal (R$). */
  salarioBruto: number;
  /** Média mensal de comissões/adicionais habituais (R$, se houver). */
  mediaVariaveis?: number;
  /** Dependentes para o IRRF (dedução de R$ 189,59 por dependente). */
  dependentes?: number;
  /** Pensão alimentícia por decisão judicial ou escritura pública
   * (R$): deduz da base do IRRF do 13º, compondo as deduções legais
   * (P&R IRPF 2026, pergunta 332, inciso I). Quem é alimentando não
   * deve ser contado também como dependente pelo mesmo título. */
  pensaoAlimenticia?: number;
  /** Valor da 1ª parcela (adiantamento) EFETIVAMENTE RECEBIDO (R$).
   * Quando informado, prevalece sobre qualquer cálculo e NÃO é
   * recalculado (decisão da dupla, 13/12/2026). */
  primeiraParcelaRecebida?: number;
  /** Remuneração (salário bruto) do mês ANTERIOR ao adiantamento da
   * 1ª parcela, quando diferente da atual: a 1ª parcela é metade do
   * 13º apurado com essa remuneração (Lei 4.749/1965, art. 2º). */
  salarioAnteriorAdiantamento?: number;
  /** Meses de afastamento SEM direito ao 13º no ano de referência,
   * declarados pelo próprio usuário (ex.: auxílio-doença
   * previdenciário). Controle manual decidido pela dupla: o motor não
   * presume afastamento algum; só exclui o que foi declarado. */
  mesesAfastamentoSemDireito?: number;
}

export interface LinhaDecimoTerceiro {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoDecimoTerceiro {
  linhasParcelas: LinhaDecimoTerceiro[]; // 13º total, 1ª e 2ª parcela (bruta)
  totalBruto: number; // 13º total devido (avos × remuneração ÷ 12)
  primeiraParcela: number; // metade do total, SEM descontos
  segundaParcelaBruta: number; // restante, antes dos descontos
  linhasDescontos: LinhaDecimoTerceiro[]; // INSS e IRRF da 2ª parcela
  inss: number;
  irrf: number;
  irrfBase: number;
  irrfReducao: number; // redução da Lei 15.270/2025 aplicada (0 se nenhuma)
  pensao: number; // pensão deduzida da base do IRRF (0 se nenhuma)
  /** Origem do valor da 1ª parcela: a recebida (informada), a do mês
   * anterior ao adiantamento ou a metade do total devido. */
  primeiraParcelaOrigem: 'recebida' | 'mes-anterior' | 'metade-do-total';
  totalDescontos: number;
  segundaParcelaLiquida: number;
  totalLiquido: number; // 1ª parcela + 2ª parcela líquida (resultado principal)
  avosContados: number; // avos apurados pela contagem mês a mês no ano
  avos: number; // avos efetivos (contados − afastamentos declarados)
  mesesAfastamentoSemDireito: number;
  prazoPrimeiraParcela: string; // dd/mm/aaaa (30/11 do ano)
  prazoSegundaParcelaLegal: string; // dd/mm/aaaa + dia da semana (20/12 do ano)
  prazoSegundaParcelaOperacional: string; // último dia útil até o prazo legal
  segundaParcelaAntecipada: boolean; // true quando 20/12 não é dia útil
  sinais: string[];
}

// ---------- utilidades de data ----------
function data(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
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
function formatarDataComSemana(dt: Date): string {
  return `${formatarData(dt)} (${DIAS_SEMANA[dt.getUTCDay()]})`;
}
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Contagem de avos do 13º no ano civil de referência — mesma lógica
 * mês a mês do motor da rescisão: para cada mês do ano, contam-se os
 * dias entre o início do período no mês (admissão ou dia 1º) e o fim
 * do período no mês (fim do mês ou 31/12); fração de 15 dias ou mais
 * gera o avo (Lei 4.090/1962, art. 1º, § 2º). */
function contarAvosNoAno(admissao: Date, ano: number): number {
  const inicioAno = new Date(Date.UTC(ano, 0, 1));
  const fimAno = new Date(Date.UTC(ano, 11, 31));
  if (admissao > fimAno) return 0;
  const inicio = admissao > inicioAno ? admissao : inicioAno;
  let avos = 0;
  let cursor = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1));
  while (cursor <= fimAno) {
    const primeiro = cursor < inicio ? inicio : cursor;
    const ultimoMes = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0));
    const ultimo = ultimoMes < fimAno ? ultimoMes : fimAno;
    const diasNoMes = Math.round((ultimo.getTime() - primeiro.getTime()) / 86400000) + 1;
    if (diasNoMes >= 15) avos += 1;
    cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
  }
  return Math.min(12, avos);
}

export function calcularDecimoTerceiro(e: EntradaDecimoTerceiro): ResultadoDecimoTerceiro {
  const ano = Math.floor(e.anoReferencia ?? 2026);
  const adm = data(e.admissao);
  const remuneracao = e.salarioBruto + (e.mediaVariaveis ?? 0);
  const dependentes = Math.max(0, Math.floor(e.dependentes ?? 0));
  const afastamento = Math.min(
    12,
    Math.max(0, Math.floor(e.mesesAfastamentoSemDireito ?? 0)),
  );

  const avosContados = contarAvosNoAno(adm, ano);
  const avos = Math.max(0, avosContados - afastamento);

  // ----- 13º total e parcelas (Lei 4.090/1962 e Lei 4.749/1965)
  // 1ª parcela (decisão da dupla, 13/12/2026): o valor EFETIVAMENTE
  // RECEBIDO, quando informado, prevalece e não é recalculado; sem
  // ele, a parcela é metade do 13º apurado com a remuneração do MÊS
  // ANTERIOR ao adiantamento (art. 2º da Lei 4.749/1965), quando essa
  // remuneração é informada; nos demais casos, metade do total.
  const totalBruto = arred2((remuneracao * avos) / 12);
  const recebida = Math.max(0, e.primeiraParcelaRecebida ?? 0);
  const salarioAnterior = Math.max(0, e.salarioAnteriorAdiantamento ?? 0);
  let primeiraParcela: number;
  let primeiraParcelaOrigem: ResultadoDecimoTerceiro['primeiraParcelaOrigem'];
  if (recebida > 0) {
    primeiraParcela = arred2(recebida);
    primeiraParcelaOrigem = 'recebida';
  } else if (salarioAnterior > 0) {
    primeiraParcela = arred2((salarioAnterior * avos) / 12 / 2);
    primeiraParcelaOrigem = 'mes-anterior';
  } else {
    primeiraParcela = arred2(totalBruto / 2);
    primeiraParcelaOrigem = 'metade-do-total';
  }
  if (primeiraParcela > totalBruto) primeiraParcela = totalBruto;
  const segundaParcelaBruta = arred2(totalBruto - primeiraParcela);

  const linhasParcelas: LinhaDecimoTerceiro[] = [
    {
      nome: `13º salário total (${avos}/12 avos)`,
      valor: totalBruto,
      baseLegal:
        'Lei 4.090/1962, art. 1º (gratificação de 1/12 da remuneração por mês de serviço; fração de 15 dias ou mais conta o mês inteiro)',
      detalhe:
        avosContados === avos
          ? `${avos} avo(s) apurado(s) na contagem mês a mês do ano de ${ano} sobre a remuneração de R$ ${fmtValor(remuneracao)}`
          : `${avosContados} avo(s) apurado(s) na contagem do ano de ${ano}, menos ${afastamento} mês(es) de afastamento sem direito declarado(s) por você = ${avos} avo(s)`,
    },
    {
      nome: '1ª parcela (adiantamento) — sem descontos',
      valor: primeiraParcela,
      baseLegal:
        'Lei 4.749/1965, art. 2º (adiantamento de metade da remuneração do mês anterior, pago entre fevereiro e 30 de novembro, sem descontos)',
      detalhe:
        primeiraParcelaOrigem === 'recebida'
          ? `Valor que você informou como já recebido de adiantamento — ele prevalece e não é recalculado; pagamento até 30/11/${ano}`
          : primeiraParcelaOrigem === 'mes-anterior'
            ? `Metade do 13º apurado com a remuneração do mês anterior ao adiantamento (R$ ${fmtValor(salarioAnterior)}), como manda o art. 2º da Lei 4.749/1965; pagamento até 30/11/${ano}`
            : `Metade do 13º total devido; pagamento até 30/11/${ano}`,
    },
    {
      nome: '2ª parcela (antes dos descontos)',
      valor: segundaParcelaBruta,
      baseLegal: 'Lei 4.749/1965, art. 1º (13º pago até 20 de dezembro, descontados o adiantamento, o INSS e o imposto de renda)',
      detalhe: 'É sobre o 13º total que o INSS e o IRRF são apurados; os descontos saem desta parcela',
    },
  ];

  // ----- descontos: só na 2ª parcela, sobre o 13º TOTAL, em base própria
  const pensao = Math.max(0, e.pensaoAlimenticia ?? 0);
  const inss = totalBruto > 0 ? inssProgressivo(totalBruto) : 0;
  const irrfCalc =
    totalBruto > 0
      ? calcularIrrf(totalBruto, inss, dependentes, true, pensao)
      : { valor: 0, base: 0, reducao: 0, deducaoUsada: 0, deducaoTipo: 'deducoes-legais' as const };
  const irrf = irrfCalc.valor;

  const linhasDescontos: LinhaDecimoTerceiro[] = [];
  if (totalBruto > 0) {
    linhasDescontos.push({
      nome: 'INSS sobre o 13º salário',
      valor: inss,
      baseLegal:
        'Lei 8.212/1991 e Portaria Interministerial MPS/MF nº 13/2026 (o 13º tem base própria, apurada em separado do salário do mês)',
      detalhe: `Base de R$ ${fmtValor(totalBruto)} (o 13º total) — alíquotas progressivas de 7,5% a 14% por faixa, com teto de R$ 988,07`,
    });
    linhasDescontos.push({
      nome: 'Imposto de renda sobre o 13º salário',
      valor: irrf,
      baseLegal:
        'Lei 9.250/1995 (tributação exclusiva do 13º: cálculo separado) e Lei 15.270/2025 (redução do imposto); deduções e desconto simplificado conforme as Perguntas e Respostas IRPF 2026 da Receita Federal, pergunta 332',
      detalhe:
        `Base de R$ ${fmtValor(irrfCalc.base)} — dedução usada: ${
          irrfCalc.deducaoTipo === 'deducoes-legais'
            ? `deduções legais de R$ ${fmtValor(irrfCalc.deducaoUsada)} (INSS${dependentes > 0 ? ' + dependentes' : ''}${pensao > 0 ? ' + pensão alimentícia' : ''}), maiores que o desconto simplificado de R$ 607,20`
            : 'desconto simplificado de R$ 607,20, maior que as deduções legais (INSS, dependentes e pensão) — no 13º ele também vale, como alternativa, quando é mais benéfico (P&R IRPF 2026, pergunta 332)'
        }` +
        (irrfCalc.reducao > 0
          ? `; a redução da Lei 15.270/2025 abateu R$ ${fmtValor(irrfCalc.reducao)} do imposto`
          : ''),
    });
  }
  const totalDescontos = arred2(inss + irrf);
  const segundaParcelaLiquida = arred2(segundaParcelaBruta - totalDescontos);
  const totalLiquido = arred2(primeiraParcela + segundaParcelaLiquida);

  // ----- prazos (Lei 4.749/1965): 1ª até 30/11; 2ª até 20/12 — se o
  // dia 20 cair em sábado/domingo, o pagamento é antecipado para o
  // último dia útil anterior (em 2026: 20/12 é domingo → 18/12, sexta).
  const prazo1 = new Date(Date.UTC(ano, 10, 30));
  const prazo2Legal = new Date(Date.UTC(ano, 11, 20));
  const prazo2Operacional = new Date(prazo2Legal);
  while (prazo2Operacional.getUTCDay() === 0 || prazo2Operacional.getUTCDay() === 6) {
    prazo2Operacional.setUTCDate(prazo2Operacional.getUTCDate() - 1);
  }
  const antecipada = prazo2Operacional.getTime() !== prazo2Legal.getTime();

  // ----- sinais
  const sinais: string[] = [];
  sinais.push(
    'A 1ª parcela (adiantamento) é paga sem nenhum desconto, até 30 de novembro. O INSS e o imposto de renda do 13º inteiro são apurados em base própria, separados do salário do mês, e descontados de uma só vez na 2ª parcela.',
  );
  if (antecipada) {
    sinais.push(
      `Em ${ano}, o dia 20 de dezembro cai em ${DIAS_SEMANA[prazo2Legal.getUTCDay()]}: o prazo legal da 2ª parcela é ${formatarDataComSemana(prazo2Legal)}, mas o pagamento deve ser antecipado para o último dia útil anterior, ${formatarDataComSemana(prazo2Operacional)}.`,
    );
  }
  if (avosContados < 12 && afastamento === 0) {
    sinais.push(
      `O 13º é proporcional: foram apurados ${avosContados}/12 avos no ano de ${ano}. Pela Lei 4.090/1962, a fração de mês com 15 dias ou mais trabalhados conta como mês inteiro; com menos de 15 dias, o mês não gera avo.`,
    );
  }
  sinais.push(
    'Como contar os meses de afastamento (declare no campo próprio só os meses SEM direito): doença com benefício do INSS por mais de 15 dias — os meses em benefício não contam; acidente de trabalho NÃO reduz o 13º (Súmula 46 do TST); licença-maternidade NÃO reduz; faltas injustificadas — o mês com menos de 15 dias trabalhados não conta. A regra é 1/12 por mês civil com pelo menos 15 dias computáveis.',
  );
  if (afastamento > 0) {
    sinais.push(
      `Você declarou ${afastamento} mês(es) de afastamento sem direito ao 13º no ano de ${ano}, e eles foram excluídos da contagem (${avosContados}/12 → ${avos}/12 avos). A calculadora não presume afastamento algum: só sai da conta o que você declara — confira o seu caso concreto com a empresa, o sindicato ou um advogado.`,
    );
  }
  if ((e.mediaVariaveis ?? 0) > 0) {
    sinais.push(
      `A média de comissões/adicionais habituais que você informou entrou na base do 13º, somada ao salário. Para o 13º, a média é a dos meses do próprio ano de referência (${ano}) — guarde os holerites do ano para conferir a média usada pela empresa.`,
    );
  }
  sinais.push(
    'Isto é uma simulação informativa, calculada com as tabelas de 2026 (INSS progressivo da Portaria Interministerial MPS/MF nº 13/2026 e imposto de renda com a redução da Lei 15.270/2025). Confira sempre pelo holerite de dezembro e pelo informe de rendimentos.',
  );

  return {
    linhasParcelas,
    totalBruto,
    primeiraParcela,
    segundaParcelaBruta,
    linhasDescontos,
    inss,
    irrf,
    irrfBase: irrfCalc.base,
    irrfReducao: irrfCalc.reducao,
    pensao,
    primeiraParcelaOrigem,
    totalDescontos,
    segundaParcelaLiquida,
    totalLiquido,
    avosContados,
    avos,
    mesesAfastamentoSemDireito: afastamento,
    prazoPrimeiraParcela: formatarData(prazo1),
    prazoSegundaParcelaLegal: formatarDataComSemana(prazo2Legal),
    prazoSegundaParcelaOperacional: formatarDataComSemana(prazo2Operacional),
    segundaParcelaAntecipada: antecipada,
    sinais,
  };
}
