// Motor da Calculadora de Salário Líquido — Lote 2 do portal.
//
// FONTES: especificação em ~/workspace/portal/servicos/
// especificacao-calculadoras.md, seção 7 (casos L1–L3); tabelas de
// 2026 importadas de ./tabelas2026 (NÃO duplicadas aqui):
// - INSS: Portaria Interministerial MPS/MF nº 13/2026 — progressivo
//   com truncamento por faixa (padrão eSocial), teto R$ 988,07.
// - IRRF: Lei 15.191/2025; dedução por dependente R$ 189,59; desconto
//   simplificado mensal R$ 607,20 × deduções legais (vale o maior);
//   redução da Lei 15.270/2025 (teto R$ 312,89).
//
// DESENHO DOS DESCONTOS OPCIONAIS:
// - Vale-transporte: desconto = menor entre o custo informado e 6%
//   do salário bruto (Lei 7.418/1985, art. 4º, parágrafo único). Sem
//   custo informado, aplica-se o teto de 6%.
// - Plano de saúde/odonto e outros descontos livres: valor informado,
//   descontado do líquido, SEM alterar a base do IRRF.
// - Pensão alimentícia: no mesmo desenho do motor da rescisão — em
//   percentual, incide sobre o líquido parcial (bruto − INSS − IRRF);
//   em valor, é o montante fixo. E DEDUZ DA BASE DO IRRF, compondo as
//   deduções legais (Lei 9.250/1995, art. 4º, II) — decisão da dupla
//   jurídica de 13/12/2026, confirmada ao vivo pelo mercado (Utilweb,
//   MilCalculadoras). Na pensão em percentual, ela e o IRRF se
//   influenciam (a pensão é % do líquido após o IRRF, e o IRRF cai
//   com a dedução da pensão): o motor itera até o ponto fixo.

import {
  FAIXAS_INSS_2026,
  DEDUCAO_DEPENDENTE_2026,
  DESCONTO_SIMPLIFICADO_2026,
  inssProgressivo,
  calcularIrrf,
  arred2,
} from './tabelas2026';

export interface EntradaSalarioLiquido {
  salarioBruto: number;
  dependentes?: number;
  /** Vale-transporte: informe `usa: true`; `custoMensal` opcional —
   * o desconto é o menor entre o custo e 6% do salário bruto. */
  valeTransporte?: { usa: boolean; custoMensal?: number };
  /** Plano de saúde descontado em folha (R$/mês). */
  planoSaude?: number;
  /** Plano odontológico descontado em folha (R$/mês). */
  planoOdontologico?: number;
  /** Pensão alimentícia (opcional), mesmo desenho da rescisão:
   * percentual sobre o líquido parcial (bruto − INSS − IRRF) ou
   * valor fixo. */
  pensaoAlimenticia?: { tipo: 'percentual' | 'valor'; valor: number };
  /** Outros descontos livres, itemizados por nome (R$/mês). */
  outrosDescontos?: { nome: string; valor: number }[];
}

