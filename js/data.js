/* =====================================================================
   CACAU SHOW · CONCEITO DE PORTFÓLIO — dados da vitrine
   Fonte: cacaushow.com.br (consultado em 30/11/2026).
   - preco: o PRIMEIRO tamanho traz o preço do site nessa data;
     os demais tamanhos são estimativas (preço aproximado).
   - notas: perfil de sabor (0–100) usado nas barras da página do produto.
   - c1 = cor clara, c2 = cor forte, tiradas da embalagem (referencias/<id>/01.jpg).
   - off: true  → produto some do site (use quando faltar imagem).
   ===================================================================== */

window.BRAND = {
  nome: 'Cacau Show',
  fundacao: 1988,
  lojas: '4.000+',
  slogan: 'A maior rede de chocolates finos do mundo',
  heroId: 'panetone-lacreme-premium'
};

window.SECTIONS = [
  {
    id: 'natal',
    nome: 'Natal',
    kicker: 'Coleção de Natal',
    titulo: 'Panetones que viram *ritual*',
    texto: 'Massa macia, recheio de trufa e cobertura generosa. Os panetones da casa chegam para abrir a mesa de dezembro.',
    tema: 'escuro', lado: 'esq', efeito: 'neve',
    bg: '#1c0d07', banner: 'assets/categorias/natal.jpg'
  },
  {
    id: 'trufas',
    nome: 'Trufas',
    kicker: 'O ícone da casa',
    titulo: 'Uma trufa, mil *motivos*',
    texto: 'Foi com a trufa de 30 g que tudo começou. Casquinha fina, recheio cremoso e um sabor para cada pessoa que você quer lembrar.',
    tema: 'claro', lado: 'dir', efeito: 'ondas',
    bg: '#f4e6d8', banner: 'assets/categorias/trufas.jpg'
  },
  {
    id: 'lacreme',
    nome: 'laCreme',
    kicker: 'Linha laCreme',
    titulo: 'O chocolate que *derrete* devagar',
    texto: 'A receita mais cremosa da Cacau Show: ao leite, branco com pistache e o creme Slack para passar, rechear ou comer de colher.',
    tema: 'escuro', lado: 'esq', efeito: 'orbes',
    bg: '#3a180c', banner: 'assets/categorias/lacreme.jpg'
  },
  {
    id: 'dreams',
    nome: 'Dreams',
    kicker: 'Linha Dreams',
    titulo: 'Sobremesas em *forma* de chocolate',
    texto: 'Mil-folhas, torta de maracujá, avelã. A confeitaria clássica reinventada em trufas e tabletes recheados.',
    tema: 'claro', lado: 'dir', efeito: 'pinceladas',
    bg: '#f6ead2', banner: 'assets/categorias/dreams.jpg'
  },
  {
    id: 'bendito',
    nome: 'Bendito Cacao',
    kicker: 'Bendito Cacao',
    titulo: 'Intenso por *natureza*',
    texto: 'De 55% a 85% de cacau, com frutos brasileiros como o cupuaçu. Para quem quer ir até onde o paladar alcança.',
    tema: 'escuro', lado: 'esq', efeito: 'linhas',
    bg: '#141110', banner: 'assets/categorias/bendito.jpg'
  },
  {
    id: 'biscoiteria',
    nome: 'Biscoiteria',
    kicker: 'Biscoiteria Cacau Show',
    titulo: 'Crocante, *assado* com calma',
    texto: 'Wafers recheados, cookies com três chocolates e latas que voltam para a cozinha depois de vazias.',
    tema: 'claro', lado: 'dir', efeito: 'bolhas',
    bg: '#f3dcd6', banner: 'assets/categorias/biscoiteria.jpg'
  },
  {
    id: 'presentes',
    nome: 'Presentes',
    kicker: 'Para presentear',
    titulo: 'Caixas que *dizem* tudo',
    texto: 'Bombons gourmet e Mini Show em embalagens que já chegam prontas para o laço. O presente certo, sem pensar duas vezes.',
    tema: 'escuro', lado: 'esq', efeito: 'ripple',
    bg: '#2a1a12', banner: 'assets/categorias/presentes.jpg'
  }
];

