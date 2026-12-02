"""Monta a imagem de compartilhamento, o fundo do hero e o vídeo do loader, sem IA de vídeo.

Como usar (na pasta do projeto):
    python ferramentas/gerar-og-loader.py            gera os três
    python ferramentas/gerar-og-loader.py --og       só assets/og/og.jpg
    python ferramentas/gerar-og-loader.py --hero     só assets/hero/hero-bg.jpg
    python ferramentas/gerar-og-loader.py --loader   só assets/loader/loader.mp4

Fontes:
    ferramentas/fontes/marmore.jpg              pedaço vazio do mármore escuro (das fotos do ChatGPT)
    assets/produtos/panetone-lacreme-premium.png  o panetone já recortado
    assets/categorias/lacreme.jpg               o chocolate derretido (vídeo do loader)

O vídeo: a foto do chocolate derretido (banner laCreme) se mexendo como líquido, luz dourada
que nasce do escuro e corre pelas dobras, e bokeh dourado em três profundidades. 5 s.
Precisa do ffmpeg no PATH e do scipy.
Depois rode python ferramentas/manifesto.py.
"""
import argparse, math, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
A = ROOT / 'assets'
SRC = ROOT / 'ferramentas' / 'fontes' / 'marmore.jpg'
PANETONE = A / 'produtos' / 'panetone-lacreme-premium.png'
GOLD = np.array([255, 196, 120], dtype=np.float32)


def cover(img: Image.Image, W: int, H: int, fy=.5) -> Image.Image:
    s = max(W / img.width, H / img.height)
    im = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x = (im.width - W) // 2
    y = round((im.height - H) * fy)
    return im.crop((x, y, x + W, y + H))


def glow(W, H, cx, cy, rx, ry):
    """máscara 0..1 de uma luz elíptica suave"""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
    return np.exp(-d * 1.6)


# ---------------------------------------------------------------- og.jpg
def make_og():
    W, H = 1200, 630
    base = cover(Image.open(SRC).convert('RGB'), W, H, fy=.62)
    a = np.asarray(base, dtype=np.float32) / 255
    # esquerda quase preta, luz dourada atrás do produto (terço direito)
    x = np.linspace(0, 1, W, dtype=np.float32)[None, :, None]
    a *= .35 + .65 * np.clip((x - .15) / .55, 0, 1) ** 1.4
    g = glow(W, H, W * .72, H * .42, W * .30, H * .55)[..., None]
    a = a * (1 + g * .9) + g * (GOLD / 255) * .16
    img = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))

    p = Image.open(PANETONE).convert('RGBA')
    p = p.crop(p.getchannel('A').getbbox())
    ph = round(H * .80)
    p = p.resize((round(p.width * ph / p.height), ph), Image.LANCZOS)
    px, py = round(W * .72 - p.width / 2), round(H * .53 - ph / 2)
    # sombra de contato no mármore
    sh = Image.new('L', (W, H), 0)
    sm = Image.new('L', (round(p.width * 1.1), round(ph * .09)), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(sm).ellipse((0, 0, sm.width - 1, sm.height - 1), fill=200)
    sh.paste(sm, (round(W * .72 - sm.width / 2), py + ph - round(sm.height * .55)))
    sh = sh.filter(ImageFilter.GaussianBlur(14))
    img = Image.composite(Image.new('RGB', (W, H), (8, 3, 1)), img, sh)
    img.paste(p, (px, py), p)
    dest = A / 'og' / 'og.jpg'
    dest.parent.mkdir(exist_ok=True)
    img.save(dest, quality=88, optimize=True, progressive=True)
    print(f'og.jpg {W}x{H} -> {dest.stat().st_size // 1024} KB')


# ---------------------------------------------------------------- hero-bg.jpg
def make_hero():
    """mármore desfocado (como profundidade de campo), terço esquerdo quase preto, luz atrás do produto"""
    W, H = 2400, 1500
    base = cover(Image.open(SRC).convert('RGB'), W, H, fy=.58).filter(ImageFilter.GaussianBlur(5))
    a = np.asarray(base, dtype=np.float32) / 255
    x = np.linspace(0, 1, W, dtype=np.float32)[None, :, None]
    a *= .22 + .78 * np.clip((x - .2) / .6, 0, 1) ** 1.6
    g = glow(W // 4, H // 4, W * .68 / 4, H * .45 / 4, W * .26 / 4, H * .50 / 4)
    g = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR),
                   dtype=np.float32)[..., None] / 255
    a = a * (.75 + g * .8) + g * (GOLD / 255) * .12
    rng = np.random.default_rng(3)                       # grão fino para não formar faixas no degradê
    a += (rng.random((H, W, 1), dtype=np.float32) - .5) * .012
    img = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    dest = A / 'hero' / 'hero-bg.jpg'
    dest.parent.mkdir(exist_ok=True)
    img.save(dest, quality=86, optimize=True, progressive=True)
    img.save(dest.with_suffix('.webp'), quality=82)
    print(f'hero-bg.jpg {W}x{H} -> {dest.stat().st_size // 1024} KB (+ .webp)')


