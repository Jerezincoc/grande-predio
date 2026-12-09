#!/usr/bin/env python3
"""Simulador de economia do Grande Prédio, v0.4 (P5). Sem dependências.
Uso: python3 sim_v04.py [dias] [perfil ...]     perfis: ativo casual offline (padrão 30 dias, os 3)

Mudanças em relação à v0.3 (sim.py anterior):
 - catálogo alinhado à arte da P4 (kitinete, apto, família, apto grande 4x2, banca, padaria, mercado 4x2, escritório,
   central, lobby, área verde, gerador, baterias, faz-tudo, lavanderia, segurança, creche); elevador vira infraestrutura sem espaço;
 - DEPENDÊNCIAS (Project Highrise): estrela de moradia/escritório exige variedade de comércio e serviços; serviço custa manutenção e não rende;
 - DEMANDA POR CATEGORIA (Tiny Tower): comércio vende conforme gente x capacidade; escritório precisa de almoço;
 - COMBOS DE VIZINHANÇA (Kairosoft) por andar; ciclo dia/noite com refeição por horário;
 - CENTRAL = RELÓGIO: sem central cada sala guarda uma reserva (estoque) e para; com central, coleta automática até a capacidade;
 - PRESTÍGIO por raiz quadrada (AdCap), aviso quando o ganho passa de +50%;
 - gemas só de missões (curva da P3) e ralos de gema.
Cada número de P tem uma etiqueta em TAGS (FONTE / PROJETO / HERDADO / INVENTADO).
"""
import sys, math, random

