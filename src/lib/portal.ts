// Biblioteca compartilhada das seções do portal (item 8 do backlog).
// Regra permanente: só é listado conteúdo PUBLICADO e REVISADO pelo Work
// (rascunho=false e revisadoWork=true nas Content Collections). Sem
// conteúdo publicado, as seções exibem o estado vazio — nenhum conteúdo
// jurídico é inventado.
import { getCollection } from 'astro:content';
import type { ConteudoHome } from '../components/CardConteudo.astro';

export const EDITORIAS = [
  { slug: 'tribunais', rotulo: 'Tribunais', descricao: 'Decisões e julgamentos do STF, do STJ, do TST e dos tribunais do país, explicados de forma clara.' },
  { slug: 'legislativo', rotulo: 'Legislativo', descricao: 'Projetos de lei, votações e mudanças nas leis que afetam trabalhadores, consumidores e empresas.' },
  { slug: 'trabalhista', rotulo: 'Trabalhista', descricao: 'Direitos de quem trabalha: verbas rescisórias, férias, 13º salário, FGTS, horas extras e tudo o que envolve a relação de emprego.' },
  { slug: 'consumidor', rotulo: 'Consumidor', descricao: 'Direitos do consumidor em compras, contratos, cobranças, serviços e problemas com empresas.' },
  { slug: 'empresas', rotulo: 'Empresas', descricao: 'Obrigações, riscos e boas práticas trabalhistas e jurídicas para quem empreende e emprega.' },
  { slug: 'carreira', rotulo: 'Carreira', descricao: 'Mercado de trabalho, profissões, concursos e desenvolvimento na carreira jurídica e além dela.' },
  { slug: 'previdenciario', rotulo: 'Previdenciário', descricao: 'Benefícios do INSS, aposentadorias, auxílios e revisões: os direitos de quem contribuiu e de quem recebe benefício.' },
  { slug: 'gestante', rotulo: 'Gestante', descricao: 'Os direitos de quem está grávida ou acabou de ter filho: estabilidade, licença, salário-maternidade e intervalos — a editoria reúne o tema em linguagem simples.' },
  { slug: 'acidente-de-trabalho', rotulo: 'Acidente de trabalho', descricao: 'CAT, estabilidade, auxílio e o passo a passo de quem se acidentou ou adoeceu por causa do trabalho.' },
  { slug: 'trabalho-remoto', rotulo: 'Trabalho remoto', descricao: 'Jornada, ajuda de custo, ergonomia e o direito à desconexão de quem trabalha de casa ou de qualquer lugar.' },
  { slug: 'estagiarios-aprendizes', rotulo: 'Estagiários e aprendizes', descricao: 'Os direitos próprios de quem está começando: estágio, aprendizagem, bolsa, férias e limites de jornada, em linguagem direta.' },
  { slug: 'greves-negociacoes', rotulo: 'Greves e negociações', descricao: 'Greves, acordos e convenções coletivas: o que as categorias negociam e o que muda para quem trabalha.' },
  { slug: 'temporario-experiencia', rotulo: 'Temporário e experiência', descricao: 'O fim do contrato temporário e do contrato de experiência: prazos, verbas e o que conferir na saída.' },
  { slug: 'aplicativos', rotulo: 'Trabalho por aplicativo', descricao: 'Entregadores e motoristas de aplicativo: a discussão sobre vínculo, proteção e direitos de quem trabalha pelas plataformas.' },
  { slug: 'servidor-publico', rotulo: 'Servidor público', descricao: 'Os direitos de quem trabalha para o Estado: estatutários, celetistas de empresas públicas, estágio probatório, PAD e aposentadoria do servidor.' },
  { slug: 'trabalhador-rural', rotulo: 'Trabalhador rural', descricao: 'Os direitos de quem trabalha no campo: jornada, safra, moradia, aposentadoria rural e as regras próprias do trabalho rural.' },
  { slug: 'igualdade-mulher', rotulo: 'Igualdade e trabalho da mulher', descricao: 'Igualdade de salário, proteção à maternidade, combate ao assédio e os direitos das mulheres no trabalho.' },
  { slug: 'construcao-civil', rotulo: 'Construção civil', descricao: 'Os direitos de quem trabalha em obra: segurança, NR-18, jornada, alojamento e as verbas da categoria.' },
  { slug: 'saude-mental', rotulo: 'Saúde mental no trabalho', descricao: 'Adoecimento mental ligado ao trabalho: burnout, afastamento, CAT por doença psíquica e o cuidado com quem adoece trabalhando.' },
  { slug: 'offshore', rotulo: 'Trabalhador offshore', descricao: 'Os direitos de quem trabalha embarcado: escala de embarque, adicional, folgas e as regras do trabalho offshore.' },
  { slug: 'atletas', rotulo: 'Atletas profissionais', descricao: 'Os direitos de quem vive do esporte: contrato especial de trabalho desportivo, imagem, arena e as regras próprias do atleta profissional.' },
  { slug: 'frigorificos', rotulo: 'Trabalhadores de frigoríficos', descricao: 'Os direitos de quem trabalha em frigoríficos e abatedouros: frio, ritmo, pausas e a NR-36, a norma própria do setor.' },
  { slug: 'vigilantes', rotulo: 'Vigilantes e segurança', descricao: 'Os direitos de vigilantes e profissionais de segurança patrimonial: escala 12×36, adicional, porte e as regras próprias da categoria.' },
  { slug: 'saude-enfermagem', rotulo: 'Saúde e enfermagem', descricao: 'Os direitos de profissionais de saúde e enfermagem: piso da enfermagem, plantões, insalubridade e jornada.' },
  { slug: 'cuidadores', rotulo: 'Cuidadores de idosos', descricao: 'Os direitos de quem cuida de idosos: contrato doméstico, jornada, horas extras e o reconhecimento da profissão.' },
  { slug: 'familia-trabalho', rotulo: 'Família e trabalho', descricao: 'Os direitos que ligam família e trabalho: licenças, estabilidade, creche, acompanhamento de filhos e os cuidados com quem cuida.' },
  { slug: 'portuarios', rotulo: 'Trabalhadores portuários', descricao: 'Os direitos de quem trabalha nos portos: trabalho avulso, OGMO, segurança e as regras próprias do setor portuário.' },
  { slug: 'frentistas', rotulo: 'Frentistas e postos', descricao: 'Os direitos de frentistas e trabalhadores de postos de combustíveis: periculosidade, NR-20 e as regras da categoria.' },
  { slug: 'terceirizados', rotulo: 'Terceirizados', descricao: 'Os direitos de quem trabalha terceirizado: responsabilidade da tomadora, igualdade de condições e os sinais da terceirização irregular.' },
  { slug: 'aeronautas', rotulo: 'Aeronautas e tripulantes', descricao: 'Os direitos de pilotos, comissários e tripulantes: jornada de voo, limites de horas, folgas e a lei do aeronauta.' },
  { slug: 'ferroviarios', rotulo: 'Ferroviários e metroviários', descricao: 'Os direitos de ferroviários e metroviários: jornada, sobreaviso, segurança e as regras próprias do setor.' },
  { slug: 'eletricitarios', rotulo: 'Eletricitários e energia', descricao: 'Os direitos de quem trabalha com energia elétrica: NR-10, periculosidade e a segurança de quem lida com eletricidade.' },
  { slug: 'catadores', rotulo: 'Catadores e cooperativas', descricao: 'Os direitos de catadores de materiais recicláveis e do trabalho em cooperativas: reconhecimento, renda e proteção.' },
  { slug: 'bombeiros-civis', rotulo: 'Bombeiros civis e brigadistas', descricao: 'Os direitos de bombeiros civis e brigadistas: jornada, adicional, formação e as regras próprias da função.' },
] as const;

