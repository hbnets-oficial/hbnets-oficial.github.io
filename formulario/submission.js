(function () {
  'use strict';
  var endpoint = 'https://script.google.com/macros/s/AKfycbyByjxKklSsaPKP6oUs48wYymjz4cosl7D20hw2caYxykwcvoQouHnY6wK001JXmwA/exec';
  var plans = {"Combo 700 Mega TV + Premiere": {"id": "700-tv", "name": "Combo 700 Mega TV + Premiere", "speed": "700", "type": "tv", "price": "154,99"}, "Combo 700 Mega Stream": {"id": "700-app", "name": "Combo 700 Mega Streaming", "speed": "700", "type": "app", "price": "144,99"}, "Combo 700 Mega Premiere": {"id": "700-premier", "name": "Combo 700 Mega Premiere", "speed": "700", "type": "premier", "price": "139,99"}, "Combo 700 Mega Stream + Premiere": {"id": "700-apps-premier", "name": "Combo 700 Mega Streaming + Premiere", "speed": "700", "type": "apps-premier", "price": "174,99"}, "Combo 700 Mega Stream + TV": {"id": "700-apps-tv", "name": "Combo 700 Mega Streaming + TV", "speed": "700", "type": "apps-tv", "price": "194,99"}, "Internet 50 Mega": {"id": "50-internet", "name": "Internet 50 Mega", "speed": "50", "type": "internet", "price": "64,99"}, "Internet 150 Mega": {"id": "150-internet", "name": "Internet 150 Mega", "speed": "150", "type": "internet", "price": "84,99"}, "Internet 250 Mega": {"id": "250-internet", "name": "Internet 250 Mega", "speed": "250", "type": "internet", "price": "104,99"}, "Internet 350 Mega": {"id": "350-internet", "name": "Internet 350 Mega", "speed": "350", "type": "internet", "price": "124,99"}, "Internet 650 Mega": {"id": "650-internet", "name": "Internet 650 Mega", "speed": "650", "type": "internet", "price": "164,99"}};
  // Tempo mínimo de preenchimento, em segundos. Só as telas de transição já
  // passam disso, então quem preenche de verdade nunca é barrado.
  var MIN_FILL_SECONDS = 15;
  // O script atual aceita só estes nomes de streaming.
  var streamingNames = {'SKY+ Light com Amazon Prime': 'Prime Video', 'UNIVERSAL+': 'Universal+'};
  var attempt = null;
  function text(value) { return String(value || '').trim(); }
  function payload(values) {
    var plan = plans[values.plano];
    if (!plan) throw new Error('Escolha um plano antes de enviar.');
    var company = Boolean(values.cnpj);
    var needsApp = /^(app|apps-premier|apps-tv)$/.test(plan.type);
    var app = needsApp ? text(values.aplicativo) : '';
    app = streamingNames[app] || app;
    if (needsApp && !app) throw new Error('Escolha seu streaming antes de enviar.');
    var noCep = !text(values.cep);
    return {
      schema_version: 2, nome: text(values.nome_completo), doc_tipo: company ? 'cnpj' : 'cpf',
      cpf: text(company ? values.cnpj : values.cpf).replace(/\D/g, ''), rg: company ? '' : text(values.rg),
      genero: company ? '' : ({feminino:'Feminino',masculino:'Masculino','nao-informar':'Prefiro não dizer'}[values.genero] || ''),
      data_nascimento: company ? '' : text(values.data_nascimento), icms: company ? ({sim:'Sim',nao:'Não'}[values.contribuinte_icms] || '') : '',
      endereco: [
        [text(values.rua), text(values.numero)].filter(Boolean).join(', '),
        text(values.complemento) || 'Sem complemento'
      ].concat(noCep ? [text(values.bairro), text(values.cidade_uf)].filter(Boolean) : []).concat([
        text(values.cep) || 'CEP não informado'
      ]).join(' | '),
      cep: text(values.cep), rua: text(values.rua), numero: text(values.numero), complemento: text(values.complemento),
      referencia: text(values.ponto_referencia) || 'Não informado', comodos: text(values.quantidade_comodos),
      telefone: [text(values.telefone_contato),text(values.telefone_adicional)].filter(Boolean).join(' | '),
      telefone_1: text(values.telefone_contato), telefone_2: text(values.telefone_adicional), email: text(values.email),
      plano: plan.name + (app ? ' | ' + app : ''), plano_id: plan.id, plano_base: plan.name,
      velocidade: plan.speed, valor_mensal: plan.price, streaming: app,
      tv: /^(tv|apps-tv)$/.test(plan.type) ? '99 canais Watch + Premiere' : plan.type === 'apps-premier' ? '35 canais com Premiere' : plan.type === 'premier' ? '35 canais com Premiere' : '',
      vencimento: text(values.vencimento), nome_wifi: text(values.wifi_ssid), senha_wifi: text(values.wifi_password),
      origem: text(values.origem_contato), aceite_contrato: text(values.aceite_contrato_comodato)
    };
  }
  function fillSeconds() {
    var page = document.querySelector('[data-form-page]');
    var startedAt = Number(page && page.dataset.formStartedAt);
    return startedAt ? Math.max(0, Math.round((Date.now() - startedAt) / 1000)) : 0;
  }
  function transport(data) {
    return new Promise(function (resolve, reject) {
      var iframe = document.createElement('iframe'), form = document.createElement('form');
      var nonce = crypto.randomUUID();
      iframe.name = 'hb_submit_' + nonce; iframe.hidden = true; iframe.title = 'Envio da solicitação';
      form.method = 'POST'; form.action = endpoint; form.target = iframe.name; form.hidden = true; form.acceptCharset = 'UTF-8';
      var timer = setTimeout(function () { finish(new Error('Não foi possível confirmar o envio. Seus dados foram mantidos. Tente novamente.')); }, 60000);
      function finish(error, result) {
        clearTimeout(timer); window.removeEventListener('message', receive); iframe.remove(); form.remove();
        error ? reject(error) : resolve(result);
      }
      function receive(event) {
        if (!/^https:\/\/([a-z0-9-]+[-.])?script\.googleusercontent\.com$/.test(event.origin) && event.origin !== 'https://script.google.com') return;
        var message = event.data;
        if (!message || message.type !== 'hb-form-result' || message.nonce !== nonce || message.submission_id !== data.submission_id) return;
        if (message.status !== 'ok' || !Number.isInteger(message.linha) || message.linha < 2) { finish(new Error(message.message || 'A planilha não confirmou o salvamento.')); return; }
        finish(null, message);
      }
      Object.entries({payload:JSON.stringify(data),response_mode:'postMessage',client_origin:location.origin,nonce:nonce}).forEach(function (entry) {
        var input = document.createElement('input'); input.type = 'hidden'; input.name = entry[0]; input.value = entry[1]; form.appendChild(input);
      });
      window.addEventListener('message', receive); document.body.append(iframe, form); form.submit();
    });
  }
  window.HBFormSubmission = {
    buildPayload: payload,
    submit: async function (values, options) {
      if (!endpoint) throw new Error('O envio está aguardando a implantação do Google Sheets.');
      var data = payload(values), signature = JSON.stringify(data);
      // Campo armadilha preenchido ou envio rápido demais: é robô, nada é enviado.
      var trap = document.querySelector('[data-form-honeypot]');
      if (text(values.campo_armadilha) || (trap && trap.value) || fillSeconds() < MIN_FILL_SECONDS) throw new Error('Envio bloqueado pela proteção contra robôs.');
      // O mesmo pedido reaproveita o identificador e o tempo, para a planilha reconhecer a repetição.
      if (!attempt || attempt.signature !== signature) attempt = {signature:signature, id:crypto.randomUUID(), seconds:fillSeconds()};
      data.submission_id = attempt.id;
      // Campos novos de proteção. O script atual ignora campos que não conhece.
      data.campo_armadilha = '';
      data.tempo_preenchimento_s = String(attempt.seconds);
      var token = text(options && options.turnstileToken);
      if (token) {
        // Cada campo do script aceita até 1500 caracteres; o código pode ter até 2048.
        data.cf_turnstile_token = token.slice(0, 1400);
        if (token.length > 1400) data.cf_turnstile_token_2 = token.slice(1400);
      }
      return transport(data);
    }
  };
})();
