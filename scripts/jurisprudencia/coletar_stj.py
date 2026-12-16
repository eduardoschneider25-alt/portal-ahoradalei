#!/usr/bin/env python3
"""Coletor STJ — Portal de Dados Abertos (CKAN, licença CC-BY).

Fonte: conjunto "Precedentes qualificados" (Temas Repetitivos e demais
precedentes qualificados) do Portal de Dados Abertos do STJ.
Baixa os CSVs crus para o dossiê interno e grava o manifesto de coleta
(URL oficial, data/hora America/Sao_Paulo, SHA-256 de cada arquivo).

Uso: python3 coletar_stj.py [destino]   (padrão: dossiê do portal)
"""
from __future__ import annotations

import json
import sys
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).parent))
from comum import hash_arquivo  # noqa: E402

CKAN_API = "https://dadosabertos.web.stj.jus.br/api/3/action/package_show?id=precedentes-qualificados"
DATASET_URL = "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados"
UA = "Portal A Hora da Lei - coleta de fonte oficial (contato: portal@ahoradalei.com.br)"
RECURSOS_ESPERADOS = {"dicionario-temas.csv", "temas.csv", "dicionario-processos.csv", "processos.csv"}


def baixar(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=300) as resp:
        return resp.read()


def main() -> int:
    destino = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "workspace/portal/jurisprudencia/fontes/stj"
    destino.mkdir(parents=True, exist_ok=True)

    pacote = json.loads(baixar(CKAN_API))["result"]
    licenca = pacote.get("license_title") or pacote.get("license_id")
    agora = datetime.now(ZoneInfo("America/Sao_Paulo"))

    manifesto = {
        "fonte": {
            "nome": "Portal de Dados Abertos do STJ — Precedentes Qualificados",
            "urlDataset": DATASET_URL,
            "urlApi": CKAN_API,
            "licenca": licenca,
        },
        "coletadoEm": agora.isoformat(timespec="seconds"),
        "arquivos": [],
    }

    baixados: dict[str, list[dict]] = {}
    for recurso in pacote["resources"]:
        nome = (recurso.get("name") or "").strip()
        if nome.lower() not in RECURSOS_ESPERADOS:
            continue
        dados = baixar(recurso["url"])
        # Há recursos homônimos no conjunto (duas versões de temas.csv e de
        # processos.csv). Guardamos todos, com sufixo pelo id do recurso,
        # e a ingestão declara qual é o canônico.
        sufixo = recurso["id"][:8]
        nome_arquivo = nome.lower().replace(".csv", f".{sufixo}.csv")
        caminho = destino / nome_arquivo
        caminho.write_bytes(dados)
        entrada = {
            "arquivo": nome_arquivo,
            "nomeRecurso": nome,
            "idRecurso": recurso["id"],
            "url": recurso["url"],
            "bytes": len(dados),
            "sha256": hash_arquivo(caminho),
        }
        manifesto["arquivos"].append(entrada)
        baixados.setdefault(nome.lower(), []).append(entrada)
        print(f"baixado {nome_arquivo} ({len(dados)} bytes) sha256={entrada['sha256'][:16]}…")

    (destino / "manifesto-coleta.json").write_text(
        json.dumps(manifesto, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"manifesto: {destino / 'manifesto-coleta.json'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