P = {
    "celulas": 12, "andar_max": 40, "sub_max": 3, "dinheiro_inicial": 100,
    "est_custo_base": 70, "est_taxa": 1.50, "est_tempo_base": 20, "est_tempo_andar": 0.22, "est_poly": 0,
    "sub_custo_base": 400, "sub_taxa": 3.0, "sub_tempo_base": 40, "sub_custo_mult_sala": 0.7,
    "custo_andar": 1.10, "tempo_andar": 0.20, "renda_andar": 0.08, "tempo_rep": 1.03,
    # esp=células por andar; alt=andares; cl=classe; pop=moradores mínimos e nr=nível mínimo dos moradores para liberar
    "tipos": {
        "kitinete":   dict(esp=1, alt=1, cl="apto",   custo=14,  taxa=1.05,  tempo=4,  renda=0.19, pessoas=1,  pop=0,  nr=1),
        "apto":       dict(esp=2, alt=1, cl="apto",   custo=27,  taxa=1.053, tempo=6,  renda=0.40, pessoas=2,  pop=0,  nr=1),
        "familia":    dict(esp=5, alt=1, cl="apto",   custo=95,  taxa=1.09,  tempo=16, renda=1.30, pessoas=6,  pop=15, nr=3),
        "apto_grande":dict(esp=4, alt=2, cl="apto",   custo=230, taxa=1.10,  tempo=30, renda=2.30, pessoas=10, pop=40, nr=4),
        "banca":      dict(esp=2, alt=1, cl="loja",   custo=107, taxa=1.06,  tempo=14, renda=1.00, staff=1,    pop=4,  nr=1, cap=6),
        "padaria":    dict(esp=4, alt=1, cl="loja",   custo=210, taxa=1.09,  tempo=22, renda=2.10, staff=2,    pop=10, nr=2, cap=14),
        "mercado":    dict(esp=4, alt=2, cl="loja",   custo=520, taxa=1.12,  tempo=40, renda=5.00, staff=4,    pop=25, nr=3, cap=36),
        "escritorio": dict(esp=3, alt=1, cl="escritorio", custo=700, taxa=1.10, tempo=45, renda=2.40, staff=5, pop=20, nr=2),
        "central":    dict(esp=3, alt=1, cl="central",custo=300, taxa=1.60,  tempo=30, renda=0, pop=5,  nr=1),
        "lobby":      dict(esp=6, alt=1, cl="lobby",  custo=500, taxa=2.0,   tempo=40, renda=0, pop=10, nr=2),
        "area_verde": dict(esp=3, alt=1, cl="verde",  custo=180, taxa=1.30,  tempo=16, renda=0, pop=12, nr=2),
        "gerador":    dict(esp=4, alt=1, cl="gerador",custo=233, taxa=1.27,  tempo=23, renda=0, pop=0,  nr=1),
        "baterias":   dict(esp=3, alt=1, cl="baterias",custo=330,taxa=1.35,  tempo=28, renda=0, pop=25, nr=3),
        "faztudo":    dict(esp=2, alt=1, cl="servico",custo=150, taxa=1.30,  tempo=18, renda=0, pop=12, nr=2, atende=20),
        "lavanderia": dict(esp=2, alt=1, cl="servico",custo=190, taxa=1.30,  tempo=18, renda=0, pop=18, nr=3, atende=25),
        "seguranca":  dict(esp=3, alt=1, cl="servico",custo=320, taxa=1.35,  tempo=26, renda=0, pop=30, nr=4, atende=40),
        "creche":     dict(esp=4, alt=1, cl="servico",custo=420, taxa=1.40,  tempo=32, renda=0, pop=40, nr=5, atende=30),
    },
    "servicos": ("faztudo", "lavanderia", "seguranca", "creche"),
    "cats_comercio": ("banca", "padaria", "mercado"),
    # Central de Cobrança
    "central_cap": 20, "central_niv_cap": 12, "central_niv_max": 10, "central_niv_custo": 250, "central_niv_taxa": 1.9,
    "central_estr": 0.0, "man_eff_online": 0.90, "man_valor": 0.60,
    # reserva de cada sala sem Central (segundos de produção que ela guarda antes de parar)
    "estoque_s": {"apto": 900, "loja": 1800, "escritorio": 1200},
    "estoque_mercado_s": 3600, "estoque_banca_s": 900,
    # moradores
    "nr_base": 500, "nr_k": 4.3, "nr_max": 10, "nr_renda": 0.06, "estr_nr": (0, 3, 4, 6, 8),
    "lobby_sat": 0.03, "lobby_sat_niv": 0.01, "lobby_loja": 0.20, "verde_apto": 0.08,
    "so_sub": ("gerador", "baterias"),
    # energia (dia, noite)
    "dem_en": {"apto": (0.5, 1.0), "loja": (1.0, 0.3), "escritorio": (1.0, 0.3), "servico": (0.5, 0.5), "verde": (0.2, 0.2), "lobby": (0.5, 0.5), "central": (0.5, 0.5), "gerador": (0.5, 0.5), "baterias": (0.5, 0.5)},
    "sup_base_en": 6, "sup_gerador": 5, "sup_baterias_noite": 10, "sup_sub": 1.5, "en_min": 0.50,
    # elevador (infra)
    "elev_base": 14, "elev_por": 12, "elev_custo": 267, "elev_taxa": 1.30, "elev_tempo": 27,
    "dem_sala": 1.0, "dem_andar": 0.06, "elev_min": 0.25, "dem_noite_com": 0.3, "dem_commuter": 0.5, "rush_mult": 1.6,
    # zonas, sinergias
    "zona_baixo_ate": 10, "zona_meio_ate": 25,
    "zona": {"apto": (1.0, 1.1, 1.3), "loja": (1.4, 1.0, 0.7), "escritorio": (0.8, 1.2, 1.2)},
    "sat": 0.70, "cel_ref": 3.0, "esc_max_andar": 2,
    "sin_loja_apto": 0.25, "sin_esc_loja": 0.20, "ruido_por_loja": 0.08, "ruido_vizinho": 0.5, "ruido_min": 0.60,
    "marcos": ((10, 1.25), (25, 1.25), (50, 1.5)), "loja_global": 0.015, "loja_global_max": 15,
    # demanda por categoria (NOVO)
    "dem_cli_pop": 0.4, "dem_cli_staff": 1.0, "dem_share": {"banca": 0.25, "padaria": 0.40, "mercado": 0.35}, "passantes": 0.10,
    "almoco_base": 0.5,
    # variedade para estrela (NOVO): categorias distintas atendidas exigidas para ★2..★5
    "var_apto": (0, 1, 2, 4, 6), "var_esc": (0, 1, 2, 3, 4), "cov_min_cat": 0.7,
    # manutenção de serviço: fração da renda bruta por serviço instalado (NOVO)
    "upkeep_frac": 0.012, "serv_sat": 0.04,
    # combos de vizinhança (NOVO), bônus sobre a classe citada
    "combos": {
        "cafe_da_manha": 0.15, "vila": 0.10, "hora_do_almoco": 0.20, "lar_completo": 0.12, "guarita": 0.10, "crechinha": 0.20, "pateo": 0.08},
    # níveis e estrelas
    "niv_max": 10, "niv_bonus": 0.08, "niv_marco": ((5, 1.4), (10, 1.4)), "niv_util": 0.06, "niv_custo_mult": 4, "niv_taxa": 1.6,
    "estr_max": 5, "estr_bonus": 0.25, "estr_util": 0.20, "estr_custo_mult": 30, "estr_taxa": 3.5,
    "estr_sat": (0.0, 0.55, 0.65, 0.75, 0.85),
    "sat_pesos": {"elevador": 0.25, "energia": 0.20, "servico": 0.20, "ruido": 0.15, "verde": 0.10, "lobby": 0.10},
    "sat_res": 0.30, "sat_com": 0.15, "sat_esc": 0.15,
    # pedreiros, fila, ciclo
    "ped_ini": 1, "ped_max": 6, "fila_extra": 0, "fila_extra_max": 2,
    "ciclo_s": 1440, "dia_ini": 7, "dia_fim": 19, "rush": ((7, 9), (17, 19)), "bonus_residente": 0.20,
    "off_taxa": 0.50, "off_cap_h": 8, "deposito_h": 2.0,
    "vip_cd": 1200, "vip_dur": 90, "vip_mult": 2.0, "ev_intervalo": 480, "ev_dur": 180,
    "ev_pesos": {"feira": 0.30, "festa": 0.25, "apagao": 0.15, "vistoria": 0.15, "vip": 0.15},
    "feira_mult": 1.5, "festa_mult": 1.4, "apagao_mult": 0.6, "multa_s": 60, "fiscal_sat": 0.70,
    # gemas (só de missão; curva da P3)
    "gema_obras_total": 163, "gema_resto_total": 168, "gema_resto_tau_min": 250, "gema_renov_dia": 3.1,
    "ralos": (("ped", 30), ("ped", 60), ("fila", 25), ("ped", 100), ("dep", 30), ("ped", 150), ("fila", 25), ("dep", 30), ("ped", 220)),
    # prestígio: Reinauguração, raiz quadrada
    "selo_div": 1e9, "selo_k": 25, "selo_bonus": 0.04, "prest_min_ganho": 0.5, "nr_keep": 0.6,
}

TAGS = {}  # preenchido no fim do arquivo (etiquetas)

def util_mult(p, r): return (1 + p["niv_util"] * (r.n - 1)) * (1 + p["estr_util"] * (r.e - 1))

class Sala:
    __slots__ = ("t", "n", "e", "a")
    def __init__(s, t, a): s.t = t; s.n = 1; s.e = 1; s.a = a

def nivel_mult(p, n):
    m = 1 + p["niv_bonus"] * (n - 1)
    for k, f in p["niv_marco"]:
        if n >= k: m *= f
    return m

def renda_mult(p, r): return nivel_mult(p, r.n) * (1 + p["estr_bonus"] * (r.e - 1))

