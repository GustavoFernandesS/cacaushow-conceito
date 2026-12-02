"""Processa as imagens geradas no ChatGPT e deixa tudo pronto para o site.

Como usar (na pasta do projeto):
    python ferramentas/processar-imagens.py               processa só o que é novo
    python ferramentas/processar-imagens.py --marcar-off  também marca off: true no data.js
                                                          para produto sem imagem (some do site)
    python ferramentas/processar-imagens.py --refazer     reprocessa tudo a partir dos originais

O que ele faz em cada pasta:
    assets/produtos/<id>.png   guarda o original em assets/_originais/, recorta o fundo com rembg
                               (modelo birefnet-general; também tira o xadrez FALSO que os geradores
                               pintam), corta as sobras, centraliza numa tela 1000x1500 (kits 1200x1600)
                               com o produto ocupando sempre a mesma área, salva PNG + WebP.
                               Se a imagem tiver vários produtos, separa em assets/_separados/.
    assets/_entrada/folha-*.png  FOLHA com vários produtos numa imagem só (ver PROMPTS-CHATGPT.md):
                               recorta, separa na ordem de leitura (linha por linha, da esquerda
                               para a direita) e salva cada um como assets/produtos/<id>.png.
    assets/3d/<nome>.png       mesmo recorte, tela quadrada.
    assets/categorias/<id>.jpg recorte para 2000x1375 (paisagem) + WebP.
    assets/hero/hero-bg.jpg    recorte para 2400x1500 + WebP.
    assets/og/og.jpg           recorte para 1200x630.
No fim, atualiza assets/manifest.js (a lista de imagens que o site carrega).

Na primeira vez o rembg baixa o modelo birefnet-general (~970 MB) para a pasta ~/.u2net.
"""
import argparse, hashlib, io, json, re, shutil, sys, time
from pathlib import Path
from PIL import Image

EXTS = {'.png', '.jpg', '.jpeg', '.webp'}
# Folhas: nome do arquivo em assets/_entrada/ -> produtos na ordem de leitura (igual aos prompts)
SHEETS = {
    'folha-panetones': ['panetone-lacreme-premium', 'panetone-lacreme-lingua-de-gato',
                        'panetone-dreams-mil-folhas-pistache', 'panetone-frutas-vermelhas'],
    'folha-trufas': ['trufa-tradicional', 'trufa-morango', 'trufa-torta-de-limao',
                     'trufa-pacoca', 'trufa-dreams-mil-folhas'],
    'folha-tabletes': ['tablete-lacreme-ao-leite', 'tablete-lacreme-branco-pistache', 'dark-milk-55',
                       'bendito-cacao-70', 'bendito-cacao-85', 'bendito-cacao-cupuacu'],
    'folha-dreams': ['tablete-dreams-torta-maracuja', 'tablete-dreams-mil-folhas-avela',
                     'creme-lacreme-slack', 'caixa-trufas-lacreme'],
    'folha-caixas': ['lata-biscoiteria-rose', 'cookies-3-chocolates',
                     'mini-show-pistache', 'mini-show-avela-dourada'],
    'folha-horizontais': ['wafer-biscoiteria-pistache', 'caixa-bombons-gourmet'],
}
OBJ3D_SIZES = {'avela': 600, 'gota-chocolate': 600, 'lasca-chocolate': 800, 'fruto-cacau': 800, 'folha-cacau': 800, 'perola-dourada': 400}


def sha1(p: Path) -> str:
    return hashlib.sha1(p.read_bytes()).hexdigest()


def read_products(root: Path):
    """id -> kit? a partir do js/data.js"""
    txt = (root / 'js' / 'data.js').read_text(encoding='utf-8')
    block = txt[txt.index('window.PRODUCTS'):]
    out = {}
    for m in re.finditer(r"id: '([^']+)'[\s\S]*?\n  \}", block):
        out[m.group(1)] = 'kit: true' in m.group(0)
    return out


