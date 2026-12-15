// Portal A Hora da Lei — configuração do Astro
// Pilha gratuita: Astro (build estático) + Cloudflare Pages.
// Domínio oficial COM www (decisão do Edu): https://www.ahoradodireito.com.br
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://www.ahoradodireito.com.br',
  output: 'static',
  build: {
    format: 'directory',
  },
});
