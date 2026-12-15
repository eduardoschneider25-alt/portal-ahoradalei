// Serviços do portal (item 19 do backlog — decisão D17 do Edu):
// as ferramentas vivem como SERVIÇOS do portal, nunca como uma
// "seção Ferramentas": entrada no menu, página própria indexável para
// cada serviço e chamadas contextuais de dentro dos conteúdos
// relacionados (artigos, vídeos e áudios).
//
// REGRA PERMANENTE (pendência P2 do caderno): nenhuma regra de cálculo
// é publicada nem executada sem a validação do Work, serviço por
// serviço. Enquanto a validação não sai, a página do serviço explica
// para que ele serve, quais dados o leitor vai precisar e deixa claro
// que o cálculo ainda não está disponível — nenhum número é calculado
// nem prometido nesta fase.

import { slugificar } from './portal';

export interface Servico {
  slug: string;
  nome: string;
  /** Título formulado como a pergunta de quem pesquisa (SEO, D19/R-A7). */
  pergunta: string;
  descricao: string;
  /** O que o serviço vai entregar quando a regra for validada. */
  entrega: string[];
  /** Dados que o leitor precisará informar (sem nenhum cálculo ainda). */
  dadosNecessarios: string[];
  /** Temas (tags slugificadas) e editorias que disparam a chamada contextual. */
  temas: string[];
  editorias: string[];
  faq: { pergunta: string; resposta: string }[];
  ordem: number;
  /** true = serviço no ar e funcionando; false = ainda em preparação ("vem aí"). */
  ativo: boolean;
}

const AVISO_VALIDACAO =
  'Este serviço está em preparação: as regras de cálculo passam pela revisão jurídica do portal antes da liberação, para que o resultado seja confiável. Enquanto isso, reunimos aqui as informações para você se preparar.';

