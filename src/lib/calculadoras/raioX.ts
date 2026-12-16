// Motor fino do Raio-X da Demissão — Lote 2 do portal (ferramenta do
// item 22). NÃO recalcula nada: roda o motor da rescisão
// (calcularRescisao, em ./rescisao.ts) e confronta, linha a linha, o
// valor esperado por ele com o valor que o leitor copiou do TRCT dele.
//
// REGRA DA CASA: nenhuma regra nova de cálculo nasce aqui. Toda
// explicação usa a base legal e o detalhe que o PRÓPRIO motor da
// rescisão devolveu para a verba correspondente. O que o motor não
// sustenta NÃO vira texto: entra como pendência de validação no
// relatório da ferramenta (ver ~/workspace/portal/regressao-raio-x/).
//
// ⚠️ SINALIZAÇÃO: o motor da rescisão ainda vai receber um pacote de
// ajustes da dupla jurídica (truncamento do INSS já decidido, base da
// multa etc.). Este confronto é construído sobre o motor ATUAL — a
// suíte de regressão do raio-X (~/workspace/portal/regressao-raio-x/)
// precisa ser RE-RODADA depois desse pacote.

import {
  calcularRescisao,
  type EntradaRescisao,
  type ResultadoRescisao,
} from './rescisao';

/** Tolerância do confronto, em reais: diferença de até R$ 0,02 é
 * arredondamento e a linha "confere" (definição do desenho da
 * ferramenta; o mercado encontrado usa R$ 1,00 — ver relatório). */
export const TOLERANCIA_RAIO_X = 0.02;

const arred = (v: number) => Math.round(v * 100) / 100;
const fmtValor = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Valores copiados pelo leitor do TRCT dele, verba a verba.
 * Todos opcionais: campo ausente (undefined/null) NÃO é zero — é
 * "não informado", e a linha sai com esse status. */
export interface RecebidosTRCT {
  saldoSalario?: number | null;
  aviso?: number | null;
  decimoTerceiro?: number | null;
  /** Soma de TODAS as linhas de férias do TRCT (vencidas, do período
   * completado e proporcionais, já com o 1/3). */
  ferias?: number | null;
  multaFgts?: number | null;
  /** Total das deduções do TRCT (valor positivo, como impresso). */
  totalDescontos?: number | null;
  /** Líquido impresso no TRCT. */
  totalLiquido?: number | null;
}

export type ChaveVerbaRaioX =
  | 'saldoSalario'
  | 'aviso'
  | 'decimoTerceiro'
  | 'ferias'
  | 'multaFgts'
  | 'totalDescontos'
  | 'totalLiquido';

export type StatusLinhaRaioX =
  | 'confere'
  | 'recebido-menor'
  | 'recebido-maior'
  | 'nao-informado';

export interface LinhaRaioX {
  chave: ChaveVerbaRaioX;
  verba: string;
  /** Valor esperado pelo motor da rescisão. */
  esperado: number;
  /** Valor informado do TRCT; null quando não informado. */
  recebido: number | null;
  /** recebido − esperado; null quando não informado. */
  diferenca: number | null;
  status: StatusLinhaRaioX;
  /** Base legal da verba, copiada da(s) linha(s) do motor. */
  baseLegal: string;
  /** Explicação da linha/diferença, montada só com o que o motor sustenta. */
  explicacao: string;
}

export interface ResultadoRaioX {
  linhas: LinhaRaioX[];
  /** Resultado integral do motor (sinais, FGTS etc.), para a página
   * reusar sem recalcular. */
  rescisao: ResultadoRescisao;
  qtdConfere: number;
  qtdDivergem: number;
  qtdNaoInformados: number;
  temDivergencia: boolean;
}

function somarLinhas(
  linhas: { nome: string; valor: number; baseLegal: string; detalhe?: string }[],
  trecho: string,
): { valor: number; bases: string[]; detalhes: string[] } {
  const achadas = linhas.filter((l) => l.nome.includes(trecho));
  return {
    valor: arred(achadas.reduce((s, l) => s + l.valor, 0)),
    bases: achadas.map((l) => l.baseLegal),
    detalhes: achadas.map((l) => l.detalhe).filter((d): d is string => !!d),
  };
}

function montarLinha(
  chave: ChaveVerbaRaioX,
  verba: string,
  esperado: number,
  recebidoBruto: number | null | undefined,
  baseLegal: string,
  detalheMotor: string,
  notaEsperadoZero?: string,
): LinhaRaioX {
  const base = baseLegal || 'Verba sem base legal devolvida pelo motor — pendente de validação.';
  const recebido =
    recebidoBruto === undefined || recebidoBruto === null ? null : arred(recebidoBruto);

  if (recebido === null) {
    if (arred(esperado) === 0) {
      return {
        chave, verba, esperado, recebido: null, diferenca: null, status: 'confere', baseLegal: base,
        explicacao: `Esta verba não é devida neste tipo de desligamento, pelo motor da rescisão, e não foi informada no seu TRCT — nada a conferir.${detalheMotor ? ` ${detalheMotor}` : ''}`,
      };
    }
    return {
      chave, verba, esperado, recebido: null, diferenca: null, status: 'nao-informado', baseLegal: base,
      explicacao: `Não informado no seu TRCT — confira: pelo motor da rescisão, o esperado nesta verba é R$ ${fmtValor(esperado)}. Se a verba não aparece no seu termo, peça a explicação à empresa.${detalheMotor ? ` ${detalheMotor}` : ''}`,
    };
  }

  const diferenca = arred(recebido - esperado);
  if (Math.abs(diferenca) <= TOLERANCIA_RAIO_X) {
    return {
      chave, verba, esperado, recebido, diferenca, status: 'confere', baseLegal: base,
      explicacao: `Confere: o valor do seu TRCT está dentro da tolerância de R$ 0,02 do esperado pelo motor da rescisão.${detalheMotor ? ` ${detalheMotor}` : ''}`,
    };
  }
  if (diferenca < 0) {
    return {
      chave, verba, esperado, recebido, diferenca, status: 'recebido-menor', baseLegal: base,
      explicacao: `Você recebeu R$ ${fmtValor(Math.abs(diferenca))} a menos nesta verba: o seu TRCT traz R$ ${fmtValor(recebido)} e o esperado pelo motor da rescisão é R$ ${fmtValor(esperado)}.${detalheMotor ? ` ${detalheMotor}` : ''} Base legal da verba: ${base}`,
    };
  }
  return {
    chave, verba, esperado, recebido, diferenca, status: 'recebido-maior', baseLegal: base,
    explicacao: `Você recebeu R$ ${fmtValor(diferenca)} a mais nesta verba: o seu TRCT traz R$ ${fmtValor(recebido)} e o esperado pelo motor da rescisão é R$ ${fmtValor(esperado)}.${esperado === 0 && notaEsperadoZero ? ` ${notaEsperadoZero}` : ''}${detalheMotor ? ` ${detalheMotor}` : ''} Base legal da verba: ${base}`,
  };
}

