// _worker.js do portal (Cloudflare Pages, modo avançado) — item 13 do
// backlog (correção 2026-12-09, rodada 18:30).
//
// Única rota dinâmica: GET /api/ao-vivo/live?channel=<UC…>
// Resolve, NO SERVIDOR, o vídeo ao vivo atual do canal oficial de um
// tribunal: busca a página /live do canal no YouTube, extrai o ID do
// vídeo do link canonical e confirma a transmissão pelo marcador
// "isLive":true da própria página. Devolve JSON {live, videoId}.
//
// Por quê: o embed genérico live_stream?channel=<ID> respondeu Erro 153
// ("Erro de configuração do player de vídeo") nos canais de STF e STJ
// no teste de 2026-12-09 16:35, enquanto o embed do VÍDEO específico é
// oferecido normalmente pelo YouTube. A página /ao-vivo passou a
// incorporar o vídeo específico resolvido aqui; sem esta rota (ou sem
// live no canal), ela cai nos estados próprios já existentes.
//
// Todas as demais rotas são servidas pelos ativos estáticos do Pages
// (env.ASSETS) — comportamento idêntico ao site sem worker.
// Nenhuma chave de API é usada (a página /live é pública).
//
// CORREÇÃO 2026-12-13 (502 intermitente — item 11 do backlog):
// causa raiz = a consulta ao YouTube a partir dos IPs de saída do
// Cloudflare falha de forma TRANSITÓRIA (não-200 ou exceção) numa
// parcela das leituras — o backlog registrou o padrão dezenas de vezes
// em 10–11/12: "502 transitório na primeira leitura, normalizado na
// reconferência segundos depois", em STF, STJ e TSE alternadamente. O
// código antigo convertia QUALQUER falha de tentativa única em 502
// definitivo, sem repetir a consulta. Correção: (1) até 3 tentativas
// com espera crescente; (2) esgotadas as tentativas, a rota responde
// 200 com {live:false, erro} (cache curto) — "não deu para confirmar"
// NÃO é erro do portal: a página /ao-vivo já trata live:false com o
// estado próprio e nova tentativa a cada 60s. A rota não devolve mais
// 502. Mesmo tratamento na rota /ultima.

function jsonResposta(corpo, status, maxAge) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': maxAge > 0 ? `public, max-age=${maxAge}` : 'no-store',
    },
  });
}

const CABECALHOS_YOUTUBE = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/120.0 Safari/537.36',
  'Accept-Language': 'pt-BR,pt;q=0.9',
};

// Busca uma página pública do YouTube com repetição: a falha transitória
// (ver cabeçalho) costuma se normalizar em segundos. Devolve
// { html, urlFinal } na primeira resposta 200, ou { erro } ao esgotar.
async function buscarPaginaYouTube(url) {
  let ultimoErro = 'falha na consulta';
  for (let tentativa = 0; tentativa < 3; tentativa++) {
    if (tentativa > 0) {
      await new Promise((r) => setTimeout(r, tentativa === 1 ? 400 : 1200));
    }
    try {
      const res = await fetch(url, {
        headers: CABECALHOS_YOUTUBE,
        redirect: 'follow',
      });
      if (res.ok) {
        return { html: await res.text(), urlFinal: res.url || url };
      }
      ultimoErro = `youtube ${res.status}`;
    } catch (e) {
      ultimoErro = 'falha na consulta';
    }
  }
  return { erro: ultimoErro };
}

async function resolverLive(channel) {
  if (!/^UC[\w-]{20,}$/.test(channel)) {
    return jsonResposta({ live: false, erro: 'canal invalido' }, 400, 0);
  }
  const pagina = await buscarPaginaYouTube(
    `https://www.youtube.com/channel/${channel}/live`,
  );
  if (pagina.erro) {
    // Degradação graciosa: sem confirmação NÃO é 502 (correção 2026-12-13).
    return jsonResposta({ live: false, erro: pagina.erro }, 200, 15);
  }
  const html = pagina.html;
  const canonical =
    /rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{6,})"/.exec(html);
  // Reserva: quando o YouTube redireciona /live direto para o watch do
  // vídeo ao vivo, a URL final carrega o ID mesmo sem canonical no HTML.
  const daUrlFinal = /[?&]v=([\w-]{6,})/.exec(pagina.urlFinal || '');
  const videoId = canonical ? canonical[1] : daUrlFinal ? daUrlFinal[1] : null;
  const aoVivo = html.includes('"isLive":true');
  if (videoId && aoVivo) {
    return jsonResposta({ live: true, videoId }, 200, 30);
  }
  return jsonResposta({ live: false }, 200, 30);
}

