// Código usado por todas as páginas: formatação, ilustrações provisórias, cards,
// favoritos, aviso de cookies, menu do celular e ajuda para as transições.
(function () {
  const A = (window.ALP = {});

  // ---------- formatação ----------
  A.reais = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  A.custoMes = (i) => (i.preco || 0) + (i.cond || 0) + (i.iptu || 0);
  A.porCod = (c) => window.IMOVEIS.find((i) => i.cod === c);
  A.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  A.nomeTipo = {
    apartamento: 'Apartamento', casa: 'Casa', 'casa-condominio': 'Casa em condomínio', kitnet: 'Kitnet',
    comercial: 'Sala comercial', lote: 'Lote', 'lote-condominio': 'Lote em condomínio', chacara: 'Chácara',
  };
  A.nomeCarac = {
    quintal: 'quintal', piscina: 'piscina', gourmet: 'área gourmet', varanda: 'varanda', suite: 'suíte',
    condominio: 'condomínio fechado', mobiliado: 'mobiliado',
  };
  A.ehLote = (i) => ['lote', 'lote-condominio', 'chacara'].includes(i.tipo);

  // ---------- ilustrações provisórias ----------
  // Ilustração plana com as cores da marca: só para imóvel sem foto (ex.: cadastrado no painel sem foto).
  const TONS = [
    ['#E8EDEF', '#0E5A63', '#5E7A4A'], ['#F1F4F5', '#3A4A50', '#6E8A55'], ['#DFE6E9', '#16707A', '#4F6B3F'],
    ['#ECEFF0', '#0A3F46', '#7A9460'], ['#E4EAEC', '#2E5F66', '#587548'], ['#F4F6F7', '#1B2226', '#6B8752'],
    ['#E2E8EA', '#21737D', '#4C6A3D'], ['#EEF2F3', '#4A5A60', '#62804E'],
  ];
  A.cena = function (tipo, tom) {
    const [parede, telha, verde] = TONS[(tom || 0) % TONS.length];
    const madeira = '#3A4448', escuro = '#1B2226', ceu = '#E6F0F3', piso = '#D3DADD';
    const s = (c) => `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${c}</svg>`;
    switch (tipo) {
      case 'fachada-casa':
        return s(`<rect width="400" height="300" fill="${ceu}"/><circle cx="330" cy="60" r="26" fill="#EFC77A"/>
          <rect y="225" width="400" height="75" fill="${verde}" opacity=".55"/>
          <rect x="70" y="130" width="260" height="105" fill="${parede}"/>
          <polygon points="45,135 200,62 355,135" fill="${telha}"/>
          <rect x="70" y="150" width="260" height="10" fill="${madeira}" opacity=".35"/>
          <rect x="95" y="160" width="8" height="75" fill="${madeira}"/><rect x="297" y="160" width="8" height="75" fill="${madeira}"/>
          <path d="M180 235v-48a20 20 0 0 1 40 0v48z" fill="${madeira}"/>
          <rect x="118" y="175" width="40" height="34" fill="${verde}"/><rect x="242" y="175" width="40" height="34" fill="${verde}"/>
          <circle cx="40" cy="190" r="34" fill="#D9A23A"/><rect x="37" y="205" width="6" height="30" fill="${madeira}"/>`);
      case 'fachada-predio':
        return s(`<rect width="400" height="300" fill="${ceu}"/>
          <rect x="130" y="30" width="140" height="250" fill="${parede}"/>
          ${[0, 1, 2, 3, 4, 5].map((r) => [0, 1, 2].map((c) => `<rect x="${148 + c * 42}" y="${48 + r * 36}" width="26" height="22" fill="${r % 2 ? verde : telha}" opacity=".75"/>`).join('')).join('')}
          <rect x="60" y="120" width="60" height="160" fill="${parede}" opacity=".6"/><rect x="280" y="90" width="70" height="190" fill="${parede}" opacity=".5"/>
          <rect y="275" width="400" height="25" fill="${verde}" opacity=".6"/><circle cx="95" cy="262" r="20" fill="${verde}"/>`);
      case 'sala':
        return s(`<rect width="400" height="300" fill="${parede}"/><rect y="215" width="400" height="85" fill="${piso}"/>
          <rect x="250" y="55" width="110" height="120" fill="${ceu}" stroke="${madeira}" stroke-width="6"/>
          <rect x="60" y="160" width="170" height="60" rx="10" fill="${telha}"/><rect x="60" y="140" width="170" height="30" rx="10" fill="${telha}" opacity=".85"/>
          <rect x="110" y="232" width="90" height="10" fill="${madeira}"/><circle cx="320" cy="205" r="22" fill="${verde}"/><rect x="314" y="215" width="12" height="25" fill="${madeira}"/>`);
      case 'quarto':
        return s(`<rect width="400" height="300" fill="${parede}"/><rect y="220" width="400" height="80" fill="${piso}"/>
          <rect x="90" y="120" width="210" height="40" rx="6" fill="${madeira}"/>
          <rect x="90" y="155" width="210" height="70" rx="6" fill="#F7F1E6"/><rect x="90" y="185" width="210" height="40" rx="4" fill="${telha}" opacity=".8"/>
          <rect x="310" y="175" width="40" height="45" fill="${madeira}"/><circle cx="330" cy="160" r="12" fill="#EFC77A"/>
          <rect x="30" y="60" width="50" height="70" fill="${ceu}" stroke="${madeira}" stroke-width="5"/>`);
      case 'cozinha':
        return s(`<rect width="400" height="300" fill="${parede}"/><rect y="230" width="400" height="70" fill="${piso}"/>
          <rect x="40" y="60" width="320" height="50" fill="${madeira}" opacity=".85"/>
          <rect x="40" y="160" width="320" height="75" fill="${madeira}"/><rect x="40" y="150" width="320" height="14" fill="${verde}"/>
          <rect x="150" y="120" width="100" height="30" fill="${ceu}" stroke="${madeira}" stroke-width="4"/>
          <circle cx="95" cy="140" r="9" fill="${telha}"/><circle cx="300" cy="140" r="9" fill="${telha}"/>`);
      case 'varanda':
        return s(`<rect width="400" height="300" fill="${ceu}"/><rect y="0" width="400" height="40" fill="${telha}"/>
          <rect y="230" width="400" height="70" fill="${piso}"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `<rect x="${20 + k * 45}" y="170" width="6" height="60" fill="${madeira}"/>`).join('')}
          <rect x="15" y="165" width="370" height="8" fill="${madeira}"/>
          <rect x="230" y="190" width="110" height="40" rx="6" fill="${verde}"/><circle cx="90" cy="215" r="18" fill="${telha}"/>
          <rect x="300" y="60" width="60" height="70" fill="${parede}" opacity=".6"/>`);
      case 'area-externa':
        return s(`<rect width="400" height="300" fill="${ceu}"/><rect y="150" width="400" height="150" fill="${verde}" opacity=".55"/>
          <rect x="60" y="190" width="200" height="80" rx="8" fill="#9CC9C4"/><rect x="60" y="190" width="200" height="12" rx="6" fill="#F7F1E6"/>
          <rect x="280" y="120" width="100" height="90" fill="${parede}"/><polygon points="270,125 330,90 390,125" fill="${telha}"/>
          <circle cx="40" cy="140" r="30" fill="#D9A23A"/><rect x="37" y="150" width="6" height="40" fill="${madeira}"/>`);
      case 'comercial':
        return s(`<rect width="400" height="300" fill="${parede}"/><rect y="230" width="400" height="70" fill="${piso}"/>
          <rect x="40" y="70" width="320" height="110" fill="${ceu}" stroke="${escuro}" stroke-width="6"/>
          <line x1="200" y1="70" x2="200" y2="180" stroke="${escuro}" stroke-width="5"/>
          <rect x="120" y="190" width="160" height="45" fill="${madeira}"/><rect x="150" y="205" width="100" height="6" fill="${telha}"/>`);
      case 'lote':
      default:
        return s(`<rect width="400" height="300" fill="${ceu}"/><rect y="140" width="400" height="160" fill="${verde}" opacity=".45"/>
          <polygon points="60,270 340,270 300,165 100,165" fill="${piso}" stroke="${madeira}" stroke-width="3" stroke-dasharray="10 7"/>
          ${[0, 1, 2, 3, 4].map((k) => `<rect x="${100 + k * 50}" y="150" width="5" height="22" fill="${madeira}"/>`).join('')}
          <circle cx="345" cy="130" r="28" fill="#D9A23A"/><rect x="342" y="140" width="6" height="40" fill="${madeira}"/>
          <circle cx="60" cy="70" r="22" fill="#EFC77A"/>`);
    }
  };
  // Uma foto pode ser:
  // - um arquivo de imagens/imoveis/ (foto ilustrativa do Unsplash; o "-p" é a versão de 600 px para telas pequenas);
  // - uma foto enviada pelo painel (data:...);
  // - o nome de uma cena (ilustração plana, usada quando o imóvel do painel ainda não tem foto).
  A.ehArquivo = (f) => /^imagens\/.+\.webp$/.test(String(f || ''));
  A.imagem = (f, tom, sizes = '(min-width: 861px) 33vw, 100vw') => {
    f = String(f || '');
    if (f.startsWith('data:')) return `<img src="${f}" alt="" loading="lazy">`;
    if (A.ehArquivo(f)) {
      // O painel fica em painel/: lá a foto precisa subir uma pasta.
      if (document.body.classList.contains('pg-painel')) f = '../' + f;
      const p = f.replace(/\.webp$/, '-p.webp');
      return `<img src="${p}" srcset="${p} 600w, ${f} 1200w" sizes="${sizes}" alt="" loading="lazy" decoding="async" width="1200" height="900">`;
    }
    return A.cena(f, tom);
  };
  A.foto = (i, n = 0, classe = 'foto', sizes) => {
    const f = (i.fotos && (i.fotos[n] || i.fotos[0])) || 'lote';
    const rotulo = String(f).startsWith('data:') ? '' : A.ehArquivo(f) ? 'foto ilustrativa' : 'ilustração provisória';
    return `<span class="${classe}">${A.imagem(f, i.tom, sizes)}${rotulo ? `<span class="foto-rotulo">${rotulo}</span>` : ''}</span>`;
  };

  // ---------- favoritos ----------
  const CHAVE_FAV = 'vertice-favoritos';
  A.favoritos = () => { try { return JSON.parse(localStorage.getItem(CHAVE_FAV)) || []; } catch { return []; } };
  A.ehFavorito = (c) => A.favoritos().includes(c);
  A.alternarFavorito = (c) => {
    let f = A.favoritos();
    f = f.includes(c) ? f.filter((x) => x !== c) : [...f, c];
    localStorage.setItem(CHAVE_FAV, JSON.stringify(f));
    A.atualizarContadorFav();
    return f.includes(c);
  };
  A.atualizarContadorFav = () => {
    const n = A.favoritos().length;
    document.querySelectorAll('[data-fav-contador]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  };

  // ---------- card de imóvel ----------
  // motivos: lista de textos "✓ ..." que explicam por que o imóvel combina com a busca.
  A.card = function (i, motivos = []) {
    const lote = A.ehLote(i);
    const valor = i.finalidade === 'aluguel'
      ? `<strong class="card-preco">${A.reais(A.custoMes(i))}<small>/mês com tudo</small></strong><span class="card-detalhe">aluguel ${A.reais(i.preco)}${i.cond ? ' + condomínio' : ''}${i.iptu ? ' + IPTU' : ''}</span>`
      : `<strong class="card-preco">${A.reais(i.preco)}</strong>${lote ? `<span class="card-detalhe">${A.reais(i.preco / i.area)} por m²</span>` : ''}`;
    const ficha = lote
      ? `<li>${i.area.toLocaleString('pt-BR')} m²</li>`
      : [i.quartos ? `<li>${i.quartos} ${i.quartos > 1 ? 'quartos' : 'quarto'}</li>` : '', i.vagas ? `<li>${i.vagas} ${i.vagas > 1 ? 'vagas' : 'vaga'}</li>` : '', i.area ? `<li>${i.area} m²</li>` : ''].join('');
    const fav = A.ehFavorito(i.cod);
    return `<article class="card" data-cod="${i.cod}">
      <a class="card-link" href="imovel.html?c=${i.cod}" data-cod="${i.cod}">
        ${A.foto(i, 0, 'foto card-foto')}${i.situacao === 'reservado' ? '<span class="selo-reservado">Reservado</span>' : ''}
        <span class="card-tipo">${A.nomeTipo[i.tipo]} · ${A.esc(i.bairro)}</span>
        <span class="card-titulo">${A.esc(i.titulo)}</span>
      </a>
      <div class="card-valor">${valor}</div>
      <ul class="card-ficha">${ficha}</ul>
      ${motivos.length ? `<ul class="card-motivos" aria-label="Por que combina com você">${motivos.map((m) => `<li>${A.esc(m)}</li>`).join('')}</ul>` : ''}
      <button class="btn-fav" type="button" data-fav="${i.cod}" aria-pressed="${fav}" aria-label="${fav ? 'Tirar dos favoritos' : 'Guardar nos favoritos'}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>
      </button>
    </article>`;
  };

  // Clique no coração (em qualquer página).
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault();
    const ativo = A.alternarFavorito(b.dataset.fav);
    b.setAttribute('aria-pressed', ativo);
    if (b.hasAttribute('aria-label')) b.setAttribute('aria-label', ativo ? 'Tirar dos favoritos' : 'Guardar nos favoritos');
    A.avisar(ativo ? 'Guardado nos favoritos.' : 'Tirado dos favoritos.');
  });

  // ---------- transição: a foto do card vira a capa do imóvel ----------
  // Marca a foto clicada com o mesmo nome da capa da página do imóvel (View Transitions entre páginas).
  document.addEventListener('click', (e) => {
    const l = e.target.closest('a.card-link');
    if (!l) return;
    document.querySelectorAll('.card-foto').forEach((f) => (f.style.viewTransitionName = ''));
    const f = l.querySelector('.card-foto');
    if (f) f.style.viewTransitionName = 'capa-imovel';
    sessionStorage.setItem('vertice-ultimo', l.dataset.cod);
  });
  // Na volta para a lista, a capa encolhe para o mesmo card.
  window.addEventListener('pagereveal', () => {
    const c = sessionStorage.getItem('vertice-ultimo');
    if (!c) return;
    const f = document.querySelector(`.card[data-cod="${c}"] .card-foto`);
    if (f) { f.style.viewTransitionName = 'capa-imovel'; setTimeout(() => (f.style.viewTransitionName = ''), 800); }
  });

  // ---------- aviso curto (toast) ----------
  A.avisar = (txt) => {
    let t = document.getElementById('aviso-rapido');
    if (!t) { t = document.createElement('div'); t.id = 'aviso-rapido'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = txt; t.classList.add('ver');
    clearTimeout(A._t); A._t = setTimeout(() => t.classList.remove('ver'), 2400);
  };

  // ---------- "No modelo, este botão..." ----------
  // Botões que no site de verdade abririam o WhatsApp ou enviariam um formulário.
  A.explicar = (titulo, texto) => {
    const d = document.getElementById('dialogo-modelo');
    d.querySelector('h2').textContent = titulo;
    d.querySelector('.dialogo-texto').textContent = texto;
    d.showModal();
  };

  // ---------- aviso de cookies ----------
  const CHAVE_COOKIES = 'vertice-cookies';
  function iniciarCookies() {
    const barra = document.getElementById('cookies');
    if (!barra) return;
    const salvo = localStorage.getItem(CHAVE_COOKIES);
    if (!salvo) barra.hidden = false;
    const fechar = (escolha) => { localStorage.setItem(CHAVE_COOKIES, JSON.stringify(escolha)); barra.hidden = true; A.avisar('Sua escolha de cookies foi guardada.'); };
    barra.querySelector('[data-cookies="aceitar"]').addEventListener('click', () => fechar({ estatistica: true, marketing: true }));
    barra.querySelector('[data-cookies="recusar"]').addEventListener('click', () => fechar({ estatistica: false, marketing: false }));
    barra.querySelector('[data-cookies="escolher"]').addEventListener('click', () => { barra.classList.add('escolhendo'); barra.querySelector('.cookies-opcoes').hidden = false; });
    barra.querySelector('[data-cookies="salvar"]').addEventListener('click', () => fechar({
      estatistica: barra.querySelector('#ck-estatistica').checked,
      marketing: barra.querySelector('#ck-marketing').checked,
    }));
    document.querySelectorAll('[data-abrir-cookies]').forEach((l) => l.addEventListener('click', (e) => { e.preventDefault(); barra.hidden = false; barra.querySelector('[data-cookies="escolher"]').click(); }));
  }

  // ---------- menu do celular ----------
  function iniciarMenu() {
    const b = document.querySelector('.menu-botao');
    const nav = document.getElementById('menu-principal');
    if (!b || !nav) return;
    b.addEventListener('click', () => {
      const aberto = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !aberto);
      nav.classList.toggle('aberto', !aberto);
    });
  }

  // Marca o item do menu da página atual.
  function marcarMenu() {
    const pagina = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('#menu-principal a').forEach((a) => {
      if (a.getAttribute('href') === pagina) a.setAttribute('aria-current', 'page');
    });
  }

  // Formulários do modelo: no site de verdade enviariam os dados; aqui só explicam o que aconteceria.
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-modelo]');
    if (!f) return;
    e.preventDefault();
    A.explicar(f.dataset.modelo, f.dataset.modeloTexto);
    f.reset();
  });

  // Botões que no site de verdade abririam o WhatsApp: aqui explicam o que aconteceria.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-explicar]');
    if (b) A.explicar(b.dataset.explicar, b.dataset.explicarTexto);
  });

  iniciarCookies();
  iniciarMenu();
  marcarMenu();
  A.atualizarContadorFav();
})();
