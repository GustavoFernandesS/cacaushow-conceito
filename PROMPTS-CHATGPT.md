# Prompts para gerar as imagens no ChatGPT

Lista de arquivos, tamanhos e pastas: [IMAGENS.md](IMAGENS.md). Depois de salvar as imagens, rode `python ferramentas/processar-imagens.py` (ou me peça).

---

## Como trabalhar (leia antes)
- **Uns 5 produtos por conversa.** Depois disso o gerador começa a misturar as embalagens (cor de um, rótulo de outro). Então abra uma conversa nova e mande a mensagem de regras de novo. Os grupos abaixo já estão divididos assim.
- **Sempre anexe a foto de referência** indicada em cada prompt (fica em `referencias/<id>/01.jpg`).
- **Confira o rótulo** antes de salvar. Se alguma letra vier errada, peça: "refaça igual, corrigindo o texto do rótulo para ___".
- **Se vier com xadrez cinza e branco no fundo,** pode salvar assim mesmo. Esse xadrez costuma ser pintado (é falso), e o script remove.
- **Salve com o nome indicado**, na pasta indicada.

---

## 1. Mensagem de regras (mande uma vez no começo de cada conversa)

```
Você vai gerar packshots de produtos para um site de chocolates. Regras para TODAS as imagens desta conversa:

1. Reproduza o produto EXATAMENTE como na foto de referência que eu anexar: mesma embalagem, mesmo formato, mesma tampa ou laço, mesmas cores e o rótulo copiado letra por letra (nomes, gramatura, logotipos, selos). Não invente texto, não traduza, não mude nada do desenho.
2. Fundo 100% transparente (PNG com canal alfa). Sem chão, sem sombra projetada, sem reflexo, sem cenário, sem props.
3. Formato vertical 2:3 (1024x1536). Produto centralizado, inteiro, ocupando cerca de 75% da altura da imagem, com respiro igual em cima e embaixo.
4. Câmera na altura do meio da embalagem, de frente com leve 3/4 (uns 15 graus), lente de 85 mm, sem distorção.
5. Luz de estúdio de luxo: luz principal suave vinda da esquerda e de cima, contraluz fina dourada nas bordas, realces nítidos no papel brilhante, no laço de cetim e no vidro.
6. Materiais reais: cetim com brilho e dobras naturais, papel cartão com textura fina, metal com reflexo, vidro com transparência e reflexo real.
7. Fotorrealista, nitidez máxima, aparência de foto de catálogo premium. Nada de aparência de 3D de videogame ou ilustração.
8. Um produto por imagem.

Responda só "Entendido" e espere o primeiro produto.
```

---

## 1B. Atalho: vários produtos numa imagem só ("folhas")

Em vez de 25 imagens, você pode gerar **6 folhas**. O script recorta, separa na ordem de leitura (linha por linha, da esquerda para a direita) e salva cada produto com o nome certo.

**A troca:** o ChatGPT entrega no máximo 1536×1024, então numa folha cada produto sai com uns 400–600 px. O site amplia para 1200–1500 px, e na página do produto a imagem pode ficar um pouco suave. O script avisa quais ficaram assim. Recomendo:
- folhas para quase tudo;
- o **Panetone laCreme Premium** (o do hero, aparece grande) gerado sozinho, com o prompt individual da seção 2;
- refazer sozinho qualquer produto que o script avisar e que você achar suave demais.

Com muitos produtos juntos o gerador também erra mais o texto dos rótulos. Confira antes de salvar.

**Como fazer:**
1. Conversa nova. Mande a mensagem de regras das folhas (abaixo).
2. Mande o prompt da folha **anexando as fotos de referência na ordem indicada**.
3. Salve com o nome indicado em `assets/_entrada/`. Exemplo: `assets/_entrada/folha-panetones.png`.
4. Rode `python ferramentas/processar-imagens.py`.

Faça no máximo 2 folhas por conversa.

