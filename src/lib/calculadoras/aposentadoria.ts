// Motor do Simulador de Aposentadoria (RGPS) — Lote 3 do portal.
//
// FONTES PRIMÁRIAS (conferidas no texto oficial em 13/12/2026):
// - EC 103/2019 (Planalto), arts. 15 a 20 (regras de transição e regra
//   permanente do RGPS) e art. 26 (cálculo do benefício: média de
//   100% dos salários de contribuição desde 07/1994, coeficiente de
//   60% + 2 pontos por ano que exceder 15 anos — mulher — ou 20 anos
//   — homem —, art. 26, §§ 2º e 5º; 100% da média no pedágio de 100%,
//   art. 26, § 3º, I).
// - Pedágio de 50% (art. 17 da EC 103/2019): benefício = média ×
//   FATOR PREVIDENCIÁRIO (Lei 8.213/1991, art. 29, §§ 7º a 9º, e Anexo
//   da Lei 9.876/1999): f = (Tc × 0,31 ÷ Es) × [1 + (Id + Tc × 0,31)
//   ÷ 100], com +5 anos no Tc da mulher (art. 29, § 9º, I) e Es =
//   expectativa de sobrevida da Tábua Completa de Mortalidade do IBGE
//   (média nacional única, art. 29, § 8º).
// - Tábua do IBGE usada: a de 2025 (Portaria IBGE nº 2.062, de
//   25/11/2026, DOU de 27/11/2026) — aplicável aos benefícios
//   REQUERIDOS a partir de 27/11/2026, data da publicação da
//   Portaria (art. 188-E, § 4º, do Decreto nº 3.048/1999: a
//   referência é a data do requerimento, não a DIB). Portaria
//   confirmada na fonte na reauditoria da dupla (13/12/2026):
//   DOU de 27/11/2026, Ed. 223, Seção 1, p. 234; sobrevida aos
//   58 anos = 24,3; fator de controle 0,8929 confere. E(X) com
//   1 casa decimal, como entra no fator.
// - Piso e teto de 2026: salário mínimo de R$ 1.621,00 (Decreto
//   12.797/2025) e teto do RGPS de R$ 8.475,55 (Portaria
//   Interministerial MPS/MF nº 13, de 09/01/2026). Os valores são
//   apresentados "em valores de hoje": piso e teto futuros serão
//   reajustados.
//
// PREMISSAS DECLARADAS (todas sinalizadas ao leitor no resultado):
// 1. CONTRIBUIÇÃO CONTÍNUA: da data-base em diante, presume-se que a
//    pessoa contribui todo mês, sem interrupções, até se aposentar.
// 2. TEMPO EM 13/11/2019: se o leitor informa o tempo que tinha na
//    data da EC (campo opcional), é ELE que vale. Sem a informação,
//    o tempo é ESTIMADO subtraindo do tempo atual os meses
//    decorridos desde 13/11/2019 — ou seja, presume-se contribuição
//    contínua também DESDE a EC. É esse tempo (informado ou
//    estimado) que decide a filiação pré-EC e a
//    aplicabilidade/tamanho dos pedágios. Quem teve interrupções
//    depois de 2019 pode ter um quadro diferente do estimado — o
//    CNIS é a fonte oficial do tempo real.
// 3. A média salarial informada é tratada como a média de 100% dos
//    salários de contribuição desde 07/1994 (já apurada pelo leitor,
//    ex.: pelo Meu INSS), limitada ao teto (art. 26, § 1º).
// 4. Coeficiente calculado sobre ANOS COMPLETOS de contribuição na
//    data estimada da aposentadoria.
// 5. Apuração em MESES completos (a lei apura em dias; a diferença
//    possível é de dias, irrelevante para planejamento).
// 6. CARÊNCIA NÃO VALIDADA: a simulação trabalha com o tempo de
//    contribuição informado e NÃO valida a carência (as
//    contribuições mensais efetivamente pagas exigidas pela regra)
//    nem confirma se todos os períodos serão reconhecidos como
//    válidos pelo INSS. Tempo e carência são contagens diferentes
//    — a ressalva vai impressa nos sinais de todo resultado
//    (reauditoria da dupla, 13/12/2026).
//
// ESCOPO: aposentadoria por idade/tempo do RGPS urbano comum. FORA:
// professor (regras reduzidas dos arts. 15, § 3º, 16, § 2º, 19, § 1º,
// II, e 20, § 1º), atividade especial (arts. 19, § 1º, I, e 21),
// pessoa com deficiência (art. 22/LC 142), rural, servidor (RPPS) e
// direito adquirido às regras anteriores a 13/11/2019 (quem já tinha
// o tempo completo na EC recebe sinalização expressa).