window.PRODUCTS = [
  /* ---------------- NATAL ---------------- */
  {
    id: 'panetone-lacreme-premium', sku: '1000668', secao: 'natal', linha: 'laCreme',
    nome: 'Panetone laCreme Premium ao Leite',
    tamanhos: [{ t: '750 g', p: 139.99 }],
    desc: 'Massa macia com gotas de chocolate, recheio de trufa ao leite, cobertura e decoração de chocolate ao leite e branco. Um encanto!',
    notas: [{ n: 'Chocolate ao leite', v: 90 }, { n: 'Trufa cremosa', v: 80 }, { n: 'Massa amanteigada', v: 65 }, { n: 'Chocolate branco', v: 40 }],
    c1: '#efe6da', c2: '#5a2614', kit: true
  },
  {
    id: 'panetone-lacreme-lingua-de-gato', sku: '1004221', secao: 'natal', linha: 'laCreme',
    nome: 'Panetone laCreme Língua de Gato',
    tamanhos: [{ t: '1,4 kg', p: 199.99 }],
    desc: 'Gotas e cobertura de chocolate ao leite, recheio cremoso laCreme e decoração de língua de gato. Feito para um Natal especial.',
    notas: [{ n: 'Chocolate ao leite', v: 92 }, { n: 'Recheio cremoso', v: 78 }, { n: 'Língua de gato', v: 60 }, { n: 'Massa amanteigada', v: 55 }],
    c1: '#f1ecef', c2: '#4a251c', kit: true
  },
  {
    id: 'panetone-dreams-mil-folhas-pistache', sku: '1004225', secao: 'natal', linha: 'Dreams',
    nome: 'Panetone Dreams Mil-Folhas Pistache',
    tamanhos: [{ t: '900 g', p: 149.99 }],
    desc: 'Gotas de chocolate ao leite, recheio de trufa branca, decoração ao leite e branco, acompanhado de creme de pistache.',
    notas: [{ n: 'Pistache', v: 88 }, { n: 'Trufa branca', v: 76 }, { n: 'Mil-folhas', v: 62 }, { n: 'Chocolate ao leite', v: 50 }],
    c1: '#d6ebb8', c2: '#5f7f3a', kit: true
  },
  {
    id: 'panetone-frutas-vermelhas', sku: '1004213', secao: 'natal', linha: 'Cacau Show',
    nome: 'Panetone de Frutas Vermelhas',
    tamanhos: [{ t: '580 g', p: 89.99 }],
    desc: 'Frutas vermelhas na massa e no recheio, com trufa 55% de cacau. Uma combinação irresistível para a ceia.',
    notas: [{ n: 'Frutas vermelhas', v: 90 }, { n: 'Trufa 55% cacau', v: 72 }, { n: 'Acidez', v: 45 }, { n: 'Massa macia', v: 60 }],
    c1: '#f3d3c4', c2: '#820b23', kit: true
  },

  /* ---------------- TRUFAS ---------------- */
  {
    id: 'trufa-tradicional', sku: '1002633', secao: 'trufas', linha: 'Trufas 30 g',
    nome: 'Trufa ao Leite Tradicional',
    tamanhos: [{ t: '1 un · 30 g', p: 4.99 }, { t: '6 un', p: 28.9 }, { t: '12 un', p: 54.9 }],
    desc: 'Textura macia e recheio cremoso. A trufa que começou tudo, perfeita para uma dose de leveza no meio do dia.',
    notas: [{ n: 'Chocolate ao leite', v: 92 }, { n: 'Cremosidade', v: 85 }, { n: 'Cacau', v: 45 }, { n: 'Doçura', v: 70 }],
    c1: '#f1c9b3', c2: '#8a432a'
  },
  {
    id: 'trufa-morango', sku: '1002604', secao: 'trufas', linha: 'Trufas 30 g',
    nome: 'Trufa ao Leite de Morango',
    tamanhos: [{ t: '1 un · 30 g', p: 4.99 }, { t: '6 un', p: 28.9 }, { t: '12 un', p: 54.9 }],
    desc: 'Delicadeza e sabor em uma trufa só. Lembrança para alguém especial ou um mimo para o seu dia.',
    notas: [{ n: 'Morango', v: 88 }, { n: 'Chocolate ao leite', v: 75 }, { n: 'Cremosidade', v: 80 }, { n: 'Acidez', v: 30 }],
    c1: '#f2c9da', c2: '#8e3e66'
  },
  {
    id: 'trufa-torta-de-limao', sku: '1003424', secao: 'trufas', linha: 'Trufas 30 g',
    nome: 'Trufa Torta de Limão',
    tamanhos: [{ t: '1 un · 30 g', p: 4.99 }, { t: '6 un', p: 28.9 }, { t: '12 un', p: 54.9 }],
    desc: 'A cremosidade do chocolate branco com o toque marcante do limão. Leve e equilibrada.',
    notas: [{ n: 'Limão', v: 86 }, { n: 'Chocolate branco', v: 80 }, { n: 'Biscoito', v: 40 }, { n: 'Acidez', v: 55 }],
    c1: '#e6edb0', c2: '#5d7a2e'
  },
  {
    id: 'trufa-pacoca', sku: '1002724', secao: 'trufas', linha: 'Trufas 30 g',
    nome: 'Trufa ao Leite de Paçoca',
    tamanhos: [{ t: '1 un · 30 g', p: 4.99 }, { t: '6 un', p: 28.9 }, { t: '12 un', p: 54.9 }],
    desc: 'O amendoim da paçoca no recheio cremoso, envolto em chocolate ao leite. Brasileiríssima.',
    notas: [{ n: 'Paçoca', v: 90 }, { n: 'Chocolate ao leite', v: 78 }, { n: 'Tostado', v: 55 }, { n: 'Doçura', v: 72 }],
    c1: '#f2e0a6', c2: '#8c6a1e'
  },

  /* ---------------- LACREME ---------------- */
  {
    id: 'tablete-lacreme-ao-leite', sku: '1002638', secao: 'lacreme', linha: 'laCreme',
    nome: 'Tablete laCreme ao Leite',
    tamanhos: [{ t: '100 g', p: 19.99 }, { t: '20 g', p: 5.99 }],
    desc: 'Cremoso e irresistível, feito com o famoso chocolate ao leite laCreme, que derrete na boca.',
    notas: [{ n: 'Chocolate ao leite', v: 95 }, { n: 'Cremosidade', v: 90 }, { n: 'Cacau', v: 40 }, { n: 'Doçura', v: 68 }],
    c1: '#efe4da', c2: '#6b3520'
  },
  {
    id: 'tablete-lacreme-branco-pistache', sku: '1003788', secao: 'lacreme', linha: 'laCreme',
    nome: 'Tablete laCreme Branco com Pistache',
    tamanhos: [{ t: '100 g', p: 22.99 }],
    desc: 'Chocolate branco laCreme combinado ao sabor sofisticado do pistache.',
    notas: [{ n: 'Pistache', v: 85 }, { n: 'Chocolate branco', v: 90 }, { n: 'Cremosidade', v: 80 }, { n: 'Tostado', v: 35 }],
    c1: '#e8eccf', c2: '#7d8a3e'
  },
  {
    id: 'caixa-trufas-lacreme', sku: '1000624', secao: 'lacreme', linha: 'laCreme',
    nome: 'Caixa de Trufas laCreme ao Leite e Branco',
    tamanhos: [{ t: '160 g', p: 39.99 }],
    desc: 'Trufinhas laCreme ao leite e branco na mesma caixa. Para o seu dia ou para presentear.',
    notas: [{ n: 'Chocolate ao leite', v: 82 }, { n: 'Chocolate branco', v: 78 }, { n: 'Cremosidade', v: 90 }, { n: 'Doçura', v: 70 }],
    c1: '#f3eae6', c2: '#833e2e', kit: true
  },
  {
    id: 'creme-lacreme-slack', sku: '1001867', secao: 'lacreme', linha: 'laCreme',
    nome: 'Creme laCreme Slack ao Leite',
    tamanhos: [{ t: '315 g', p: 34.99 }],
    desc: 'Creme de chocolate com muita cremosidade, para passar, rechear ou saborear puro.',
    notas: [{ n: 'Cremosidade', v: 96 }, { n: 'Chocolate ao leite', v: 85 }, { n: 'Cacau', v: 45 }, { n: 'Doçura', v: 72 }],
    c1: '#eddccd', c2: '#511f0d'
  },

  /* ---------------- DREAMS ---------------- */
  {
    id: 'trufa-dreams-mil-folhas', sku: '1004154', secao: 'dreams', linha: 'Dreams',
    nome: 'Trufa Dreams Mil-Folhas',
    tamanhos: [{ t: '1 un · 30 g', p: 5.99 }, { t: '6 un', p: 34.9 }],
    desc: 'Cremosidade do chocolate ao leite com o toque crocante do mil-folhas. Uma trufa de confeitaria.',
    notas: [{ n: 'Mil-folhas', v: 88 }, { n: 'Crocância', v: 70 }, { n: 'Chocolate ao leite', v: 80 }, { n: 'Baunilha', v: 50 }],
    c1: '#efe0c8', c2: '#66553b'
  },
  {
    id: 'tablete-dreams-torta-maracuja', sku: '1002882', secao: 'dreams', linha: 'Dreams',
    nome: 'Tablete Dreams Torta de Maracujá',
    tamanhos: [{ t: '130 g', p: 24.99 }, { t: '50 g', p: 12.99 }],
    desc: 'Chocolate ao leite com recheio cremoso de maracujá e pedaços crocantes de biscoito.',
    notas: [{ n: 'Maracujá', v: 90 }, { n: 'Chocolate ao leite', v: 75 }, { n: 'Biscoito', v: 55 }, { n: 'Acidez', v: 60 }],
    c1: '#fff0b3', c2: '#b77b08'
  },
  {
    id: 'tablete-dreams-mil-folhas-avela', sku: '1004157', secao: 'dreams', linha: 'Dreams',
    nome: 'Tablete Dreams Mil-Folhas Avelã',
    tamanhos: [{ t: '50 g', p: 12.99 }],
    desc: 'Recheio cremoso sabor mil-folhas e avelã, uma combinação de sabores e texturas.',
    notas: [{ n: 'Avelã', v: 85 }, { n: 'Mil-folhas', v: 78 }, { n: 'Crocância', v: 60 }, { n: 'Chocolate ao leite', v: 72 }],
    c1: '#eed9be', c2: '#855532'
  },

  /* ---------------- BENDITO CACAO ---------------- */
  {
    id: 'bendito-cacao-70', sku: '1002795', secao: 'bendito', linha: 'Bendito Cacao',
    nome: 'Tablete Bendito Cacao 70% Cacau',
    tamanhos: [{ t: '100 g', p: 27.99 }, { t: '5 g', p: 2.99 }],
    desc: 'Sabor intenso, textura agradável e uma experiência premium para quem ama chocolate intenso.',
    notas: [{ n: 'Cacau', v: 70 }, { n: 'Amargor', v: 60 }, { n: 'Frutado', v: 45 }, { n: 'Doçura', v: 30 }],
    c1: '#c9d8c5', c2: '#2f5a3e'
  },
  {
    id: 'bendito-cacao-85', sku: '1002794', secao: 'bendito', linha: 'Bendito Cacao',
    nome: 'Tablete Bendito Cacao 85% Cacau',
    tamanhos: [{ t: '100 g', p: 27.99 }, { t: '5 g', p: 2.99 }],
    desc: 'Chocolate 85% cacau para descobrir até onde o seu paladar pode chegar.',
    notas: [{ n: 'Cacau', v: 85 }, { n: 'Amargor', v: 80 }, { n: 'Tostado', v: 55 }, { n: 'Doçura', v: 15 }],
    c1: '#e9c4c0', c2: '#861819'
  },
  {
    id: 'bendito-cacao-cupuacu', sku: '1004084', secao: 'bendito', linha: 'Bendito Cacao',
    nome: 'Bendito Cacao 55% com Cupuaçu',
    tamanhos: [{ t: '100 g', p: 27.99 }],
    desc: 'Chocolate 55% cacau com cupuaçu: a intensidade do cacau e o sabor marcante da fruta, autenticamente brasileiro.',
    notas: [{ n: 'Cacau', v: 55 }, { n: 'Cupuaçu', v: 82 }, { n: 'Frutado', v: 75 }, { n: 'Acidez', v: 40 }],
    c1: '#e8d3b0', c2: '#693d26'
  },
  {
    id: 'dark-milk-55', sku: '1003060', secao: 'bendito', linha: 'Bendito Cacao',
    nome: 'Tablete Dark Milk 55% Cacau',
    tamanhos: [{ t: '100 g', p: 27.99 }, { t: '5 g', p: 2.99 }],
    desc: 'Cremoso e intenso: a combinação do chocolate ao leite com o intenso, em 55% de cacau.',
    notas: [{ n: 'Cacau', v: 55 }, { n: 'Cremosidade', v: 75 }, { n: 'Caramelo', v: 50 }, { n: 'Amargor', v: 40 }],
    c1: '#e3cbb8', c2: '#60382a'
  },

  /* ---------------- BISCOITERIA ---------------- */
  {
    id: 'lata-biscoiteria-rose', sku: '1004303', secao: 'biscoiteria', linha: 'Biscoiteria',
    nome: 'Lata Biscoiteria Rosé Sortidos',
    tamanhos: [{ t: '185 g', p: 59.99 }],
    desc: 'Biscoitos speculoos cobertos com chocolate ao leite e tradicionais com base de chocolate, numa lata em forma de casinha.',
    notas: [{ n: 'Speculoos', v: 80 }, { n: 'Chocolate ao leite', v: 75 }, { n: 'Amanteigado', v: 70 }, { n: 'Especiarias', v: 50 }],
    c1: '#f1d9d6', c2: '#8c4a47', kit: true
  },
  {
    id: 'wafer-biscoiteria-pistache', sku: '1003183', secao: 'biscoiteria', linha: 'Biscoiteria',
    nome: 'Wafer Biscoiteria Pistache',
    tamanhos: [{ t: '80 g', p: 19.99 }],
    desc: 'Canudinhos crocantes e leves com recheio cremoso de pistache.',
    notas: [{ n: 'Crocância', v: 90 }, { n: 'Pistache', v: 80 }, { n: 'Cremosidade', v: 60 }, { n: 'Doçura', v: 55 }],
    c1: '#f3d6d3', c2: '#a3413e'
  },
  {
    id: 'cookies-3-chocolates', sku: '1003344', secao: 'biscoiteria', linha: 'Biscoiteria',
    nome: 'Cookies 3 Chocolates Sortidos',
    tamanhos: [{ t: '140 g', p: 24.99 }],
    desc: 'Gotas de chocolate branco e intenso sobre uma base de chocolate ao leite. Crocante e irresistível.',
    notas: [{ n: 'Três chocolates', v: 88 }, { n: 'Crocância', v: 75 }, { n: 'Amanteigado', v: 60 }, { n: 'Cacau', v: 50 }],
    c1: '#f4d2cc', c2: '#99433a'
  },

  /* ---------------- PRESENTES ---------------- */
  {
    id: 'caixa-bombons-gourmet', sku: '1003872', secao: 'presentes', linha: 'Dreams',
    nome: 'Caixa de Bombons Gourmet',
    tamanhos: [{ t: '465 g', p: 139.99 }],
    desc: 'Uma seleção sofisticada de bombons gourmet, com sabores e texturas para presentear e compartilhar.',
    notas: [{ n: 'Variedade', v: 95 }, { n: 'Chocolate ao leite', v: 75 }, { n: 'Recheios cremosos', v: 85 }, { n: 'Cacau', v: 55 }],
    c1: '#e9dcc3', c2: '#4c301e', kit: true
  },
  {
    id: 'mini-show-pistache', sku: '1003980', secao: 'presentes', linha: 'laCreme',
    nome: 'Mini Show laCreme Pistache',
    tamanhos: [{ t: '108 g', p: 39.99 }],
    desc: 'Bombons de chocolate ao leite e branco com recheio de creme de pistache, prontos para presentear.',
    notas: [{ n: 'Pistache', v: 85 }, { n: 'Chocolate branco', v: 65 }, { n: 'Chocolate ao leite', v: 70 }, { n: 'Cremosidade', v: 80 }],
    c1: '#e7e4be', c2: '#6f7a3a', kit: true
  },
  {
    id: 'mini-show-avela-dourada', sku: '1004299', secao: 'presentes', linha: 'Natal',
    nome: 'Mini Show Avelã Dourada',
    tamanhos: [{ t: '108 g', p: 39.99 }],
    desc: 'Bombons ao leite e branco com recheio de avelã, numa elegante embalagem dourada natalina.',
    notas: [{ n: 'Avelã', v: 88 }, { n: 'Chocolate ao leite', v: 75 }, { n: 'Chocolate branco', v: 55 }, { n: 'Tostado', v: 50 }],
    c1: '#f0dfc2', c2: '#9f7749', kit: true
  }
];

/* Caminho da imagem (packshot) de cada produto — trocado pelo arquivo final quando existir */
window.PRODUCTS.forEach(p => {
  p.preco = p.tamanhos[0].p;
  p.img = `assets/produtos/${p.id}.png`;
  p.ref = `referencias/${p.id}/01.jpg`;
});