### Mensagem de regras das folhas
```
Vou pedir imagens com VÁRIOS produtos de chocolate na mesma imagem, para eu recortar depois. Regras para todas:

1. Cada produto reproduzido EXATAMENTE como a sua foto de referência anexada (mesma ordem dos anexos): mesma embalagem, formato, laço ou tampa, cores e rótulo copiado letra por letra. Não invente texto.
2. Fundo 100% transparente (PNG com alfa). Sem chão, sem sombra, sem reflexo, sem cenário.
3. Os produtos NÃO podem se encostar nem se sobrepor: deixe bastante espaço vazio entre eles (pelo menos 1/10 da largura da imagem). Nenhum produto cortado pela borda.
4. Siga exatamente a grade e a ordem que eu pedir. Cada produto ocupa quase toda a sua célula da grade, de frente com leve 3/4, câmera na altura do meio da embalagem.
5. Mesma luz de estúdio de luxo em todos (principal suave da esquerda, contraluz dourada fina), fotorrealista, nitidez máxima.

Responda só "Entendido".
```

### Folha 1 — `folha-panetones.png` (2×2, vertical 2:3)
Anexe nesta ordem: `panetone-lacreme-premium`, `panetone-lacreme-lingua-de-gato`, `panetone-dreams-mil-folhas-pistache`, `panetone-frutas-vermelhas` (cada um é `referencias/<nome>/01.jpg`).
```
Imagem vertical 2:3 com 4 panetones em grade 2x2, seguindo as regras.
Linha de cima: à esquerda o Panetone laCreme Premium (anexo 1, caixa hexagonal marrom com laço de cetim marrom); à direita o Panetone laCreme Língua de Gato (anexo 2, caixa cilíndrica branca e marrom com laço marrom).
Linha de baixo: à esquerda o Panetone Dreams Mil-Folhas Pistache (anexo 3, caixa hexagonal verde com laço dourado); à direita o Panetone de Frutas Vermelhas (anexo 4, caixa trapezoidal bordô com laço dourado).
```

### Folha 2 — `folha-trufas.png` (5 linhas, uma embaixo da outra, vertical 2:3)
Anexe nesta ordem: `trufa-tradicional`, `trufa-morango`, `trufa-torta-de-limao`, `trufa-pacoca`, `trufa-dreams-mil-folhas`.
```
Imagem vertical 2:3 com 5 trufas embrulhadas como bala (pontas torcidas), UMA EMBAIXO DA OUTRA em 5 linhas, cada uma deitada na horizontal e ocupando quase toda a largura, seguindo as regras.
De cima para baixo: Tradicional (anexo 1, papel laranja-acobreado), Morango (anexo 2, rosa-lilás), Torta de Limão (anexo 3, verde-limão), Paçoca (anexo 4, amarelo-mostarda), Dreams Mil-folhas (anexo 5, bege-dourado). Cada papel com o nome e as ondas da sua foto.
```

### Folha 3 — `folha-tabletes.png` (2 linhas × 3, paisagem 3:2)
Anexe nesta ordem: `tablete-lacreme-ao-leite`, `tablete-lacreme-branco-pistache`, `dark-milk-55`, `bendito-cacao-70`, `bendito-cacao-85`, `bendito-cacao-cupuacu`.
```
Imagem paisagem 3:2 com 6 tabletes de chocolate em pé (cartuchos verticais), em 2 linhas de 3, seguindo as regras.
Linha de cima, da esquerda para a direita: laCreme ao Leite (anexo 1), laCreme Branco com Pistache (anexo 2), Dark Milk 55% (anexo 3).
Linha de baixo: Bendito Cacao 70% (anexo 4, preto com círculos verdes), Bendito Cacao 85% (anexo 5, preto com círculos vermelhos), Bendito Cacao Cupuaçu 55% (anexo 6, ilustração botânica bordô).
```

### Folha 4 — `folha-dreams.png` (2×2, vertical 2:3)
Anexe nesta ordem: `tablete-dreams-torta-maracuja`, `tablete-dreams-mil-folhas-avela`, `creme-lacreme-slack`, `caixa-trufas-lacreme`.
```
Imagem vertical 2:3 com 4 produtos em grade 2x2, seguindo as regras.
Linha de cima: à esquerda Dreams Torta de Maracujá (anexo 1, embalagem amarela); à direita Dreams Mil-Folhas Avelã (anexo 2, sachê caramelo-dourado).
Linha de baixo: à esquerda o pote de vidro Creme laCreme Slack (anexo 3, tampa marrom, vidro com reflexo real); à direita a Caixa de Trufas laCreme (anexo 4, caixa vertical branca e marrom).
```