export interface LinhaSalarioLiquido {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoSalarioLiquido {
  salarioBruto: number;
  linhasDescontos: LinhaSalarioLiquido[];
  totalDescontos: number;
  /** LÍQUIDO — resultado principal. */
  liquido: number;
  percentualDesconto: number; // totalDescontos ÷ bruto × 100 (2 casas)
  inss: number;
  aliquotaEfetivaInss: number; // INSS ÷ bruto × 100 (2 casas)
  detalheInss: string; // soma faixa a faixa, com truncamento
  baseIrrf: number;
  irrf: number;
  irrfBruto: number; // imposto pela tabela, antes da redução
  reducaoLei15270: number;
  deducaoUsada: number;
  deducaoTipo: 'deducoes-legais' | 'desconto-simplificado';
  valeTransporte: number;
  planoSaudeOdonto: number;
  pensao: number;
  outrosDescontos: number;
  sinais: string[];
}

const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Truncamento em 2 casas (padrão eSocial) — mesmo critério de
 * tabelas2026.ts, usado aqui só para montar o detalhe por faixa. */
const trunc2 = (v: number) => Math.floor(v * 100 + 1e-9) / 100;

function detalheInssPorFaixa(base: number): string {
  const partes: string[] = [];
  let anterior = 0;
  for (const f of FAIXAS_INSS_2026) {
    if (base <= anterior) break;
    const trecho = Math.min(base, f.ate) - anterior;
    partes.push(
      `${(f.aliquota * 100).toLocaleString('pt-BR')}% sobre R$ ${fmtValor(trecho)} = R$ ${fmtValor(trunc2(trecho * f.aliquota))}`,
    );
    anterior = f.ate;
  }
  return partes.join(' + ');
}

export function calcularSalarioLiquido(e: EntradaSalarioLiquido): ResultadoSalarioLiquido {
  const bruto = Math.max(0, arred2(e.salarioBruto || 0));
  const dependentes = Math.max(0, Math.floor(e.dependentes ?? 0));
  const linhas: LinhaSalarioLiquido[] = [];

  // ----- INSS progressivo (tabelas2026, truncamento por faixa)
  const inss = inssProgressivo(bruto);
  const aliquotaEfetivaInss = bruto > 0 ? arred2((inss / bruto) * 100) : 0;
  const detalheInss = detalheInssPorFaixa(bruto);
  linhas.push({
    nome: 'INSS',
    valor: inss,
    baseLegal:
      'Lei 8.212/1991 e Portaria Interministerial MPS/MF nº 13/2026 (tabela progressiva de 2026, com truncamento por faixa — padrão eSocial)',
    detalhe:
      bruto >= FAIXAS_INSS_2026[FAIXAS_INSS_2026.length - 1].ate
        ? `${detalheInss} — salário no teto de contribuição (R$ ${fmtValor(FAIXAS_INSS_2026[FAIXAS_INSS_2026.length - 1].ate)}); alíquota efetiva de ${fmtValor(aliquotaEfetivaInss)}% sobre o bruto`
        : `${detalheInss}; alíquota efetiva de ${fmtValor(aliquotaEfetivaInss)}% sobre o bruto`,
  });

  // ----- IRRF × pensão (decisão da dupla, 13/12/2026): a pensão
  // judicial/escritura DEDUZ da base do IRRF (Lei 9.250/1995,
  // art. 4º, II), compondo as deduções legais. Na pensão em
  // PERCENTUAL, ela é % do líquido parcial (bruto − INSS − IRRF) e o
  // IRRF cai com a dedução dela — os dois se influenciam, e o motor
  // itera até o ponto fixo (a sequência converge: cada volta só
  // reduz o IRRF e aumenta a pensão dedutível até estabilizar).
  const temPensao = !!(e.pensaoAlimenticia && e.pensaoAlimenticia.valor > 0);
  let pensao = 0;
  let rIrrf = calcularIrrf(bruto, inss, dependentes, false, 0);
  if (temPensao && e.pensaoAlimenticia!.tipo === 'valor') {
    pensao = arred2(e.pensaoAlimenticia!.valor);
    rIrrf = calcularIrrf(bruto, inss, dependentes, false, pensao);
    // o desconto da pensão não passa do líquido parcial já com o IRRF final
    pensao = Math.max(0, Math.min(pensao, Math.max(0, arred2(bruto - inss - rIrrf.valor))));
  } else if (temPensao) {
    const pctPensao = e.pensaoAlimenticia!.valor;
    let anterior = -1;
    for (let i = 0; i < 25 && Math.abs(pensao - anterior) >= 0.005; i++) {
      anterior = pensao;
      const liquidoParcialIter = Math.max(0, arred2(bruto - inss - rIrrf.valor));
      pensao = Math.max(0, Math.min(arred2((liquidoParcialIter * pctPensao) / 100), liquidoParcialIter));
      rIrrf = calcularIrrf(bruto, inss, dependentes, false, pensao);
    }
  }
  const deducoesLegais = arred2(inss + DEDUCAO_DEPENDENTE_2026 * dependentes + pensao);
  const deducaoTipo = rIrrf.deducaoTipo;
  const deducaoUsada = rIrrf.deducaoUsada;
  const irrf = rIrrf.valor;
  const irrfBruto = arred2(irrf + rIrrf.reducao);
  linhas.push({
    nome: 'Imposto de renda (IRRF)',
    valor: irrf,
    baseLegal:
      'Lei 9.250/1995 (tabela mensal de 2026, Lei 15.191/2025) e Lei 15.270/2025 (redução do imposto)',
    detalhe:
      `Base de R$ ${fmtValor(rIrrf.base)} — dedução usada: ${
        deducaoTipo === 'deducoes-legais'
          ? `deduções legais de R$ ${fmtValor(deducaoUsada)} (INSS de R$ ${fmtValor(inss)} + R$ ${fmtValor(DEDUCAO_DEPENDENTE_2026)} × ${dependentes} dependente(s)${pensao > 0 ? ` + pensão alimentícia de R$ ${fmtValor(pensao)}` : ''} = R$ ${fmtValor(deducoesLegais)}), maiores que o desconto simplificado de R$ ${fmtValor(DESCONTO_SIMPLIFICADO_2026)}`
          : `desconto simplificado de R$ ${fmtValor(DESCONTO_SIMPLIFICADO_2026)}, maior que as deduções legais de R$ ${fmtValor(deducoesLegais)} (INSS + dependentes${pensao > 0 ? ' + pensão' : ''})`
      }` +
      (rIrrf.reducao > 0
        ? `; imposto pela tabela de R$ ${fmtValor(irrfBruto)}, com redução de R$ ${fmtValor(rIrrf.reducao)} pela Lei 15.270/2025`
        : ''),
  });

  // ----- vale-transporte: teto de 6% do salário (Lei 7.418/1985)
  let valeTransporte = 0;
  if (e.valeTransporte?.usa) {
    const teto = arred2(bruto * 0.06);
    const custo = e.valeTransporte.custoMensal ?? 0;
    valeTransporte = custo > 0 ? Math.min(teto, arred2(custo)) : teto;
    if (valeTransporte > 0) {
      linhas.push({
        nome: 'Vale-transporte',
        valor: valeTransporte,
        baseLegal: 'Lei 7.418/1985, art. 4º, parágrafo único (desconto de até 6% do salário básico)',
        detalhe:
          custo > 0
            ? `Custo mensal de R$ ${fmtValor(custo)}; desconto limitado a 6% do salário (R$ ${fmtValor(teto)}) — vale o menor`
            : `Desconto no teto de 6% do salário bruto (R$ ${fmtValor(teto)})`,
      });
    }
  }

  // ----- plano de saúde / odontológico (valor, sem mexer no IRRF)
  const planoSaudeOdonto = arred2(
    Math.max(0, e.planoSaude ?? 0) + Math.max(0, e.planoOdontologico ?? 0),
  );
  if (planoSaudeOdonto > 0) {
    const partes: string[] = [];
    if ((e.planoSaude ?? 0) > 0) partes.push(`saúde R$ ${fmtValor(e.planoSaude!)}`);
    if ((e.planoOdontologico ?? 0) > 0) partes.push(`odonto R$ ${fmtValor(e.planoOdontologico!)}`);
    linhas.push({
      nome: 'Plano de saúde/odontológico',
      valor: planoSaudeOdonto,
      baseLegal: 'Desconto autorizado em folha, no valor informado por você (não altera a base do imposto de renda do mês)',
      detalhe: partes.join(' + '),
    });
  }

  // ----- pensão alimentícia: o VALOR do desconto já foi apurado
  // junto com o IRRF (acima), porque ela deduz da base do imposto;
  // aqui entra só a linha do demonstrativo. Em percentual, incide
  // sobre o líquido parcial (bruto − INSS − IRRF já com a dedução
  // dela); em valor, é o montante fixo.
  const liquidoParcial = arred2(bruto - inss - irrf);
  if (pensao > 0 && e.pensaoAlimenticia) {
    linhas.push({
      nome: 'Pensão alimentícia',
      valor: pensao,
      baseLegal:
        'Ordem judicial ou acordo homologado informado por você; a pensão também deduz da base do imposto de renda (Lei 9.250/1995, art. 4º, II)',
      detalhe:
        e.pensaoAlimenticia.tipo === 'percentual'
          ? `${e.pensaoAlimenticia.valor}% sobre o líquido parcial de R$ ${fmtValor(liquidoParcial)} (bruto − INSS − IRRF, já contando a dedução da pensão na base do imposto)`
          : 'Valor fixo informado por você — deduzido também da base do imposto de renda',
    });
  }

  // ----- outros descontos livres, itemizados
  let outrosDescontos = 0;
  for (const o of e.outrosDescontos ?? []) {
    const v = arred2(Math.max(0, o.valor || 0));
    if (v <= 0) continue;
    outrosDescontos = arred2(outrosDescontos + v);
    linhas.push({
      nome: o.nome?.trim() ? o.nome.trim() : 'Outros descontos',
      valor: v,
      baseLegal: 'Desconto informado por você (não altera a base do imposto de renda do mês)',
    });
  }

  const totalDescontos = arred2(inss + irrf + valeTransporte + planoSaudeOdonto + pensao + outrosDescontos);
  const liquido = arred2(bruto - totalDescontos);
  const percentualDesconto = bruto > 0 ? arred2((totalDescontos / bruto) * 100) : 0;

  const sinais: string[] = [];
  if (bruto >= FAIXAS_INSS_2026[FAIXAS_INSS_2026.length - 1].ate) {
    sinais.push(
      `Seu salário está no teto de contribuição do INSS de 2026 (R$ ${fmtValor(FAIXAS_INSS_2026[FAIXAS_INSS_2026.length - 1].ate)}): o desconto trava em R$ ${fmtValor(inss)}, mesmo se o salário for maior.`,
    );
  }
  if (rIrrf.reducao > 0 && irrf === 0) {
    sinais.push(
      'A redução da Lei 15.270/2025 zerou o seu imposto de renda neste salário (rendimentos de até R$ 5.000,00 têm o imposto reduzido a zero, limitado a R$ 312,89).',
    );
  } else if (rIrrf.reducao > 0) {
    sinais.push(
      `A redução da Lei 15.270/2025 abateu R$ ${fmtValor(rIrrf.reducao)} do seu imposto (a redução diminui entre R$ 5.000,01 e R$ 7.350,00 de rendimento e acaba acima disso).`,
    );
  }
  sinais.push(
    'O FGTS (8% do salário) é depositado pela empresa por fora — não é desconto do seu salário e não entra nesta conta. Isto é uma simulação informativa com as tabelas de 2026: confira sempre pelo seu holerite.',
  );

  return {
    salarioBruto: bruto,
    linhasDescontos: linhas,
    totalDescontos,
    liquido,
    percentualDesconto,
    inss,
    aliquotaEfetivaInss,
    detalheInss,
    baseIrrf: rIrrf.base,
    irrf,
    irrfBruto,
    reducaoLei15270: rIrrf.reducao,
    deducaoUsada,
    deducaoTipo,
    valeTransporte,
    planoSaudeOdonto,
    pensao,
    outrosDescontos,
    sinais,
  };
}
