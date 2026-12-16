#!/usr/bin/env python3
"""Adaptadores de coleta TST e STF — tentativa real + registro de bloqueio.

Estado em 13/12/2026 (verificado por esta rotina):
- TST (www.tst.jus.br/sumulas e /orientacoes-jurisprudenciais): o portal
  responde HTTP 202 com página de desafio JavaScript do AWS WAF
  (awsWafCookie) — não há conteúdo server-rendered acessível a coletor
  HTTP programático. A coleta desta fonte exige sessão de navegador ou
  convênio (Via B do plano). O repositório oficial Juslaboris (DSpace,
  OAI-PMH ativo) não possui coleção de súmulas/OJs localizada.
- STF temas de RG (portal.stf.jus.br/jurisprudenciaRepercussao): o
  formulário responde, mas a listagem (listarProcesso.asp) devolve
  HTTP 405 ao POST programático e 403 intermitente; a nova pesquisa de
  jurisprudência do STF é servida por API de agregador privado
  (Digesto), que o plano veda como fonte (seção 6.4). Sem canal oficial
  programático íntegro hoje.

Cada tentativa grava/atualiza o registro em
jurisprudencia/registro-fontes-bloqueadas.json (dossiê do portal).
NENHUM item destas fontes entra na coleção enquanto o bloqueio persistir
(plano, seção 8.5.3: sem fonte oficial verificável, não entra).
"""
from __future__ import annotations

import json
import urllib.request
import urllib.error
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

DOSSIE = Path.home() / "workspace/portal/jurisprudencia"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"


def tentar(url: str, metodo: str = "GET", dados: bytes | None = None) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": UA}, method=metodo, data=dados)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            corpo = resp.read()
            return {"url": url, "status": resp.status, "bytes": len(corpo),
                    "desafioWaf": b"awsWaf" in corpo}
    except urllib.error.HTTPError as e:
        return {"url": url, "status": e.code, "bytes": 0, "desafioWaf": False}
    except Exception as e:  # rede/timeout
        return {"url": url, "status": None, "bytes": 0, "erro": str(e)}


def main() -> int:
    agora = datetime.now(ZoneInfo("America/Sao_Paulo")).isoformat(timespec="seconds")
    registro = {
        "atualizadoEm": agora,
        "fontes": [
            {
                "tribunal": "TST",
                "conjunto": "Súmulas e Orientações Jurisprudenciais (páginas oficiais)",
                "tentativas": [
                    tentar("https://www.tst.jus.br/sumulas"),
                    tentar("https://www.tst.jus.br/orientacoes-jurisprudenciais"),
                    tentar("https://juslaboris.tst.jus.br/oai/request?verb=Identify"),
                ],
                "diagnostico": "Portal www.tst.jus.br atrás de desafio JavaScript AWS WAF (HTTP 202, awsWafCookie): sem conteúdo acessível a coletor programático. Juslaboris responde via OAI-PMH, mas sem coleção de súmulas/OJs localizada.",
                "proximoPasso": "Sessão de navegador assistida ou convênio/canal estruturado (Via B do plano); reexecutar este adaptador a cada onda.",
                "itensIngeridos": 0,
            },
            {
                "tribunal": "STF",
                "conjunto": "Temas de Repercussão Geral trabalhistas (páginas oficiais)",
                "tentativas": [
                    tentar("https://portal.stf.jus.br/jurisprudenciaRepercussao/pesquisarProcesso.asp"),
                    tentar("https://portal.stf.jus.br/jurisprudenciaRepercussao/listarProcesso.asp",
                           metodo="POST", dados=b"numeroTemaInicial=725&numeroTemaFinal=725"),
                ],
                "diagnostico": "Sistema legado ASP: formulário acessível, listagem bloqueia POST programático (HTTP 405) e responde 403 intermitente. A pesquisa nova do STF usa API de agregador privado (Digesto), vedada como fonte pelo plano (seção 6.4).",
                "proximoPasso": "Definir com a dupla (pergunta J2 do plano) o canal oficial utilizável; reexecutar a cada onda.",
                "itensIngeridos": 0,
            },
        ],
    }
    DOSSIE.mkdir(parents=True, exist_ok=True)
    saida = DOSSIE / "registro-fontes-bloqueadas.json"
    saida.write_text(json.dumps(registro, ensure_ascii=False, indent=2), encoding="utf-8")
    for f in registro["fontes"]:
        print(f["tribunal"], "->", [(t["status"], t["bytes"]) for t in f["tentativas"]])
    print(f"registro: {saida}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
