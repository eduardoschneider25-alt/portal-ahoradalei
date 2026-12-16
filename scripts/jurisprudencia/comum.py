#!/usr/bin/env python3
"""Utilidades comuns do pipeline de jurisprudência.

Regras do plano (seção 8): extração determinística, sem IA; fidelidade por
SHA-256 do texto normalizado + diff contra a fonte; proveniência registrada.
"""
from __future__ import annotations

import hashlib
import re
import unicodedata


def normalizar_texto(texto: str) -> str:
    """Normalização canônica para hash e comparação.

    NFC + colapso de qualquer sequência de espaços (incl. quebras de linha)
    em um único espaço + trim. É a forma sobre a qual calculamos o hash e
    fazemos o diff de reverificação — diferenças apenas de diagramação do
    arquivo-fonte não contam como divergência de conteúdo.
    """
    t = unicodedata.normalize("NFC", texto or "")
    t = t.replace("\u00a0", " ")
    t = re.sub(r"\s+", " ", t)
    return t.strip()


def hash_texto(texto: str) -> str:
    """SHA-256 (hex) do texto normalizado."""
    return hashlib.sha256(normalizar_texto(texto).encode("utf-8")).hexdigest()


def hash_arquivo(caminho) -> str:
    """SHA-256 (hex) do arquivo bruto, em blocos."""
    h = hashlib.sha256()
    with open(caminho, "rb") as f:
        for bloco in iter(lambda: f.read(1 << 20), b""):
            h.update(bloco)
    return h.hexdigest()


def limpar_campo(texto: str | None) -> str:
    """Limpeza mínima de campo da fonte: trim + NFC, sem editar conteúdo."""
    t = unicodedata.normalize("NFC", texto or "")
    return t.strip()
