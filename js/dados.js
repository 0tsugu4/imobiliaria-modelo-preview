// Dados do modelo. Tudo aqui é FICTÍCIO: empresa, contatos, CRECI e imóveis.
// Para fazer a versão de um cliente, troque EMPRESA e IMOVEIS (os bairros são reais, de Goiânia e região).
window.EMPRESA = {
  nome: 'Vértice Imóveis',
  frase: 'Seu próximo endereço',
  cidade: 'Goiânia',
  endereco: 'Rua Exemplo, 100, Setor Marista, Goiânia-GO',
  telefone: '(62) 0000-0000',
  whatsapp: '(62) 90000-0000',
  email: 'contato@vertice.exemplo',
  creci: 'CRECI 00000-J (fictício)',
  horario: 'Segunda a sexta, das 8h às 18h. Sábado, das 8h às 12h.',
  desde: 2009,
};

// Regiões do mapa esquemático (posição em uma grade 4x3, só para desenhar).
window.REGIOES = {
  norte:        { nome: 'Região Norte',        col: 2, lin: 1 },
  centro:       { nome: 'Centro e Sul',        col: 2, lin: 2 },
  oeste:        { nome: 'Região Oeste',        col: 1, lin: 2 },
  leste:        { nome: 'Região Leste',        col: 3, lin: 2 },
  sudoeste:     { nome: 'Região Sudoeste',     col: 1, lin: 3 },
  aparecida:    { nome: 'Aparecida de Goiânia', col: 2, lin: 3 },
  metropolitana:{ nome: 'Arredores',           col: 4, lin: 3 },
};

// Centro aproximado de cada setor (latitude, longitude), para o mapa "Perto de onde?" de Alugar e Comprar.
// Os imóveis aparecem num ponto perto do centro do setor: no site de verdade, o mapa mostra a região,
// nunca o endereço exato (ele é passado na visita). Imóvel sem lat/lng usa o setor do campo "bairro".
window.SETORES = {
  'Setor Central':            [-16.6799, -49.2550],
  'Setor Oeste':              [-16.6810, -49.2700],
  'Setor Aeroporto':          [-16.6730, -49.2690],
  'Setor Sul':                [-16.6900, -49.2560],
  'Setor Universitário':      [-16.6790, -49.2400],
  'Setor Marista':            [-16.6990, -49.2610],
  'Setor Bueno':              [-16.7060, -49.2720],
  'Setor Nova Suíça':         [-16.7150, -49.2680],
  'Jardim Goiás':             [-16.7060, -49.2380],
  'Alphaville Flamboyant':    [-16.7100, -49.2170],
  'Setor Pedro Ludovico':     [-16.7190, -49.2560],
  'Jardim América':           [-16.7160, -49.2860],
  'Setor Coimbra':            [-16.6740, -49.2860],
  'Campinas':                 [-16.6660, -49.2930],
  'Parque Amazônia':          [-16.7390, -49.2830],
  'Setor Faiçalville':        [-16.7430, -49.3030],
  'Residencial Reserva do Cerrado (fictício)': [-16.7620, -49.3280],
  'Jardim Novo Mundo':        [-16.6720, -49.2140],
  'Jardim Guanabara':         [-16.6250, -49.2340],
  'Aldeia do Vale':           [-16.6150, -49.2090],
  'Cidade Vera Cruz':         [-16.7720, -49.3080],
  'Região de Hidrolândia':    [-16.9620, -49.2280],
};

