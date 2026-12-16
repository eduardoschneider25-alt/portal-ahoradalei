// Tabelas oficiais de 2026 compartilhadas pelas calculadoras do portal.
//
// FONTES (conferidas em fonte oficial em 13/12/2026):
// - INSS: Portaria Interministerial MPS/MF nº 13, de 09/01/2026 (tabela
//   oficial de contribuição mensal, gov.br): faixas progressivas de
//   7,5% / 9% / 12% / 14%, teto de contribuição de R$ 8.475,55.
//   Apuração pelo padrão do Manual do eSocial: TRUNCAMENTO por faixa
//   (cada parcela é truncada em 2 casas antes de somar) — com isso, o
//   teto de contribuição é R$ 988,07 (e não R$ 988,09, que resulta de
//   arredondar só no final). Determinação do Work (dupla jurídica,
//   13/12/2026) na conferência da Calculadora de Rescisão.
//   FONTE ESCRITA DO TRUNCAMENTO (localizada a pedido do Claude,
//   13/12/2026): Manual de Orientação do eSocial (MOS), versão S-1.3
//   (consolidada até a Nota Orientativa S-1.3 nº 11/2026), evento
//   S-5001, item 2.13: "Para efeito de apuração dos valores tributados
//   são consideradas duas casas decimais sem arredondamentos. O
//   truncamento é realizado em todos os cálculos dos eventos
//   totalizadores, inclusive em cada uma das faixas de alíquota da
//   tabela progressiva." (texto conferido no PDF oficial do MOS no
//   gov.br em 13/12/2026.)
// - IRRF: página "Tributação de 2026" da Receita Federal (gov.br),
//   tabela mensal da Lei 15.191/2025; dedução por dependente de
//   R$ 189,59; desconto simplificado mensal de R$ 607,20.
// - Redutor: Lei 15.270/2025, art. 3º-A da Lei 9.250/1995 (texto no
//   DOU): para rendimentos tributáveis de até R$ 5.000,00, a redução
//   zera o imposto, LIMITADA a R$ 312,89 (teto legal expresso —
//   determinação do Work, 13/12/2026); de R$ 5.000,01 a R$ 7.350,00,
//   redução de R$ 978,62 − 0,133145 × rendimentos; acima, nenhuma.
//   A redução nunca excede o imposto calculado (§ 1º).

export interface FaixaInss {
  ate: number;
  aliquota: number;
}
export interface FaixaIrrf {
  ate: number;
  aliquota: number;
  parcelaDeduzir: number;
}

export const FAIXAS_INSS_2026: FaixaInss[] = [
  { ate: 1621.0, aliquota: 0.075 },
  { ate: 2902.84, aliquota: 0.09 },
  { ate: 4354.27, aliquota: 0.12 },
  { ate: 8475.55, aliquota: 0.14 }, // teto de contribuição
];

export const FAIXAS_IRRF_2026: FaixaIrrf[] = [
  { ate: 2428.8, aliquota: 0, parcelaDeduzir: 0 },
  { ate: 2826.65, aliquota: 0.075, parcelaDeduzir: 182.16 },
  { ate: 3751.05, aliquota: 0.15, parcelaDeduzir: 394.16 },
  { ate: 4664.68, aliquota: 0.225, parcelaDeduzir: 675.49 },
  { ate: Number.POSITIVE_INFINITY, aliquota: 0.275, parcelaDeduzir: 908.73 },
];

export const DEDUCAO_DEPENDENTE_2026 = 189.59;
export const DESCONTO_SIMPLIFICADO_2026 = 607.2;
/** Teto da redução da Lei 15.270/2025 na faixa de até R$ 5.000,00. */
export const TETO_REDUCAO_LEI_15270 = 312.89;

const arred = (v: number) => Math.round(v * 100) / 100;
/** Truncamento em 2 casas (padrão eSocial), com guarda contra erro de
 * ponto flutuante (ex.: 121.575 armazenado como 121.57499999). */
const trunc2 = (v: number) => Math.floor(v * 100 + 1e-9) / 100;

