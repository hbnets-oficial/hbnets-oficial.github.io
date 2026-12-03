(function () {
  'use strict';
  var endpoint = 'https://script.google.com/macros/s/AKfycbyByjxKklSsaPKP6oUs48wYymjz4cosl7D20hw2caYxykwcvoQouHnY6wK001JXmwA/exec';
  var plans = {"Combo 250 Mega TV + Premiere": {"id": "250-tv", "name": "Combo 250 Mega TV + Premiere", "speed": "250", "type": "tv", "price": "154,99"}, "Combo 250 Mega Stream": {"id": "250-app", "name": "Combo 250 Mega Streaming", "speed": "250", "type": "app", "price": "144,99"}, "Combo 250 Mega Premiere": {"id": "250-premier", "name": "Combo 250 Mega Premiere", "speed": "250", "type": "premier", "price": "139,99"}, "Combo 250 Mega Stream + Premiere": {"id": "250-apps-premier", "name": "Combo 250 Mega Streaming + Premiere", "speed": "250", "type": "apps-premier", "price": "174,99"}, "Combo 250 Mega Stream + TV": {"id": "250-apps-tv", "name": "Combo 250 Mega Streaming + TV", "speed": "250", "type": "apps-tv", "price": "194,99"}, "Combo 350 Mega TV + Premiere": {"id": "350-tv", "name": "Combo 350 Mega TV + Premiere", "speed": "350", "type": "tv", "price": "174,99"}, "Combo 350 Mega Stream": {"id": "350-app", "name": "Combo 350 Mega Streaming", "speed": "350", "type": "app", "price": "164,99"}, "Combo 350 Mega Premiere": {"id": "350-premier", "name": "Combo 350 Mega Premiere", "speed": "350", "type": "premier", "price": "159,99"}, "Combo 350 Mega Stream + Premiere": {"id": "350-apps-premier", "name": "Combo 350 Mega Streaming + Premiere", "speed": "350", "type": "apps-premier", "price": "194,99"}, "Combo 350 Mega Stream + TV": {"id": "350-apps-tv", "name": "Combo 350 Mega Streaming + TV", "speed": "350", "type": "apps-tv", "price": "214,99"}, "Combo 650 Mega TV + Premiere": {"id": "650-tv", "name": "Combo 650 Mega TV + Premiere", "speed": "650", "type": "tv", "price": "184,99"}, "Combo 650 Mega Stream": {"id": "650-app", "name": "Combo 650 Mega Streaming", "speed": "650", "type": "app", "price": "174,99"}, "Combo 650 Mega Premiere": {"id": "650-premier", "name": "Combo 650 Mega Premiere", "speed": "650", "type": "premier", "price": "169,99"}, "Combo 650 Mega Stream + Premiere": {"id": "650-apps-premier", "name": "Combo 650 Mega Streaming + Premiere", "speed": "650", "type": "apps-premier", "price": "204,99"}, "Combo 650 Mega Stream + TV": {"id": "650-apps-tv", "name": "Combo 650 Mega Streaming + TV", "speed": "650", "type": "apps-tv", "price": "224,99"}, "Internet 50 Mega": {"id": "50-internet", "name": "Internet 50 Mega", "speed": "50", "type": "internet", "price": "64,99"}, "Internet 150 Mega": {"id": "150-internet", "name": "Internet 150 Mega", "speed": "150", "type": "internet", "price": "84,99"}, "Internet 250 Mega": {"id": "250-internet", "name": "Internet 250 Mega", "speed": "250", "type": "internet", "price": "104,99"}, "Internet 350 Mega": {"id": "350-internet", "name": "Internet 350 Mega", "speed": "350", "type": "internet", "price": "124,99"}, "Internet 650 Mega": {"id": "650-internet", "name": "Internet 650 Mega", "speed": "650", "type": "internet", "price": "164,99"}};
  var attempt = null;
  function text(value) { return String(value || '').trim(); }
  function payload(values) {
    var plan = plans[values.plano];
    if (!plan) throw new Error('Escolha um plano antes de enviar.');
    var company = Boolean(values.cnpj);
    var app = /^(app|apps-premier|apps-tv)$/.test(plan.type) ? text(values.aplicativo) : '';
    if (/^(app|apps-premier|apps-tv)$/.test(plan.type) && !app) throw new Error('Escolha seu streaming antes de enviar.');
    return {
      schema_version: 2, nome: text(values.nome_completo), doc_tipo: company ? 'cnpj' : 'cpf',
      cpf: text(company ? values.cnpj : values.cpf).replace(/\D/g, ''), rg: company ? '' : text(values.rg),
      genero: company ? '' : ({feminino:'Feminino',masculino:'Masculino','nao-informar':'Prefiro não dizer'}[values.genero] || ''),
      data_nascimento: company ? '' : text(values.data_nascimento), icms: company ? ({sim:'Sim',nao:'Não'}[values.contribuinte_icms] || '') : '',
      endereco: [
        [text(values.rua), text(values.numero)].filter(Boolean).join(', '),
        text(values.complemento) || 'Sem complemento',
        text(values.cep) || 'CEP não informado'
      ].join(' | '),
      cep: text(values.cep), rua: text(values.rua), numero: text(values.numero), complemento: text(values.complemento),
      referencia: text(values.ponto_referencia) || 'Não informado', comodos: text(values.quantidade_comodos),
      telefone: [text(values.telefone_contato),text(values.telefone_adicional)].filter(Boolean).join(' | '),
      telefone_1: text(values.telefone_contato), telefone_2: text(values.telefone_adicional), email: text(values.email),
      plano: plan.name + (app ? ' | ' + app : ''), plano_id: plan.id, plano_base: plan.name,
      velocidade: plan.speed, valor_mensal: plan.price, streaming: app,
      tv: /^(tv|apps-tv)$/.test(plan.type) ? '99 canais Watch + Premiere' : plan.type === 'apps-premier' ? '34 canais com Premiere' : plan.type === 'premier' ? '34 canais com Premiere' : '',
      vencimento: text(values.vencimento), nome_wifi: text(values.wifi_ssid), senha_wifi: text(values.wifi_password),
      origem: text(values.origem_contato), aceite_contrato: text(values.aceite_contrato_comodato)
    };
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
    submit: async function (values) {
      if (!endpoint) throw new Error('O envio está aguardando a implantação do Google Sheets.');
      var data = payload(values), signature = JSON.stringify(data);
      if (!attempt || attempt.signature !== signature) attempt = {signature:signature, id:crypto.randomUUID()};
      data.submission_id = attempt.id;
      return transport(data);
    }
  };
})();
