#!/usr/bin/env python3
"""Ingestão STJ — Precedentes Qualificados -> coleção `jurisprudencia`.

Delimitação do núcleo (recorte editorial NOSSO, registrado no relatório;
os textos são sempre literais da fonte):
  - tipoPrecedente == "Tema" (rótulo do conjunto para Tema Repetitivo);
  - teseFirmada não vazia;
  - situacao != "Cancelado";
  - Assuntos (TPU, como consta da fonte) contendo ao menos um marcador da
    interface trabalhista do STJ definida no plano (seção 1.4):
    DIREITO PREVIDENCIÁRIO, CONTRIBUIÇÕES PREVIDENCIÁRIAS ou FGTS.

Validações formais (plano, seção 8.3, adaptadas a temas): campos mínimos,
datas coerentes, órgão julgador reconhecido, situação mapeável, processo
paradigma (leading case) presente com relator. Quem falha vai para a
quarentena do relatório — não entra na coleção.

Saída: um .md por item em src/content/jurisprudencia/ (frontmatter com o
bloco de proveniência da seção 3.2 do plano; corpo = tese literal) +
manifesto do lote em relatorios/.
"""
from __future__ import annotations

import csv
import json
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

sys.path.insert(0, str(Path(__file__).parent))
from comum import hash_texto, limpar_campo, normalizar_texto  # noqa: E402

REPO = Path.home() / "workspace/portal/repo"
DOSSIE = Path.home() / "workspace/portal/jurisprudencia"
LOTE = "STJ-2026-12-13-L1"
# Recursos canônicos do conjunto (há homônimos; estes são os declarados).
ID_TEMAS = "df29da13-7d6b-41ba-ad96-cd1a5bbd191c"
ID_PROCESSOS = "7ed21202-0049-4fcb-aa7c-48d810d3c499"

MARCADORES = ["DIREITO PREVIDENCIÁRIO", "CONTRIBUIÇÕES PREVIDENCIÁRIAS", "FGTS"]
ORGAOS = {
    "S1": "Primeira Seção",
    "S2": "Segunda Seção",
    "S3": "Terceira Seção",
    "CE": "Corte Especial",
    "T1": "Primeira Turma", "T2": "Segunda Turma", "T3": "Terceira Turma",
    "T4": "Quarta Turma", "T5": "Quinta Turma", "T6": "Sexta Turma",
}
SITUACAO_MAP = {
    "Trânsito em Julgado": "vigente",
    "Acórdão Publicado": "vigente",
    "Acórdão Publicado - RE Pendente": "vigente",
    "Revisado": "alterado",
    "Cancelado": "cancelado",
}
FONTE_NOME = "Portal de Dados Abertos do STJ — Precedentes Qualificados (licença CC-BY)"
FONTE_URL = "https://dadosabertos.web.stj.jus.br/dataset/precedentes-qualificados"


def yaml_str(valor) -> str:
    return json.dumps(str(valor), ensure_ascii=False)


def data_iso(valor: str) -> str:
    v = limpar_campo(valor)
    return v[:10] if len(v) >= 10 else v


