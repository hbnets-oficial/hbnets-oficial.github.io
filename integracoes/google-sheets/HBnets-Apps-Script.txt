const SHEET_FICHA = '🗂️FICHA CADASTRAL';
const SHEET_FORM_OLD = 'RESPOSTA AO FORMULARIO 1';
const CACHE_KEY_FORM = 'sets_formulario_antigo';
const COR_AMARELO = '#ffe599';
const COR_VERMELHO = '#ea9999';
const COR_BRANCO = '#ffffff';
const NUM_COLUNAS = 23;
const RECEITA_CPF_URL = 'https://servicos.receita.fazenda.gov.br/servicos/cpf/consultasituacao/ConsultaPublica.asp';

const CAMPOS_CONFIG = [
  { key: 'nome', iHist: 1, colCor: 2 },
  { key: 'cpf', iHist: 2, colCor: 3 },
  { key: 'rg', iHist: 5, colCor: 6 },
  { key: 'telefone', iHist: 10, colCor: 11 },
  { key: 'email', iHist: 11, colCor: 12 },
  { key: 'nome_wifi', iHist: 14, colCor: 15 },
  { key: 'senha_wifi', iHist: 15, colCor: 16 }
];

const PLANOS_HBNETS = {"700-tv": {"id": "700-tv", "name": "Combo 700 Mega TV + Premiere", "speed": "700", "type": "tv", "price": "154,99"}, "700-app": {"id": "700-app", "name": "Combo 700 Mega Streaming", "speed": "700", "type": "app", "price": "144,99"}, "700-premier": {"id": "700-premier", "name": "Combo 700 Mega Premiere", "speed": "700", "type": "premier", "price": "139,99"}, "700-apps-premier": {"id": "700-apps-premier", "name": "Combo 700 Mega Streaming + Premiere", "speed": "700", "type": "apps-premier", "price": "174,99"}, "700-apps-tv": {"id": "700-apps-tv", "name": "Combo 700 Mega Streaming + TV", "speed": "700", "type": "apps-tv", "price": "194,99"}, "100-internet": {"id": "100-internet", "name": "Internet 100 Mega", "speed": "100", "type": "internet", "price": "69,99"}, "200-internet": {"id": "200-internet", "name": "Internet 200 Mega", "speed": "200", "type": "internet", "price": "89,99"}, "300-internet": {"id": "300-internet", "name": "Internet 300 Mega", "speed": "300", "type": "internet", "price": "109,99"}, "600-internet": {"id": "600-internet", "name": "Internet 600 Mega", "speed": "600", "type": "internet", "price": "129,99"}};
// Combos antigos (250, 350 e 650 Mega) e planos só de internet antigos (50 a 650 Mega), fora do site desde
// dezembro de 2026. Ficam aqui só para não perder o
// pedido de quem estava com o formulário antigo aberto na hora da troca. Podem ser apagados depois.
const COMBOS_ANTIGOS = {"250-tv": {"id": "250-tv", "name": "Combo 250 Mega TV + Premiere", "speed": "250", "type": "tv", "price": "154,99"}, "250-app": {"id": "250-app", "name": "Combo 250 Mega Streaming", "speed": "250", "type": "app", "price": "144,99"}, "250-premier": {"id": "250-premier", "name": "Combo 250 Mega Premiere", "speed": "250", "type": "premier", "price": "139,99"}, "250-apps-premier": {"id": "250-apps-premier", "name": "Combo 250 Mega Streaming + Premiere", "speed": "250", "type": "apps-premier", "price": "174,99"}, "250-apps-tv": {"id": "250-apps-tv", "name": "Combo 250 Mega Streaming + TV", "speed": "250", "type": "apps-tv", "price": "194,99"}, "350-tv": {"id": "350-tv", "name": "Combo 350 Mega TV + Premiere", "speed": "350", "type": "tv", "price": "174,99"}, "350-app": {"id": "350-app", "name": "Combo 350 Mega Streaming", "speed": "350", "type": "app", "price": "164,99"}, "350-premier": {"id": "350-premier", "name": "Combo 350 Mega Premiere", "speed": "350", "type": "premier", "price": "159,99"}, "350-apps-premier": {"id": "350-apps-premier", "name": "Combo 350 Mega Streaming + Premiere", "speed": "350", "type": "apps-premier", "price": "194,99"}, "350-apps-tv": {"id": "350-apps-tv", "name": "Combo 350 Mega Streaming + TV", "speed": "350", "type": "apps-tv", "price": "214,99"}, "650-tv": {"id": "650-tv", "name": "Combo 650 Mega TV + Premiere", "speed": "650", "type": "tv", "price": "184,99"}, "650-app": {"id": "650-app", "name": "Combo 650 Mega Streaming", "speed": "650", "type": "app", "price": "174,99"}, "650-premier": {"id": "650-premier", "name": "Combo 650 Mega Premiere", "speed": "650", "type": "premier", "price": "169,99"}, "650-apps-premier": {"id": "650-apps-premier", "name": "Combo 650 Mega Streaming + Premiere", "speed": "650", "type": "apps-premier", "price": "204,99"}, "650-apps-tv": {"id": "650-apps-tv", "name": "Combo 650 Mega Streaming + TV", "speed": "650", "type": "apps-tv", "price": "224,99"}, "50-internet": {"id": "50-internet", "name": "Internet 50 Mega", "speed": "50", "type": "internet", "price": "64,99"}, "150-internet": {"id": "150-internet", "name": "Internet 150 Mega", "speed": "150", "type": "internet", "price": "84,99"}, "250-internet": {"id": "250-internet", "name": "Internet 250 Mega", "speed": "250", "type": "internet", "price": "104,99"}, "350-internet": {"id": "350-internet", "name": "Internet 350 Mega", "speed": "350", "type": "internet", "price": "124,99"}, "650-internet": {"id": "650-internet", "name": "Internet 650 Mega", "speed": "650", "type": "internet", "price": "164,99"}};
const HBNETS_EXTRA_HEADERS = ['ID de envio', 'Hash de envio', 'Plano ID', 'Plano base', 'Streaming', 'TV', 'Valor mensal', 'CEP', 'Rua', 'Número', 'Complemento', 'Telefone adicional', 'Aceite do contrato'];

