// Sitemap do portal (item 24 do backlog — infraestrutura de SEO).
// Gerado no build a partir das rotas fixas, das editorias, dos serviços
// e SOMENTE do conteúdo publicado e revisado pelo Work (mesma regra de
// portal.ts: rascunho=false + revisadoWork=true). Tags e autores entram
// a partir do conteúdo publicado — sem conteúdo, nenhuma URL inventada.
import type { APIRoute } from 'astro';
import { EDITORIAS, todosConteudos, todasTags, todosAutores } from '../lib/portal';
import { SERVICOS } from '../lib/servicos';

const ROTAS_FIXAS: { caminho: string; prioridade: string; frequencia: string }[] = [
  { caminho: '/', prioridade: '1.0', frequencia: 'daily' },
  { caminho: '/noticias/', prioridade: '0.9', frequencia: 'daily' },
  { caminho: '/ao-vivo/', prioridade: '0.9', frequencia: 'daily' },
  { caminho: '/servicos/', prioridade: '0.9', frequencia: 'weekly' },
  { caminho: '/artigos/', prioridade: '0.8', frequencia: 'weekly' },
  { caminho: '/colunas/', prioridade: '0.8', frequencia: 'weekly' },
  { caminho: '/videos/', prioridade: '0.8', frequencia: 'weekly' },
  { caminho: '/entrevistas/', prioridade: '0.7', frequencia: 'weekly' },
  { caminho: '/podcast/', prioridade: '0.8', frequencia: 'weekly' },
  { caminho: '/audio-do-dia/', prioridade: '0.8', frequencia: 'daily' },
  { caminho: '/autores/', prioridade: '0.6', frequencia: 'weekly' },
  { caminho: '/topicos/', prioridade: '0.6', frequencia: 'weekly' },
  { caminho: '/sobre/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/contato/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/privacidade/', prioridade: '0.3', frequencia: 'yearly' },
  { caminho: '/anuncie/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/entenda-seu-direito/', prioridade: '0.8', frequencia: 'weekly' },
  { caminho: '/dossie/escala-6x1/', prioridade: '0.8', frequencia: 'weekly' },
  { caminho: '/semana-do-tema/', prioridade: '0.7', frequencia: 'weekly' },
  { caminho: '/agenda-julgamentos/', prioridade: '0.7', frequencia: 'weekly' },
  { caminho: '/calendario-de-direitos/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/jornadas/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/direitos-por-profissao/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/glossario/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/modelos/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/mito-ou-verdade/', prioridade: '0.6', frequencia: 'weekly' },
  { caminho: '/minicurso/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/termometro/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/noticia-comentada/', prioridade: '0.6', frequencia: 'weekly' },
  { caminho: '/sao-paulo/', prioridade: '0.7', frequencia: 'weekly' },
  { caminho: '/quiz/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/pergunta-do-leitor/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/imprensa/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/republicacao/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/transmissoes-comentadas/', prioridade: '0.6', frequencia: 'weekly' },
  { caminho: '/biblioteca-de-decisoes/', prioridade: '0.7', frequencia: 'weekly' },
  { caminho: '/mapa-ajuda-gratuita-sp/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/beneficios-do-governo/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/como-denunciar/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/especial/', prioridade: '0.7', frequencia: 'weekly' },
  { caminho: '/direitos-natal-ano-novo/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/tabelas/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/historias/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/kit-sindicatos/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/empregador/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/area-do-visitante/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/fui-demitido/', prioridade: '0.8', frequencia: 'monthly' },
  { caminho: '/comparador-clt-pj/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/perguntas-frequentes/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/guia-completo/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/indique/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/parceiros/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/pauta-aberta/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/encontre-seu-sindicato/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/linha-do-tempo-das-leis/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/guias-en-espanol/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/leitura-facil/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/sumulas/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/documentos-do-trabalhador/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/servicos-oficiais/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/depois-da-demissao/', prioridade: '0.7', frequencia: 'monthly' },
  { caminho: '/cursos-gratuitos/', prioridade: '0.5', frequencia: 'monthly' },
  { caminho: '/clt-sem-juridiques/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/pericia-do-inss/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/feriados-e-o-trabalho/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/edicoes-regionais/', prioridade: '0.4', frequencia: 'monthly' },
  { caminho: '/assistente-de-duvidas/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/nrs/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/quanto-dura-um-processo/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/sua-primeira-audiencia/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/seus-direitos-na-contratacao/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/trabalho-intermitente/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/erros-que-fazem-perder-direitos/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/licencas-e-faltas/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/parceiros/boletim-radios/', prioridade: '0.3', frequencia: 'monthly' },
  { caminho: '/trabalhista/para-que-serve-o-sindicato/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/equiparacao-salarial/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/aposentadoria-especial/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/estagiarios-aprendizes/trabalho-do-adolescente/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/tribunais/como-ler-uma-decisao/', prioridade: '0.6', frequencia: 'monthly' },  { caminho: '/trabalhista/acompanhe-seu-processo/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/descontos-no-salario/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/vida-salario-minimo/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/tribunais/como-funciona-a-justica-do-trabalho/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/assedio-sexual/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/aposentado-que-trabalha/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/cartas-do-inss/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/quanto-custa-um-processo/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/aposentadoria-do-professor/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/mapa-das-estabilidades/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/justa-causa/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/advertencia-e-suspensao/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/aposentadoria-hibrida/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/audiencia-por-video/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/gorjeta-e-taxa-de-servico/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/como-guardar-provas/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/aposentadoria-pcd/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/mei-e-a-previdencia/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/tribunais/trts-do-brasil/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/seguro-de-vida-do-emprego/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/execucao-trabalhista/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/regras-de-transicao/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/imposto-de-renda-verbas/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/trabalhar-na-eleicao/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/acordo-extrajudicial-855b/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/ppp-sem-juridiques/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/recurso-no-inss/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/contrato-tempo-parcial/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/transferencia-de-cidade/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/ler-dort/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/previdenciario/seguro-defeso/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/quando-a-empresa-quebra/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/aviso-previo/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/tribunais/mutiroes-de-conciliacao/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/discriminacao-no-trabalho/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/tribunais/conciliacao-cejusc/', prioridade: '0.6', frequencia: 'monthly' },
  { caminho: '/trabalhista/salario-por-fora/', prioridade: '0.6', frequencia: 'monthly' },
];

