#!/usr/bin/env python3
"""Valida planes de estudio en JSON (formato de la malla interactiva).
Uso:  python validar_pensum.py plan.json [otro.json ...]
      python validar_pensum.py carpeta/            (valida todos los .json)
      python validar_pensum.py carpeta/ --indice   (además escribe carpeta/index.json)
Código de salida 1 si hay ERRORES. Los AVISOS no bloquean."""
import json, sys, os, glob, collections

ESTADOS = {"borrador", "comunitario", "verificado"}

def reqs(m):
    out = []
    for p in m.get("prerrequisitos", []):
        out += [p] if isinstance(p, str) else p.get("o", [])
    return out

def validar(d):
    E, A = [], []
    c = d.get("carrera") or {}
    for k in ("nombre", "universidad", "slug", "version", "fuente", "periodo"):
        if not c.get(k): E.append(f"carrera.{k} falta")
    if c.get("estado") not in ESTADOS: E.append(f"carrera.estado debe ser uno de {sorted(ESTADOS)}")
    if not (c.get("creditos_totales") or 0) > 0: E.append("carrera.creditos_totales falta")
    mats = d.get("materias") or []
    bols = d.get("bolsas") or []
    if not mats: E.append("no hay materias"); return E, A
    ids = [m.get("id") for m in mats]
    for i, n in collections.Counter(ids).items():
        if n > 1: E.append(f"id repetido: {i}")
    S = set(ids)
    tips = set((c.get("componentes") or {}).keys())
    for m in mats:
        w = f"{m.get('id')} {m.get('nombre')}"
        if not m.get("id") or not m.get("nombre"): E.append(f"materia sin id o nombre: {w}")
        if not isinstance(m.get("creditos"), (int, float)) or m["creditos"] < 0: E.append(f"{w}: créditos inválidos")
        elif m["creditos"] == 0 and not m.get("nota"): A.append(f"{w}: 0 créditos sin nota que lo explique")
        if not (0 <= m.get("creditos_min_aprobados", 0) <= (c.get("creditos_totales") or 0)): E.append(f"{w}: creditos_min_aprobados inválido")
        if tips and m.get("tipologia") not in tips: E.append(f"{w}: tipologia {m.get('tipologia')!r} no está en componentes")
        for r in reqs(m) + list(m.get("correquisitos", [])):
            if r not in S: E.append(f"{w}: referencia inexistente {r}")
            if r == m.get("id"): E.append(f"{w}: se referencia a sí misma")
        for a in m.get("avance", []):
            if not (0 < a.get("p", 0) <= 100): E.append(f"{w}: avance inválido {a}")
            if a.get("c") != "*" and a.get("c") not in tips: E.append(f"{w}: avance con componente desconocido {a.get('c')!r}")
    nm = collections.Counter(m.get("nombre") for m in mats)
    for n, k in nm.items():
        if k > 1: A.append(f"nombre repetido: {n}")
    # ciclos (solo prerrequisitos)
    g = {i: [] for i in S}; ind = {i: 0 for i in S}
    for m in mats:
        for r in reqs(m):
            if r in S: g[r].append(m["id"]); ind[m["id"]] += 1
    q = [i for i in S if ind[i] == 0]; vis = 0
    while q:
        x = q.pop(); vis += 1
        for y in g[x]:
            ind[y] -= 1
            if ind[y] == 0: q.append(y)
    if vis < len(S): E.append("hay un ciclo de prerrequisitos")
    for b in bols:
        for k in ("id", "nombre", "tipologia", "creditos_requeridos"):
            if not b.get(k): E.append(f"bolsa sin {k}: {b}")
        ops = b.get("opciones") or []; so = {o.get("id") for o in ops}
        if len(so) != len(ops): E.append(f"bolsa {b.get('id')}: opciones con id repetido o vacío")
        for o in ops:
            if not o.get("nombre") or not (o.get("creditos") or 0) > 0: E.append(f"opción incompleta en {b.get('id')}: {o}")
            for x in o.get("prerrequisitos", []):
                if x not in S and x not in so: E.append(f"opción {o.get('id')}: referencia inexistente {x}")
        sm = b.get("semestres")
        if sm and sum(sm.values()) != b.get("creditos_requeridos"):
            E.append(f"bolsa {b.get('id')}: semestres suman {sum(sm.values())}, requeridos {b.get('creditos_requeridos')}")
    # créditos por componente y total
    tot = collections.Counter()
    for m in mats: tot[m.get("tipologia")] += m.get("creditos", 0)
    for b in bols: tot[b.get("tipologia")] += b.get("creditos_requeridos", 0)
    for k, v in (c.get("componentes") or {}).items():
        if tot[k] != v: E.append(f"componente {k}: suman {tot[k]} créditos, el plan dice {v}")
    suma = sum(tot.values())
    if c.get("creditos_totales") and suma != c["creditos_totales"]:
        E.append(f"créditos totales: suman {suma}, el plan dice {c['creditos_totales']}")
    # semestres
    con = [m for m in mats if m.get("semestre_sugerido")]
    if not con: A.append("sin semestre_sugerido: la página usará niveles calculados")
    elif len(con) < len(mats): E.append("hay materias con semestre_sugerido y otras sin él")
    else:
        sem = {m["id"]: m["semestre_sugerido"] for m in mats}
        for m in mats:
            for r in reqs(m):
                if r in sem and sem[r] >= sem[m["id"]]: E.append(f"{m['id']} ({sem[m['id']]}) no va después de su prerrequisito {r} ({sem[r]})")
            for r in m.get("correquisitos", []):
                if r in sem and sem[r] > sem[m["id"]]: E.append(f"{m['id']}: correquisito {r} en un semestre posterior")
        hdr = c.get("creditos_por_semestre_pdf")
        if hdr:
            for s in range(1, len(hdr) + 1):
                t = sum(m["creditos"] for m in mats if sem[m["id"]] == s)
                t += sum((b.get("semestres") or {}).get(str(s), 0) for b in bols)
                if t != hdr[s - 1]: E.append(f"semestre {s}: suma {t}, el PDF dice {hdr[s-1]}")
        tipb = {b["id"]: b["tipologia"] for b in bols}
        def antes(s, comp):
            if comp == "*":
                return sum(m["creditos"] for m in mats if sem[m["id"]] < s) + sum(v for b in bols for k, v in (b.get("semestres") or {}).items() if int(k) < s)
            return sum(m["creditos"] for m in mats if sem[m["id"]] < s and m["tipologia"] == comp) + sum(v for b in bols if b["tipologia"] == comp for k, v in (b.get("semestres") or {}).items() if int(k) < s)
        for m in mats:
            mn = m.get("creditos_min_aprobados", 0)
            if antes(sem[m["id"]], "*") < mn: A.append(f"{m['id']}: los {mn} créditos aprobados que pide no se alcanzan antes de su semestre sugerido")
            for a in m.get("avance", []):
                tt = suma if a["c"] == "*" else (c.get("componentes") or {}).get(a["c"], 0)
                if antes(sem[m["id"]], a["c"]) < a["p"] * tt / 100 - 1e-9:
                    A.append(f"{m['id']}: el avance {a['p']}% de {a['c']} no se alcanza antes de su semestre sugerido")
    n_nota = sum(1 for m in mats if m.get("nota"))
    if n_nota: A.append(f"{n_nota} materias con nota (datos por confirmar)")
    if c.get("estado") == "verificado" and n_nota: A.append("estado 'verificado' pero hay materias con nota pendiente")
    return E, A

