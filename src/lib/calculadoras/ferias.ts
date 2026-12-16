// Motor da Calculadora de Férias + 1/3 — Lote 2 do portal (serviços).
//
// FONTES DAS REGRAS: especificação em
// ~/workspace/portal/servicos/especificacao-calculadoras.md, seção 2
// (casos F1–F3); benchmark contra calculadoras de mercado em
// ~/workspace/portal/benchmark-ferias-2026-12-13.md; tabelas de 2026
// importadas de ./tabelas2026.ts (NÃO duplicar aqui).
//
// OBJETO: férias GOZADAS (em gozo) — não férias indenizadas da rescisão
// (essas vivem no motor da rescisão, sem INSS/IRRF).
//
// REGRAS APLICADAS (cada linha do demonstrativo traz a base legal):
// - Remuneração-base = salário bruto + média de variáveis (CLT,
//   art. 142). [VALIDAR: período e critério da média por verba — a
//   especificação sugere média dos últimos 12 meses como padrão.]
// - Diária = remuneração ÷ 30 (convenção do mensalista).
// - Férias = diária × dias de gozo; 1/3 constitucional sobre as férias
//   (CF, art. 7º, XVII).
// - Abono pecuniário = diária × dias vendidos (CLT, art. 143: até 1/3
//   do período — no máximo 10 dias num período de 30); 1/3 também
//   sobre o abono.
// - INCIDÊNCIA (férias gozadas): INSS e IRRF sobre férias + 1/3 das
//   férias + 1/3 DO ABONO (base mensal, com dependentes e pensão, via
//   calcularIrrf das tabelas de 2026, com a redução da Lei
//   15.270/2025).
// - ABONO: o abono pecuniário em si é isento de INSS e de IRRF
//   (natureza indenizatória — CLT, art. 143). O 1/3 SOBRE O ABONO é
//   TRIBUTADO durante o contrato — DECISÃO DA DUPLA de 13/12/2026
//   (reconciliação do diretor): vale a regra OPERATIVA da Receita
//   Federal (Solução de Consulta Cosit nº 209/2021), que é a que a
//   folha aplica; a linha divergente do STJ (isenção) fica registrada
//   como NOTA DE DIVERGÊNCIA na página, sem mudar a conta.
// - PENSÃO alimentícia judicial/escritura deduz da base do IRRF das
//   férias (Lei 9.250/1995, art. 4º, II) — decisão da dupla de
//   13/12/2026.
// - Pagamento: até 2 dias antes do início do gozo (CLT, art. 145). A
//   data limite é EXIBIDA como cai (inclusive em fim de semana): a
//   especificação não cobre prorrogação/antecipação por fim de semana
//   — [VALIDAR] pendente, nenhum ajuste é inventado aqui.
// - Fracionamento: até 3 períodos (CLT, art. 134, § 1º — um período de
//   pelo menos 14 dias e os demais de pelo menos 5); o motor SOMA os
//   períodos informados e calcula sobre o total de dias de gozo. A
//   conferência dos mínimos por período é da página (aviso), não
//   altera a conta.
//
// ⚠️ PENDÊNCIAS DE VALIDAÇÃO (a página NÃO vai ao ar sem a dupla):
// (1) 1/3 do abono: DECIDIDO em 13/12/2026 — tributado durante o
//     contrato (regra operativa da RFB, Cosit 209/2021), com a nota
//     de divergência do STJ exibida na página;
// (2) base do IRRF das férias calculada em separado do salário do mês
//     (premissa adotada, igual à do mercado) — [VALIDAR];
// (3) data limite de pagamento que cai em fim de semana/feriado —
//     a especificação não cobre; exibimos a data literal do art. 145;
// (4) período/critério da média de variáveis — [VALIDAR];
// (5) conferência final das tabelas de 2026 pelo Work (1ª instância).

import { inssProgressivo, calcularIrrf, arred2 } from './tabelas2026';

export interface EntradaFerias {
  salarioBruto: number;
  /** Média mensal de comissões/adicionais habituais (composição da
   * remuneração-base, CLT, art. 142). */
  mediaVariaveis?: number;
  /** Dias de gozo no total. Alternativa a `periodosGozo`. */
  diasGozo?: number;
  /** Fracionamento: dias de gozo de cada período (até 3). Quando
   * informado, os períodos são SOMADOS e prevalecem sobre diasGozo. */
  periodosGozo?: number[];
  /** Dias vendidos (abono pecuniário): 0 a 10 (CLT, art. 143). */
  diasVendidos?: number;
  /** Número de dependentes para o imposto de renda. */
  dependentes?: number;
  /** Pensão alimentícia por decisão judicial ou escritura pública
   * (R$): deduz da base do IRRF das férias, compondo as deduções
   * legais (Lei 9.250/1995, art. 4º, II). */
  pensaoAlimenticia?: number;
  /** Data de início do gozo (AAAA-MM-DD), opcional — serve para
   * calcular a data limite de pagamento (CLT, art. 145). */
  dataInicio?: string;
}

