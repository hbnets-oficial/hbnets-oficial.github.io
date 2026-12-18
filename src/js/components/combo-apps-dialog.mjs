import { pausedStreamingApps } from '../../streaming-availability.mjs';

const cards = document.querySelectorAll('.hb-plans [data-js-plan]');
if (cards.length) {
  const paths = {
    close: 'M6 6l12 12M18 6 6 18', check: 'm5 12 4 4L19 6',
    wifi: 'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M9 16a5 5 0 0 1 6 0M12 20h.01',
    shield: 'm12 3 8 4v5c0 5-8 9-8 9s-8-4-8-9V7zM8 12l3 3 5-6',
    tag: 'M3 3h8l10 10-8 8L3 11zM7 7h.01', calendar: 'M5 5h14v16H5zM8 2v6M16 2v6M5 10h14m-9 6 2 2 4-4',
    swap: 'M4 8h15l-4-4M20 16H5l4 4', mesh: 'M5 5h.01M19 5h.01M12 19h.01M5 7l6 10M19 7l-6 10M7 5h10',
    updown: 'M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4', chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z',
  };
  const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${paths[name] || paths.check}"/></svg>`;
  const clean = value => value.replace(/Wi[\u2011-]?Fi/gi, 'Wi-Fi').replace(/\s+/g, ' ').trim();
  const firstApps = document.querySelector('.hb-plans--combos .hb-plan__apps');
  const apps = [...(firstApps?.querySelectorAll('img') || [])].filter(image => !pausedStreamingApps.includes(image.alt.toLowerCase())).map(image => ({ name: image.alt === 'Globoplay' ? 'Globoplay: Plano Premium' : image.alt === 'Disney+' ? 'Disney+ Premium' : image.alt, src: image.src }));
  const dialog = document.createElement('dialog');
  dialog.id = 'combo-details-screen'; dialog.className = 'combo-details-screen';
  dialog.setAttribute('aria-labelledby', 'combo-details-title');
  dialog.innerHTML = `
    <div class="combo-details-screen__bar"><div class="combo-details-screen__bar-inner">
      <img class="combo-details-screen__logo" src="/imgs/hbnets-logo.webp?v=20260928-15" width="144" height="50" alt="HBnets">
      <button type="button" class="combo-details-screen__close" aria-label="Fechar detalhes do plano" autofocus>${icon('close')}</button>
    </div></div>
    <div class="combo-details-screen__shell">
      <div class="combo-details-screen__intro"><h1 id="combo-details-title"></h1><p>Confira seu plano, veja o que está incluso e escolha com tranquilidade.</p></div>
      <div class="combo-details-screen__layout"><div class="combo-details-screen__content">
        <section class="combo-details-section combo-details-connection" aria-labelledby="combo-details-connection-title">
          <div class="combo-details-screen__hero"><span class="hb-plan__beams" data-details-beams aria-hidden="true"></span>
            <div class="combo-details-screen__hero-speed"><strong data-details-hero-speed></strong><span>MEGA</span></div>
            <div class="combo-details-connection__heading"><span class="combo-details-connection__symbol">${icon('wifi')}</span><h2 id="combo-details-connection-title">Internet fibra</h2><p data-details-connection-copy></p></div>
          </div><div class="combo-details-connection__facts"><span>${icon('shield')}Sem fidelidade</span><span>${icon('tag')}Instalação sem custo</span><span data-details-router-fact></span></div>
        </section>
        <section class="combo-details-section" data-details-app-section aria-labelledby="combo-details-apps">
          <div class="combo-details-section__heading"><span class="combo-details-section__icon">${icon('check')}</span><div><h2 id="combo-details-apps">Seu próximo favorito está aqui</h2><p>Escolha 1 aplicativo para acompanhar sua internet.</p></div></div>
          <ul class="combo-details-apps" aria-label="Aplicativos disponíveis"></ul>
          <div class="combo-details-swap">${icon('swap')}<p>Você pode trocar uma vez por mês, sem custo adicional.</p></div>
          <div class="combo-details-app-note"><p>Globoplay: Plano Premium. Catálogo sob demanda sem anúncios.</p><p>Publicidade nos canais lineares, eventos ao vivo e conteúdos patrocinados estará presente em todas as ofertas.</p></div>
        </section>
        <section class="combo-details-section" data-details-channel-section aria-labelledby="combo-details-channels">
          <div class="combo-details-section__heading"><span class="combo-details-section__icon">${icon('check')}</span><div><h2 id="combo-details-channels">TV para completar seu combo</h2><p>Veja o pacote e os canais que acompanham este plano.</p></div></div><div class="combo-details-channels" data-details-channels></div>
        </section>
        <section class="combo-details-section" aria-labelledby="combo-details-benefits">
          <div class="combo-details-section__heading"><span class="combo-details-section__icon">${icon('shield')}</span><div><h2 id="combo-details-benefits">O que mais está incluso</h2><p>Os benefícios do seu plano, explicados sem complicação.</p></div></div><div class="combo-details-benefits" data-details-benefits></div>
        </section>
      </div>
      <aside class="combo-details-screen__checkout" aria-labelledby="combo-details-summary">
        <div class="combo-details-summary__heading"><span>${icon('check')}</span><h2 id="combo-details-summary">Resumo do plano</h2></div>
        <h3 data-details-summary-name></h3><ul class="combo-details-summary__items" data-details-summary-items></ul>
        <div class="combo-details-summary__total"><span>Mensalidade</span><div class="combo-details-screen__price"><span>R$</span><strong data-details-price></strong><span>/mês</span></div><p>Sem fidelidade</p></div>
        <a class="combo-details-screen__cta" data-details-subscribe target="_blank" rel="noopener noreferrer">Selecionar plano${icon('check')}</a>
        <p class="combo-details-summary__note">Você está escolhendo o plano apresentado nesta tela.</p>
        <div class="combo-details-summary__installation">${icon('tag')}<span>Instalação sem custo inclusa</span></div>
      </aside></div>
    </div>
    <div class="combo-details-mobile-bar"><div><span>Mensalidade</span><div class="combo-details-screen__price"><span>R$</span><strong data-details-price></strong><span>/mês</span></div></div><a class="combo-details-screen__cta" data-details-subscribe target="_blank" rel="noopener noreferrer">Selecionar plano${icon('check')}</a></div>`;
  const appList = dialog.querySelector('.combo-details-apps');
  apps.forEach(app => {
    const li = document.createElement('li'), image = document.createElement('img'), name = document.createElement('span');
    image.src = app.src; image.alt = ''; image.width = 56; image.height = 56; name.textContent = app.name;
    li.append(image, name); appList.append(li);
  });
  document.body.append(dialog);
  const planDetails = new WeakMap();
  let trigger, transitionBusy = false, pendingClose = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function transitionDetails(opening) {
    if (!opening && !dialog.open) return;
    if (transitionBusy) { if (!opening) pendingClose = true; return; }
    if (opening) { document.documentElement.classList.add('combo-details-open'); dialog.showModal(); }
    const finish = () => { if (!opening) dialog.close(); transitionBusy = false; delete dialog.dataset.transitioning; if (pendingClose) { pendingClose = false; transitionDetails(false); } };
    if (reducedMotion.matches) { finish(); return; }
    transitionBusy = true; dialog.dataset.transitioning = 'true';
    const animation = dialog.animate(opening ? [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }] : [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }], { duration: opening ? 520 : 360, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    animation.finished.catch(() => {}).finally(finish);
  }
  dialog.querySelectorAll('[data-details-subscribe]').forEach(link => link.addEventListener('click', event => {
    const option = trigger?.closest('[data-form-plan-card]')?.querySelector('[data-form-plan-option]');
    if (!option) return;
    event.preventDefault(); option.click(); transitionDetails(false);
  }));
  const text = (selector, value) => dialog.querySelectorAll(selector).forEach(node => { node.textContent = value; });
  function benefit(title, copy, symbol) {
    const article = document.createElement('article'); article.className = 'combo-details-benefit';
    article.innerHTML = `<span class="combo-details-benefit__icon">${icon(symbol)}</span><div><h3></h3><p></p></div>`;
    article.querySelector('h3').textContent = title; article.querySelector('p').textContent = copy; return article;
  }
  function openDetails(button, card) {
    if (transitionBusy || dialog.open) return;
    trigger = button;
    const speed = card.dataset.jsPlanSpeed, isCombo = Boolean(card.dataset.jsPlanCombo);
    const name = isCombo ? card.querySelector('.hb-plan__combo-name').textContent.trim() : clean(card.dataset.formPlanName || `Internet ${speed} Mega`);
    dialog.dataset.planKind = isCombo ? 'combo' : 'internet';
    const price = card.querySelector('.hb-plan__price strong').textContent.trim(), hasApps = Boolean(card.querySelector('.hb-plan__combo-part--apps'));
    const tv = card.querySelector('.hb-plan__combo-part--tv'), premier = card.querySelector('.hb-plan__combo-part--premier');
    const router = isCombo ? 'Roteador Wi-Fi 6 incluso' : clean(card.querySelector('.feat-router .hb-plan__feature-copy > span')?.textContent || 'Roteador Wi-Fi incluso');
    text('#combo-details-title', name); text('[data-details-summary-name]', isCombo ? `${speed} Mega · ${name}` : name);
    text('[data-details-hero-speed]', speed); text('[data-details-price]', price); text('[data-details-router-fact]', router);
    text('[data-details-connection-copy]', clean(card.querySelector(isCombo ? '.hb-plan__combo-fit' : '.hb-plan__match')?.textContent || (isCombo ? 'Sua conexão e seu entretenimento no mesmo plano.' : 'Internet para acompanhar sua rotina.')));
    dialog.querySelector('[data-details-app-section]').hidden = !hasApps;
    dialog.querySelector('[data-details-channel-section]').hidden = !tv && !premier;
    const beams = dialog.querySelector('[data-details-beams]');
    beams.replaceChildren(...[...card.querySelectorAll('.hb-plan__header .hb-plan__beam')].map((beam, index) => {
      const copy = beam.cloneNode(true); copy.className = `hb-plan__beam hb-plan__beam--${index + 1}`;
      const duration = getComputedStyle(beam).getPropertyValue('--beam-duration').trim() || '3.8s';
      copy.style.animation = `hb-plan-beam-flow ${duration} linear infinite`; copy.style.animationDelay = `${-index * parseFloat(duration) / 3}s`; return copy;
    }));
    const channels = dialog.querySelector('[data-details-channels]'); channels.replaceChildren();
    const packageName = tv?.querySelector('.hb-plan__package-name')?.textContent.trim() || 'Watch TV';
    if (tv) {
      const block = document.createElement('article'); block.className = 'combo-details-channel';
      const image = tv.querySelector('img').cloneNode(true); image.className = 'combo-details-channel__watch'; image.loading = 'eager';
      const title = document.createElement('h3'); title.textContent = packageName;
      const copy = document.createElement('p'); copy.textContent = packageName === 'TV Pacote Básico' ? '35 canais de TV ao vivo pelo aplicativo Watch TV.' : packageName === 'TV Pacote Completo' ? '99 canais de TV ao vivo pelo aplicativo Watch TV.' : 'Canais de TV ao vivo pelo aplicativo Watch TV.';
      block.append(image, title, copy); channels.append(block);
    }
    if (premier) {
      const block = document.createElement('article'); block.className = 'combo-details-channel';
      const logos = document.createElement('div'); logos.className = 'combo-details-channel__premiere';
      premier.querySelectorAll('img').forEach(image => { const copy = image.cloneNode(true); copy.removeAttribute('class'); copy.loading = 'eager'; logos.append(copy); });
      const title = document.createElement('h3'); title.textContent = 'Premiere incluso';
      const copy = document.createElement('p'); copy.textContent = 'Canais com jogos e cobertura do futebol brasileiro, junto com o Watch TV.';
      block.append(logos, title, copy); channels.append(block);
    }
    const benefits = dialog.querySelector('[data-details-benefits]'); benefits.replaceChildren();
    const details = isCombo ? null : planDetails.get(card);
    if (!details) benefits.append(benefit('Sem fidelidade', 'Sem período de permanência obrigatório.', 'shield'));
    if (isCombo) {
      benefits.append(benefit('Instalação sem custo', 'Sua conexão instalada sem cobrança pela instalação.', 'tag'), benefit(router, 'Equipamento incluso para conectar os dispositivos da sua casa.', 'wifi'), benefit('Primeiro pagamento após cerca de 30 dias', 'O valor é proporcional aos dias de uso desde a instalação.', 'calendar'));
    } else if (details) {
      details.forEach(item => benefits.append(benefit(item.title, item.note, item.symbol)));
    } else {
      card.querySelectorAll('.hb-plan__features > li').forEach(feature => {
        const title = feature.querySelector('.hb-plan__feature-copy > span')?.textContent || feature.textContent;
        const note = feature.querySelector('small')?.textContent || (feature.classList.contains('feat-installation') ? 'Sem cobrança pela instalação da sua conexão.' : 'Incluso no plano escolhido.');
        benefits.append(benefit(clean(title).replace('Instalação sem custo', 'Instalação sem custo'), clean(note), feature.classList.contains('feat-mesh') ? 'mesh' : feature.classList.contains('feat-installation') ? 'tag' : 'wifi'));
      });
    }
    const summary = dialog.querySelector('[data-details-summary-items]'); summary.replaceChildren();
    [`Internet fibra de ${speed} Mega`, router, hasApps ? '1 aplicativo à sua escolha' : null, tv ? `Watch TV · ${packageName}` : null, premier ? 'Premiere incluso' : null, card.querySelector('.feat-mesh') ? 'Ponto extra com Wi-Fi Mesh, sujeito a avaliação técnica' : null].filter(Boolean).forEach(value => {
      const li = document.createElement('li'); li.innerHTML = icon('check'); li.append(document.createTextNode(value)); summary.append(li);
    });
    dialog.querySelectorAll('[data-details-subscribe]').forEach(link => { link.href = card.querySelector('[data-js-plan-subscribe]').href; });
    const cardStyle = getComputedStyle(card);
    dialog.style.setProperty('--combo-details-accent', cardStyle.getPropertyValue('--plan-button-color').trim() || '#6a00b8');
    ['--plan-contour-image', '--plan-contour-opacity', '--plan-banner-start', '--plan-banner-end', '--beam-color', '--beam-alt-color', '--beam-opacity', '--beam-core-alpha', '--beam-glow-core', '--beam-glow-fade'].forEach(property => dialog.style.setProperty(property, cardStyle.getPropertyValue(property)));
    dialog.scrollTop = 0; transitionDetails(true);
  }
  cards.forEach(card => {
    const subscribe = card.querySelector('[data-js-plan-subscribe]'); if (!subscribe) return;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'hb-plan__more-details'; button.textContent = 'Ver mais detalhes';
    button.setAttribute('aria-haspopup', 'dialog'); button.setAttribute('aria-controls', dialog.id);
    // Pages opt in with data-js-plan-dialog-details: the dialog then lists the card's own detail lines.
    // A Mesh line only shows when the card itself offers Mesh.
    if (!card.dataset.jsPlanCombo && card.closest('[data-js-plan-dialog-details]')) {
      const symbols = { 'detail-router': 'wifi', 'detail-symmetric': 'updown', 'detail-contract': 'shield', 'detail-support': 'chat', 'detail-installation': 'calendar', 'detail-mesh': 'mesh' };
      const items = [...card.querySelectorAll('.hb-plan__details-list > li')]
        .filter(item => !item.classList.contains('detail-mesh') || card.querySelector('.feat-mesh'))
        .map(item => ({ title: clean(item.querySelector('strong')?.textContent || ''), note: clean(item.querySelector('small')?.textContent || ''), symbol: symbols[[...item.classList].find(name => symbols[name])] || 'check' }))
        .filter(item => item.title);
      if (items.length) planDetails.set(card, items);
    }
    card.querySelectorAll('[data-js-plan-details-toggle], .hb-plan__face--details').forEach(element => element.remove());
    (card.querySelector('.hb-plan__combo-fit') || subscribe).after(button); button.addEventListener('click', () => openDetails(button, card));
  });
  dialog.querySelector('.combo-details-screen__close').addEventListener('click', () => transitionDetails(false));
  dialog.addEventListener('cancel', event => { event.preventDefault(); transitionDetails(false); });
  dialog.addEventListener('close', () => { document.documentElement.classList.remove('combo-details-open'); trigger?.focus({ preventScroll: true }); });
}