class Jogo:
    PESOS = ((0, 8 / 24), (1, 4 / 24), (2, 12 / 24))
    def __init__(s, p=P, selos=0):
        s.p = p; s.t = 0.0; s.selos = selos; s.din = p["dinheiro_inicial"] * (1 + selos); s.gemas = 0
        s.pisos = {1: []}; s.used = {1: 0}
        s.cont = {k: 0 for k in p["tipos"]}; s.cont["elevador"] = 0
        s.cp = 0.0; s.nr = 1; s.pool = 0.0
        s.obras = []; s.fila = []
        s.ped = p["ped_ini"]; s.fila_x = 0; s.dep = 0; s.ralo_i = 0
        s.vip_ate = 0.0; s.vip_prox = 0.0; s.ev = None
        s.vida = 0.0; s.gastos_gema = {"ped": 0, "fila": 0, "dep": 0}
        s.acoes = {"sala": 0, "nivel": 0, "estrela": 0, "est": 0}
        s.espera = 0.0; s.sujo = True; s._rc = {}; s._es = None
        s.primeira_compra = None; s.primeira_central = None
    def inv(s): s._rc = {}; s._es = None; s.sujo = True
    def fase(s, t=None):
        p = s.p; h = ((s.t if t is None else t) % p["ciclo_s"]) / p["ciclo_s"] * 24
        if not (p["dia_ini"] <= h < p["dia_fim"]): return 2
        return 1 if any(a <= h < b for a, b in p["rush"]) else 0
    def zona(s, a): p = s.p; return 0 if a <= p["zona_baixo_ate"] else (1 if a <= p["zona_meio_ate"] else 2)
    def salas(s):
        for a, l in s.pisos.items():
            for r in l: yield a, r
    def top(s): return max(a for a in s.pisos if a > 0)
    # ----- custos
    def fa(s, a): return s.p["custo_andar"] ** (abs(a) - 1) * (s.p["sub_custo_mult_sala"] if a < 0 else 1)
    def custo(s, t, a):
        if t == "elevador": return s.p["elev_custo"] * s.p["elev_taxa"] ** s.cont[t]
        d = s.p["tipos"][t]; return d["custo"] * d["taxa"] ** s.cont[t] * s.fa(a)
    def tempo(s, t, a):
        p = s.p
        if t == "elevador": return p["elev_tempo"] * p["tempo_rep"] ** s.cont[t]
        d = p["tipos"][t]; return d["tempo"] * (1 + p["tempo_andar"] * (abs(a) - 1)) * p["tempo_rep"] ** s.cont[t]
    def custo_est(s, a):
        p = s.p
        if a < 0: return p["sub_custo_base"] * p["sub_taxa"] ** (-a - 1)
        if p["est_poly"]: return p["est_poly"] * a * a * 1.0
        return p["est_custo_base"] * p["est_taxa"] ** (a - 2)
    def tempo_est(s, a):
        p = s.p
        return p["sub_tempo_base"] if a < 0 else p["est_tempo_base"] * (1 + p["est_tempo_andar"] * (a - 1))
    def custo_nivel(s, a, r): p = s.p; return p["tipos"][r.t]["custo"] * p["niv_custo_mult"] * p["niv_taxa"] ** (r.n - 1) * s.fa(a)
    def custo_estrela(s, a, r): p = s.p; return p["tipos"][r.t]["custo"] * p["estr_custo_mult"] * p["estr_taxa"] ** (r.e - 1) * s.fa(a)
    def tempo_estrela(s, a, r): p = s.p; return p["tipos"][r.t]["tempo"] * (1 + p["tempo_andar"] * (abs(a) - 1)) * (r.e + 1)
    def n_ped(s): return min(s.p["ped_max"], s.ped)
    def vel(s): return 1.0
    def cap_fila(s): return s.n_ped() + s.p["fila_extra"] + s.fila_x
    # ----- estado agregado
    def estado(s):
        if s._es is not None: return s._es
        p = s.p; T = p["tipos"]
        pop = 0.0; staff = 0.0; cap_c = 0.0; cat_cap = {c: 0.0 for c in p["cats_comercio"]}
        serv = {k: 0.0 for k in p["servicos"]}; sup_en = [0.0, 0.0, 0.0]
        verdes = {}; lobby = 0.0; nlj = {}; teq = {}; n_serv = 0
        for a, r in s.salas():
            d = T[r.t]; e = d["esp"] * d["alt"] / p["cel_ref"]; um = util_mult(p, r)
            teq[d["cl"]] = teq.get(d["cl"], 0.0) + e
            pop += d.get("pessoas", 0); staff += d.get("staff", 0)
            loc = p["sup_sub"] if a < 0 else 1.0
            if r.t == "gerador": v = p["sup_gerador"] * loc * um; sup_en = [x + v for x in sup_en]
            elif r.t == "baterias": sup_en[2] += p["sup_baterias_noite"] * loc * um; sup_en[1] += 0
            elif r.t in p["cats_comercio"]: cat_cap[r.t] += d["cap"] * um
            elif r.t in p["servicos"]: serv[r.t] += d["atende"] * um; n_serv += 1
            elif r.t == "area_verde": verdes.setdefault(a, []).append(um)
            elif r.t == "lobby": lobby += um
            elif r.t == "central": cap_c += p["central_cap"] + p["central_niv_cap"] * (r.n - 1)
            if d["cl"] == "loja": nlj[a] = nlj.get(a, 0) + e
        S = dict(pop=pop, staff=staff, cap_c=cap_c, cat_cap=cat_cap, serv=serv, n_serv=n_serv, teq=teq, nlj=nlj, verdes=verdes, lobby=lobby)
        S["cov"] = 1.0 if pop + staff <= 0 else min(1.0, cap_c / max(1.0, pop))
        rr = min(1.0, pop / staff) if staff > 0 else 1.0; S["rr"] = rr
        comm = (1 - rr) * staff
        ap = p["apagao_mult"] if (s.ev and s.ev[0] == "apagao" and s.t < s.ev[1]) else 1.0
        cap_el = p["elev_base"] + p["elev_por"] * s.cont["elevador"]
        fases = {}
        for f in (0, 1, 2):
            i = 0 if f < 2 else 1; dia = f < 2
            dem_en = 0.0; dem_el = 0.0
            for a, r in s.salas():
                d = T[r.t]; e = d["esp"] * d["alt"] / p["cel_ref"]
                dem_en += e * p["dem_en"].get(d["cl"], (0.5, 0.5))[i]
                if a > 0:
                    w = e * p["dem_sala"] * (1 + p["dem_andar"] * (a - 1))
                    if not dia and d["cl"] in ("loja", "escritorio"): w *= p["dem_noite_com"]
                    dem_el += w
            if dia: dem_el += p["dem_commuter"] * comm * (p["rush_mult"] if f == 1 else 1.0)
            en = (p["sup_base_en"] + sup_en[f]) * ap
            fases[f] = dict(thr_en=max(p["en_min"], 1.0 if dem_en <= 0 else min(1.0, en / dem_en)),
                            thr_el=max(p["elev_min"], 1.0 if dem_el <= 0 else min(1.0, cap_el / dem_el)))
        S["f"] = fases
        avg = lambda k: sum(w * fases[f][k] for f, w in s.PESOS)
        # demanda por categoria (dia)
        D = p["dem_cli_staff"] * staff + p["dem_cli_pop"] * pop
        S["D"] = D
        cf = {}
        for c in p["cats_comercio"]:
            want = D * p["dem_share"][c]; cap = cat_cap[c]
            cf[c] = 1.0 if cap <= 0 else min(1.0, want / cap)
        S["cat_f"] = cf
        food = sum(cat_cap.values())
        S["almoco"] = 1.0 if staff <= 0 else min(1.0, food / max(1.0, p["dem_cli_staff"] * staff + p["dem_cli_pop"] * pop))
        # variedade (categorias distintas com cobertura mínima)
        cats = set()
        for c in p["cats_comercio"]:
            if cat_cap[c] > 0: cats.add(c)
        for k in p["servicos"]:
            if serv[k] > 0 and serv[k] >= p["cov_min_cat"] * pop: cats.add(k)
        if sum(len(v) for v in verdes.values()) > 0: cats.add("verde")
        if cap_c > 0: cats.add("central")
        S["cats"] = cats; S["V"] = len(cats)
        S["V_esc"] = len(cats & {"banca", "padaria", "mercado", "seguranca", "faztudo"})
        # satisfação
        ruido = [max(p["ruido_min"], 1 - p["ruido_por_loja"] * (nlj.get(a, 0) + p["ruido_vizinho"] * (nlj.get(a - 1, 0) + nlj.get(a + 1, 0))) * 0.8) for a in s.pisos if a > 0 and s.pisos[a]]
        rn = sum(ruido) / len(ruido) if ruido else 1.0
        top = s.top()
        verde = min(1.0, (sum(len(v) for v in verdes.values())) / max(1.0, top / 6))
        w = p["sat_pesos"]
        sv = sum(min(1.0, serv[k] / max(1.0, pop)) for k in p["servicos"]) / len(p["servicos"])
        lob = 0.0
        if lobby > 0:
            lr = [r for a, r in s.salas() if r.t == "lobby"]; lob = p["lobby_sat"] + p["lobby_sat_niv"] * (max(r.n for r in lr) - 1)
        S["S"] = min(1.0, w["elevador"] * avg("thr_el") + w["energia"] * avg("thr_en") + w["servico"] * (0.3 + 0.7 * sv) + w["ruido"] * rn + w["verde"] * verde + w["lobby"] * 0 + lob + 0.1 * (1 if lobby > 0 else 0) * 0)
        S["ruido"] = {a: max(p["ruido_min"], 1 - p["ruido_por_loja"] * 0.8 * (nlj.get(a, 0) + p["ruido_vizinho"] * (nlj.get(a - 1, 0) + nlj.get(a + 1, 0)))) for a in s.pisos if a > 0}
        S["sv"] = sv; S["verde"] = verde; S["avg"] = {k: avg(k) for k in ("thr_el", "thr_en")}
        s._es = S; return S
    def perfil(s, c, r, dia):
        if c == "apto": return (0.5 + (0.2 if r.e >= 4 else 0.0)) if dia else 1.5
        if c == "loja": return 1.5 if dia else 0.5 + (0.3 if r.e >= 3 else 0.0) + (0.2 if r.e >= 5 else 0.0)
        return 2.0 if dia else (0.4 if r.e >= 4 else 0.0) + (0.2 if r.e >= 5 else 0.0)
    def combos(s, a, l):
        p = s.p; cb = p["combos"]; tipos = [r.t for r in l]
        viz = [r.t for b in (a - 1, a + 1) for r in s.pisos.get(b, [])]
        m = {"apto": 1.0, "loja": 1.0, "escritorio": 1.0}; nome = []
        has = lambda x, L=tipos: x in L
        if has("padaria") and has("banca"): m["loja"] *= 1 + cb["cafe_da_manha"]; nome.append("cafe_da_manha")
        if len({t for t in tipos if t in ("kitinete", "apto", "familia")}) >= 2 or has("apto_grande") and has("apto"): m["apto"] *= 1 + cb["vila"]; nome.append("vila")
        if has("escritorio") and (has("padaria") or "padaria" in viz): m["escritorio"] *= 1 + cb["hora_do_almoco"]; m["loja"] *= 1 + cb["hora_do_almoco"] * 0.5; nome.append("hora_do_almoco")
        if any(has(x) for x in ("kitinete", "apto", "familia")) and has("lavanderia") and has("faztudo"): m["apto"] *= 1 + cb["lar_completo"]; nome.append("lar_completo")
        if has("escritorio") and has("seguranca"): m["escritorio"] *= 1 + cb["guarita"]; nome.append("guarita")
        if has("familia") and has("creche"): m["apto"] *= 1 + cb["crechinha"]; nome.append("crechinha")
        if sum(1 for t in tipos if t in ("kitinete", "apto", "familia", "apto_grande")) >= 2 and ("area_verde" in viz or has("area_verde")): m["apto"] *= 1 + cb["pateo"]; nome.append("pateo")
        return m, nome
    def calc(s, f):
        p = s.p; T = p["tipos"]; E = s.estado(); F = E["f"][f]; dia = f < 2; teq = E["teq"]; Sa = E["S"]
        marco = {}
        for c in ("apto", "loja", "escritorio"):
            m = 1.0
            for n, fm in p["marcos"]:
                if teq.get(c, 0.0) >= n: m *= fm
            marco[c] = m
        glob = 1 + p["loja_global"] * min(teq.get("loja", 0.0), p["loja_global_max"])
        vip = p["vip_mult"] if s.t < s.vip_ate else 1.0
        evm = {"loja": 1.0, "apto": 1.0}
        if s.ev and s.t < s.ev[1]:
            if s.ev[0] == "feira" and dia: evm["loja"] = p["feira_mult"]
            if s.ev[0] == "festa" and not dia: evm["apto"] = p["festa_mult"]
        sm = {"apto": 1 - p["sat_res"] + p["sat_res"] * Sa, "loja": 1 - p["sat_com"] + p["sat_com"] * Sa, "escritorio": 1 - p["sat_esc"] + p["sat_esc"] * Sa}
        nr_m = 1 + p["nr_renda"] * (s.nr - 1); rr = E["rr"]
        total = 0.0; contrib = []
        for a, l in s.pisos.items():
            if a < 0 or not l: continue
            z = s.zona(a); fb = 1 + p["renda_andar"] * (a - 1)
            cm, _ = s.combos(a, l)
            nap = sum(T[r.t]["esp"] for r in l if T[r.t]["cl"] == "apto") / p["cel_ref"]
            nlj = sum(T[r.t]["esp"] for r in l if T[r.t]["cl"] == "loja") / p["cel_ref"]
            vz = max(0.0, 0.0)
            ruido_dia = max(p["ruido_min"], 1 - p["ruido_por_loja"] * 0.8 * (nlj + p["ruido_vizinho"] * (E["nlj"].get(a - 1, 0) + E["nlj"].get(a + 1, 0))))
            rn = E["ruido"].get(a, 1.0)
            lob = (1 + p["lobby_loja"]) if (a == 1 and E["lobby"] > 0) else 1.0
            vf = 1 + p["verde_apto"] * min(3, sum(len(E["verdes"].get(b, [])) for b in (a - 1, a, a + 1)))
            for c in ("apto", "loja", "escritorio"):
                rs = sorted((r for r in l if T[r.t]["cl"] == c), key=lambda r: -(r.n * 10 + r.e)); kc = 0.0
                for r in rs:
                    d = T[r.t]
                    v = d["renda"] * s.perfil(c, r, dia) * fb * p["zona"][c][z] * renda_mult(p, r) * (p["sat"] ** kc) * marco[c] * sm[c] * cm[c]
                    kc += d["esp"] * d["alt"] / p["cel_ref"]
                    if c == "loja":
                        v *= (1 + p["sin_loja_apto"] * nap) * evm["loja"] * lob
                        v *= p["passantes"] + (1 - p["passantes"]) * E["cat_f"][r.t] if dia else 1.0
                    elif c == "apto":
                        v *= nr_m * vf
                        if not dia: v *= rn * evm["apto"]
                    else:
                        if dia: v *= ruido_dia * (1 + p["bonus_residente"] * rr) * (p["almoco_base"] + (1 - p["almoco_base"]) * E["almoco"])
                        v *= 1 + p["sin_esc_loja"] * nlj
                    total += v; contrib.append((a, r, v))
        mult = glob * F["thr_el"] * F["thr_en"] * vip * (1 + p["selo_bonus"] * s.selos)
        up = p["upkeep_frac"] * E["n_serv"]
        return total * mult * (1 - min(0.5, up)), contrib, mult
    def res(s, f):
        if f not in s._rc: s._rc[f] = s.calc(f)
        return s._rc[f]
    def renda(s): return s.res(s.fase())[0]
    def renda_media(s):
        c = s.estado()["cov"]
        return sum(w * s.res(f)[0] for f, w in s.PESOS) * (c + (1 - c) * s.p["man_valor"])
    def bruta_media(s): return sum(w * s.res(f)[0] for f, w in s.PESOS)
    # ----- espaço
    def livres(s, a):
        return s.p["celulas"] - s.used.get(a, 0) - sum(s.p["tipos"][o["t"]]["esp"] for o in s.obras + s.fila if o["k"] == "sala" and (o["a"] == a or (s.p["tipos"][o["t"]]["alt"] == 2 and o["a"] + 1 == a)))
    def pode_colocar(s, t, a):
        d = s.p["tipos"][t]
        if s.livres(a) < d["esp"]: return False
        if d["alt"] == 2: return a > 0 and (a + 1) in s.pisos and s.livres(a + 1) >= d["esp"]
        return True
    def lib(s, t, a):
        p = s.p; d = p["tipos"][t]; E = s.estado()
        if E["pop"] < d["pop"] or s.nr < d["nr"]: return False
        if t in p["so_sub"] and a > 0: return False
        if t not in p["so_sub"] and a < 0: return False
        if t == "lobby" and a != 1: return False
        return True
    def pode_fila(s): return len(s.obras) + len(s.fila) < s.cap_fila()
    def comprar_sala(s, t, a):
        if not s.pode_fila(): return False
        if t == "elevador":
            c = s.custo(t, 1)
            if s.din < c: return False
            s.din -= c; s.cont[t] += 1; s.fila.append(dict(k="elev", t=t, a=1, rest=s.tempo(t, 1))); s.acoes["sala"] += 1; return True
        c = s.custo(t, a)
        if s.din < c or not s.pode_colocar(t, a) or not s.lib(t, a): return False
        s.din -= c; s.cont[t] += 1; s.acoes["sala"] += 1
        if s.primeira_compra is None: s.primeira_compra = s.t
        s.fila.append(dict(k="sala", t=t, a=a, rest=s.tempo(t, a))); s.sujo = True; return True
    def comprar_est(s, a):
        if not s.pode_fila(): return False
        c = s.custo_est(a)
        if s.din < c: return False
        s.din -= c; s.acoes["est"] += 1; s.fila.append(dict(k="est", a=a, rest=s.tempo_est(a))); s.sujo = True; return True
    def comprar_nivel(s, a, r):
        c = s.custo_nivel(a, r)
        if r.n >= s.p["niv_max"] or s.din < c: return False
        s.din -= c; r.n += 1; s.acoes["nivel"] += 1; s.inv(); return True
    def req_var(s, r):
        p = s.p; E = s.estado(); cl = p["tipos"][r.t]["cl"]
        if cl == "apto": return E["V"] >= p["var_apto"][r.e]
        if cl == "escritorio": return E["V_esc"] >= p["var_esc"][r.e]
        if cl == "loja": return E["pop"] + E["staff"] >= 8 * r.e * r.e   # comércio: gente suficiente na região
        return True
    def pode_estrela(s, r):
        p = s.p
        return r.e < p["estr_max"] and r.n >= p["niv_max"] and s.estado()["S"] >= p["estr_sat"][r.e] and s.nr >= p["estr_nr"][r.e] and s.req_var(r)
    def comprar_estrela(s, a, r):
        if not s.pode_fila() or not s.pode_estrela(r): return False
        if any(o["k"] == "estrela" and o["r"] is r for o in s.obras + s.fila): return False
        c = s.custo_estrela(a, r)
        if s.din < c: return False
        s.din -= c; s.acoes["estrela"] += 1; s.fila.append(dict(k="estrela", a=a, r=r, rest=s.tempo_estrela(a, r))); s.sujo = True; return True
    def concluir(s, o):
        p = s.p
        if o["k"] == "est": s.pisos.setdefault(o["a"], []); s.used.setdefault(o["a"], 0)
        elif o["k"] == "elev": pass
        elif o["k"] == "sala":
            d = p["tipos"][o["t"]]; s.pisos[o["a"]].append(Sala(o["t"], o["a"])); s.used[o["a"]] += d["esp"]
            if d["alt"] == 2: s.used[o["a"] + 1] += d["esp"]
            if o["t"] == "central" and s.primeira_central is None: s.primeira_central = s.t
        else: o["r"].e += 1
        s.inv()
    def avancar_obras(s, dt):
        while s.fila and len(s.obras) < s.n_ped(): s.obras.append(s.fila.pop(0))
        for o in list(s.obras):
            o["rest"] -= dt
            if o["rest"] <= 0: s.obras.remove(o); s.concluir(o)
    def limiar(s, n): return s.p["nr_base"] * s.p["nr_k"] ** (n - 2)
    def tick(s, dt, rendendo=1.0):
        E = s.estado(); p = s.p
        g = s.renda() * dt * rendendo; c = E["cov"]
        if rendendo >= 1.0:
            ganho = g * (c + (1 - c) * p["man_eff_online"]) + s.pool; s.pool = 0.0
        else:
            ganho = g * c
            # sem central: a reserva da sala (estoque) limita o que fica esperando
            est = s.estoque_s()
            s.pool = min(s.pool + g * (1 - c), s.res(s.fase())[0] * (1 - c) * est)
        s.din += ganho; s.vida += ganho
        if E["pop"] > 0:
            s.cp += E["pop"] * E["S"] * dt * max(rendendo, 0.0)
            while s.nr < p["nr_max"] and s.cp >= s.limiar(s.nr + 1): s.nr += 1; s.inv()
        s.avancar_obras(dt); s.t += dt
    def estoque_s(s):
        """Segundos de produção que a reserva das salas guarda (média ponderada por renda bruta da classe)."""
        p = s.p; num = 0.0; den = 0.0
        for a, r, v in s.res(0)[1]:
            d = p["tipos"][r.t]
            e = p["estoque_mercado_s"] if r.t == "mercado" else (p["estoque_banca_s"] if r.t == "banca" else p["estoque_s"][d["cl"]])
            num += v * e; den += v
        return num / den if den > 0 else 900.0
    def ganho(s, a, t):
        r0 = s.renda_media(); d = s.p["tipos"][t]
        s.pisos[a].append(Sala(t, a)); s.used[a] += d["esp"]
        if d["alt"] == 2: s.used[a + 1] += d["esp"]
        s.cont[t] += 1; s.inv(); r1 = s.renda_media()
        s.pisos[a].pop(); s.used[a] -= d["esp"]
        if d["alt"] == 2: s.used[a + 1] -= d["esp"]
        s.cont[t] -= 1; s.inv(); return r1 - r0
    def opcoes(s):
        p = s.p; T = p["tipos"]; E = s.estado(); ops = []
        r0 = s.renda_media(); top = s.top()
        subs = [a for a in s.pisos if a < 0]
        pend_est = any(o["k"] == "est" for o in s.obras + s.fila)
        if len(subs) < p["sub_max"] and top >= 4 * (len(subs) + 1) + 2 and not pend_est and all(s.livres(a) < 3 for a in subs):
            c = s.custo_est(-(len(subs) + 1)); ops.append(("est", -(len(subs) + 1), c, 150.0 + 100.0 * len(subs)))
        livres = [a for a in sorted(s.pisos) if s.livres(a) >= 1]
        pos = [a for a in livres if a > 0]
        livres = [a for a in livres if a < 0] + sorted(set(pos[:2] + pos[-3:]))
        def aqui(a, t): return sum(1 for r in s.pisos[a] if r.t == t) + sum(1 for o in s.obras + s.fila if o["k"] == "sala" and o["t"] == t and o["a"] == a)
        thr = E["avg"]; pop = E["pop"]
        for a in livres:
            for t in T:
                d = T[t]
                if not s.pode_colocar(t, a) or not s.lib(t, a): continue
                if t == "escritorio" and aqui(a, t) >= (p["esc_max_andar"] if a <= 25 else 1): continue
                if t in ("lobby", "central", "area_verde") and aqui(a, t) >= 1: continue
                if p.get("bloq_serv") and d["cl"] == "servico": continue
                if t == "lobby" and s.cont[t] >= 1: continue
                cl = d["cl"]; c = s.custo(t, a); k = s.cont[t]
                if cl in ("apto", "loja", "escritorio", "gerador"):
                    g = s.ganho(a, t)
                    if g > 0: ops.append(("sala", (t, a), c, c / g))
                elif t == "central":
                    if E["cov"] < 0.97: ops.append(("sala", (t, a), c, 12.0 + 8 * k))
                elif t == "area_verde":
                    if E["verde"] < 0.9: ops.append(("sala", (t, a), c, 110.0 + 30 * k))
                elif t == "lobby": ops.append(("sala", (t, a), c, 160.0))
                elif t == "baterias":
                    if thr["thr_en"] < 0.99 and k < 4: ops.append(("sala", (t, a), c, 25.0 + 15 * k))
                elif cl == "servico":
                    # serviço só entra quando há estrela esperando por variedade ou cobertura baixa
                    cov = E["serv"][t] / max(1.0, pop)
                    if cov < 1.0 and pop >= d["pop"]: ops.append(("sala", (t, a), c, 55.0 + 25 * k + 30 * list(p["servicos"]).index(t)))
        tem_renda = any(o[0] == "sala" and p["tipos"][o[1][0]]["cl"] in ("apto", "loja", "escritorio") for o in ops)
        if not tem_renda and top < p["andar_max"] and not pend_est:
            c = s.custo_est(top + 1); ops.append(("est", top + 1, c, 3.0 * c / max(r0, 0.01)))
        if thr["thr_el"] < 0.97 and top >= 3:
            ops.append(("sala", ("elevador", 1), s.custo("elevador", 1), 50.0 + 12 * s.cont["elevador"]))
        s.renda_media()
        avg = {}
        for f, w in s.PESOS:
            _, ctb, mult = s.res(f)
            for a, r, v in ctb:
                old = avg.get(id(r), (0.0, r, a)); avg[id(r)] = (old[0] + w * v * mult, r, a)
        for k, (v, r, a) in avg.items():
            if r.n < p["niv_max"]:
                g = v * (nivel_mult(p, r.n + 1) / nivel_mult(p, r.n) - 1); c = s.custo_nivel(a, r); ops.append(("nivel", (a, r), c, c / max(g, 1e-9)))
            elif s.pode_estrela(r):
                g = v * p["estr_bonus"] / (1 + p["estr_bonus"] * (r.e - 1)); c = s.custo_estrela(a, r); ops.append(("estrela", (a, r), c, c / max(g, 1e-9)))
        for a, r in s.salas():
            if r.t == "central" and E["cov"] < 0.97 and r.n < p["central_niv_max"]:
                c = p["central_niv_custo"] * p["central_niv_taxa"] ** (r.n - 1) * s.fa(a); ops.append(("nivel_c", (a, r), c, 10.0 + 6 * r.n))
        return sorted(ops, key=lambda x: x[3])
    def sessao(s):
        guard = 0; s.espera = 0.0
        while guard < 40:
            guard += 1; feito = False
            ops = s.opcoes(); s.sujo = False
            for k, arg, c, _ in ops[:15]:
                if s.din < c: s.espera = c; break
                if k == "est": ok = s.comprar_est(arg)
                elif k == "sala": ok = s.comprar_sala(*arg)
                elif k == "nivel": ok = s.comprar_nivel(*arg)
                elif k == "nivel_c":
                    a, r = arg; ok = False
                    if s.din >= c: s.din -= c; r.n += 1; s.inv(); ok = True
                else: ok = s.comprar_estrela(*arg)
                if ok: feito = True; break
            if not feito: break
    def usar_gemas(s):
        p = s.p
        while s.ralo_i < len(p["ralos"]):
            tipo, c = p["ralos"][s.ralo_i]
            if tipo in ("fila", "dep"):
                occ = sum(1 for t2, _ in p["ralos"][:s.ralo_i + 1] if t2 == tipo)
                if (s.fila_x if tipo == "fila" else s.dep) >= occ: s.ralo_i += 1; continue
            if s.gemas < c: break
            s.gemas -= c; s.ralo_i += 1; s.gastos_gema[tipo] += c
            if tipo == "ped": s.ped += 1
            elif tipo == "fila": s.fila_x += 1
            else: s.dep += 1
            s.sujo = True

