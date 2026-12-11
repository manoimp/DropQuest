# Gera a arte oficial da árvore de passivas para o desenho "modo jogo" (Drop Builder): molduras de cada tipo de passiva
# (pequena, notável, pedra angular, encaixe de joia e as molduras de cada ascendência), os ícones e os efeitos coloridos
# que acendem atrás dos notáveis. A fonte é o Path of Building PoE2 (MIT), que guarda essa arte do jogo em texturas
# DDS comprimidas (BC1/BC7 + zstd) em src/TreeData/<versão>/. Aqui elas são abertas uma vez e viram 3 folhas .webp
# (atlas) + assets/arvore-jogo/mapa.js (onde cada imagem está na folha e o efeito de cada passiva).
#
# Rodar no desenvolvimento, quando sair patch novo (o app não baixa nada disso):
#   python -m pip install texture2ddecoder zstandard pillow
#   python scripts/gerar-arvore-jogo.py [versão do PoB, ex. v0.14.0 ou dev] [pasta da árvore, ex. 1_0]   (sem versão = a última publicada)
import io, json, os, struct, sys, urllib.request
from PIL import Image
import texture2ddecoder, zstandard

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SAIDA = os.path.join(RAIZ, 'assets', 'arvore-jogo')
CACHE = os.path.join(RAIZ, '.cache-arvore-jogo')
REPO = 'PathOfBuildingCommunity/PathOfBuilding-PoE2'
UA = {'User-Agent': 'DropQuest (github.com/manoimp/DropQuest)'}
ARVORE = sys.argv[2] if len(sys.argv) > 2 else '0_5'   # pasta da árvore dentro de src/TreeData (a 1_0 do PoB não tem os DDS em alta: os ícones novos vêm de gerar-arvore-jogo-ggg.py)