export const SALARIO_MINIMO_2026 = 1621.0;
export const TETO_RGPS_2026 = 8475.55;

/** Expectativa de sobrevida E(X), por idade exata (0 a 90), em anos
 * com 1 casa decimal — Tábua Completa de Mortalidade 2025, ambos os
 * sexos (Portaria IBGE nº 2.062/2026, DOU de 27/11/2026). */
export const SOBREVIDA_IBGE_2025: number[] = [
  76.9, 76.8, 75.9, 74.9, 73.9, 73.0, 72.0, 71.0, 70.0, 69.0, // 0–9
  68.0, 67.1, 66.1, 65.1, 64.1, 63.1, 62.2, 61.2, 60.3, 59.3, // 10–19
  58.4, 57.5, 56.5, 55.6, 54.7, 53.8, 52.9, 51.9, 51.0, 50.1, // 20–29
  49.2, 48.3, 47.3, 46.4, 45.5, 44.6, 43.6, 42.7, 41.8, 40.9, // 30–39
  40.0, 39.1, 38.2, 37.3, 36.4, 35.5, 34.6, 33.7, 32.8, 31.9, // 40–49
  31.1, 30.2, 29.3, 28.5, 27.6, 26.8, 26.0, 25.2, 24.3, 23.5, // 50–59
  22.7, 21.9, 21.2, 20.4, 19.6, 18.9, 18.2, 17.4, 16.7, 16.0, // 60–69
  15.3, 14.7, 14.0, 13.3, 12.6, 12.0, 11.4, 10.8, 10.2, 9.6, // 70–79
  9.1, 8.6, 8.0, 7.6, 7.1, 6.7, 6.3, 6.0, 5.7, 5.4, 5.1, // 80–90
];

const DATA_EC = { a: 2019, m: 11, d: 13 };

export interface EntradaAposentadoria {
  sexo: 'F' | 'M';
  /** Data de nascimento, AAAA-MM-DD. */
  dataNascimento: string;
  /** Tempo de contribuição já cumprido na data-base: anos completos. */
  tempoAnos: number;
  /** Tempo de contribuição já cumprido na data-base: meses (0–11). */
  tempoMeses: number;
  /** OPCIONAL: tempo de contribuição que a pessoa tinha em
   * 13/11/2019 (data da EC 103/2019) — anos completos. Quando
   * informado (anos ou meses), substitui a estimativa da premissa 2
   * e alimenta a filiação pré-EC e os dois pedágios. */
  tempoEcAnos?: number;
  /** OPCIONAL: meses (0–11) do tempo em 13/11/2019. */
  tempoEcMeses?: number;
  /** Data-base da simulação, AAAA-MM-DD (padrão: a data de hoje
   * informada pela página). */
  dataBase: string;
  /** Média salarial estimada (média de 100% dos salários de
   * contribuição desde 07/1994, em valores de hoje), R$. */
  mediaSalarial: number;
}

export type IdRegraAposentadoria =
  | 'pontos'
  | 'idade-progressiva'
  | 'pedagio-50'
  | 'pedagio-100'
  | 'permanente';