### Folha 5 — `folha-caixas.png` (2×2, vertical 2:3)
Anexe nesta ordem: `lata-biscoiteria-rose`, `cookies-3-chocolates`, `mini-show-pistache`, `mini-show-avela-dourada`.
```
Imagem vertical 2:3 com 4 produtos em grade 2x2, seguindo as regras.
Linha de cima: à esquerda a Lata Biscoiteria Rosé (anexo 1, lata em forma de casinha); à direita a caixa Cookies 3 Chocolates (anexo 2, caixa quadrada vermelho-coral).
Linha de baixo: à esquerda Mini Show laCreme Pistache (anexo 3, caixa vertical com janela); à direita Mini Show Avelã Dourada (anexo 4, caixa dourada com janela).
```

### Folha 6 — `folha-horizontais.png` (2 linhas, vertical 2:3)
Anexe nesta ordem: `wafer-biscoiteria-pistache`, `caixa-bombons-gourmet`.
```
Imagem vertical 2:3 com 2 produtos deitados, UM EMBAIXO DO OUTRO, cada um ocupando quase toda a largura, seguindo as regras.
Em cima: a caixa Wafer Biscoiteria Pistache (anexo 1, caixa retangular vermelho-tijolo deitada).
Embaixo: a Caixa de Bombons Gourmet (anexo 2, caixa horizontal com tampa transparente mostrando os bombons, bordas douradas).
```

Se o script disser que achou um número diferente de produtos (por exemplo, dois produtos encostados), ele salva as partes em `assets/_separados/` para você renomear. Ou gere a folha de novo pedindo mais espaço entre eles.

---

## 2. Produtos (um prompt por imagem)

### Conversa 1 — Panetones e caixa laCreme
**1.** Anexe `referencias/panetone-lacreme-premium/01.jpg`
```
Produto: Panetone laCreme Premium ao Leite 750 g. Caixa hexagonal marrom-chocolate com faixa branca ondulada e a marca laCreme Panettone, laço de cetim marrom no topo. Siga as regras. Salvar como: panetone-lacreme-premium.png
```
**2.** Anexe `referencias/panetone-lacreme-lingua-de-gato/01.jpg`
```
Produto: Panetone laCreme Língua de Gato 1,4 kg. Lata/caixa cilíndrica branca com topo marrom, ondas douradas e laço de cetim marrom. Siga as regras. Salvar como: panetone-lacreme-lingua-de-gato.png
```
**3.** Anexe `referencias/panetone-dreams-mil-folhas-pistache/01.jpg`
```
Produto: Panetone Dreams Mil-Folhas Pistache 900 g. Caixa hexagonal verde-pistache com arabescos claros e laço dourado no topo. Siga as regras. Salvar como: panetone-dreams-mil-folhas-pistache.png
```
**4.** Anexe `referencias/panetone-frutas-vermelhas/01.jpg`
```
Produto: Panetone de Frutas Vermelhas 580 g. Caixa trapezoidal vermelho-bordô com laço dourado e a foto do panetone fatiado na frente. Siga as regras. Salvar como: panetone-frutas-vermelhas.png
```
**5.** Anexe `referencias/caixa-trufas-lacreme/01.jpg`
```
Produto: Caixa de Trufas laCreme ao Leite e Branco 160 g. Caixa vertical alta, branca embaixo e marrom em cima com onda de chocolate, marca laCreme. Siga as regras. Salvar como: caixa-trufas-lacreme.png
```