def baixar(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as r: return r.read()

def versao():
    if len(sys.argv) > 1: return sys.argv[1]
    return json.loads(baixar(f'https://api.github.com/repos/{REPO}/releases/latest'))['tag_name']

def arquivo(tag, nome):
    os.makedirs(os.path.join(CACHE, tag), exist_ok=True)
    p = os.path.join(CACHE, tag, nome)
    if not os.path.exists(p):
        print('  baixando', nome)
        with open(p, 'wb') as f: f.write(baixar(f'https://raw.githubusercontent.com/{REPO}/{tag}/src/TreeData/{ARVORE}/{nome}'))
    with open(p, 'rb') as f: return f.read()

# ---------- DDS: cabeçalho, camadas (texture array) e decodificação BC1/BC7/RGBA ----------
def camadas(dds):
    assert dds[:4] == b'DDS ', 'não é DDS'
    h, w = struct.unpack_from('<II', dds, 12)
    mips = max(1, struct.unpack_from('<I', dds, 28)[0])
    fourcc = dds[84:88]
    pos, n, fmt = 128, 1, None
    if fourcc == b'DX10':
        dxgi, _, _, n = struct.unpack_from('<IIII', dds, 128); pos = 148
        fmt = {71: 'bc1', 72: 'bc1', 98: 'bc7', 99: 'bc7', 28: 'rgba', 29: 'rgba', 87: 'bgra'}.get(dxgi)
    elif fourcc == b'DXT1': fmt = 'bc1'
    else: fmt = 'rgba'
    assert fmt, f'formato DXGI não suportado'
    def tam(mw, mh):
        if fmt in ('bc1', 'bc7'): return max(1, (mw + 3) // 4) * max(1, (mh + 3) // 4) * (8 if fmt == 'bc1' else 16)
        return mw * mh * 4
    lista = []
    for _ in range(n):
        dados = dds[pos:pos + tam(w, h)]
        lista.append((dados, w, h))
        for m in range(mips): pos += tam(max(1, w >> m), max(1, h >> m))
    return lista, fmt

def imagem(dados, w, h, fmt):
    if fmt == 'bc1': raw = texture2ddecoder.decode_bc1(dados, w, h)
    elif fmt == 'bc7': raw = texture2ddecoder.decode_bc7(dados, w, h)
    elif fmt == 'bgra': return Image.frombytes('RGBA', (w, h), dados, 'raw', 'BGRA')
    else: return Image.frombytes('RGBA', (w, h), dados)
    return Image.frombytes('RGBA', (w, h), raw, 'raw', 'BGRA')

def abrir(tag, nome):
    dds = zstandard.ZstdDecompressor().decompress(arquivo(tag, nome), max_output_size=1 << 31)
    lista, fmt = camadas(dds)
    return [imagem(d, w, h, fmt) for d, w, h in lista]

# ---------- folha (atlas): prateleiras, até 4096 px de largura ----------
def montar(sprites, nome, larg=4096):
    sprites = sorted(sprites, key=lambda s: -s[1].height)
    x = y = alt = 0; pos = {}
    for n, im in sprites:
        if x + im.width > larg: x, y, alt = 0, y + alt + 2, 0
        pos[n] = (x, y, im.width, im.height); x += im.width + 2; alt = max(alt, im.height)
    folha = Image.new('RGBA', (larg, y + alt))
    for n, im in sprites: folha.paste(im, pos[n][:2])
    folha.save(os.path.join(SAIDA, nome), 'WEBP', quality=88, method=6)
    print(f'  {nome}: {len(sprites)} imagens, {folha.width}x{folha.height}, {os.path.getsize(os.path.join(SAIDA, nome)) // 1024} KB')
    return pos

def main():
    tag = versao(); print('Path of Building', tag)
    os.makedirs(SAIDA, exist_ok=True)
    arv = json.loads(arquivo(tag, 'tree.json'))
    coords = arv['ddsCoords']
    nos = {int(k): n for k, n in arv['nodes'].items() if n}
    usados = {n['icon'].replace('.dds', '') for n in nos.values() if n.get('icon')}
    efeitos_usados = {n['activeEffectImage'] for n in nos.values() if n.get('activeEffectImage')}

    # 1) molduras: passiva pequena, notável, pedra angular, joia, meio da ascendência e as molduras de cada ascendência
    molduras = []
    for f in ['group-background_112_112_BC7.dds.zst', 'group-background_160_164_BC7.dds.zst', 'group-background_228_232_BC7.dds.zst',
              'group-background_168_172_BC7.dds.zst', 'group-background_216_216_BC7.dds.zst', 'group-background_100_100_BC7.dds.zst']:
        imgs = abrir(tag, f)
        for n, c in coords[f].items():
            if n.lower().startswith('art/'): continue   # molduras de outras ligas (oráculo, unção)
            x, y, w, h, cam = c
            molduras.append((n, imgs[cam - 1].crop((x, y, x + w, y + h))))
    # 2) ícones das passivas (64 px as pequenas, 128 px notáveis e pedras angulares)
    icones = {}
    for f in ['skills_64_64_BC1.dds.zst', 'skills_128_128_BC1.dds.zst', 'skills_172_172_BC1.dds.zst', 'skills_176_176_BC1.dds.zst']:
        imgs = abrir(tag, f)
        for n, cam in coords[f].items():
            chave = n.replace('.dds', '')
            if chave in usados and chave not in icones: icones[chave] = imgs[cam - 1].convert('RGB').convert('RGBA')
    # 3) efeitos coloridos atrás dos notáveis (774 px no jogo; 256 px aqui bastam)
    efeitos = []
    f = 'mastery-active-effect_784_776_BC7.dds.zst'; imgs = abrir(tag, f)
    for n, c in coords[f].items():
        if n not in efeitos_usados: continue
        x, y, w, h, cam = c
        efeitos.append((n, imgs[cam - 1].crop((x, y, x + w, y + h)).resize((256, 256), Image.LANCZOS)))

    # 4) arte redonda de cada ascendência (o círculo do meio da árvore no jogo): 1500 px no jogo, 640 px aqui, um arquivo
    #    por ascendência em assets/arvore-jogo/ascendencias/ (o app usa no lugar do retrato da wiki)
    pasta_asc = os.path.join(SAIDA, 'ascendencias'); os.makedirs(pasta_asc, exist_ok=True)
    f = 'ascendancy-background_1500_1500_BC7.dds.zst'; imgs = abrir(tag, f); artes = {}
    for n, cam in coords[f].items():
        if not n.startswith('Classes'): continue
        nome = n[len('Classes'):]; arq = ''.join(ch if ch.isalnum() else '-' for ch in nome.lower()) + '.webp'
        imgs[cam - 1].resize((640, 640), Image.LANCZOS).save(os.path.join(pasta_asc, arq), 'WEBP', quality=86, method=6); artes[nome] = 'ascendencias/' + arq
    print(f'  ascendencias: {len(artes)} artes, {sum(os.path.getsize(os.path.join(SAIDA, a)) for a in artes.values()) // 1024} KB')

    mapa = {'pob': tag, 'folhas': ['molduras.webp', 'icones.webp', 'efeitos.webp'], 's': {}, 'efeito': {}, 'arteAsc': artes}
    for i, (lista, nome) in enumerate([(molduras, 'molduras.webp'), (list(icones.items()), 'icones.webp'), (efeitos, 'efeitos.webp')]):
        for n, p in montar(lista, nome).items(): mapa['s'][n] = [i, *p]
    for h, n in nos.items():
        if n.get('activeEffectImage') in mapa['s']: mapa['efeito'][h] = n['activeEffectImage']
    with open(os.path.join(SAIDA, 'mapa.js'), 'w', encoding='utf-8') as f:
        f.write('// Gerado por scripts/gerar-arvore-jogo.py: onde cada imagem da arte oficial da árvore está nas folhas (atlas).\n')
        f.write('// Fonte: Path of Building PoE2 ' + tag + ' (MIT), arte do jogo © Grinding Gear Games.\n')
        f.write('window.ARVORE_JOGO = ' + json.dumps(mapa, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print(f'ok: {len(molduras)} molduras, {len(icones)}/{len(usados)} ícones, {len(efeitos)} efeitos, {len(mapa["efeito"])} passivas com efeito')

if __name__ == '__main__': main()