export interface RegraAposentadoria {
  id: IdRegraAposentadoria;
  nome: string;
  baseLegal: string;
  aplicavel: boolean;
  /** Por que a regra não se aplica a esta pessoa (quando aplicavel=false). */
  motivoNaoAplicavel?: string;
  /** true quando os requisitos já estão cumpridos na data-base. */
  jaPode: boolean;
  /** Data estimada da aposentadoria, AAAA-MM-DD ('' se não aplicável). */
  dataEstimada: string;
  /** Data estimada formatada dd/mm/aaaa. */
  dataFormatada: string;
  /** Meses da data-base até a data estimada (0 quando já pode). */
  mesesRestantes: number;
  idadeAnosNaData: number;
  idadeMesesNaData: number; // meses além dos anos completos
  tcAnosNaData: number;
  tcMesesNaData: number;
  /** Coeficiente sobre a média, em % (ex.: 84 = 84%). No pedágio de
   * 50% é null — lá vale o fator previdenciário. */
  coeficiente: number | null;
  /** Fator previdenciário (só no pedágio de 50%; 4 casas). */
  fatorPrevidenciario: number | null;
  /** Benefício mensal estimado, em valores de hoje (piso/teto 2026). */
  beneficioEstimado: number;
  /** Meses de contribuição que faltam na data-base para o requisito
   * de tempo desta regra. */
  faltaContribuicaoMeses: number;
  /** Meses de idade que faltam na data-base para o requisito de
   * idade desta regra; null nas regras sem idade fixa (pontos) ou
   * com idade móvel (progressiva usa a exigência do ano corrente). */
  faltaIdadeMeses: number | null;
  detalhe: string;
}

export interface ResultadoAposentadoria {
  idadeAtualAnos: number;
  idadeAtualMeses: number; // meses além dos anos completos
  tcAtualMeses: number;
  /** Tempo de contribuição em 13/11/2019 (informado pelo leitor ou
   * estimado pela premissa 2). */
  tcEmEcMeses: number;
  /** true quando o tempo em 13/11/2019 foi INFORMADO pelo leitor
   * (campo opcional), e não estimado. */
  tempoEcInformado: boolean;
  /** true quando, em 13/11/2019, o tempo mínimo da aposentadoria
   * por tempo já estava completo — sinal de possível DIREITO
   * ADQUIRIDO às regras anteriores à reforma (correção C3 da
   * dupla: a página exibe o alerta próprio nesses casos). */
  direitoAdquirido: boolean;
  filiadoAntesEc: boolean;
  mediaConsiderada: number; // média após o limite do teto
  /** Regras aplicáveis primeiro (da mais próxima à mais distante),
   * depois as não aplicáveis. */
  regras: RegraAposentadoria[];
  /** A regra aplicável mais próxima (a primeira da lista). */
  regraMaisProxima: RegraAposentadoria | null;
  sinais: string[];
}

