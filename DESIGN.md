# Design system — Cacau Show (conceito)

Tudo mora em variáveis no `:root` de `css/style.css`. Para mudar uma cor ou tamanho no site inteiro, mude só a variável.

## Cores
| Token | Valor | Uso |
|---|---|---|
| `--choc` | `#3A180C` | cor principal da marca: fundos escuros, pílula, rodapé |
| `--choc-2` / `--choc-3` | `#532E22` / `#6B3A26` | variações para hover e itálicos em fundo claro |
| `--peach` | `#FCDEC6` | cor da logo, texto sobre fundo escuro, botão cheio |
| `--cream` / `--cream-2` | `#F7F0E8` / `#EFE4D6` | off-white dos fundos claros |
| `--ink` | `#140A06` | quase-preto: texto, loader, hero |
| `--gold` / `--gold-2` | `#C9A45C` / `#E3C88F` | dourado discreto: cantos da moldura, barra do loader, cursor, itálicos em fundo escuro |
| `--ink-rgb`, `--peach-rgb`, `--gold-rgb` | trios RGB | transparências: `rgba(var(--ink-rgb), .6)` |

Cada produto traz duas cores próprias no `js/data.js`: `c1` (clara) e `c2` (forte). Elas pintam o card, o halo, a página do produto e as miniaturas.

## Tipografia
- **Nunito** (Google Fonts): texto e títulos grandes. É a gratuita mais parecida com a Redonda, a fonte paga do site oficial. Títulos em 800 com espaçamento negativo (`-.045em`).
- **Bodoni Moda**, só nos detalhes: palavra em itálico dos títulos, preços, números grandes (1988, 4.000+, contador do loader, numeração das seções e dos cards), nome do produto na etiqueta do hero e o letreiro gigante da página do produto.
- **Interface** (`.ui`): Nunito 700, 11 px, maiúsculas, `letter-spacing: .24em`.
- **Escala com `clamp()`**: hero `--fs-hero` (56→196 px), títulos de seção `--fs-h2` (40→104 px), corpo `--fs-body` (15→17 px).

## Espaço e grid
- Margem lateral `--pad`: 20→72 px. Seções com 80→160 px de respiro vertical.
- Cabeçalho de seção em 7/5 colunas, com o banner alternando entre esquerda e direita.
- Grade de cards com ritmo editorial: no desktop, as colunas pares descem 48→110 px.
- Número gigante da seção em Bodoni, com 5% de opacidade, atrás do conteúdo.

## Componentes
- **Botões**: em pílula, com 54 px de altura. `.btn--solid` é cheio e `.btn--line` tem só o contorno. Os que têm a classe `.magnetic` seguem o mouse (só desktop).
- **Cursor** (só desktop com mouse): um ponto dourado mais um anel. O anel cresce sobre links e, sobre os produtos, vira um círculo escuro escrito "Ver". Os campos de texto mantêm o cursor normal.
- **Foco visível**: contorno dourado de 2 px em tudo que recebe foco pelo teclado.

## Movimento
- Curvas: `--ease` (expo.out) e `--ease-io` (expo.inOut). No GSAP, `expo.out` e `expo.inOut`.
- Só `transform` e `opacity` são animados. Nada de `backdrop-filter`, `filter: blur` animado, `mix-blend-mode` ou `box-shadow` animado.
- Com `prefers-reduced-motion`, as animações viram cortes secos e os efeitos de fundo somem.
