#!/usr/bin/env python3
"""Roda o simulador da P5 (sim.py) e grava a linha do tempo de cada perfil.

Uso: python3 -I gravar_linha_do_tempo.py CAMINHO/DO/sim.py SAIDA.json [dias] [perfil ...]

Para cada perfil, grava uma foto do prédio a cada 4 s (primeiros 5 min) e depois a cada 60 s de jogo ATIVO e a cada
10 min de relógio quando offline. A foto traz só as métricas que as missões usam
(ver docs/missoes/dados/README.md). Não altera o sim.py: troca a classe Jogo por uma
subclasse que observa os ticks.
"""
import sys, json, importlib.util

def carregar(caminho):
    spec = importlib.util.spec_from_file_location("sim_p5", caminho)
    m = importlib.util.module_from_spec(spec)
    sys.modules["sim_p5"] = m
    spec.loader.exec_module(m)
    return m

def main():
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    sim = carregar(sys.argv[1])
    saida = sys.argv[2]
    dias = int(sys.argv[3]) if len(sys.argv) > 3 else 30
    perfis = sys.argv[4:] or ["ativo", "casual", "offline"]
    Base = sim.Jogo

    class Gravador(Base):
        def __init__(s, *a, **k):
            super().__init__(*a, **k)
            s.fotos = []; s.jogado = 0.0; s.ganho_on = 0.0; s._prox_on = 0.0; s._prox_off = 0.0

        def foto(s):
            p = s.p
            salas = list(s.salas())
            tot = {}
            for a, r in salas: tot[r.t] = tot.get(r.t, 0) + 1  # o estado() do simulador não traz mais "tot"
            top = max(a for a in s.pisos if a > 0)
            f = {
                "t": s.t, "jogado": s.jogado, "andar_max": top,
                "salas_total": len(salas),
                "subsolo_salas": sum(1 for a, r in salas if a < 0),
                "subsolos": len([a for a in s.pisos if a < 0]),
                "pedreiros": s.n_ped(),
                "renda_s": s.renda_media(),
                "satisfacao": s.estado()["S"],
                "ganho_total": s.vida, "ganho_sessoes": s.ganho_on,
                "gemas_sim": s.gemas,
                "sala": dict(tot),
            }
            for n in range(2, 11):
                f[f"nivel_ge:{n}"] = sum(1 for a, r in salas if r.n >= n)
            for e in range(2, 6):
                f[f"estrela_ge:{e}"] = sum(1 for a, r in salas if r.e >= e)
            s.fotos.append(f)

        def tick(s, dt, rendendo=1.0):
            antes = s.vida
            super().tick(dt, rendendo)
            if dt <= 2.0:  # sessão ativa
                s.ganho_on += s.vida - antes
                s.jogado += dt
                if s.jogado >= s._prox_on:
                    s._prox_on = s.jogado + (4 if s.jogado < 300 else 60); s.foto()
            elif s.t >= s._prox_off:
                s._prox_off = s.t + 600; s.foto()

    sim.Jogo = Gravador
    out = {}
    for pf in perfis:
        j, marcos, _ = sim.simular(pf, dias)
        j.foto()
        out[pf] = {"fotos": j.fotos, "gemas_sim_final": j.gemas,
                   "marcos": {str(k[1]): v for k, v in marcos.items()}}
        print(pf, "fotos:", len(j.fotos), "andar final:", j.fotos[-1]["andar_max"])
    json.dump(out, open(saida, "w"))

if __name__ == "__main__":
    main()