// ---------- utilidades de data (aritmética em meses, sem fuso) ----------
interface DataSimples {
  a: number;
  m: number;
  d: number;
}
function parseData(s: string): DataSimples | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? '');
  if (!m) return null;
  const a = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return { a, m: mo, d };
}
const indiceMes = (x: DataSimples) => x.a * 12 + (x.m - 1);
function diasNoMes(a: number, m: number): number {
  return [31, a % 4 === 0 && (a % 100 !== 0 || a % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}
function somarMeses(base: DataSimples, k: number): DataSimples {
  const idx = indiceMes(base) + k;
  const a = Math.floor(idx / 12);
  const m = (idx % 12) + 1;
  return { a, m, d: Math.min(base.d, diasNoMes(a, m)) };
}
const fmtData = (x: DataSimples) =>
  `${String(x.d).padStart(2, '0')}/${String(x.m).padStart(2, '0')}/${x.a}`;
const isoData = (x: DataSimples) =>
  `${x.a}-${String(x.m).padStart(2, '0')}-${String(x.d).padStart(2, '0')}`;
/** Meses completos entre duas datas (aniversário mensal como marco). */
function mesesCompletosEntre(de: DataSimples, ate: DataSimples): number {
  let meses = indiceMes(ate) - indiceMes(de);
  if (ate.d < de.d) meses -= 1;
  return meses;
}
const arred2 = (v: number) => Math.round(v * 100) / 100;
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtTempo = (meses: number) => {
  const a = Math.floor(meses / 12);
  const m = meses % 12;
  if (a === 0) return `${m} ${m === 1 ? 'mês' : 'meses'}`;
  if (m === 0) return `${a} ${a === 1 ? 'ano' : 'anos'}`;
  return `${a} ${a === 1 ? 'ano' : 'anos'} e ${m} ${m === 1 ? 'mês' : 'meses'}`;
};

// ---------- exigências móveis das transições ----------
/** Pontos exigidos no ano (art. 15, § 1º): 86/96 em 2019, +1/ano, teto 100/105. */
export function pontosExigidos(ano: number, sexo: 'F' | 'M'): number {
  const base = sexo === 'F' ? 86 : 96;
  const teto = sexo === 'F' ? 100 : 105;
  return Math.min(teto, base + Math.max(0, ano - 2019));
}
/** Idade mínima progressiva em meses (art. 16, § 1º): 56/61 em 2019,
 * +6 meses/ano, teto 62/65. */
export function idadeProgressivaMeses(ano: number, sexo: 'F' | 'M'): number {
  const base = sexo === 'F' ? 56 : 61;
  const teto = sexo === 'F' ? 62 : 65;
  const anos = Math.min(teto, base + 0.5 * Math.max(0, ano - 2019));
  return Math.round(anos * 12);
}
/** Fator previdenciário (Lei 8.213/1991, art. 29, §§ 7º–9º):
 * f = (Tc × 0,31 ÷ Es) × [1 + (Id + Tc × 0,31) ÷ 100]; Tc com +5
 * anos para a mulher; Es da tábua IBGE 2025 pela idade completa. */
export function fatorPrevidenciario(
  sexo: 'F' | 'M',
  idadeAnosFrac: number,
  tcAnosFrac: number,
): { fator: number; expectativa: number; tcParaFator: number } {
  const tcParaFator = tcAnosFrac + (sexo === 'F' ? 5 : 0);
  const idadeCompleta = Math.min(90, Math.max(0, Math.floor(idadeAnosFrac)));
  const expectativa = SOBREVIDA_IBGE_2025[idadeCompleta];
  const fator =
    ((tcParaFator * 0.31) / expectativa) * (1 + (idadeAnosFrac + tcParaFator * 0.31) / 100);
  return { fator, expectativa, tcParaFator };
}

export function simularAposentadoria(e: EntradaAposentadoria): ResultadoAposentadoria {
  const nasc = parseData(e.dataNascimento);
  const base = parseData(e.dataBase);
  if (!nasc || !base) {
    throw new Error('Datas inválidas para a simulação.');
  }
  const sexo = e.sexo === 'F' ? 'F' : 'M';
  const tcBaseMeses = Math.max(
    0,
    Math.floor(e.tempoAnos ?? 0) * 12 + Math.min(11, Math.max(0, Math.floor(e.tempoMeses ?? 0))),
  );
  const idadeBaseMeses = Math.max(0, mesesCompletosEntre(nasc, base));

  // Tempo em 13/11/2019: o INFORMADO pelo leitor (campo opcional)
  // prevalece; sem ele, vale a estimativa da premissa 2 (contribuição
  // contínua desde a EC). Se a data-base é anterior à EC, a
  // estimativa usa o próprio tempo.
  const mesesDesdeEc = mesesCompletosEntre(DATA_EC, base);
  const tempoEcInformado = e.tempoEcAnos !== undefined || e.tempoEcMeses !== undefined;
  const tcEmEcInformado = tempoEcInformado
    ? Math.min(
        tcBaseMeses,
        Math.max(
          0,
          Math.floor(e.tempoEcAnos ?? 0) * 12 +
            Math.min(11, Math.max(0, Math.floor(e.tempoEcMeses ?? 0))),
        ),
      )
    : null;
  const tcEmEcMeses =
    tcEmEcInformado ??
    (mesesDesdeEc > 0 ? Math.max(0, tcBaseMeses - mesesDesdeEc) : tcBaseMeses);
  const filiadoAntesEc = tcEmEcMeses > 0;

  const tcMinMeses = (sexo === 'F' ? 30 : 35) * 12; // transições por tempo
  const faltavaEcMeses = tcMinMeses - tcEmEcMeses; // pode ser ≤ 0
  const limiarCoeficiente = sexo === 'F' ? 15 : 20;
  const mediaConsiderada = Math.min(Math.max(0, e.mediaSalarial || 0), TETO_RGPS_2026);

  const idadeMinPermanenteMeses = (sexo === 'F' ? 62 : 65) * 12;
  const tcPermanenteMeses = sexo === 'F' ? 15 * 12 : filiadoAntesEc ? 15 * 12 : 20 * 12;

  // ----- aplicabilidade e requisitos fixos de cada regra -----
  const pedagio50Meses =
    faltavaEcMeses > 0 ? Math.ceil(faltavaEcMeses / 2) : 0;
  const reqTc: Record<IdRegraAposentadoria, number> = {
    pontos: tcMinMeses,
    'idade-progressiva': tcMinMeses,
    'pedagio-50': tcMinMeses + pedagio50Meses,
    'pedagio-100': tcMinMeses + Math.max(0, faltavaEcMeses),
    permanente: tcPermanenteMeses,
  };

  function condicao(
    id: IdRegraAposentadoria,
    ano: number,
    idadeM: number,
    tcM: number,
  ): boolean {
    switch (id) {
      case 'pontos':
        return tcM >= tcMinMeses && (idadeM + tcM) / 12 >= pontosExigidos(ano, sexo);
      case 'idade-progressiva':
        return tcM >= tcMinMeses && idadeM >= idadeProgressivaMeses(ano, sexo);
      case 'pedagio-50':
        return tcM >= reqTc['pedagio-50'];
      case 'pedagio-100':
        return idadeM >= (sexo === 'F' ? 57 : 60) * 12 && tcM >= reqTc['pedagio-100'];
      case 'permanente':
        return idadeM >= idadeMinPermanenteMeses && tcM >= tcPermanenteMeses;
    }
  }

  function beneficio(
    id: IdRegraAposentadoria,
    idadeM: number,
    tcM: number,
  ): { coeficiente: number | null; fator: number | null; valor: number; detalheBeneficio: string } {
    if (mediaConsiderada <= 0) {
      return { coeficiente: null, fator: null, valor: 0, detalheBeneficio: 'Sem média salarial informada, o valor do benefício não foi estimado.' };
    }
    if (id === 'pedagio-100') {
      const valor = arred2(Math.min(TETO_RGPS_2026, Math.max(SALARIO_MINIMO_2026, mediaConsiderada)));
      return {
        coeficiente: 100,
        fator: null,
        valor,
        detalheBeneficio: `Pedágio de 100%: o benefício é 100% da média (art. 26, § 3º, I, da EC 103/2019) — R$ ${fmtValor(mediaConsiderada)} já limitados ao teto, sem coeficiente redutor.`,
      };
    }
    if (id === 'pedagio-50') {
      const { fator, expectativa, tcParaFator } = fatorPrevidenciario(sexo, idadeM / 12, tcM / 12);
      const bruto = mediaConsiderada * fator;
      const valor = arred2(Math.min(TETO_RGPS_2026, Math.max(SALARIO_MINIMO_2026, bruto)));
      return {
        coeficiente: null,
        fator: Math.round(fator * 10000) / 10000,
        valor,
        detalheBeneficio: `Pedágio de 50%: benefício = média × fator previdenciário de ${fator.toLocaleString('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 4 })} (idade de ${(idadeM / 12).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} anos, tempo de ${(tcParaFator).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} anos no fator${sexo === 'F' ? ' — já com os 5 anos somados para a mulher' : ''} e expectativa de sobrevida de ${expectativa.toLocaleString('pt-BR')} anos na tábua do IBGE de 2025).`,
      };
    }
    const anosCompletos = Math.floor(tcM / 12);
    const coeficiente = Math.min(
      1,
      0.6 + 0.02 * Math.max(0, anosCompletos - limiarCoeficiente),
    );
    const bruto = mediaConsiderada * coeficiente;
    const valor = arred2(Math.min(TETO_RGPS_2026, Math.max(SALARIO_MINIMO_2026, bruto)));
    return {
      coeficiente: Math.round(coeficiente * 10000) / 100,
      fator: null,
      valor,
      detalheBeneficio: `Coeficiente de ${(coeficiente * 100).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}% da média: 60% + 2% por ano completo acima de ${limiarCoeficiente} anos de contribuição (art. 26, §§ 2º e 5º, da EC 103/2019) — ${anosCompletos} anos na data estimada.`,
    };
  }

  const NOMES: Record<IdRegraAposentadoria, { nome: string; baseLegal: string }> = {
    pontos: {
      nome: 'Regra de pontos (transição)',
      baseLegal: 'EC 103/2019, art. 15: 30/35 anos de contribuição e soma de idade + tempo de 86/96 pontos em 2019, subindo 1 ponto por ano até 100/105',
    },
    'idade-progressiva': {
      nome: 'Idade mínima progressiva (transição)',
      baseLegal: 'EC 103/2019, art. 16: 30/35 anos de contribuição e idade mínima de 56/61 anos em 2019, subindo 6 meses por ano até 62/65',
    },
    'pedagio-50': {
      nome: 'Pedágio de 50% (transição)',
      baseLegal: 'EC 103/2019, art. 17: para quem, em 13/11/2019, tinha mais de 28/33 anos de contribuição — completar o tempo mínimo e mais 50% do que faltava naquela data; benefício com fator previdenciário',
    },
    'pedagio-100': {
      nome: 'Pedágio de 100% (transição)',
      baseLegal: 'EC 103/2019, art. 20: idade de 57/60 anos, 30/35 anos de contribuição e período adicional de 100% do que faltava em 13/11/2019; benefício de 100% da média',
    },
    permanente: {
      nome: 'Regra permanente (idade + tempo)',
      baseLegal:
        sexo === 'F'
          ? 'EC 103/2019, arts. 18 e 19: 62 anos de idade e 15 anos de contribuição'
          : filiadoAntesEc
            ? 'EC 103/2019, art. 18 (transição da aposentadoria por idade): 65 anos de idade e 15 anos de contribuição para quem já era filiado em 13/11/2019'
            : 'EC 103/2019, art. 19: 65 anos de idade e 20 anos de contribuição para quem se filiou depois de 13/11/2019',
    },
  };

  const regras: RegraAposentadoria[] = [];
  const IDS: IdRegraAposentadoria[] = [
    'pontos',
    'idade-progressiva',
    'pedagio-50',
    'pedagio-100',
    'permanente',
  ];

  for (const id of IDS) {
    // ----- aplicabilidade -----
    let aplicavel = true;
    let motivo: string | undefined;
    if (id === 'pontos' || id === 'idade-progressiva' || id === 'pedagio-100') {
      if (!filiadoAntesEc) {
        aplicavel = false;
        motivo =
          'Regra de transição: vale só para quem já era filiado ao RGPS em 13/11/2019. Pela estimativa desta simulação (contribuição contínua desde a EC), o seu tempo naquela data é zero — confira o CNIS: se você já contribuía antes da reforma, informe o tempo total desde o início.';
      }
    }
    if (id === 'pedagio-50') {
      if (!filiadoAntesEc) {
        aplicavel = false;
        motivo =
          'Regra de transição: vale só para quem já era filiado ao RGPS em 13/11/2019 (ver o seu CNIS).';
      } else if (faltavaEcMeses >= 24) {
        aplicavel = false;
        motivo = `Em 13/11/2019, pela estimativa desta simulação, faltavam ${fmtTempo(faltavaEcMeses)} para o tempo mínimo de ${sexo === 'F' ? 30 : 35} anos — mais de 2 anos. O pedágio de 50% só alcança quem estava a MENOS de 2 anos do tempo mínimo na data da reforma (mais de ${sexo === 'F' ? 28 : 33} anos de contribuição em 13/11/2019).`;
      }
    }

    const faltaContribuicaoMeses = Math.max(0, reqTc[id] - tcBaseMeses);
    let faltaIdadeMeses: number | null = null;
    if (id === 'permanente') {
      faltaIdadeMeses = Math.max(0, idadeMinPermanenteMeses - idadeBaseMeses);
    } else if (id === 'pedagio-100') {
      faltaIdadeMeses = Math.max(0, (sexo === 'F' ? 57 : 60) * 12 - idadeBaseMeses);
    } else if (id === 'idade-progressiva') {
      faltaIdadeMeses = Math.max(
        0,
        idadeProgressivaMeses(base.a, sexo) - idadeBaseMeses,
      );
    }

    if (!aplicavel) {
      regras.push({
        id,
        nome: NOMES[id].nome,
        baseLegal: NOMES[id].baseLegal,
        aplicavel: false,
        motivoNaoAplicavel: motivo,
        jaPode: false,
        dataEstimada: '',
        dataFormatada: '',
        mesesRestantes: 0,
        idadeAnosNaData: 0,
        idadeMesesNaData: 0,
        tcAnosNaData: 0,
        tcMesesNaData: 0,
        coeficiente: null,
        fatorPrevidenciario: null,
        beneficioEstimado: 0,
        faltaContribuicaoMeses,
        faltaIdadeMeses,
        detalhe: motivo ?? '',
      });
      continue;
    }

    // ----- simulação mês a mês até cumprir a regra -----
    let k = -1;
    const LIMITE = 12 * 80;
    for (let passo = 0; passo <= LIMITE; passo++) {
      const data = somarMeses(base, passo);
      const idadeM = idadeBaseMeses + passo;
      if (idadeM > 100 * 12) break;
      if (condicao(id, data.a, idadeM, tcBaseMeses + passo)) {
        k = passo;
        break;
      }
    }
    if (k < 0) {
      // Não encontrada no horizonte (não deve ocorrer nas regras
      // modeladas, pois idade e tempo crescem todo mês).
      regras.push({
        id,
        nome: NOMES[id].nome,
        baseLegal: NOMES[id].baseLegal,
        aplicavel: false,
        motivoNaoAplicavel: 'Não foi possível projetar esta regra no horizonte da simulação.',
        jaPode: false,
        dataEstimada: '',
        dataFormatada: '',
        mesesRestantes: 0,
        idadeAnosNaData: 0,
        idadeMesesNaData: 0,
        tcAnosNaData: 0,
        tcMesesNaData: 0,
        coeficiente: null,
        fatorPrevidenciario: null,
        beneficioEstimado: 0,
        faltaContribuicaoMeses,
        faltaIdadeMeses,
        detalhe: 'Não foi possível projetar esta regra no horizonte da simulação.',
      });
      continue;
    }

    const dataEst = somarMeses(base, k);
    const idadeM = idadeBaseMeses + k;
    const tcM = tcBaseMeses + k;
    const ben = beneficio(id, idadeM, tcM);
    regras.push({
      id,
      nome: NOMES[id].nome,
      baseLegal: NOMES[id].baseLegal,
      aplicavel: true,
      jaPode: k === 0,
      dataEstimada: isoData(dataEst),
      dataFormatada: fmtData(dataEst),
      mesesRestantes: k,
      idadeAnosNaData: Math.floor(idadeM / 12),
      idadeMesesNaData: idadeM % 12,
      tcAnosNaData: Math.floor(tcM / 12),
      tcMesesNaData: tcM % 12,
      coeficiente: ben.coeficiente,
      fatorPrevidenciario: ben.fator,
      beneficioEstimado: ben.valor,
      faltaContribuicaoMeses,
      faltaIdadeMeses,
      detalhe: ben.detalheBeneficio,
    });
  }

  const aplicaveis = regras
    .filter((r) => r.aplicavel)
    .sort((a, b) => a.mesesRestantes - b.mesesRestantes);
  const naoAplicaveis = regras.filter((r) => !r.aplicavel);
  const ordenadas = [...aplicaveis, ...naoAplicaveis];

  const sinais: string[] = [];
  sinais.push(
    'Simulação informativa, em valores de hoje: o benefício usa o piso (R$ 1.621,00) e o teto (R$ 8.475,55) de 2026 — na data real da aposentadoria, os dois terão sido reajustados.',
  );
  sinais.push(
    'A projeção presume contribuição contínua, sem interrupções, da data-base até cada aposentadoria. Se você parar de contribuir, todas as datas andam para a frente.',
  );
  if (tempoEcInformado) {
    sinais.push(
      `O tempo de contribuição em 13/11/2019 que você informou (${fmtTempo(tcEmEcMeses)}) foi usado como está — é ele que decide os pedágios e a filiação pré-EC. Se o número não veio do seu CNIS, confira o extrato no Meu INSS: um tempo diferente muda as regras de transição.`,
    );
  } else {
    sinais.push(
      `O tempo de contribuição em 13/11/2019 foi ESTIMADO em ${fmtTempo(tcEmEcMeses)}, subtraindo do tempo atual os meses decorridos desde a reforma — é ele que decide os pedágios e a filiação pré-EC. Se houve interrupções depois de 2019, o quadro real pode ser outro: confira o extrato do CNIS no Meu INSS ou informe o seu tempo naquela data no campo opcional do simulador.`,
    );
  }
  sinais.push(
    'Fora do cálculo desta simulação: a lei permite excluir da média os salários de contribuição que a reduzam (art. 26, § 6º, da EC 103/2019), descarte que pode aumentar o benefício de quem tem contribuições baixas antigas. Esse descarte NÃO é simulado aqui — a conferência é feita no Meu INSS, sobre o CNIS.',
  );
  sinais.push(
    'A média salarial que você informou é tratada como a média de 100% dos salários de contribuição desde julho de 1994 (a conta oficial do INSS, que descarta os 20% menores salários do cálculo antigo). O Meu INSS mostra a sua média estimada no extrato de contribuições.',
  );
  sinais.push(
    'Carência: esta simulação NÃO valida a carência nem os períodos efetivamente válidos. Ela usa o tempo de contribuição que você informou, mas não confere se as contribuições mensais exigidas pela regra (em regra, 180) foram efetivamente pagas, nem se todos os períodos serão reconhecidos pelo INSS. Tempo de contribuição e carência são contagens diferentes: quem tem o tempo, mas não completou a carência, pode não se aposentar na data estimada. A conferência oficial é pelo extrato do CNIS, no Meu INSS.',
  );
  sinais.push(
    'Fora desta simulação: aposentadoria de professor, de pessoa com deficiência, especial (agentes nocivos), rural e de servidor público (RPPS) têm regras próprias.',
  );

  return {
    idadeAtualAnos: Math.floor(idadeBaseMeses / 12),
    idadeAtualMeses: idadeBaseMeses % 12,
    tcAtualMeses: tcBaseMeses,
    tcEmEcMeses,
    tempoEcInformado,
    direitoAdquirido: filiadoAntesEc && faltavaEcMeses <= 0,
    filiadoAntesEc,
    mediaConsiderada,
    regras: ordenadas,
    regraMaisProxima: aplicaveis[0] ?? null,
    sinais,
  };
}
