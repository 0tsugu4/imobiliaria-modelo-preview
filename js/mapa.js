// "Perto de onde?" (Alugar e Comprar): mapa com raio. A pessoa marca um ponto (setor da lista,
// a localização dela ou um toque no mapa) e escolhe a distância; os imóveis dentro do raio ficam
// destacados e cada marcador abre um cartão com link para o imóvel.
// O ponto e o raio moram em campos do formulário (perto, onde, raio): o caminho.js filtra a lista
// com eles e guarda tudo no endereço da página, como as outras respostas.
// Mapa: Leaflet 1.9.4 (js/vendor/leaflet) com o fundo do OpenStreetMap.
window.MapaBusca = function (form, base) {
  const A = window.ALP, L = window.L;
  const caixa = document.getElementById('mapa-busca');
  if (!caixa || !L) return null;
  const $ = (id) => document.getElementById(id);
  const campo = form.elements;
  const sel = $('perto-setor'), btnLocal = $('perto-local'), btnTirar = $('perto-limpar'), resumo = $('mapa-resumo');
  const venda = base.some((i) => i.finalidade === 'venda');
  // "do Setor Bueno", "da Aldeia do Vale", "de Campinas", "de você", "do ponto marcado".
  const de = (onde) => !onde || onde === 'o ponto marcado' ? 'do ponto marcado' : onde === 'você' ? 'de você'
    : /^(Setor|Jardim|Parque|Residencial|Alphaville)\b/.test(onde) ? 'do ' + onde
      : /^(Aldeia|Cidade|Região)\b/.test(onde) ? 'da ' + onde : 'de ' + onde;

  // Lista de setores (o fictício fica de fora da escolha).
  sel.innerHTML = '<option value="">Escolha um setor</option>' + Object.keys(window.SETORES)
    .filter((n) => !/fictício/.test(n)).sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map((n) => `<option>${A.esc(n)}</option>`).join('');

  function marcar(lat, lng, onde) {
    campo.perto.value = lat == null ? '' : `${lat.toFixed(4)},${lng.toFixed(4)}`;
    campo.onde.value = onde || '';
    form.dispatchEvent(new Event('change', { bubbles: true }));
  }
  sel.addEventListener('change', () => {
    const p = window.SETORES[sel.value];
    if (p) marcar(p[0], p[1], sel.value); else marcar(null);
  });
  btnTirar.addEventListener('click', () => { sel.value = ''; marcar(null); });
  btnLocal.addEventListener('click', () => {
    if (!navigator.geolocation) { resumo.textContent = 'Este navegador não informa a localização. Escolha um setor ou toque no mapa.'; return; }
    btnLocal.disabled = true; btnLocal.textContent = 'Procurando você…';
    navigator.geolocation.getCurrentPosition((pos) => {
      btnLocal.disabled = false; btnLocal.textContent = 'Usar minha localização';
      sel.value = ''; marcar(pos.coords.latitude, pos.coords.longitude, 'você');
    }, () => {
      btnLocal.disabled = false; btnLocal.textContent = 'Usar minha localização';
      resumo.textContent = 'Não deu para pegar a sua localização. Escolha um setor ou toque no mapa.';
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });

  // ---------- o mapa (só nasce quando aparece na tela) ----------
  let mapa = null, circulo = null, centro = null, ultimo = null, ultimoPonto = '';
  const pinos = new Map();
  const curto = (v) => v >= 1e6 ? `R$ ${(v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mi`
    : v >= 1e4 ? `R$ ${Math.round(v / 1e3)} mil` : `R$ ${(v / 1e3).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil`;
  const valor = (i) => i.finalidade === 'aluguel' ? A.custoMes(i) : i.preco;

  function cartao(i, km) {
    const preco = i.finalidade === 'aluguel' ? `${A.reais(A.custoMes(i))}<small>/mês com tudo</small>` : A.reais(i.preco);
    return `<a class="pino-card" href="imovel.html?c=${encodeURIComponent(i.cod)}">
      <span class="pino-card-foto">${A.imagem(i.fotos[0], i.tom, '240px')}</span>
      <span class="pino-card-tipo">${A.esc(A.nomeTipo[i.tipo])} · ${A.esc(i.bairro)}</span>
      <strong class="pino-card-titulo">${A.esc(i.titulo)}</strong>
      <span class="pino-card-preco">${preco}</span>
      ${km != null ? `<span class="pino-card-dist">a ${km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km do ponto</span>` : ''}
      <span class="pino-card-ver">Ver o imóvel</span></a>`;
  }

  function criar() {
    mapa = L.map(caixa, {
      center: [-16.70, -49.265], zoom: 12, scrollWheelZoom: false,
      dragging: !L.Browser.mobile, // no celular, um dedo rola a página; dois dedos dão zoom
    });
    // Fundo do OpenStreetMap (gratuito, com o crédito no canto). O tom claro e acinzentado vem do CSS (.mapa-busca .leaflet-tile-pane).
    // No site de verdade, com muito acesso, trocar por um serviço de mapas com conta (a CARTO passou a pedir chave).
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">colaboradores do OpenStreetMap</a>',
    }).addTo(mapa);
    mapa.on('click', (ev) => { sel.value = ''; marcar(ev.latlng.lat, ev.latlng.lng, 'o ponto marcado'); });
    base.filter((i) => i.lat != null).forEach((i) => {
      const m = L.marker([i.lat, i.lng], {
        icon: L.divIcon({ className: 'pino', html: `<span>${curto(valor(i))}</span>`, iconSize: null }),
        title: `${i.titulo} · ${A.reais(valor(i))}`, alt: i.titulo, riseOnHover: true,
      }).addTo(mapa);
      m.bindPopup('', { maxWidth: 260, minWidth: 220, autoPanPadding: [16, 16] });
      m.on('popupopen', () => m.setPopupContent(cartao(i, distancia(i))));
      pinos.set(i.cod, m);
    });
    if (ultimo) desenhar(ultimo.e, ultimo.ok, true);
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((ent) => { if (ent.some((x) => x.isIntersecting)) { io.disconnect(); criar(); } }, { rootMargin: '200px' });
    io.observe(caixa);
  } else criar();

  let pontoAtual = null;
  function distancia(i) {
    if (!pontoAtual || i.lat == null) return null;
    return L.latLng(i.lat, i.lng).distanceTo(pontoAtual) / 1000;
  }

  function desenhar(e, ok, primeira) {
    pinos.forEach((m, cod) => {
      const dentro = ok.has(cod);
      m.getElement()?.classList.toggle('fora', !dentro);
      m.setZIndexOffset(dentro ? 1000 : 0);
    });
    if (circulo) { circulo.remove(); circulo = null; }
    if (centro) { centro.remove(); centro = null; }
    if (pontoAtual) {
      circulo = L.circle(pontoAtual, { radius: e.raio * 1000, color: '#0E5A63', weight: 2, fillColor: '#0E5A63', fillOpacity: 0.07, interactive: false }).addTo(mapa);
      centro = L.circleMarker(pontoAtual, { radius: 6, color: '#FFFFFF', weight: 2, fillColor: '#1B2226', fillOpacity: 1, interactive: false }).addTo(mapa);
    }
    // Só reenquadra quando o ponto ou o raio mudam (não a cada resposta das outras perguntas).
    const chave = e.perto + '|' + e.raio;
    if (primeira || chave !== ultimoPonto) {
      ultimoPonto = chave;
      if (circulo) mapa.fitBounds(circulo.getBounds(), { padding: [12, 12] });
      else if (pinos.size) mapa.fitBounds(L.latLngBounds([...pinos.values()].map((m) => m.getLatLng())), { padding: [28, 28], maxZoom: 13 });
    }
  }

  // Chamado pelo caminho.js a cada resposta, com o estado e os imóveis que passaram em tudo.
  function atualizar(e, res) {
    const [la, lo] = (e.perto || '').split(',').map(Number);
    pontoAtual = e.perto && isFinite(la) && isFinite(lo) ? L.latLng(la, lo) : null;
    if (pontoAtual && window.SETORES[e.onde]) sel.value = e.onde;
    $('saida-raio').textContent = `até ${e.raio} km`;
    btnTirar.hidden = !pontoAtual;
    const n = res.length;
    if (pontoAtual) {
      resumo.textContent = n
        ? `${n} ${n === 1 ? (venda ? 'imóvel à venda' : 'imóvel para alugar') : (venda ? 'imóveis à venda' : 'imóveis para alugar')} a até ${e.raio} km ${de(e.onde)}. Toque num preço para ver o imóvel.`
        : `Nada a até ${e.raio} km ${de(e.onde)} com as suas respostas. Aumente a distância ou mude o ponto.`;
    } else {
      resumo.textContent = 'Sem ponto marcado: o mapa mostra todos os imóveis. Toque num preço para ver o imóvel.';
    }
    ultimo = { e, ok: new Set(res.map((i) => i.cod)) };
    if (mapa) desenhar(e, ultimo.ok, false);
  }

  return { atualizar, de, distancia: (i, e) => {
    const [la, lo] = (e.perto || '').split(',').map(Number);
    if (i.lat == null || !isFinite(la)) return Infinity;
    return L.latLng(i.lat, i.lng).distanceTo(L.latLng(la, lo)) / 1000;
  } };
};