// finalidade: 'aluguel' | 'venda'
// tipo: 'apartamento' | 'casa' | 'casa-condominio' | 'kitnet' | 'comercial' | 'lote' | 'lote-condominio' | 'chacara'
// preco: aluguel mensal ou valor de venda. cond e iptu: mensais.
// carac: quintal, piscina, gourmet, varanda, suite, condominio, mobiliado
// fotos: arquivos de imagens/imoveis/ (fotos ilustrativas do Unsplash, origem em docs/fotos-imoveis.md).
//   Também aceita o nome de uma cena ('sala', 'quarto'...) para a ilustração plana de quando não há foto.
window.IMOVEIS_BASE = [
  // ---------- ALUGUEL ----------
  { cod: 'AL-101', finalidade: 'aluguel', tipo: 'apartamento', titulo: 'Apartamento de 2 quartos com varanda, perto da Praça T-23',
    bairro: 'Setor Bueno', regiao: 'centro', preco: 2100, cond: 480, iptu: 90, area: 68, quartos: 2, suites: 1, vagas: 1,
    pet: true, disponivel: 'agora', carac: ['varanda', 'suite'], tom: 0, novo: true,
    fotos: ['imagens/imoveis/al-101-1.webp', 'imagens/imoveis/al-101-2.webp', 'imagens/imoveis/al-101-3.webp', 'imagens/imoveis/al-101-4.webp', 'imagens/imoveis/al-101-5.webp'],
    descricao: 'Sala integrada à varanda, cozinha com armários e suíte com closet pequeno. Prédio com portaria 24 horas e elevador. A Praça T-23 fica a duas quadras.' },
  { cod: 'AL-102', finalidade: 'aluguel', tipo: 'casa', titulo: 'Casa de 3 quartos com quintal amplo e área coberta',
    bairro: 'Parque Amazônia', regiao: 'sudoeste', preco: 2300, cond: 0, iptu: 110, area: 180, terreno: 300, quartos: 3, suites: 1, vagas: 2,
    pet: true, disponivel: 'agora', carac: ['quintal', 'suite'], tom: 1, novo: true,
    fotos: ['imagens/imoveis/al-102-1.webp', 'imagens/imoveis/al-102-2.webp', 'imagens/imoveis/al-102-3.webp', 'imagens/imoveis/al-102-4.webp', 'imagens/imoveis/al-102-5.webp'],
    descricao: 'Quintal gramado nos fundos, área coberta com tanque e garagem para dois carros. Rua tranquila, perto de escolas e do comércio da Avenida Rio Verde.' },
  { cod: 'AL-103', finalidade: 'aluguel', tipo: 'kitnet', titulo: 'Kitnet mobiliada a 5 minutos da PUC e da UFG',
    bairro: 'Setor Universitário', regiao: 'centro', preco: 1150, cond: 250, iptu: 40, area: 32, quartos: 1, suites: 0, vagas: 0,
    pet: false, disponivel: 'agora', carac: ['mobiliado'], tom: 2,
    fotos: ['imagens/imoveis/al-103-1.webp', 'imagens/imoveis/al-103-2.webp', 'imagens/imoveis/al-103-3.webp'],
    descricao: 'Cama, armário, mesa de estudo, geladeira e fogão cooktop. Internet do prédio inclusa no condomínio. Ideal para estudante.' },
  { cod: 'AL-104', finalidade: 'aluguel', tipo: 'apartamento', titulo: 'Apartamento de 3 quartos com varanda gourmet e piscina no prédio',
    bairro: 'Jardim Goiás', regiao: 'leste', preco: 3800, cond: 950, iptu: 220, area: 98, quartos: 3, suites: 1, vagas: 2,
    pet: true, disponivel: '30', carac: ['gourmet', 'piscina', 'varanda', 'suite'], tom: 3,
    fotos: ['imagens/imoveis/al-104-1.webp', 'imagens/imoveis/al-104-2.webp', 'imagens/imoveis/al-104-3.webp', 'imagens/imoveis/al-104-4.webp', 'imagens/imoveis/al-104-5.webp'],
    descricao: 'Varanda gourmet com churrasqueira, vista para o Parque Flamboyant. Lazer completo no prédio: piscina, academia e salão de festas.' },
  { cod: 'AL-105', finalidade: 'aluguel', tipo: 'casa-condominio', titulo: 'Casa de 4 suítes em condomínio fechado, com piscina',
    bairro: 'Alphaville Flamboyant', regiao: 'leste', preco: 7500, cond: 900, iptu: 450, area: 320, terreno: 450, quartos: 4, suites: 4, vagas: 4,
    pet: true, disponivel: 'agora', carac: ['piscina', 'gourmet', 'condominio', 'suite', 'quintal'], tom: 4, novo: true,
    fotos: ['imagens/imoveis/al-105-1.webp', 'imagens/imoveis/al-105-2.webp', 'imagens/imoveis/al-105-3.webp', 'imagens/imoveis/al-105-4.webp', 'imagens/imoveis/al-105-5.webp'],
    descricao: 'Pé-direito duplo na sala, área gourmet integrada à piscina e jardim. Condomínio com segurança 24 horas, quadras e trilha.' },
  { cod: 'AL-106', finalidade: 'aluguel', tipo: 'apartamento', titulo: 'Apartamento de 1 quarto mobiliado, pronto para morar',
    bairro: 'Setor Oeste', regiao: 'oeste', preco: 1650, cond: 380, iptu: 70, area: 45, quartos: 1, suites: 0, vagas: 1,
    pet: false, disponivel: '30', carac: ['mobiliado', 'varanda'], tom: 5,
    fotos: ['imagens/imoveis/al-106-1.webp', 'imagens/imoveis/al-106-2.webp', 'imagens/imoveis/al-106-3.webp'],
    descricao: 'Móveis planejados na cozinha e no quarto, ar-condicionado e varanda pequena. Perto do Lago das Rosas.' },
  { cod: 'AL-107', finalidade: 'aluguel', tipo: 'comercial', titulo: 'Sala comercial de 60 m² com 2 vagas',
    bairro: 'Setor Marista', regiao: 'centro', preco: 2800, cond: 600, iptu: 200, area: 60, quartos: 0, suites: 0, vagas: 2,
    pet: false, disponivel: 'agora', carac: [], tom: 6,
    fotos: ['imagens/imoveis/al-107-1.webp', 'imagens/imoveis/al-107-2.webp'],
    descricao: 'Sala com recepção, dois ambientes e banheiro privativo. Edifício com estacionamento rotativo para clientes.' },
  { cod: 'AL-108', finalidade: 'aluguel', tipo: 'casa', titulo: 'Casa de 2 quartos com quintal, boa para quem tem pet',
    bairro: 'Setor Pedro Ludovico', regiao: 'centro', preco: 1600, cond: 0, iptu: 60, area: 90, terreno: 200, quartos: 2, suites: 0, vagas: 1,
    pet: true, disponivel: 'agora', carac: ['quintal'], tom: 7,
    fotos: ['imagens/imoveis/al-108-1.webp', 'imagens/imoveis/al-108-2.webp', 'imagens/imoveis/al-108-3.webp', 'imagens/imoveis/al-108-4.webp'],
    descricao: 'Quintal murado na frente e nos fundos, cozinha ampla e lavanderia coberta. Perto da Avenida 5ª Radial.' },

  // ---------- VENDA: CASA E APARTAMENTO ----------
  { cod: 'VD-201', finalidade: 'venda', tipo: 'casa', titulo: 'Casa de 3 quartos com quintal e área gourmet',
    bairro: 'Parque Amazônia', regiao: 'sudoeste', preco: 440000, cond: 0, iptu: 130, area: 180, terreno: 360, quartos: 3, suites: 1, vagas: 2,
    carac: ['quintal', 'gourmet', 'suite'], tom: 1, novo: true,
    fotos: ['imagens/imoveis/vd-201-1.webp', 'imagens/imoveis/vd-201-2.webp', 'imagens/imoveis/vd-201-3.webp', 'imagens/imoveis/vd-201-4.webp', 'imagens/imoveis/vd-201-5.webp'],
    descricao: 'Casa térrea, toda na laje, com área gourmet coberta e quintal. Documentação em dia, aceita financiamento.' },
  { cod: 'VD-202', finalidade: 'venda', tipo: 'apartamento', titulo: 'Apartamento de 2 quartos com varanda, andar alto',
    bairro: 'Setor Bueno', regiao: 'centro', preco: 380000, cond: 520, iptu: 95, area: 64, quartos: 2, suites: 1, vagas: 1,
    carac: ['varanda', 'suite'], tom: 0,
    fotos: ['imagens/imoveis/vd-202-1.webp', 'imagens/imoveis/vd-202-2.webp', 'imagens/imoveis/vd-202-3.webp', 'imagens/imoveis/vd-202-4.webp'],
    descricao: 'Sol da manhã, piso porcelanato e armários na cozinha. Prédio com piscina e salão de festas.' },
  { cod: 'VD-203', finalidade: 'venda', tipo: 'apartamento', titulo: 'Apartamento de 4 suítes com vista para o Parque Areião',
    bairro: 'Setor Marista', regiao: 'centro', preco: 2100000, cond: 2100, iptu: 640, area: 210, quartos: 4, suites: 4, vagas: 3,
    carac: ['gourmet', 'piscina', 'varanda', 'suite'], tom: 3,
    fotos: ['imagens/imoveis/vd-203-1.webp', 'imagens/imoveis/vd-203-2.webp', 'imagens/imoveis/vd-203-3.webp', 'imagens/imoveis/vd-203-4.webp', 'imagens/imoveis/vd-203-5.webp'],
    descricao: 'Um apartamento por andar, varanda gourmet de ponta a ponta e três vagas cobertas. Lazer com piscina aquecida.' },
  { cod: 'VD-204', finalidade: 'venda', tipo: 'casa-condominio', titulo: 'Casa de 3 suítes em condomínio, com piscina e jardim',
    bairro: 'Aldeia do Vale', regiao: 'norte', preco: 1350000, cond: 850, iptu: 380, area: 260, terreno: 600, quartos: 3, suites: 3, vagas: 4,
    carac: ['piscina', 'gourmet', 'condominio', 'quintal', 'suite'], tom: 4, novo: true,
    fotos: ['imagens/imoveis/vd-204-1.webp', 'imagens/imoveis/vd-204-2.webp', 'imagens/imoveis/vd-204-3.webp', 'imagens/imoveis/vd-204-4.webp'],
    descricao: 'Casa entre árvores do cerrado, com piscina, área gourmet e jardim. Condomínio com portaria 24 horas e clube.' },
  { cod: 'VD-205', finalidade: 'venda', tipo: 'casa', titulo: 'Casa de 2 quartos com quintal, primeira casa própria',
    bairro: 'Cidade Vera Cruz', regiao: 'aparecida', preco: 230000, cond: 0, iptu: 45, area: 70, terreno: 250, quartos: 2, suites: 0, vagas: 1,
    carac: ['quintal'], tom: 7,
    fotos: ['imagens/imoveis/vd-205-1.webp', 'imagens/imoveis/vd-205-2.webp', 'imagens/imoveis/vd-205-3.webp'],
    descricao: 'Casa nova, nunca habitada, com quintal nos fundos. Aceita financiamento pelo programa habitacional.' },
  { cod: 'VD-206', finalidade: 'venda', tipo: 'apartamento', titulo: 'Apartamento de 3 quartos com suíte, perto do Mutirama',
    bairro: 'Jardim América', regiao: 'centro', preco: 520000, cond: 610, iptu: 140, area: 85, quartos: 3, suites: 1, vagas: 2,
    carac: ['varanda', 'suite'], tom: 5,
    fotos: ['imagens/imoveis/vd-206-1.webp', 'imagens/imoveis/vd-206-2.webp', 'imagens/imoveis/vd-206-3.webp', 'imagens/imoveis/vd-206-4.webp'],
    descricao: 'Planta bem dividida, varanda e duas vagas. Perto de supermercados e da Avenida T-63.' },
  { cod: 'VD-207', finalidade: 'venda', tipo: 'casa', titulo: 'Sobrado de 4 quartos com piscina e quintal',
    bairro: 'Jardim Guanabara', regiao: 'norte', preco: 890000, cond: 0, iptu: 260, area: 240, terreno: 420, quartos: 4, suites: 2, vagas: 3,
    carac: ['piscina', 'quintal', 'gourmet', 'suite'], tom: 2,
    fotos: ['imagens/imoveis/vd-207-1.webp', 'imagens/imoveis/vd-207-2.webp', 'imagens/imoveis/vd-207-3.webp', 'imagens/imoveis/vd-207-4.webp', 'imagens/imoveis/vd-207-5.webp'],
    descricao: 'Sobrado com piscina, churrasqueira e escritório no térreo. Rua arborizada.' },

  // ---------- VENDA: LOTES ----------
  { cod: 'LT-301', finalidade: 'venda', tipo: 'lote', titulo: 'Lote de 360 m² plano, rua asfaltada',
    bairro: 'Jardim Novo Mundo', regiao: 'leste', preco: 160000, area: 360, uso: ['morar', 'investir'], carac: [], tom: 1,
    fotos: ['imagens/imoveis/lt-301-1.webp'],
    descricao: 'Terreno plano, 12 x 30 m, com água, luz e asfalto. Pronto para construir.' },
  { cod: 'LT-302', finalidade: 'venda', tipo: 'lote-condominio', titulo: 'Lote de 450 m² em condomínio fechado',
    bairro: 'Residencial Reserva do Cerrado (fictício)', regiao: 'sudoeste', preco: 390000, cond: 420, area: 450, uso: ['morar', 'investir'], carac: ['condominio'], tom: 4, novo: true,
    fotos: ['imagens/imoveis/lt-302-1.webp'],
    descricao: 'Lote de esquina, frente para a área verde. Condomínio com portaria e lazer prontos.' },
  { cod: 'LT-303', finalidade: 'venda', tipo: 'lote', titulo: 'Lote de 250 m², bom para investir',
    bairro: 'Cidade Vera Cruz', regiao: 'aparecida', preco: 95000, area: 250, uso: ['investir', 'morar'], carac: [], tom: 7,
    fotos: ['imagens/imoveis/lt-303-1.webp'],
    descricao: 'Bairro em crescimento, perto da GO-040. Documentação pronta para escritura.' },
  { cod: 'LT-304', finalidade: 'venda', tipo: 'lote', titulo: 'Lote comercial de 600 m² de esquina',
    bairro: 'Setor Faiçalville', regiao: 'sudoeste', preco: 720000, area: 600, uso: ['comercial', 'investir'], carac: [], tom: 6,
    fotos: ['imagens/imoveis/lt-304-1.webp'],
    descricao: 'Esquina com grande movimento, zoneamento comercial. Bom para loja ou centro comercial.' },
  { cod: 'LT-305', finalidade: 'venda', tipo: 'chacara', titulo: 'Chácara de 2.000 m² com pomar',
    bairro: 'Região de Hidrolândia', regiao: 'metropolitana', preco: 280000, area: 2000, uso: ['morar', 'investir'], carac: [], tom: 3,
    fotos: ['imagens/imoveis/lt-305-1.webp'],
    descricao: 'Terreno com pomar formado, poço e energia. A 30 minutos de Goiânia.' },
];

