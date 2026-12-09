#!/usr/bin/env python3
"""Recalibra as metas de ritmo a partir do simulador (rode sempre que a economia mudar).

Uso: python3 -I calibrar_refs.py MISSOES.json LINHA.json

Missões "de ritmo" (preenchimento: contagens de salas, estrelas, lucro total...) têm o campo
  "ritmo": {"perfil": "ativo", "jogado_min": 47}
que diz EM QUE MINUTO de jogo ativo a missão deve ficar pronta. O script lê a linha do tempo
do simulador, pega o valor da métrica da primeira condição nesse minuto e grava como meta
(na própria condição ou, se for "$ref", em refs). Missões de significado fixo (tutorial,
"primeira central", andar 40) não têm "ritmo" e não mudam.
Depois rode validar.py para conferir muros e orçamento.
"""
import sys, json

def sig2(v):
    if v < 100: return round(v, 1)
    mag = 10 ** (len(str(int(v))) - 2)
    return int(round(v / mag) * mag)

def valor(f, m):
    return f["sala"].get(m[5:], 0) if m.startswith("sala:") else f[m]

def main():
    if len(sys.argv) < 3: print(__doc__); sys.exit(2)
    d = json.load(open(sys.argv[1], encoding="utf-8")); L = json.load(open(sys.argv[2]))
    n = 0
    for m in d["missoes"]:
        r = m.get("ritmo")
        if not r: continue
        fotos = L[r["perfil"]]["fotos"]
        alvo = r["jogado_min"] * 60
        f = next((x for x in fotos if x["jogado"] >= alvo), fotos[-1])
        c = m["cond"][0]; v = valor(f, c["m"])
        v = sig2(v) if isinstance(v, float) or c["m"] in ("renda_s", "ganho_total", "ganho_sessoes") else int(v)
        if isinstance(c["v"], str) and c["v"].startswith("$"): d["refs"][c["v"][1:]] = v
        else: c["v"] = v
        n += 1
    json.dump(d, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{n} metas de ritmo recalibradas")

if __name__ == "__main__":
    main()