### Conversa 2 — Trufas (todas têm o mesmo formato: atenção às cores de cada uma)
**6.** Anexe `referencias/trufa-tradicional/01.jpg`
```
Produto: Trufa ao Leite Tradicional 30 g. Trufa embrulhada como bala, com as pontas torcidas, papel laranja-acobreado com ondas marrons e o nome "Tradicional". Vista de frente, deitada na horizontal. Siga as regras. Salvar como: trufa-tradicional.png
```
**7.** Anexe `referencias/trufa-morango/01.jpg`
```
Produto: Trufa ao Leite de Morango 30 g. Mesmo formato de bala com pontas torcidas, papel rosa-lilás com ondas marrons e o nome "Morango". Siga as regras. Salvar como: trufa-morango.png
```
**8.** Anexe `referencias/trufa-torta-de-limao/01.jpg`
```
Produto: Trufa Torta de Limão 30 g. Mesmo formato, papel verde-limão com ondas verde-escuras e o nome "Torta de Limão". Siga as regras. Salvar como: trufa-torta-de-limao.png
```
**9.** Anexe `referencias/trufa-pacoca/01.jpg`
```
Produto: Trufa ao Leite de Paçoca 30 g. Mesmo formato, papel amarelo-mostarda com ondas marrons e o nome "Paçoca". Siga as regras. Salvar como: trufa-pacoca.png
```
**10.** Anexe `referencias/trufa-dreams-mil-folhas/01.jpg`
```
Produto: Trufa Dreams Mil-Folhas 30 g. Mesmo formato, papel bege-dourado com a marca Dreams e o nome "Mil-folhas". Siga as regras. Salvar como: trufa-dreams-mil-folhas.png
```

### Conversa 3 — laCreme e Dreams
**11.** Anexe `referencias/tablete-lacreme-ao-leite/01.jpg`
```
Produto: Tablete laCreme de Chocolate ao Leite 100 g. Cartucho vertical marrom com onda branca e a marca laCreme ao Leite. Siga as regras. Salvar como: tablete-lacreme-ao-leite.png
```
**12.** Anexe `referencias/tablete-lacreme-branco-pistache/01.jpg`
```
Produto: Tablete laCreme de Chocolate Branco com Pistache 100 g. Cartucho vertical verde-pistache claro com onda branca e a marca laCreme Pistache. Siga as regras. Salvar como: tablete-lacreme-branco-pistache.png
```
**13.** Anexe `referencias/creme-lacreme-slack/01.jpg`
```
Produto: Creme laCreme Slack ao Leite 315 g. Pote de vidro com creme de chocolate visível, tampa marrom e rótulo branco com a palavra SLACK. Vidro com reflexos reais. Siga as regras. Salvar como: creme-lacreme-slack.png
```
**14.** Anexe `referencias/tablete-dreams-torta-maracuja/01.jpg`
```
Produto: Tablete Dreams Torta de Maracujá 130 g. Embalagem vertical amarela com a marca Dreams, a foto da torta e o nome "Torta de Maracujá". Siga as regras. Salvar como: tablete-dreams-torta-maracuja.png
```
**15.** Anexe `referencias/tablete-dreams-mil-folhas-avela/01.jpg`
```
Produto: Tablete Dreams Mil-Folhas Avelã 50 g. Sachê caramelo-dourado com a marca Dreams e a foto do mil-folhas. Siga as regras. Salvar como: tablete-dreams-mil-folhas-avela.png
```

### Conversa 4 — Bendito Cacao e Wafer
**16.** Anexe `referencias/bendito-cacao-70/01.jpg`
```
Produto: Tablete Bendito Cacao 70% Cacau 100 g. Cartucho preto fosco com círculos de pontos verdes e o número 70% em verde. Siga as regras. Salvar como: bendito-cacao-70.png
```
**17.** Anexe `referencias/bendito-cacao-85/01.jpg`
```
Produto: Tablete Bendito Cacao 85% Cacau 100 g. Cartucho preto fosco com círculos de pontos vermelhos e o número 85% em vermelho. Siga as regras. Salvar como: bendito-cacao-85.png
```
**18.** Anexe `referencias/bendito-cacao-cupuacu/01.jpg`
```
Produto: Tablete Bendito Cacao 55% com Cupuaçu 100 g. Cartucho bordô-escuro com ilustração botânica de frutos de cupuaçu e cacau, e o texto "Cupuaçu 55%". Siga as regras. Salvar como: bendito-cacao-cupuacu.png
```
**19.** Anexe `referencias/dark-milk-55/01.jpg`
```
Produto: Tablete Dark Milk 55% Cacau 100 g. Cartucho marrom com padrão de linhas curvas e o texto "DARK MILK 55%". Siga as regras. Salvar como: dark-milk-55.png
```
**20.** Anexe `referencias/wafer-biscoiteria-pistache/01.jpg`
```
Produto: Wafer Biscoiteria Pistache 80 g. Caixa retangular deitada, vermelho-tijolo, com o selo dourado Biscoiteria e o nome "Pistache" em verde. Produto na horizontal, inteiro, ocupando a largura com respiro. Siga as regras. Salvar como: wafer-biscoiteria-pistache.png
```

