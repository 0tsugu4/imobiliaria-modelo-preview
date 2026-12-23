// Início: contagem por porta, recém-chegados, a entrada em vídeo (fachada → porta → recepção)
// e a caminhada da recepção até o setor quando uma porta é escolhida.
(function () {
  const A = window.ALP, I = window.IMOVEIS;
  const celular = matchMedia('(max-width: 760px)').matches;
  const video = (nome) => `videos/site/${nome}${celular ? '-p' : ''}.mp4`;

  // Quantos imóveis há atrás de cada porta.
  const n = {
    aluguel: I.filter((i) => i.finalidade === 'aluguel').length,
    compra: I.filter((i) => i.finalidade === 'venda' && !A.ehLote(i)).length,
    lotes: I.filter((i) => i.finalidade === 'venda' && A.ehLote(i)).length,
  };
  const rotulo = { aluguel: 'para alugar agora', compra: 'casas e apês à venda', lotes: 'lotes e chácaras' };
  document.querySelectorAll('[data-contar]').forEach((el) => { el.textContent = `${n[el.dataset.contar]} ${rotulo[el.dataset.contar]}`; });

  // Recém-chegados.
  document.getElementById('novos').innerHTML = I.filter((i) => i.novo).slice(0, 6).map((i) => A.card(i)).join('');

  // ---------- entrada: fachada → porta → recepção (vídeo) ----------
  const entrada = document.getElementById('entrada');
  const vEntrada = entrada.querySelector('.entrada-video');
  const CHAVE = 'vertice-visitou';
  const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timers = [];

  function terminar(pulou) {
    if (entrada.classList.contains('saindo')) return;
    timers.forEach(clearTimeout); timers = [];
    entrada.classList.toggle('pulou', pulou === true);
    entrada.classList.add('saindo');
    const tempo = pulou === true ? 450 : 1100;
    if (pulou === true) vEntrada.pause();
    timers.push(setTimeout(() => {
      vEntrada.pause();
      entrada.hidden = true;
      entrada.classList.remove('entrando', 'saindo', 'pulou');
      document.documentElement.style.overflow = '';
    }, tempo));
    localStorage.setItem(CHAVE, '1');
  }
  function tocar() {
    timers.forEach(clearTimeout); timers = [];
    entrada.classList.remove('entrando', 'saindo', 'pulou');
    entrada.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    entrada.querySelector('.entrada-pular').focus({ preventScroll: true });
    if (!vEntrada.getAttribute('src')) vEntrada.src = video('entrada');
    vEntrada.preload = 'auto';                         // baixa enquanto a fachada está parada
    vEntrada.currentTime = 0;
    vEntrada.playbackRate = 1;                         // velocidade normal: a câmera anda devagar
    // 1º a fachada parada, com o nome na faixa de metal; depois o nome apaga e a câmera entra.
    timers.push(setTimeout(() => {
      entrada.classList.add('entrando');
      vEntrada.play().catch(() => timers.push(setTimeout(terminar, 600))); // sem vídeo: segue para a recepção
    }, 1800));
    timers.push(setTimeout(terminar, 14000));           // trava de segurança
  }
  // Começa a sumir pouco antes do fim, com a câmera ainda andando: a chegada fica suave.
  vEntrada.addEventListener('timeupdate', () => {
    if (!entrada.hidden && vEntrada.duration && vEntrada.duration - vEntrada.currentTime < 1.1) terminar();
  });
  vEntrada.addEventListener('ended', terminar);
  entrada.querySelector('.entrada-pular').addEventListener('click', () => terminar(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !entrada.hidden) terminar(true); });
  document.getElementById('rever-entrada').addEventListener('click', () => { window.scrollTo(0, 0); tocar(); });

  // Só na primeira visita, nunca para quem pediu menos movimento.
  if (!localStorage.getItem(CHAVE) && !semMovimento) tocar();

  // ---------- da recepção até o setor ----------
  // Ao tocar numa porta, a câmera atravessa o portal (vídeo curto) e a página do setor abre
  // com a mesma sala no topo. Clique de novo ou Esc pula. Sem vídeo, abre direto.
  const setores = { 'porta-alugar': 'setor-aluguel', 'porta-comprar': 'setor-venda', 'porta-lotes': 'setor-lotes' };
  let indo = false;
  document.querySelectorAll('.portas .porta').forEach((porta) => {
    const nome = Object.keys(setores).find((c) => porta.classList.contains(c));
    if (!nome || semMovimento) return;
    // Começa a baixar o vídeo quando a pessoa mostra intenção (mouse em cima ou dedo na tela).
    const preparar = () => { if (!porta._video) { porta._video = document.createElement('link'); porta._video.rel = 'preload'; porta._video.as = 'video'; porta._video.href = video(setores[nome]); document.head.appendChild(porta._video); } };
    porta.addEventListener('pointerenter', preparar);
    porta.addEventListener('touchstart', preparar, { passive: true });
    porta.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0 || indo) return;
      e.preventDefault(); indo = true;
      const destino = porta.href;
      const camada = document.createElement('div');
      camada.className = 'caminhada';
      camada.setAttribute('aria-hidden', 'true');
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto';
      v.poster = 'imagens/cenas/k3-recepcao' + (celular ? '-p' : '') + '.webp';
      v.src = video(setores[nome]);
      camada.appendChild(v);
      document.body.appendChild(camada);
      // A porta não "voa" por cima do vídeo: a transição fica só entre o vídeo e a página nova.
      porta.style.viewTransitionName = 'none';
      let foi = false;
      const ir = () => { if (foi) return; foi = true; location.href = destino; };
      v.playbackRate = 1.6;
      v.addEventListener('ended', ir);
      camada.addEventListener('click', ir);
      document.addEventListener('keydown', (k) => { if (k.key === 'Escape') ir(); });
      requestAnimationFrame(() => camada.classList.add('visivel'));
      v.play().catch(ir);
      setTimeout(() => { if (v.currentTime < .2) ir(); }, 1500); // vídeo não começou: abre direto
      setTimeout(ir, 5000);
    });
  });
  // Voltando pelo botão do navegador, a página sai do cache já com a camada: limpa.
  addEventListener('pageshow', () => { indo = false; document.querySelectorAll('.caminhada').forEach((c) => c.remove()); document.querySelectorAll('.portas .porta').forEach((p) => (p.style.viewTransitionName = '')); });
})();