export interface LinhaFerias {
  nome: string;
  valor: number;
  baseLegal: string;
  detalhe?: string;
}

export interface ResultadoFerias {
  linhas: LinhaFerias[]; // valores a receber (férias, terços, abono)
  totalBruto: number;
  linhasDescontos: LinhaFerias[]; // INSS e IRRF (valores positivos)
  totalDescontos: number;
  totalLiquido: number; // resultado principal
  sinais: string[];
  remuneracao: number;
  diaria: number;
  diasGozo: number;
  diasVendidos: number;
  valorFerias: number;
  tercoFerias: number;
  abono: number;
  tercoAbono: number;
  baseTributavel: number; // férias + 1/3 das férias + 1/3 do abono (base de INSS/IRRF)
  inss: number;
  irrf: number;
  irrfBase: number;
  irrfReducao: number;
  dataInicio: string | null; // dd/mm/aaaa
  dataLimitePagamento: string | null; // dd/mm/aaaa (início − 2 dias)
}

const arred = arred2;
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function data(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}
function somarDias(dt: Date, dias: number): Date {
  const r = new Date(dt);
  r.setUTCDate(r.getUTCDate() + dias);
  return r;
}
function formatarData(dt: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(dt.getUTCDate())}/${p(dt.getUTCMonth() + 1)}/${dt.getUTCFullYear()}`;
}

export function calcularFerias(e: EntradaFerias): ResultadoFerias {
  const remuneracao = arred(e.salarioBruto + (e.mediaVariaveis ?? 0));
  const diaria = remuneracao / 30; // convenção do mensalista
  const periodos = (e.periodosGozo ?? []).filter((d) => Number.isFinite(d) && d > 0);
  const diasGozo = Math.max(
    0,
    Math.floor(periodos.length > 0 ? periodos.reduce((s, d) => s + d, 0) : (e.diasGozo ?? 0)),
  );
  const diasVendidos = Math.min(10, Math.max(0, Math.floor(e.diasVendidos ?? 0)));
  const dependentes = Math.max(0, Math.floor(e.dependentes ?? 0));

  // ----- valores a receber -----
  const valorFerias = arred(diaria * diasGozo);
  const tercoFerias = arred(valorFerias / 3);
  const abono = arred(diaria * diasVendidos);
  const tercoAbono = arred(abono / 3);

  const linhas: LinhaFerias[] = [
    {
      nome: 'Férias (dias de gozo)',
      valor: valorFerias,
      baseLegal: 'CLT, arts. 129 e 142 (remuneração das férias) — diária = remuneração ÷ 30',
      detalhe: `${diasGozo} dia(s) de gozo × R$ ${fmtValor(arred(diaria))} por dia`,
    },
    {
      nome: '1/3 constitucional sobre as férias',
      valor: tercoFerias,
      baseLegal: 'CF, art. 7º, XVII (adicional de pelo menos 1/3 sobre a remuneração das férias)',
      detalhe: 'Um terço do valor das férias de gozo',
    },
  ];
  if (diasVendidos > 0) {
    linhas.push(
      {
        nome: 'Abono pecuniário (dias vendidos) — isento',
        valor: abono,
        baseLegal:
          'CLT, art. 143 (conversão de até 1/3 das férias em abono); isenção de INSS e de IRRF pela natureza indenizatória (jurisprudência consolidada do STJ)',
        detalhe: `${diasVendidos} dia(s) vendido(s) × R$ ${fmtValor(arred(diaria))} por dia — sem desconto de INSS nem de IRRF`,
      },
      {
        nome: '1/3 sobre o abono pecuniário',
        valor: tercoAbono,
        baseLegal:
          'CLT, art. 143, e CF, art. 7º, XVII (o terço acompanha o abono); durante o contrato, o terço do abono é tributado pela regra operativa da Receita Federal (Solução de Consulta Cosit nº 209/2021) — ver a nota de divergência no fim do resultado',
        detalhe: 'Um terço do abono — entra nas bases de INSS e de IRRF (diferente do abono em si, que é isento)',
      },
    );
  }
  const totalBruto = arred(linhas.reduce((s, l) => s + l.valor, 0));

  // ----- descontos: sobre férias + 1/3 das férias + 1/3 do abono
  // (o abono em si é isento; o terço dele é tributado — Cosit
  // 209/2021, decisão da dupla de 13/12/2026)
  const pensao = Math.max(0, e.pensaoAlimenticia ?? 0);
  const baseTributavel = arred(valorFerias + tercoFerias + tercoAbono);
  const inss = inssProgressivo(baseTributavel);
  const irrfCalc = calcularIrrf(baseTributavel, inss, dependentes, false, pensao);
  const irrf = irrfCalc.valor;

  const linhasDescontos: LinhaFerias[] = [
    {
      nome: 'INSS sobre as férias + 1/3',
      valor: inss,
      baseLegal:
        'Lei 8.212/1991 e Portaria Interministerial MPS/MF nº 13/2026 (tabela progressiva de 2026, com truncamento por faixa — padrão eSocial)',
      detalhe: `Base de R$ ${fmtValor(baseTributavel)} (férias + 1/3 das férias${diasVendidos > 0 ? ' + 1/3 do abono' : ''}, sem o abono em si) — alíquotas progressivas de 7,5% a 14% por faixa`,
    },
    {
      nome: 'Imposto de renda sobre as férias + 1/3',
      valor: irrf,
      baseLegal: 'Lei 9.250/1995 (tabela mensal de 2026) e Lei 15.270/2025 (redução do imposto)',
      detalhe:
        (irrfCalc.reducao > 0
          ? `Base de R$ ${fmtValor(irrfCalc.base)} após as deduções; a redução da Lei 15.270/2025 abateu R$ ${fmtValor(irrfCalc.reducao)} do imposto`
          : `Base de R$ ${fmtValor(irrfCalc.base)} após as deduções (INSS, dependentes${pensao > 0 ? ' e pensão' : ''}, ou o desconto simplificado, o que for maior)`) +
        (pensao > 0 ? `; a pensão alimentícia de R$ ${fmtValor(pensao)} abateu a base` : ''),
    },
  ];
  const totalDescontos = arred(inss + irrf);
  const totalLiquido = arred(totalBruto - totalDescontos);

  // ----- data limite de pagamento (CLT, art. 145): início − 2 dias ---
  let dataInicio: string | null = null;
  let dataLimitePagamento: string | null = null;
  if (e.dataInicio) {
    const ini = data(e.dataInicio);
    if (!Number.isNaN(ini.getTime())) {
      dataInicio = formatarData(ini);
      dataLimitePagamento = formatarData(somarDias(ini, -2));
    }
  }

  // ----- sinais -----
  const sinais: string[] = [];
  if (dataLimitePagamento) {
    sinais.push(
      `Pagamento até ${dataLimitePagamento}: a remuneração das férias deve ser paga até 2 dias antes do início do gozo (CLT, art. 145). Se essa data cair em fim de semana ou feriado, a especificação desta calculadora não define ajuste — confira com a empresa, que costuma antecipar o pagamento.`,
    );
  }
  if (diasVendidos > 0) {
    sinais.push(
      'O abono pecuniário em si entra sem desconto de INSS e de imposto de renda (natureza indenizatória — CLT, art. 143). Já o 1/3 sobre o abono é tributado nesta conta: durante o contrato, vale a regra operativa da Receita Federal (Solução de Consulta Cosit nº 209/2021), que é a que a folha de pagamento aplica. NOTA DE DIVERGÊNCIA: o STJ tem linha pela isenção também desse terço — quem entende ter pago a mais pode discutir a restituição, mas o desconto em folha segue a posição da Receita.',
    );
  }
  if (periodos.length > 1) {
    sinais.push(
      `Férias fracionadas em ${periodos.length} períodos (${periodos.join(' + ')} = ${diasGozo} dias): a lei permite até 3 períodos, com a sua concordância — um deles de pelo menos 14 dias e os demais de pelo menos 5 dias cada (CLT, art. 134, § 1º). A conta é feita sobre o total de dias de gozo.`,
    );
  }
  sinais.push(
    'Os descontos foram estimados pelas tabelas de 2026: INSS progressivo (Portaria Interministerial MPS/MF nº 13/2026) e imposto de renda com a redução da Lei 15.270/2025, calculados sobre as férias + 1/3 (e o 1/3 do abono, quando houver), em separado do salário do mês. Isto é uma simulação informativa: confira sempre pelo recibo de férias e pelo holerite.',
  );

  return {
    linhas,
    totalBruto,
    linhasDescontos,
    totalDescontos,
    totalLiquido,
    sinais,
    remuneracao,
    diaria: arred(diaria),
    diasGozo,
    diasVendidos,
    valorFerias,
    tercoFerias,
    abono,
    tercoAbono,
    baseTributavel,
    inss,
    irrf,
    irrfBase: irrfCalc.base,
    irrfReducao: irrfCalc.reducao,
    dataInicio,
    dataLimitePagamento,
  };
}
