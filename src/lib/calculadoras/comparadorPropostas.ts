// Motor do Comparador de Propostas de Emprego — Lote 3 do portal.
//
// Compara duas propostas lado a lado (CLT × CLT, CLT × PJ/associado)
// pelo VALOR LÍQUIDO ANUAL ESTIMADO, com o quadro item a item.
//
// FONTES E REUSO (nenhuma tabela é duplicada aqui):
// - CLT: o líquido mensal sai do motor de salário líquido
//   (./salarioLiquido), o 13º do motor de 13º (./decimoTerceiro) e as
//   férias + 1/3 do motor de férias (./ferias) — os três sobre as
//   tabelas de 2026 de ./tabelas2026 (INSS progressivo com
//   truncamento eSocial, IRRF com a maior dedução e a redução da
//   Lei 15.270/2025).
// - O ano CLT é montado sem contar duas vezes o mês de férias:
//   11 meses de salário líquido + o líquido das férias (que substitui
//   o salário daquele mês) + o 13º líquido do ano completo.
// - FGTS: 8% sobre a remuneração anual (12 salários + 13º + férias
//   com 1/3), mostrado em bloco SEPARADO, fora do líquido — é
//   depósito do empregador em conta vinculada, não é salário
//   (mesma separação da Calculadora de Rescisão).
// - PLR/bônus anual: entra pelo valor LÍQUIDO ANUAL INFORMADO pelo
//   usuário — a ferramenta NÃO calcula imposto sobre ele. PLR e
//   bônus salarial têm regimes de tributação DISTINTOS (a PLR tem
//   regime próprio, Lei 10.101/2000; o bônus tributa como salário
//   no mês), e calcular o líquido de um pelo regime do outro erra
//   o número (veto da reauditoria da dupla, 13/12/2026).
// - PJ/associado: NENHUMA alíquota é inventada. Receita, "13º"/
//   férias contratuais e custos (impostos, contador, taxas) são os
//   valores que o próprio usuário informa — a ferramenta só organiza
//   a conta anual.
// - Benefícios mensais informados (VR/VA, auxílios, plano pago pela
//   empresa) entram no líquido anual pelo valor de face × 12, como
//   valor econômico recebido — itemizados no quadro. Parcela da
//   empresa no plano de saúde NÃO informada: a linha aparece
//   rotulada "valor não informado" e NÃO entra na conta — não se
//   presume zero como fato (correção da dupla, 13/12/2026).
// - Vale-transporte SEM dupla contagem (correção da reauditoria,
//   13/12/2026): o desconto (até 6% do salário — Lei 7.418/1985)
//   aparece UMA única vez, dentro do líquido da folha apurado pelo
//   motor de salário líquido; o benefício entra pelo CUSTO do
//   transporte × 11 meses de uso efetivo (no mês de férias não há
//   deslocamento, benefício nem desconto).

import { calcularSalarioLiquido } from './salarioLiquido';
import { calcularDecimoTerceiro } from './decimoTerceiro';
import { calcularFerias } from './ferias';
import { arred2 } from './tabelas2026';

export interface PropostaEmprego {
  /** Rótulo livre ("Proposta A", nome da empresa...). */
  rotulo: string;
  tipo: 'clt' | 'pj';
  // ----- CLT -----
  /** Salário bruto mensal (CLT). */
  salarioBruto?: number;
  /** Média mensal de comissões/adicionais habituais (CLT). */
  mediaVariaveis?: number;
  dependentes?: number;
  /** Custo mensal total do vale-transporte (CLT). */
  valeTransporteCusto?: number;
  /** Desconto em folha do plano de saúde/odonto (CLT), R$/mês. */
  descontoPlanoSaude?: number;
  // ----- PJ / associado -----
  /** Valor mensal do contrato PJ/associado. */
  valorMensal?: number;
  /** Custos mensais estimados do PJ (impostos + contador + taxas),
   * no valor informado pelo usuário, R$/mês. */
  custosMensais?: number;
  /** Valor ANUAL de 13º/férias remuneradas previstos no contrato PJ,
   * quando houver (informado pelo usuário). */
  decimoTerceiroAnual?: number;
  // ----- comum -----
  /** Benefícios mensais pelo valor de face (VR/VA, auxílio-creche,
   * auxílio home office etc.), itemizados. */
  beneficiosMensais?: { nome: string; valor: number }[];
  /** Valor mensal do plano de saúde pago pela EMPRESA (benefício,
   * não o desconto em folha). `undefined` = NÃO informado (a linha
   * sai rotulada "valor não informado" e fora da conta). */
  planoSaudeEmpresa?: number;
  /** PLR/bônus: valor LÍQUIDO anual que o usuário recebe — a
   * ferramenta não calcula imposto sobre ele (regimes distintos:
   * PLR, Lei 10.101/2000; bônus, tributação salarial no mês). */
  bonusAnualLiquido?: number;
}

