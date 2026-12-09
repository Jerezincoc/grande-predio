import json, sys
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
import sim_v04 as S, numeros as N
P = S.P
wb = openpyxl.Workbook()
def sheet(nome, cab, linhas, larg=None):
    ws = wb.create_sheet(nome)
    ws.append(cab)
    for c in ws[1]: c.font = Font(bold=True, color="FFFFFF"); c.fill = PatternFill("solid", fgColor="3A4A5C")
    for l in linhas: ws.append(list(l))
    for i, w in enumerate(larg or [], 1): ws.column_dimensions[openpyxl.utils.get_column_letter(i)].width = w
    ws.freeze_panes = "A2"
    return ws
wb.remove(wb.active)
cores = {"FONTE": "D5E8D4", "PROJETO": "DAE8FC", "HERDADO": "FFF2CC", "INVENTADO": "F8CECC"}
ws = sheet("Números e origem", ["Grupo", "Número", "Valor", "Origem", "Nota / fonte"], [[g, n, str(v), t, nt] for g, n, v, t, nt in N.L], [16, 58, 24, 12, 90])
for row in ws.iter_rows(min_row=2):
    row[3].fill = PatternFill("solid", fgColor=cores[row[3].value])
T = P["tipos"]
rows = []
for t, d in T.items():
    rows.append([t, d["esp"], d["alt"], d["cl"], d["custo"], d["taxa"], d["tempo"], d["renda"], d.get("pessoas", ""), d.get("staff", ""), d.get("cap", d.get("atende", "")), d["pop"], d["nr"],
                 f"=E{len(rows)+2}*F{len(rows)+2}^9", f"=IF(H{len(rows)+2}>0,E{len(rows)+2}/H{len(rows)+2},\"\")", f"=IF(H{len(rows)+2}>0,H{len(rows)+2}/(B{len(rows)+2}*C{len(rows)+2}),\"\")"])
sheet("Catálogo", ["sala", "espaços", "andares", "classe", "custo base", "taxa", "tempo base s", "renda base /s", "moradores", "funcionários", "capacidade (clientes ou atendidos)", "libera: moradores", "libera: nível", "custo da 10ª unidade (andar 1)", "retorno do 1º (s)", "renda por espaço /s"], rows, [14, 9, 8, 12, 11, 8, 12, 13, 10, 12, 18, 12, 10, 16, 14, 14])
sheet("Dependências", ["Estrela", "Moradia: categorias distintas exigidas", "Escritório: categorias exigidas", "Satisfação mínima", "Nível mínimo dos moradores"],
      [[f"★{i+1}", P["var_apto"][i], P["var_esc"][i], P["estr_sat"][i], P["estr_nr"][i]] for i in range(1, 5)], [10, 34, 30, 18, 24])
ws = wb["Dependências"]; ws.append([]); ws.append(["Categorias que contam: banca, padaria, mercado, faz-tudo, lavanderia, segurança, creche, área verde, central. Serviço conta se atende pelo menos 50% dos moradores. Escritório conta só banca, padaria, mercado, segurança e faz-tudo."])
sheet("Combos", ["Combo", "Bônus", "Quem recebe", "Regra"], [
    ["Café da manhã", P["combos"]["cafe_da_manha"], "comércio do andar", "padaria + banca no mesmo andar"],
    ["Vila", P["combos"]["vila"], "moradia do andar", "2 tipos de moradia pequena no mesmo andar"],
    ["Hora do almoço", P["combos"]["hora_do_almoco"], "escritório (e metade para comércio)", "escritório + padaria no mesmo andar ou vizinho"],
    ["Lar completo", P["combos"]["lar_completo"], "moradia do andar", "moradia + lavanderia + faz-tudo no andar"],
    ["Guarita", P["combos"]["guarita"], "escritório", "escritório + segurança no andar"],
    ["Crechinha", P["combos"]["crechinha"], "moradia do andar", "casa família + creche no andar"],
    ["Pátio", P["combos"]["pateo"], "moradia do andar", "2+ moradias e área verde no andar ou vizinho"]], [18, 9, 34, 60])
sheet("Gemas", ["Ralo", "Ordem", "Preço", "Efeito"], [[tp, i + 1, c, {"ped": "+1 pedreiro", "fila": "+1 vaga na fila de obras", "dep": "+2 h no teto offline"}.get(tp, "")] if False else [tp, i + 1, c, {"ped": "+1 pedreiro", "fila": "+1 vaga na fila de obras", "dep": "+2 h no teto offline"}[tp]] for i, (tp, c) in enumerate(P["ralos"])], [10, 8, 8, 30])
ws = wb["Gemas"]; ws.append([]); ws.append(["Ralos fora do simulador (decisão do P3/P4): acelerar obra 1 gema por 10 min; detalhes de ambiente 5 a 30 gemas (~30 itens, só visuais); troca extra de diária 1 gema; kit de reinauguração 10 gemas."])
ws.append(["Soma dos ralos simulados:", "", sum(c for _, c in P["ralos"])])
ws.append(["Entradas: 331 gemas únicas + 31 por semana no máximo (P3)."])
res = json.load(open("resultados.json")) if len(sys.argv) > 1 else {}
if res:
    sheet("Resultados 30 dias", ["Perfil", "andar 3", "andar 5", "andar 10", "andar 20", "andar 30", "andar 40", "andar final", "renda/s final", "moradores", "central", "gemas gastas"],
          [[k] + [v["m"].get(str(a), "-") for a in (3, 5, 10, 20, 30, 40)] + [v["andar"], v["renda"], v["pop"], v["cen"], v["gemas_gastas"]] for k, v in res["perfis"].items()], [10] + [11] * 11)
    if "var" in res: sheet("Variantes (10 dias)", ["Variante", "andar", "marcos", "renda/s", "estrelas 5", "salas", "variedade", "satisfação", "salas por classe"], [[k, v["andar"], json.dumps(v["m"], ensure_ascii=False), v["renda"], v["est5"], v["n"], v["V"], v["S"], json.dumps(v["cl"], ensure_ascii=False)] for k, v in res["var"].items()], [30, 8, 70, 10, 10, 8, 10, 10, 70])
wb.save(sys.argv[2] if len(sys.argv) > 2 else "planilha_economia_v05.xlsx")
print("ok")
