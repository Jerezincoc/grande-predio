import sys, copy, json
from multiprocessing import Pool
import sim_v04 as S
V2 = {
 "base": {},
 "sem servicos (robo nao constroi)": {"bloq_serv": True},
 "manutencao 0%": {"upkeep_frac": 0.0},
 "manutencao 4% por servico": {"upkeep_frac": 0.04},
}
V3 = {
 "A: escritorio x0,62 (2,6)": {"_esc": 2.6/4.2},
 "B: escritorio x0,71 (3,0)": {"_esc": 3.0/4.2},
 "C: escritorio 2,6 e comercio x1,35": {"_esc": 2.6/4.2, "_loja": 1.35},
}
V = {
 "base": {},
 "esqueleto 1,44": {"est_taxa": 1.44},
 "esqueleto 1,35": {"est_taxa": 1.35},
 "esqueleto poly 150n2": {"est_poly": 150},
 "sem dependencias (variedade 0)": {"var_apto": (0,0,0,0,0), "var_esc": (0,0,0,0,0)},
 "sem demanda de categoria": {"passantes": 1.0},
 "sem combos": {"combos": {k: 0.0 for k in S.P["combos"]}},
}
def cshare(j):
    tot = {}
    for f, w in j.PESOS:
        for a, r, v in j.res(f)[1]:
            c = j.p["tipos"][r.t]["cl"]; tot[c] = tot.get(c, 0) + w * v
    s = sum(tot.values()) or 1
    return {k: round(v / s, 2) for k, v in tot.items()}
def run(item):
    nome, ov = item
    p = copy.deepcopy(S.P); ov = dict(ov)
    for k, tt in (("_esc", ("escritorio",)), ("_loja", ("banca", "padaria", "mercado"))):
        if k in ov:
            f = ov.pop(k)
            for t in tt: p["tipos"][t]["renda"] *= f
    p.update(ov)
    j, m, sn = S.simular("ativo", int(sys.argv[1]), p)
    from collections import Counter
    c = Counter(r.t for a, r in j.salas())
    E = j.estado()
    cl = Counter(p["tipos"][r.t]["cl"] for a, r in j.salas())
    return nome, dict(andar=j.top(), m={k[1]: S.fmt(v) for k, v in m.items()}, renda=round(j.renda_media()), vida=j.vida, cl=dict(cl), V=E["V"], S=round(E["S"], 2), share=cshare(j), est5=sum(1 for a, r in j.salas() if r.e == 5), n=sum(1 for _ in j.salas()))
if __name__ == "__main__":
    with Pool(3) as pl:
        for nome, r in pl.map(run, ({'2': V2, '3': V3}.get(sys.argv[2] if len(sys.argv) > 2 else '', V)).items()):
            print(nome, json.dumps(r, ensure_ascii=False))
