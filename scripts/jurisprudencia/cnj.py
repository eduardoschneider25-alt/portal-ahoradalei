#!/usr/bin/env python3
"""Validador do número único de processo (padrão CNJ) — Resolução CNJ 65/2008.

Formato: NNNNNNN-DD.AAAA.J.TR.OOOO
Dígito verificador (módulo 97): concatena-se o número sem o DD
(NNNNNNN + AAAA + J + TR + OOOO), calcula-se mod 97; DD = 98 - resto,
sempre com dois dígitos.

Uso previsto no plano (seção 8.3): validação formal de registros de
acórdãos antes de indexar e conferência interna via DataJud (uso interno,
sem republicação — Portaria CNJ 160/2020). Os temas/súmulas do núcleo
inicial não usam número CNJ (usam numeração própria do tribunal); este
validador entra no pipeline para as ondas de acórdãos.
"""
from __future__ import annotations

import re

_PADRAO = re.compile(r"^(\d{7})-(\d{2})\.(\d{4})\.(\d)\.(\d{2})\.(\d{4})$")


def calcular_dv(numero_sem_dv: str) -> str:
    """numero_sem_dv: os 18 dígitos NNNNNNNAAAAJTROOOO concatenados."""
    resto = int(numero_sem_dv) % 97
    return f"{98 - resto:02d}"


def validar_cnj(numero: str) -> bool:
    m = _PADRAO.match((numero or "").strip())
    if not m:
        return False
    seq, dv, ano, justica, tribunal, origem = m.groups()
    base = f"{seq}{ano}{justica}{tribunal}{origem}"
    return calcular_dv(base) == dv


def segmentar(numero: str) -> dict | None:
    m = _PADRAO.match((numero or "").strip())
    if not m:
        return None
    seq, dv, ano, justica, tribunal, origem = m.groups()
    return {
        "sequencial": seq,
        "dv": dv,
        "ano": ano,
        "justica": justica,
        "tribunal": tribunal,
        "origem": origem,
    }


if __name__ == "__main__":
    # Autoteste com vetores calculados pelo próprio algoritmo (consistência
    # interna) — a conferência de existência do processo é papel do DataJud
    # (camada interna), nunca deste validador.
    casos = []
    for base in ["000000120265020001", "123456720245050300", "000208020125010000"]:
        dv = calcular_dv(base)
        formatado = f"{base[0:7]}-{dv}.{base[7:11]}.{base[11]}.{base[12:14]}.{base[14:18]}"
        casos.append((formatado, True))
    casos.append(("0000001-00.2026.5.02.0001", False))  # DV adulterado
    casos.append(("123456-78.2024.5.02.0001", False))   # formato inválido
    for numero, esperado in casos:
        obtido = validar_cnj(numero)
        status = "OK " if obtido == esperado else "FALHOU"
        print(f"{status} {numero} -> {obtido} (esperado {esperado})")
        assert obtido == esperado
    print("cnj.py: autoteste aprovado")