const HBNETS_ENVIO_PREFIX = 'HB_ENVIO_';

// Proteção contra robôs. Estes campos chegam do site, mas não vão para a planilha.
const CAMPOS_ANTIROBO_HBNETS = ['campo_armadilha', 'tempo_preenchimento_s', 'cf_turnstile_token', 'cf_turnstile_token_2'];
// Ninguém preenche o formulário de verdade em menos tempo que isso (em segundos).
const TEMPO_MINIMO_PREENCHIMENTO_S = 15;
// Limite de pedidos novos aceitos por janela de tempo, somando todos os visitantes.
const LIMITE_ENVIOS_POR_JANELA = 30;
const JANELA_LIMITE_ENVIOS_S = 600;
// A chave secreta do Cloudflare Turnstile fica em Propriedades do script, com o nome
// TURNSTILE_SECRET. Sem ela, a verificação do Turnstile fica desligada.
const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

// Endereços de onde o formulário pode ser enviado.
// Ao mudar o site de endereço, adicione o novo aqui (e só remova o antigo depois da migração).
const ORIGENS_PERMITIDAS = [
  'https://hbnets.com.br',
  'https://www.hbnets.com.br',
  'https://hbnets-site.lucaacsd.chatgpt.site',
  'https://hbnets-formulario.com',
  'https://www.hbnets-formulario.com'
];
function configurarIntegracaoHBnets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Execute esta função no Apps Script vinculado à planilha.');
  PropertiesService.getScriptProperties().setProperty('HBNETS_SPREADSHEET_ID', ss.getId());
  removerColunasExtrasHBnets();
}
function removerColunasExtrasHBnets() {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const id = PropertiesService.getScriptProperties().getProperty('HBNETS_SPREADSHEET_ID');
    const ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_FICHA);
    if (!sheet) throw new Error('Aba de ficha cadastral não encontrada.');
    if (sheet.getMaxColumns() < 36) return;
    const headers = sheet.getRange(1,24,1,13).getValues()[0];
    if (headers.every(value => !value)) return;
    if (!headers.every((value,index) => value === HBNETS_EXTRA_HEADERS[index])) throw new Error('X até AJ não corresponde às colunas criadas pela integração. Nenhuma coluna foi removida.');
    const properties = PropertiesService.getScriptProperties();
    const count = sheet.getLastRow()-1;
    if (count > 0) {
      sheet.getRange(2,24,count,2).getValues().forEach((row,index) => {
        if (/^[a-zA-Z0-9_-]{16,80}$/.test(String(row[0] || ''))) properties.setProperty(HBNETS_ENVIO_PREFIX+row[0], JSON.stringify({row:index+2,hash:String(row[1]),legacy:true,at:Date.now()}));
      });
    }
    sheet.deleteColumns(24,13);
  } finally { lock.releaseLock(); }
}
function limparRegistrosDeEnvioHBnets(properties) {
  const now = Date.now();
  const records = Object.entries(properties.getProperties()).filter(entry => entry[0].startsWith(HBNETS_ENVIO_PREFIX)).map(entry => {
    try { return {key:entry[0],at:JSON.parse(entry[1]).at || 0}; } catch (_) { return {key:entry[0],at:0}; }
  }).sort((a,b) => b.at-a.at);
  records.forEach((record,index) => { if (index>=1500 || now-record.at>30*24*60*60*1000) properties.deleteProperty(record.key); });
}
function valoresDaFichaHBnets(data, dateLink) {
  return [dateLink,data.nome,data.cpf,data.data_nascimento,data.icms,data.rg,data.genero,data.endereco,data.referencia,data.comodos,data.telefone,data.email,data.plano,data.vencimento,data.nome_wifi,data.senha_wifi,'','',data.origem,data.plano_recomendado,data.popup_acao,data.corrigiu_senha,data.tempo_preenchimento].map((value,index) => index===0 ? value : literalCell(value));
}
function linhaCorrespondeHBnets(sheet,row,values) {
  if (row<2 || row>sheet.getLastRow()) return false;
  const actual=sheet.getRange(row,2,1,22).getValues()[0];
  return actual.every((value,index) => {
    const stored = String(value == null ? '' : value).replace(/^'/,'');
    const expected = String(values[index+1]).replace(/^'/,'');
    return index===1 ? stored.replace(/\D/g,'') === expected.replace(/\D/g,'') : stored === expected;
  });
}
function doGet() { return jsonResponse({status:'ready', schema_version:2, columns:23, combos:'700', internet:'100-600'}); }
function doPost(e) {
  let result, data = {};
  try {
    if (e && e.parameter && e.parameter.response_mode === 'postMessage' && !ORIGENS_PERMITIDAS.includes(String(e.parameter.client_origin || ''))) throw new Error('Origem não permitida.');
    data = parseRequestPayload(e);
    result = handleFormSubmission(data);
  } catch (err) {
    result = {status:'error', message:err.message || 'Não foi possível salvar a solicitação.'};
  }
  result.submission_id = String(data.submission_id || '');
  if (e && e.parameter && e.parameter.response_mode === 'postMessage') {
    const origin = String(e.parameter.client_origin || '');
    if (!ORIGENS_PERMITIDAS.includes(origin)) return jsonResponse({status:'error', message:'Origem não permitida.'});
    result.type = 'hb-form-result'; result.nonce = String(e.parameter.nonce || '');
    const safe = JSON.stringify(result).replace(/</g, '\\u003c');
    return HtmlService.createHtmlOutput('<!doctype html><script>window.top.postMessage(' + safe + ',' + JSON.stringify(origin) + ');</script>')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  return jsonResponse(result);
}
function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
function literalCell(value) {
  const text = String(value == null ? '' : value).trim();
  return /^[=+@-]/.test(text) ? "'" + text : text;
}
function validarHBnets(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Dados inválidos.');
  Object.keys(data).forEach(key => { if (typeof data[key] === 'string') { data[key] = data[key].trim(); if (data[key].length > 1500) throw new Error('Campo muito longo: ' + key); } });
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(String(data.submission_id || ''))) throw new Error('Identificador de envio inválido.');
  data.cpf = String(data.cpf || '').replace(/\D/g, '');
  if (data.schema_version !== 2) throw new Error('Versão do formulário não aceita.');
  ['nome','cpf','rua','numero','referencia','comodos','telefone_1','nome_wifi','senha_wifi','origem'].forEach(key => { if (!data[key]) throw new Error('Preencha o campo: ' + key); });
  if (!/^\d{1,3}$/.test(data.comodos)) throw new Error('Quantidade de cômodos inválida.');
  if (!/^([1-9]|1\d|2[0-5])$/.test(data.vencimento)) throw new Error('Vencimento inválido.');
  if (data.aceite_contrato !== 'sim') throw new Error('Confirme o aceite do contrato.');
  if (data.nome_wifi.length < 3 || data.nome_wifi.length > 32 || data.senha_wifi.length < 8 || data.senha_wifi.length > 32 || !/[A-Za-z]/.test(data.senha_wifi) || !/\d/.test(data.senha_wifi)) throw new Error('Confira os dados da rede.');
  if (!/^\d{10,11}$/.test(String(data.telefone_1).replace(/\D/g,''))) throw new Error('Telefone inválido.');
  if (data.telefone_2 && !/^\d{10,11}$/.test(data.telefone_2.replace(/\D/g,''))) throw new Error('Telefone adicional inválido.');
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new Error('Email inválido.');
  if (data.cep && !/^\d{8}$/.test(data.cep.replace(/\D/g,''))) throw new Error('CEP inválido.');
  const plan = PLANOS_HBNETS[data.plano_id] || COMBOS_ANTIGOS[data.plano_id];
  if (!plan) throw new Error('Plano inválido.');
  const apps = ['HBO Max','Prime Video','Globoplay','Disney+','Universal+','Apple TV'];
  const needsApp = /^(app|apps-premier|apps-tv)$/.test(plan.type);
  if (needsApp && !apps.includes(data.streaming)) throw new Error('Streaming inválido.');
  if (!needsApp) data.streaming = '';
  data.plano_base = plan.name; data.valor_mensal = plan.price;
  data.tv = /^(tv|apps-tv)$/.test(plan.type) ? '99 canais Watch + Premiere' : plan.type === 'apps-premier' ? '35 canais com Premiere' : plan.type === 'premier' ? '35 canais com Premiere' : '';
  data.plano = plan.name + (data.streaming ? ' | ' + data.streaming : '');
  if (!['cpf','cnpj'].includes(data.doc_tipo)) throw new Error('Tipo de documento inválido.');
  if (!documentoValidoHBnets(data.cpf, data.doc_tipo)) throw new Error('Documento inválido. Confira os dígitos.');
  if (data.doc_tipo === 'cnpj') {
    if (!['Sim','Não'].includes(data.icms)) throw new Error('Selecione a opção de ICMS.');
    data.genero = ''; data.data_nascimento = ''; data.rg = '';
  } else {
    data.icms = '';
    if (!['Feminino','Masculino','Prefiro não dizer'].includes(data.genero)) throw new Error('Selecione o gênero.');
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(data.data_nascimento || '');
    const born = m && new Date(+m[3], +m[2]-1, +m[1]);
    const today = new Date(), limit = new Date(today.getFullYear()-18,today.getMonth(),today.getDate());
    if (!born || born.getFullYear()!==+m[3] || born.getMonth()!==+m[2]-1 || born.getDate()!==+m[1] || born>limit || +m[3]<1900) throw new Error('Data de nascimento inválida. É necessário ter 18 anos.');
  }
}
function documentoValidoHBnets(value, type) {
  const clean = String(value || '').replace(/[.\/\-\s]/g, '').toUpperCase();
  if (type === 'cpf') {
    if (!/^\d{11}$/.test(clean) || /^(\d)\1+$/.test(clean)) return false;
    for (let length=9;length<=10;length++) {
      let sum=0; for(let i=0;i<length;i++) sum += Number(clean[i])*(length+1-i);
      const digit = (sum*10)%11%10; if(digit!==Number(clean[length])) return false;
    }
    return true;
  }
  if (!/^[A-Z0-9]{12}\d{2}$/.test(clean) || /^(\d)\1+$/.test(clean)) return false;
  for (let length=12;length<=13;length++) {
    const weights = length===12 ? [5,4,3,2,9,8,7,6,5,4,3,2] : [6,5,4,3,2,9,8,7,6,5,4,3,2];
    let sum=0; for(let i=0;i<length;i++) sum+=(clean.charCodeAt(i)-48)*weights[i];
    const mod=sum%11; if(Number(clean[length])!==(mod<2 ? 0 : 11-mod))return false;
  }
  return true;
}

function parseRequestPayload(e) {
  if (!e) throw new Error('Requisição inválida.');

  if (e.parameter && e.parameter.payload) {
    try {
      return JSON.parse(e.parameter.payload);
    } catch (err) {
      throw new Error('Campo payload inválido: ' + err.message);
    }
  }

  const raw = e.postData && e.postData.contents ? String(e.postData.contents) : '';
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (_jsonErr) {
      const formData = parseFormEncodedBody(raw);
      if (formData.payload) {
        try {
          return JSON.parse(formData.payload);
        } catch (payloadErr) {
          throw new Error('Campo payload inválido: ' + payloadErr.message);
        }
      }
      if (Object.keys(formData).length > 0) return formData;
      throw new Error('JSON inválido no corpo da requisição.');
    }
  }

  if (e.parameter && Object.keys(e.parameter).length > 0) {
    return e.parameter;
  }

  throw new Error('Payload vazio ou malformado.');
}

function parseFormEncodedBody(raw) {
  const result = {};
  String(raw || '').split('&').forEach(part => {
    if (!part) return;
    const idx = part.indexOf('=');
    const key = idx >= 0 ? part.slice(0, idx) : part;
    const value = idx >= 0 ? part.slice(idx + 1) : '';
    const decodedKey = decodeURIComponent(String(key || '').replace(/\+/g, ' '));
    const decodedValue = decodeURIComponent(String(value || '').replace(/\+/g, ' '));
    if (decodedKey) result[decodedKey] = decodedValue;
  });
  return result;
}

function separarCamposAntiRoboHBnets(data) {
  const campos = {};
  CAMPOS_ANTIROBO_HBNETS.forEach(key => { campos[key] = ''; });
  if (!data || typeof data !== 'object' || Array.isArray(data)) return campos;
  CAMPOS_ANTIROBO_HBNETS.forEach(key => {
    campos[key] = String(data[key] == null ? '' : data[key]).trim();
    delete data[key];
  });
  return campos;
}
function verificarAntiRoboHBnets(campos) {
  if (campos.campo_armadilha) throw new Error('Campo armadilha preenchido.');
  const segundos = Number(campos.tempo_preenchimento_s);
  if (!campos.tempo_preenchimento_s || !Number.isFinite(segundos) || segundos < TEMPO_MINIMO_PREENCHIMENTO_S) throw new Error('Preenchimento rápido demais.');
}
function verificarTurnstileHBnets(token) {
  const secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return;
  if (!token || token.length > 2048) throw new Error('Confirmação contra robôs ausente.');
  const response = UrlFetchApp.fetch(TURNSTILE_VERIFY_URL, {
    method: 'post',
    payload: {secret: secret, response: token},
    muteHttpExceptions: true
  });
  let result = {};
  try { result = JSON.parse(response.getContentText()); } catch (_) { result = {}; }
  if (result.success !== true) throw new Error('Confirmação contra robôs recusada.');
}
function limitarEnviosHBnets() {
  const cache = CacheService.getScriptCache();
  const chave = 'hb_envios_' + Math.floor(Date.now() / (JANELA_LIMITE_ENVIOS_S * 1000));
  const total = Number(cache.get(chave) || 0);
  if (total >= LIMITE_ENVIOS_POR_JANELA) throw new Error('Muitos envios em pouco tempo.');
  cache.put(chave, String(total + 1), JANELA_LIMITE_ENVIOS_S * 2);
}

function handleFormSubmission(data) {
  const lock = LockService.getScriptLock();
  let acquired = false;

  try {
    // Os campos de proteção saem antes do hash, para uma nova tentativa do mesmo pedido continuar igual.
    const antiRobo = separarCamposAntiRoboHBnets(data);
    validarHBnets(data);
    verificarAntiRoboHBnets(antiRobo);

    lock.waitLock(10000);
    acquired = true;

    const spreadsheetId = PropertiesService.getScriptProperties().getProperty('HBNETS_SPREADSHEET_ID');
    const ss = spreadsheetId ? SpreadsheetApp.openById(spreadsheetId) : SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_FICHA);
    if (!sheet) throw new Error('Aba "' + SHEET_FICHA + '" não encontrada.');

    const properties = PropertiesService.getScriptProperties();
    const key = HBNETS_ENVIO_PREFIX+data.submission_id;
    const hash = Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(Object.keys(data).sort().map(key => [key,data[key]]))));
    const previousRaw=properties.getProperty(key);
    const previous=previousRaw ? JSON.parse(previousRaw) : null;
    if (previous && !previous.legacy && previous.hash !== hash) throw new Error('Identificador já utilizado com outros dados.');
    if (previous && linhaCorrespondeHBnets(sheet,previous.row,valoresDaFichaHBnets(data,''))) return {status:'ok',linha:previous.row,duplicate:true};
    if (previous && previous.legacy) throw new Error('Envio anterior possui outros dados.');
    // O Turnstile vem depois da conferência de repetição: o código vale para um envio só, então uma
    // nova tentativa de um pedido já gravado é reconhecida acima sem precisar de um código novo.
    verificarTurnstileHBnets(antiRobo.cf_turnstile_token + antiRobo.cf_turnstile_token_2);
    limitarEnviosHBnets();
    const rowIndex = sheet.getLastRow() + 1;

    const totalExistentes = rowIndex - 2;
    const historicoFicha = totalExistentes > 0
      ? sheet.getRange(2, 1, totalExistentes, NUM_COLUNAS).getValues()
      : [];

    const setsForm = getSetsFormularioAntigo(ss);
    const coresPendentes = {};

    function marcar(col, nivel) {
      if (!coresPendentes[col] || nivel > coresPendentes[col]) {
        coresPendentes[col] = nivel;
      }
    }

    CAMPOS_CONFIG.forEach(c => {
      const val = (data[c.key] || '').toString().trim().toLowerCase().replace(c.key === 'cpf' ? /\D/g : /$^/g, '');
      if (!val) return;

      let cont = 0;
      for (let i = 0; i < historicoFicha.length; i++) {
        const celula = (historicoFicha[i][c.iHist] || '').toString().trim().toLowerCase().replace(c.key === 'cpf' ? /\D/g : /$^/g, '');
        if (celula === val) cont++;
      }

      if (cont === 1) marcar(c.colCor, 1);
      if (cont >= 2) marcar(c.colCor, 2);
      if (setsForm[c.key] && setsForm[c.key].has(val)) marcar(c.colCor, 2);
    });

    const rowColors = Array(NUM_COLUNAS).fill(COR_BRANCO);
    Object.entries(coresPendentes).forEach(([col, nivel]) => {
      rowColors[parseInt(col, 10) - 1] = nivel === 2 ? COR_VERMELHO : COR_AMARELO;
    });

    const dataEnvio = new Date();
    const dataEnvioTexto = Utilities.formatDate(dataEnvio, ss.getSpreadsheetTimeZone(), 'dd/MM/yyyy HH:mm:ss');
    const dataEnvioLink = '=HYPERLINK("' + RECEITA_CPF_URL + '";"' + dataEnvioTexto + '")';

    const range = sheet.getRange(rowIndex, 1, 1, NUM_COLUNAS);
    limparRegistrosDeEnvioHBnets(properties);
    // Persist before writing so a lost response or a flush failure can be recovered.
    properties.setProperty(key,JSON.stringify({row:rowIndex,hash:hash,at:Date.now()}));
    sheet.getRange(rowIndex,3).setNumberFormat('@');
    range.setValues([valoresDaFichaHBnets(data,dataEnvioLink)]);
    SpreadsheetApp.flush();
    try { range.setBackgrounds([rowColors]); } catch (_) { /* The row is already saved; a styling failure must not report data loss. */ }

    return { status: 'ok', linha: rowIndex };
  } catch (err) {
    console.error('[handleFormSubmission] Falha ao registrar solicitação.');
    return { status: 'error', message: 'Não foi possível registrar a solicitação. Confira os campos e tente novamente.' };
  } finally {
    if (acquired) lock.releaseLock();
  }
}