function escaparXml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL('https://www.ahoradodireito.com.br')).toString().replace(/\/$/, '');
  const urls = new Map<string, { prioridade: string; frequencia: string; lastmod?: string }>();
  const adicionar = (caminho: string, prioridade: string, frequencia: string, lastmod?: Date) => {
    if (!urls.has(caminho)) {
      urls.set(caminho, {
        prioridade,
        frequencia,
        lastmod: lastmod ? lastmod.toISOString().slice(0, 10) : undefined,
      });
    }
  };

  for (const rota of ROTAS_FIXAS) adicionar(rota.caminho, rota.prioridade, rota.frequencia);
  for (const editoria of EDITORIAS) adicionar(`/${editoria.slug}/`, '0.8', 'daily');
  for (const servico of SERVICOS) adicionar(`/servicos/${servico.slug}/`, '0.8', 'weekly');

  const conteudos = await todosConteudos();
  for (const item of conteudos) adicionar(item.href, '0.7', 'weekly', item.data);
  for (const { slug } of todasTags(conteudos)) adicionar(`/tags/${slug}/`, '0.5', 'weekly');
  for (const { slug } of todosAutores(conteudos)) adicionar(`/autores/${slug}/`, '0.6', 'weekly');
  // Perfil permanente do apresentador (item 10), mesmo sem conteúdo ainda.
  adicionar('/autores/edu-schneider/', '0.6', 'weekly');

  const linhas = [...urls.entries()].map(([caminho, meta]) => {
    const lastmod = meta.lastmod ? `\n    <lastmod>${meta.lastmod}</lastmod>` : '';
    return `  <url>\n    <loc>${escaparXml(base + caminho)}</loc>${lastmod}\n    <changefreq>${meta.frequencia}</changefreq>\n    <priority>${meta.prioridade}</priority>\n  </url>`;
  });

  const corpo = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${linhas.join('\n')}\n</urlset>\n`;

  return new Response(corpo, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
