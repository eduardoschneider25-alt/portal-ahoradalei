// Motor fino do Comparador de Demissão — Lote 2 do portal (item 22).
//
// DESENHO (página de pré-lançamento do slug 'comparador-demissao',
// obrigatória): comparar LADO A LADO três saídas sobre o MESMO cenário
// (datas, salário, médias, férias, dependentes, pensão, saldo do FGTS):
//   1. dispensa sem justa causa — cenário de REFERÊNCIA;
//   2. pedido de demissão — aviso NÃO cumprido (e, como variante
//      exibida e rotulada, o pedido com aviso cumprido/trabalhado);
//   3. acordo de saída (CLT, art. 484-A) — aviso indenizado pela
//      metade, multa de 20% do FGTS, saque de até 80% do saldo e sem
//      seguro-desemprego (essas regras vêm do motor, não daqui).
//
// REGRA DE OURO: este arquivo NÃO calcula nenhuma verba. Cada cenário
// é uma chamada a calcularRescisao (motor da rescisão, intocado) com o
// mesmo cenário, variando só `tipo` e `aviso`. Aqui só se AGREGA:
// alinha as linhas verba a verba, calcula as diferenças contra a
// referência e resume os sinais de cada saída (saque do FGTS,
// seguro-desemprego, multa) a partir do que o motor devolveu.
//
// ⚠️ SINALIZAÇÃO: o motor da rescisão vai receber um pacote de ajustes
// da dupla jurídica. Como o comparador só repassa o motor, qualquer
// ajuste muda os números daqui — a suíte de regressão do comparador
// (~/workspace/portal/regressao-comparador/) precisa ser RE-RODADA
// depois desse pacote.
//
// PENDENTE DE VALIDAÇÃO (o comparador não tem especificação detalhada
// própria na especificacao-calculadoras.md — é ferramenta do item 22):
// - a escolha do aviso indenizado como situação do cenário de
//   referência (a página da rescisão oferece também trabalhado e
//   dispensado; no comparador, indenizado é o desenho da prévia);
// - a variante "pedido com aviso cumprido" exibida ao lado do pedido
//   com aviso não cumprido (rótulo explícito na página);
// - o percentual de saque do FGTS em cada saída vem dos sinais do
//   motor (100% na dispensa sem justa causa; até 80% no acordo;
//   sem liberação no pedido) — sem cálculo próprio além de aplicar
//   o percentual do acordo sobre o saldo que o motor informou.

import {
  calcularRescisao,
  type EntradaRescisao,
  type ResultadoRescisao,
  type SituacaoAviso,
  type TipoDesligamento,
} from './rescisao';

/** Dados comuns do cenário — tudo o que o motor recebe, menos o tipo
 * de desligamento e a situação do aviso (que são o que varia). */
export type EntradaComparador = Omit<EntradaRescisao, 'tipo' | 'aviso'>;

export type ChaveCenario = 'referencia' | 'pedido' | 'pedidoCumprido' | 'acordo';

export interface CenarioComparador {
  chave: ChaveCenario;
  rotulo: string;
  tipo: TipoDesligamento;
  aviso: SituacaoAviso;
  /** true quando é variante de outro cenário (pedido com aviso cumprido). */
  variante?: boolean;
  resultado: ResultadoRescisao;
}

export interface LinhaComparada {
  /** Chave estável da verba/desconto (alinhamento entre cenários). */
  chave: string;
  /** Rótulo exibido (o da referência, ou o do primeiro cenário que tem a linha). */
  rotulo: string;
  categoria: 'acerto' | 'descontos' | 'fgts';
  valores: Record<ChaveCenario, number>;
  /** valor do cenário − valor da referência (sem justa causa). */
  diferencas: Record<Exclude<ChaveCenario, 'referencia'>, number>;
}

export interface SinaisCenario {
  chave: ChaveCenario;
  /** Percentual da multa do FGTS sobre o saldo (0, 20 ou 40), lido do motor. */
  multaFgtsPercentual: number;
  /** Valor máximo de saque do FGTS nesta saída (saldo × fração liberada). */
  saqueFgtsMaximo: number;
  /** Fração do saldo liberada para saque (1 = integral; 0,8 = acordo; 0 = sem liberação). */
  saqueFgtsFracao: number;
  seguroDesemprego: boolean;
  sinais: string[];
}

export interface ResultadoComparador {
  cenarios: CenarioComparador[];
  /** Verbas do acerto alinhadas, na ordem em que aparecem na referência. */
  linhasAcerto: LinhaComparada[];
  linhasDescontos: LinhaComparada[];
  linhasFgts: LinhaComparada[];
  /** Diferenças dos totais contra a referência. */
  diferencasTotais: {
    totalAcerto: Record<Exclude<ChaveCenario, 'referencia'>, number>;
    totalDescontos: Record<Exclude<ChaveCenario, 'referencia'>, number>;
    totalLiquido: Record<Exclude<ChaveCenario, 'referencia'>, number>;
    totalFgts: Record<Exclude<ChaveCenario, 'referencia'>, number>;
  };
  sinais: SinaisCenario[];
}

const arred = (v: number) => Math.round(v * 100) / 100;

const DEFINICOES: { chave: ChaveCenario; rotulo: string; tipo: TipoDesligamento; aviso: SituacaoAviso; variante?: boolean }[] = [
  { chave: 'referencia', rotulo: 'Dispensa sem justa causa', tipo: 'sem-justa-causa', aviso: 'indenizado' },
  { chave: 'pedido', rotulo: 'Pedido de demissão (aviso não cumprido)', tipo: 'pedido-demissao', aviso: 'nao-cumprido' },
  { chave: 'pedidoCumprido', rotulo: 'Pedido de demissão (aviso cumprido) — variante', tipo: 'pedido-demissao', aviso: 'trabalhado', variante: true },
  { chave: 'acordo', rotulo: 'Acordo de saída (art. 484-A)', tipo: 'acordo', aviso: 'indenizado' },
];