def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    rutas = []
    for a in args:
        rutas += sorted(glob.glob(os.path.join(a, "*.json"))) if os.path.isdir(a) else [a]
    rutas = [r for r in rutas if os.path.basename(r) != "index.json"]
    if not rutas: print(__doc__); sys.exit(2)
    mal = 0; slugs = collections.Counter(); idx = []
    for r in rutas:
        d = json.load(open(r, encoding="utf8"))
        E, A = validar(d); c = d.get("carrera", {})
        slugs[c.get("slug")] += 1
        print(f"\n== {os.path.basename(r)}: {c.get('universidad')} · {c.get('nombre')} · {len(d.get('materias', []))} materias")
        for e in E: print("  ERROR", e)
        for a in A: print("  aviso", a)
        if not E: print("  OK")
        mal += bool(E)
        idx.append({"slug": c.get("slug"), "u": c.get("universidad"), "sede": c.get("sede", ""), "f": c.get("facultad", ""), "n": c.get("nombre"), "e": {"borrador": "Borrador", "verificado": "Verificado", "comunitario": "Comunitario"}.get(c.get("estado"), ""), "version": c.get("version"), "archivo": os.path.basename(r)})
    for s, n in slugs.items():
        if n > 1: print(f"\nERROR slug repetido entre archivos: {s}"); mal += 1
    if "--indice" in sys.argv and args and os.path.isdir(args[0]) and not mal:
        json.dump(idx, open(os.path.join(args[0], "index.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
        print(f"\nÍndice escrito: {os.path.join(args[0], 'index.json')} ({len(idx)} planes)")
    print(f"\n{len(rutas)} archivo(s), {mal} con errores")
    sys.exit(1 if mal else 0)

if __name__ == "__main__": main()
