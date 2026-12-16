// Motor da Calculadora de FGTS + Multa — Lote 2 do portal (serviços).
//
// FONTES DAS REGRAS: especificação em
// ~/workspace/portal/servicos/especificacao-calculadoras.md, seção 4
// (casos G1–G3); Lei 8.036/1990, arts. 13, 15 e 18; CLT, art. 484-A;
// Lei 12.506/2011 (aviso-prévio proporcional); Lei 4.090/1962 (13º).
//
// EXIBIÇÃO DUPLA DA MULTA (decisão da dupla jurídica já tomada para a
// Calculadora de Rescisão e REUTILIZADA aqui):
// - Valor PRINCIPAL: critério do TST — Tema 255, que reafirma a
//   OJ 42, II, da SDI-1: a multa NÃO incide sobre o FGTS do
//   aviso-prévio indenizado. Rótulo: "valor devido pela jurisprudência
//   do TST (Tema 255)".
// - Valor de REFERÊNCIA: critério do FGTS Digital, que inclui o FGTS
//   do aviso-prévio indenizado na base. Rótulo neutro: é o valor que
//   pode aparecer na guia do FGTS Digital — SEM sugerir direito à
//   diferença nem erro do empregador.
// - Nenhum dos dois entra em "líquido": o FGTS é bloco separado.
// - Sem saldo informado, ambos são "estimativa (sem juros e correção)".
//
// BASE DA MULTA (discriminada linha a linha):
// - depósitos do contrato (saldo informado do extrato OU estimativa de
//   8% × remuneração × meses de contrato, sem juros/atualização);
// - + FGTS sobre o saldo de salário do mês da rescisão;
// - + FGTS sobre o 13º salário proporcional;
// - + FGTS sobre o aviso-prévio TRABALHADO: quando o aviso é
//   trabalhado, ele termina antes do desligamento e os depósitos dele
//   já estão dentro dos depósitos mensais do contrato — por isso a
//   parcela separada é zero (sem dupla contagem);
// - + FGTS sobre o aviso-prévio INDENIZADO: entra SOMENTE na base de
//   referência do FGTS Digital, nunca na base principal (TST).
//
// ⚠️ PENDENTE DE VALIDAÇÃO (dupla Work × Claude, antes do lançamento):
// (1) os itens marcados [VALIDAR] na especificação (seção 4): alíquota
//     e percentuais foram adotados da lei, mas a especificação os
//     lista como [VALIDAR];
// (2) a inclusão do FGTS das verbas rescisórias (saldo de salário e
//     13º proporcional) na base da multa segue a metodologia pública
//     do mercado (Kitcred/Calcuboa) e a OJ 42, II — a dupla confirma;
// (3) a contagem de meses do contrato reusa a convenção da rescisão
//     (fração superior a 14 dias conta o mês) [VALIDAR];
// (4) aprendiz (2%) e empregado doméstico (8% + 3,2%) estão FORA do
//     escopo desta calculadora — ver sinais.

export type TipoDesligamentoFgts =
  | 'sem-justa-causa'
  | 'pedido-demissao'
  | 'acordo'
  | 'justa-causa'
  | 'fim-contrato-prazo'
  | 'rescisao-indireta';

export interface EntradaFgts {
  admissao: string; // AAAA-MM-DD
  desligamento: string; // AAAA-MM-DD (último dia do contrato, antes da projeção)
  salarioBruto: number;
  /** Média mensal de comissões/adicionais habituais. [VALIDAR período
   * e critério — a especificação sugere média dos últimos 12 meses.] */
  mediaVariaveis?: number;
  tipo: TipoDesligamentoFgts;
  /** Saldo do extrato do FGTS informado pelo leitor (opcional).
   * Ausente, zero ou negativo = não informado (usa-se a estimativa). */
  saldoFgtsInformado?: number;
  /** true quando o aviso-prévio foi INDENIZADO (pago sem trabalho).
   * Só tem efeito nos tipos sem justa causa, rescisão indireta e
   * acordo; nos demais, é ignorado. */
  avisoIndenizado?: boolean;
}