### Conversa 5 — Biscoiteria e presentes
**21.** Anexe `referencias/lata-biscoiteria-rose/01.jpg`
```
Produto: Lata Biscoiteria Rosé 185 g. Lata metálica em forma de casinha, cor rosé, com detalhes de janelas e porta. Metal com reflexo suave. Siga as regras. Salvar como: lata-biscoiteria-rose.png
```
**22.** Anexe `referencias/cookies-3-chocolates/01.jpg`
```
Produto: Cookies 3 Chocolates Sortidos 140 g. Caixa quadrada vermelho-coral com o selo Biscoiteria e a foto dos cookies. Siga as regras. Salvar como: cookies-3-chocolates.png
```
**23.** Anexe `referencias/caixa-bombons-gourmet/01.jpg`
```
Produto: Caixa de Bombons Gourmet 465 g. Caixa horizontal marrom com tampa transparente mostrando os bombons sortidos em fileiras, bordas douradas e a marca Dreams. Vista de frente levemente de cima. Siga as regras. Salvar como: caixa-bombons-gourmet.png
```
**24.** Anexe `referencias/mini-show-pistache/01.jpg`
```
Produto: Caixa de Bombons laCreme Mini Show Pistache 108 g. Caixa vertical branca e verde-claro com janela mostrando os bombons. Siga as regras. Salvar como: mini-show-pistache.png
```
**25.** Anexe `referencias/mini-show-avela-dourada/01.jpg`
```
Produto: Caixa de Bombons Mini Show Avelã Dourada 108 g. Caixa vertical dourada natalina com janela mostrando os bombons escuros. Siga as regras. Salvar como: mini-show-avela-dourada.png
```

---

## 3. Banners das seções (conversa nova, sem a mensagem de regras)
Mande esta mensagem primeiro:
```
Vou pedir 7 fotos editoriais de chocolate para banners de um site de luxo. Regras para todas: formato paisagem 3:2 na maior resolução possível; fotografia real de revista de gastronomia, luz natural ou de estúdio suave, profundidade de campo rasa; SEM texto, SEM logotipos, SEM embalagens com marca, SEM pessoas; composição com espaço livre; cores ricas e elegantes.
```
Depois, um por vez:
- **natal.jpg:** `Panetone artesanal recém-cortado mostrando gotas de chocolate e recheio cremoso de trufa, sobre mesa de madeira escura, fitas de cetim marrom, luzes de Natal desfocadas em dourado ao fundo, clima de ceia, luz quente lateral, tons chocolate e dourado. Salvar como natal.jpg`
- **trufas.jpg:** `Trufas de chocolate artesanais, algumas cortadas ao meio mostrando o recheio cremoso, sobre superfície cor creme-pêssego, pó de cacau espalhado, luz suave da manhã, tons claros e quentes. Salvar como trufas.jpg`
- **lacreme.jpg:** `Close macro de chocolate ao leite derretido formando uma onda sedosa e brilhante, como uma fita de cetim líquida, fundo marrom-chocolate escuro, reflexos dourados. Salvar como lacreme.jpg`
- **dreams.jpg:** `Mesa de confeitaria clara com mil-folhas, uma fatia de torta de maracujá e creme de avelã numa colher, tons creme, baunilha e amarelo-maracujá, luz natural lateral, estilo editorial. Salvar como dreams.jpg`
- **bendito.jpg:** `Frutos de cacau abertos mostrando as sementes, pedaços de chocolate amargo quebrados e um cupuaçu cortado, sobre pedra escura, folhas de cacau, luz dramática lateral, tons escuros com verde e bordô. Salvar como bendito.jpg`
- **biscoiteria.jpg:** `Wafers recheados de pistache e cookies com gotas de chocolate sobre linho cor rosé, migalhas, xícara de café ao fundo desfocada, luz natural suave, tons rosé e caramelo. Salvar como biscoiteria.jpg`
- **presentes.jpg:** `Caixa de presente aberta com bombons sortidos variados em forminhas, laço de cetim dourado solto, papel de seda, fundo marrom-chocolate, luz quente e elegante. Salvar como presentes.jpg`