def main() -> int:
    fontes = DOSSIE / "fontes/stj"
    manifesto = json.loads((fontes / "manifesto-coleta.json").read_text(encoding="utf-8"))
    coletado_em = manifesto["coletadoEm"]
    arq = {a["idRecurso"]: a for a in manifesto["arquivos"]}
    if ID_TEMAS not in arq or ID_PROCESSOS not in arq:
        print("ERRO: recursos canônicos ausentes no manifesto de coleta", file=sys.stderr)
        return 1
    hash_documento = arq[ID_TEMAS]["sha256"]

    with open(fontes / arq[ID_TEMAS]["arquivo"], encoding="utf-8-sig", newline="") as f:
        temas = list(csv.DictReader(f))
    with open(fontes / arq[ID_PROCESSOS]["arquivo"], encoding="utf-8-sig", newline="") as f:
        processos = list(csv.DictReader(f))

    leading = {}
    for p in processos:
        marca = limpar_campo(p.get("leadingCase")).upper()
        if marca.startswith("S") or marca in ("TRUE", "1"):
            leading[limpar_campo(p["sequencialPrecedente"])] = p

    agora = datetime.now(ZoneInfo("America/Sao_Paulo")).isoformat(timespec="seconds")
    quarentena: list[dict] = []
    vistos: dict[str, dict] = {}
    duplicados_identicos = 0

    candidatos = []
    for r in temas:
        if limpar_campo(r.get("tipoPrecedente")) != "Tema":
            continue
        if not limpar_campo(r.get("teseFirmada")):
            continue
        if limpar_campo(r.get("situacao")) == "Cancelado":
            continue
        assuntos = limpar_campo(r.get("Assuntos"))
        if not any(m in assuntos.upper() for m in MARCADORES):
            continue
        candidatos.append(r)

    for r in candidatos:
        seq = limpar_campo(r["sequencialPrecedente"])
        if seq in vistos:
            if hash_texto(r["teseFirmada"]) == hash_texto(vistos[seq]["teseFirmada"]):
                duplicados_identicos += 1
                continue
            quarentena.append({"sequencial": seq, "motivo": "duplicado com tese divergente na própria fonte"})
            del vistos[seq]
            continue
        vistos[seq] = r

    itens = []
    destino = REPO / "src/content/jurisprudencia"
    destino.mkdir(parents=True, exist_ok=True)
    for antigo in destino.glob("stj-tema-*.md"):
        antigo.unlink()

    for seq, r in sorted(vistos.items(), key=lambda kv: int(kv[1]["numeroPrecedente"] or 0)):
        numero = limpar_campo(r["numeroPrecedente"])
        orgao = limpar_campo(r["orgaoJulgador"])
        situacao_fonte = limpar_campo(r["situacao"])
        lead = leading.get(seq)
        motivos = []
        if not numero.isdigit():
            motivos.append("numeroPrecedente inválido")
        if orgao not in ORGAOS:
            motivos.append(f"órgão julgador não reconhecido: {orgao!r}")
        if situacao_fonte not in SITUACAO_MAP:
            motivos.append(f"situação não mapeável: {situacao_fonte!r}")
        if lead is None:
            motivos.append("sem processo paradigma (leading case) na fonte")
        elif not limpar_campo(lead.get("Processo")) or not limpar_campo(lead.get("ministroRelator")):
            motivos.append("leading case sem processo ou relator")
        dj = data_iso(r.get("dataJulgamento", ""))
        dp = data_iso(lead.get("dataPbulicacaoAcordao", "")) if lead else ""
        if dj and dp and dj > dp:
            motivos.append(f"dataJulgamento {dj} posterior à publicação {dp}")
        if motivos:
            quarentena.append({"sequencial": seq, "numero": numero, "motivo": "; ".join(motivos)})
            continue

        tese = limpar_campo(r["teseFirmada"])
        questao = limpar_campo(r.get("questaoSubmetidaAJulgamento"))
        slug = f"stj-tema-{int(numero)}"
        fm = {
            "titulo": f"Tema Repetitivo {numero} — STJ",
            "tipo": "tema-repetitivo",
            "tribunal": "STJ",
            "orgaoJulgador": orgao,
            "orgaoNome": ORGAOS[orgao],
            "numeroEnunciado": int(numero),
            "processoParadigma": limpar_campo(lead["Processo"]),
            "tribunalOrigem": limpar_campo(lead.get("tribunalOrigem")),
            "relator": limpar_campo(lead["ministroRelator"]),
            "dataJulgamento": dj,
            "dataPublicacao": dp,
            "questao": questao,
            "situacao": SITUACAO_MAP[situacao_fonte],
            "situacaoFonte": situacao_fonte,
            "assuntosFonte": limpar_campo(r.get("Assuntos")),
            "referenciaLegislativa": limpar_campo(r.get("referenciaLegislativa")),
            "fonteNome": FONTE_NOME,
            "fonteUrl": FONTE_URL,
            "fontePublicacao": "Portal de Dados Abertos do STJ — conjunto Precedentes Qualificados",
            "coletadoEm": coletado_em,
            "hashTexto": hash_texto(tese),
            "hashQuestao": hash_texto(questao) if questao else "",
            "hashDocumento": hash_documento,
            "verificacaoEm": agora,
            "verificacaoResultado": "confere",
            "loteAuditoria": LOTE,
            "liberado": False,
        }
        linhas = ["---"]
        for chave, valor in fm.items():
            if isinstance(valor, (bool, int)):
                linhas.append(f"{chave}: {str(valor).lower() if isinstance(valor, bool) else valor}")
            else:
                linhas.append(f"{chave}: {yaml_str(valor)}")
        linhas.append("---")
        linhas.append("")
        linhas.append(tese)
        linhas.append("")
        (destino / f"{slug}.md").write_text("\n".join(linhas), encoding="utf-8")
        itens.append({
            "slug": slug, "sequencial": seq, "numero": int(numero),
            "hashTexto": fm["hashTexto"], "situacao": fm["situacao"],
            "situacaoFonte": situacao_fonte,
        })

    relatorio = {
        "lote": LOTE,
        "geradoEm": agora,
        "fonte": {"nome": FONTE_NOME, "url": FONTE_URL, "coletadoEm": coletado_em,
                  "hashDocumentoTemas": hash_documento},
        "delimitacao": {
            "tipoPrecedente": "Tema",
            "exigeTeseFirmada": True,
            "excluiSituacao": "Cancelado",
            "marcadoresAssuntosTPU": MARCADORES,
        },
        "contagens": {
            "linhasTemas": len(temas),
            "candidatosAposDelimitacao": len(candidatos),
            "duplicadosIdenticosDescartados": duplicados_identicos,
            "ingeridos": len(itens),
            "quarentena": len(quarentena),
        },
        "itens": itens,
        "quarentena": quarentena,
    }
    (DOSSIE / "relatorios").mkdir(parents=True, exist_ok=True)
    (DOSSIE / f"relatorios/lote-{LOTE}.json").write_text(
        json.dumps(relatorio, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps(relatorio["contagens"], ensure_ascii=False))
    print(f"itens escritos em {destino}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
