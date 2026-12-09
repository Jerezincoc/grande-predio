import sys, copy, json
from multiprocessing import Pool
import sim_v04 as S
from run_var import cshare
V = {"base": {}, "sem servicos": {"bloq_serv": True}}
def run(item):
    nome, ov = item
    p = copy.deepcopy(S.P); p.update(ov)
    j, m, sn = S.simular("ativo", 10, p)
    E = j.estado()
    from collections import Counter
    c = Counter(("sub:" if a < 0 else "") + r.t for a, r in j.salas())
    return nome, dict(andar=j.top(), m={k[1]: S.fmt(v) for k, v in m.items()}, renda=round(j.renda_media()), share=cshare(j), est5=sum(1 for a, r in j.salas() if r.e == 5), n=sum(1 for _ in j.salas()), V=E["V"], sal=dict(c))
if __name__ == "__main__":
    with Pool(2) as pl:
        for n, r in pl.map(run, V.items()): print(n, json.dumps(r, ensure_ascii=False))
