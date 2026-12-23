// Início: contagem por porta, recém-chegados e a entrada em vídeo (fachada → porta → recepção).
// As portas abrem o setor direto, sem animação (pedido do Guto em 23/12/2026).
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
    const tempo = pulou === true ? 450 : 1200;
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
    timers.push(setTimeout(terminar, 14000));           // trava de segurança (vídeo de 9,5 s)
  }
  // Só começa a sumir no fim, com a porta de vidro já aberta (ela abre devagar nos últimos 4 s).
  vEntrada.addEventListener('timeupdate', () => {
    if (!entrada.hidden && vEntrada.duration && vEntrada.duration - vEntrada.currentTime < 0.5) terminar();
  });
  vEntrada.addEventListener('ended', terminar);
  entrada.querySelector('.entrada-pular').addEventListener('click', () => terminar(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !entrada.hidden) terminar(true); });
  document.getElementById('rever-entrada').addEventListener('click', () => { window.scrollTo(0, 0); tocar(); });

  // Só na primeira visita, nunca para quem pediu menos movimento.
  if (!localStorage.getItem(CHAVE) && !semMovimento) tocar();

})();