Salve em `assets/categorias/`.

## 4. Fundo do hero (`assets/hero/hero-bg.jpg`)
```
Fundo cinematográfico escuro para o topo de um site de chocolates de luxo, formato paisagem 3:2 na maior resolução possível. Superfície de chocolate amargo líquido com ondas lentas e suaves, reflexos dourados, partículas finas de pó de cacau suspensas no ar. Luz dourada quente vindo da direita; o terço esquerdo da imagem bem escuro, quase preto, e vazio (ali vai um título grande). Nenhum objeto no centro (um produto vai por cima). Sem texto, sem logotipo. Tons quase-preto, chocolate e dourado. Fotorrealista.
```

## 5. Objetos "3D" do hero (`assets/3d/`, PNG transparente)
Conversa nova. Mande primeiro:
```
Vou pedir 6 objetos isolados para compor um site. Regras: fundo 100% transparente (PNG com alfa), sem sombra, sem chão; formato quadrado 1:1; objeto inteiro e centralizado ocupando cerca de 80% da imagem; luz de estúdio quente vinda de cima à direita; fotorrealista, nitidez máxima, aparência de foto de produto de luxo.
```
- `Uma avelã inteira com casca, brilho suave. Salvar como avela.png`
- `Uma gota de chocolate ao leite derretido, em forma de gota, brilhante e líquida. Salvar como gota-chocolate.png`
- `Uma lasca de chocolate ao leite quebrada de forma irregular, mostrando a textura da quebra. Salvar como lasca-chocolate.png`
- `Um fruto de cacau inteiro, amarelo-alaranjado, com sulcos, em leve 3/4. Salvar como fruto-cacau.png`
- `Uma folha de cacau verde-escura, brilhante, levemente curvada. Salvar como folha-cacau.png`
- `Uma pérola esférica dourada com brilho perolado. Salvar como perola-dourada.png`

## 6. Vídeo do loader (`assets/loader/loader.mp4`)
O Sora saiu do ChatGPT, então o vídeo é montado aqui: `python ferramentas/gerar-og-loader.py --loader` (o chocolate derretido do banner laCreme em movimento, com luz dourada e bokeh, 5 s). Se um dia quiser trocar por vídeo de IA (Veo, Kling, Runway...), use o prompt abaixo anexando `referencias/panetone-lacreme-premium/01.jpg`:
```
Vídeo de 5 segundos, 16:9, câmera totalmente parada. A caixa do Panetone laCreme Premium (igual à foto anexada: caixa hexagonal marrom com faixa branca e laço de cetim) sobre fundo quase preto. Uma névoa fina de pó de cacau dourado cruza o quadro devagar, da esquerda para a direita, com partículas brilhando na luz dourada lateral. Movimento lento e elegante. Sem texto, sem logotipo, sem cortes. O fim deve combinar com o começo, para poder repetir em loop.
```
Exporte em MP4, 1920×1080, sem som, até uns 4 MB.

## 7. Imagem de compartilhamento (`assets/og/og.jpg`, 1200×630)
Já montada por `python ferramentas/gerar-og-loader.py --og` (panetone recortado sobre o mármore). O prompt fica de opção:
Anexe `referencias/panetone-lacreme-premium/01.jpg`:
```
Imagem horizontal 1200x630 para compartilhamento de link. Fundo escuro chocolate com luz dourada suave; a caixa do Panetone laCreme Premium (igual à foto anexada) no terço direito; o lado esquerdo escuro e vazio. Sem texto. Fotorrealista, luxo.
```

---

## Dica final
Se um produto continuar saindo errado depois de 2 ou 3 tentativas, não precisa insistir. Deixe sem imagem: rodando o script com `--marcar-off`, o produto sai do site sozinho e o resto continua funcionando.
