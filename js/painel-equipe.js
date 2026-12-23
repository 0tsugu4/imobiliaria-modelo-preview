/* Painel · Equipe e permissões
   Convida por e-mail (da empresa ou Gmail), a pessoa abre o link e cria a senha.
   O administrador (ou o TI) liga e desliga cada permissão e tira o acesso na hora.
   Demonstração: tudo fica no navegador e nenhuma senha é guardada.
   No sistema de verdade: Supabase Auth (convite por e-mail) e as travas no banco (RLS). Ver docs/plano/modulo-agente.md. */
(() => {
  const A = window.ALP;
  const P = window.PAINEL;
  const $ = (s, el = document) => el.querySelector(s);
  const chaves = () => Object.keys(P.PERMISSOES);
  const MODELOS = {
    'Corretor de aluguel': ['aluguel', 'conversas'],
    'Corretor de venda': ['venda', 'conversas'],
    'Corretor completo': ['aluguel', 'venda', 'conversas'],
    'TI / configuração': ['equipe', 'agente'],
    Administrador: null, // todas
  };
  const novoToken = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('');
  const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
  const comEquipe = () => P.equipe.filter((u) => u.status === 'ativo' && u.perm.equipe);

  function caixasPerm(u, prefixo) {
    const eu = P.eu();
    return chaves().map((k) => {
      const [nome, desc] = P.PERMISSOES[k];
      const trava = u && k === 'equipe' && (u.dono || u.email === eu.email);
      const motivo = u && u.dono ? 'O responsável geral sempre tem esta permissão.' : 'Você não pode tirar esta permissão de você mesmo.';
      const id = `${prefixo}-${k}`;
      return `<label class="perm" for="${id}"${trava ? ` title="${motivo}"` : ''}>
        <input type="checkbox" id="${id}" name="perm" value="${k}"${u && u.perm[k] ? ' checked' : ''}${trava ? ' disabled' : ''}${u ? ` data-perm-de="${A.esc(u.email)}"` : ''}>
        <span><strong>${nome}</strong><small>${desc}</small></span></label>`;
    }).join('');
  }

  function cartao(u, n) {
    const eu = P.eu();
    const convite = u.status === 'convidado';
    const link = `#convite/${u.convite}`;
    return `<li class="membro${convite ? ' membro-convite' : ''}">
      <div class="membro-cabeca">
        <div><h3>${A.esc(u.nome)}${u.email === eu.email ? ' <span class="selo selo-ok">você</span>' : ''}</h3><p class="linha-meta">${A.esc(u.email)}</p></div>
        <span class="selo ${convite ? 'selo-falta' : 'selo-ok'}">${convite ? 'Convite enviado, falta criar a senha' : 'Com acesso'}</span>
      </div>
      <fieldset class="perms"><legend class="visualmente-oculto">Permissões de ${A.esc(u.nome)}</legend>${caixasPerm(u, 'm' + n)}</fieldset>
      ${convite ? `<details class="convite-email"><summary>Ver o e-mail do convite</summary>
          <div class="email-previa"><p><strong>Para:</strong> ${A.esc(u.email)}<br><strong>Assunto:</strong> Seu acesso ao painel da Vértice Imóveis</p>
          <p>Oi, ${A.esc(u.nome.split(' ')[0])}! Você foi convidado para o painel da Vértice Imóveis. Clique no link abaixo e crie a sua senha. O link vale por 7 dias.</p>
          <p><a class="btn btn-destaque btn-p" href="${link}">Abrir o link do convite</a></p>
          <p class="linha-meta">Na demonstração, o botão acima faz o papel do link que chegaria no e-mail.</p></div></details>` : ''}
      <div class="membro-acoes">
        ${convite ? `<button type="button" class="btn btn-contorno btn-p" data-reenviar="${A.esc(u.email)}">Reenviar convite</button><button type="button" class="btn btn-contorno btn-p" data-cancelar="${A.esc(u.email)}">Cancelar convite</button>`
        : u.dono || u.email === eu.email ? '<span class="linha-meta">' + (u.dono ? 'Responsável geral: não pode ser removido.' : 'Para sair da equipe, peça a outro administrador.') + '</span>'
        : `<button type="button" class="btn btn-contorno btn-p" data-remover="${A.esc(u.email)}">Remover acesso</button>`}
      </div></li>`;
  }

  function tela() {
    const lista = P.equipe;
    return `<h1>Equipe e permissões</h1>
      <p class="aviso-demo">Convide pelo e-mail que a pessoa usa, da empresa ou Gmail. Ela recebe um link, cria a própria senha e entra. Cada pessoa vê só o que as permissões dela liberam, e tirar o acesso vale na hora.</p>
      <div class="equipe">
        <section class="bloco" aria-labelledby="t-convidar"><h2 id="t-convidar">Convidar alguém</h2>
          <form id="form-convite" novalidate>
            <div class="campos">
              <div class="campo"><label for="c-nome">Nome</label><input id="c-nome" name="nome" autocomplete="off" required maxlength="80"></div>
              <div class="campo"><label for="c-email">E-mail</label><input id="c-email" name="email" type="email" autocomplete="off" required maxlength="120" placeholder="nome@empresa.com.br ou @gmail.com"></div>
            </div>
            <p class="erro-campo" id="c-erro" role="alert"></p>
            <p class="rotulo-modelos" id="t-modelos">Começar de um modelo:</p>
            <div class="modelos" role="group" aria-labelledby="t-modelos">${Object.keys(MODELOS).map((m) => `<button type="button" class="chip" data-modelo="${m}">${m}</button>`).join('')}</div>
            <fieldset class="perms"><legend>O que essa pessoa pode fazer</legend>${caixasPerm(null, 'c')}</fieldset>
            <button class="btn btn-destaque" type="submit">Enviar convite</button>
          </form>
        </section>
        <section aria-labelledby="t-quem"><h2 id="t-quem" class="titulo-secao">Quem tem acesso <small>${lista.filter((u) => u.status === 'ativo').length} com acesso · ${lista.filter((u) => u.status === 'convidado').length} convite(s) esperando</small></h2>
          <ul class="membros">${lista.map(cartao).join('')}</ul>
        </section>
      </div>`;
  }

  function depois() {
    const f = $('#form-convite');
    f.addEventListener('click', (e) => {
      const b = e.target.closest('[data-modelo]'); if (!b) return;
      const lig = MODELOS[b.dataset.modelo];
      f.querySelectorAll('input[name=perm]').forEach((c) => (c.checked = !lig || lig.includes(c.value)));
    });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = f.nome.value.trim(); const email = f.email.value.trim().toLowerCase();
      const perms = [...f.querySelectorAll('input[name=perm]:checked')].map((c) => c.value);
      const erro = !nome ? ['nome', 'Escreva o nome da pessoa.'] : !emailOk(email) ? ['email', 'Esse e-mail não parece completo. Confira se tem @ e o domínio.'] : P.equipe.some((u) => u.email === email) ? ['email', 'Esse e-mail já está na equipe.'] : !perms.length ? ['perm', 'Marque pelo menos uma permissão.'] : null;
      $('#c-erro').textContent = erro ? erro[1] : '';
      if (erro) { (erro[0] === 'perm' ? f.querySelector('input[name=perm]') : f[erro[0]]).focus(); return; }
      P.equipe.push({ email, nome, perm: Object.fromEntries(chaves().map((k) => [k, perms.includes(k)])), status: 'convidado', convite: novoToken() });
      P.salvarEquipe();
      A.avisar(`Convite enviado para ${email}.`);
      P.render();
    });
    const lista = $('.membros');
    lista.addEventListener('change', (e) => {
      const c = e.target; if (!c.dataset.permDe) return;
      const u = P.equipe.find((x) => x.email === c.dataset.permDe); if (!u) return;
      if (c.value === 'equipe' && !c.checked && comEquipe().length === 1 && u.perm.equipe) { c.checked = true; A.avisar('Alguém precisa continuar cuidando da equipe.'); return; }
      u.perm[c.value] = c.checked;
      P.salvarEquipe();
      A.avisar(`${u.nome}: ${P.PERMISSOES[c.value][0]} ${c.checked ? 'liberado' : 'tirado'}.`);
      if (u.email === P.eu().email) P.ajustarMenu();
    });
    lista.addEventListener('click', async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.reenviar) {
        P.equipe.find((u) => u.email === b.dataset.reenviar).convite = novoToken();
        P.salvarEquipe(); P.render();
        A.avisar(`Convite reenviado para ${b.dataset.reenviar}. O link anterior deixou de valer.`);
        return;
      }
      const alvo = b.dataset.remover || b.dataset.cancelar; if (!alvo) return;
      const u = P.equipe.find((x) => x.email === alvo);
      const ok = b.dataset.remover
        ? await P.confirmar(`Remover ${u.nome}?`, `${u.email} perde o acesso ao painel na hora. As conversas e imóveis que estavam com essa pessoa voltam para o setor. Dá para convidar de novo depois.`, 'Remover acesso')
        : await P.confirmar('Cancelar o convite?', `O link enviado para ${u.email} deixa de funcionar.`, 'Cancelar convite');
      if (!ok) return;
      P.equipe = P.equipe.filter((x) => x.email !== alvo);
      P.salvarEquipe();
      (P.aoRemover || []).forEach((f) => f(alvo));
      A.avisar(b.dataset.remover ? `${u.nome} não tem mais acesso.` : 'Convite cancelado.');
      P.render();
    });
  }

  // Tela que abre pelo link do e-mail: a pessoa cria a senha e já entra.
  P.mostrarConvite = (token) => {
    const caixa = $('#convite-caixa');
    $('#tela-convite').hidden = false;
    const u = P.equipe.find((x) => x.status === 'convidado' && x.convite === token);
    const marca = '<p class="marca"><svg class="marca-vertice" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3 4 29h12z" fill="currentColor"/><path d="M16 3l12 26H16z" fill="currentColor" opacity=".42"/></svg><span class="marca-textos"><span class="marca-nome">Vértice</span><span class="marca-sub">Área da imobiliária</span></span></p>';
    if (!u) {
      caixa.innerHTML = `${marca}<h1>Este link não vale mais</h1><p>O convite pode ter sido cancelado, reenviado ou já usado. Peça um novo ao administrador da imobiliária.</p><p><a class="btn btn-escuro" href="#">Ir para a entrada do painel</a></p>`;
      return;
    }
    caixa.innerHTML = `${marca}<h1>Crie a sua senha</h1>
      <p>Oi, ${A.esc(u.nome.split(' ')[0])}! Você entra no painel com o e-mail <strong>${A.esc(u.email)}</strong>.</p>
      <form id="form-senha" novalidate>
        <input type="email" name="usuario" value="${A.esc(u.email)}" autocomplete="username" hidden>
        <div class="campo"><label for="s1">Senha</label><input id="s1" type="password" autocomplete="new-password" minlength="8" required aria-describedby="s-dica"><small id="s-dica">Pelo menos 8 caracteres. Uma frase curta é mais fácil de lembrar e mais segura.</small></div>
        <div class="campo"><label for="s2">Repita a senha</label><input id="s2" type="password" autocomplete="new-password" required></div>
        <label class="aceite"><input type="checkbox" id="s-ver"> Mostrar a senha</label>
        <p class="erro-campo" id="s-erro" role="alert"></p>
        <button class="btn btn-destaque" type="submit">Criar senha e entrar</button>
        <p class="aviso-demo">Demonstração: a senha não é guardada em lugar nenhum. No sistema de verdade, quem guarda é o serviço de login (Supabase Auth), cifrada.</p>
      </form>`;
    const f = $('#form-senha');
    $('#s-ver').addEventListener('change', (e) => f.querySelectorAll('input[autocomplete=new-password]').forEach((i) => (i.type = e.target.checked ? 'text' : 'password')));
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const a = $('#s1').value, b = $('#s2').value;
      const erro = a.length < 8 ? 'A senha precisa de pelo menos 8 caracteres.' : a !== b ? 'As duas senhas não estão iguais.' : '';
      $('#s-erro').textContent = erro;
      if (erro) { $(a.length < 8 ? '#s1' : '#s2').focus(); return; }
      u.status = 'ativo'; delete u.convite; P.salvarEquipe();
      f.reset();
      sessionStorage.setItem('vertice-eu', u.email);
      A.avisar('Senha criada. Bem-vindo ao painel!');
      location.hash = '';
      P.mostrar();
    });
    $('#s1').focus();
  };

  P.telas.equipe = { perm: 'equipe', tela, depois };
})();