export interface LinhaProposta {
  nome: string;
  valor: number; // valor ANUAL
  baseLegal: string;
  detalhe?: string;
  /** true quando o valor NÃO foi informado pelo usuário: a linha é
   * exibida rotulada "valor não informado" e não entra na conta. */
  naoInformado?: boolean;
}

export interface ResultadoProposta {
  rotulo: string;
  tipo: 'clt' | 'pj';
  linhas: LinhaProposta[];
  /** LÍQUIDO ANUAL ESTIMADO — resultado principal da proposta. */
  liquidoAnual: number;
  /** Equivalente mensal do líquido anual (÷ 12), para leitura rápida. */
  equivalenteMensal: number;
  /** FGTS do ano (só CLT): bloco separado, FORA do líquido. */
  fgtsAnual: number;
  /** Pacote anual = líquido + FGTS (só CLT tem FGTS). */
  pacoteAnual: number;
  liquidoMensalFolha: number; // CLT: líquido do holerite; PJ: mensal − custos
  sinais: string[];
}

export interface ResultadoComparador {
  propostas: [ResultadoProposta, ResultadoProposta];
  /** Índice (0 ou 1) da proposta de maior líquido anual; -1 = empate. */
  melhorIndice: number;
  diferencaAbs: number;
  /** Diferença % sobre a proposta de menor líquido anual. */
  diferencaPct: number;
  /** true quando NÃO se pode declarar vencedor: há proposta PJ
   * sem os custos informados, e sem eles o líquido do PJ está
   * superestimado (correção da dupla, 13/12/2026). Os valores são
   * mostrados, mas sem o veredito de "rende mais". */
  vereditoBloqueado: boolean;
  /** Motivo do bloqueio do veredito, quando vereditoBloqueado. */
  motivoVereditoBloqueado?: string;
  sinais: string[];
}

const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const naoNeg = (v: number | undefined) => (Number.isFinite(v) && (v as number) > 0 ? (v as number) : 0);

function beneficiosComuns(p: PropostaEmprego, linhas: LinhaProposta[]): number {
  let total = 0;
  for (const b of p.beneficiosMensais ?? []) {
    const v = naoNeg(b.valor);
    if (v <= 0) continue;
    const anual = arred2(v * 12);
    total = arred2(total + anual);
    linhas.push({
      nome: `${b.nome?.trim() ? b.nome.trim() : 'Benefício'} (× 12 meses)`,
      valor: anual,
      baseLegal: 'Benefício informado por você, pelo valor de face mensal × 12',
      detalhe: `R$ ${fmtValor(v)} por mês`,
    });
  }
  if (p.planoSaudeEmpresa === undefined) {
    // Não informado NÃO é zero: a linha aparece rotulada e fora da
    // conta (correção da dupla, 13/12/2026).
    linhas.push({
      nome: 'Plano de saúde pago pela empresa',
      valor: 0,
      naoInformado: true,
      baseLegal:
        'Valor NÃO informado por você: não entrou na conta. Não presumimos zero — se a empresa paga parte do plano, informe o valor para ele contar como benefício',
      detalhe: 'valor não informado',
    });
    return total;
  }
  const planoEmpresa = naoNeg(p.planoSaudeEmpresa);
  if (planoEmpresa > 0) {
    const anual = arred2(planoEmpresa * 12);
    total = arred2(total + anual);
    linhas.push({
      nome: 'Plano de saúde pago pela empresa (× 12 meses)',
      valor: anual,
      baseLegal: 'Valor mensal pago pela empresa, informado por você — é custo que você não tem do próprio bolso',
      detalhe: `R$ ${fmtValor(planoEmpresa)} por mês`,
    });
  }
  return total;
}

