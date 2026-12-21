// Favoritos: lista, comparação lado a lado (até 3) e texto pronto para mandar pelo WhatsApp.
(function () {
  const A = window.ALP;
  function montar() {
    const favs = A.favoritos().map(A.porCod).filter(Boolean);
    document.getElementById('fav-lista').innerHTML = favs.map((i) => A.card(i)).join('')
      || '<p class="reservado" style="aspect-ratio:auto;padding:2.5rem">Você ainda não guardou nenhum imóvel. <a href="alugar.html">Ver imóveis para alugar</a> ou <a href="comprar.html">para comprar</a>.</p>';
    const comp = favs.slice(0, 3);
    const caixa = document.getElementById('fav-comparar');
    caixa.hidden = comp.length < 2;
    if (comp.length < 2) return;
    const linha = (rotulo, f) => `<tr><th scope="row">${rotulo}</th>${comp.map((i) => `<td>${f(i) ?? '—'}</td>`).join('')}</tr>`;
    document.getElementById('fav-tabela').innerHTML = `
      <thead><tr><th scope="col"><span class="sr">Item</span></th>${comp.map((i) => `<th scope="col">${A.esc(i.titulo)}</th>`).join('')}</tr></thead>
      <tbody>
        ${linha('Bairro', (i) => A.esc(i.bairro))}
        ${linha('Valor', (i) => i.finalidade === 'aluguel' ? `${A.reais(A.custoMes(i))}/mês com tudo` : A.reais(i.preco))}
        ${linha('Área', (i) => i.area ? `${i.area} m²` : null)}
        ${linha('Quartos', (i) => i.quartos || null)}
        ${linha('Vagas', (i) => i.vagas || null)}
        ${linha('Destaques', (i) => i.carac.map((c) => A.nomeCarac[c]).join(', ') || null)}
      </tbody>`;
    if (favs.length > 3) document.getElementById('fav-intro').textContent = 'Na comparação aparecem os 3 primeiros que você guardou.';
  }
  montar();
  document.addEventListener('click', (e) => { if (e.target.closest('[data-fav]')) setTimeout(montar); });
  document.getElementById('fav-enviar').addEventListener('click', async () => {
    const favs = A.favoritos().map(A.porCod).filter(Boolean).slice(0, 3);
    const texto = 'Olha esses imóveis que eu separei:\n' + favs.map((i) => `• ${i.titulo} (${i.bairro}): imovel.html?c=${i.cod}`).join('\n');
    try {
      if (navigator.share) await navigator.share({ title: 'Imóveis que eu separei', text: texto });
      else A.explicar('Mandar para quem vai morar comigo', 'No celular, abre o WhatsApp com esta mensagem:\n\n' + texto);
    } catch { /* cancelado */ }
  });
})();