function getSetsFormularioAntigo(ss) {
  const cache = CacheService.getScriptCache();

  try {
    const cached = cache.get(CACHE_KEY_FORM);
    if (cached) {
      const parsed = JSON.parse(cached);
      const sets = {};
      Object.keys(parsed).forEach(k => sets[k] = new Set(parsed[k]));
      return sets;
    }
  } catch (cacheErr) {
    console.warn('[getSetsFormularioAntigo] Cache inválido, reconstruindo:', cacheErr.message);
    try { cache.remove(CACHE_KEY_FORM); } catch (_) {}
  }

  const indicesForm = {
    nome: 1,
    cpf: 2,
    rg: 3,
    telefone: 5,
    email: 6,
    nome_wifi: 10,
    senha_wifi: 12
  };

  const sets = {};
  Object.keys(indicesForm).forEach(k => sets[k] = new Set());

  const sheetForm = ss.getSheetByName(SHEET_FORM_OLD);
  const ultimaLinha = sheetForm ? sheetForm.getLastRow() : 0;

  if (sheetForm && ultimaLinha > 1) {
    const linhas = sheetForm.getRange(2, 1, ultimaLinha - 1, 13).getValues();
    for (let i = 0; i < linhas.length; i++) {
      const row = linhas[i];
      Object.entries(indicesForm).forEach(([k, idx]) => {
        const v = (row[idx] || '').toString().trim().toLowerCase().replace(k === 'cpf' ? /\D/g : /$^/g, '');
        if (v) sets[k].add(v);
      });
    }
  }

  try {
    const serializado = {};
    Object.keys(sets).forEach(k => serializado[k] = [...sets[k]]);
    cache.put(CACHE_KEY_FORM, JSON.stringify(serializado), 21600);
  } catch (putErr) {
    console.warn('[getSetsFormularioAntigo] Falha ao salvar cache:', putErr.message);
  }

  return sets;
}

function invalidarCacheForm() {
  try {
    CacheService.getScriptCache().remove(CACHE_KEY_FORM);
    console.log('Cache invalidado com sucesso.');
  } catch (err) {
    console.error('Erro ao invalidar cache:', err.message);
  }
}