_session = None
def cut(img: Image.Image) -> Image.Image:
    """Recorta o fundo com rembg/birefnet-general e limpa o alfa."""
    global _session
    if img.mode in ('RGBA', 'LA', 'PA') or 'transparency' in img.info:
        # já veio com fundo transparente de verdade (o ChatGPT faz isso): usa o alfa dele
        a = img.convert('RGBA').getchannel('A')
        w, h = a.size
        borda = [a.getpixel((x, y)) for x in range(0, w, max(1, w // 40)) for y in (0, h - 1)] + \
                [a.getpixel((x, y)) for y in range(0, h, max(1, h // 40)) for x in (0, w - 1)]
        if sum(v < 12 for v in borda) > len(borda) * .9:
            out = img.convert('RGBA')
            out.putalpha(a.point(lambda v: 0 if v < 12 else (255 if v > 243 else v)))
            return out
    from rembg import new_session, remove
    if _session is None:
        print('  carregando o modelo birefnet-general (na 1ª vez ele é baixado, ~970 MB)...')
        _session = new_session('birefnet-general')
    out = remove(img.convert('RGB'), session=_session).convert('RGBA')
    a = out.getchannel('A').point(lambda v: 0 if v < 12 else (255 if v > 243 else v))
    out.putalpha(a)
    return out


def parts(rgba: Image.Image, min_ratio=.18):
    """Separa as partes grandes do recorte (vários produtos numa imagem), em ordem de leitura:
    linha por linha, da esquerda para a direita. Cada parte leva só os próprios pixels."""
    import numpy as np
    from skimage.measure import label, regionprops
    from skimage.morphology import dilation, disk
    arr = np.array(rgba)
    lab = label(arr[..., 3] > 40)
    regs = sorted(regionprops(lab), key=lambda r: r.area, reverse=True)
    if not regs:
        return []
    regs = [r for r in regs if r.area >= regs[0].area * min_ratio]
    # ordem de leitura: agrupa em linhas pelo centro vertical
    regs.sort(key=lambda r: r.centroid[0])
    rows, cur = [], [regs[0]]
    for r in regs[1:]:
        h = min(r.bbox[2] - r.bbox[0], cur[-1].bbox[2] - cur[-1].bbox[0])
        if abs(r.centroid[0] - np.mean([c.centroid[0] for c in cur])) < h * .5:
            cur.append(r)
        else:
            rows.append(cur); cur = [r]
    rows.append(cur)
    ordered = [r for row in rows for r in sorted(row, key=lambda r: r.centroid[1])]
    out = []
    for r in ordered:
        y0, x0, y1, x1 = r.bbox
        pad = 6
        y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
        y1, x1 = min(arr.shape[0], y1 + pad), min(arr.shape[1], x1 + pad)
        mask = dilation(lab[y0:y1, x0:x1] == r.label, disk(3)) > 0
        piece = arr[y0:y1, x0:x1].copy()
        piece[..., 3] = (piece[..., 3] * mask).astype(piece.dtype)
        out.append(Image.fromarray(piece, 'RGBA'))
    return out


def place(rgba: Image.Image, W: int, H: int, box_w: float, box_h: float, valign=.5) -> Image.Image:
    """Corta as sobras e centraliza numa tela W x H ocupando a mesma área (box_w x box_h)."""
    bb = rgba.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    if bb:
        rgba = rgba.crop(bb)
    s = min(W * box_w / rgba.width, H * box_h / rgba.height)
    rgba = rgba.resize((max(1, round(rgba.width * s)), max(1, round(rgba.height * s))), Image.LANCZOS)
    canvas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    canvas.paste(rgba, ((W - rgba.width) // 2, round((H - rgba.height) * valign)), rgba)
    return canvas


def cover(img: Image.Image, W: int, H: int) -> Image.Image:
    img = img.convert('RGB')
    s = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    l, t = (img.width - W) // 2, (img.height - H) // 2
    return img.crop((l, t, l + W, t + H))


def save_png_webp(img: Image.Image, dest_png: Path):
    img.save(dest_png, optimize=True)
    img.save(dest_png.with_suffix('.webp'), quality=90, method=6)


def save_jpg_webp(img: Image.Image, dest_jpg: Path):
    img.save(dest_jpg, quality=86, optimize=True, progressive=True)
    img.save(dest_jpg.with_suffix('.webp'), quality=84, method=6)


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument('--marcar-off', action='store_true')
    ap.add_argument('--refazer', action='store_true')
    ap.add_argument('--raiz', default=str(Path(__file__).resolve().parent.parent))
    args = ap.parse_args()
    root = Path(args.raiz)
    A = root / 'assets'
    orig = A / '_originais'
    orig.mkdir(parents=True, exist_ok=True)
    reg_path = orig / 'registro.json'
    reg = json.loads(reg_path.read_text(encoding='utf-8')) if reg_path.exists() else {}
    products = read_products(root)
    stamp = time.strftime('%Y%m%d-%H%M%S')
    done, warn = [], []

    def pending(folder: str):
        d = A / folder
        if not d.exists():
            return []
        items = []
        for f in sorted(d.iterdir()):
            if f.suffix.lower() not in EXTS or f.name.startswith('.'):
                continue
            key = f'{folder}/{f.stem}'
            if f.suffix.lower() == '.webp' and any((d / (f.stem + e)).exists() for e in ('.png', '.jpg', '.jpeg')):
                continue                                    # webp gerado por nós
            if args.refazer and key in reg and (orig / reg[key]['original']).exists():
                items.append((key, f, orig / reg[key]['original']))
            elif key not in reg or reg[key]['saida'] != sha1(f):
                items.append((key, f, None))               # arquivo novo
        return items

    def archive(key: str, f: Path) -> Path:
        dest = orig / key.split('/')[0] / f'{f.stem}-{stamp}{f.suffix.lower()}'
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(f, dest)
        return dest

    # ---------- folhas com vários produtos ----------
    ent = A / '_entrada'
    ent.mkdir(exist_ok=True)
    for f in sorted(ent.iterdir()):
        if f.suffix.lower() not in EXTS:
            continue
        ids = SHEETS.get(f.stem)
        if not ids:
            warn.append(f'_entrada/{f.name}: nome de folha desconhecido. Use um destes: {", ".join(SHEETS)}')
            continue
        src = archive(f'folhas/{f.stem}', f)
        print(f'- folha {f.stem}: recortando fundo de {len(ids)} produtos...')
        sheet = Image.open(src)
        pcs = parts(cut(sheet), min_ratio=.12)
        if len(pcs) != len(ids):
            sep = A / '_separados'
            sep.mkdir(exist_ok=True)
            for i, pc in enumerate(pcs, 1):
                place(pc, 1000, 1500, .84, .80).save(sep / f'{f.stem}-parte{i}.png')
            warn.append(f'{f.name}: esperava {len(ids)} produtos e achei {len(pcs)} (algum encostado no outro ou cortado?). '
                        f'Salvei as partes em assets/_separados/ para você renomear, ou gere a folha de novo com mais espaço entre os produtos.')
            f.unlink()
            continue
        for pid, pc in zip(ids, pcs):
            W, H = (1200, 1600) if products.get(pid) else (1000, 1500)
            bb = pc.getchannel('A').getbbox()
            src_h = (bb[3] - bb[1]) if bb else 0
            img = place(pc, W, H, .84, .80, valign=.55)
            dest = A / 'produtos' / f'{pid}.png'
            dest.parent.mkdir(exist_ok=True)
            save_png_webp(img, dest)
            reg[f'produtos/{pid}'] = {'original': str(src.relative_to(orig)).replace('\\', '/'), 'saida': sha1(dest)}
            done.append(f'{f.stem} -> {pid}.png {W}x{H} (+ .webp)')
            if src_h < H * .8 * .5:
                warn.append(f'{pid}: veio com só {src_h}px de altura na folha e foi ampliado {H * .8 / max(src_h, 1):.1f}x; '
                            f'na página do produto pode ficar suave. Se incomodar, gere esse produto sozinho.')
        f.unlink()

    # ---------- produtos e objetos 3D: recorte ----------
    for folder in ('produtos', '3d'):
        for key, f, src in pending(folder):
            stem = f.stem
            if folder == 'produtos' and stem not in products:
                warn.append(f'{f.name}: não existe produto com esse id no data.js (nome do arquivo errado?)')
                continue
            src = src or archive(key, f)
            print(f'- {key}: recortando fundo...')
            rgba = cut(Image.open(src))
            pcs = parts(rgba) if folder == 'produtos' else []
            if len(pcs) > 1:
                sep = A / '_separados'
                sep.mkdir(exist_ok=True)
                for i, pc in enumerate(pcs, 1):
                    place(pc, 1000, 1500, .84, .80).save(sep / f'{stem}-parte{i}.png')
                f.unlink()
                warn.append(f'{f.name}: tinha {len(pcs)} produtos. Separei em assets/_separados/{stem}-parte1..{len(pcs)}.png. '
                            f'Renomeie cada parte para <id>.png, coloque em assets/produtos/ e rode de novo.')
                continue
            if folder == 'produtos':
                W, H = (1200, 1600) if products[stem] else (1000, 1500)
                img = place(rgba, W, H, .84, .80, valign=.55)
            else:
                S = OBJ3D_SIZES.get(stem, 800)
                img = place(rgba, S, S, .92, .92)
            dest = f.with_suffix('.png')
            if f.suffix.lower() != '.png':
                f.unlink()
            save_png_webp(img, dest)
            reg[key] = {'original': str(src.relative_to(orig)).replace('\\', '/'), 'saida': sha1(dest)}
            done.append(f'{key} -> {dest.name} {img.width}x{img.height} (+ .webp)')

    # ---------- fotos de fundo: recorte de enquadramento ----------
    for folder, W, H in (('categorias', 2000, 1375), ('hero', 2400, 1500), ('og', 1200, 630)):
        for key, f, src in pending(folder):
            src = src or archive(key, f)
            im = Image.open(src)
            if im.width < W * .6:
                warn.append(f'{f.name}: imagem pequena ({im.width}x{im.height}); vai ficar borrada em {W}x{H}. Gere em resolução maior se puder.')
            img = cover(im, W, H)
            dest = f.with_suffix('.jpg')
            if f.suffix.lower() not in ('.jpg',):
                f.unlink()
            save_jpg_webp(img, dest)
            reg[key] = {'original': str(src.relative_to(orig)).replace('\\', '/'), 'saida': sha1(dest)}
            done.append(f'{key} -> {dest.name} {W}x{H} (+ .webp)')

    # ---------- vídeo do loader ----------
    v = A / 'loader' / 'loader.mp4'
    if v.exists() and v.stat().st_size > 6 * 1024 * 1024:
        warn.append(f'loader.mp4 tem {v.stat().st_size / 1048576:.1f} MB; o ideal é até 4 MB (o loader espera o vídeo começar).')

    reg_path.write_text(json.dumps(reg, ensure_ascii=False, indent=1), encoding='utf-8')

    # ---------- off: true para produto sem imagem ----------
    if args.marcar_off:
        dp = root / 'js' / 'data.js'
        txt = dp.read_text(encoding='utf-8')
        sem = []
        for pid in products:
            has = (A / 'produtos' / f'{pid}.png').exists()
            line_re = re.compile(rf"(    id: '{re.escape(pid)}',)( off: true,)?")
            txt = line_re.sub(lambda m: m.group(1) + ('' if has else ' off: true,'), txt, count=1)
            if not has:
                sem.append(pid)
        dp.write_text(txt, encoding='utf-8')
        print(f'off: true em {len(sem)} produto(s) sem imagem' + (f': {", ".join(sem)}' if sem else ''))

    # ---------- manifesto ----------
    sys.path.insert(0, str(root / 'ferramentas'))
    import importlib.util
    spec = importlib.util.spec_from_file_location('manifesto', root / 'ferramentas' / 'manifesto.py')
    if Path(args.raiz).resolve() == Path(__file__).resolve().parent.parent:
        spec.loader.exec_module(importlib.util.module_from_spec(spec))

    print('\nProcessado:' if done else '\nNada novo para processar.')
    for d in done:
        print('  ' + d)
    for w in warn:
        print('ATENÇÃO: ' + w)


if __name__ == '__main__':
    main()