export type EditoriaSlug = (typeof EDITORIAS)[number]['slug'];

export const publicados = (e: any) => !e.data.rascunho && e.data.revisadoWork;

export function slugificar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove diacríticos (faixa U+0300–U+036F)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const paraItem =
  (tipo: ConteudoHome['tipo'], base: string) =>
  (e: any): ConteudoHome => ({
    tipo,
    titulo: e.data.titulo,
    descricao: e.data.descricao,
    href: `${base}${e.id}/`,
    data: e.data.data,
    editoria: e.data.editoria,
    duracao: e.data.duracao,
    autor: e.data.autor,
    tags: e.data.tags ?? [],
  });

const porDataDesc = (a: ConteudoHome, b: ConteudoHome) =>
  b.data.getTime() - a.data.getTime();

export async function todosConteudos(): Promise<ConteudoHome[]> {
  const [noticias, artigos, colunas, videos, podcasts, audios] = await Promise.all([
    getCollection('noticias', publicados),
    getCollection('artigos', publicados),
    getCollection('colunas', publicados),
    getCollection('videos', publicados),
    getCollection('podcasts', publicados),
    getCollection('audios', publicados),
  ]);
  return [
    ...noticias.map(paraItem('noticia', '/noticias/')),
    ...artigos.map(paraItem('artigo', '/artigos/')),
    ...colunas.map(paraItem('coluna', '/colunas/')),
    ...videos.map(paraItem('video', '/videos/')),
    ...podcasts.map(paraItem('podcast', '/podcast/')),
    ...audios.map(paraItem('audio', '/audio-do-dia/')),
  ].sort(porDataDesc);
}

