#!/usr/bin/env python3
"""Simulação curta para o CI: roda 1 dia do perfil ativo com o gravador de linha do tempo das missões
e confere que a foto traz as chaves que o motor de missões usa. Uso: python3 -I teste_curto.py"""
import json, os, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
SIM = os.path.join(AQUI, "sim_v04.py")  # versão atual do simulador (economia v0.5)
GRAVADOR = os.path.join(AQUI, "..", "..", "missoes", "ferramentas", "gravar_linha_do_tempo.py")
CHAVES = {"t", "jogado", "andar_max", "salas_total", "subsolo_salas", "subsolos", "pedreiros", "renda_s", "satisfacao", "ganho_total", "ganho_sessoes", "sala"}

with tempfile.TemporaryDirectory() as d:
    saida = os.path.join(d, "linha.json")
    subprocess.run([sys.executable, "-I", GRAVADOR, SIM, saida, "1", "ativo"], check=True)
    dados = json.load(open(saida))
fotos = dados["ativo"] if isinstance(dados, dict) else dados
fotos = fotos["fotos"] if isinstance(fotos, dict) else fotos
assert len(fotos) > 50, f"poucas fotos: {len(fotos)}"
falta = CHAVES - set(fotos[-1])
assert not falta, f"foto sem as chaves: {sorted(falta)}"
assert fotos[-1]["andar_max"] >= 5 and isinstance(fotos[-1]["sala"], dict)
print(f"ok: {len(fotos)} fotos, andar {fotos[-1]['andar_max']}, salas {fotos[-1]['salas_total']}")
