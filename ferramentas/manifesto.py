"""Gera assets/manifest.js com a lista de imagens/vídeos que existem na pasta.

O site só tenta carregar arquivos que estão nessa lista (assim não aparecem
erros 404 no console para os espaços que ainda estão vazios).

Uso:  python ferramentas/manifesto.py      (rode sempre que adicionar imagens)
"""
import json, os, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
EXT = {'.png', '.jpg', '.jpeg', '.webp', '.avif', '.webm', '.mp4', '.svg'}
SKIP = {'_originais'}

files = []
for base in ('assets', 'referencias'):
    for dirpath, dirnames, filenames in os.walk(ROOT / base):
        dirnames[:] = [d for d in dirnames if d not in SKIP]
        for f in filenames:
            p = pathlib.Path(dirpath, f)
            if p.suffix.lower() in EXT:
                files.append(p.relative_to(ROOT).as_posix())
files.sort()
out = ROOT / 'assets' / 'manifest.js'
out.write_text('/* gerado por ferramentas/manifesto.py — não editar à mão */\nwindow.ASSETS = '
               + json.dumps(files, ensure_ascii=False, indent=0) + ';\n', encoding='utf-8')
print(f'{len(files)} arquivos no manifesto -> {out}')

# o que ainda falta (produtos e banners vêm do js/data.js)
import re
data = (ROOT / 'js' / 'data.js').read_text(encoding='utf-8')
have = {f.rsplit('.', 1)[0] for f in files}
off = set(re.findall(r"id:\s*'([^']+)',\s*off:\s*true", data))
prods = [i for i in re.findall(r"\{\s*id:\s*'([^']+)',\s*(?:off:\s*true,\s*)?sku:", data)]
want = [(f'assets/produtos/{i}', f'produto {i}') for i in prods if i not in off]
want += [(b.rsplit('.', 1)[0], 'banner ' + b.rsplit('/', 1)[-1]) for b in re.findall(r"banner:\s*'([^']+)'", data)]
want += [('assets/hero/hero-bg', 'fundo do hero')]
want += [(f'assets/3d/{n}', f'objeto 3D {n}') for n in ('avela', 'gota-chocolate', 'lasca-chocolate', 'fruto-cacau', 'folha-cacau', 'perola-dourada')]
want += [('assets/loader/loader', 'vídeo do loader (opcional)'), ('assets/og/og', 'imagem de compartilhamento')]
miss = [d for k, d in want if k not in have]
print(f'Faltam {len(miss)} de {len(want)}:' if miss else 'Nenhuma imagem faltando.')
for d in miss:
    print('  -', d)