export async function conteudosDaColecao(
  colecao: 'noticias' | 'artigos' | 'colunas' | 'videos' | 'podcasts' | 'audios',
  tipo: ConteudoHome['tipo'],
  base: string,
): Promise<ConteudoHome[]> {
  const entradas: any[] = await getCollection(colecao as any, publicados);
  return entradas.map(paraItem(tipo, base)).sort(porDataDesc);
}

// Relacionados de uma matéria (item 9 do backlog): primeiro quem compartilha
// temas (tags) com a matéria atual, depois quem é da mesma editoria e, por
// fim, os mais recentes do portal — nunca a própria matéria.
export async function relacionadosPara(
  atual: { href: string; editoria?: string; tags?: string[] },
  limite = 3,
): Promise<ConteudoHome[]> {
  const todos = (await todosConteudos()).filter((i) => i.href !== atual.href);
  const tagsAtuais = new Set((atual.tags ?? []).map((t) => slugificar(t)));
  const pontuar = (i: ConteudoHome) => {
    let pontos = 0;
    for (const t of i.tags ?? []) if (tagsAtuais.has(slugificar(t))) pontos += 2;
    if (atual.editoria && i.editoria === atual.editoria) pontos += 1;
    return pontos;
  };
  return todos
    .map((i) => ({ i, p: pontuar(i) }))
    .sort((a, b) => b.p - a.p || b.i.data.getTime() - a.i.data.getTime())
    .slice(0, limite)
    .map((x) => x.i);
}

// Cadeia de conteúdo encadeado (item 25 do backlog): a partir de uma
// matéria, monta a sequência do MESMO tema em outros formatos —
// texto → vídeo → podcast → áudio do dia — para o leitor continuar no
// tema trocando de formato (cadeia de cliques interna). Só entra na
// cadeia quem compartilha tema (tag) ou editoria com a matéria atual;
// formato sem parente no tema é pulado, nunca preenchido com conteúdo
// sem relação. O passo final "guia do tema" (página da tag) é montado
// pelo componente a partir das tags da matéria.
export interface PassoCadeia {
  acao: string;
  item: ConteudoHome;
}

const GRUPOS_CADEIA: { tipos: ConteudoHome['tipo'][]; acao: string }[] = [
  { tipos: ['noticia', 'artigo', 'coluna'], acao: 'Leia' },
  { tipos: ['video'], acao: 'Assista' },
  { tipos: ['podcast'], acao: 'Ouça o podcast' },
  { tipos: ['audio'], acao: 'Ouça o áudio do dia' },
];

export async function cadeiaDoTema(
  atual: { href: string; tipo: ConteudoHome['tipo']; editoria?: string; tags?: string[] },
): Promise<PassoCadeia[]> {
  const todos = (await todosConteudos()).filter((i) => i.href !== atual.href);
  const tagsAtuais = new Set((atual.tags ?? []).map((t) => slugificar(t)));
  const pontuar = (i: ConteudoHome) => {
    let pontos = 0;
    for (const t of i.tags ?? []) if (tagsAtuais.has(slugificar(t))) pontos += 2;
    if (atual.editoria && i.editoria === atual.editoria) pontos += 1;
    return pontos;
  };
  const grupoAtual = GRUPOS_CADEIA.findIndex((g) => g.tipos.includes(atual.tipo));
  const passos: PassoCadeia[] = [];
  GRUPOS_CADEIA.forEach((grupo, idx) => {
    if (idx === grupoAtual) return;
    const candidato = todos
      .filter((i) => grupo.tipos.includes(i.tipo))
      .map((i) => ({ i, p: pontuar(i) }))
      .filter((x) => x.p > 0)
      .sort((a, b) => b.p - a.p || b.i.data.getTime() - a.i.data.getTime())[0];
    if (candidato) passos.push({ acao: grupo.acao, item: candidato.i });
  });
  return passos;
}