def selos_de(p, vida): return int(p["selo_k"] * math.sqrt(vida / p["selo_div"]))

def gemas_missao(p, top, min_ativos): 
    return p["gema_obras_total"] * min(1.0, (top - 1) / 39) + p["gema_resto_total"] * (1 - math.exp(-min_ativos / p["gema_resto_tau_min"]))

def simular(perfil, dias=30, p=P, prestigio=False, seed=7):
    rng = random.Random(seed)
    n_sess, dur_min = {"ativo": (10, 12), "casual": (3, 6), "offline": (1, 4)}[perfil]
    horas = [8 + i * (16 / n_sess) for i in range(n_sess)]
    renov_dia = {"ativo": 1.0, "casual": 1.0, "offline": 0.4}[perfil] * p["gema_renov_dia"]
    j = Jogo(p); j.t = 8 * 3600.0; t0 = j.t; run_t0 = j.t; fim = dias * 86400 + t0
    marcos = {}; runs = []; snaps = {}; snap_t = [60, 3600, 86400, 7 * 86400]
    ult = t0; prox_bot = 0.0; prox_ev = t0 + p["ev_intervalo"]; chegou40 = None
    min_at = 0.0; g_ren = 0.0; g_mis = 0.0; ult_dia = -1; nr_prev = 1; nrt = {}; total_ent = 0.0
    vistorias = 0
    while j.t < fim:
        hr = (j.t % 86400) / 3600
        em = any(h <= hr < h + dur_min / 60 for h in horas)
        if em:
            dtk = 5.0
            if j.t >= j.vip_prox: j.vip_ate = j.t + p["vip_dur"]; j.vip_prox = j.t + p["vip_cd"]; j.inv()
            if j.t >= prox_ev:
                prox_ev = j.t + rng.expovariate(1 / p["ev_intervalo"])
                tipos, pesos = zip(*p["ev_pesos"].items()); ev = rng.choices(tipos, pesos)[0]
                dia = j.fase() < 2
                if ev == "feira" and not dia: ev = "vip"
                if ev == "festa" and dia: ev = "vip"
                if ev == "vistoria":
                    if j.estado()["S"] < p["fiscal_sat"]: j.din = max(0.0, j.din - p["multa_s"] * j.renda_media())
                elif ev == "vip": j.vip_ate = j.t + p["vip_dur"]; j.inv()
                else: j.ev = (ev, j.t + (120 if ev == "apagao" else p["ev_dur"])); j.inv()
            if j.sujo or j.din >= j.espera or j.t >= prox_bot: j.sessao(); prox_bot = j.t + 60
            j.tick(dtk, 1.0); min_at += dtk / 60; ult = j.t
        else:
            cap = (p["off_cap_h"] + p["deposito_h"] * j.dep) * 3600
            j.tick(60.0, p["off_taxa"] if j.t - ult <= cap else 0.0)
        top = j.top()
        # gemas: missões (curva P3) + renováveis por dia com sessão
        alvo = gemas_missao(p, top, min_at)
        if alvo > g_mis: j.gemas += alvo - g_mis; g_mis = alvo; total_ent = g_mis + g_ren
        dia_n = int((j.t - t0) // 86400)
        if dia_n != ult_dia: ult_dia = dia_n; j.gemas += renov_dia; g_ren += renov_dia
        j.usar_gemas()
        rel = j.t - run_t0
        for k in (3, 5, 10, 15, 20, 30, 40):
            if top >= k and (len(runs), k) not in marcos: marcos[(len(runs), k)] = rel
        if j.nr > nr_prev:
            for q in range(nr_prev + 1, j.nr + 1): nrt[(len(runs), q)] = j.t - run_t0
            nr_prev = j.nr
        for st in snap_t:
            if rel >= st and (len(runs), st) not in snaps:
                E = j.estado(); niv = [r.n for a, r in j.salas()]; est = [r.e for a, r in j.salas()]
                snaps[(len(runs), st)] = dict(andar=top, salas=len(niv), renda=j.renda_media(), niv=sum(niv) / max(1, len(niv)), est=sum(est) / max(1, len(est)),
                                              S=E["S"], pop=E["pop"], nr=j.nr, cov=E["cov"], cen=j.cont["central"], V=E["V"], ped=j.n_ped(), acoes=dict(j.acoes))
        if prestigio and top >= p["andar_max"]:
            if chegou40 is None: chegou40 = j.t
            ganho_rel = (j.selos + selos_de(p, j.vida) - j.selos) * p["selo_bonus"] / (1 + p["selo_bonus"] * j.selos)
            if j.t - chegou40 >= 24 * 3600 and ganho_rel >= p["prest_min_ganho"] * 0 + 0.0:
                sel = j.selos + selos_de(p, j.vida)
                runs.append(dict(dur=j.t - run_t0, vida=j.vida, selos=sel, ganho=ganho_rel))
                nj = Jogo(p, selos=sel); nj.t = j.t; nj.vip_prox = j.vip_prox; nj.gemas = j.gemas; nj.ped = 1; nj.fila_x = j.fila_x; nj.dep = j.dep; nj.ralo_i = 0; nj.nr = 1 + int((j.nr - 1) * p["nr_keep"]); nj.cp = nj.limiar(nj.nr) if nj.nr > 1 else 0.0
                g_mis = 0.0; min_at = 0.0; j = nj; run_t0 = j.t; ult = j.t; chegou40 = None; nr_prev = j.nr
    j.nrt = nrt; j.runs = runs; j.g_mis = g_mis; j.g_ren = g_ren; j.min_at = min_at
    return j, marcos, snaps

def fmt(s):
    if s < 120: return f"{s:.0f}s"
    if s < 7200: return f"{s/60:.0f}min"
    if s < 172800: return f"{s/3600:.1f}h"
    return f"{s/86400:.1f}d"

def relatorio(perfil, dias, p=P, prestigio=False):
    from collections import Counter
    j, m, sn = simular(perfil, dias, p, prestigio)
    c = Counter(); n = Counter(); e = Counter()
    for a, r in j.salas(): c[("sub:" if a < 0 else "") + r.t] += 1; e[r.e] += 1; n[r.n] += 1
    E = j.estado(); out = [f"\n== {perfil} ({dias} dias{', com Reinauguração' if prestigio else ''}) =="]
    for run in sorted({k[0] for k in m}): out.append(f"rodada {run+1} marcos (andar: tempo): " + str({k[1]: fmt(v) for k, v in m.items() if k[0] == run}))
    if j.runs: out.append("reinaugurações: " + "; ".join(f"dur {fmt(r['dur'])}, vida {r['vida']:.2g}, selos {r['selos']}, ganho {r['ganho']*100:.0f}%" for r in j.runs))
    d = [j.res(f)[0] for f in (0, 1, 2)]
    out.append(f"fim: andar {j.top()}, subsolos {len([a for a in j.pisos if a<0])}, selos {j.selos}, renda média/s={j.renda_media():.0f} (bruta {j.bruta_media():.0f}; dia {d[0]:.0f}, noite {d[2]:.0f}), satisfação {E["S"]:.2f}, renda acumulada da rodada {j.vida:.3g}, variedade {E['V']}/{len(E['cats'])}: {sorted(E['cats'])}")
    out.append(f"moradores {E['pop']:.0f} (nível {j.nr}), equipe {E['staff']:.0f}, central cobre {E['cov']*100:.0f}% ({j.cont['central']} centrais), demanda comércio {E['D']:.0f} x capacidade {sum(E['cat_cap'].values()):.0f}, almoço {E['almoco']:.2f}, cat_f {({k: round(v,2) for k,v in E['cat_f'].items()})}")
    out.append(f"primeira compra {fmt(j.primeira_compra - 8*3600) if j.primeira_compra is not None else '-'}, primeira Central {fmt(j.primeira_central - 8*3600) if j.primeira_central else '-'}; nível dos moradores: " + str({k[1]: fmt(v) for k, v in sorted(j.nrt.items()) if k[0] == 0}))
    out.append(f"pedreiros={j.n_ped()}, fila extra {j.fila_x}, depósito {j.dep}, din={j.din:.3g}, gemas em mãos={j.gemas:.0f}, gemas entradas missões {j.g_mis:.0f} + renováveis {j.g_ren:.0f}, gastas {j.gastos_gema}, ped {j.ped}")
    out.append("salas: " + str(dict(c))); out.append("níveis: " + str(dict(sorted(n.items())))); out.append("estrelas: " + str(dict(sorted(e.items()))))
    for k in sorted(sn):
        q = sn[k]; out.append(f"foto r{k[0]+1} {fmt(k[1])}: andar {q['andar']}, {q['salas']} salas, renda {q['renda']:.3g}/s, nível {q['niv']:.1f}, ★ {q['est']:.1f}, S {q['S']:.2f}, moradores {q['pop']:.0f} (nv {q['nr']}), central {q['cov']*100:.0f}% ({q['cen']}), variedade {q['V']}, pedreiros {q['ped']}, ações {q['acoes']}")
    return "\n".join(out)

if __name__ == "__main__":
    dias = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    for pf in (sys.argv[2:] or ["ativo", "casual", "offline"]):
        print(relatorio(pf, dias, P, prestigio=(pf == "ativo" and (dias > 30 or __import__("os").environ.get("PREST")))), flush=True)
