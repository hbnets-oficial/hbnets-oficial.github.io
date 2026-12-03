(function () {
  var page = document.querySelector('[data-form-page]');
  if (!page) return;
  var form = page.querySelector('[data-form-wizard]');
  var values = {}, snapshot, sending = false, submittedAt, reviewNavigating = false;
  var editIcon = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5 4 4M4 20l4-1 12-12a2.8 2.8 0 0 0-4-4L4 15v5Z"/></svg>';
  var checkIcon = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><circle cx="50" cy="50" r="44"/><path d="m28 51 15 15 30-34"/></svg>';
  var socialIcons = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M13 21v-8h3l.5-3H13V8c0-1 .5-1.5 1.5-1.5H17V3.8h-2.5C11.5 3.8 10 5.5 10 8v2H7v3h3v8" fill="#1877f2" stroke="none"/></svg>',
    whatsapp: '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" stroke="none" d="M16.02 3.2c-7.07 0-12.82 5.72-12.82 12.76 0 2.25.59 4.45 1.72 6.39L3.1 29l6.83-1.79a12.82 12.82 0 0 0 6.08 1.53h.01c7.07 0 12.82-5.72 12.82-12.77S23.09 3.2 16.02 3.2Zm0 23.39h-.01c-1.91 0-3.78-.51-5.42-1.48l-.39-.23-4.05 1.06 1.08-3.94-.25-.4a10.55 10.55 0 0 1-1.63-5.64c0-5.84 4.78-10.59 10.67-10.59 2.85 0 5.53 1.1 7.54 3.1a10.5 10.5 0 0 1 3.12 7.5c0 5.84-4.79 10.62-10.66 10.62Zm5.85-7.95c-.32-.16-1.89-.93-2.18-1.04-.29-.1-.5-.16-.71.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.58-1.59-.95-.85-1.59-1.9-1.78-2.22-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.11 1.09-1.11 2.65s1.14 3.08 1.3 3.29c.16.21 2.24 3.42 5.43 4.8.76.33 1.35.52 1.81.67.76.24 1.46.21 2.01.13.61-.09 1.89-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.14-.29-.22-.61-.38Z"/></svg>',
    document: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3H5v18h14V8l-5-5Zm0 0v5h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/></svg>'
  };
  var screen = document.createElement('section');
  screen.className = 'hb-review';
  screen.hidden = true;
  screen.setAttribute('role', 'dialog');
  screen.setAttribute('aria-modal', 'true');
  screen.setAttribute('aria-labelledby', 'hb-review-title');
  screen.innerHTML = '<div class="hb-review__body"><div class="hb-review__progress"><button type="button" data-review-back aria-label="Voltar aos detalhes adicionais"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button><span aria-label="Preenchimento concluído"></span></div><header class="hb-review__heading"><h2 id="hb-review-title" tabindex="-1">Confira seus dados</h2><p>Revise as informações antes de enviar sua solicitação.</p></header><div class="hb-review__grid" data-review-groups></div></div><footer class="hb-review__footer"><div><p class="hb-review__error" role="alert" hidden></p><button class="hb-review__send" type="button" aria-label="Enviar solicitação"><span>Enviar solicitação</span><span class="hb-review__spinner" hidden aria-hidden="true"></span><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m21 3-7 18-4-7-7-4 18-7Z M10 14 21 3"/></svg></button></div></footer>';
  screen.prepend(screen.querySelector(".hb-review__progress"));
  document.body.appendChild(screen);
  var groups = screen.querySelector('[data-review-groups]');
  var send = screen.querySelector('.hb-review__send');
  var error = screen.querySelector('.hb-review__error');
  var retry = element('button', 'hb-review__retry', 'Tentar novamente');
  retry.type = 'button'; retry.hidden = true; error.after(retry);
  retry.addEventListener('click', function () { send.click(); });
  var back = screen.querySelector('[data-review-back]');
  var touchPress = null, lastTouchButton = null, ignoreTouchClickUntil = 0;
  screen.addEventListener('pointerdown', function (event) {
    var button = event.target.closest('button');
    if (event.pointerType === 'touch' && button && !button.disabled) touchPress = { button: button, id: event.pointerId, x: event.clientX, y: event.clientY, scroll: screen.scrollTop };
  });
  screen.addEventListener('pointercancel', function () { touchPress = null; });
  screen.addEventListener('pointerup', function (event) {
    var press = touchPress;
    touchPress = null;
    if (!press || press.id !== event.pointerId || press.button.disabled || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12 || Math.abs(screen.scrollTop - press.scroll) > 2) return;
    event.preventDefault();
    press.button.click();
    lastTouchButton = press.button;
    ignoreTouchClickUntil = Date.now() + 450;
  });
  screen.addEventListener('click', function (event) {
    if (event.detail !== 0 && event.target.closest('button') === lastTouchButton && Date.now() < ignoreTouchClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function createGroup(title, target, rows) {
    var section = element('section', 'hb-review__group');
    var header = element('header');
    header.appendChild(element('h3', '', title));
    if (target) {
      var edit = element('button', 'hb-review__edit');
      edit.type = 'button';
      edit.innerHTML = editIcon + '<span>Editar</span>';
      edit.setAttribute('aria-label', 'Editar ' + title.toLowerCase());
      edit.addEventListener('click', function () {
        closeReview(target);
      });
      header.appendChild(edit);
    }
    section.appendChild(header);
    var list = element('dl');
    (rows || []).forEach(function (row) {
      if (row[1] === undefined || row[1] === '') return;
      var line = element('div');
      line.append(element('dt', '', row[0]), element('dd', '', row[1]));
      list.appendChild(line);
    });
    section.appendChild(list);
    groups.appendChild(section);
    return section;
  }
  function renderGroups() {
    groups.replaceChildren();
    var plan = createGroup('Seu plano', 'plan');
    plan.classList.add('hb-review__group--plan');
    if (snapshot) plan.appendChild(snapshot.cloneNode(true));
    var due = element('button', 'hb-review__due', 'Vencimento todo dia ' + values.vencimento);
    due.type = 'button';
    due.innerHTML += editIcon;
    due.setAttribute('aria-label', 'Editar o dia de vencimento');
    due.addEventListener('click', function () { closeReview('due'); });
    plan.appendChild(due);
    createGroup(values.cnpj ? 'Dados da empresa' : 'Dados pessoais', 'personal', [
      [values.cnpj ? 'Razão social' : 'Nome completo', values.nome_completo],
      [values.cnpj ? 'CNPJ' : 'CPF', values.cnpj || values.cpf], ['RG', values.rg],
      ['Contribuinte de ICMS', {sim:'Sim',nao:'Não'}[values.contribuinte_icms] || values.contribuinte_icms]
    ]);
    if (!values.cnpj) createGroup('Nascimento e gênero', 'birth', [
      ['Data de nascimento', values.data_nascimento], ['Gênero', selectedText('genero')]
    ]);
    createGroup('Endereço da instalação', 'address', [
      ['Rua e número', [values.rua, values.numero].filter(Boolean).join(', ')],
      ['CEP', values.cep_nao_informado ? 'Não informado' : values.cep],
      ['Complemento', values.sem_complemento ? 'Sem complemento' : values.complemento],
      ['Ponto de referência', values.ponto_referencia]
    ]);
    createGroup('Cômodos', 'rooms', [['Quantidade de cômodos', values.quantidade_comodos]]);
    createGroup('Contato', 'contact', [
      ['Telefone', values.telefone_contato], ['Telefone adicional', values.telefone_adicional], ['Email', values.email || 'Não informado']
    ]);
    var network = createGroup('Sua rede Wi-Fi', 'wifi', [['Nome da rede', values.wifi_ssid], ['Senha da rede', '•'.repeat((values.wifi_password || '').length)]]);
    var passwordRow = Array.from(network.querySelectorAll('dl > div')).find(function (row) { return row.querySelector('dt').textContent === 'Senha da rede'; });
    if (passwordRow) {
      var passwordValue = passwordRow.querySelector('dd');
      var passwordText = element('span', '', passwordValue.textContent);
      var passwordToggle = element('button', 'hb-review__password-toggle');
      passwordToggle.type = 'button';
      passwordToggle.setAttribute('aria-pressed', 'false');
      passwordToggle.setAttribute('aria-label', 'Mostrar senha da rede');
      function renderPassword(show) {
        passwordText.textContent = show ? values.wifi_password : '•'.repeat((values.wifi_password || '').length);
        passwordToggle.setAttribute('aria-pressed', String(show));
        passwordToggle.setAttribute('aria-label', show ? 'Ocultar senha da rede' : 'Mostrar senha da rede');
        passwordToggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>' + (show ? '<path d="m3 3 18 18"/>' : '') + '</svg>';
      }
      passwordToggle.addEventListener('click', function () { renderPassword(passwordToggle.getAttribute('aria-pressed') !== 'true'); });
      passwordValue.classList.add('hb-review__password');
      passwordValue.replaceChildren(passwordText, passwordToggle);
      renderPassword(false);
    }
    var source = form.querySelector('input[name="origem_contato"]:checked');
    createGroup('Detalhes adicionais', 'additional', [
      ['Onde nos conheceu', source && source.hasAttribute('data-form-source-other') ? values.origem_contato : source ? source.closest('label').querySelector('.form-page__source-option-content span').textContent : ''],
      ['Contrato de comodato', values.aceite_contrato_comodato === 'sim' ? 'Aceite confirmado' : 'Não confirmado']
    ]);
  }
  function selectedText(name) {
    var input = form.elements.namedItem(name);
    return input && input.selectedOptions ? input.selectedOptions[0].textContent : values[name];
  }
  function moveReviewProgress() {
    var original = page.querySelector(".form-page__progress-row");
    var bounds = original.getBoundingClientRect();
    var source = original.querySelector("[data-form-progress-track]").getBoundingClientRect();
    var progress = screen.querySelector(".hb-review__progress");
    progress.style.left = bounds.left + "px";
    progress.style.top = bounds.top + "px";
    progress.style.width = bounds.width + "px";
    progress.style.height = bounds.height + "px";
    progress.style.display = 'block';
    var originalBack = original.querySelector('[data-form-back]').getBoundingClientRect();
    var reviewBack = progress.querySelector('button');
    reviewBack.style.cssText = 'position:absolute;left:' + (originalBack.left - bounds.left) + 'px;top:' + (originalBack.top - bounds.top) + 'px;width:' + originalBack.width + 'px;height:' + originalBack.height + 'px';
    var span = progress.querySelector("span");
    span.style.height = source.height + "px";
    span.style.width = source.width + "px";
    span.style.position = 'absolute';
    span.style.left = (source.left - bounds.left) + 'px';
    span.style.top = (source.top - bounds.top) + 'px';
    screen.querySelector(".hb-review__body").style.paddingTop = (bounds.bottom + 28) + "px";
  }
  function createButtonMorph(bounds, destinationButton, label, sourceStyle) {
    var destinationStyle = window.getComputedStyle(destinationButton);
    var morph = element('div', 'hb-review__button-morph');
    morph.setAttribute('aria-hidden', 'true');
    morph.style.cssText = 'position:fixed;z-index:10002;pointer-events:none;overflow:hidden;left:' + bounds.left + 'px;top:' + bounds.top + 'px;width:' + bounds.width + 'px;height:' + bounds.height + 'px;border-radius:' + sourceStyle.borderRadius + ';background:' + (sourceStyle.backgroundColor || sourceStyle.background) + ';color:' + sourceStyle.color + ';font-family:' + destinationStyle.fontFamily + ';font-size:' + destinationStyle.fontSize + ';font-weight:' + destinationStyle.fontWeight + ';line-height:' + destinationStyle.lineHeight + ';gap:' + destinationStyle.gap + ';padding:' + destinationStyle.padding + ';display:flex;align-items:center;justify-content:center;white-space:nowrap';
    var labelNode = document.createElement('span');
    labelNode.textContent = label;
    morph.appendChild(labelNode);
    var destinationIcon = destinationButton.querySelector(':scope > svg');
    if (destinationIcon) {
      var icon = destinationIcon.cloneNode(true);
      var iconStyle = window.getComputedStyle(destinationIcon);
      icon.style.cssText = 'display:block;flex:0 0 auto;width:' + iconStyle.width + ';height:' + iconStyle.height + ';stroke:' + iconStyle.stroke + ';stroke-width:' + iconStyle.strokeWidth + ';stroke-linecap:' + iconStyle.strokeLinecap + ';stroke-linejoin:' + iconStyle.strokeLinejoin + ';fill:' + iconStyle.fill;
      morph.appendChild(icon);
    }
    return morph;
  }
  function animateButtonMorph(morph, fromBounds, toBounds, fromStyle, toStyle, duration, finish) {
    var animation = morph.animate([
      { left: fromBounds.left + 'px', top: fromBounds.top + 'px', width: fromBounds.width + 'px', height: fromBounds.height + 'px', borderRadius: fromStyle.borderRadius, background: fromStyle.backgroundColor || fromStyle.background, color: fromStyle.color },
      { left: toBounds.left + 'px', top: toBounds.top + 'px', width: toBounds.width + 'px', height: toBounds.height + 'px', borderRadius: toStyle.borderRadius, background: toStyle.backgroundColor, color: toStyle.color }
    ], { duration: duration, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' });
    animation.finished.then(finish, finish);
  }
  function closeReview(target) {
    if (sending || reviewNavigating || screen.hidden) return;
    reviewNavigating = true;
    page.inert = false;
    if (typeof target === 'string') page.dispatchEvent(new CustomEvent('hb:review-edit', { detail: target }));
    var body = screen.querySelector('.hb-review__body');
    screen.style.background = 'transparent';
    var duration = reducedMotion() ? 0 : 360;
    var step = page.querySelector('[data-form-step-content]');
    var continueButton = page.querySelector('[data-form-continue]');
    var continueLabel = continueButton.querySelector('.form-page__continue-label');
    var sendBounds = send.getBoundingClientRect();
    var continueBounds = continueButton.getBoundingClientRect();
    var morph = null;
    if (duration && sendBounds.width && sendBounds.height && continueBounds.width && continueBounds.height) {
      var sendStyle = window.getComputedStyle(send);
      var continueStyle = window.getComputedStyle(continueButton);
      morph = createButtonMorph(sendBounds, continueButton, continueLabel ? continueLabel.textContent : 'Continuar', sendStyle);
      document.body.appendChild(morph);
      send.style.visibility = 'hidden';
      animateButtonMorph(morph, sendBounds, continueBounds, sendStyle, continueStyle, duration, function () { morph.remove(); });
    }
    step.animate([{ transform: 'translateX(-100vw)' }, { transform: 'translateX(0)' }], { duration: duration, easing: 'cubic-bezier(.22,1,.36,1)' });
    var animation = body.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(100vw)' }], { duration: duration, easing: 'cubic-bezier(.22,1,.36,1)' });
    screen.querySelector('.hb-review__footer').hidden = true;
    var closeFinished = false;
    function finishClose() {
      if (closeFinished) return;
      closeFinished = true;
      screen.hidden = true;
      screen.style.removeProperty('background');
      screen.querySelector('.hb-review__footer').hidden = false;
      send.style.removeProperty('visibility');
      if (morph && morph.isConnected) morph.remove();
      document.body.classList.remove('hb-review-open');
      reviewNavigating = false;
      var title = page.querySelector('[data-form-step-panel][aria-hidden="false"] h2');
      if (title) title.focus({ preventScroll: true });
    }
    animation.finished.then(finishClose, finishClose);
    window.setTimeout(finishClose, duration + 50);
  }
  back.addEventListener('click', function () { closeReview(); });
  window.addEventListener('resize', function () { if (!screen.hidden) moveReviewProgress(); });
  page.addEventListener('hb:review-open', function (event) {
    var continueButton = page.querySelector('[data-form-continue]');
    var transitionButton = event.detail.transitionButton;
    var buttonBounds = transitionButton && transitionButton.bounds ? transitionButton.bounds : continueButton.getBoundingClientRect();
    values = event.detail.values;
    snapshot = event.detail.plan;
    renderGroups();
    error.hidden = true;
    retry.hidden = true;
    screen.hidden = false;
    window.dispatchEvent(new CustomEvent('hb:form-metrics', { detail: 'review' }));
    page.inert = true;
    document.body.classList.add('hb-review-open');
    screen.scrollTop = 0;
    moveReviewProgress();
    screen.querySelector('h2').focus({ preventScroll: true });
    var duration = reducedMotion() ? 0 : 360;
    var step = page.querySelector('[data-form-step-content]');
    step.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-100vw)' }], { duration: duration, easing: 'cubic-bezier(.22,1,.36,1)' });
    screen.querySelector('.hb-review__body').animate([{ transform: 'translateX(100vw)' }, { transform: 'translateX(0)' }], { duration: duration, easing: 'cubic-bezier(.22,1,.36,1)' });
    var to = send.getBoundingClientRect();
    if (buttonBounds.width && buttonBounds.height && duration) {
      var continueStyle = window.getComputedStyle(continueButton);
      var sourceStyle = {
        borderRadius: transitionButton && transitionButton.borderRadius || continueStyle.borderRadius,
        backgroundColor: transitionButton && (transitionButton.backgroundColor || transitionButton.background) || '#6a00b8',
        color: transitionButton && transitionButton.color || 'white'
      };
      var morph = createButtonMorph(buttonBounds, send, send.querySelector('span:first-child').textContent, sourceStyle);
      document.body.appendChild(morph);
      send.style.visibility = 'hidden';
      animateButtonMorph(morph, buttonBounds, to, sourceStyle, window.getComputedStyle(send), duration, function () {
        morph.remove();
        send.style.removeProperty('visibility');
      });
    }
  });
  screen.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') { closeReview(); return; }
    if (event.key !== 'Tab') return;
    var focusable = Array.from(screen.querySelectorAll('button:not([disabled]), a[href]')).filter(function (node) { return node.getClientRects().length; });
    var first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement.tagName === 'H2')) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  function wait(ms) { return new Promise(function (resolve) { window.setTimeout(resolve, ms); }); }
  function reducedMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  async function motion(node, frames, duration, easing) {
    var animation = node.animate(frames, { duration: reducedMotion() ? 1 : duration, easing: easing || 'cubic-bezier(.22, 1, .36, 1)', fill: 'forwards' });
    await animation.finished;
    return animation;
  }
  async function showConfirmation() {
    var bounds = send.getBoundingClientRect();
    var buttonStyle = window.getComputedStyle(send);
    var fill = element('div', 'hb-confirm-fill');
    fill.style.backgroundColor = buttonStyle.backgroundColor;
    document.body.appendChild(fill);
    await motion(fill, [
      { left: bounds.left + 'px', top: bounds.top + 'px', width: bounds.width + 'px', height: bounds.height + 'px', borderRadius: buttonStyle.borderRadius },
      { borderRadius: '80px', offset: 0.65 },
      { left: '-64px', top: '-64px', width: 'calc(100vw + 128px)', height: 'calc(100dvh + 128px)', borderRadius: '64px' }
    ], 1000, 'cubic-bezier(.45, 0, .2, 1)');
    if (!reducedMotion()) await wait(500);
    var result = element('section', 'hb-confirm');
    result.setAttribute('aria-labelledby', 'hb-confirm-title');
    result.innerHTML = '<div class="hb-confirm__body"><div class="hb-confirm__check">' + checkIcon + '</div><div class="hb-confirm__content" hidden><h2 id="hb-confirm-title" tabindex="-1">Solicitação Recebida!</h2><p>Seus dados foram registrados com segurança.</p><a class="hb-confirm__whatsapp" href="https://wa.me/5511969208983?text=Ol%C3%A1%21%20Acabei%20de%20preencher%20minha%20solicita%C3%A7%C3%A3o%20de%20contrata%C3%A7%C3%A3o." target="_blank" rel="noopener noreferrer">' + socialIcons.whatsapp + '<span>AVISAR ATENDENTE</span></a><p class="hb-confirm__hint">Nos avise que preencheu para agendarmos sua instalação o quanto antes!</p><div class="hb-confirm__social"><p>NOS SIGA PARA PARTICIPAR DE SORTEIOS, PROMOÇÕES E AVISOS!</p><a class="hb-confirm__instagram" href="https://www.instagram.com/hbnetsoficial/" target="_blank" rel="noopener noreferrer">' + socialIcons.instagram + '<span>Instagram</span></a><a class="hb-confirm__facebook" href="https://www.facebook.com/hbnets/" target="_blank" rel="noopener noreferrer">' + socialIcons.facebook + '<span>Facebook</span></a></div><section class="hb-confirm__receipt"><header><h3>' + socialIcons.document + '<span>RESUMO COMPLETO</span></h3><button type="button" data-save-receipt>' + socialIcons.download + '<span>Salvar Comprovante</span></button></header><div data-receipt-groups></div></section><button class="hb-confirm__review-back" type="button" data-test-review-return disabled>Voltar à revisão para testar</button></div></div>';
    result.querySelector('.hb-confirm__whatsapp').href = 'https://wa.me/5511969208983?text=' + encodeURIComponent('Olá! Preenchi minha solicitação de contratação.');
    document.body.appendChild(result);
    var reviewReturn = result.querySelector('[data-test-review-return]');
    // Production submissions cannot be replayed through the temporary test control.
    reviewReturn.hidden = true;
    reviewReturn.addEventListener('click', function () {
      if (sending) return;
      result.remove();
      screen.hidden = false;
      screen.querySelectorAll('button').forEach(function (button) { button.disabled = false; });
      send.removeAttribute('aria-busy');
      send.querySelector('span').textContent = 'Enviar solicitação';
      send.querySelector('.hb-review__spinner').hidden = true;
      error.hidden = true;
      screen.scrollTop = 0;
      screen.querySelector('h2').focus({ preventScroll: true });
    });
    screen.hidden = true;
    var check = result.querySelector('.hb-confirm__check');
    check.style.top = 'calc(50dvh - 45px)';
    check.setAttribute('role', 'img');
    check.setAttribute('aria-label', 'Solicitação concluída');
    var circle = check.querySelector('circle');
    var path = check.querySelector('path');
    var halo = element('span', 'hb-confirm__check-halo');
    halo.setAttribute('aria-hidden', 'true');
    check.prepend(halo);
    circle.style.strokeDasharray = circle.getTotalLength();
    circle.style.strokeDashoffset = circle.getTotalLength();
    path.style.strokeDasharray = path.getTotalLength();
    path.style.strokeDashoffset = path.getTotalLength();
    celebrate(result);
    await Promise.all([
      motion(fill, [{ opacity: 1 }, { opacity: 0 }], 350),
      motion(check, [
        { transform: 'scale(.76) rotate(-8deg)', opacity: 0 },
        { transform: 'scale(1.16) rotate(0deg)', opacity: 1, offset: .6 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1 }
      ], 720),
      motion(circle, [{ strokeDashoffset: circle.getTotalLength() }, { strokeDashoffset: 0 }], 520),
      motion(path, [
        { strokeDashoffset: path.getTotalLength(), offset: 0 },
        { strokeDashoffset: path.getTotalLength(), offset: .25 },
        { strokeDashoffset: 0, offset: 1 }
      ], 640),
      motion(halo, [
        { transform: 'scale(.9)', opacity: 0 },
        { transform: 'scale(1)', opacity: .35, offset: .35 },
        { transform: 'scale(1.55)', opacity: 0 }
      ], 780)
    ]);
    fill.remove();
    if (!reducedMotion()) await wait(220);
    await motion(check, [{ top: 'calc(50dvh - 45px)' }, { top: '24px' }], 650);
    check.style.position = 'absolute';
    result.querySelector('.hb-confirm__content').hidden = false;
    await motion(result.querySelector('.hb-confirm__content'), [{ transform: 'translateY(24px)' }, { transform: 'translateY(0)' }], 350);
    var receiptGroups = result.querySelector('[data-receipt-groups]');
    renderReceipt(receiptGroups);
    result.querySelector('[data-save-receipt]').addEventListener('click', saveReceipt);
    result.querySelector('h2').focus({ preventScroll: true });
    result.scrollTop = 0;
    sending = false;
    reviewReturn.disabled = false;
  }
  function renderReceipt(container) {
    var source = form.querySelector('input[name="origem_contato"]:checked');
    var sourceText = source && !source.hasAttribute('data-form-source-other')
      ? source.closest('label').querySelector('.form-page__source-option-content span').textContent : values.origem_contato;
    var speed = snapshot && snapshot.querySelector('.form-plan-summary__speed');
    var planHeading = snapshot && snapshot.querySelector('h3');
    var speedMatch = ((speed && speed.textContent) || values.plano || '').match(/(\d+)\s*Mega/i);
    var speedLabel = speedMatch ? speedMatch[1] + ' Mega' : '';
    var planLabel = ((planHeading && planHeading.textContent) || values.plano || '').replace(/\d+\s*Mega/gi, '').replace(/\bStream\b/g, 'Streaming').replace(/\s+/g, ' ').trim();
    var planName = [speedLabel, planLabel].filter(Boolean).join(' · ');
    var price = snapshot && snapshot.querySelector('.form-plan-summary__price');
    var planDetails = snapshot ? Array.from(snapshot.querySelectorAll('.form-plan-summary__row')).filter(function (row) {
      return ['Internet', 'Streaming'].indexOf(row.querySelector('dt').textContent) === -1;
    }).map(function (row) {
      var detail = row.querySelector('dd');
      return [row.querySelector('dt').textContent, [detail.textContent.trim()].concat(Array.from(detail.querySelectorAll('img')).map(function (image) { return image.alt; })).filter(Boolean).join(' · ')];
    }) : [];
    var features = snapshot && snapshot.querySelector('.form-plan-summary__features');
    if (features) planDetails.push(['Benefícios incluídos', Array.from(features.querySelectorAll('li')).map(function (item) { return item.textContent.trim(); }).join(' · ')]);
    var sections = [
      [values.cnpj ? 'Dados da empresa' : 'Dados pessoais', [
        [values.cnpj ? 'Razão social' : 'Nome completo', values.nome_completo],
        [values.cnpj ? 'CNPJ' : 'CPF', values.cnpj || values.cpf],
        ...(values.cnpj ? [['Contribuinte de ICMS', {sim:'Sim',nao:'Não'}[values.contribuinte_icms] || values.contribuinte_icms]] : [
          ['RG', values.rg], ['Data de nascimento', values.data_nascimento],
          ['Gênero', {feminino:'Feminino',masculino:'Masculino','nao-informar':'Prefiro não informar'}[values.genero] || values.genero]
        ])
      ]],
      ['Contato', [
        ['Telefone', values.telefone_contato], ['Telefone adicional', values.telefone_adicional], ['Email', values.email]
      ]],
      ['Endereço da instalação', [
        ['CEP', values.cep_nao_informado ? 'Não informado' : values.cep], ['Nome da rua', values.rua],
        ['Número', values.numero], ['Complemento', values.sem_complemento ? 'Sem complemento' : values.complemento],
        ['Ponto de referência', values.ponto_referencia], ['Quantidade de cômodos', values.quantidade_comodos]
      ]],
      ['Seu plano', [
        ['Plano escolhido', planName || values.plano],
        ['Valor mensal', price && price.textContent.trim()],
        ...planDetails,
        ...(values.aplicativo ? [['Aplicativo escolhido', values.aplicativo === 'Globoplay' ? 'Globoplay: Plano Premium' : values.aplicativo === 'Universal+' ? 'UNIVERSAL+' : values.aplicativo === 'Disney+' ? 'Disney+ Premium' : values.aplicativo]] : []),
        ['Dia de vencimento', values.vencimento ? 'Dia ' + values.vencimento : '']
      ]],
      ['Sua rede Wi-Fi', [
        ['Nome da rede', values.wifi_ssid, true], ['Senha da rede', values.wifi_password, true]
      ]],
      ['Detalhes adicionais', [
        ['Onde nos conheceu', sourceText],
        ['Contrato de comodato', values.aceite_contrato_comodato === 'sim' ? 'Aceite confirmado' : 'Não confirmado']
      ]]
    ];
    sections.forEach(function (entry) {
      var section = element('section', 'hb-confirm__receipt-section');
      section.appendChild(element('h4', '', entry[0]));
      var list = element('dl');
      entry[1].forEach(function (row) {
        if (row[1] == null || row[1] === '') return;
        var item = element('div', row[2] ? 'hb-confirm__receipt-wide' : '');
        item.append(element('dt', '', row[0]), element('dd', '', row[1] == null || row[1] === '' ? 'Não informado' : String(row[1])));
        if (row[0] === 'Senha da rede') {
          item.dataset.receiptPassword = '';
        }
        list.appendChild(item);
      });
      section.appendChild(list);
      container.appendChild(section);
    });
  }
  function celebrate(result) {
    if (reducedMotion()) return;
    var canvas = element('canvas', 'hb-confirm__confetti');
    canvas.setAttribute('aria-hidden', 'true');
    result.appendChild(canvas);
    var width = window.innerWidth, height = window.innerHeight;
    canvas.width = width; canvas.height = height;
    var ctx = canvas.getContext('2d');
    var colors = ['#6a00b8', '#e400d0', '#c4f20a', '#438c12', '#0168ee'];
    var particles = Array.from({ length: 65 }, function (_, i) {
      return { x: Math.random() * width, y: -6 - Math.random() * (i < 22 ? 35 : height * .45), vx: (Math.random() - .5) * 50, vy: 140 + Math.random() * 100, angle: Math.random() * 6.28, color: colors[i % colors.length] };
    });
    var start = performance.now();
    function frame(now) {
      if (!result.isConnected) { canvas.remove(); return; }
      var t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      particles.forEach(function (particle) {
        ctx.save();
        ctx.translate(particle.x + particle.vx * t, particle.y + particle.vy * t + 35 * t * t);
        ctx.rotate(particle.angle + t * 3);
        ctx.fillStyle = particle.color;
        ctx.fillRect(-3, -5, 6, 10);
        ctx.restore();
      });
      if (t < 5) window.requestAnimationFrame(frame);
      else canvas.remove();
    }
    window.requestAnimationFrame(frame);
  }
  async function saveReceipt(event) {
    var button = event.currentTarget;
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    var receipt = document.querySelector('.hb-confirm [data-receipt-groups]');
    var sections = Array.from(receipt.querySelectorAll('.hb-confirm__receipt-section')).map(function (section) {
      return {
        title: section.querySelector('h4').textContent,
        fields: Array.from(section.querySelectorAll('dl > div')).map(function (row) {
          return { label: row.querySelector('dt').textContent, value: row.querySelector('dd').textContent, wide: row.classList.contains('hb-confirm__receipt-wide') };
        })
      };
    });
    var status = receipt.parentElement.querySelector('[data-receipt-status]');
    if (status) status.remove();
    try {
      var pdf = await import('./receipt-pdf.js?v=20261003-01');
      await pdf.downloadReceipt(sections, (submittedAt || new Date()).toISOString());
    } catch (failure) {
      status = element('p', 'hb-confirm__receipt-status', 'Não foi possível gerar o PDF. Tente novamente.');
      status.setAttribute('data-receipt-status', '');
      status.setAttribute('role', 'alert');
      receipt.before(status);
    } finally {
      button.disabled = false;
      button.removeAttribute('aria-busy');
    }
  }
  send.addEventListener('click', async function () {
    if (sending) return;
    sending = true;
    screen.querySelectorAll('button').forEach(function (button) { button.disabled = true; });
    retry.hidden = true;
    send.querySelector('span').textContent = 'Enviando…';
    send.setAttribute('aria-busy', 'true');
    send.querySelector('.hb-review__spinner').hidden = false;
    error.hidden = true;
    try {
      if (!window.HBFormSubmission) throw new Error('O serviço de envio não está disponível. Recarregue a página.');
      var requestTime = new Date();
      await window.HBFormSubmission.submit(values);
      window.dispatchEvent(new CustomEvent('hb:form-metrics', { detail: 'complete' }));
      submittedAt = requestTime;
      await showConfirmation();
    } catch (failure) {
      sending = false;
      screen.querySelectorAll('button').forEach(function (button) { button.disabled = false; });
      send.removeAttribute('aria-busy');
      send.querySelector('span').textContent = 'Enviar solicitação';
      send.querySelector('.hb-review__spinner').hidden = true;
      error.textContent = 'Não conseguimos enviar. Verifique sua internet e tente de novo.';
      retry.hidden = false;
      error.hidden = false;
    }
  });
})();