// Fallback do ao vivo (RESGATE item 25; sprint 2026-12-11): sessão fora
// do ar toca a ÚLTIMA sessão disponível daquele órgão, COM A DATA.
// Rota: GET /api/ao-vivo/ultima?channel=<UC…> — busca a página pública
// /streams do canal, extrai o vídeo mais recente (ID, título e o texto
// de data/publicação que o próprio YouTube exibe) e devolve
// {encontrada, videoId, titulo, dataTexto}. Sem chave de API.
async function resolverUltima(channel) {
  if (!/^UC[\w-]{20,}$/.test(channel)) {
    return jsonResposta({ encontrada: false, erro: 'canal invalido' }, 400, 0);
  }
  const pagina = await buscarPaginaYouTube(
    `https://www.youtube.com/channel/${channel}/streams`,
  );
  if (pagina.erro) {
    // Mesmo tratamento da rota /live: nada de 502 (correção 2026-12-13).
    return jsonResposta({ encontrada: false, erro: pagina.erro }, 200, 30);
  }
  const html = pagina.html;
  // Layout atual do YouTube (lockupViewModel, conferido ao vivo em
  // 2026-12-11 no canal do STF): o 1º item da grade /streams traz
  // "contentId":"<ID>" e, no mesmo bloco, o título em
  // "title":{"content":"…"} e as linhas de metadados (visualizações
  // e data — ex.: "há 1 dia") em "text":{"content":"…"}.
  const mVideo =
    /"contentId":"([\w-]{11})"/.exec(html) ||
    /"videoId":"([\w-]{11})"/.exec(html);
  if (!mVideo) return jsonResposta({ encontrada: false }, 200, 60);
  const trecho = html.slice(mVideo.index, mVideo.index + 30000);
  const mTitulo =
    /"title":\{"content":"([^"]+)"/.exec(trecho) ||
    /"title":\{"runs":\[\{"text":"([^"]+)"/.exec(trecho);
  let dataTexto = '';
  const mPub = /"publishedTimeText":\{"simpleText":"([^"]+)"/.exec(trecho);
  if (mPub) {
    dataTexto = mPub[1];
  } else {
    const partes = [...trecho.matchAll(/"text":\{"content":"([^"]+)"/g)].map((x) => x[1]);
    dataTexto =
      partes.find((p) => /há\s|Streamed|Transmitido|\d{1,2} de /.test(p)) || '';
  }
  const mData = dataTexto ? [null, dataTexto] : null;
  return jsonResposta(
    {
      encontrada: true,
      videoId: mVideo[1],
      titulo: mTitulo ? mTitulo[1] : '',
      dataTexto: mData ? mData[1] : '',
    },
    200,
    300,
  );
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ao-vivo/live' && request.method === 'GET') {
      return resolverLive(url.searchParams.get('channel') || '');
    }
    if (url.pathname === '/api/ao-vivo/ultima' && request.method === 'GET') {
      return resolverUltima(url.searchParams.get('channel') || '');
    }
    // Sitemap por domínio (correção 13/12/2026): o build é único e o
    // sitemap nasce com o domínio canônico do astro.config; como os dois
    // domínios servem o MESMO portal, reescrevemos os <loc> para o host
    // de quem pediu — assim o Google aceita o sitemap nas duas
    // propriedades do Search Console (antes: 166 erros "URL não
    // permitido" na propriedade ahoradalei.com.br).
    if (/^\/sitemap[^/]*\.xml$/.test(url.pathname)) {
      const res = await env.ASSETS.fetch(request);
      if (res.ok) {
        const host = url.host;
        let xml = await res.text();
        xml = xml
          .replaceAll('https://www.ahoradodireito.com.br', `https://${host}`)
          .replaceAll('https://ahoradodireito.com.br', `https://${host}`)
          .replaceAll('https://www.ahoradalei.com.br', `https://${host}`)
          .replaceAll('https://ahoradalei.com.br', `https://${host}`);
        return new Response(xml, {
          status: 200,
          headers: {
            'content-type': 'application/xml; charset=utf-8',
            'cache-control': 'public, max-age=300',
          },
        });
      }
      return res;
    }
    return env.ASSETS.fetch(request);
  },
};