/** INSS progressivo de 2026 sobre uma base, com truncamento por faixa. */
export function inssProgressivo(base: number): number {
  if (base <= 0) return 0;
  let total = 0;
  let anterior = 0;
  for (const f of FAIXAS_INSS_2026) {
    if (base <= anterior) break;
    const trecho = Math.min(base, f.ate) - anterior;
    total += trunc2(trecho * f.aliquota);
    anterior = f.ate;
  }
  return arred(total);
}

/** Teto de contribuição do INSS de 2026 (com truncamento): R$ 988,07. */
export const TETO_INSS_2026 = inssProgressivo(FAIXAS_INSS_2026[FAIXAS_INSS_2026.length - 1].ate);

function irrfPelaTabela(base: number): number {
  if (base <= 0) return 0;
  const f = FAIXAS_IRRF_2026.find((x) => base <= x.ate) ?? FAIXAS_IRRF_2026[FAIXAS_IRRF_2026.length - 1];
  return Math.max(0, arred(base * f.aliquota - f.parcelaDeduzir));
}

/** Redução da Lei 15.270/2025 (art. 3º-A da Lei 9.250/1995). */
export function reducaoLei15270(rendimentoTributavel: number, imposto: number): number {
  if (imposto <= 0 || rendimentoTributavel <= 0) return 0;
  if (rendimentoTributavel <= 5000) return Math.min(imposto, TETO_REDUCAO_LEI_15270);
  if (rendimentoTributavel > 7350) return 0;
  const red = 978.62 - 0.133145 * rendimentoTributavel;
  return Math.max(0, Math.min(imposto, arred(red)));
}

/** IRRF de uma base: deduções legais (INSS + dependentes + pensão
 * alimentícia judicial/escritura) ou o desconto simplificado — o que
 * for maior. A comparação vale TAMBÉM para o 13º (tributação
 * exclusiva): o desconto simplificado é alternativa às deduções
 * legais no 13º, quando mais benéfico — Perguntas e Respostas IRPF
 * 2026 da RFB, pergunta 332, "Atenção", item 2 (decisão da dupla
 * jurídica de 13/12/2026, com a fonte primária; antes, o 13º usava só
 * as deduções legais). A pensão compõe as deduções legais em todas as
 * bases (Lei 9.250/1995, art. 4º, II; no 13º, P&R IRPF 2026,
 * pergunta 332, inciso I) — decisão da dupla de 13/12/2026.
 * ATENÇÃO (premissa anti-dupla-dedução): o valor de `pensao` deve ser
 * só o da pensão; quem recebe pensão como alimentando não é contado
 * também em `dependentes` pelo mesmo título.
 * A faixa do redutor é definida pelo RENDIMENTO BRUTO (1º parâmetro),
 * não pela base após as deduções (art. 3º-A da Lei 9.250/1995).
 * Devolve também a base, a redução e a dedução usada, para o
 * demonstrativo. O parâmetro `ehDecimoTerceiro` é mantido por
 * compatibilidade das chamadas (a base do 13º continua apurada em
 * separado pelas calculadoras); ele já não altera a dedução. */
export function calcularIrrf(
  rendimento: number,
  inssDaBase: number,
  dependentes: number,
  ehDecimoTerceiro: boolean,
  pensao: number = 0,
): {
  valor: number;
  base: number;
  reducao: number;
  deducaoUsada: number;
  deducaoTipo: 'deducoes-legais' | 'desconto-simplificado';
} {
  void ehDecimoTerceiro;
  const deducoesLegais =
    inssDaBase +
    DEDUCAO_DEPENDENTE_2026 * Math.max(0, Math.floor(dependentes)) +
    Math.max(0, pensao);
  const deducaoUsada = Math.max(deducoesLegais, DESCONTO_SIMPLIFICADO_2026);
  const deducaoTipo: 'deducoes-legais' | 'desconto-simplificado' =
    deducoesLegais >= DESCONTO_SIMPLIFICADO_2026 ? 'deducoes-legais' : 'desconto-simplificado';
  const base = Math.max(0, arred(rendimento - deducaoUsada));
  const imposto = irrfPelaTabela(base);
  const reducao = reducaoLei15270(rendimento, imposto);
  return { valor: arred(imposto - reducao), base, reducao, deducaoUsada, deducaoTipo };
}

export const arred2 = arred;