/** Chave estável de uma linha do motor, para alinhar a mesma verba
 * entre cenários cujos rótulos variam (ex.: o aviso do acordo vem
 * rotulado "pela metade"). */
function chaveDaLinha(nome: string): string {
  const n = nome.toLowerCase();
  if (n.includes('saldo de salário')) return 'saldo-salario';
  if (n.includes('desconto do aviso')) return 'desconto-aviso';
  if (n.includes('aviso-prévio indenizado')) return 'aviso-indenizado';
  if (n.includes('13º')) return 'decimo-terceiro';
  if (n.includes('período completado pelo aviso')) return 'ferias-periodo-completado';
  if (n.includes('férias proporcionais')) return 'ferias-proporcionais';
  if (n.includes('férias vencidas')) return `ferias-vencidas:${nome}`;
  if (n.includes('inss sobre o saldo')) return 'inss-saldo';
  if (n.includes('inss sobre o 13º')) return 'inss-13';
  if (n.includes('renda sobre o saldo')) return 'irrf-saldo';
  if (n.includes('renda sobre o 13º')) return 'irrf-13';
  if (n.includes('pensão')) return 'pensao';
  if (n.includes('multa do fgts')) return 'multa-fgts';
  if (n.includes('saldo do fgts') || n.includes('depósitos do fgts')) return 'saldo-fgts';
  return `outra:${nome}`;
}

function alinhar(
  cenarios: CenarioComparador[],
  categoria: 'acerto' | 'descontos' | 'fgts',
): LinhaComparada[] {
  const ordem: string[] = [];
  const porChave = new Map<string, LinhaComparada>();
  const fonte = (c: CenarioComparador) =>
    categoria === 'acerto' ? c.resultado.linhasAcerto : categoria === 'descontos' ? c.resultado.linhasDescontos : c.resultado.linhasFgts;
  for (const cenario of cenarios) {
    for (const linha of fonte(cenario)) {
      const chave = chaveDaLinha(linha.nome);
      if (!porChave.has(chave)) {
        ordem.push(chave);
        porChave.set(chave, {
          chave,
          rotulo: linha.nome,
          categoria,
          valores: { referencia: 0, pedido: 0, pedidoCumprido: 0, acordo: 0 },
          diferencas: { pedido: 0, pedidoCumprido: 0, acordo: 0 },
        });
      }
      porChave.get(chave)!.valores[cenario.chave] = arred(porChave.get(chave)!.valores[cenario.chave] + linha.valor);
    }
  }
  for (const l of porChave.values()) {
    l.diferencas = {
      pedido: arred(l.valores.pedido - l.valores.referencia),
      pedidoCumprido: arred(l.valores.pedidoCumprido - l.valores.referencia),
      acordo: arred(l.valores.acordo - l.valores.referencia),
    };
  }
  return ordem.map((ch) => porChave.get(ch)!);
}

function sinaisDoCenario(c: CenarioComparador): SinaisCenario {
  const r = c.resultado;
  const saldo = r.linhasFgts.find((l) => chaveDaLinha(l.nome) === 'saldo-fgts')?.valor ?? 0;
  const multa = r.linhasFgts.find((l) => chaveDaLinha(l.nome) === 'multa-fgts')?.valor ?? 0;
  const multaPct = saldo > 0 ? Math.round((multa / saldo) * 100) : 0;
  // Fração de saque: lida dos sinais textuais do motor (a fonte da regra).
  const texto = r.sinais.join(' ');
  const fracao = texto.includes('até 80%') ? 0.8 : c.tipo === 'pedido-demissao' ? 0 : 1;
  return {
    chave: c.chave,
    multaFgtsPercentual: multaPct,
    saqueFgtsFracao: fracao,
    saqueFgtsMaximo: arred(saldo * fracao),
    seguroDesemprego: c.tipo === 'sem-justa-causa',
    sinais: r.sinais,
  };
}

export function compararDemissao(entrada: EntradaComparador): ResultadoComparador {
  const cenarios: CenarioComparador[] = DEFINICOES.map((d) => ({
    chave: d.chave,
    rotulo: d.rotulo,
    tipo: d.tipo,
    aviso: d.aviso,
    variante: d.variante,
    resultado: calcularRescisao({ ...entrada, tipo: d.tipo, aviso: d.aviso }),
  }));
  const por = (ch: ChaveCenario) => cenarios.find((c) => c.chave === ch)!.resultado;
  const dif = (campo: 'totalAcerto' | 'totalDescontos' | 'totalLiquido' | 'totalFgts') => ({
    pedido: arred(por('pedido')[campo] - por('referencia')[campo]),
    pedidoCumprido: arred(por('pedidoCumprido')[campo] - por('referencia')[campo]),
    acordo: arred(por('acordo')[campo] - por('referencia')[campo]),
  });
  return {
    cenarios,
    linhasAcerto: alinhar(cenarios, 'acerto'),
    linhasDescontos: alinhar(cenarios, 'descontos'),
    linhasFgts: alinhar(cenarios, 'fgts'),
    diferencasTotais: {
      totalAcerto: dif('totalAcerto'),
      totalDescontos: dif('totalDescontos'),
      totalLiquido: dif('totalLiquido'),
      totalFgts: dif('totalFgts'),
    },
    sinais: cenarios.map(sinaisDoCenario),
  };
}
