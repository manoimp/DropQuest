"""Gera data/arvore.json: a árvore de passivas do PoE2 para o app desenhar a árvore de cada ato das builds.
Uso: python -I scripts/gerar-arvore.py [versão do Path of Building, padrão 0_5]

- Posições, nomes, bônus e ligações: tree.lua do Path of Building (PoE2), licença MIT (data/LICENCA-PathOfBuilding.txt).
  O arquivo é lido como DADOS (o Lua não é executado).
- Nome interno de cada passiva (o que vem no .build do planejador do jogo, ex.: "projectiles18"): RePoE (dados do jogo).

Formato de saída (compacto):
  nos: { "<número do nó>": [x, y, tipo, nome, [bônus], ícone, ascendência] }
       tipo: 0 pequeno, 1 notável, 2 pedra angular (keystone), 3 encaixe de joia, 4 início de classe,
             5 pequeno de ascendência, 6 notável de ascendência, 7 início de ascendência
  lig: [[a, b]] ou [[a, b, cx, cy, r]] quando a ligação é um arco (centro e raio)
  ligAsc: as ligações entre passivas de uma mesma ascendência, no mesmo formato
  ids: { "<nome interno>": número do nó }
"""
import json, math, re, sys, urllib.request, os

VER = sys.argv[1] if len(sys.argv) > 1 else "0_5"
URL_POB = f"https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/dev/src/TreeData/{VER}/tree.lua"
URL_REPOE = "https://repoe-fork.github.io/poe2/passive_skill_trees/Default.min.json"
SAIDA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "arvore.json")

TOK = re.compile(r'\s+|--[^\n]*|(?P<s>"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')|(?P<n>-?\d+(?:\.\d+)?(?:[eE][-+]?\d+)?)|(?P<w>[A-Za-z_]\w*)|(?P<p>[{}\[\]=,;])')


def tokens(t):
    i = 0
    while i < len(t):
        m = TOK.match(t, i)
        if not m:
            raise ValueError(f"não entendi o arquivo perto de: {t[i:i + 40]!r}")
        i = m.end()
        if m.lastgroup:
            yield m.lastgroup, m.group(m.lastgroup)


class Leitor:
    def __init__(self, texto):
        self.t = list(tokens(texto)) + [("fim", "")]
        self.i = 0

    def valor(self):
        k, v = self.t[self.i]
        self.i += 1
        if k == "s":
            return re.sub(r"\\(n|.)", lambda m: "\n" if m[1] == "n" else m[1], v[1:-1])
        if k == "n":
            return float(v) if re.search(r"[.eE]", v) else int(v)
        if k == "w":
            return {"true": True, "false": False, "nil": None}[v]
        if (k, v) != ("p", "{"):
            raise ValueError(f"valor inesperado: {v!r}")
        d, n = {}, 1
        while self.t[self.i] != ("p", "}"):
            a, b = self.t[self.i], self.t[self.i + 1]
            if a == ("p", "["):
                self.i += 1
                chave = self.valor()
                assert self.t[self.i] == ("p", "]") and self.t[self.i + 1] == ("p", "=")
                self.i += 2
                d[chave] = self.valor()
            elif a[0] == "w" and b == ("p", "="):
                self.i += 2
                d[a[1]] = self.valor()
            else:
                d[n] = self.valor()
                n += 1
            if self.t[self.i] in (("p", ","), ("p", ";")):
                self.i += 1
        self.i += 1
        return [d[k] for k in range(1, len(d) + 1)] if d and set(d) == set(range(1, len(d) + 1)) else d


def baixar(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "DropQuest-gerador"}), timeout=120) as r:
        return r.read().decode("utf-8")


def main():
    txt = baixar(URL_POB)
    a = Leitor(txt[txt.index("{"):]).valor()
    C = a["constants"]
    R, ANG = C["orbitRadii"], C["orbitAnglesByOrbit"]
    grupos = a["groups"]
    grupo = (lambda g: grupos[g - 1]) if isinstance(grupos, list) else (lambda g: grupos[g])
    brutos = {n["skill"]: n for n in (a["nodes"].values() if isinstance(a["nodes"], dict) else a["nodes"]) if n.get("skill") is not None}
    nos, pos = {}, {}
    for k, n in brutos.items():
        if n.get("isOnlyImage") or "group" not in n:
            continue
        g, o = grupo(n["group"]), n["orbit"]
        ang = ANG[o][n["orbitIndex"]]
        asc = n.get("ascendancyName") or ""
        if asc:
            tipo = 7 if n.get("isAscendancyStart") else 6 if n.get("isNotable") else 5
        else:
            tipo = 4 if n.get("classesStart") else 2 if n.get("isKeystone") else 1 if n.get("isNotable") else 3 if n.get("isJewelSocket") else 0
        x, y = round(g["x"] + math.sin(ang) * R[o], 1), round(g["y"] - math.cos(ang) * R[o], 1)
        pos[k] = (x, y, n["group"], o)
        nos[k] = [x, y, tipo, n.get("name", ""), n.get("stats") or [], (n.get("icon") or "").replace(".dds", ""), asc]
    lig, ligAsc = {}, {}
    for k in nos:
        # as ligações da ascendência ficam numa lista à parte (ligAsc): o app desenha o caminho dela em miniatura
        # dentro do círculo do centro; as da árvore principal em lig
        for c in brutos[k].get("connections") or []:
            j = c["id"]
            if j not in nos or j == k or bool(nos[k][6]) != bool(nos[j][6]) or (nos[k][6] and nos[k][6] != nos[j][6]):
                continue
            (ax, ay, ag, ao), (bx, by, bg, bo) = pos[k], pos[j]
            arco = None
            orb = c.get("orbit") or 0
            dx, dy = bx - ax, by - ay
            dist = math.hypot(dx, dy)
            if orb and abs(orb) < len(R):
                r, sn = R[abs(orb)], 1 if orb > 0 else -1
                if 0 < dist < 2 * r:
                    h = math.sqrt(r * r - dist * dist / 4) * sn
                    arco = [ax + dx / 2 + h * dy / dist, ay + dy / 2 - h * dx / dist, r]
            elif orb == 0 and ag == bg and ao == bo and ao > 0:
                g = grupo(ag)
                arco = [g["x"], g["y"], R[ao]]
            (ligAsc if nos[k][6] else lig)[tuple(sorted((k, j)))] = [k, j] + ([round(v, 1) for v in arco] if arco else [])
    d = json.loads(baixar(URL_REPOE))
    ids = {p["id"]: int(h) for h, p in d["passives"].items() if p.get("id") and int(h) in nos}
    json.dump({"v": VER.replace("_", "."), "fonte": "Path of Building (MIT) + RePoE", "nos": nos, "lig": list(lig.values()), "ligAsc": list(ligAsc.values()), "ids": ids},
              open(SAIDA, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    cont = {}
    for n in nos.values():
        cont[n[2]] = cont.get(n[2], 0) + 1
    print(f"árvore {VER}: {len(nos)} nós {cont}, {len(lig)} ligações, {len(ids)} nomes internos -> {os.path.normpath(SAIDA)} ({os.path.getsize(SAIDA) // 1024} KB)")


if __name__ == "__main__":
    main()