export const SERVICOS: Servico[] = [
  {
    slug: 'calculadora-de-rescisao',
    nome: 'Calculadora de rescisão',
    pergunta: 'Quanto vou receber na rescisão do contrato de trabalho?',
    descricao:
      'Estime as verbas rescisórias do fim do contrato de trabalho: saldo de salário, aviso-prévio, 13º proporcional, férias proporcionais e vencidas e a multa do FGTS, conforme o tipo de desligamento.',
    entrega: [
      'Resumo das verbas do desligamento, item a item',
      'Separação entre valores pagos na rescisão e valores do FGTS',
      'Lista de documentos para conferir o acerto com a empresa',
    ],
    dadosNecessarios: [
      'Data de admissão e data do desligamento',
      'Salário bruto mensal',
      'Tipo de desligamento (sem justa causa, pedido de demissão, acordo, justa causa ou fim de contrato)',
      'Aviso-prévio trabalhado ou indenizado',
      'Férias vencidas ou proporcionais e saldo do FGTS, se souber',
    ],
    temas: ['rescisao', 'desligamento', 'verbas-rescisorias', 'aviso-previo', 'demissao'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A calculadora de rescisão já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
      {
        pergunta: 'O resultado da calculadora substitui a conferência do acerto?',
        resposta:
          'Não. Quando liberado, o serviço servirá como estimativa para você conferir o termo de rescisão; divergências devem ser tratadas com a empresa, o sindicato ou um advogado.',
      },
    ],
    ordem: 1,
    ativo: true,
  },
  {
    slug: 'calculadora-de-ferias',
    nome: 'Calculadora de férias + 1/3',
    pergunta: 'Quanto vou receber de férias com o terço constitucional?',
    descricao:
      'Estime o valor das férias com o adicional de 1/3, incluindo a venda de parte dos dias (abono) e os descontos, para o período completo ou fracionado.',
    entrega: [
      'Valor estimado das férias e do terço constitucional',
      'Simulação com e sem a venda de dias de férias',
      'Data limite para o pagamento antes do início do descanso',
    ],
    dadosNecessarios: [
      'Salário bruto mensal',
      'Quantidade de dias de férias',
      'Se pretende vender dias de férias (abono)',
      'Média de horas extras ou adicionais habituais, se houver',
    ],
    temas: ['ferias', 'abono-de-ferias', 'terco-de-ferias'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A calculadora de férias já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 2,
    ativo: true,
  },
  {
    slug: 'calculadora-de-decimo-terceiro',
    nome: 'Calculadora de 13º salário',
    pergunta: 'Quanto vou receber de 13º salário?',
    descricao:
      'Estime o 13º salário integral ou proporcional, com a divisão entre a primeira e a segunda parcela e os descontos da segunda parcela.',
    entrega: [
      'Valor estimado do 13º integral ou proporcional aos meses trabalhados',
      'Divisão estimada entre a primeira e a segunda parcela',
      'Prazos de pagamento de cada parcela',
    ],
    dadosNecessarios: [
      'Salário bruto mensal',
      'Data de admissão (para o cálculo proporcional)',
      'Média de comissões ou adicionais habituais, se houver',
    ],
    temas: ['decimo-terceiro', '13-salario', 'gratificacao-natalina'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A calculadora de 13º salário já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 3,
    ativo: true,
  },
  {
    slug: 'calculadora-de-fgts',
    nome: 'Calculadora de FGTS + multa',
    pergunta: 'Quanto tenho de FGTS e qual é a multa na demissão?',
    descricao:
      'Estime os depósitos mensais do FGTS ao longo do contrato e a multa rescisória conforme o tipo de desligamento, para conferir o extrato da Caixa.',
    entrega: [
      'Estimativa dos depósitos mensais e do total acumulado no contrato',
      'Estimativa da multa do FGTS conforme o tipo de desligamento',
      'Orientações para conferir o extrato oficial do FGTS',
    ],
    dadosNecessarios: [
      'Salário bruto mensal (ou a evolução dele no contrato)',
      'Data de admissão e de desligamento',
      'Tipo de desligamento',
      'Saldo atual do extrato do FGTS, se souber',
    ],
    temas: ['fgts', 'multa-do-fgts', 'saque-do-fgts'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A calculadora de FGTS já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 4,
    ativo: true,
  },
  {
    slug: 'calculadora-de-horas-extras',
    nome: 'Calculadora de horas extras',
    pergunta: 'Quanto valem as minhas horas extras?',
    descricao:
      'Estime o valor das horas extras diurnas e noturnas, em dias úteis, domingos e feriados, com o reflexo no descanso semanal remunerado.',
    entrega: [
      'Valor estimado da hora normal e de cada faixa de hora extra',
      'Total estimado das horas extras do mês',
      'Estimativa do reflexo no descanso semanal remunerado',
    ],
    dadosNecessarios: [
      'Salário bruto mensal',
      'Jornada mensal contratada',
      'Quantidade de horas extras por faixa (dia útil, domingo/feriado, noturna)',
    ],
    temas: ['horas-extras', 'jornada', 'banco-de-horas', 'dsr'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A calculadora de horas extras já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 5,
    ativo: true,
  },
  {
    slug: 'calculadora-de-adicional-noturno',
    nome: 'Calculadora de adicional noturno',
    pergunta: 'Quanto é o adicional noturno de quem trabalha à noite?',
    descricao:
      'Estime o adicional pelo trabalho noturno urbano, com a contagem da hora noturna reduzida, para conferir o holerite de quem trabalha entre a noite e a madrugada.',
    entrega: [
      'Estimativa das horas noturnas no período informado',
      'Valor estimado do adicional noturno do mês',
      'Explicação da hora noturna reduzida em linguagem simples',
    ],
    dadosNecessarios: [
      'Salário bruto mensal',
      'Horário de início e de fim da jornada noturna',
      'Quantidade de noites trabalhadas no mês',
    ],
    temas: ['adicional-noturno', 'trabalho-noturno', 'jornada'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A calculadora de adicional noturno já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 6,
    ativo: true,
  },
  {
    slug: 'calculadora-de-salario-liquido',
    nome: 'Calculadora de salário líquido',
    pergunta: 'Qual é o meu salário líquido depois dos descontos?',
    descricao:
      'Estime o salário líquido a partir do bruto, com os descontos de INSS e de imposto de renda e outros descontos informados, para entender o holerite.',
    entrega: [
      'Estimativa do desconto de INSS por faixa',
      'Estimativa do desconto de imposto de renda',
      'Salário líquido estimado e percentual total de descontos',
    ],
    dadosNecessarios: [
      'Salário bruto mensal',
      'Número de dependentes, se houver',
      'Outros descontos fixos (vale-transporte, plano de saúde, pensão), se houver',
    ],
    temas: ['salario-liquido', 'inss', 'imposto-de-renda', 'holerite', 'descontos'],
    editorias: ['trabalhista', 'carreira'],
    faq: [
      {
        pergunta: 'A calculadora de salário líquido já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 7,
    ativo: true,
  },
  {
    slug: 'calculadora-de-seguro-desemprego',
    nome: 'Calculadora de seguro-desemprego',
    pergunta: 'Quantas parcelas e qual o valor do meu seguro-desemprego?',
    descricao:
      'Estime a quantidade de parcelas e o valor do seguro-desemprego a partir dos salários e do tempo de trabalho, e saiba os prazos para pedir o benefício.',
    entrega: [
      'Estimativa da quantidade de parcelas',
      'Estimativa do valor de cada parcela',
      'Prazos e documentos para requerer o benefício',
    ],
    dadosNecessarios: [
      'Últimos salários mensais antes do desligamento',
      'Tempo de trabalho nos últimos anos',
      'Se já recebeu seguro-desemprego antes e quando',
    ],
    temas: ['seguro-desemprego', 'desemprego', 'demissao', 'desligamento'],
    editorias: ['trabalhista', 'carreira'],
    faq: [
      {
        pergunta: 'A calculadora de seguro-desemprego já está calculando?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 8,
    ativo: true,
  },
  {
    slug: 'raio-x-da-demissao',
    nome: 'Raio-X da demissão',
    pergunta: 'Fui demitido: o que eu tenho direito a receber?',
    descricao:
      'Um roteiro guiado que organiza, a partir do seu tipo de desligamento, quais verbas verificar, quais documentos guardar e quais prazos observar depois da demissão.',
    entrega: [
      'Lista personalizada de verbas para conferir no acerto',
      'Documentos que você deve receber e guardar',
      'Prazos importantes depois do desligamento',
    ],
    dadosNecessarios: [
      'Tipo de desligamento',
      'Data do desligamento e do pagamento das verbas',
      'Se recebeu o termo de rescisão e as guias do FGTS e do seguro-desemprego',
    ],
    temas: ['demissao', 'desligamento', 'rescisao', 'verbas-rescisorias'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'O Raio-X da demissão já está disponível?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 9,
    ativo: true,
  },
  {
    slug: 'comparador-demissao',
    nome: 'Pedir demissão ou esperar ser demitido?',
    pergunta: 'É melhor pedir demissão ou esperar ser demitido?',
    descricao:
      'Compare, lado a lado, o que muda nas verbas, no FGTS e no seguro-desemprego entre pedir demissão, ser demitido sem justa causa e fazer um acordo — antes de decidir.',
    entrega: [
      'Comparação das verbas em cada tipo de saída',
      'Comparação do FGTS, da multa e do seguro-desemprego em cada cenário',
      'Pontos de atenção antes de assinar qualquer acordo',
    ],
    dadosNecessarios: [
      'Salário bruto mensal',
      'Tempo de casa',
      'Saldo do FGTS, se souber',
    ],
    temas: ['pedir-demissao', 'demissao', 'acordo', 'desligamento'],
    editorias: ['trabalhista', 'carreira'],
    faq: [
      {
        pergunta: 'O comparador já está disponível?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 10,
    ativo: true,
  },
  {
    slug: 'consulta-de-prazos',
    nome: 'Consulta de prazos',
    pergunta: 'Qual é o prazo para cobrar os meus direitos?',
    descricao:
      'Consulte os prazos mais comuns depois do fim do contrato e durante o emprego — pagamento das verbas, saque do FGTS, pedido do seguro-desemprego e reclamação na Justiça do Trabalho.',
    entrega: [
      'Prazo correspondente à situação consultada',
      'Data estimada calculada a partir da data do fato',
      'O que acontece se o prazo for perdido',
    ],
    dadosNecessarios: [
      'Tipo de prazo que você quer consultar',
      'Data do fato (desligamento, pagamento ou outro marco)',
    ],
    temas: ['prazos', 'prescricao', 'seguro-desemprego', 'fgts', 'rescisao'],
    editorias: ['trabalhista'],
    faq: [
      {
        pergunta: 'A consulta de prazos já está disponível?',
        resposta: AVISO_VALIDACAO,
      },
    ],
    ordem: 11,
    ativo: true,
  },
  {
    slug: 'simulador-de-aposentadoria',
    nome: 'Simulador de aposentadoria',
    pergunta: 'Quando eu posso me aposentar — e por qual regra?',
    descricao:
      'Você informa tempo de contribuição e idade e o simulador mostra, de forma simples, as regras de transição e o caminho provável da sua aposentadoria, com a estimativa sinalizada como estimativa. É uma estimativa para planejar — a palavra final é sempre a do INSS no seu caso concreto.',
    entrega: [
      'As regras de transição explicadas em linguagem simples, sem juridiquês',
      'A estimativa do seu caminho, marcada como estimativa',
      'O passo a passo do Meu INSS para conferir o seu tempo de contribuição',
      'Um resumo para salvar ou imprimir e levar à sua decisão',
    ],
    dadosNecessarios: [
      'Sua idade e a data de nascimento',
      'Tempo de contribuição que consta do seu CNIS',
      'Se já recebe algum benefício do INSS',
    ],
    temas: ['aposentadoria', 'inss', 'previdenciario', 'cnis'],
    editorias: ['previdenciario'],
    faq: [
      { pergunta: 'Quando o simulador entra no ar?', resposta: AVISO_VALIDACAO },
      {
        pergunta: 'A estimativa substitui a análise do INSS?',
        resposta:
          'Não. O simulador estima a partir dos dados que você informa; quem concede e calcula o benefício é o INSS, caso a caso.',
      },
      {
        pergunta: 'Meus dados ficam salvos?',
        resposta:
          'Não. As simulações são feitas a partir do que você informa na hora — o portal não guarda os seus dados de simulação.',
      },
    ],
    ordem: 12,
    ativo: true,
  },
  {
    slug: 'comparador-de-propostas',
    nome: 'Comparador de propostas de emprego',
    pergunta: 'Recebi duas propostas: qual vale mais a pena?',
    descricao:
      'Você coloca as duas propostas lado a lado — salário, benefícios, jornada, distância e formato — e o comparador organiza a conta e os pontos de atenção para a decisão ser sua, com os números à vista.',
    entrega: [
      'O valor total mensal de cada proposta, benefício a benefício',
      'Os pontos de atenção de cada formato de contratação, em linguagem simples',
      'Uma tabela lado a lado para comparar sem pressa',
      'Um resumo para salvar ou imprimir',
    ],
    dadosNecessarios: [
      'Salário e benefícios de cada proposta',
      'Jornada e formato de trabalho (presencial, híbrido ou remoto)',
    ],
    temas: ['emprego', 'propostas', 'salario', 'carreira'],
    editorias: ['carreira', 'trabalhista'],
    faq: [
      { pergunta: 'Quando o comparador entra no ar?', resposta: AVISO_VALIDACAO },
      {
        pergunta: 'O comparador decide por mim?',
        resposta:
          'Não. Ele organiza os números e os pontos de atenção; a decisão é sempre sua.',
      },
    ],
    ordem: 13,
    ativo: true,
  },
  {
    slug: 'quanto-vale-a-sua-hora',
    nome: 'Quanto vale a sua hora',
    pergunta: 'Quanto vale, de verdade, uma hora do meu trabalho?',
    descricao:
      'Você informa o salário e a jornada e o serviço mostra quanto vale a sua hora — a conta que ajuda a avaliar hora extra, proposta de emprego, acordo e qualquer negociação em que o tempo entra no preço.',
    entrega: [
      'O valor da sua hora a partir do salário e da jornada informados',
      'A explicação simples de como o divisor da jornada entra na conta',
      'Um resumo para salvar ou imprimir',
    ],
    dadosNecessarios: ['Seu salário mensal', 'Sua jornada (horas por semana ou por mês)'],
    temas: ['salario', 'hora-extra', 'jornada'],
    editorias: ['trabalhista'],
    faq: [
      { pergunta: 'Quando o serviço entra no ar?', resposta: AVISO_VALIDACAO },
    ],
    ordem: 14,
    ativo: true,
  },
];

export function servicoPorSlug(slug: string): Servico | undefined {
  return SERVICOS.find((s) => s.slug === slug);
}

/** Serviços relacionados a um conteúdo (chamada contextual, item 19):
 * primeiro quem compartilha temas com o conteúdo, depois quem é da
 * mesma editoria — no máximo `limite` serviços. */
export function servicosPara(
  contexto: { tags?: string[]; editoria?: string },
  limite = 2,
): Servico[] {
  const temas = new Set((contexto.tags ?? []).map((t) => slugificar(t)));
  const pontuar = (s: Servico) => {
    let pontos = 0;
    for (const t of s.temas) if (temas.has(t)) pontos += 2;
    if (contexto.editoria && s.editorias.includes(contexto.editoria)) pontos += 1;
    return pontos;
  };
  return [...SERVICOS]
    .map((s) => ({ s, p: pontuar(s) }))
    .filter((x) => x.p > 0)
    .sort((a, b) => b.p - a.p || a.s.ordem - b.s.ordem)
    .slice(0, limite)
    .map((x) => x.s);
}

// ===== Pré-lançamento (RESGATE itens 35–39 + correção do Edu de
// 10/12 21:35): cada ferramenta tem desenho/ícone e COR próprios e
// aparece em DESTAQUE como quadradinho visual clicável — nunca como
// cartão de texto escondido em lista. A redação do benefício de
// membro fundador foi transmitida ao Jurídico em 11/12/2026 (bloco 10
// do sprint) para validação em dupla instância.
export const BENEFICIO_FUNDADOR =
  'Acesso antecipado no lançamento desta ferramenta, aviso por e-mail antes da abertura ao público e uso gratuito de todas as funções da versão de lançamento, sem prazo de validade.';

export interface VisualServico {
  /** Cor própria da ferramenta (fundo do quadradinho e detalhes). */
  cor: string;
  /** Glifo SVG premium (viewBox 0 0 24 24): formas SÓLIDAS em branco
   * (currentColor) com camada de detalhe em branco translúcido
   * (fill-opacity .45) e recortes em negativo — padrão de ícone de app,
   * nada de traço fino. Renderizado com fill, nunca com stroke. */
  icone: string;
}

export const VISUAL_SERVICOS: Record<string, VisualServico> = {
  'calculadora-de-rescisao': {
    cor: '#b3001b',
    icone: '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M7.5 2.5h9A2.5 2.5 0 0 1 19 5v14a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 19V5a2.5 2.5 0 0 1 2.5-2.5zM8 5.6h8v3.6H8z"/><g fill="#000" fill-opacity=".25"><circle cx="8.4" cy="12.4" r="1.05"/><circle cx="12" cy="12.4" r="1.05"/><circle cx="15.6" cy="12.4" r="1.05"/><circle cx="8.4" cy="15.7" r="1.05"/><circle cx="12" cy="15.7" r="1.05"/><circle cx="15.6" cy="15.7" r="1.05"/><circle cx="8.4" cy="19" r="1.05"/><circle cx="12" cy="19" r="1.05"/><circle cx="15.6" cy="19" r="1.05"/></g></g>',
  },
  'calculadora-de-ferias': {
    cor: '#e07b00',
    icone: '<g fill="currentColor" stroke="none"><g fill-opacity=".45"><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(45 12 11)"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(90 12 11)"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(135 12 11)"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(180 12 11)"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(225 12 11)"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(270 12 11)"/><rect x="11.15" y="2.2" width="1.7" height="2.6" rx=".85" transform="rotate(315 12 11)"/></g><circle cx="12" cy="11" r="4.3"/><path fill-opacity=".45" d="M1.5 19.6c2.2-1.9 4.4-1.9 6.6 0s4.4 1.9 6.6 0 4.4-1.9 6.6 0l.7.6v2.3H1.5z"/></g>',
  },
  'calculadora-de-decimo-terceiro': {
    cor: '#1e7a46',
    icone: '<g fill="currentColor" stroke="none"><g fill-opacity=".45"><path d="M11.9 7.6c-1.8.3-4.9.1-5.4-1.9-.4-1.7 1-3 2.7-2.7 1.5.3 2.5 2 2.7 4.6z"/><path d="M12.1 7.6c1.8.3 4.9.1 5.4-1.9.4-1.7-1-3-2.7-2.7-1.5.3-2.5 2-2.7 4.6z"/></g><path fill-rule="evenodd" d="M4.2 8h15.6a1.2 1.2 0 0 1 1.2 1.2v1a1.2 1.2 0 0 1-1.2 1.2H4.2A1.2 1.2 0 0 1 3 10.2v-1A1.2 1.2 0 0 1 4.2 8zM10.9 8h2.2v3.4h-2.2z"/><path fill-rule="evenodd" d="M6 11.4h12a1.4 1.4 0 0 1 1.4 1.4v6.5a1.4 1.4 0 0 1-1.4 1.4H6a1.4 1.4 0 0 1-1.4-1.4v-6.5A1.4 1.4 0 0 1 6 11.4zM10.9 11.4h2.2v9.3h-2.2z"/></g>',
  },
  'calculadora-de-fgts': {
    cor: '#0e7c86',
    icone: '<g fill="currentColor" stroke="none"><circle cx="9.8" cy="3.6" r="2.5" fill-opacity=".45"/><path d="M6 9.2 7.4 5.8l2.2 2.6c-1.2.7-2.5 1-3.6.8z"/><circle cx="11.3" cy="13.8" r="6.6"/><circle cx="17.3" cy="12.8" r="2.5"/><rect x="8.4" y="7.3" width="3.4" height="1.1" rx=".55" fill="#000" fill-opacity=".25"/><circle cx="9.8" cy="11.6" r=".95" fill="#000" fill-opacity=".3"/><circle cx="16.6" cy="12.8" r=".5" fill="#000" fill-opacity=".3"/><circle cx="18" cy="12.8" r=".5" fill="#000" fill-opacity=".3"/><rect x="7.2" y="19.4" width="2.1" height="2.2" rx=".7" fill-opacity=".45"/><rect x="13.8" y="19.4" width="2.1" height="2.2" rx=".7" fill-opacity=".45"/></g>',
  },
  'calculadora-de-horas-extras': {
    cor: '#6c3fb5',
    icone: '<g fill="currentColor" stroke="none"><circle cx="5.2" cy="4.6" r="2.5" fill-opacity=".45"/><circle cx="18.8" cy="4.6" r="2.5" fill-opacity=".45"/><path fill-rule="evenodd" d="M4.3 13.5a7.7 7.7 0 1 1 15.4 0a7.7 7.7 0 1 1-15.4 0zM6.8 13.5a5.2 5.2 0 1 1 10.4 0a5.2 5.2 0 1 1-10.4 0z"/><rect x="11.25" y="9.3" width="1.5" height="4.4" rx=".75"/><rect x="11.3" y="9.9" width="1.4" height="4.3" rx=".7" transform="rotate(118 12 13.5)"/><circle cx="12" cy="13.5" r="1.15"/><rect x="6.4" y="20.2" width="1.7" height="2.4" rx=".8" fill-opacity=".45" transform="rotate(18 7.2 21.4)"/><rect x="15.9" y="20.2" width="1.7" height="2.4" rx=".8" fill-opacity=".45" transform="rotate(-18 16.7 21.4)"/></g>',
  },
  'calculadora-de-adicional-noturno': {
    cor: '#233876',
    icone: '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M3.2 12a8.3 8.3 0 1 1 16.6 0a8.3 8.3 0 1 1-16.6 0zM8.3 8.8a6.9 6.9 0 1 1 13.8 0a6.9 6.9 0 1 1-13.8 0z"/><path d="M17.8 2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z"/><path fill-opacity=".45" d="M19.8 10.6l.5 1.4 1.4.5-1.4.5-.5 1.4-.5-1.4-1.4-.5 1.4-.5z"/></g>',
  },
  'calculadora-de-salario-liquido': {
    cor: '#0f766e',
    icone: '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M4.5 6h15a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM9.1 12.25a2.9 2.9 0 1 1 5.8 0a2.9 2.9 0 1 1-5.8 0zM5.05 9.2a.85.85 0 1 1 1.7 0a.85.85 0 1 1-1.7 0zM17.25 9.2a.85.85 0 1 1 1.7 0a.85.85 0 1 1-1.7 0zM5.05 15.3a.85.85 0 1 1 1.7 0a.85.85 0 1 1-1.7 0zM17.25 15.3a.85.85 0 1 1 1.7 0a.85.85 0 1 1-1.7 0z"/></g>',
  },
  'calculadora-de-seguro-desemprego': {
    cor: '#2563eb',
    icone: '<g fill="currentColor" stroke="none"><rect x="11.35" y="1.6" width="1.3" height="2.2" rx=".65" fill-opacity=".45"/><path d="M12 3.6c4.5 0 8.1 3.7 8.1 8.3-1.35-1.25-2.7-1.25-4.05 0-1.35-1.25-2.7-1.25-4.05 0-1.35-1.25-2.7-1.25-4.05 0-1.35-1.25-2.7-1.25-4.05 0C3.9 7.3 7.5 3.6 12 3.6z"/><path d="M11.15 11.9h1.7v6a2.6 2.6 0 0 0 5.2 0v-1.3h-1.7v1.3a.9.9 0 0 1-1.8 0z"/></g>',
  },
  'raio-x-da-demissao': {
    cor: '#b45309',
    icone: '<g fill="currentColor" stroke="none"><path fill-rule="evenodd" d="M7 2.5h10A2 2 0 0 1 19 4.5v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15A2 2 0 0 1 7 2.5zM7.6 5.4h8.8a1 1 0 0 1 1 1v11.2a1 1 0 0 1-1 1H7.6a1 1 0 0 1-1-1V6.4a1 1 0 0 1 1-1z"/><rect x="11.15" y="6.4" width="1.7" height="11.2" rx=".85"/><path d="M8.4 8c1.1.9 2.3 1.3 3.6 1.3s2.5-.4 3.6-1.3l.8 1.1c-1.3 1.1-2.8 1.6-4.4 1.6s-3.1-.5-4.4-1.6z"/><path d="M8.4 11.2c1.1.9 2.3 1.3 3.6 1.3s2.5-.4 3.6-1.3l.8 1.1c-1.3 1.1-2.8 1.6-4.4 1.6s-3.1-.5-4.4-1.6z"/><path d="M8.4 14.4c1.1.9 2.3 1.3 3.6 1.3s2.5-.4 3.6-1.3l.8 1.1c-1.3 1.1-2.8 1.6-4.4 1.6s-3.1-.5-4.4-1.6z"/></g>',
  },
  'comparador-demissao': {
    cor: '#475569',
    icone: '<g fill="currentColor" stroke="none"><circle cx="12" cy="3.9" r="1.4"/><rect x="3.2" y="5.4" width="17.6" height="1.8" rx=".9"/><path d="M11 7.2h2l.6 9.6h-3.2z"/><path d="M9.4 16.8h5.2l.9 2.4H8.5z" fill-opacity=".45"/><rect x="6.8" y="19.2" width="10.4" height="1.9" rx=".95"/><path d="M5.6 7.2 3 12.6h5.2z" fill-opacity=".45"/><path d="M18.4 7.2l-2.6 5.4h5.2z" fill-opacity=".45"/><path d="M2.4 12.6h6.4c-.5 1.9-1.7 2.9-3.2 2.9s-2.7-1-3.2-2.9z"/><path d="M15.2 12.6h6.4c-.5 1.9-1.7 2.9-3.2 2.9s-2.7-1-3.2-2.9z"/></g>',
  },
  'consulta-de-prazos': {
    cor: '#9d2449',
    icone: '<g fill="currentColor" stroke="none"><rect x="7.3" y="2.6" width="2.1" height="4.4" rx="1.05"/><rect x="14.6" y="2.6" width="2.1" height="4.4" rx="1.05"/><path fill-rule="evenodd" d="M5.8 5h12.4A1.8 1.8 0 0 1 20 6.8v12.9a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 19.7V6.8A1.8 1.8 0 0 1 5.8 5zM4 8.6h16v1.5H4zM7.4 11.8h9.2a1 1 0 0 1 1 1v5.4a1 1 0 0 1-1 1H7.4a1 1 0 0 1-1-1v-5.4a1 1 0 0 1 1-1z"/><path d="M7.6 15.9l3.2 3.2 6.1-6.2-1.3-1.2-4.8 4.9-1.9-1.9z"/></g>',
  },
  'simulador-de-aposentadoria': {
    cor: '#7a5c00',
    icone: '<g fill="currentColor" stroke="none"><rect x="5.4" y="2.5" width="13.2" height="2.1" rx="1"/><path d="M7.2 4.6h9.6c0 3.2-1.7 4.8-3.2 6.2 1.5 1.4 3.2 3 3.2 6.2H7.2c0-3.2 1.7-4.8 3.2-6.2C8.9 9.4 7.2 7.8 7.2 4.6z" fill-opacity=".45"/><rect x="11.55" y="9" width=".9" height="3.4" fill-opacity=".45"/><path d="M9.4 17h5.2c-.7-1.5-1.6-2.3-2.6-2.3s-1.9.8-2.6 2.3z"/><rect x="5.4" y="19.4" width="13.2" height="2.1" rx="1"/></g>',
  },
  'comparador-de-propostas': {
    cor: '#0e7c86',
    icone: '<g fill="currentColor" stroke="none"><rect x="9" y="3" width="12" height="16.5" rx="2" fill-opacity=".45"/><path fill-rule="evenodd" d="M5.5 5.5h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2zM6.2 10h6.6v1.7H6.2zM6.2 13.6h6.6v1.7H6.2zM6.2 17.2h4.4v1.7H6.2z"/></g>',
  },
  'quanto-vale-a-sua-hora': {
    cor: '#1e7a46',
    icone: '<g fill="currentColor" stroke="none"><rect x="10.1" y="2.8" width="3.8" height="2.1" rx="1.05"/><rect x="11.15" y="4.6" width="1.7" height="2"/><rect x="17.4" y="5.2" width="1.6" height="2.6" rx=".8" fill-opacity=".45" transform="rotate(35 18.2 6.5)"/><path fill-rule="evenodd" d="M4.7 14a7.3 7.3 0 1 1 14.6 0a7.3 7.3 0 1 1-14.6 0zM6.9 14a5.1 5.1 0 1 1 10.2 0a5.1 5.1 0 1 1-10.2 0z"/><rect x="11.25" y="10.2" width="1.5" height="4.1" rx=".75"/><rect x="11.3" y="10.6" width="1.4" height="4" rx=".7" transform="rotate(125 12 14)"/><circle cx="12" cy="14" r="1.1"/></g>',
  },
};

export function visualDoServico(slug: string): VisualServico {
  return VISUAL_SERVICOS[slug] ?? { cor: '#0a1f3d', icone: '<g fill="currentColor" stroke="none"><rect x="4" y="4" width="16" height="16" rx="4"/></g>' };
}
