# Portal A Hora do Direito — código-fonte

Repositório próprio do portal **ahoradodireito.com.br** (exigência R-EQ1 do Code).
Pilha gratuita definida pelo estudo de ferramentas: **Astro** (build estático) +
**Cloudflare Pages** (hospedagem grátis, domínio próprio).

## Estrutura

- `src/pages/` — rotas do portal (hoje: página "em construção"; a home da v1 entra no item 7 do backlog)
- `src/layouts/` — moldura base (header/rodapé do programa)
- `src/content/` — Content Collections: `noticias`, `artigos`, `colunas`, `videos`, `podcasts`, `audios`
  - Esquemas em `src/content.config.ts`. Todo conteúdo nasce `rascunho: true` e
    jurídico só publica com `revisadoWork: true` (regra permanente do Edu).
- `public/assets/` — arte oficial do programa e ativos estáticos

## Desenvolvimento

```bash
npm install
npm run dev      # servidor local
npm run build    # gera dist/ (o que o Cloudflare Pages publica)
```

## Publicação (Cloudflare Pages — plano gratuito)

- Build command: `npm run build`
- Build output directory: `dist`
- Domínio: `www.ahoradodireito.com.br` (o endereço sem www redireciona para o www)
- Status: portal NO AR no domínio próprio https://www.ahoradodireito.com.br (e em https://ahoradodireito.pages.dev), com deploy de produção por Direct Upload pelo protocolo oficial (upload-token → check-missing → upload → upsert-hashes → criar deployment; script reutilizável em `~/workspace/portal/deploy-tmp/deploy.py`, após `manifest.py`). Último deployment: 6d3c8523 (item 16 do backlog, 2026-12-08).

## Regras do projeto

- Custo zero: somente a pilha gratuita.
- Conteúdo jurídico só vai ao ar com revisão do Work.
- Sigilo total: nada de bastidores ou da empresa aparece no portal.
- Fila de construção: `~/workspace/portal/backlog-portal.md`;
  caderno de decisões: `~/workspace/portal/caderno-do-portal.md`.
