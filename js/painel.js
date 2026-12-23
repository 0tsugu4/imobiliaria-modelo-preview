// Painel demonstrativo da imobiliária. Tudo fica no localStorage deste navegador.
// No sistema de verdade: login real (Supabase Auth, convite por e-mail) e a trava por permissão no banco (RLS), não só na tela.
// Este arquivo é o núcleo (entrar, permissões, imóveis, contatos). Cada módulo novo mora no seu arquivo e se
// registra em window.PAINEL: painel-equipe.js (equipe e convites), painel-agente.js e painel-conversas.js.
(function () {
  const A = window.ALP;
  const $ = (s, el = document) => el.querySelector(s);
  const CHAVE = 'vertice-painel-imoveis';
  const conteudo = $('#conteudo');
  const P = (window.PAINEL = window.PAINEL || { telas: {} });
  const nomesSetor = { aluguel: 'Aluguel', vendas: 'Vendas' };
  const nomesSituacao = { publicado: 'No site', rascunho: 'Rascunho', reservado: 'Reservado', fechado: 'Alugado/Vendido', pausado: 'Pausado' };

  // ---------- dados ----------
  let imoveis = window.TODOS_IMOVEIS.map((i) => Object.assign({ cep: '74000-000' }, i));
  const salvar = () => {
    try { localStorage.setItem(CHAVE, JSON.stringify(imoveis)); return true; }
    catch (e) { A.avisar('O modo demonstração chegou ao limite de espaço. Use menos fotos.'); return false; }
  };
  const contatos = [
    { nome: 'Juliana R.', cod: 'AL-102', setor: 'aluguel', min: 12, texto: 'Quer visitar amanhã de manhã. Tem um cachorro pequeno.', status: 'novo' },
    { nome: 'Carlos M.', cod: 'VD-201', setor: 'vendas', min: 48, texto: 'Pergunta se aceita financiamento pela Caixa.', status: 'novo' },
    { nome: 'Patrícia L.', cod: 'AL-104', setor: 'aluguel', min: 190, texto: 'Veio pelo ZAP Imóveis. Quer saber se o condomínio inclui gás.', status: 'novo' },
    { nome: 'Roberto S.', cod: 'LT-302', setor: 'vendas', min: 1440, texto: 'Quer saber o valor do condomínio e se pode parcelar.', status: 'atendido' },
    { nome: 'Ana e Pedro', cod: 'AL-101', setor: 'aluguel', min: 2900, texto: 'Visitaram ontem, vão mandar os documentos.', status: 'visitou' },
  ];
  // Pedidos "me avise" que vieram do site.
  const pedidos = [
    { nome: 'Mariana T.', setor: 'aluguel', resumo: 'aluguel até R$ 2.500 com tudo, tem pet', testa: (i) => i.finalidade === 'aluguel' && A.custoMes(i) <= 2500 && i.pet },
    { nome: 'Lucas F.', setor: 'vendas', resumo: 'casa com quintal até R$ 500 mil', testa: (i) => i.finalidade === 'venda' && i.tipo === 'casa' && i.carac.includes('quintal') && i.preco <= 500000 },
    { nome: 'Helena A.', setor: 'vendas', resumo: 'lote em condomínio', testa: (i) => i.tipo === 'lote-condominio' },
  ];
  // ---------- equipe e permissões ----------
  // Cada pessoa tem as permissões que o administrador marcar (a mesma pessoa pode alugar e vender, por exemplo).
  P.PERMISSOES = {
    aluguel: ['Aluguel', 'Imóveis para alugar e os contatos deles'],
    venda: ['Venda', 'Imóveis à venda, lotes e os contatos deles'],
    conversas: ['Conversas do WhatsApp', 'Atende pelo painel os clientes do setor dela (módulo opcional)'],
    agente: ['Configurar o agente', 'Liga a IA e o WhatsApp e ajusta as regras do agente (módulo opcional)'],
    equipe: ['Equipe e permissões', 'Convida e remove pessoas e muda as permissões (administrador ou TI)'],
  };
  const CHAVE_EQUIPE = 'vertice-painel-equipe';
  const todas = (v) => Object.fromEntries(Object.keys(P.PERMISSOES).map((k) => [k, v]));
  const EQUIPE_BASE = [
    { email: 'admin@vertice.exemplo', nome: 'Responsável geral (exemplo)', perm: todas(true), status: 'ativo', dono: true },
    { email: 'corretor@vertice.exemplo', nome: 'Corretor de aluguel e venda (exemplo)', perm: { ...todas(false), aluguel: true, venda: true, conversas: true }, status: 'ativo' },
    { email: 'vendas@vertice.exemplo', nome: 'Corretor de vendas (exemplo)', perm: { ...todas(false), venda: true, conversas: true }, status: 'ativo' },
    { email: 'aluguel@vertice.exemplo', nome: 'Corretora de aluguel (exemplo)', perm: { ...todas(false), aluguel: true, conversas: true }, status: 'ativo' },
    { email: 'ti@vertice.exemplo', nome: 'TI terceirizado (exemplo)', perm: { ...todas(false), equipe: true, agente: true }, status: 'ativo' },
  ];
  P.ler = (chave, padrao) => { try { const v = JSON.parse(localStorage.getItem(chave)); return v == null ? padrao : v; } catch { return padrao; } };
  P.guardar = (chave, valor) => { try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch { A.avisar('O modo demonstração chegou ao limite de espaço.'); return false; } };
  P.equipe = P.ler(CHAVE_EQUIPE, null) || JSON.parse(JSON.stringify(EQUIPE_BASE));
  P.salvarEquipe = () => P.guardar(CHAVE_EQUIPE, P.equipe);
  P.restaurarEquipe = () => { P.equipe = JSON.parse(JSON.stringify(EQUIPE_BASE)); P.salvarEquipe(); };

  let eu = null;
  const lerEu = () => { const e = sessionStorage.getItem('vertice-eu') || localStorage.getItem('vertice-eu'); eu = P.equipe.find((u) => u.email === e && u.status === 'ativo') || null; };
  lerEu();
  P.eu = () => eu;
  P.tem = (k) => !!(eu && eu.perm[k]);
  P.temSetor = (setor) => P.tem(setor === 'vendas' || setor === 'venda' ? 'venda' : 'aluguel');
  const pode = (i) => P.tem(i.finalidade === 'venda' ? 'venda' : 'aluguel');
  const doSetor = (setor) => P.temSetor(setor);
  const meus = () => imoveis.filter(pode);
  P.resumoPerm = (u) => Object.keys(P.PERMISSOES).filter((k) => u.perm[k]).map((k) => P.PERMISSOES[k][0]).join(', ') || 'sem permissões';

  // ---------- módulos opcionais (contratados à parte) ----------
  const CHAVE_MODULOS = 'vertice-painel-modulos';
  P.modulos = P.ler(CHAVE_MODULOS, { agente: false });
  P.salvarModulos = () => P.guardar(CHAVE_MODULOS, P.modulos);
  P.tempo = (min) => tempo(min);
  // Pergunta antes de algo que não dá para desfazer (remover pessoa, cancelar convite...). Devolve true ou false.
  P.confirmar = (titulo, texto, sim = 'Confirmar') => new Promise((ok) => {
    const d = $('#dialogo-confirmar');
    d.querySelector('h2').textContent = titulo; d.querySelector('.dialogo-texto').textContent = texto; $('#confirmar-sim').textContent = sim;
    d.returnValue = ''; d.addEventListener('close', () => ok(d.returnValue === 'sim'), { once: true }); d.showModal();
  });
  P.conteudo = conteudo;

  // O que falta para ir aos portais (regras do ZAP/VivaReal/OLX).
  function faltas(i) {
    const f = [];
    if (!i.titulo || i.titulo.length < 10 || i.titulo.length > 100) f.push('título de 10 a 100 letras');
    if (!i.descricao || i.descricao.length < 50) f.push('descrição com 50 letras ou mais');
    if (!i.fotos || i.fotos.length < 5) f.push(`pelo menos 5 fotos (tem ${i.fotos ? i.fotos.length : 0})`);
    if (!i.cep) f.push('CEP');
    if (!i.bairro) f.push('bairro');
    if (!i.preco) f.push('valor');
    if (!A.ehLote(i) && i.tipo !== 'comercial' && !i.area) f.push('área');
    return f;
  }
  const valorTexto = (i) => i.finalidade === 'aluguel' ? `${A.reais(i.preco || 0)}/mês` : A.reais(i.preco || 0);
  const tempo = (min) => min < 60 ? `há ${min} min` : min < 1440 ? `há ${Math.round(min / 60)} h` : `há ${Math.round(min / 1440)} dia(s)`;

  // ---------- telas ----------
  function telaHoje() {
    const cont = contatos.filter((c) => doSetor(c.setor));
    const novos = cont.filter((c) => c.status === 'novo');
    const incompletos = meus().filter((i) => ['publicado', 'rascunho'].includes(i.situacao) && faltas(i).length);
    const combina = [];
    pedidos.filter((p) => doSetor(p.setor)).forEach((p) => {
      const lista = meus().filter((i) => i.situacao === 'publicado' && p.testa(i));
      if (lista.length) combina.push({ p, lista });
    });
    return `<h1>O que fazer hoje</h1>
      <p class="aviso-demo">Você está como <strong>${A.esc(eu.nome)}</strong> (${A.esc(P.resumoPerm(eu))}). ${P.tem('aluguel') && P.tem('venda') ? 'Vê aluguel e venda.' : P.tem('aluguel') ? 'Vê só o que é de aluguel.' : P.tem('venda') ? 'Vê só o que é de venda.' : 'Não cuida de imóveis.'} No sistema de verdade, essa trava fica no banco de dados.</p>
      <div class="grade-hoje">${P.blocoHoje ? P.blocoHoje() : ''}
        <section class="bloco"><h2>Contatos sem resposta <small>${novos.length}</small></h2>
          <ul class="lista-simples">${novos.map((c) => `<li><span><strong>${A.esc(c.nome)}</strong> · ${c.cod}<small>${A.esc(c.texto)}</small></span><span><span class="tempo">${tempo(c.min)}</span><br><button class="btn btn-destaque btn-p" data-responder="${A.esc(c.nome)}|${c.cod}">Responder</button></span></li>`).join('') || '<li class="vazio">Nenhum contato esperando.</li>'}</ul></section>
        <section class="bloco"><h2>Combina com pedidos de clientes <small>${combina.length}</small></h2>
          <ul class="lista-simples">${combina.map(({ p, lista }) => `<li><span><strong>${A.esc(p.nome)}</strong> pediu ${A.esc(p.resumo)}<small>Combina: ${lista.map((i) => i.cod).join(', ')}</small></span><button class="btn btn-escuro btn-p" data-avisar="${A.esc(p.nome)}|${lista.map((i) => i.cod).join(', ')}">Avisar</button></li>`).join('') || '<li class="vazio">Nenhum pedido combinando agora.</li>'}</ul></section>
        <section class="bloco"><h2>Imóveis com dados faltando <small>${incompletos.length}</small></h2>
          <p style="font-size:.88rem;color:var(--texto-2)">Sem isso, o imóvel não vai para o ZAP, o VivaReal e a OLX.</p>
          <ul class="lista-simples">${incompletos.slice(0, 6).map((i) => `<li><span><strong>${i.cod}</strong> ${A.esc(i.titulo || 'Sem título')}<small>Falta: ${faltas(i).join(', ')}</small></span><a class="btn btn-contorno btn-p" href="#editar/${i.cod}">Completar</a></li>`).join('') || '<li class="vazio">Tudo completo.</li>'}</ul></section>
        <section class="bloco"><h2>Parados há muito tempo <small>2</small></h2>
          <ul class="lista-simples">${meus().filter((i) => i.situacao === 'publicado').slice(-2).map((i, n) => `<li><span><strong>${i.cod}</strong> ${A.esc(i.titulo)}<small>${n ? 74 : 61} dias sem nenhum contato. Atualizar as fotos ou revisar o valor?</small></span><a class="btn btn-contorno btn-p" href="#editar/${i.cod}">Revisar</a></li>`).join('') || '<li class="vazio">Nada parado.</li>'}</ul></section>
      </div>`;
  }

  let filtroSit = 'todos', busca = '';
  function telaImoveis() {
    const lista = meus().filter((i) => (filtroSit === 'todos' || i.situacao === filtroSit)
      && (!busca || (i.cod + ' ' + i.titulo + ' ' + i.bairro).toLowerCase().includes(busca.toLowerCase())));
    const chip = (v, t) => `<label class="opcao"><input type="radio" name="sit" value="${v}"${filtroSit === v ? ' checked' : ''}><span>${t} (${v === 'todos' ? meus().length : meus().filter((i) => i.situacao === v).length})</span></label>`;
    return `<h1>Imóveis</h1>
      <div class="barra-ferramentas">
        <div class="opcoes" role="radiogroup" aria-label="Filtrar por situação">${chip('todos', 'Todos')}${Object.keys(nomesSituacao).map((k) => chip(k, nomesSituacao[k])).join('')}</div>
        <input type="search" id="busca-imovel" placeholder="Buscar por código, título ou bairro" aria-label="Buscar imóvel" value="${A.esc(busca)}">
      </div>
      <div id="lista-imoveis">${lista.map(linhaImovel).join('') || '<p class="vazio">Nenhum imóvel aqui.</p>'}</div>`;
  }
  function linhaImovel(i) {
    const f = faltas(i);
    const fechadoNome = i.finalidade === 'aluguel' ? 'Alugado' : 'Vendido';
    const b = (sit, t) => `<button type="button" data-situacao="${sit}" data-cod="${i.cod}" aria-pressed="${i.situacao === sit}">${t}</button>`;
    return `<article class="linha-imovel">
      ${A.foto(i, 0)}
      <div><h3>${A.esc(i.titulo || 'Sem título')}</h3>
        <p class="linha-meta" style="margin:0">${i.cod} · ${A.nomeTipo[i.tipo] || ''} · ${A.esc(i.bairro || 'sem bairro')} · ${valorTexto(i)}</p>
        ${f.length ? `<span class="selo selo-falta" title="Falta: ${A.esc(f.join(', '))}">Falta ${f.length} item(ns) para os portais</span>` : '<span class="selo selo-ok">✓ Pronto para os portais</span>'}
      </div>
      <div class="linha-direita">
        <div class="situacao" role="group" aria-label="Situação de ${i.cod}">${b('publicado', 'No site')}${b('reservado', 'Reservado')}${b('fechado', fechadoNome)}${b('pausado', 'Pausar')}</div>
        <div class="linha-acoes"><a class="btn btn-contorno btn-p" href="#editar/${i.cod}">Editar</a><button class="btn btn-contorno btn-p" type="button" data-duplicar="${i.cod}">Duplicar</button><button class="btn btn-contorno btn-p" type="button" data-divulgar="${i.cod}">Divulgar</button></div>
      </div>
    </article>`;
  }

  function telaContatos() {
    const cont = contatos.filter((c) => doSetor(c.setor));
    return `<h1>Contatos</h1>
      <p class="aviso-demo">Contatos do site e dos portais numa lista só, já separados por setor. O de aluguel vai para quem é de Aluguel; o de venda, para Vendas.</p>
      <div class="bloco" style="margin-top:1.25rem;overflow-x:auto"><table class="tabela"><thead><tr><th>Quem</th><th>Imóvel</th><th>Mensagem</th><th>Quando</th><th>Situação</th><th></th></tr></thead><tbody>
      ${cont.map((c, n) => `<tr><td><strong>${A.esc(c.nome)}</strong><br><small>${nomesSetor[c.setor]}</small></td><td>${c.cod}</td><td>${A.esc(c.texto)}</td><td>${tempo(c.min)}</td>
        <td><select data-status="${contatos.indexOf(c)}" aria-label="Situação do contato de ${A.esc(c.nome)}">${['novo', 'atendido', 'visitou', 'fechou', 'desistiu'].map((s) => `<option${s === c.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td>
        <td><button class="btn btn-destaque btn-p" data-responder="${A.esc(c.nome)}|${c.cod}">Responder</button></td></tr>`).join('')}
      </tbody></table></div>`;
  }

  // ---------- cadastro e edição ----------
  let rascunho = null;
  function novoCodigo(fin, tipo) {
    const pre = fin === 'aluguel' ? 'AL' : ['lote', 'lote-condominio', 'chacara'].includes(tipo) ? 'LT' : 'VD';
    const nums = imoveis.filter((i) => i.cod.startsWith(pre)).map((i) => +i.cod.split('-')[1]);
    return `${pre}-${Math.max(pre === 'AL' ? 100 : pre === 'VD' ? 200 : 300, ...nums) + 1}`;
  }
  function telaCadastro(cod) {
    const existente = cod && imoveis.find((i) => i.cod === cod);
    if (existente && !pode(existente)) return '<h1>Sem acesso</h1><p>Este imóvel é de outro setor. Só o administrador ou o setor dele pode editar.</p>';
    const fin = P.tem('aluguel') ? 'aluguel' : 'venda';
    rascunho = existente ? JSON.parse(JSON.stringify(existente))
      : { cod: '', finalidade: fin, tipo: fin === 'aluguel' ? 'apartamento' : 'casa', titulo: '', bairro: '', regiao: 'centro', cep: '', preco: 0, cond: 0, iptu: 0, area: 0, quartos: 0, suites: 0, vagas: 0, carac: [], fotos: [], descricao: '', pet: false, disponivel: 'agora', situacao: 'rascunho', tom: Math.floor(Math.random() * 8) };
    const r = rascunho;
    const opt = (lista, v) => lista.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('');
    const num = (n, rot, extra = '') => `<div class="campo"><label for="f-${n}">${rot}</label><input id="f-${n}" name="${n}" type="number" min="0" inputmode="numeric" value="${r[n] || ''}" ${extra}></div>`;
    const finalidades = [P.tem('aluguel') && ['aluguel', 'Alugar'], P.tem('venda') && ['venda', 'Vender']].filter(Boolean);
    return `<h1>${existente ? 'Editar ' + existente.cod : 'Cadastrar imóvel'}</h1>
      <p class="aviso-demo">Pensado para cadastrar no celular, dentro do imóvel. Faltou alguma coisa? Salve como rascunho e termine depois.</p>
      <form class="cadastro" id="form-cadastro" style="margin-top:1.25rem" novalidate>
        <div>
          <section class="cadastro-etapa"><h2><span>1</span>Tipo e finalidade</h2><div class="campos">
            <div class="campo"><label for="f-finalidade">Para</label><select id="f-finalidade" name="finalidade">${opt(finalidades, r.finalidade)}</select></div>
            <div class="campo"><label for="f-tipo">Tipo</label><select id="f-tipo" name="tipo">${opt(Object.entries(A.nomeTipo), r.tipo)}</select></div>
          </div></section>

          <section class="cadastro-etapa"><h2><span>2</span>Endereço</h2><div class="campos">
            <div class="campo"><label for="f-cep">CEP</label><input id="f-cep" name="cep" inputmode="numeric" autocomplete="postal-code" placeholder="74000-000" value="${A.esc(r.cep || '')}"><span class="ajuda">O CEP preenche o bairro.</span></div>
            <div class="campo"><label for="f-bairro">Bairro</label><input id="f-bairro" name="bairro" value="${A.esc(r.bairro || '')}"></div>
            <div class="campo"><label for="f-regiao">Região</label><select id="f-regiao" name="regiao">${opt(Object.entries(window.REGIOES).map(([k, v]) => [k, v.nome]), r.regiao)}</select></div>
            <div class="campo"><span class="ajuda" style="margin-top:1.6rem"></span><button type="button" class="btn btn-contorno btn-p" data-explicar="Estou no imóvel" data-explicar-texto="No celular, este botão usa o GPS para marcar o ponto do imóvel no mapa. No site, aparece só a localização aproximada.">Estou no imóvel (GPS)</button></div>
          </div></section>

          <section class="cadastro-etapa"><h2><span>3</span>Valores e números</h2><div class="campos">
            ${num('preco', r.finalidade === 'aluguel' ? 'Aluguel (R$/mês)' : 'Valor de venda (R$)')}
            ${num('cond', 'Condomínio (R$/mês)')}${num('iptu', 'IPTU (R$/mês)')}
            ${num('area', 'Área (m²)')}${num('terreno', 'Terreno (m²)')}
            ${num('quartos', 'Quartos')}${num('suites', 'Suítes')}${num('vagas', 'Vagas')}
            <div class="campo largo"><span style="font-weight:600;font-size:.92rem">O que tem</span><div class="opcoes">${Object.entries(A.nomeCarac).map(([k, t]) => `<label class="opcao"><input type="checkbox" name="carac" value="${k}"${r.carac.includes(k) ? ' checked' : ''}><span>${t}</span></label>`).join('')}
              <label class="opcao"><input type="checkbox" name="pet" value="1"${r.pet ? ' checked' : ''}><span>aceita pet</span></label></div></div>
          </div></section>

          <section class="cadastro-etapa"><h2><span>4</span>Título e descrição</h2><div class="campos">
            <div class="campo largo"><label for="f-titulo">Título do anúncio</label><input id="f-titulo" name="titulo" maxlength="100" value="${A.esc(r.titulo || '')}"><span class="contador-car" id="cont-titulo"></span></div>
            <div class="campo largo"><label for="f-descricao">Descrição</label><textarea id="f-descricao" name="descricao" maxlength="3000">${A.esc(r.descricao || '')}</textarea><span class="ajuda">No celular, dá para ditar pelo microfone do teclado.</span></div>
            <div class="largo"><button type="button" class="btn btn-escuro btn-p" id="sugerir">Sugerir título e descrição</button></div>
          </div></section>

          <section class="cadastro-etapa"><h2><span>5</span>Fotos</h2>
            <label class="envio-area" id="envio-area" for="f-fotos">
              <strong>Toque para escolher as fotos ou arraste aqui</strong>
              <span class="ajuda">Várias de uma vez, direto da câmera. O sistema reduz o tamanho sozinho. A primeira é a capa.</span>
              <input id="f-fotos" type="file" accept="image/*" multiple class="sr">
            </label>
            <div class="fotos-envio" id="fotos-envio"></div>
          </section>
        </div>

        <aside class="cadastro-lado" aria-label="Prévia e publicação">
          <div><p class="olho" style="margin-bottom:.5rem">Como fica no site</p><div id="previa"></div></div>
          <div class="bloco"><h2 style="font-size:1.1rem">Pronto para os portais?</h2><ul class="checklist" id="checklist"></ul></div>
          <div class="cadastro-botoes">
            <button type="button" class="btn btn-destaque" data-salvar="publicado">Publicar no site</button>
            <button type="button" class="btn btn-contorno" data-salvar="rascunho">Salvar rascunho</button>
          </div>
        </aside>
      </form>`;
  }
  function lerCadastro() {
    const f = $('#form-cadastro'); if (!f) return;
    const d = new FormData(f), r = rascunho;
    ['finalidade', 'tipo', 'cep', 'bairro', 'regiao', 'titulo', 'descricao'].forEach((k) => (r[k] = (d.get(k) || '').toString().trim()));
    ['preco', 'cond', 'iptu', 'area', 'terreno', 'quartos', 'suites', 'vagas'].forEach((k) => (r[k] = +d.get(k) || 0));
    r.carac = d.getAll('carac'); r.pet = !!d.get('pet');
    if (A.ehLote(r)) r.uso = r.uso || ['morar', 'investir'];
  }
  function atualizarCadastro() {
    lerCadastro();
    const r = rascunho;
    const ct = $('#cont-titulo'); const n = r.titulo.length;
    ct.textContent = `${n} de 10 a 100 letras`; ct.classList.toggle('ruim', n < 10);
    const previa = Object.assign({}, r, { cod: r.cod || 'NOVO', fotos: r.fotos.length ? r.fotos : [A.ehLote(r) ? 'lote' : 'fachada-casa'], titulo: r.titulo || 'Título do anúncio', bairro: r.bairro || 'Bairro' });
    $('#previa').innerHTML = A.card(previa);
    const f = faltas(r);
    const itens = ['título de 10 a 100 letras', 'descrição com 50 letras ou mais', 'pelo menos 5 fotos', 'CEP', 'bairro', 'valor'];
    $('#checklist').innerHTML = itens.map((t) => `<li class="${f.some((x) => x.startsWith(t.split(' (')[0])) ? '' : 'ok'}">${t}${t.startsWith('pelo') ? ` (tem ${r.fotos.length})` : ''}</li>`).join('');
    $('#fotos-envio').innerHTML = r.fotos.map((foto, k) => `<div class="foto-item${k === 0 ? ' capa' : ''}">
        <span class="foto">${A.imagem(foto, r.tom + k, '160px')}</span>${k === 0 ? '<span class="foto-capa">Capa</span>' : ''}
        ${r.escuras && r.escuras.includes(foto.slice(-40)) ? '<span class="foto-escura">Foto escura</span>' : ''}
        <div class="foto-botoes"><button type="button" data-mover="${k}|-1" aria-label="Mover a foto ${k + 1} para a esquerda">←</button><button type="button" data-capa="${k}" aria-label="Usar a foto ${k + 1} como capa">★</button><button type="button" data-mover="${k}|1" aria-label="Mover a foto ${k + 1} para a direita">→</button><button type="button" data-tirar-foto="${k}" aria-label="Tirar a foto ${k + 1}">✕</button></div></div>`).join('');
  }
  // Reduz a foto no próprio aparelho (no máximo 1000 px) e avisa se estiver escura.
  async function prepararFoto(arquivo) {
    const bmp = await createImageBitmap(arquivo);
    const esc = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * esc); c.height = Math.round(bmp.height * esc);
    const ctx = c.getContext('2d'); ctx.drawImage(bmp, 0, 0, c.width, c.height);
    const px = ctx.getImageData(0, 0, c.width, c.height).data; let soma = 0, n = 0;
    for (let k = 0; k < px.length; k += 400) { soma += px[k] * .3 + px[k + 1] * .59 + px[k + 2] * .11; n++; }
    let url = c.toDataURL('image/webp', .72); if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', .75);
    return { url, escura: soma / n < 70 };
  }
  async function receberFotos(arquivos) {
    for (const a of arquivos) {
      if (!a.type.startsWith('image/')) continue;
      try {
        const { url, escura } = await prepararFoto(a);
        rascunho.fotos.push(url);
        if (escura) (rascunho.escuras = rascunho.escuras || []).push(url.slice(-40));
      } catch { A.avisar('Não deu para ler uma das fotos.'); }
    }
    atualizarCadastro();
  }
  function sugerir() {
    lerCadastro();
    const r = rascunho, tipo = A.nomeTipo[r.tipo] || 'Imóvel';
    const partes = [];
    if (r.quartos) partes.push(`${r.quartos} ${r.quartos > 1 ? 'quartos' : 'quarto'}`);
    const destaque = r.carac.filter((c) => c !== 'suite').slice(0, 2).map((c) => A.nomeCarac[c]);
    $('#f-titulo').value = `${tipo}${partes.length ? ' de ' + partes.join('') : ''}${destaque.length ? ' com ' + destaque.join(' e ') : ''}${r.bairro ? ', ' + r.bairro : ''}`.slice(0, 100);
    $('#f-descricao').value = `${tipo}${r.area ? ` de ${r.area} m²` : ''}${r.bairro ? ` no ${r.bairro}` : ''}. ${r.quartos ? `São ${r.quartos} ${r.quartos > 1 ? 'quartos' : 'quarto'}${r.suites ? `, sendo ${r.suites} ${r.suites > 1 ? 'suítes' : 'suíte'}` : ''}` : ''}${r.vagas ? ` e ${r.vagas} ${r.vagas > 1 ? 'vagas' : 'vaga'} de garagem` : ''}. ${r.carac.length ? 'Tem ' + r.carac.map((c) => A.nomeCarac[c]).join(', ') + '.' : ''} ${r.finalidade === 'aluguel' && r.pet ? 'Aceita pet.' : ''}`.replace(/\s+/g, ' ').trim();
    A.avisar('Texto sugerido a partir dos campos. Revise antes de publicar.');
    atualizarCadastro();
  }
  function salvarCadastro(sit) {
    lerCadastro();
    const r = rascunho;
    if (sit === 'publicado') {
      const essenciais = [!r.titulo && 'título', !r.bairro && 'bairro', !r.preco && 'valor', !r.fotos.length && 'ao menos 1 foto'].filter(Boolean);
      if (essenciais.length) { A.explicar('Falta pouco para publicar', 'Preencha: ' + essenciais.join(', ') + '.'); return; }
    }
    r.situacao = sit;
    if (!r.cod) { r.cod = novoCodigo(r.finalidade, r.tipo); r.novo = true; imoveis.unshift(r); }
    else imoveis = imoveis.map((i) => (i.cod === r.cod ? r : i));
    if (!salvar()) return;
    A.avisar(sit === 'publicado' ? `${r.cod} publicado. Já aparece no site.` : `${r.cod} salvo como rascunho.`);
    location.hash = '#imoveis';
  }

  // ---------- rotas ----------
  function render() {
    let [rota, arg] = (location.hash.slice(1) || 'hoje').split('/');
    if (rota === 'usuarios') rota = 'equipe';
    const cuidaImoveis = P.tem('aluguel') || P.tem('venda');
    if (!cuidaImoveis && ['hoje', 'imoveis', 'novo', 'editar', 'contatos'].includes(rota)) rota = P.tem('equipe') ? 'equipe' : P.tem('agente') ? 'agente' : 'conversas';
    const telas = { hoje: telaHoje, imoveis: telaImoveis, novo: () => telaCadastro(), editar: () => telaCadastro(arg), contatos: telaContatos };
    const mod = P.telas[rota];
    if (mod) conteudo.innerHTML = mod.perm && !P.tem(mod.perm) ? `<h1>Sem acesso</h1><p>Esta tela é só para quem tem a permissão "${P.PERMISSOES[mod.perm][0]}". Peça ao administrador.</p>` : mod.tela(arg);
    else conteudo.innerHTML = (telas[rota] || telaHoje)();
    document.querySelectorAll('.painel-menu [data-rota]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.rota === rota || (rota === 'editar' && a.dataset.rota === 'imoveis')));
    document.querySelectorAll('.painel-menu [aria-current]').forEach((a) => a.setAttribute('aria-current', 'page'));
    $('#painel-menu').classList.remove('aberto');
    $('#n-contatos').textContent = contatos.filter((c) => doSetor(c.setor) && c.status === 'novo').length || '';
    if (rota === 'novo' || rota === 'editar') ligarCadastro();
    if (mod && mod.depois && (!mod.perm || P.tem(mod.perm))) mod.depois(arg);
    if (P.aoMudar) P.aoMudar();
    if (!(mod && mod.manterRolagem)) { conteudo.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  function ligarCadastro() {
    const f = $('#form-cadastro'); if (!f) return;
    f.addEventListener('input', atualizarCadastro);
    $('#sugerir').addEventListener('click', sugerir);
    $('#f-fotos').addEventListener('change', (e) => receberFotos(e.target.files));
    const area = $('#envio-area');
    ['dragover', 'dragenter'].forEach((ev) => area.addEventListener(ev, (e) => { e.preventDefault(); area.classList.add('sobre'); }));
    ['dragleave', 'drop'].forEach((ev) => area.addEventListener(ev, () => area.classList.remove('sobre')));
    area.addEventListener('drop', (e) => { e.preventDefault(); receberFotos(e.dataTransfer.files); });
    // CEP: busca o bairro no ViaCEP (serviço público gratuito).
    $('#f-cep').addEventListener('change', async (e) => {
      const cep = e.target.value.replace(/\D/g, '');
      if (cep.length !== 8) return;
      try {
        const r = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`)).json();
        if (r && !r.erro) { $('#f-bairro').value = r.bairro || $('#f-bairro').value; e.target.value = cep.replace(/(\d{5})(\d{3})/, '$1-$2'); A.avisar(`CEP de ${r.localidade}: bairro preenchido.`); atualizarCadastro(); }
      } catch { A.avisar('Sem internet para buscar o CEP. Preencha o bairro à mão.'); }
    });
    atualizarCadastro();
  }

  // ---------- cliques ----------
  document.addEventListener('click', (e) => {
    const t = e.target.closest('button, a'); if (!t) return;
    if (t.dataset.situacao) {
      const i = imoveis.find((x) => x.cod === t.dataset.cod); if (!i || !pode(i)) return;
      i.situacao = t.dataset.situacao; salvar(); render();
      if (i.situacao === 'fechado') A.explicar(i.finalidade === 'aluguel' ? 'Marcado como alugado' : 'Marcado como vendido', `${i.cod} saiu do site e, no sistema de verdade, sai também do ZAP, do VivaReal e da OLX na próxima leitura.\n\nFica guardado no histórico. Quer avisar os clientes que tinham interesse? No sistema de verdade, o painel abre a mensagem pronta para cada um.`);
      else A.avisar(`${i.cod}: ${nomesSituacao[i.situacao]}.`);
    }
    if (t.dataset.duplicar) {
      const o = imoveis.find((x) => x.cod === t.dataset.duplicar);
      const c = JSON.parse(JSON.stringify(o)); c.cod = novoCodigo(c.finalidade, c.tipo); c.situacao = 'rascunho'; c.titulo = c.titulo + ' (cópia)';
      imoveis.unshift(c); salvar(); A.avisar(`Cópia criada: ${c.cod}. Ajuste o que mudar.`); location.hash = '#editar/' + c.cod;
    }
    if (t.dataset.divulgar) A.explicar('Divulgar', 'No sistema de verdade, este botão gera uma imagem pronta para o story e o feed (foto, valor, bairro e logo) e um texto para os grupos de WhatsApp, com o link do imóvel.');
    if (t.dataset.responder) { const [nome, cod] = t.dataset.responder.split('|'); A.explicar('Responder no WhatsApp', `Abre o WhatsApp do corretor com a mensagem pronta:\n\n"Oi, ${nome}! Aqui é da Vértice Imóveis, sobre o imóvel ${cod}…"`); }
    if (t.dataset.avisar) { const [nome, cods] = t.dataset.avisar.split('|'); A.explicar('Avisar o cliente', `Abre o WhatsApp com a mensagem para ${nome}, com o link de ${cods}. Com a API oficial do WhatsApp (extra pago), o envio é automático.`); }
    if (t.dataset.salvar) salvarCadastro(t.dataset.salvar);
    if (t.dataset.capa !== undefined) { const k = +t.dataset.capa; rascunho.fotos.unshift(...rascunho.fotos.splice(k, 1)); atualizarCadastro(); }
    if (t.dataset.mover) { const [k, d] = t.dataset.mover.split('|').map(Number); const j = k + d; if (j >= 0 && j < rascunho.fotos.length) { [rascunho.fotos[k], rascunho.fotos[j]] = [rascunho.fotos[j], rascunho.fotos[k]]; atualizarCadastro(); } }
    if (t.dataset.tirarFoto !== undefined) { rascunho.fotos.splice(+t.dataset.tirarFoto, 1); atualizarCadastro(); }
  });
  document.addEventListener('change', (e) => {
    if (e.target.name === 'sit') { filtroSit = e.target.value; render(); }
    if (e.target.dataset.status !== undefined) { contatos[+e.target.dataset.status].status = e.target.value; A.avisar('Situação do contato atualizada.'); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'busca-imovel') { busca = e.target.value; $('#lista-imoveis').innerHTML = telaImoveis().split('<div id="lista-imoveis">')[1].replace(/<\/div>$/, ''); }
  });

  // ---------- entrar e sair ----------
  // Menu: cada item aparece só para quem tem a permissão; os módulos opcionais mostram "opcional" enquanto não contratados.
  function ajustarMenu() {
    const cuidaImoveis = P.tem('aluguel') || P.tem('venda');
    document.querySelectorAll('.painel-menu [data-imoveis]').forEach((el) => (el.hidden = !cuidaImoveis));
    document.querySelectorAll('.painel-menu [data-perm]').forEach((el) => (el.hidden = !P.tem(el.dataset.perm)));
    document.querySelectorAll('.painel-menu [data-modulo]').forEach((el) => el.classList.toggle('travado', !P.modulos[el.dataset.modulo]));
  }
  P.ajustarMenu = ajustarMenu;
  function listarEntrar() {
    $('#perfis-entrar').innerHTML = P.equipe.filter((u) => u.status === 'ativo').map((u, n) => `<label class="perfil"><input type="radio" name="quem" value="${A.esc(u.email)}"${n === 0 ? ' checked' : ''}><span><strong>${A.esc(u.nome)}</strong>${A.esc(P.resumoPerm(u))}</span></label>`).join('');
  }
  function mostrar() {
    if (P.mostrarConvite && location.hash.startsWith('#convite/')) { $('#tela-painel').hidden = true; $('#tela-entrar').hidden = true; P.mostrarConvite(location.hash.split('/')[1]); return; }
    if ($('#tela-convite')) $('#tela-convite').hidden = true;
    lerEu();
    const logado = !!eu;
    $('#tela-entrar').hidden = logado; $('#tela-painel').hidden = !logado;
    if (!logado) { listarEntrar(); return; }
    $('#quem-perfil').textContent = eu.nome;
    ajustarMenu();
    render();
  }
  P.mostrar = mostrar;
  P.render = () => render();
  $('#form-entrar').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = new FormData(e.target).get('quem');
    sessionStorage.setItem('vertice-eu', email);
    if (e.target.querySelector('.aceite input').checked) localStorage.setItem('vertice-eu', email); else localStorage.removeItem('vertice-eu');
    location.hash = '';
    mostrar();
  });
  P.sair = () => { eu = null; sessionStorage.removeItem('vertice-eu'); localStorage.removeItem('vertice-eu'); location.hash = ''; mostrar(); };
  $('#sair').addEventListener('click', P.sair);
  // Perfis antigos da demonstração (admin/vendas/aluguel) não valem mais.
  localStorage.removeItem('vertice-perfil'); sessionStorage.removeItem('vertice-perfil');
  $('#restaurar').addEventListener('click', () => {
    localStorage.removeItem(CHAVE); imoveis = window.IMOVEIS_BASE.map((i) => Object.assign({ situacao: 'publicado', cep: '74000-000' }, i));
    P.restaurarEquipe(); P.modulos = { agente: false }; P.salvarModulos();
    (P.restauradores || []).forEach((f) => f());
    A.avisar('Exemplo restaurado: imóveis, equipe, agente e conversas.');
    if (!P.equipe.some((u) => u.email === eu.email && u.status === 'ativo')) { P.sair(); return; }
    lerEu(); ajustarMenu(); render();
  });
  const mb = $('.painel-topo .menu-botao');
  mb.addEventListener('click', () => { const a = mb.getAttribute('aria-expanded') === 'true'; mb.setAttribute('aria-expanded', !a); $('#painel-menu').classList.toggle('aberto', !a); });
  window.addEventListener('hashchange', () => (location.hash.startsWith('#convite/') || !eu ? mostrar() : render()));
  // Os módulos (painel-equipe.js, painel-agente.js...) carregam depois deste arquivo: o painel abre quando todos chegaram.
  document.addEventListener('DOMContentLoaded', mostrar);
})();