function calcularPropostaClt(p: PropostaEmprego, ano: number): ResultadoProposta {
  const salario = naoNeg(p.salarioBruto);
  const media = naoNeg(p.mediaVariaveis);
  const dependentes = Math.max(0, Math.floor(p.dependentes ?? 0));
  const custoVt = naoNeg(p.valeTransporteCusto);
  const linhas: LinhaProposta[] = [];
  const sinais: string[] = [];

  // A remuneração de referência dos três motores é salário + média
  // de variáveis, como nas calculadoras de 13º e férias; no líquido
  // mensal, a média é somada ao bruto ANTES do motor de salário
  // líquido (que não tem campo próprio de médias).
  const folha = calcularSalarioLiquido({
    salarioBruto: arred2(salario + media),
    dependentes,
    valeTransporte: custoVt > 0 ? { usa: true, custoMensal: custoVt } : undefined,
    planoSaude: naoNeg(p.descontoPlanoSaude),
  });

  const onzeMeses = arred2(folha.liquido * 11);
  linhas.push({
    nome: 'Salário líquido de 11 meses (holerite)',
    valor: onzeMeses,
    baseLegal:
      'Líquido mensal da Calculadora de Salário Líquido do portal (INSS progressivo de 2026 e IRRF com a maior dedução e a redução da Lei 15.270/2025), já com os descontos informados',
    detalhe: `Líquido mensal de R$ ${fmtValor(folha.liquido)} (bruto de R$ ${fmtValor(folha.salarioBruto)} − INSS de R$ ${fmtValor(folha.inss)} − IRRF de R$ ${fmtValor(folha.irrf)}${folha.valeTransporte > 0 ? ` − vale-transporte de R$ ${fmtValor(folha.valeTransporte)}` : ''}${folha.planoSaudeOdonto > 0 ? ` − plano de R$ ${fmtValor(folha.planoSaudeOdonto)}` : ''}) × 11 meses — o 12º mês é o das férias, contado na linha própria`,
  });

  const ferias = calcularFerias({
    salarioBruto: salario,
    mediaVariaveis: media,
    diasGozo: 30,
    diasVendidos: 0,
    dependentes,
  });
  linhas.push({
    nome: 'Férias + 1/3 (líquido do mês de férias)',
    valor: ferias.totalLiquido,
    baseLegal: 'CLT, arts. 129–145, e CF, art. 7º, XVII (férias anuais com o terço constitucional), pelo motor de férias do portal',
    detalhe: `Bruto de R$ ${fmtValor(ferias.totalBruto)} (remuneração + 1/3) − INSS de R$ ${fmtValor(ferias.inss)} − IRRF de R$ ${fmtValor(ferias.irrf)}; substitui o salário do mês de gozo`,
  });

  const decimo = calcularDecimoTerceiro({
    admissao: `${ano - 1}-01-01`,
    anoReferencia: ano,
    salarioBruto: salario,
    mediaVariaveis: media,
    dependentes,
  });
  linhas.push({
    nome: '13º salário líquido (ano completo)',
    valor: decimo.totalLiquido,
    baseLegal: 'Lei 4.090/1962 e Lei 4.749/1965, pelo motor de 13º do portal (INSS e IRRF em base própria, com a redução da Lei 15.270/2025)',
    detalhe: `13º bruto de R$ ${fmtValor(decimo.totalBruto)} (12/12 avos) − descontos de R$ ${fmtValor(decimo.totalDescontos)} na 2ª parcela`,
  });

  // Vale-transporte SEM dupla contagem: o desconto (até 6%) já
  // saiu uma única vez, dentro do líquido da folha acima; aqui
  // entra o CUSTO do transporte nos 11 meses de uso efetivo — o
  // 12º mês é o das férias, sem deslocamento, benefício ou desconto
  // (correção da reauditoria da dupla, 13/12/2026).
  let vtBeneficioAnual = 0;
  if (custoVt > 0) {
    vtBeneficioAnual = arred2(custoVt * 11);
    linhas.push({
      nome: 'Vale-transporte — custo do transporte nos meses de uso (× 11 meses)',
      valor: vtBeneficioAnual,
      baseLegal:
        'Lei 7.418/1985: a empresa custeia o transporte e pode descontar até 6% do salário. O desconto é contado UMA única vez — dentro do salário líquido da folha, acima; aqui entra só o custo do transporte nos meses de uso efetivo',
      detalhe: `Custo de R$ ${fmtValor(custoVt)}/mês × 11 meses de uso = R$ ${fmtValor(vtBeneficioAnual)}. O desconto de R$ ${fmtValor(folha.valeTransporte)}/mês já está abatido no holerite (linhas do salário líquido) — não é descontado de novo. No mês de férias não há deslocamento nem benefício`,
    });
  }

  const bonusLiquidoInformado = naoNeg(p.bonusAnualLiquido);
  if (bonusLiquidoInformado > 0) {
    linhas.push({
      nome: 'PLR/bônus anual líquido (informado por você)',
      valor: bonusLiquidoInformado,
      baseLegal:
        'Valor líquido anual informado por você — a ferramenta NÃO calcula imposto sobre PLR/bônus: a PLR tem regime próprio de tributação (Lei 10.101/2000) e o bônus salarial tributa como salário no mês do pagamento; regimes diferentes não se calculam um pelo outro',
      detalhe: 'É o valor que você recebe no ano, já líquido, como você informou',
    });
  }

  const beneficios = beneficiosComuns(p, linhas);

  const liquidoAnual = arred2(
    onzeMeses + ferias.totalLiquido + decimo.totalLiquido + vtBeneficioAnual + bonusLiquidoInformado + beneficios,
  );

  // FGTS do ano: 8% sobre a remuneração anual — 11 meses + o mês de
  // férias (bruto das férias, já com o 1/3) + o 13º bruto, sem
  // duplicar o mês de férias.
  const baseFgts = arred2(arred2(salario + media) * 11 + ferias.totalBruto + decimo.totalBruto);
  const fgtsAnual = arred2(baseFgts * 0.08);

  if (media > 0) {
    sinais.push('A média de variáveis foi somada à remuneração nos três motores (salário, 13º e férias), como nas calculadoras do portal.');
  }
  sinais.push(
    'O FGTS aparece separado porque não é salário: é depósito do empregador numa conta sua, com saque nas hipóteses da lei (demissão sem justa causa, aposentadoria, casa própria etc.).',
  );

  return {
    rotulo: p.rotulo,
    tipo: 'clt',
    linhas,
    liquidoAnual,
    equivalenteMensal: arred2(liquidoAnual / 12),
    fgtsAnual,
    pacoteAnual: arred2(liquidoAnual + fgtsAnual),
    liquidoMensalFolha: folha.liquido,
    sinais,
  };
}

