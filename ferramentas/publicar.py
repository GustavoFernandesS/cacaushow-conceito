"""Monta a pasta `publicar/` só com o que o site precisa para ir ao ar.

Deixa de fora: referencias/ (fotos oficiais da marca, só para uso local),
assets/_originais, _entrada e _separados, ferramentas/ e os .md.

Uso:
    python ferramentas/publicar.py
    python ferramentas/publicar.py --url https://seu-site.vercel.app
        (com --url, a imagem de compartilhamento vira endereço completo,
         que é o que WhatsApp e redes sociais leem)

Depois é só arrastar a pasta `publicar/` para app.netlify.com/drop
ou publicar com Vercel/GitHub Pages (ver ENTREGA.md).
"""
import argparse, json, pathlib, re, shutil, sys

sys.stdout.reconfigure(encoding='utf-8')
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'publicar'
SKIP_DIRS = {'_originais', '_entrada', '_separados'}
EXT = {'.png', '.jpg', '.jpeg', '.webp', '.avif', '.webm', '.mp4', '.svg'}

ap = argparse.ArgumentParser()
ap.add_argument('--url', help='endereço final do site, ex.: https://cacaushow-conceito.vercel.app')
args = ap.parse_args()

# limpa o conteúdo, mas mantém a pasta (pode estar aberta num terminal) e o .vercel (projeto ligado)
OUT.mkdir(exist_ok=True)
for p in OUT.iterdir():
    if p.name == '.vercel':
        continue
    shutil.rmtree(p) if p.is_dir() else p.unlink()

shutil.copy2(ROOT / 'index.html', OUT / 'index.html')
for d in ('css', 'js'):
    shutil.copytree(ROOT / d, OUT / d)
def ignorar(src, names):
    # produtos, banners e hero: o site sempre usa o .webp; o .png/.jpg ao lado não é baixado por ninguém
    so_webp = pathlib.Path(src).name in ('produtos', 'categorias', 'hero')
    webps = {pathlib.Path(n).stem for n in names if n.lower().endswith('.webp')}
    return [n for n in names if n in SKIP_DIRS or
            (so_webp and pathlib.Path(n).suffix.lower() in ('.png', '.jpg', '.jpeg') and pathlib.Path(n).stem in webps)]
shutil.copytree(ROOT / 'assets', OUT / 'assets', ignore=ignorar)

# manifesto só com o que foi copiado (sem referencias/)
files = sorted(p.relative_to(OUT).as_posix() for p in (OUT / 'assets').rglob('*')
               if p.is_file() and p.suffix.lower() in EXT)
(OUT / 'assets' / 'manifest.js').write_text(
    '/* gerado por ferramentas/publicar.py */\nwindow.ASSETS = ' + json.dumps(files, ensure_ascii=False, indent=0) + ';\n',
    encoding='utf-8')

html = (OUT / 'index.html').read_text(encoding='utf-8')
import hashlib
ver = hashlib.sha1('|'.join(files).encode()).hexdigest()[:8]   # lista mudou -> navegador baixa a nova
html = re.sub(r'assets/manifest\.js\?v=[^"]*', f'assets/manifest.js?v={ver}', html)
if args.url:
    base = args.url.rstrip('/')
    html = html.replace('content="assets/og/og.jpg"', f'content="{base}/assets/og/og.jpg"')
    if 'property="og:url"' not in html:
        html = html.replace('<meta property="og:type"', f'<meta property="og:url" content="{base}/">\n<meta property="og:type"', 1)
(OUT / 'index.html').write_text(html, encoding='utf-8')
(OUT / '.nojekyll').write_text('', encoding='utf-8')   # GitHub Pages: servir tudo como está

size = sum(p.stat().st_size for p in OUT.rglob('*') if p.is_file())
prods = [f for f in files if f.startswith('assets/produtos/') and f.endswith('.webp')]
print(f'Pasta pronta: {OUT}')
print(f'{len(files)} imagens/vídeos, {size / 1e6:.1f} MB no total, {len(prods)} produtos com foto.')
if not (OUT / 'assets' / 'og' / 'og.jpg').exists():
    print('Aviso: falta assets/og/og.jpg (imagem do link compartilhado).')
if not args.url:
    print('Dica: depois de saber o endereço final, rode de novo com --url https://... para a imagem de compartilhamento funcionar.')