// "Mais lidas" das matérias (item 9): sem medição de audiência (item 12),
// usa as publicações mais recentes como ordem provisória, como na home.
export async function maisLidasPortal(limite = 5): Promise<ConteudoHome[]> {
  return (await todosConteudos()).slice(0, limite);
}

export function todasTags(itens: ConteudoHome[]): { tag: string; slug: string; total: number }[] {
  const mapa = new Map<string, { tag: string; slug: string; total: number }>();
  for (const item of itens) {
    for (const tag of item.tags ?? []) {
      const slug = slugificar(tag);
      const atual = mapa.get(slug);
      if (atual) atual.total += 1;
      else mapa.set(slug, { tag, slug, total: 1 });
    }
  }
  return [...mapa.values()].sort((a, b) => a.tag.localeCompare(b.tag, 'pt-BR'));
}

export function todosAutores(itens: ConteudoHome[]): { nome: string; slug: string; total: number }[] {
  const mapa = new Map<string, { nome: string; slug: string; total: number }>();
  for (const item of itens) {
    if (!item.autor) continue;
    const slug = slugificar(item.autor);
    const atual = mapa.get(slug);
    if (atual) atual.total += 1;
    else mapa.set(slug, { nome: item.autor, slug, total: 1 });
  }
  return [...mapa.values()].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}

// Perfis completos de autor (item 10 do backlog — perfis que ranqueiam,
// lição do Jusbrasil, R-A7). Só entram dados profissionais públicos e
// confirmados do autor; autores sem perfil conhecido usam a apresentação
// gerada a partir do conteúdo publicado, sem dado inventado.
export interface PerfilAutor {
  nome: string;
  slug: string;
  cargo: string;
  credencial?: string;
  bio: string[];
  especialidades: string[];
  redes?: { rotulo: string; href: string }[];
}

export const PERFIS_AUTORES: Record<string, PerfilAutor> = {
  'edu-schneider': {
    nome: 'Edu Schneider',
    slug: 'edu-schneider',
    cargo: 'Advogado trabalhista e apresentador do programa A Hora da Lei',
    credencial: 'OAB/SP 307.082',
    bio: [
      'Edu Schneider é advogado em São Paulo, com pós-graduação em Direito e Processo do Trabalho pela Universidade Presbiteriana Mackenzie, e apresentador do programa A Hora da Lei.',
      'No portal, assina artigos, colunas, vídeos, podcasts e áudios que explicam direitos de trabalhadores, consumidores e empresas em linguagem clara, sempre a partir da lei e das decisões dos tribunais.',
    ],
    especialidades: ['Direito do Trabalho', 'Direito Processual do Trabalho', 'Verbas rescisórias', 'FGTS e 13º salário'],
    redes: [
      { rotulo: 'Instagram — @eduschneidersp', href: 'https://www.instagram.com/eduschneidersp' },
      { rotulo: 'YouTube — @ahoradodireito', href: 'https://www.youtube.com/@ahoradodireito' },
      { rotulo: 'TikTok — @ahoradodireito', href: 'https://www.tiktok.com/@ahoradodireito' },
      { rotulo: 'X — @ahoradodireito', href: 'https://x.com/ahoradodireito' },
    ],
  },
};

export function perfilAutor(nome: string): PerfilAutor {
  const slug = slugificar(nome);
  const conhecido = PERFIS_AUTORES[slug];
  if (conhecido) return conhecido;
  return {
    nome,
    slug,
    cargo: 'Autor do portal A Hora da Lei',
    bio: [`Conteúdos de ${nome} publicados no portal A Hora da Lei.`],
    especialidades: [],
  };
}
