// Busca dos caminhos (Alugar, Comprar, Lotes): perguntas → mosaico que filtra ao vivo → cards com o motivo.
// As respostas ficam no endereço da página (?quem=casal&pet=sim): o "voltar" funciona e a busca pode ser compartilhada.
(function () {
  const A = window.ALP, I = window.IMOVEIS;
  const corpo = document.body.classList;
  const caminho = corpo.contains('caminho-aluguel') ? 'aluguel' : corpo.contains('caminho-lotes') ? 'lotes' : 'compra';
  const base = I.filter((i) => caminho === 'aluguel' ? i.finalidade === 'aluguel'
    : caminho === 'lotes' ? i.finalidade === 'venda' && A.ehLote(i)
      : i.finalidade === 'venda' && !A.ehLote(i));

  const form = document.getElementById('perguntas');
  const $ = (id) => document.getElementById(id);
  // "Perto de onde?" (mapa com raio): só em Alugar e Comprar, ver mapa.js.
  const perto = window.MapaBusca ? window.MapaBusca(form, base) : null;
  const km = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  // Parcela → preço do imóvel: tabela Price, 11% ao ano, 360 meses, 20% de entrada.
  const iMes = Math.pow(1.11, 1 / 12) - 1;
  const fator = (1 - Math.pow(1 + iMes, -360)) / iMes;
  const precoPelaParcela = (p) => (p * fator) / 0.8;

  const minQuartos = { so: 1, casal: 1, familia: 3 };
  const nomeQuem = { so: 'para quem mora só', casal: 'para casal', familia: '3 quartos ou mais' };

  // ---------- os filtros de cada caminho ----------
  // ativo: a pessoa respondeu algo diferente de "tanto faz"; testa: o imóvel serve?; motivo: texto do ✓; nome: usado no "sem resultado".
  const F = {
    orcamento: {
      ativo: (e) => e.orcamento < 9000,
      testa: (i, e) => A.custoMes(i) <= e.orcamento,
      motivo: (i) => `${A.reais(A.custoMes(i))}/mês com tudo`,
      nome: (e) => `até ${A.reais(e.orcamento)} por mês`,
    },
    quem: {
      ativo: (e) => e.quem !== 'tanto',
      testa: (i, e) => i.quartos >= minQuartos[e.quem],
      motivo: (i) => `${i.quartos} ${i.quartos > 1 ? 'quartos' : 'quarto'}`,
      nome: (e) => nomeQuem[e.quem],
    },
    pet: {
      ativo: (e) => e.pet.length > 0,
      testa: (i) => !!i.pet,
      motivo: () => 'aceita pet',
      nome: () => 'aceitando pet',
    },
    quando: {
      ativo: (e) => e.quando !== 'tanto',
      testa: (i, e) => e.quando === 'agora' ? i.disponivel === 'agora' : true,
      motivo: (i) => i.disponivel === 'agora' ? 'livre agora' : 'livre em até 30 dias',
      nome: (e) => e.quando === 'agora' ? 'livre agora' : 'livre em 30 dias',
    },
    tipo: {
      ativo: (e) => e.tipo !== 'tanto',
      testa: (i, e) => i.tipo === e.tipo,
      motivo: (i) => A.nomeTipo[i.tipo].toLowerCase(),
      nome: (e) => A.nomeTipo[e.tipo].toLowerCase(),
    },
    parcela: {
      ativo: (e) => e.parcela < 20000,
      testa: (i, e) => i.preco <= precoPelaParcela(e.parcela),
      motivo: (i) => `parcela perto de ${A.reais((i.preco * 0.8) / fator)}`,
      nome: (e) => `parcela de até ${A.reais(e.parcela)}`,
    },
    carac: {
      ativo: (e) => e.carac.length > 0,
      testa: (i, e) => e.carac.every((c) => i.carac.includes(c)),
      motivo: (i, e) => e.carac.map((c) => A.nomeCarac[c]).join(', '),
      nome: (e) => 'com ' + e.carac.map((c) => A.nomeCarac[c]).join(' e '),
    },
    uso: {
      ativo: (e) => e.uso !== 'tanto',
      testa: (i, e) => (i.uso || []).includes(e.uso),
      motivo: (i, e) => ({ morar: 'bom para construir', investir: 'bom para investir', comercial: 'uso comercial' })[e.uso],
      nome: (e) => ({ morar: 'para construir e morar', investir: 'para investir', comercial: 'comercial' })[e.uso],
    },
    tamanho: {
      ativo: (e) => e.tamanho !== 'tanto',
      testa: (i, e) => e.tamanho === 'ate300' ? i.area <= 300 : e.tamanho === '300a500' ? i.area > 300 && i.area <= 500 : i.area > 500,
      motivo: (i) => `${i.area.toLocaleString('pt-BR')} m²`,
      nome: (e) => ({ ate300: 'até 300 m²', '300a500': 'de 300 a 500 m²', acima500: 'acima de 500 m²' })[e.tamanho],
    },
    cond: {
      ativo: (e) => e.cond !== 'tanto',
      testa: (i, e) => (i.carac.includes('condominio')) === (e.cond === 'sim'),
      motivo: (i, e) => e.cond === 'sim' ? 'em condomínio' : 'fora de condomínio',
      nome: (e) => e.cond === 'sim' ? 'em condomínio' : 'fora de condomínio',
    },
    perto: {
      ativo: (e) => !!(perto && e.perto),
      testa: (i, e) => perto.distancia(i, e) <= e.raio,
      motivo: (i, e) => `a ${km(perto.distancia(i, e))} km ${perto.de(e.onde)}`,
      nome: (e) => `a até ${e.raio} km desse ponto`,
    },
    regiao: {
      ativo: (e) => e.regiao.length > 0,
      testa: (i, e) => e.regiao.includes(i.regiao),
      motivo: (i) => window.REGIOES[i.regiao].nome,
      nome: (e) => 'nessas regiões',
    },
  };
  const usados = { aluguel: ['orcamento', 'quem', 'pet', 'quando', 'perto'], compra: ['tipo', 'quem', 'parcela', 'carac', 'perto'], lotes: ['uso', 'tamanho', 'cond', 'regiao'] }[caminho];

  // ---------- mapa de regiões (só Lotes) ----------
  const mapa = $('mapa-regioes');
  if (mapa) {
    mapa.innerHTML = Object.entries(window.REGIOES).map(([k, r]) => {
      const n = base.filter((i) => i.regiao === k).length;
      return `<label class="regiao${n ? '' : ' vazia'}" style="grid-column:${r.col};grid-row:${r.lin}">
        <input type="checkbox" name="regiao" value="${k}"${n ? '' : ' disabled'}><span>${r.nome}<b>${n}</b></span></label>`;
    }).join('');
  }

  // ---------- estado das respostas ----------
  function lerEstado() {
    const fd = new FormData(form);
    return {
      orcamento: +(fd.get('orcamento') || 9000), parcela: +(fd.get('parcela') || 20000),
      quem: fd.get('quem') || 'tanto', quando: fd.get('quando') || 'tanto', tipo: fd.get('tipo') || 'tanto',
      uso: fd.get('uso') || 'tanto', tamanho: fd.get('tamanho') || 'tanto', cond: fd.get('cond') || 'tanto',
      pet: fd.getAll('pet'), carac: fd.getAll('carac'), regiao: fd.getAll('regiao'),
      perto: fd.get('perto') || '', onde: fd.get('onde') || '', raio: +(fd.get('raio') || 3),
    };
  }
  // Lê as respostas do endereço da página (?quem=casal...).
  const params = new URLSearchParams(location.search);
  for (const el of form.elements) {
    if (!el.name || !params.has(el.name)) continue;
    const vals = el.type === 'hidden' ? params.getAll(el.name) : params.getAll(el.name).flatMap((v) => v.split(',')); // o ponto do mapa (lat,lng) não se divide
    if (el.type === 'radio' || el.type === 'checkbox') el.checked = vals.includes(el.value);
    else el.value = vals[0];
  }

  // ---------- mosaico: todas as fotos dos imóveis deste caminho ----------
  const mosaico = $('mosaico');
  const tiles = [];
  base.forEach((i) => i.fotos.forEach((f, n) => tiles.push({ cod: i.cod, html: `<span class="foto" data-cod="${i.cod}">${A.imagem(f, i.tom + n, '160px')}</span>` })));
  // Embaralha de forma estável, para as fotos do mesmo imóvel não ficarem juntas.
  tiles.sort((a, b) => ((a.cod.charCodeAt(4) * 7 + a.html.length) % 11) - ((b.cod.charCodeAt(4) * 7 + b.html.length) % 11));
  mosaico.innerHTML = tiles.slice(0, 30).map((t) => t.html).join('');

  const rotuloRes = { aluguel: ['imóvel para alugar combina', 'imóveis para alugar combinam'], compra: ['casa ou apê combina', 'casas e apês combinam'], lotes: ['lote combina', 'lotes combinam'] }[caminho];

  // ---------- atualizar tudo a cada resposta ----------
  function filtrar(e, ignorar) {
    return base.filter((i) => usados.every((k) => k === ignorar || !F[k].ativo(e) || F[k].testa(i, e)));
  }
  function atualizar() {
    const e = lerEstado();
    const res = filtrar(e);
    const ok = new Set(res.map((i) => i.cod));

    // Textos dos controles deslizantes.
    if ($('saida-orcamento')) $('saida-orcamento').textContent = e.orcamento < 9000 ? `até ${A.reais(e.orcamento)} por mês` : 'Tanto faz';
    if ($('saida-parcela')) {
      $('saida-parcela').textContent = e.parcela < 20000 ? `até ${A.reais(e.parcela)} por mês` : 'Tanto faz';
      $('saida-parcela-preco').textContent = e.parcela < 20000 ? `Dá para imóveis de até ${A.reais(precoPelaParcela(e.parcela))}, com ${A.reais(precoPelaParcela(e.parcela) * 0.2)} de entrada.` : 'Arraste para a esquerda para limitar o valor.';
    }

    mosaico.querySelectorAll('.foto').forEach((t) => t.classList.toggle('fora', !ok.has(t.dataset.cod)));
    $('contador-n').textContent = res.length;
    $('contador-texto').textContent = res.length === 1 ? rotuloRes[0] + ' com você' : rotuloRes[1] + ' com você';
    if ($('barra-n')) $('barra-n').textContent = res.length;
    $('ver-agora').textContent = res.length ? `Ver ${res.length === 1 ? 'o imóvel' : 'os ' + res.length}` : 'Ver opções parecidas';

    // Cards com o motivo de cada um.
    const ativos = usados.filter((k) => F[k].ativo(e));
    $('lista').innerHTML = res.map((i) => A.card(i, ativos.map((k) => F[k].motivo(i, e)))).join('')
      || '<p>Nenhum imóvel com todas essas respostas. Veja a sugestão ao lado ou deixe seu pedido abaixo.</p>';

    // Nunca "nenhum resultado" seco: sugere o filtro que mais abre opções.
    if (perto) perto.atualizar(e, res);

    const aviso = $('sem-resultado');
    if (!res.length && ativos.length) {
      let melhor = null;
      for (const k of ativos) { const n = filtrar(e, k).length; if (!melhor || n > melhor.n) melhor = { k, n }; }
      aviso.innerHTML = `Com ${A.esc(F[melhor.k].nome(e))} não temos agora. <strong>Sem essa resposta, temos ${melhor.n}.</strong>
        <div style="margin-top:.6rem"><button class="btn btn-escuro" type="button" data-tirar="${melhor.k}">Tirar essa resposta</button></div>`;
      aviso.hidden = false;
    } else aviso.hidden = true;

    // Guarda as respostas no endereço (para o "voltar" e para compartilhar).
    const q = new URLSearchParams();
    const pad = { orcamento: '9000', parcela: '20000', raio: '3' };
    for (const [k, v] of new FormData(form)) { if (v !== 'tanto' && v !== '' && pad[k] !== v) q.append(k, v); }
    const url = location.pathname + (q.toString() ? '?' + q : '');
    history.replaceState(null, '', url);
    sessionStorage.setItem('vertice-busca', JSON.stringify({ url: location.pathname.split('/').pop() + (q.toString() ? '?' + q : ''), caminho }));
  }

  form.addEventListener('input', atualizar);
  form.addEventListener('change', atualizar);
  form.addEventListener('submit', (ev) => ev.preventDefault());

  // "Tirar essa resposta": volta o filtro para "tanto faz".
  document.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-tirar]');
    if (!b) return;
    const k = b.dataset.tirar;
    for (const el of form.elements) {
      if (el.name !== k) continue;
      if (el.type === 'range') el.value = el.max;
      else if (el.type === 'radio') el.checked = el.value === 'tanto';
      else if (el.type === 'checkbox') el.checked = false;
      else if (el.type === 'hidden') el.value = '';
    }
    if (k === 'perto' && form.elements.onde) form.elements.onde.value = '';
    atualizar();
  });

  // Os campos escondidos do mapa não voltam com o reset: limpa à mão.
  $('limpar').addEventListener('click', () => { form.reset(); form.querySelectorAll('input[type=hidden]').forEach((h) => (h.value = '')); if ($('perto-setor')) $('perto-setor').value = ''; atualizar(); });
  $('ver-agora').addEventListener('click', (ev) => { ev.preventDefault(); const r = $('resultados'); r.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); r.focus({ preventScroll: true }); });

  $('por-codigo').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const c = $('codigo').value.trim().toUpperCase();
    if (A.porCod(c)) location.href = 'imovel.html?c=' + encodeURIComponent(c);
    else A.avisar('Não encontramos esse código. Confira e tente de novo.');
  });

  atualizar();
})();