export function confrontarRescisao(
  entrada: EntradaRescisao,
  recebidos: RecebidosTRCT,
): ResultadoRaioX {
  const r = calcularRescisao(entrada);

  const saldo = somarLinhas(r.linhasAcerto, 'Saldo de salário');
  // O aviso tem duas formas no motor: indenizado (positivo, inclusive
  // a metade do acordo) ou o DESCONTO do aviso não cumprido (negativo,
  // só no pedido de demissão). O esperado do confronto é a soma das
  // duas formas — em geral só uma existe.
  const avisoInd = somarLinhas(r.linhasAcerto, 'Aviso-prévio indenizado');
  const avisoDesc = somarLinhas(r.linhasAcerto, 'Desconto do aviso');
  const avisoEsperado = arred(avisoInd.valor + avisoDesc.valor);
  const avisoBase = [...avisoInd.bases, ...avisoDesc.bases].join(' · ');
  const avisoDetalhe = [...avisoInd.detalhes, ...avisoDesc.detalhes].join(' ');

  const decimo = somarLinhas(r.linhasAcerto, '13º salário proporcional');
  const ferias = somarLinhas(r.linhasAcerto, 'Férias');
  const multaLinha = r.linhasFgts.find((l) => l.nome.includes('Multa'));
  const multaEsperada = multaLinha ? multaLinha.valor : 0;

  const basesDescontos = r.linhasDescontos.map((l) => l.baseLegal).join(' · ');

  const linhas: LinhaRaioX[] = [
    montarLinha('saldoSalario', 'Saldo de salário', saldo.valor, recebidos.saldoSalario,
      saldo.bases.join(' · '), saldo.detalhes.join(' ')),
    montarLinha('aviso',
      avisoDesc.valor < 0 ? 'Aviso-prévio (desconto do não cumprido)' : 'Aviso-prévio indenizado',
      avisoEsperado, recebidos.aviso, avisoBase, avisoDetalhe,
      'Neste tipo de desligamento, o motor da rescisão não prevê aviso-prévio indenizado.'),
    montarLinha('decimoTerceiro', '13º salário proporcional', decimo.valor, recebidos.decimoTerceiro,
      decimo.bases.join(' · '), decimo.detalhes.join(' '),
      'Neste tipo de desligamento, o motor da rescisão não prevê 13º proporcional.'),
    montarLinha('ferias', 'Férias (vencidas, do período completado e proporcionais, com 1/3)',
      ferias.valor, recebidos.ferias, ferias.bases.join(' · '), ferias.detalhes.join(' ')),
    montarLinha('multaFgts', 'Multa do FGTS', multaEsperada, recebidos.multaFgts,
      multaLinha ? multaLinha.baseLegal : 'Lei 8.036/1990, art. 18 (neste tipo de desligamento, o motor da rescisão não prevê multa do FGTS)',
      multaLinha ? (multaLinha.detalhe ?? '') : '',
      'Neste tipo de desligamento, o motor da rescisão não prevê multa do FGTS.'),
    montarLinha('totalDescontos', 'Total de descontos', r.totalDescontos, recebidos.totalDescontos,
      basesDescontos,
      'Pelo motor da rescisão, os descontos do acerto são o INSS e o imposto de renda apurados em separado sobre o saldo de salário e sobre o 13º (e a pensão alimentícia, quando informada). O desconto do aviso-prévio só aparece no motor no pedido de demissão com aviso não cumprido.'),
    montarLinha('totalLiquido', 'Total líquido', r.totalLiquido, recebidos.totalLiquido,
      'Total bruto do acerto menos os descontos, pelo motor da rescisão (o FGTS — saldo e multa — fica em bloco separado e não entra no líquido)',
      'O líquido esperado é o total bruto do acerto menos os descontos calculados pelo motor; diferença no líquido costuma ser consequência das diferenças nas verbas e nos descontos acima.'),
  ];

  const qtdConfere = linhas.filter((l) => l.status === 'confere').length;
  const qtdNaoInformados = linhas.filter((l) => l.status === 'nao-informado').length;
  const qtdDivergem = linhas.length - qtdConfere - qtdNaoInformados;
  return {
    linhas,
    rescisao: r,
    qtdConfere,
    qtdDivergem,
    qtdNaoInformados,
    temDivergencia: qtdDivergem > 0,
  };
}