export interface LinhaFgts {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoFgts {
  linhas: LinhaFgts[];
  depositoMensal: number;
  mesesContrato: number;
  totalDepositosEstimados: number;
  saldoInformado: number | null;
  saldoUsado: number;
  /** totalDepositosEstimados − saldoInformado (só quando há os dois). */
  diferencaEstimadoInformado: number | null;
  valorSaldoSalario: number;
  fgtsSaldoSalario: number;
  avosDecimoTerceiro: number;
  valorDecimoTerceiro: number;
  fgtsDecimoTerceiro: number;
  fgtsAvisoTrabalhado: number; // sempre 0 separado — ver cabeçalho
  diasAvisoDevidos: number;
  avisoIndenizadoAplicado: boolean;
  valorAvisoIndenizado: number;
  fgtsAvisoIndenizado: number;
  dataProjetadaFim: string;
  baseTst: number;
  baseDigital: number;
  percentualMulta: number; // 0.4 | 0.2 | 0
  /** Valor principal — critério do TST (Tema 255). */
  multaTst: number;
  /** Valor de referência — critério do FGTS Digital. */
  multaDigital: number;
  diferencaMulta: number;
  /** saldoUsado + multaTst — bloco do FGTS, fora de qualquer líquido. */
  totalPrincipal: number;
  /** saldoUsado + multaDigital — apenas referência. */
  totalReferenciaDigital: number;
  sinais: string[];
}

// ---------- utilidades de data (mesmas convenções de rescisao.ts) ----------
function data(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}
function somarDias(dt: Date, dias: number): Date {
  const r = new Date(dt);
  r.setUTCDate(r.getUTCDate() + dias);
  return r;
}
function ultimoDiaDoMes(dt: Date): boolean {
  return somarDias(dt, 1).getUTCMonth() !== dt.getUTCMonth();
}
function formatarData(dt: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(dt.getUTCDate())}/${p(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
}
function anosCompletos(inicio: Date, fim: Date): number {
  let anos = fim.getUTCFullYear() - inicio.getUTCFullYear();
  const aniversario = new Date(
    Date.UTC(inicio.getUTCFullYear() + anos, inicio.getUTCMonth(), inicio.getUTCDate()),
  );
  if (aniversario > fim) anos -= 1;
  return Math.max(0, anos);
}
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

export function calcularFgts(e: EntradaFgts): ResultadoFgts {
  const adm = data(e.admissao);
  const desl = data(e.desligamento);
  const remuneracao = e.salarioBruto + (e.mediaVariaveis ?? 0);
  const diaria = remuneracao / 30; // convenção do mensalista [VALIDAR]

  // ----- depósitos do contrato (Lei 8.036/1990, art. 15: 8%)
  const depositoMensal = arred(remuneracao * 0.08);
  const mesesContrato = (() => {
    const { meses, dias } = mesesEDias(adm, desl);
    return meses + (dias > 14 ? 1 : 0);
  })();
  const totalDepositosEstimados = arred(depositoMensal * mesesContrato);

  const saldoInformado =
    e.saldoFgtsInformado && e.saldoFgtsInformado > 0 ? arred(e.saldoFgtsInformado) : null;
  const saldoUsado = saldoInformado ?? totalDepositosEstimados;
  const diferencaEstimadoInformado =
    saldoInformado !== null ? arred(totalDepositosEstimados - saldoInformado) : null;

  // ----- aviso-prévio (Lei 12.506/2011: 30 + 3 por ano completo, teto 90)
  const anos = anosCompletos(adm, desl);
  const diasAviso = Math.min(90, 30 + 3 * anos);
  const avisoIndenizadoAplicado =
    !!e.avisoIndenizado &&
    (e.tipo === 'sem-justa-causa' || e.tipo === 'rescisao-indireta' || e.tipo === 'acordo');
  const valorAvisoIndenizado = avisoIndenizadoAplicado
    ? arred(e.tipo === 'acordo' ? (diaria * diasAviso) / 2 : diaria * diasAviso)
    : 0;
  const diasProjecao = avisoIndenizadoAplicado
    ? e.tipo === 'acordo'
      ? Math.floor(diasAviso / 2)
      : diasAviso
    : 0;
  const fimEfetivo = somarDias(desl, diasProjecao); // CLT, art. 487, § 1º
  const fgtsAvisoIndenizado = arred(valorAvisoIndenizado * 0.08);

  // ----- saldo de salário do mês da rescisão (mesma regra da rescisão)
  const mesmoMes =
    adm.getUTCFullYear() === desl.getUTCFullYear() && adm.getUTCMonth() === desl.getUTCMonth();
  let diasSaldo: number;
  if (ultimoDiaDoMes(desl) && (!mesmoMes || adm.getUTCDate() === 1)) {
    diasSaldo = 30;
  } else if (mesmoMes) {
    diasSaldo = desl.getUTCDate() - adm.getUTCDate() + 1;
  } else {
    diasSaldo = desl.getUTCDate();
  }
  const valorSaldoSalario = arred(diaria * diasSaldo);
  const fgtsSaldoSalario = arred(valorSaldoSalario * 0.08);

  // ----- 13º proporcional (Lei 4.090/1962; fração de 15+ dias = mês;
  // conta a projeção do aviso indenizado; justa causa zera — mesma
  // regra do motor da rescisão)
  let avos13 = 0;
  if (e.tipo !== 'justa-causa') {
    const inicioAno = new Date(Date.UTC(desl.getUTCFullYear(), 0, 1));
    const inicio = adm > inicioAno ? adm : inicioAno;
    let cursor = new Date(Date.UTC(inicio.getUTCFullYear(), inicio.getUTCMonth(), 1));
    while (cursor <= fimEfetivo) {
      const primeiro = cursor < inicio ? inicio : cursor;
      const ultimoMes = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 0));
      const ultimo = ultimoMes < fimEfetivo ? ultimoMes : fimEfetivo;
      const diasNoMes = Math.round((ultimo.getTime() - primeiro.getTime()) / 86400000) + 1;
      if (diasNoMes >= 15) avos13 += 1;
      cursor = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, 1));
    }
  }
  const valorDecimoTerceiro = arred((remuneracao * avos13) / 12);
  const fgtsDecimoTerceiro = arred(valorDecimoTerceiro * 0.08);

  // ----- bases e multas (exibição dupla)
  const fgtsAvisoTrabalhado = 0; // já dentro dos depósitos mensais — sem dupla contagem
  const baseTst = arred(saldoUsado + fgtsSaldoSalario + fgtsDecimoTerceiro + fgtsAvisoTrabalhado);
  const baseDigital = arred(baseTst + fgtsAvisoIndenizado);
  const percentualMulta =
    e.tipo === 'sem-justa-causa' || e.tipo === 'rescisao-indireta'
      ? 0.4
      : e.tipo === 'acordo'
        ? 0.2
        : 0;
  const multaTst = arred(baseTst * percentualMulta);
  const multaDigital = arred(baseDigital * percentualMulta);
  const diferencaMulta = arred(multaDigital - multaTst);
  const totalPrincipal = arred(saldoUsado + multaTst);
  const totalReferenciaDigital = arred(saldoUsado + multaDigital);

  const baseLegalMulta =
    percentualMulta === 0.4
      ? 'Lei 8.036/1990, art. 18, § 1º (multa de 40%); base formada pelos depósitos devidos no contrato, conforme a OJ 42, II, da SDI-1 do TST, reafirmada no Tema 255'
      : percentualMulta === 0.2
        ? 'CLT, art. 484-A, II (no acordo, a multa é de 20%); base formada pelos depósitos devidos no contrato, conforme a OJ 42, II, da SDI-1 do TST, reafirmada no Tema 255'
        : 'Neste tipo de desligamento não há multa do FGTS (Lei 8.036/1990, art. 18)';

  const linhas: LinhaFgts[] = [
    {
      nome: 'Depósito mensal estimado do FGTS',
      valor: depositoMensal,
      baseLegal: 'Lei 8.036/1990, art. 15 (depósito mensal de 8% da remuneração, pago pelo empregador)',
      detalhe: `8% × remuneração de R$ ${fmtValor(remuneracao)}`,
    },
    {
      nome: 'Total de depósitos estimados no contrato',
      valor: totalDepositosEstimados,
      baseLegal: 'Lei 8.036/1990, art. 15 (depósito mensal de 8% da remuneração)',
      detalhe: `${mesesContrato} mese(s) de contrato × R$ ${fmtValor(depositoMensal)} — estimativa sem juros nem atualização: o extrato da Caixa inclui a atualização (TR e juros, art. 13), por isso o saldo real costuma ser maior`,
    },
  ];
  if (saldoInformado !== null) {
    linhas.push({
      nome: 'Saldo do FGTS informado por você (extrato)',
      valor: saldoInformado,
      baseLegal: 'Extrato da conta vinculada na Caixa (Lei 8.036/1990)',
      detalhe: 'É este saldo que entra na base da multa',
    });
    linhas.push({
      nome: 'Diferença entre a estimativa e o saldo informado',
      valor: diferencaEstimadoInformado ?? 0,
      baseLegal: 'Comparação entre a estimativa desta calculadora e o extrato informado',
      detalhe:
        (diferencaEstimadoInformado ?? 0) > 0
          ? 'A estimativa ficou ACIMA do saldo informado — diferença pode indicar depósitos em falta, saques anteriores ou salários menores em parte do contrato: confira o extrato mês a mês'
          : (diferencaEstimadoInformado ?? 0) < 0
            ? 'O saldo informado ficou ACIMA da estimativa — esperado: o extrato inclui a atualização da Caixa (TR e juros) e o FGTS sobre 13º e férias de todo o contrato, que esta estimativa não soma'
            : 'Estimativa e saldo informado coincidem',
    });
  }
  linhas.push(
    {
      nome: 'FGTS sobre o saldo de salário',
      valor: fgtsSaldoSalario,
      baseLegal: 'Lei 8.036/1990, art. 15 (o depósito incide sobre a remuneração do mês da rescisão)',
      detalhe: `8% × saldo de salário de R$ ${fmtValor(valorSaldoSalario)} (${diasSaldo} dia(s) no mês do desligamento) — entra na base da multa`,
    },
    {
      nome: 'FGTS sobre o 13º salário proporcional',
      valor: fgtsDecimoTerceiro,
      baseLegal: 'Lei 8.036/1990, art. 15 (a gratificação de Natal integra a base do FGTS) e Lei 4.090/1962',
      detalhe:
        e.tipo === 'justa-causa'
          ? 'Na dispensa por justa causa não há 13º proporcional na rescisão'
          : `8% × 13º proporcional de R$ ${fmtValor(valorDecimoTerceiro)} (${avos13}/12 avos, contada a projeção do aviso indenizado, quando houver) — entra na base da multa`,
    },
    {
      nome: 'FGTS sobre o aviso-prévio trabalhado',
      valor: fgtsAvisoTrabalhado,
      baseLegal: 'Lei 8.036/1990, art. 15',
      detalhe:
        'Quando o aviso é trabalhado, ele termina antes do desligamento e os depósitos dele já estão dentro dos depósitos mensais do contrato — nada é somado de novo aqui',
    },
  );
  if (avisoIndenizadoAplicado) {
    linhas.push({
      nome: 'FGTS sobre o aviso-prévio indenizado',
      valor: fgtsAvisoIndenizado,
      baseLegal: 'Súmula 305 do TST (o FGTS incide sobre o aviso-prévio indenizado)',
      detalhe: `8% × aviso indenizado de R$ ${fmtValor(valorAvisoIndenizado)} (${diasAviso} dias${e.tipo === 'acordo' ? ', pago pela metade no acordo' : ''}) — entra SOMENTE na base de referência do FGTS Digital, nunca na base principal (TST, Tema 255)`,
    });
  }
  linhas.push(
    {
      nome: 'Base da multa — critério do TST (principal)',
      valor: baseTst,
      baseLegal: 'OJ 42, II, da SDI-1 do TST, reafirmada no Tema 255 (a multa não incide sobre o FGTS do aviso-prévio indenizado)',
      detalhe: `Saldo usado (R$ ${fmtValor(saldoUsado)}) + FGTS do saldo de salário + FGTS do 13º proporcional`,
    },
    {
      nome: `Multa do FGTS (${percentualMulta * 100}%) — valor devido pela jurisprudência do TST (Tema 255)`,
      valor: multaTst,
      baseLegal: baseLegalMulta,
      detalhe:
        percentualMulta > 0
          ? `${percentualMulta * 100}% × base de R$ ${fmtValor(baseTst)}${saldoInformado === null ? ' — estimativa (sem juros e correção)' : ''}`
          : 'Sem multa neste tipo de desligamento',
    },
  );
  if (avisoIndenizadoAplicado && percentualMulta > 0) {
    linhas.push(
      {
        nome: 'Base da multa — critério do FGTS Digital (referência)',
        valor: baseDigital,
        baseLegal: 'FGTS Digital (a guia da multa pode incluir o FGTS do aviso-prévio indenizado na base)',
        detalhe: `Base do TST (R$ ${fmtValor(baseTst)}) + FGTS do aviso indenizado (R$ ${fmtValor(fgtsAvisoIndenizado)})`,
      },
      {
        nome: `Multa do FGTS (${percentualMulta * 100}%) — referência pelo critério do FGTS Digital`,
        valor: multaDigital,
        baseLegal: baseLegalMulta,
        detalhe: `É o valor que pode aparecer na guia do FGTS Digital${saldoInformado === null ? ' — estimativa (sem juros e correção)' : ''}. Diferença para o valor principal: R$ ${fmtValor(diferencaMulta)}`,
      },
    );
  }

  // ----- sinais
  const sinais: string[] = [];
  if (e.tipo === 'sem-justa-causa' || e.tipo === 'rescisao-indireta' || e.tipo === 'fim-contrato-prazo') {
    sinais.push('Neste tipo de saída, em regra há direito ao saque do FGTS (e, na dispensa sem justa causa e na rescisão indireta, também ao seguro-desemprego — confira os requisitos na calculadora de seguro-desemprego do portal).');
  }
  if (e.tipo === 'acordo') {
    sinais.push(
      `No acordo (art. 484-A da CLT), o saque do FGTS é de até 80% do saldo — no saldo usado aqui, até R$ ${fmtValor(arred(saldoUsado * 0.8))} — e não há seguro-desemprego.`,
    );
  }
  if (e.tipo === 'pedido-demissao') {
    sinais.push('No pedido de demissão, não há multa do FGTS, o saldo não é liberado para saque nesta saída e não há seguro-desemprego.');
  }
  if (e.tipo === 'justa-causa') {
    sinais.push('Na dispensa por justa causa, não há multa do FGTS e o saldo não é liberado para saque nesta saída; também não há seguro-desemprego.');
  }
  if (avisoIndenizadoAplicado && percentualMulta > 0) {
    sinais.push(
      `Exibição dupla da multa: o valor principal é o devido pela jurisprudência do TST (Tema 255), sem o FGTS do aviso-prévio indenizado na base. Como referência, mostramos também o valor pelo critério do FGTS Digital (R$ ${fmtValor(multaDigital)}), que é o que pode aparecer na guia — a diferença de R$ ${fmtValor(diferencaMulta)} decorre apenas desse critério de base.`,
    );
  }
  sinais.push(
    'Esta calculadora cobre o empregado comum (depósito de 8%). Contrato de aprendiz (2%) e emprego doméstico (8% + 3,2% de reserva da multa) têm regras próprias e estão fora do escopo. A estimativa de depósitos não inclui juros nem atualização da Caixa; o saldo do extrato oficial prevalece. Isto é uma simulação informativa: confira sempre pelo extrato do FGTS e pela guia do FGTS Digital.',
  );

  return {
    linhas,
    depositoMensal,
    mesesContrato,
    totalDepositosEstimados,
    saldoInformado,
    saldoUsado,
    diferencaEstimadoInformado,
    valorSaldoSalario,
    fgtsSaldoSalario,
    avosDecimoTerceiro: avos13,
    valorDecimoTerceiro,
    fgtsDecimoTerceiro,
    fgtsAvisoTrabalhado,
    diasAvisoDevidos: diasAviso,
    avisoIndenizadoAplicado,
    valorAvisoIndenizado,
    fgtsAvisoIndenizado,
    dataProjetadaFim: formatarData(fimEfetivo),
    baseTst,
    baseDigital,
    percentualMulta,
    multaTst,
    multaDigital,
    diferencaMulta,
    totalPrincipal,
    totalReferenciaDigital,
    sinais,
  };
}
