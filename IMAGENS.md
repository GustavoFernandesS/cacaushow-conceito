# Imagens do site — lista completa

Todo espaço de imagem do site mostra um marcador (nome do arquivo + tamanho) até o arquivo existir. Os prompts para gerar cada imagem estão em [PROMPTS-CHATGPT.md](PROMPTS-CHATGPT.md).

## Como colocar as imagens
1. Gere a imagem no ChatGPT com o prompt e salve com o **nome exato** da tabela, na **pasta exata**.
2. Rode, na pasta do projeto:
   ```
   python ferramentas/processar-imagens.py
   ```
   Para cada imagem nova, o script:
   - guarda o original em `assets/_originais/`;
   - recorta o fundo com rembg (`birefnet-general`), inclusive o xadrez **falso** que o gerador pinta;
   - corta as sobras e padroniza o tamanho, com o produto ocupando sempre a mesma área;
   - salva a imagem em PNG + WebP (ou JPG + WebP) e atualiza a lista que o site carrega.

   Se uma imagem vier com vários produtos juntos, ele separa em `assets/_separados/`, e aí é só renomear.
3. Quando terminar todas, rode com `--marcar-off`: produto sem imagem ganha `off: true` no `js/data.js` e some do site.
4. Recarregue o site com Ctrl+F5.

Não precisa acertar o tamanho na hora de gerar: o script ajusta. O que importa é o nome do arquivo e a pasta.

**Atalho:** dá para gerar os produtos em 6 "folhas" (vários produtos numa imagem) e salvar em `assets/_entrada/`, por exemplo `folha-panetones.png`. O script separa e nomeia cada um. Os nomes das folhas e os prompts estão na seção 1B do [PROMPTS-CHATGPT.md](PROMPTS-CHATGPT.md). Cada produto sai com menos resolução do que gerando sozinho, e o script avisa quais ficaram suaves.

## Produtos — `assets/produtos/` (PNG transparente)
Produto comum: **1000×1500**. Caixas e kits (marcados ✱): **1200×1600**. Gere em 2:3 (1024×1536).

| Arquivo | Produto | Foto de referência |
|---|---|---|
| `panetone-lacreme-premium.png` ✱ | Panetone laCreme Premium ao Leite 750 g (**herói do hero**) | `referencias/panetone-lacreme-premium/01.jpg` |
| `panetone-lacreme-lingua-de-gato.png` ✱ | Panetone laCreme Língua de Gato 1,4 kg | `referencias/panetone-lacreme-lingua-de-gato/01.jpg` |
| `panetone-dreams-mil-folhas-pistache.png` ✱ | Panetone Dreams Mil-Folhas Pistache 900 g | `referencias/panetone-dreams-mil-folhas-pistache/01.jpg` |
| `panetone-frutas-vermelhas.png` ✱ | Panetone de Frutas Vermelhas 580 g | `referencias/panetone-frutas-vermelhas/01.jpg` |
| `trufa-tradicional.png` | Trufa ao Leite Tradicional 30 g | `referencias/trufa-tradicional/01.jpg` |
| `trufa-morango.png` | Trufa ao Leite de Morango 30 g | `referencias/trufa-morango/01.jpg` |
| `trufa-torta-de-limao.png` | Trufa Torta de Limão 30 g | `referencias/trufa-torta-de-limao/01.jpg` |
| `trufa-pacoca.png` | Trufa ao Leite de Paçoca 30 g | `referencias/trufa-pacoca/01.jpg` |
| `tablete-lacreme-ao-leite.png` | Tablete laCreme ao Leite 100 g | `referencias/tablete-lacreme-ao-leite/01.jpg` |
| `tablete-lacreme-branco-pistache.png` | Tablete laCreme Branco com Pistache 100 g | `referencias/tablete-lacreme-branco-pistache/01.jpg` |
| `caixa-trufas-lacreme.png` ✱ | Caixa de Trufas laCreme ao Leite e Branco 160 g | `referencias/caixa-trufas-lacreme/01.jpg` |
| `creme-lacreme-slack.png` | Creme laCreme Slack ao Leite 315 g | `referencias/creme-lacreme-slack/01.jpg` |
| `trufa-dreams-mil-folhas.png` | Trufa Dreams Mil-Folhas 30 g | `referencias/trufa-dreams-mil-folhas/01.jpg` |
| `tablete-dreams-torta-maracuja.png` | Tablete Dreams Torta de Maracujá 130 g | `referencias/tablete-dreams-torta-maracuja/01.jpg` |
| `tablete-dreams-mil-folhas-avela.png` | Tablete Dreams Mil-Folhas Avelã 50 g | `referencias/tablete-dreams-mil-folhas-avela/01.jpg` |
| `bendito-cacao-70.png` | Tablete Bendito Cacao 70% 100 g | `referencias/bendito-cacao-70/01.jpg` |
| `bendito-cacao-85.png` | Tablete Bendito Cacao 85% 100 g | `referencias/bendito-cacao-85/01.jpg` |
| `bendito-cacao-cupuacu.png` | Bendito Cacao 55% com Cupuaçu 100 g | `referencias/bendito-cacao-cupuacu/01.jpg` |
| `dark-milk-55.png` | Tablete Dark Milk 55% 100 g | `referencias/dark-milk-55/01.jpg` |
| `lata-biscoiteria-rose.png` ✱ | Lata Biscoiteria Rosé 185 g | `referencias/lata-biscoiteria-rose/01.jpg` |
| `wafer-biscoiteria-pistache.png` | Wafer Biscoiteria Pistache 80 g | `referencias/wafer-biscoiteria-pistache/01.jpg` |
| `cookies-3-chocolates.png` | Cookies 3 Chocolates 140 g | `referencias/cookies-3-chocolates/01.jpg` |
| `caixa-bombons-gourmet.png` ✱ | Caixa de Bombons Gourmet 465 g | `referencias/caixa-bombons-gourmet/01.jpg` |
| `mini-show-pistache.png` ✱ | Mini Show laCreme Pistache 108 g | `referencias/mini-show-pistache/01.jpg` |
| `mini-show-avela-dourada.png` ✱ | Mini Show Avelã Dourada 108 g | `referencias/mini-show-avela-dourada/01.jpg` |

