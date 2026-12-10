# Gera a versão ACESA de cada habilidade dos Mestres do Atlas (assets/mestres/icones/<id>-on.webp), como no jogo:
# a pedra/madeira continua apagada e só o glifo acende na cor do mestre, mantendo o relevo, com um brilho em volta.
# Cada mestre tem uma arte diferente:
#   Doryani: pedra clara com glifo em alto-relevo (glifo = parte CLARA do miolo)
#   Jado:    treliça de bronze (glifo = metal CLARO sobre os vãos escuros)
#   Hilda:   madeira clara com runa entalhada (glifo = parte ESCURA do miolo)
# Rodar à mão quando os ícones mudarem: python scripts/gerar-mestres-acesos.py  (precisa do Pillow)
import os
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

PASTA = os.path.join(os.path.dirname(__file__), '..', 'assets', 'mestres', 'icones')
COR = {'Doryani': (255, 0, 55), 'Jado': (242, 181, 58), 'Hilda': (46, 230, 214)}
# claro = o glifo é a parte clara; corte = percentil do miolo que separa glifo e fundo
REGRA = {'Doryani': (True, .62), 'Jado': (True, .60), 'Hilda': (False, .22)}


def percentil(img, p):
    v = sorted(img.tobytes())
    return v[min(len(v) - 1, int(len(v) * p))]


def acender(caminho, mestre):
    im = Image.open(caminho).convert('RGBA')
    w, h = im.size
    g = ImageOps.grayscale(im)
    miolo = Image.new('L', (w, h), 0)
    ImageDraw.Draw(miolo).rounded_rectangle([int(w * .12), int(h * .12), int(w * .88), int(h * .88)], 8, fill=255)
    claro, p = REGRA[mestre]
    corte = percentil(g.crop((int(w * .15), int(h * .15), int(w * .85), int(h * .85))), p)
    if claro:
        mask = g.point(lambda v: 0 if v <= corte else min(255, (v - corte) * 4))
    else:
        mask = g.point(lambda v: 0 if v >= corte else min(255, (corte - v) * 4))
    mask = ImageChops.multiply(mask, miolo).filter(ImageFilter.GaussianBlur(.6))
    cor = COR[mestre]
    # fundo: a arte apagada (cinza, um pouco mais escura), igual ao estado normal
    base = ImageOps.grayscale(im).point(lambda v: int(v * .8)).convert('RGBA')
    # glifo tingido mantendo o relevo (claro: cor × luz da pedra; escuro/entalhado: cor forte com o sombreado invertido)
    if claro:
        tint = Image.merge('RGB', [g.point(lambda v, k=k: min(255, int(v / 255 * k * 1.7))) for k in cor])
    else:
        tint = Image.merge('RGB', [g.point(lambda v, k=k: min(255, int(k * (1.05 - v / 255 * .5)))) for k in cor])
    brilho = mask.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * .5))
    out = Image.composite(Image.new('RGBA', (w, h), cor + (255,)), base, brilho)
    out = Image.composite(tint.convert('RGBA'), out, mask)
    out.putalpha(im.getchannel('A'))
    return out


def main():
    feitos = 0
    for nome in sorted(os.listdir(PASTA)):
        if not nome.endswith('.webp') or nome.endswith('-on.webp'):
            continue
        mestre = next((m for m in COR if nome.startswith(m)), None)
        if not mestre:
            continue
        acender(os.path.join(PASTA, nome), mestre).save(os.path.join(PASTA, nome[:-5] + '-on.webp'), quality=92)
        feitos += 1
    print('ok:', feitos, 'ícones acesos')


if __name__ == '__main__':
    main()
