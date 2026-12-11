# Completa a arte "modo jogo" da árvore (assets/arvore-jogo) para a árvore nova da GGG (data/arvore.json, gerada por
# scripts/gerar-arvore-ggg.js), usando os sprites OFICIAIS do export da GGG:
#   https://github.com/grindinggear/poe2-skilltree-export (assets/skills.webp, mastery-effect-active.webp + .json)
#
# As folhas em alta (molduras.webp, icones.webp, efeitos.webp, de scripts/gerar-arvore-jogo.py) continuam valendo.
# Aqui entram só o que falta nelas, numa folha a mais por tipo (molduras-ggg.webp, icones-ggg.webp, efeitos-ggg.webp):
#   - as molduras genéricas de ascendência da 1.0 (para as ascendências sem moldura própria)
#   - ícones das passivas novas (o sprite da GGG é pequeno: 34/49/68 px; vai para 64/128/128 px)
#   - os efeitos coloridos das maestrias que ainda não estavam na folha
# E o mapa "efeito" (o brilho atrás do notável aceso) é refeito pela árvore nova: notável de um grupo que tem
# maestria acende o efeito dessa maestria.
#
# Uso (no desenvolvimento, depois do gerar-arvore-ggg.js):
#   python scripts/gerar-arvore-jogo-ggg.py <pasta do poe2-skilltree-export clonado>
import json, os, sys
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SAIDA = os.path.join(RAIZ, 'assets', 'arvore-jogo')
GGG = sys.argv[1]

def ler_mapa():
    t = open(os.path.join(SAIDA, 'mapa.js'), encoding='utf-8').read()
    return json.loads(t[t.index('{'):t.rindex('}') + 1])

def sprites(nome):
    j = json.load(open(os.path.join(GGG, 'assets', nome + '.json'), encoding='utf-8'))['frames']
    im = Image.open(os.path.join(GGG, 'assets', nome + '.webp')).convert('RGBA')
    return im, j

def montar(lista, nome, larg=2048):
    lista = sorted(lista, key=lambda s: -s[1].height)
    x = y = alt = 0; pos = {}
    for n, im in lista:
        if x + im.width > larg: x, y, alt = 0, y + alt + 2, 0
        pos[n] = (x, y, im.width, im.height); x += im.width + 2; alt = max(alt, im.height)
    folha = Image.new('RGBA', (larg, max(1, y + alt)))
    for n, im in lista: folha.paste(im, pos[n][:2])
    folha.save(os.path.join(SAIDA, nome), 'WEBP', quality=90, method=6)
    print(f'  {nome}: {len(lista)} imagens, {folha.width}x{folha.height}, {os.path.getsize(os.path.join(SAIDA, nome)) // 1024} KB')
    return pos

def main():
    mapa = ler_mapa()
    # tira o que uma rodada anterior deste script pôs (as folhas extras são refeitas do zero)
    extras = [i for i, f in enumerate(mapa['folhas']) if f.endswith('-ggg.webp')]
    mapa['s'] = {k: v for k, v in mapa['s'].items() if v[0] not in extras}
    mapa['folhas'] = [f for f in mapa['folhas'] if not f.endswith('-ggg.webp')]

    arv = json.load(open(os.path.join(RAIZ, 'data', 'arvore.json'), encoding='utf-8'))
    dados = json.load(open(os.path.join(GGG, 'data.json'), encoding='utf-8'))

    # 1) ícones que faltam
    usados = {n[5] for n in arv['nos'].values() if n[5]}
    falta = usados - set(mapa['s'])
    im, fr = sprites('skills'); tam = {'normalActive': 64, 'notableActive': 128, 'keystoneActive': 128}
    icones = {}
    for k, v in fr.items():
        pre, caminho = k.split(':', 1); chave = caminho.rsplit('.', 1)[0]
        if chave not in falta or chave in icones: continue
        f = v['frame']; t = tam.get(pre, 64)
        icones[chave] = im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((t, t), Image.LANCZOS)
    # notável usa o sprite maior quando a mesma imagem vem nos dois tamanhos (o dict guarda o primeiro: refaz o maior)
    for k, v in fr.items():
        pre, caminho = k.split(':', 1); chave = caminho.rsplit('.', 1)[0]
        if chave in icones and pre != 'normalActive' and icones[chave].width < 128:
            f = v['frame']; icones[chave] = im.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((128, 128), Image.LANCZOS)

    # 2) efeitos das maestrias que faltam (244 px no sprite; 256 px como os da folha em alta)
    porGrupo = {n['group']: n['activeEffectImage'].rsplit('.', 1)[0] for n in dados['nodes'].values() if n.get('isMastery') and n.get('activeEffectImage')}
    im2, fr2 = sprites('mastery-effect-active'); efeitos = {}
    for k, v in fr2.items():
        chave = k.split(':', 1)[1].rsplit('.', 1)[0]
        if chave in set(porGrupo.values()) and chave not in mapa['s']:
            f = v['frame']; efeitos[chave] = im2.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((256, 256), Image.LANCZOS)

    # 3) molduras genéricas de ascendência da 1.0 (as ascendências novas não têm moldura própria na folha em alta)
    im3, fr3 = sprites('frame'); molduras = {}
    for k, v in fr3.items():
        chave = k.split(':', 1)[1]
        if chave.startswith('Ascendancy') and chave not in mapa['s']:
            f = v['frame']; molduras[chave] = im3.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((f['w'] * 2, f['h'] * 2), Image.LANCZOS)

    for lista, nome in [(list(molduras.items()), 'molduras-ggg.webp'), (list(icones.items()), 'icones-ggg.webp'), (list(efeitos.items()), 'efeitos-ggg.webp')]:
        if not lista: continue
        i = len(mapa['folhas']); mapa['folhas'].append(nome)
        for n, p in montar(lista, nome).items(): mapa['s'][n] = [i, *p]

    # 4) brilho atrás do notável aceso: o efeito da maestria do grupo dele
    mapa['efeito'] = {}
    for h, n in dados['nodes'].items():
        if h in arv['nos'] and n.get('isNotable') and not n.get('ascendancyId') and porGrupo.get(n.get('group')) in mapa['s']:
            mapa['efeito'][h] = porGrupo[n['group']]
    mapa['ggg'] = 'poe2-skilltree-export'

    with open(os.path.join(SAIDA, 'mapa.js'), 'w', encoding='utf-8') as f:
        f.write('// Gerado por scripts/gerar-arvore-jogo.py (folhas em alta, Path of Building PoE2, MIT) e completado por\n')
        f.write('// scripts/gerar-arvore-jogo-ggg.py (sprites oficiais do poe2-skilltree-export). Arte do jogo © Grinding Gear Games.\n')
        f.write('window.ARVORE_JOGO = ' + json.dumps(mapa, separators=(',', ':'), ensure_ascii=False) + ';\n')
    ainda = sorted(usados - set(mapa['s']))
    print(f'ok: {len(icones)} ícones novos, {len(efeitos)} efeitos novos, {len(mapa["efeito"])} notáveis com brilho; sem ícone: {len(ainda)} {ainda[:5]}')

if __name__ == '__main__': main()
