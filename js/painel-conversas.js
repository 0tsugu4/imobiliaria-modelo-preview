/* Painel · Conversas do WhatsApp (parte do módulo opcional do agente)
   As conversas do número da imobiliária aparecem aqui, separadas por setor e por corretor.
   O agente faz a triagem; a equipe assume, responde pelo painel e devolve ao agente.
   Demonstração: clientes e mensagens fictícios, guardados só neste navegador.
   No sistema de verdade: o webhook do WhatsApp grava cada mensagem no banco e o painel recebe ao vivo. */
(() => {
  const A = window.ALP;
  const P = window.PAINEL;
  const $ = (s, el = document) => el.querySelector(s);
  const CHAVE = 'vertice-painel-conversas';
  const m = (de, txt, min, quem) => ({ de, txt, min, ...(quem ? { quem } : {}) });
  const BASE = [
    { id: 'c1', nome: 'Juliana (exemplo)', tel: '(62) 9 0000-0101', setor: 'aluguel', estado: 'agente', resp: '', cod: 'AL-101', resumo: 'Quer alugar 2 quartos no Setor Bueno até R$ 2.500. Muda em fevereiro.',
      msgs: [m('cliente', 'Oi, o apartamento AL-101 ainda está disponível?', 14), m('agente', 'Oi! Sou o assistente virtual da Vértice Imóveis. Sim, o AL-101 está disponível. Posso te fazer duas perguntas rápidas para o corretor já te atender certinho?', 14), m('cliente', 'Pode sim', 12), m('agente', 'Qual o seu nome e para quando você precisa do imóvel?', 12), m('cliente', 'Juliana. Preciso para fevereiro', 9), m('agente', 'Obrigado, Juliana! O aluguel do AL-101 é R$ 2.300 por mês mais condomínio. Quer que eu veja horários de visita com a equipe?', 9)] },
    { id: 'c2', nome: 'Carlos (exemplo)', tel: '(62) 9 0000-0202', setor: 'vendas', estado: 'esperando', resp: '', cod: 'VD-204', resumo: 'Interesse na casa VD-204. Perguntou sobre financiamento com FGTS: fora do que o agente responde.',
      msgs: [m('cliente', 'Boa tarde. Vi a casa em condomínio VD-204 no site', 41), m('agente', 'Boa tarde! Sou o assistente virtual da Vértice Imóveis. A VD-204 tem 3 suítes, piscina e jardim. O que você quer saber?', 41), m('cliente', 'Dá pra usar FGTS e financiar o resto? Qual banco vocês indicam?', 38), m('agente', 'Essa é uma pergunta para o nosso corretor, que acompanha o financiamento com você. Já chamei a equipe de vendas e alguém te responde por aqui.', 38), m('sistema', 'O agente passou a conversa para a equipe: assunto fora do que ele responde.', 38)] },
    { id: 'c3', nome: 'Patrícia (exemplo)', tel: '(62) 9 0000-0303', setor: 'aluguel', estado: 'esperando', resp: '', cod: '', resumo: 'Pediu para falar com uma pessoa sobre a renovação do contrato dela.',
      msgs: [m('cliente', 'Quero falar com uma pessoa sobre a renovação do meu contrato', 22), m('agente', 'Claro! Vou chamar alguém da equipe de aluguel. Fica tranquila que a conversa continua por aqui mesmo.', 22), m('sistema', 'O agente passou a conversa para a equipe: a cliente pediu uma pessoa.', 22)] },
    { id: 'c4', nome: 'Roberto (exemplo)', tel: '(62) 9 0000-0404', setor: 'vendas', estado: 'equipe', resp: 'vendas@vertice.exemplo', cod: 'LT-302', resumo: 'Lote LT-302 em condomínio. Quer visitar no sábado.',
      msgs: [m('cliente', 'Tenho interesse no lote LT-302', 180), m('agente', 'Oi! Sou o assistente virtual da Vértice Imóveis. O LT-302 tem 450 m² em condomínio fechado. Você quer visitar?', 180), m('cliente', 'Quero, sábado de manhã', 175), m('sistema', 'Corretor de vendas (exemplo) assumiu a conversa. O agente parou de responder.', 170), m('equipe', 'Oi, Roberto! Aqui é da Vértice. Sábado às 9h fica bom para você?', 168, 'Corretor de vendas (exemplo)')] },
    { id: 'c5', nome: 'Ana e Pedro (exemplo)', tel: '(62) 9 0000-0505', setor: 'aluguel', estado: 'encerrada', resp: 'aluguel@vertice.exemplo', cod: 'AL-108', resumo: 'Casa AL-108 para quem tem pet. Visita feita, ficaram de mandar os documentos.',
      msgs: [m('cliente', 'A casa aceita cachorro grande?', 2900), m('agente', 'Oi! Sou o assistente virtual da Vértice Imóveis. A AL-108 tem quintal e o proprietário aceita pet. Quer marcar uma visita?', 2900), m('sistema', 'Corretora de aluguel (exemplo) assumiu a conversa.', 2880), m('equipe', 'Visita confirmada para amanhã às 15h!', 2875, 'Corretora de aluguel (exemplo)'), m('sistema', 'Conversa encerrada.', 1500)] },
  ];
  const copia = (o) => JSON.parse(JSON.stringify(o));
  let conversas = P.ler(CHAVE, null) || copia(BASE);
  const salvar = () => P.guardar(CHAVE, conversas);
  (P.restauradores = P.restauradores || []).push(() => { conversas = copia(BASE); salvar(); });
  (P.aoRemover = P.aoRemover || []).push((email) => {
    conversas.forEach((c) => { if (c.resp === email && c.estado === 'equipe') { c.estado = 'esperando'; c.resp = ''; c.msgs.push(m('sistema', 'A pessoa que atendia saiu da equipe. A conversa voltou para o setor.', 0)); } });
    salvar();
  });

  const ESTADOS = { agente: 'Com o agente', esperando: 'Esperando alguém', equipe: 'Com a equipe', encerrada: 'Encerrada' };
  const ABAS = { minhas: 'Minhas', esperando: 'Esperando alguém', agente: 'Com o agente', todas: 'Todas' };
  let aba = '';
  const visiveis = () => conversas.filter((c) => P.temSetor(c.setor));
  const minha = (c) => c.estado === 'equipe' && c.resp === P.eu().email;
  const naAba = (c, a) => (a === 'minhas' ? minha(c) : a === 'todas' ? true : c.estado === a);
  const ultima = (c) => c.msgs[c.msgs.length - 1];
  const nomeDe = (email) => (P.equipe.find((u) => u.email === email) || { nome: 'alguém que saiu da equipe' }).nome;
  const colegas = (c) => P.equipe.filter((u) => u.status === 'ativo' && u.perm.conversas && u.email !== P.eu().email && u.perm[c.setor === 'vendas' ? 'venda' : 'aluguel']);

  function item(c, atual) {
    const u = ultima(c);
    return `<li><a class="conversa-item${c.id === atual ? ' atual' : ''}" href="#conversas/${c.id}"${c.id === atual ? ' aria-current="true"' : ''}>
      <span class="conversa-linha"><strong>${A.esc(c.nome)}</strong><span class="tempo">${P.tempo(u.min || 1)}</span></span>
      <span class="conversa-ultima">${u.de === 'agente' ? 'Agente: ' : u.de === 'equipe' ? 'Você ou a equipe: ' : ''}${A.esc(u.txt)}</span>
      <span class="conversa-selos"><span class="estado estado-${c.estado}">${ESTADOS[c.estado]}</span><span class="linha-meta">${c.setor === 'vendas' ? 'Venda' : 'Aluguel'}${c.resp && c.estado === 'equipe' ? ' · ' + A.esc(nomeDe(c.resp)) : ''}</span></span></a></li>`;
  }

  function balao(x) {
    if (x.de === 'sistema') return `<li class="msg msg-sistema">${A.esc(x.txt)}</li>`;
    const quem = x.de === 'cliente' ? '' : x.de === 'agente' ? 'Agente virtual' : A.esc(x.quem || 'Equipe');
    return `<li class="msg msg-${x.de}">${quem ? `<span class="msg-quem">${quem}</span>` : ''}${A.esc(x.txt)}<span class="msg-hora">${P.tempo(x.min || 1)}</span></li>`;
  }

  function conversa(c) {
    if (!c) return '<div class="conversa-vazia"><p>Escolha uma conversa à esquerda.</p></div>';
    const eMinha = minha(c);
    const pc = colegas(c);
    const im = c.cod && (window.TODOS_IMOVEIS || []).find((i) => i.cod === c.cod);
    const acoes = c.estado === 'encerrada' ? `<button type="button" class="btn btn-contorno btn-p" data-acao="reabrir">Reabrir</button>`
      : `${eMinha ? '' : `<button type="button" class="btn btn-destaque btn-p" data-acao="assumir">${c.estado === 'equipe' ? 'Assumir no lugar de ' + A.esc(nomeDe(c.resp).split(' (')[0]) : 'Assumir conversa'}</button>`}
        ${c.estado !== 'agente' && (P.agente && P.agente().ligado) ? '<button type="button" class="btn btn-contorno btn-p" data-acao="devolver">Devolver ao agente</button>' : ''}
        ${pc.length ? `<label class="visualmente-oculto" for="passar">Passar para</label><select id="passar" class="passar"><option value="">Passar para…</option>${pc.map((u) => `<option value="${A.esc(u.email)}">${A.esc(u.nome)}</option>`).join('')}</select>` : ''}
        <button type="button" class="btn btn-contorno btn-p" data-acao="encerrar">Encerrar</button>`;
    return `<div class="conversa" data-id="${c.id}">
      <header class="conversa-topo">
        <a class="conversa-voltar" href="#conversas">‹ Conversas</a>
        <div><h2>${A.esc(c.nome)}</h2><p class="linha-meta">${c.tel} · ${c.setor === 'vendas' ? 'Venda' : 'Aluguel'} · <span class="estado estado-${c.estado}">${ESTADOS[c.estado]}${c.estado === 'equipe' ? ': ' + A.esc(nomeDe(c.resp)) : ''}</span></p></div>
        <div class="conversa-acoes">${acoes}</div>
      </header>
      <aside class="resumo-agente"><strong>Resumo da triagem</strong> ${A.esc(c.resumo)}${im ? ` <a href="../imovel.html?c=${c.cod}" target="_blank" rel="noopener noreferrer">Ver ${c.cod} no site</a>` : ''}</aside>
      <ol class="mensagens" id="mensagens" aria-label="Mensagens" tabindex="0">${c.msgs.map(balao).join('')}</ol>
      ${eMinha ? `<form class="escrever" id="escrever"><label class="visualmente-oculto" for="texto-msg">Mensagem para ${A.esc(c.nome)}</label>
          <textarea id="texto-msg" rows="2" maxlength="1000" placeholder="Escreva a resposta. Ela sai pelo WhatsApp da imobiliária." required></textarea>
          <button class="btn btn-destaque" type="submit">Enviar</button></form>`
      : `<p class="escrever-trava">${c.estado === 'encerrada' ? 'Conversa encerrada. Se o cliente mandar mensagem de novo, ela volta para o agente.' : c.estado === 'agente' ? 'O agente está respondendo. Assuma a conversa para escrever.' : 'Assuma a conversa para responder.'}</p>`}
    </div>`;
  }

  function tela(id) {
    if (!P.modulos.agente) return P.telaTravada('Conversas do WhatsApp');
    const lista = visiveis();
    if (!aba) aba = lista.some((c) => c.estado === 'esperando') ? 'esperando' : 'minhas';
    const c = lista.find((x) => x.id === id);
    const filtradas = lista.filter((x) => naAba(x, aba)).sort((a, b) => ultima(a).min - ultima(b).min);
    const ag = P.agente ? P.agente() : {};
    return `<h1 class="visualmente-oculto">Conversas do WhatsApp</h1>
      ${ag.ligado ? '' : `<p class="aviso-demo">O agente está desligado: conversas novas ficam esperando a equipe.${P.tem('agente') ? ' <a href="#agente">Configurar o agente</a>' : ''}</p>`}
      <div class="caixa-conversas${c ? ' com-conversa' : ''}">
        <section class="conversas-lista" aria-label="Lista de conversas">
          <div class="abas" role="group" aria-label="Filtrar conversas">${Object.entries(ABAS).map(([k, t]) => `<button type="button" class="aba" data-aba="${k}" aria-pressed="${aba === k}">${t} <span>${lista.filter((x) => naAba(x, k)).length}</span></button>`).join('')}</div>
          <ul class="conversas">${filtradas.map((x) => item(x, id)).join('') || '<li class="vazio conversa-nada">Nada aqui agora.</li>'}</ul>
        </section>
        <section class="conversa-area" aria-label="Conversa aberta">${conversa(c)}</section>
      </div>`;
  }

  function depois(id) {
    if (!P.modulos.agente) { P.ligarTravada(); return; }
    const caixa = $('.caixa-conversas');
    const c = conversas.find((x) => x.id === id && P.temSetor(x.setor));
    const msgs = $('#mensagens'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
    const eu = P.eu();
    const mudar = (msg) => { salvar(); A.avisar(msg); P.render(); };
    caixa.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.aba) { aba = b.dataset.aba; P.render(); return; }
      if (!c || !b.dataset.acao) return;
      const a = b.dataset.acao;
      if (a === 'assumir') { c.estado = 'equipe'; c.resp = eu.email; c.msgs.push(m('sistema', `${eu.nome} assumiu a conversa. O agente parou de responder.`, 0)); aba = 'minhas'; mudar('A conversa é sua. O agente não responde mais nela.'); setTimeout(() => $('#texto-msg') && $('#texto-msg').focus(), 0); }
      if (a === 'devolver') { c.estado = 'agente'; c.resp = ''; c.msgs.push(m('sistema', `${eu.nome} devolveu a conversa ao agente.`, 0)); mudar('Conversa devolvida ao agente.'); }
      if (a === 'encerrar') { c.estado = 'encerrada'; c.msgs.push(m('sistema', 'Conversa encerrada.', 0)); mudar('Conversa encerrada.'); }
      if (a === 'reabrir') { c.estado = 'esperando'; c.resp = ''; c.msgs.push(m('sistema', `${eu.nome} reabriu a conversa.`, 0)); mudar('Conversa reaberta.'); }
    });
    caixa.addEventListener('change', (e) => {
      if (!c || e.target.id !== 'passar' || !e.target.value) return;
      const para = e.target.value;
      c.estado = 'equipe'; c.resp = para; c.msgs.push(m('sistema', `${eu.nome} passou a conversa para ${nomeDe(para)}.`, 0));
      mudar(`Conversa passada para ${nomeDe(para)}.`);
    });
    const f = $('#escrever');
    if (f) f.addEventListener('submit', (e) => {
      e.preventDefault();
      const t = $('#texto-msg').value.trim(); if (!t) return;
      c.msgs.push(m('equipe', t, 0, eu.nome)); salvar(); P.render();
      A.avisar('Mensagem enviada (demonstração: nada sai de verdade).');
      $('#texto-msg').focus();
    });
    if (f) $('#texto-msg').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
  }

  // Bloco na tela "Hoje" e número no menu.
  const esperando = () => (P.modulos.agente && P.tem('conversas') ? visiveis().filter((c) => c.estado === 'esperando') : []);
  P.blocoHoje = () => {
    if (!P.modulos.agente || !P.tem('conversas')) return '';
    const l = esperando();
    return `<section class="bloco"><h2>Conversas esperando alguém <small>WhatsApp</small></h2>
      <ul class="lista-simples">${l.map((c) => `<li><span><strong>${A.esc(c.nome)}</strong><small>${A.esc(c.resumo)}</small></span><a class="btn btn-destaque btn-p" href="#conversas/${c.id}">Abrir</a></li>`).join('') || '<li class="vazio">Ninguém esperando. O agente está dando conta.</li>'}</ul></section>`;
  };
  P.aoMudar = () => { const n = $('#n-conversas'); if (n) n.textContent = esperando().length || ''; };

  P.telas.conversas = { perm: 'conversas', tela, depois, manterRolagem: true };
})();
