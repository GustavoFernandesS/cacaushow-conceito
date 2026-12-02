# Entrega — Cacau Show (conceito)

Site conceito de portfólio. A marca não é minha: o rodapé avisa que é conceito e nada é vendido (a sacola é só demonstração). O `index.html` tem `noindex` para o Google não confundir com a loja oficial.

## 1. Abrir no computador
Na pasta do projeto:
```
python -m http.server 5240
```
Endereço: **http://localhost:5240**

- `?ref` no fim do endereço mostra as fotos oficiais de referência nos espaços vazios. É só para ver localmente, não vai para a publicação.
- Depois de colocar imagens novas, recarregue com **Ctrl+F5**.

## 2. Imagens
Todas as 41 estão no lugar (02/12/2026):
- 25 produtos, 6 objetos 3D e 7 banners, gerados no ChatGPT. Os arquivos como vieram ficam em `assets/_entrada/recebidas/`.
- Fundo do hero, imagem de compartilhamento e vídeo do loader montados por `python ferramentas/gerar-og-loader.py`, com o mármore escuro de uma das fotos do ChatGPT (`ferramentas/fontes/marmore.jpg`) e o panetone já recortado. O vídeo não usa IA de vídeo: é a foto do chocolate derretido do banner laCreme se mexendo como líquido, com uma luz dourada que nasce do escuro e corre pelas dobras e bokeh dourado na frente (5 s, 1,7 MB).

Se trocar alguma imagem:
```
python ferramentas/processar-imagens.py
```
Ele recorta, padroniza e atualiza `assets/manifest.js`. Imagem que já vem com fundo transparente usa a transparência dela (não passa pelo rembg). Para conferir se falta algo: `python ferramentas/manifesto.py`.

- Nomes, pastas e tamanhos: [IMAGENS.md](IMAGENS.md).
- Prompts para o ChatGPT: [PROMPTS-CHATGPT.md](PROMPTS-CHATGPT.md).
- Produto que não sair bom: rode com `--marcar-off` e ele some do site sem quebrar nada.

## 3. Medir o fps
1. Abra **http://localhost:5240/?fps**. Aparece um medidor no canto.
2. Clique em **"Medir página inteira"**. O site rola sozinho por todas as seções, abre a página do produto e troca de produto 3 vezes. No fim, mostra a média e o pior 1% de cada parte.
   - Também dá para abrir direto com `?fps&auto`, que mede sozinho depois do loader.
3. Para a medida valer:
   - deixe a janela visível, porque aba em segundo plano roda mais devagar;
   - feche o DevTools;
   - em notebook, deixe na tomada.

O medidor mostra a frequência do monitor. Num monitor de 144 Hz, o alvo é ficar perto de 144. A última medição, já com todas as imagens (02/12/2026, 1440 px, monitor de 144 Hz), deu 143 a 144 fps de média em todas as partes, inclusive a página do produto, com no máximo 0,6% de quadros lentos.

## 4. Testes de layout (opcional)
Com o site aberto, rode no console do navegador (F12):
```js
eval(await (await fetch("ferramentas/teste-layout.js")).text())
eval(await (await fetch("ferramentas/teste-produto.js")).text())
```
- O primeiro percorre a página e lista botões cobertos, textos cortados, objetos 3D encostando em texto e rolagem lateral.
- O segundo abre os produtos de nome mais longo e confere a página do produto.

Os dois passaram sem problema em 1920, 1440, 1180, 900 e 390 px de largura.

## 5. Publicar de graça
**No ar desde 02/12/2026:** https://cacaushow-conceito.vercel.app (projeto `cacaushow-conceito` na Vercel). Código em https://github.com/GustavoFernandesS/cacaushow-conceito (público, sem `.claude`, `referencias/` nem as imagens brutas).

Para atualizar o site no ar depois de mudar algo:
```
python ferramentas/publicar.py --url https://cacaushow-conceito.vercel.app
cd publicar
vercel deploy --prod --yes
```
A pasta `publicar/.vercel` guarda o vínculo com o projeto e o script não apaga. Se o `vercel link` criar um `.env.local` lá dentro, apague antes do deploy.

O resto desta seção explica as opções gerais.

Primeiro gere a pasta só com o que vai para o ar:
```
python ferramentas/publicar.py
```
Isso cria `publicar/`, sem `referencias/` (fotos oficiais), sem `ferramentas/` e sem os originais das imagens.

**Netlify Drop** (mais fácil, sem Git):
1. Entre em app.netlify.com/drop.
2. Arraste a pasta `publicar/`.
3. O endereço sai na hora (dá para trocar o nome em *Site settings*).

**Vercel**:
1. Rode `npx vercel publicar --prod` na pasta do projeto.
2. Faça login quando ele pedir.
3. O endereço fica como `nome.vercel.app`.

**GitHub Pages**:
1. Crie um repositório e suba o **conteúdo** de `publicar/`, com o `index.html` na raiz.
2. Em *Settings → Pages*, escolha *Deploy from a branch → main → / (root)*.
3. O endereço fica como `usuario.github.io/repositorio/`.

**Depois de saber o endereço final**, gere de novo com ele e publique outra vez:
```
python ferramentas/publicar.py --url https://seu-endereco.vercel.app
```
Sem isso, a imagem de compartilhamento não aparece no WhatsApp e nas redes, porque eles só leem endereço completo.

## 6. O que foi conferido na etapa 7
- **Larguras 1920, 1440, 1180, 900 e 390:**
  - sem rolagem lateral;
  - nenhum botão coberto;
  - objetos 3D sem encostar no título, no selo do produto ou nos botões;
  - página do produto com botão, quantidade, gramatura e favoritar livres, inclusive com os nomes mais longos.
- **Nomes longos** diminuem a fonte sozinhos na página do produto (acima de 28 e de 36 letras).
- **Teclado:**
  - Esc fecha produto, busca, sacola e menu;
  - o foco volta para o botão que abriu;
  - Tab fica preso dentro da janela aberta;
  - as setas trocam de produto.
- **Foco visível:** contorno dourado nos fundos escuros e chocolate nos claros (o dourado sumia no creme).
- **Contraste:** os textos da página passam no WCAG AA com as cores atuais, e o texto da página do produto fica sempre sobre a cor clara. O hero ainda vai ganhar a foto de fundo, mas o título tem uma sombra escura atrás. Vale olhar de novo quando a foto entrar.
- **Título e compartilhamento:**
  - título e descrição;
  - Open Graph com tamanho e texto alternativo da imagem;
  - favicon SVG e ícone de 180 px para iPhone.
- **Textos alternativos:** imagem de produto usa o nome do produto; imagens só decorativas ficam com alt vazio.
- **Console:** sem erros, nem no site local nem na pasta `publicar/`.