function calcularPropostaPj(p: PropostaEmprego): ResultadoProposta {
  const mensal = naoNeg(p.valorMensal);
  const custos = naoNeg(p.custosMensais);
  const linhas: LinhaProposta[] = [];
  const sinais: string[] = [];

  const receita = arred2(mensal * 12);
  linhas.push({
    nome: 'Receita do contrato (× 12 meses)',
    valor: receita,
    baseLegal: 'Valor mensal do contrato PJ/associado informado por você',
    detalhe: `R$ ${fmtValor(mensal)} por mês`,
  });
  const decimo = naoNeg(p.decimoTerceiroAnual);
  if (decimo > 0) {
    linhas.push({
      nome: '13º/férias remuneradas previstos no contrato (valor anual)',
      valor: decimo,
      baseLegal: 'Valor anual informado por você — no PJ, 13º e férias só existem se o contrato previr (não são direito automático como no CLT)',
    });
  }
  const custosAnuais = arred2(custos * 12);
  if (custosAnuais > 0) {
    linhas.push({
      nome: 'Custos do PJ (impostos, contador, taxas) — × 12 meses',
      valor: -custosAnuais,
      baseLegal: 'Custos mensais estimados informados por você — a ferramenta não presume alíquota nenhuma',
      detalhe: `R$ ${fmtValor(custos)} por mês`,
    });
  } else {
    sinais.push(
      'Você não informou custos do PJ (impostos, contador, taxas): o líquido do PJ está SUPERestimado. No Simples Nacional e no lucro presumido, os impostos saem do valor do contrato — informe os custos para comparar direito.',
    );
  }
  const bonusLiquidoInformado = naoNeg(p.bonusAnualLiquido);
  if (bonusLiquidoInformado > 0) {
    linhas.push({
      nome: 'PLR/bônus anual líquido (informado por você)',
      valor: bonusLiquidoInformado,
      baseLegal:
        'Valor líquido anual informado por você — a ferramenta NÃO calcula imposto sobre PLR/bônus: a PLR tem regime próprio de tributação (Lei 10.101/2000) e o bônus segue o regime do contrato/empresa; regimes diferentes não se calculam um pelo outro',
      detalhe: 'É o valor que você recebe no ano, já líquido, como você informou',
    });
  }
  const beneficios = beneficiosComuns(p, linhas);
  const liquidoAnual = arred2(receita + decimo - custosAnuais + bonusLiquidoInformado + beneficios);
  sinais.push(
    'Ser contratado como PJ com chefe, horário e salário fixos pode configurar vínculo de emprego (CLT, art. 3º). O tema está em julgamento no STF (Tema 1.389). Esta ferramenta compara valores, não a legalidade da contratação.',
  );
  sinais.push(
    'No PJ/associado não há FGTS, 13º, férias + 1/3, aviso-prévio nem seguro-desemprego automáticos: o que não está no contrato, não existe. A contribuição ao INSS do PJ também sai do valor recebido (como contribuinte individual ou pelo pró-labore) — inclua nos custos se ainda não incluiu.',
  );

  return {
    rotulo: p.rotulo,
    tipo: 'pj',
    linhas,
    liquidoAnual,
    equivalenteMensal: arred2(liquidoAnual / 12),
    fgtsAnual: 0,
    pacoteAnual: liquidoAnual,
    liquidoMensalFolha: arred2(mensal - custos),
    sinais,
  };
}

