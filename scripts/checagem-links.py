#!/usr/bin/env python3
"""Checagem de links externos do portal (item 13 da fila do portal).

Extrai todas as URLs externas (http/https) dos fontes em src/ e confere o
status HTTP de cada uma. Uso:

    python3 scripts/checagem-links.py [--timeout 15]

Saída: uma linha por URL (status + URL) e um resumo. Códigos 403 de
tribunais (STF/STJ/TSE) costumam ser bloqueio anti-bot para robôs, não
link morto — conferir manualmente antes de trocar. Links com 404/410/5xx
devem ser substituídos na mesma rodada (regra da casa).

Agendamento sugerido: semanal (segunda-feira), junto da manutenção do
portal; o relatório da checagem entra no backlog-portal.md.
"""
import re
import sys
import urllib.request
import urllib.error
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FONTES = [RAIZ / 'src']
PADRAO = re.compile(r'https?://[^\s"\'\)\]]+')
IGNORAR = ('ahoradodireito.com.br', 'www.w3.org', 'schema.org', 'localhost')


def coletar():
    urls = set()
    for base in FONTES:
        for arq in base.rglob('*'):
            if arq.suffix not in ('.astro', '.ts', '.md'):
                continue
            texto = arq.read_text(encoding='utf-8', errors='ignore')
            for u in PADRAO.findall(texto):
                u = u.rstrip('.,;')
                if any(i in u for i in IGNORAR):
                    continue
                if '${' in u or '{' in u:
                    continue
                urls.add(u)
    return sorted(urls)


def checar(url, timeout):
    req = urllib.request.Request(url, method='GET', headers={
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                      'AppleWebKit/537.36 (KHTML, like Gecko) '
                      'Chrome/126 Safari/537.36',
    })
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception as e:  # rede, SSL, timeout
        return f'ERRO ({type(e).__name__})'


def main():
    timeout = 15
    if '--timeout' in sys.argv:
        timeout = int(sys.argv[sys.argv.index('--timeout') + 1])
    urls = coletar()
    print(f'{len(urls)} URLs externas encontradas nos fontes.')
    mortos = []
    for u in urls:
        st = checar(u, timeout)
        print(f'{st}\t{u}')
        if st in (404, 410) or (isinstance(st, int) and st >= 500) or isinstance(st, str):
            mortos.append((st, u))
    print(f'\nResumo: {len(urls)} verificadas; {len(mortos)} com problema.')
    for st, u in mortos:
        print(f'  PROBLEMA {st}  {u}')
    return 1 if mortos else 0


if __name__ == '__main__':
    sys.exit(main())
