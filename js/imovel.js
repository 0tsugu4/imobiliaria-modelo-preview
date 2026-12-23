// Página do imóvel (imovel.html?c=AL-101). Monta tudo antes da primeira pintura,
// para a foto do card "virar" a capa na transição entre páginas.
(function () {
  const A = window.ALP, R = window.REGIOES;
  const cod = new URLSearchParams(location.search).get('c');
  const i = A.porCod(cod);
  const alvo = document.getElementById('imovel-conteudo');

  // "Voltar" leva à mesma busca, com as mesmas respostas.
  const busca = JSON.parse(sessionStorage.getItem('vertice-busca') || 'null');
  const voltar = document.getElementById('voltar');
  const paginaDo = (x) => x.finalidade === 'aluguel' ? 'alugar.html' : A.ehLote(x) ? 'lotes.html' : 'comprar.html';
  if (i) voltar.href = busca && busca.url.startsWith(paginaDo(i)) ? busca.url : paginaDo(i);

  if (!i) {
    alvo.innerHTML = `<h1>Não encontramos esse imóvel</h1><p>Ele pode ter sido alugado ou vendido. <a href="index.html">Ver os imóveis disponíveis</a>.</p>`;
    return;
  }
  document.title = `${i.titulo} · ${i.bairro} · Vértice Imóveis (modelo)`;
  const lote = A.ehLote(i);
  const aluguel = i.finalidade === 'aluguel';

  // Galeria: capa grande + até 4 fotos.
  const galeria = i.fotos.slice(0, 5).map((f, n) =>
    `<button type="button" class="${n === 0 ? 'capa' : ''}" data-foto="${n}" aria-label="Ver foto ${n + 1} de ${i.fotos.length} em tela cheia">${A.foto(i, n, 'foto', n === 0 ? '(min-width: 861px) 60vw, 100vw' : '(min-width: 861px) 25vw, 50vw')}</button>`).join('');

  // Ficha: só o que existe (nada de "0 m²").
  const ficha = [
    ['Tipo', A.nomeTipo[i.tipo]],
    [lote ? 'Área do lote' : 'Área', i.area ? `${i.area.toLocaleString('pt-BR')} m²` : null],
    ['Terreno', i.terreno ? `${i.terreno} m²` : null],
    ['Quartos', i.quartos || null], ['Suítes', i.suites || null], ['Vagas', i.vagas || null],
    ['Aceita pet', aluguel ? (i.pet ? 'Sim' : 'Não') : null],
    ['Disponível', aluguel ? (i.disponivel === 'agora' ? 'Agora' : 'Em até 30 dias') : null],
  ].filter(([, v]) => v !== null && v !== undefined).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  const chips = i.carac.length ? `<ul class="chips">${i.carac.map((c) => `<li>${A.nomeCarac[c]}</li>`).join('')}</ul>` : '';

  // Valor: aluguel mostra o custo real do mês; venda mostra uma estimativa de parcela; lote, o preço por m².
  const iMes = Math.pow(1.11, 1 / 12) - 1, fator = (1 - Math.pow(1 + iMes, -360)) / iMes;
  let valor;
  if (aluguel) {
    valor = `<p class="olho">Custo real do mês</p>
      <table><tbody>
        <tr><td>Aluguel</td><td>${A.reais(i.preco)}</td></tr>
        ${i.cond ? `<tr><td>Condomínio</td><td>${A.reais(i.cond)}</td></tr>` : ''}
        ${i.iptu ? `<tr><td>IPTU (por mês)</td><td>${A.reais(i.iptu)}</td></tr>` : ''}
        <tr class="total"><td>Total</td><td>${A.reais(A.custoMes(i))}</td></tr>
      </tbody></table>
      <p style="font-size:.88rem"><a href="o-que-preciso-para-alugar.html">O que preciso para alugar?</a></p>`;
  } else {
    valor = `<p class="olho">${lote ? 'Valor do lote' : 'Valor de venda'}</p>
      <p class="preco-grande">${A.reais(i.preco)}</p>
      ${lote ? `<p>${A.reais(i.preco / i.area)} por m²</p>` : `<div class="simulacao">Com 20% de entrada (${A.reais(i.preco * .2)}), a parcela fica perto de <strong>${A.reais((i.preco * .8) / fator)}/mês</strong>.<br><small>Estimativa: 30 anos, 11% ao ano. O banco confirma.</small></div>`}
      ${i.cond ? `<p style="font-size:.9rem">Condomínio: ${A.reais(i.cond)}/mês</p>` : ''}`;
  }

  const r = R[i.regiao];
  const mini = Array.from({ length: 12 }, (_, k) => {
    const col = (k % 4) + 1, lin = Math.floor(k / 4) + 1;
    return `<span class="${col === r.col && lin === r.lin ? 'aqui' : ''}"></span>`;
  }).join('');

  const fav = A.ehFavorito(i.cod);
  const mensagem = `Oi! Vi no site o imóvel ${i.cod} (${i.titulo}, ${i.bairro}) e quero marcar uma visita.`;

  const parecidos = window.IMOVEIS.filter((x) => x.cod !== i.cod && paginaDo(x) === paginaDo(i))
    .sort((a, b) => ((a.tipo !== i.tipo) - (b.tipo !== i.tipo)) || Math.abs(a.preco - i.preco) - Math.abs(b.preco - i.preco)).slice(0, 3);

  alvo.innerHTML = `
    <div class="galeria${i.fotos.length === 1 ? ' uma' : ''}">${galeria}</div>
    <div class="imovel">
      <div>
        <p class="olho">${A.nomeTipo[i.tipo]} · ${A.esc(i.bairro)}</p>
        <h1>${A.esc(i.titulo)}</h1>
        <p class="imovel-cod">Código ${i.cod} · ${aluguel ? 'para alugar' : 'à venda'}</p>
        <dl class="ficha">${ficha}</dl>
        ${chips}
        <h2>Sobre o imóvel</h2>
        <p>${A.esc(i.descricao)}</p>
        <h2>Onde fica</h2>
        <p>${A.esc(i.bairro)}, ${r.nome}. Localização aproximada: o endereço exato é passado na visita.</p>
        <div class="regiao-mini" aria-hidden="true">${mini}</div>
      </div>
      <aside class="caixa-valor" aria-label="Valor e contato">
        ${valor}
        <div class="acoes">
          <button class="btn btn-destaque" type="button" id="quero-visitar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.2-.8-2.7-1.1-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z"/></svg>
            Quero visitar
          </button>
          <div class="acoes-linha">
            <button class="btn btn-contorno" type="button" data-fav="${i.cod}" aria-pressed="${fav}">${fav ? 'Nos favoritos' : 'Favoritar'}</button>
            <button class="btn btn-contorno" type="button" id="compartilhar">Compartilhar</button>
          </div>
          ${aluguel ? '' : '<button class="btn btn-escuro" type="button" id="proposta">Fazer uma proposta</button>'}
        </div>
      </aside>
    </div>
    ${parecidos.length ? `<section class="secao" aria-labelledby="titulo-parecidos" style="padding-top:2rem"><h2 id="titulo-parecidos">Parecidos com este</h2><div class="lista-cards">${parecidos.map((x) => A.card(x)).join('')}</div></section>` : ''}`;

  // O botão de favoritar desta página também troca o texto.
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.acoes [data-fav]');
    if (b) setTimeout(() => (b.textContent = b.getAttribute('aria-pressed') === 'true' ? 'Nos favoritos' : 'Favoritar'));
  });

  document.getElementById('quero-visitar').addEventListener('click', () =>
    A.explicar('Quero visitar', `No site de verdade, este botão abre o WhatsApp da imobiliária já com esta mensagem:\n\n"${mensagem}"\n\nO contato também entra no painel, na lista de contatos do setor de ${aluguel ? 'Aluguel' : 'Vendas'}.`));
  const prop = document.getElementById('proposta');
  if (prop) prop.addEventListener('click', () => A.explicar('Fazer uma proposta', 'No site de verdade, abre um formulário curto (valor oferecido, forma de pagamento e contato). A proposta chega ao corretor do setor de Vendas no painel.'));
  document.getElementById('compartilhar').addEventListener('click', async () => {
    const dados = { title: i.titulo, text: `${i.titulo}, ${i.bairro}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(dados);
      else { await navigator.clipboard.writeText(location.href); A.avisar('Link copiado. É só colar no WhatsApp.'); }
    } catch { /* a pessoa cancelou */ }
  });

  // ---------- visor de fotos em tela cheia ----------
  const visor = document.getElementById('visor');
  let atual = 0;
  const mostrar = (n) => {
    atual = (n + i.fotos.length) % i.fotos.length;
    document.getElementById('visor-foto').innerHTML = A.foto(i, atual, 'foto', '100vw');
    document.getElementById('visor-pos').textContent = `${atual + 1} de ${i.fotos.length}`;
  };
  alvo.querySelectorAll('[data-foto]').forEach((b) => b.addEventListener('click', () => { mostrar(+b.dataset.foto); visor.showModal(); }));
  document.getElementById('visor-ant').addEventListener('click', () => mostrar(atual - 1));
  document.getElementById('visor-prox').addEventListener('click', () => mostrar(atual + 1));
  visor.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') mostrar(atual - 1); if (e.key === 'ArrowRight') mostrar(atual + 1); });
  // Arrastar para o lado no celular.
  let x0 = null;
  visor.addEventListener('pointerdown', (e) => (x0 = e.clientX));
  visor.addEventListener('pointerup', (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) mostrar(atual + (e.clientX < x0 ? 1 : -1)); x0 = null; });
})();