export function compararPropostas(
  a: PropostaEmprego,
  b: PropostaEmprego,
  anoReferencia: number = 2026,
): ResultadoComparador {
  const ra = a.tipo === 'pj' ? calcularPropostaPj(a) : calcularPropostaClt(a, anoReferencia);
  const rb = b.tipo === 'pj' ? calcularPropostaPj(b) : calcularPropostaClt(b, anoReferencia);
  const diferencaAbs = arred2(Math.abs(ra.liquidoAnual - rb.liquidoAnual));
  const menor = Math.min(ra.liquidoAnual, rb.liquidoAnual);
  const diferencaPct = menor > 0 ? arred2((diferencaAbs / menor) * 100) : 0;
  const melhorIndice = diferencaAbs === 0 ? -1 : ra.liquidoAnual > rb.liquidoAnual ? 0 : 1;

  // Sem os custos do PJ informados, NÃO há veredito: o líquido do
  // PJ está superestimado e declarar um vencedor induziria a erro
  // (correção da dupla, 13/12/2026).
  const pjSemCustos = [ra, rb].filter(
    (r, i) =>
      r.tipo === 'pj' &&
      !(Number.isFinite([a, b][i].custosMensais) && ([a, b][i].custosMensais as number) > 0),
  );
  const vereditoBloqueado = pjSemCustos.length > 0;
  const motivoVereditoBloqueado = vereditoBloqueado
    ? `Os custos do PJ não foram informados em ${pjSemCustos.map((r) => r.rotulo).join(' e ')}: sem eles, o líquido do PJ está superestimado e a comparação não declara vencedor — os valores são mostrados, mas sem o veredito de "rende mais".`
    : undefined;

  const sinais: string[] = [
    'Comparação informativa com as tabelas de 2026: os valores são estimativas a partir do que você informou. Salário líquido, 13º e férias do CLT saem dos mesmos motores das calculadoras do portal.',
    'O número não decide sozinho: estabilidade, plano de carreira, distância, jornada real e risco de cada formato não entram nesta conta — o quadro item a item mostra onde cada proposta ganha e perde.',
  ];
  if (vereditoBloqueado) {
    sinais.push(`Sem veredito: ${motivoVereditoBloqueado}`);
  }
  if (ra.tipo !== rb.tipo) {
    sinais.push(
      'Comparando formatos diferentes: no CLT, parte da proteção (FGTS, seguro-desemprego, férias, 13º) vem da lei; no PJ, ela precisa estar no preço e no contrato. Uma diferença anual pequena a favor do PJ pode não compensar a proteção que fica de fora.',
    );
  }

  return {
    propostas: [ra, rb],
    melhorIndice,
    diferencaAbs,
    diferencaPct,
    vereditoBloqueado,
    motivoVereditoBloqueado,
    sinais,
  };
}
