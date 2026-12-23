/* Painel · Agente de atendimento (módulo opcional, pago à parte)
   Enquanto a imobiliária não contrata, a tela mostra o que o módulo faz e fica travada.
   Contratado: escolhe a IA (Claude ou ChatGPT), liga o WhatsApp da imobiliária pela API oficial,
   e ajusta a triagem e as instruções. As regras de segurança são fixas e não desligam.
   Demonstração: não há campo de chave de API, para ninguém colar uma chave de verdade aqui.
   No sistema de verdade, a chave fica só no servidor (Edge Function), nunca no navegador. */
(() => {
  const A = window.ALP;
  const P = window.PAINEL;
  const $ = (s, el = document) => el.querySelector(s);
  const CHAVE = 'vertice-painel-agente';
  const BASE = {
    ia: '', conectadas: { claude: false, gpt: false }, whatsapp: false, ligado: false,
    triagem: { nome: true, finalidade: true, setor: true, valor: true, quartos: true, quando: true, codigo: true, visita: false },
    horario: 'Segunda a sexta, das 8h às 18h. Sábado, das 8h às 12h.',
    instrucoes: '',
    responsavel: { aluguel: 'aluguel@vertice.exemplo', vendas: 'vendas@vertice.exemplo' },
  };
  const copia = (o) => JSON.parse(JSON.stringify(o));
  let cfg = Object.assign(copia(BASE), P.ler(CHAVE, {}));
  const salvar = () => P.guardar(CHAVE, cfg);
  P.agente = () => cfg;
  (P.restauradores = P.restauradores || []).push(() => { cfg = copia(BASE); salvar(); });
  (P.aoRemover = P.aoRemover || []).push((email) => {
    Object.keys(cfg.responsavel).forEach((s) => { if (cfg.responsavel[s] === email) cfg.responsavel[s] = ''; });
    salvar();
  });

  const IAS = {
    claude: { nome: 'Claude', empresa: 'Anthropic', conta: 'console.anthropic.com' },
    gpt: { nome: 'ChatGPT', empresa: 'OpenAI', conta: 'platform.openai.com' },
  };
  const REGRAS = [
    ['Nunca inventar', 'Só fala de imóvel, valor, endereço e condição que estão no cadastro. Se não sabe, diz que vai confirmar com a equipe.'],
    ['Sempre consultar antes de responder', 'Busca no cadastro de imóveis e nas instruções da imobiliária a cada pergunta, mesmo que pareça óbvia.'],
    ['Fora do assunto, não responde', 'Assunto que não é imóvel da Vértice (jurídico, financiamento detalhado, reclamação, outro tema): avisa que vai chamar uma pessoa e passa a conversa para a equipe.'],
    ['Diz que é um assistente virtual', 'Na primeira mensagem, e sempre que perguntarem. Nunca finge ser corretor.'],
    ['Passa para uma pessoa quando pedem', 'Cliente pediu para falar com gente: passa na hora, sem insistir.'],
    ['Não promete nem negocia', 'Não dá desconto, não confirma reserva e não aceita proposta. Isso é com o corretor.'],
    ['Não pede dado sensível', 'Não pede CPF, documento, renda nem dado de cartão pelo WhatsApp.'],
    ['Avisa fora do horário', 'Fora do horário de atendimento, diz quando a equipe volta e deixa a conversa esperando.'],
  ];
  const TRIAGEM = {
    nome: 'Nome da pessoa', finalidade: 'Se quer alugar ou comprar', setor: 'Bairro ou setor de interesse', valor: 'Faixa de valor',
    quartos: 'Quantos quartos', quando: 'Para quando precisa', codigo: 'Código do imóvel, se veio do site ou de um anúncio', visita: 'Já sugerir horários de visita',
  };

  // Tela de módulo travado (também usada pelas Conversas).
  P.telaTravada = (titulo) => `<h1>${titulo}</h1>
    <section class="bloco travado-bloco" aria-labelledby="t-trava">
      <p class="selo selo-falta">Módulo opcional · não contratado</p>
      <h2 id="t-trava">Agente de atendimento no WhatsApp</h2>
      <p>Um assistente virtual atende o WhatsApp da imobiliária 24 horas: responde só com o que está cadastrado, faz a primeira triagem e passa a conversa para o corretor certo. A equipe responde pelo próprio painel, cada um nas suas conversas, e pode assumir e devolver ao agente quando quiser.</p>
      <ul class="lista-check">
        <li>Funciona com Claude (Anthropic) ou ChatGPT (OpenAI), na conta da própria imobiliária.</li>
        <li>WhatsApp oficial da Meta, no número da imobiliária.</li>
        <li>Regras fixas: nunca inventa, não negocia, fora do assunto chama uma pessoa.</li>
        <li>Conversas separadas por setor e por corretor, sem sair do painel.</li>
      </ul>
      <p class="linha-meta">Contratado à parte: implantação e mensalidade do módulo. O uso da IA é pago direto à Anthropic ou à OpenAI, e as mensagens do WhatsApp direto à Meta.</p>
      ${P.tem('equipe') ? '<button type="button" class="btn btn-escuro" id="simular-contrato">Simular módulo contratado (demonstração)</button>' : '<p class="aviso-demo">Para contratar, fale com o administrador da imobiliária.</p>'}
    </section>`;
  P.ligarTravada = () => {
    const b = $('#simular-contrato'); if (!b) return;
    b.addEventListener('click', () => { P.modulos.agente = true; P.salvarModulos(); P.ajustarMenu(); A.avisar('Módulo do agente liberado (demonstração).'); P.render(); });
  };

  function cartaoIA(k) {
    const ia = IAS[k]; const ok = cfg.conectadas[k];
    return `<div class="conexao${ok ? ' ok' : ''}">
      <div class="conexao-cabeca"><h3>${ia.nome} <small>${ia.empresa}</small></h3><span class="selo ${ok ? 'selo-ok' : 'selo-falta'}">${ok ? 'Conectado' : 'Não conectado'}</span></div>
      ${ok ? `<label class="aceite"><input type="radio" name="ia" value="${k}"${cfg.ia === k ? ' checked' : ''}> Usar ${ia.nome} para responder</label>
        <button type="button" class="btn btn-contorno btn-p" data-desconectar="${k}">Desconectar</button>`
      : `<details><summary class="btn btn-contorno btn-p">Conectar ${ia.nome}</summary>
        <ol class="passos">
          <li>A imobiliária cria uma conta de API em <strong>${ia.conta}</strong>, no nome dela, e cadastra o cartão da empresa. O uso é cobrado por mensagem, direto pela ${ia.empresa}.</li>
          <li>O TI gera uma chave nessa conta e cola aqui, uma vez só.</li>
          <li>A chave fica guardada no servidor, cifrada. Ninguém do painel vê a chave de novo, e dá para trocar ou cancelar a qualquer hora na conta da ${ia.empresa}.</li>
        </ol>
        <p class="linha-meta">A assinatura pessoal (Claude Pro, ChatGPT Plus) não serve: a ${ia.empresa} só libera o uso em outro sistema pela conta de API.</p>
        <button type="button" class="btn btn-destaque btn-p" data-conectar="${k}">Simular conexão (demonstração)</button>
      </details>`}
    </div>`;
  }

  function pessoasDoSetor(setor) {
    const perm = setor === 'vendas' ? 'venda' : 'aluguel';
    return P.equipe.filter((u) => u.status === 'ativo' && u.perm[perm] && u.perm.conversas);
  }

  function tela() {
    if (!P.modulos.agente) return P.telaTravada('Agente de atendimento');
    const pronto = cfg.ia && cfg.conectadas[cfg.ia] && cfg.whatsapp;
    return `<h1>Agente de atendimento</h1>
      <div class="agente-estado ${cfg.ligado ? 'ligado' : ''}" role="status">
        <div><strong>${cfg.ligado ? 'O agente está atendendo' : 'O agente está desligado'}</strong>
          <span>${cfg.ligado ? `Responde pelo WhatsApp com ${IAS[cfg.ia].nome}. A equipe pode assumir qualquer conversa.` : pronto ? 'Tudo conectado. Pode ligar quando quiser.' : 'Para ligar, conecte uma IA e o WhatsApp (passos 1 e 2).'}</span></div>
        <button type="button" class="btn ${cfg.ligado ? 'btn-contorno' : 'btn-destaque'}" id="ligar-agente"${pronto ? '' : ' disabled'} aria-pressed="${cfg.ligado}">${cfg.ligado ? 'Desligar o agente' : 'Ligar o agente'}</button>
      </div>
      <form id="form-agente" class="agente">
        <section class="cadastro-etapa"><h2><span>1</span>Inteligência artificial</h2>
          <p class="linha-meta">Escolha a IA que vai escrever as respostas. Dá para conectar as duas e trocar depois.</p>
          <div class="conexoes">${cartaoIA('claude')}${cartaoIA('gpt')}</div>
        </section>
        <section class="cadastro-etapa"><h2><span>2</span>WhatsApp da imobiliária</h2>
          <div class="conexao${cfg.whatsapp ? ' ok' : ''}">
            <div class="conexao-cabeca"><h3>(62) 90000-0000 <small>número fictício</small></h3><span class="selo ${cfg.whatsapp ? 'selo-ok' : 'selo-falta'}">${cfg.whatsapp ? 'Conectado' : 'Não conectado'}</span></div>
            ${cfg.whatsapp ? '<button type="button" class="btn btn-contorno btn-p" id="whats-desligar">Desconectar</button>' : `<details><summary class="btn btn-contorno btn-p">Conectar o WhatsApp</summary>
              <ol class="passos">
                <li>Conta da imobiliária no Gerenciador de Negócios da Meta, com a empresa verificada.</li>
                <li>O número da imobiliária entra na API oficial do WhatsApp (WhatsApp Business Platform). A gente cuida dessa parte com o TI.</li>
                <li>A Meta cobra direto da imobiliária pelas mensagens que a empresa começa (avisos, lembretes). Responder quem chamou, dentro de 24 horas, hoje não é cobrado.</li>
              </ol>
              <p class="linha-meta">Nada de aplicativo pirata ou WhatsApp Web automatizado: isso faz a Meta bloquear o número.</p>
              <button type="button" class="btn btn-destaque btn-p" id="whats-conectar">Simular conexão (demonstração)</button></details>`}
          </div>
        </section>
        <section class="cadastro-etapa"><h2><span>3</span>Regras que o agente sempre segue</h2>
          <p class="linha-meta">Vêm prontas e não dá para desligar. É o que protege a imobiliária.</p>
          <ul class="regras">${REGRAS.map(([t, d]) => `<li><strong>${t}</strong><small>${d}</small></li>`).join('')}</ul>
        </section>
        <section class="cadastro-etapa"><h2><span>4</span>Primeira triagem</h2>
          <p class="linha-meta">O que o agente pergunta antes de passar para o corretor. Ele não pergunta de novo o que o cliente já contou.</p>
          <fieldset class="perms"><legend class="visualmente-oculto">Perguntas da triagem</legend>${Object.entries(TRIAGEM).map(([k, t]) => `<label class="aceite"><input type="checkbox" name="triagem" value="${k}"${cfg.triagem[k] ? ' checked' : ''}> ${t}</label>`).join('')}</fieldset>
          <h3 class="subtitulo">Quem recebe depois da triagem</h3>
          <div class="campos">${['aluguel', 'vendas'].map((s) => `<div class="campo"><label for="resp-${s}">${s === 'aluguel' ? 'Aluguel' : 'Venda e lotes'}</label>
            <select id="resp-${s}" name="resp-${s}"><option value="">Quem pegar primeiro no setor</option>${pessoasDoSetor(s).map((u) => `<option value="${A.esc(u.email)}"${cfg.responsavel[s] === u.email ? ' selected' : ''}>${A.esc(u.nome)}</option>`).join('')}</select></div>`).join('')}</div>
        </section>
        <section class="cadastro-etapa"><h2><span>5</span>Instruções da imobiliária</h2>
          <div class="campo"><label for="horario">Horário de atendimento da equipe</label><input id="horario" name="horario" maxlength="140" value="${A.esc(cfg.horario)}"></div>
          <div class="campo"><label for="instrucoes">O que mais o agente precisa saber</label>
            <textarea id="instrucoes" name="instrucoes" maxlength="1500" placeholder="Ex.: Visitas só com hora marcada. Aluguel com seguro-fiança ou caução de 3 meses. Não trabalhamos com imóvel fora de Goiânia.">${A.esc(cfg.instrucoes)}</textarea>
            <small class="contador-car" id="n-instrucoes">${cfg.instrucoes.length}/1500</small></div>
          <p class="linha-meta">Essas instruções nunca passam por cima das regras do passo 3.</p>
        </section>
        <div class="agente-salvar"><button class="btn btn-destaque" type="submit">Salvar configuração</button>
          <button type="button" class="painel-link" id="retravar">Voltar a travar o módulo (demonstração)</button></div>
      </form>`;
  }

  function depois() {
    if (!P.modulos.agente) { P.ligarTravada(); return; }
    const f = $('#form-agente');
    // Guarda o que já foi digitado antes de redesenhar a tela (conectar, ligar...).
    const lerForm = () => {
      Object.keys(TRIAGEM).forEach((k) => (cfg.triagem[k] = !!f.querySelector(`input[name=triagem][value=${k}]`).checked));
      cfg.responsavel = { aluguel: f['resp-aluguel'].value, vendas: f['resp-vendas'].value };
      cfg.horario = f.horario.value.trim();
      cfg.instrucoes = f.instrucoes.value.trim();
    };
    const recarregar = (msg) => { lerForm(); salvar(); A.avisar(msg); P.render(); };
    f.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.conectar) { const k = b.dataset.conectar; cfg.conectadas[k] = true; if (!cfg.ia) cfg.ia = k; recarregar(`${IAS[k].nome} conectado (demonstração).`); }
      if (b.dataset.desconectar) {
        const k = b.dataset.desconectar; cfg.conectadas[k] = false;
        if (cfg.ia === k) cfg.ia = Object.keys(IAS).find((x) => cfg.conectadas[x]) || '';
        if (!cfg.ia) cfg.ligado = false;
        recarregar(`${IAS[k].nome} desconectado.`);
      }
      if (b.id === 'whats-conectar') { cfg.whatsapp = true; recarregar('WhatsApp conectado (demonstração).'); }
      if (b.id === 'whats-desligar') { cfg.whatsapp = false; cfg.ligado = false; recarregar('WhatsApp desconectado. O agente parou.'); }
      if (b.id === 'retravar') { P.modulos.agente = false; P.salvarModulos(); P.ajustarMenu(); A.avisar('Módulo travado de novo.'); P.render(); }
    });
    f.addEventListener('change', (e) => { if (e.target.name === 'ia') { cfg.ia = e.target.value; recarregar(`Agora quem responde é o ${IAS[cfg.ia].nome}.`); } });
    f.addEventListener('input', (e) => { if (e.target.id === 'instrucoes') $('#n-instrucoes').textContent = `${e.target.value.length}/1500`; });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      lerForm(); salvar(); A.avisar('Configuração do agente salva.');
    });
    $('#ligar-agente').addEventListener('click', () => { cfg.ligado = !cfg.ligado; recarregar(cfg.ligado ? 'Agente ligado: ele já responde o WhatsApp (demonstração).' : 'Agente desligado: as conversas novas ficam esperando a equipe.'); });
  }

  P.telas.agente = { perm: 'agente', tela, depois };
})();
