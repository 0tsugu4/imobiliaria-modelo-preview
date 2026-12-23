/* Painel · WhatsApp da imobiliária dentro do painel
   O corretor responde o cliente sem abrir outro programa: à direita a conversa, à esquerda o imóvel
   que o cliente quer (com respostas prontas e o link para mandar). "Responder" em qualquer lugar do
   painel cai direto na conversa. Cada um vê as conversas do setor dele; o administrador vê todas.
   Demonstração: clientes e mensagens fictícios, guardados só neste navegador; nada é enviado.
   No sistema de verdade: o número da imobiliária na API oficial do WhatsApp; cada mensagem chega
   por webhook, fica no banco e aparece aqui ao vivo. Ver docs/plano/whatsapp-no-painel.md. */
(() => {
  const A = window.ALP;
  const P = window.PAINEL;
  const $ = (s, el = document) => el.querySelector(s);
  const CHAVE = 'vertice-painel-whatsapp';
  const m = (de, txt, min, quem) => ({ de, txt, min, ...(quem ? { quem } : {}) });
  // Os mesmos clientes da tela Contatos (mesmo id), para o "Responder" de lá abrir a conversa certa.
  const BASE = [
    { id: 'c1', nome: 'Juliana R.', tel: '(62) 9 0000-0101', setor: 'aluguel', resp: '', cod: 'AL-102',
      msgs: [m('cliente', 'Oi! Vi a casa AL-102 no site. Ainda está disponível?', 14), m('cliente', 'Queria visitar amanhã de manhã. Tenho um cachorro pequeno, tudo bem?', 12)] },
    { id: 'c2', nome: 'Carlos M.', tel: '(62) 9 0000-0202', setor: 'vendas', resp: '', cod: 'VD-201',
      msgs: [m('cliente', 'Boa tarde. A casa VD-201 aceita financiamento pela Caixa?', 48)] },
    { id: 'c3', nome: 'Patrícia L.', tel: '(62) 9 0000-0303', setor: 'aluguel', resp: '', cod: 'AL-104',
      msgs: [m('sistema', 'Contato que veio do ZAP Imóveis.', 190), m('cliente', 'Olá, vi o apartamento no ZAP. O condomínio inclui o gás?', 190)] },
    { id: 'c4', nome: 'Roberto S.', tel: '(62) 9 0000-0404', setor: 'vendas', resp: 'vendas@vertice.exemplo', cod: 'LT-302',
      msgs: [m('cliente', 'Qual o valor do condomínio do lote LT-302? Dá para parcelar?', 1500), m('equipe', 'Oi, Roberto! Te mando os valores e as condições de parcelamento agora. Quer conhecer o lote?', 1450, 'Corretor de vendas (exemplo)'), m('cliente', 'Quero sim. Pode ser no sábado?', 1440)] },
    { id: 'c5', nome: 'Ana e Pedro', tel: '(62) 9 0000-0505', setor: 'aluguel', resp: 'aluguel@vertice.exemplo', cod: 'AL-101',
      msgs: [m('cliente', 'Visitamos ontem e gostamos muito do apartamento!', 2900), m('equipe', 'Que bom! Vou te mandar a lista dos documentos para a análise.', 2890, 'Corretora de aluguel (exemplo)')] },
  ];
  const copia = (o) => JSON.parse(JSON.stringify(o));
  let conversas = P.ler(CHAVE, null) || copia(BASE);
  const salvar = () => P.guardar(CHAVE, conversas);
  localStorage.removeItem('vertice-painel-conversas'); // versão anterior, com agente
  (P.restauradores = P.restauradores || []).push(() => { conversas = copia(BASE); salvar(); });
  (P.aoRemover = P.aoRemover || []).push((email) => {
    conversas.forEach((c) => { if (c.resp === email) { c.resp = ''; c.msgs.push(m('sistema', 'A pessoa que atendia saiu da equipe. A conversa voltou para o setor.', 0)); } });
    salvar();
  });

  const ABAS = { semresposta: 'Sem resposta', minhas: 'Minhas', todas: 'Todas' };
  let aba = '';
  const eu = () => P.eu();
  const visiveis = () => conversas.filter((c) => P.temSetor(c.setor));
  const ultima = (c) => c.msgs[c.msgs.length - 1];
  const ultimaReal = (c) => [...c.msgs].reverse().find((x) => x.de !== 'sistema') || ultima(c);
  const semResposta = (c) => !c.encerrada && ultimaReal(c).de === 'cliente';
  const naAba = (c, a) => (a === 'semresposta' ? semResposta(c) : a === 'minhas' ? c.resp === eu().email && !c.encerrada : true);
  const nomeDe = (email) => (P.equipe.find((u) => u.email === email) || { nome: 'alguém que saiu da equipe' }).nome;
  const curto = (nome) => nome.split(' (')[0];
  const setorNome = (c) => (c.setor === 'vendas' ? 'Venda' : 'Aluguel');
  const colegas = (c) => P.equipe.filter((u) => u.status === 'ativo' && u.perm.conversas && u.email !== eu().email && u.perm[c.setor === 'vendas' ? 'venda' : 'aluguel']);
  const imovel = (cod) => cod && P.imoveis().find((i) => i.cod === cod);
  const linkSite = (cod) => new URL(`../imovel.html?c=${encodeURIComponent(cod)}`, location.href).href;
  const ordenar = (l) => l.sort((a, b) => (semResposta(b) - semResposta(a)) || (ultima(a).min - ultima(b).min));
  const proxima = (atual) => ordenar(visiveis().filter((c) => semResposta(c) && c.id !== atual && (!c.resp || c.resp === eu().email)))[0];

  // ---------- lista ----------
  function item(c, atual) {
    const u = ultimaReal(c); const sr = semResposta(c);
    return `<li><a class="conversa-item${c.id === atual ? ' atual' : ''}${sr ? ' sem-resposta' : ''}" href="#conversas/${c.id}"${c.id === atual ? ' aria-current="true"' : ''}>
      <span class="conversa-linha"><strong>${A.esc(c.nome)}</strong><span class="tempo">${P.tempo(ultima(c).min || 1)}</span></span>
      <span class="conversa-ultima">${u.de === 'equipe' ? A.esc(curto(u.quem || 'Equipe')) + ': ' : ''}${A.esc(u.txt)}</span>
      <span class="conversa-selos">${sr ? '<span class="estado estado-esperando">Sem resposta</span>' : c.encerrada ? '<span class="estado">Encerrada</span>' : ''}<span class="linha-meta">${setorNome(c)}${c.cod ? ' · ' + c.cod : ''}${c.resp ? ' · ' + A.esc(curto(nomeDe(c.resp))) : ''}</span></span></a></li>`;
  }

  // ---------- imóvel e respostas prontas (lado esquerdo) ----------
  function prontas(c, i) {
    const nome = c.nome.split(' ')[0];
    const l = [['Cumprimentar', `Oi, ${nome}! Aqui é ${curto(eu().nome)}, da Vértice Imóveis. Como posso ajudar?`]];
    if (i) {
      l.push(['Está disponível', `Oi, ${nome}! O ${i.cod} está disponível, sim.`]);
      l.push(['Marcar visita', `Vamos marcar uma visita ao ${i.cod}? Me diga o dia e o horário que ficam melhores para você.`]);
      l.push(i.finalidade === 'aluguel' ? ['Documentos para alugar', 'Para a análise do aluguel, preciso de RG ou CNH, CPF, comprovante de renda e comprovante de endereço. Também aceitamos seguro-fiança.']
        : ['Financiamento', 'O financiamento é analisado pelo banco que você escolher. Posso te passar o contato do nosso correspondente para simular as parcelas.']);
    }
    l.push(['Vou confirmar', 'Vou confirmar essa informação com o proprietário e te retorno ainda hoje.']);
    return l;
  }
  function busca(c, termo) {
    const t = termo.trim().toLowerCase(); if (!t) return '';
    const res = P.imoveis().filter((i) => P.temSetor(i.finalidade === 'venda' ? 'vendas' : 'aluguel') && (i.cod + ' ' + (i.titulo || '') + ' ' + (i.bairro || '')).toLowerCase().includes(t)).slice(0, 5);
    return res.map((i) => `<li><button type="button" class="achado" data-escolher="${i.cod}"><strong>${i.cod}</strong> ${A.esc(i.titulo || 'Sem título')}<small>${A.esc(i.bairro || '')} · ${P.valorTexto(i)}</small></button></li>`).join('') || '<li class="vazio">Nenhum imóvel com esse código ou bairro.</li>';
  }
  function ladoImovel(c) {
    const i = imovel(c.cod);
    const fatos = i ? [i.quartos ? `${i.quartos} quarto${i.quartos > 1 ? 's' : ''}` : '', i.area ? `${i.area} m²` : '', i.vagas ? `${i.vagas} vaga${i.vagas > 1 ? 's' : ''}` : '', i.pet ? 'aceita pet' : ''].filter(Boolean) : [];
    const procurar = `<div class="procurar-imovel"><label for="procura-imovel">${i ? 'Trocar o imóvel desta conversa' : 'Esta conversa ainda não tem imóvel. Procure pelo código ou bairro'}</label>
        <input type="search" id="procura-imovel" placeholder="Ex.: AL-103 ou Marista" autocomplete="off"><ul class="achados" id="achados" aria-live="polite"></ul></div>`;
    return `<details class="lado-imovel" id="lado-imovel" open>
      <summary><span>${i ? `Imóvel ${i.cod}` : 'Imóvel e respostas prontas'}</span><span class="lado-fechar" aria-hidden="true">Esconder</span></summary>
      <div class="lado-corpo">
        ${i ? `<div class="lado-foto">${A.foto(i, 0, 'foto', '300px')}</div>
          <p class="linha-meta">${i.cod} · ${A.nomeTipo[i.tipo] || ''} · ${A.esc(i.bairro || '')}</p>
          <h3>${A.esc(i.titulo || 'Sem título')}</h3>
          <p class="lado-valor">${P.valorTexto(i)}${i.finalidade === 'aluguel' && (i.cond || i.iptu) ? ` <small>${A.reais(A.custoMes(i))} com condomínio e IPTU</small>` : ''}</p>
          ${fatos.length ? `<p class="lado-fatos">${fatos.join(' · ')}</p>` : ''}
          ${i.situacao && i.situacao !== 'publicado' ? `<p class="selo selo-falta">Situação: ${A.esc(i.situacao)}</p>` : ''}
          <div class="lado-botoes">
            <button type="button" class="btn btn-escuro btn-p" data-inserir="link">Mandar o link</button>
            <button type="button" class="btn btn-contorno btn-p" data-fotos>Mandar as fotos</button>
            <a class="btn btn-contorno btn-p" href="../imovel.html?c=${encodeURIComponent(i.cod)}" target="_blank" rel="noopener noreferrer">Abrir no site</a>
          </div>` : ''}
        <h3 class="lado-titulo">Respostas prontas</h3>
        <p class="linha-meta">Um toque coloca o texto na caixa; dá para mudar antes de enviar.</p>
        <div class="prontas">${prontas(c, i).map(([t], n) => `<button type="button" class="chip" data-pronta="${n}">${t}</button>`).join('')}</div>
        ${procurar}
      </div></details>`;
  }

  // ---------- conversa (lado direito) ----------
  function balao(x) {
    if (x.de === 'sistema') return `<li class="msg msg-sistema">${A.esc(x.txt)}</li>`;
    const quem = x.de === 'equipe' ? A.esc(curto(x.quem || 'Equipe')) : '';
    return `<li class="msg msg-${x.de}${x.anexo ? ' msg-anexo' : ''}">${quem ? `<span class="msg-quem">${quem}</span>` : ''}${A.esc(x.txt)}<span class="msg-hora">${P.tempo(x.min || 1)}</span></li>`;
  }
  function conversa(c) {
    const comOutro = c.resp && c.resp !== eu().email;
    const pc = colegas(c); const prox = proxima(c.id);
    const rodape = c.encerrada ? `<div class="escrever-trava">Conversa encerrada. Se o cliente escrever de novo, ela volta para a lista. <button type="button" class="btn btn-contorno btn-p" data-acao="reabrir">Reabrir</button></div>`
      : comOutro ? `<div class="escrever-trava">Esta conversa está com ${A.esc(nomeDe(c.resp))}. <button type="button" class="btn btn-destaque btn-p" data-acao="assumir">Assumir a conversa</button></div>`
      : `<form class="escrever" id="escrever"><label class="visualmente-oculto" for="texto-msg">Mensagem para ${A.esc(c.nome)}</label>
          <textarea id="texto-msg" rows="2" maxlength="1000" placeholder="Escreva a resposta. Enter envia; Shift+Enter pula linha." required></textarea>
          <button class="btn btn-destaque" type="submit">Enviar</button></form>`;
    return `<div class="conversa" data-id="${c.id}">
      <header class="conversa-topo">
        <a class="conversa-voltar" href="#conversas">‹ Conversas</a>
        <div class="conversa-quem"><h2>${A.esc(c.nome)}</h2><p class="linha-meta">${c.tel} · ${setorNome(c)} · ${c.resp ? 'com ' + A.esc(curto(nomeDe(c.resp))) : 'ninguém atendendo ainda'}</p></div>
        <div class="conversa-acoes">
          ${pc.length && !c.encerrada ? `<label class="visualmente-oculto" for="passar">Passar a conversa para</label><select id="passar" class="passar"><option value="">Passar para…</option>${pc.map((u) => `<option value="${A.esc(u.email)}">${A.esc(curto(u.nome))}</option>`).join('')}</select>` : ''}
          ${c.encerrada ? '' : '<button type="button" class="btn btn-contorno btn-p" data-acao="encerrar">Encerrar</button>'}
          ${prox ? `<a class="btn btn-escuro btn-p" href="#conversas/${prox.id}">Próxima sem resposta ›</a>` : ''}
        </div>
      </header>
      <ol class="mensagens" id="mensagens" aria-label="Mensagens com ${A.esc(c.nome)}" tabindex="0">${c.msgs.map(balao).join('')}</ol>
      ${rodape}
    </div>`;
  }

  function tela(id) {
    const lista = visiveis();
    if (!aba) aba = lista.some(semResposta) ? 'semresposta' : 'minhas';
    const c = lista.find((x) => x.id === id);
    const filtradas = ordenar(lista.filter((x) => naAba(x, aba)));
    const nSem = lista.filter(semResposta).length;
    const prox = proxima('');
    return `<h1 class="visualmente-oculto">WhatsApp da imobiliária</h1>
      <div class="caixa-conversas${c ? ' com-conversa' : ''}">
        <section class="conversas-lista" aria-label="Conversas">
          <div class="abas" role="group" aria-label="Filtrar conversas">${Object.entries(ABAS).map(([k, t]) => `<button type="button" class="aba" data-aba="${k}" aria-pressed="${aba === k}">${t} <span>${lista.filter((x) => naAba(x, k)).length}</span></button>`).join('')}</div>
          <ul class="conversas">${filtradas.map((x) => item(x, id)).join('') || `<li class="vazio conversa-nada">${aba === 'semresposta' ? 'Tudo respondido.' : 'Nada aqui agora.'}</li>`}</ul>
        </section>
        ${c ? `<section class="coluna-imovel" aria-label="Imóvel da conversa">${ladoImovel(c)}</section>
          <section class="conversa-area" aria-label="Conversa com ${A.esc(c.nome)}">${conversa(c)}</section>`
        : `<section class="conversa-area conversa-vazia"><div><h2>${nSem ? `${nSem} conversa${nSem > 1 ? 's' : ''} sem resposta` : 'Tudo respondido'}</h2>
            <p>Abra uma conversa: à direita fica o WhatsApp do cliente e, ao lado, o imóvel que ele quer.</p>
            ${prox ? `<a class="btn btn-destaque" href="#conversas/${prox.id}">Responder a mais antiga</a>` : ''}</div></section>`}
      </div>`;
  }

  function depois(id) {
    const caixa = $('.caixa-conversas');
    const c = conversas.find((x) => x.id === id && P.temSetor(x.setor));
    const msgs = $('#mensagens'); if (msgs) msgs.scrollTop = msgs.scrollHeight;
    // No celular e em tela estreita, o imóvel começa recolhido para a conversa caber.
    const lado = $('#lado-imovel'); if (lado && matchMedia('(max-width: 1000px)').matches) lado.open = false;
    const caixaTexto = () => $('#texto-msg');
    const colocar = (t) => { const x = caixaTexto(); if (!x) { A.avisar('Assuma a conversa para responder.'); return; } x.value = x.value ? x.value.trimEnd() + '\n' + t : t; x.focus(); };
    const mudar = (msg) => { salvar(); if (msg) A.avisar(msg); P.render(); };
    const sistema = (t) => c.msgs.push(m('sistema', t, 0));
    caixa.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.aba) { aba = b.dataset.aba; P.render(); return; }
      if (!c) return;
      if (b.dataset.pronta) colocar(prontas(c, imovel(c.cod))[+b.dataset.pronta][1]);
      if (b.dataset.inserir === 'link') colocar(`Segue o link com todas as fotos e detalhes: ${linkSite(c.cod)}`);
      if (b.dataset.fotos !== undefined) {
        if (c.resp && c.resp !== eu().email) { A.avisar('Assuma a conversa para responder.'); return; }
        const i = imovel(c.cod); c.resp = eu().email;
        c.msgs.push({ ...m('equipe', `${(i.fotos || []).length || 1} foto(s) do ${i.cod}`, 0, eu().nome), anexo: true });
        mudar('Fotos enviadas (demonstração: nada sai de verdade).');
      }
      if (b.dataset.escolher) { c.cod = b.dataset.escolher; sistema(`${curto(eu().nome)} ligou o imóvel ${c.cod} a esta conversa.`); mudar(); }
      const a = b.dataset.acao;
      if (a === 'assumir') { sistema(`${curto(eu().nome)} assumiu a conversa no lugar de ${curto(nomeDe(c.resp))}.`); c.resp = eu().email; mudar('A conversa agora é sua.'); setTimeout(() => caixaTexto() && caixaTexto().focus(), 0); }
      if (a === 'encerrar') { c.encerrada = true; sistema('Conversa encerrada.'); mudar('Conversa encerrada.'); }
      if (a === 'reabrir') { c.encerrada = false; sistema(`${curto(eu().nome)} reabriu a conversa.`); mudar('Conversa reaberta.'); }
    });
    caixa.addEventListener('change', (e) => {
      if (!c || e.target.id !== 'passar' || !e.target.value) return;
      const para = e.target.value;
      sistema(`${curto(eu().nome)} passou a conversa para ${curto(nomeDe(para))}.`); c.resp = para;
      mudar(`Conversa passada para ${curto(nomeDe(para))}.`);
    });
    caixa.addEventListener('input', (e) => { if (c && e.target.id === 'procura-imovel') $('#achados').innerHTML = busca(c, e.target.value); });
    const f = $('#escrever');
    if (f) {
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        const t = caixaTexto().value.trim(); if (!t) return;
        if (!c.resp) { c.resp = eu().email; sistema(`${curto(eu().nome)} começou a atender.`); }
        c.msgs.push(m('equipe', t, 0, eu().nome));
        const contato = (P.contatos || []).find((x) => x.id === c.id); if (contato && contato.status === 'novo') contato.status = 'atendido';
        salvar(); P.render();
        A.avisar('Mensagem enviada (demonstração: nada sai de verdade).');
        if (caixaTexto()) caixaTexto().focus();
      });
      caixaTexto().addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
    }
  }

  // Bloco "WhatsApp sem resposta" na tela "O que fazer hoje" e número no menu.
  const pendentes = () => (P.tem('conversas') ? ordenar(visiveis().filter((c) => semResposta(c) && (!c.resp || c.resp === eu().email))) : []);
  P.blocoHoje = () => {
    const l = pendentes();
    return `<section class="bloco"><h2>WhatsApp sem resposta <small>${l.length}</small></h2>
      <ul class="lista-simples">${l.map((c) => `<li><span><strong>${A.esc(c.nome)}</strong>${c.cod ? ' · ' + c.cod : ''}<small>${A.esc(ultimaReal(c).txt)}</small></span><span><span class="tempo">${P.tempo(ultima(c).min || 1)}</span><br><a class="btn btn-destaque btn-p" href="#conversas/${c.id}">Responder</a></span></li>`).join('') || '<li class="vazio">Tudo respondido.</li>'}</ul></section>`;
  };
  P.aoMudar = () => { const n = $('#n-conversas'); if (n) n.textContent = pendentes().length || ''; };

  P.telas.conversas = { perm: 'conversas', tela, depois };
})();