# ---------------------------------------------------------------- loader.mp4
def make_loader(W=1920, H=1080, fps=30, secs=5):
    """Chocolate líquido de verdade se mexendo (a foto do banner laCreme com distorção de fluido),
    luz dourada que nasce do escuro e corre pelas dobras, e bokeh dourado em três profundidades.
    O loader fica uns 4,5 s na tela, então o vídeo é uma cena com começo (revelação), não um loop."""
    from scipy.ndimage import map_coordinates
    N = fps * secs
    rng = np.random.default_rng(11)
    src = A / 'categorias' / 'lacreme.jpg'
    big = cover(Image.open(src).convert('RGB'), round(W * 1.12), round(H * 1.12), fy=.5)
    B = np.asarray(big, dtype=np.float32) / 255
    BH, BW = B.shape[:2]
    lum_src = B @ np.array([.3, .59, .11], dtype=np.float32)

    # campo de fluxo: soma de ondas em direções diferentes (o chocolate "escorre" devagar)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    waves = []
    for k in range(5):
        ang = rng.uniform(0, math.tau)
        lam = rng.uniform(380, 1100)
        waves.append((math.cos(ang) / lam, math.sin(ang) / lam, rng.uniform(5, 11), rng.uniform(.35, .9), rng.uniform(0, math.tau)))

    # bokeh: longe (pontinhos nítidos), meio (suaves), perto (discos grandes e desfocados)
    layers = []
    for n, rmin, rmax, speed, alpha, soft in ((260, .8, 2.0, 40, .9, .6), (70, 3, 7, 90, .45, .8), (16, 26, 60, 170, .10, .45)):
        layers.append(dict(x=rng.random(n) * W, y=rng.random(n) * H, r=rng.uniform(rmin, rmax, n),
                           a=alpha * rng.uniform(.4, 1, n), sp=speed * rng.uniform(.7, 1.3, n),
                           ph=rng.random(n) * math.tau, tw=rng.uniform(1.5, 4, n), soft=soft))
    sprites = {}
    def sprite(r, soft):
        key = (round(r * 2) / 2, soft)
        if key not in sprites:
            k = key[0]
            R = int(math.ceil(k * 1.6)) + 1
            y, x = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
            d = np.sqrt(x * x + y * y) / k
            if k > 10:   # disco de bokeh: borda um pouco mais clara, miolo plano
                s = np.clip((1 - d) / .18, 0, 1) * (.75 + .25 * np.clip(d, 0, 1) ** 4)
            else:
                s = np.exp(-(d / soft) ** 2 * 1.4)
            sprites[key] = s.astype(np.float32)
        return sprites[key]

    vig = 1 - .55 * (((xx - W / 2) / (W * .62)) ** 2 + ((yy - H / 2) / (H * .62)) ** 2)
    vig = np.clip(vig, 0, 1)[..., None]
    ease = lambda v: 1 - (1 - min(max(v, 0), 1)) ** 3

    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
           '-r', str(fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22',
           '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(A / 'loader' / 'loader.mp4')]
    (A / 'loader').mkdir(exist_ok=True)
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(N):
        t = i / fps
        # câmera: aproxima devagar e gira de leve
        z = 1.0 + .06 * ease(t / secs)
        rot = math.radians(-1.2 + 1.2 * t / secs)
        cx, cy = BW / 2 - 30 * t / secs, BH / 2
        u, v = (xx - W / 2) / z, (yy - H / 2) / z
        sx = cx + u * math.cos(rot) - v * math.sin(rot)
        sy = cy + u * math.sin(rot) + v * math.cos(rot)
        # fluxo do líquido
        for fx, fy, amp, sp, ph in waves:
            p = math.tau * (xx * fx + yy * fy) + sp * math.tau * t / secs * 2 + ph
            sx += amp * np.sin(p) * fy * 900
            sy += amp * np.cos(p) * fx * 900
        f = np.stack([map_coordinates(B[..., c], (sy, sx), order=1, mode='reflect') for c in range(3)], -1)
        L = map_coordinates(lum_src, (sy, sx), order=1, mode='reflect')[..., None]

        # luz: faixa dourada diagonal que atravessa a tela uma vez e acende os brilhos do chocolate
        s = -.25 + 1.5 * ease(t / 3.6)
        band = np.exp(-(((xx / W) * .8 + (yy / H) * .45 - s) / .16) ** 2)[..., None]
        hi = np.clip((L - .42) / .4, 0, 1) ** 2
        expo = .25 + .75 * ease(t / 1.4)                      # nasce do escuro
        f = f * expo * (.85 + .5 * band) + hi * band * (GOLD / 255) * .55 + band * (GOLD / 255) * .035
        f = f * vig

        # bokeh (soma aditiva)
        add = np.zeros((H, W), dtype=np.float32)
        for ly in layers:
            xs = (ly['x'] + ly['sp'] * t * .6) % (W + 140) - 70
            ys = (ly['y'] - ly['sp'] * t) % (H + 140) - 70
            lum = ly['a'] * (.6 + .4 * np.sin(ly['tw'] * t + ly['ph'])) * ease(t / 1.0)
            for k in range(len(xs)):
                sp_ = sprite(ly['r'][k], ly['soft']) * lum[k]
                R = sp_.shape[0] // 2
                x0, y0 = int(xs[k]) - R, int(ys[k]) - R
                x1, y1 = max(0, x0), max(0, y0)
                x2, y2 = min(W, x0 + sp_.shape[1]), min(H, y0 + sp_.shape[0])
                if x2 > x1 and y2 > y1:
                    add[y1:y2, x1:x2] += sp_[y1 - y0:y2 - y0, x1 - x0:x2 - x0]
        f = f + np.clip(add, 0, 1.5)[..., None] * (GOLD / 255)
        ff.stdin.write((np.clip(f, 0, 1) * 255).astype(np.uint8).tobytes())
        if i % 30 == 0:
            print(f'  quadro {i}/{N}', flush=True)
    ff.stdin.close()
    ff.wait()
    v = A / 'loader' / 'loader.mp4'
    print(f'loader.mp4 {W}x{H}, {secs} s, sem som -> {v.stat().st_size / 1048576:.1f} MB')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    ap = argparse.ArgumentParser()
    ap.add_argument('--og', action='store_true')
    ap.add_argument('--hero', action='store_true')
    ap.add_argument('--loader', action='store_true')
    a = ap.parse_args()
    both = not (a.og or a.hero or a.loader)
    if a.og or both:
        make_og()
    if a.hero or both:
        make_hero()
    if a.loader or both:
        make_loader()
