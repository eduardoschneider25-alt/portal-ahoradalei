#!/usr/bin/env python3
"""Reverificação de fidelidade (plano, seção 8.1.3) — lote STJ.

Rebaixa os CSVs canônicos da fonte oficial para um diretório temporário,
reexecuta a extração/delimitação em memória, recalcula os hashes e faz o
diff item a item contra o que está gravado na coleção:
  - hash do documento-fonte (o arquivo mudou desde a coleta?);
  - hash da tese de cada item (fonte fresca x coleção);
  - corpo literal gravado no .md x hash registrado no frontmatter.
Divergência é reportada nominalmente — nunca corrigida à mão aqui; a
correção é recoletar/reingerir pela pipeline.
"""
from __future__ import annotations

import csv
import io
import json
import sys
import tempfile
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).parent))
from comum import hash_arquivo, hash_texto, limpar_campo  # noqa: E402
import ingerir_stj as ing  # noqa: E402

UA = "Portal A Hora da Lei - reverificacao de fonte oficial (contato: portal@ahoradalei.com.br)"


def baixar(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=300) as resp:
        return resp.read()


def ler_frontmatter(caminho: Path) -> tuple[dict, str]:
    texto = caminho.read_text(encoding="utf-8")
    partes = texto.split("---\n", 2)
    fm = {}
    for linha in partes[1].splitlines():
        if ": " in linha:
            chave, valor = linha.split(": ", 1)
            fm[chave.strip()] = valor.strip().strip('"')
    return fm, partes[2].strip()


def main() -> int:
    dossie = ing.DOSSIE
    lote = json.loads((dossie / f"relatorios/lote-{ing.LOTE}.json").read_text(encoding="utf-8"))
    manifesto = json.loads((dossie / "fontes/stj/manifesto-coleta.json").read_text(encoding="utf-8"))
    arq = {a["idRecurso"]: a for a in manifesto["arquivos"]}

    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        frescos = {}
        for id_rec, chave in [(ing.ID_TEMAS, "temas"), (ing.ID_PROCESSOS, "processos")]:
            destino = tmp / f"{chave}.csv"
            destino.write_bytes(baixar(arq[id_rec]["url"]))
            frescos[chave] = destino

        hash_doc_fresco = hash_arquivo(frescos["temas"])
        temas = list(csv.DictReader(io.StringIO(frescos["temas"].read_text(encoding="utf-8-sig"), newline="")))
        fonte_por_seq = {}
        for r in temas:
            if limpar_campo(r.get("tipoPrecedente")) != "Tema":
                continue
            if not limpar_campo(r.get("teseFirmada")):
                continue
            if limpar_campo(r.get("situacao")) == "Cancelado":
                continue
            if not any(m in limpar_campo(r.get("Assuntos")).upper() for m in ing.MARCADORES):
                continue
            fonte_por_seq[limpar_campo(r["sequencialPrecedente"])] = r

    resultados = []
    divergentes = []
    for item in lote["itens"]:
        slug = item["slug"]
        caminho = ing.REPO / f"src/content/jurisprudencia/{slug}.md"
        fm, corpo = ler_frontmatter(caminho)
        fresco = fonte_por_seq.get(item["sequencial"])
        checks = {
            "arquivoExiste": caminho.exists(),
            "hashCorpoConfereFrontmatter": hash_texto(corpo) == fm.get("hashTexto") == item["hashTexto"],
            "itemAindaNaFonte": fresco is not None,
            "hashFonteFrescaConfere": bool(fresco) and hash_texto(fresco["teseFirmada"]) == item["hashTexto"],
        }
        ok = all(checks.values())
        resultados.append({"slug": slug, "numero": item["numero"], "confere": ok, "checks": checks})
        if not ok:
            divergentes.append(slug)

    relatorio = {
        "lote": ing.LOTE,
        "verificadoEm": datetime.now(ZoneInfo("America/Sao_Paulo")).isoformat(timespec="seconds"),
        "metodo": "re-download da fonte oficial + reextração + SHA-256 do texto normalizado + diff item a item",
        "hashDocumentoColeta": lote["fonte"]["hashDocumentoTemas"],
        "hashDocumentoFresco": hash_doc_fresco,
        "documentoFonteMudouDesdeAColeta": hash_doc_fresco != lote["fonte"]["hashDocumentoTemas"],
        "totalItens": len(resultados),
        "conferem": sum(1 for r in resultados if r["confere"]),
        "divergentes": divergentes,
        "resultados": resultados,
    }
    saida = dossie / f"relatorios/verificacao-{ing.LOTE}.json"
    saida.write_text(json.dumps(relatorio, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"itens: {relatorio['totalItens']} | conferem: {relatorio['conferem']} | divergentes: {len(divergentes)}")
    print(f"documento-fonte mudou desde a coleta: {relatorio['documentoFonteMudouDesdeAColeta']}")
    print(f"relatorio: {saida}")
    return 0 if not divergentes else 2


if __name__ == "__main__":
    raise SystemExit(main())
