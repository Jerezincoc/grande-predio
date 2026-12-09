#!/usr/bin/env python3
"""Valida as missões contra a linha do tempo do simulador da P5.

Uso: python3 -I validar.py MISSOES.json RECOMPENSAS.json LINHA.json 

Confere, por perfil (ativo, casual, offline):
  1. quando cada missão determinística (sim=true) fica pronta, em minutos de JOGO ATIVO;
  2. o maior "muro" (tempo de jogo ativo sem nenhuma missão concluída) em cada janela de criterios.janelas;
  3. as gemas acumuladas por marco de tempo, só de missões únicas;
  4. o orçamento total de gemas por trilha (únicas e renováveis).
Missões com sim=false (ciclo dia/noite, achados, eventos) entram no orçamento, mas não no ritmo.
Métricas aceitas: ver docs/missoes/dados/README.md. Sai com código 1 se algum critério falhar.
"""
import sys, json, operator

OPS = {">=": operator.ge, ">": operator.gt, "<=": operator.le, "==": operator.eq}

def carregar(a): return json.load(open(a, encoding="utf-8"))

def resolver(v, refs):
    if isinstance(v, str) and v.startswith("$"): return refs[v[1:]]
    return v

def metrica(f, m):
    if m.startswith("sala:"): return f["sala"].get(m[5:], 0)
    return f[m]

def pronta(f, conds, refs):
    return all(OPS[c.get("op", ">=")](metrica(f, c["m"]), resolver(c["v"], refs)) for c in conds)

def gemas_de(m, tiers):
    g = m.get("gemas", 0)
    return tiers[g] if isinstance(g, str) else g

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) < 3: print(__doc__); sys.exit(2)
    dados, rec, linha = carregar(args[0]), carregar(args[1]), carregar(args[2])
    refs, tiers = dados.get("refs", {}), rec["tiers_gemas"]
    ms = dados["missoes"]
    por_id = {m["id"]: m for m in ms}
    falhas = []

    print("== Orçamento de gemas (missões únicas) ==")
    tot = {}
    for m in ms:
        tot.setdefault(m["trilha"], [0, 0]); g = gemas_de(m, tiers)
        tot[m["trilha"]][0] += 1; tot[m["trilha"]][1] += g
    for k, (n, g) in sorted(tot.items()): print(f"  {k:<14} {n:>3} missões  {g:>4} gemas")
    unico = sum(g for n, g in tot.values())
    print(f"  {'TOTAL':<14} {len(ms):>3} missões  {unico:>4} gemas (alvo {rec['orcamento']['unicas_alvo']})")
    if abs(unico - rec["orcamento"]["unicas_alvo"]) > rec["orcamento"]["tolerancia"]:
        falhas.append(f"orçamento de únicas {unico} fora do alvo")

    for pf, d in linha.items():
        fotos = d["fotos"]; t0 = fotos[0]["t"]
        feito = {}
        for f in fotos:
            for m in ms:
                if m["id"] in feito or not m.get("sim", True): continue
                if all(r in feito or not por_id[r].get("sim", True) for r in m.get("requer", [])) and pronta(f, m["cond"], refs):
                    feito[m["id"]] = f
        print(f"\n== Perfil {pf}: {len(feito)} de {sum(1 for m in ms if m.get('sim', True))} missões simuláveis ==")
        marcos = [30, 60, 120, 600, 1800, 6000]
        acc = {mm: 0 for mm in marcos}
        for mid, f in feito.items():
            g = gemas_de(por_id[mid], tiers)
            for mm in marcos:
                if f["jogado"] / 60 <= mm: acc[mm] += g
        print("  gemas acumuladas por minutos de jogo ativo: " +
              ", ".join(f"{mm} min = {acc[mm]}" for mm in marcos))
        dias = {}
        for mid, f in feito.items():
            dias.setdefault(int((f["t"] - t0) // 86400), 0)
            dias[int((f["t"] - t0) // 86400)] += gemas_de(por_id[mid], tiers)
        cum = 0; ult = {}
        for dia in range(0, 31):
            cum += dias.get(dia, 0)
            if dia in (0, 1, 3, 7, 14, 21, 30): ult[dia] = cum
        print("  gemas acumuladas por dia de relógio: " + ", ".join(f"d{k}={v}" for k, v in ult.items()))
        if pf == "offline": continue
        tempos = sorted(f["jogado"] / 60 for mid, f in feito.items()
                        if por_id[mid]["trilha"] != "achados")
        pts = [0.0] + tempos
        print(f"  primeira missão pronta em {pts[1] * 60:.0f} s de jogo")
        if pts[1] * 60 > rec["criterios"]["primeira_missao_s"]:
            falhas.append(f"{pf}: primeira missão em {pts[1] * 60:.0f} s")
        for a, b, lim in rec["criterios"]["janelas"]:
            buracos = []
            for t1, t2 in zip(pts, pts[1:]):   # a cauda depois da última missão não conta
                g = min(t2, b) - max(t1, a)
                if g > 0: buracos.append((g, max(t1, a), min(t2, b)))
            buracos.sort(reverse=True)
            maior = buracos[0][0] if buracos else 0
            top = "; ".join(f"{g:.1f} min ({x:.0f}→{y:.0f})" for g, x, y in buracos[:3])
            print(f"  muros entre {a} e {b} min de jogo (limite {lim}): {top}")
            if maior > lim:
                falhas.append(f"{pf}: muro de {maior:.1f} min entre {a} e {b} min")
    print("\n== Renováveis (por semana, no máximo) ==")
    r = rec["renovaveis"]
    diarias = r["diarias_por_dia"] * r["gemas_por_diaria"]
    sem = diarias * 7 + r["semanal_gemas"] + r["vistoria_semana_max"]
    print(f"  diárias {diarias}/dia, semanal {r['semanal_gemas']}, vistoria até {r['vistoria_semana_max']} → {sem} gemas/semana ({sem / 7:.1f}/dia)")
    print("\n" + ("FALHAS:\n  " + "\n  ".join(falhas) if falhas else "OK: todos os critérios passaram."))
    sys.exit(1 if falhas else 0)

if __name__ == "__main__":
    main()