// O painel demonstrativo guarda as mudanças neste navegador (localStorage).
// TODOS_IMOVEIS: tudo, inclusive rascunhos e vendidos. IMOVEIS: só o que aparece no site.
(function () {
  let lista = window.IMOVEIS_BASE.map((i) => Object.assign({ situacao: 'publicado' }, i));
  try {
    const salvo = JSON.parse(localStorage.getItem('vertice-painel-imoveis'));
    if (Array.isArray(salvo) && salvo.length) lista = salvo;
  } catch (e) { /* sem dados salvos */ }
  // Posição no mapa: centro do setor + um desvio fixo (de 250 a 700 m) tirado do código do imóvel.
  lista.forEach((i) => {
    if (i.lat != null || !window.SETORES[i.bairro]) return;
    const [la, lo] = window.SETORES[i.bairro];
    let h = 0; for (const c of i.cod) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const ang = (h % 360) * Math.PI / 180, dist = 0.0025 + ((h >> 9) % 45) / 10000;
    i.lat = la + Math.sin(ang) * dist; i.lng = lo + Math.cos(ang) * dist;
  });
  window.TODOS_IMOVEIS = lista;
  window.IMOVEIS = lista.filter((i) => i.situacao === 'publicado' || i.situacao === 'reservado');
})();