## Banners das seções — `assets/categorias/` (JPG paisagem, 2000×1375)
Gere em 3:2 (1536×1024) ou maior. O script recorta para 2000×1375.

| Arquivo | Seção | Clima |
|---|---|---|
| `natal.jpg` | Natal | escuro, ceia, luz dourada |
| `trufas.jpg` | Trufas | claro, creme-pêssego |
| `lacreme.jpg` | laCreme | escuro, chocolate sedoso |
| `dreams.jpg` | Dreams | claro, confeitaria |
| `bendito.jpg` | Bendito Cacao | escuro, cacau e pedra |
| `biscoiteria.jpg` | Biscoiteria | claro, rosé |
| `presentes.jpg` | Presentes | escuro, caixa aberta |

## Hero, objetos 3D, vídeo e compartilhamento
O fundo do hero, o vídeo e a imagem de compartilhamento saem de `python ferramentas/gerar-og-loader.py` (não precisa gerar no ChatGPT).

| Arquivo | Tamanho | O que é |
|---|---|---|
| `assets/hero/hero-bg.jpg` | 2400×1500 JPG, escuro | fundo cinematográfico do hero; o lado esquerdo fica mais escuro (é onde vai o título) |
| `assets/3d/avela.png` | 600×600 PNG transparente | avelã |
| `assets/3d/gota-chocolate.png` | 600×600 PNG transparente | gota de chocolate derretido |
| `assets/3d/lasca-chocolate.png` | 800×800 PNG transparente | lasca de chocolate quebrada |
| `assets/3d/fruto-cacau.png` | 800×800 PNG transparente | fruto de cacau inteiro |
| `assets/3d/folha-cacau.png` | 800×800 PNG transparente | folha de cacau |
| `assets/3d/perola-dourada.png` | 400×400 PNG transparente | pérola dourada |
| `assets/loader/loader.mp4` | 1920×1080, 5 s, sem som, até 4 MB | vídeo de fundo do loader |
| `assets/og/og.jpg` | 1200×630 JPG | imagem que aparece quando o link é compartilhado |

Opcional: cada objeto 3D aceita também `.webm` com transparência (por exemplo, `assets/3d/avela.webm`). Se ele existir, o site usa o vídeo no lugar do PNG.

**Depois de publicar:** troque `assets/og/og.jpg` na tag `og:image` do `index.html` pelo endereço completo, como `https://seu-site.vercel.app/assets/og/og.jpg`. O WhatsApp e as redes só leem endereço completo.
