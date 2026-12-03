(function () {
  function revealHero() {
    var hero = document.querySelector('.app-guide__hero');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!hero) {
      document.documentElement.classList.remove('guide-motion-pending');
      return;
    }
    var textElements = reducedMotion.matches ? [] : Array.from(hero.querySelectorAll('h1, p'));

    textElements.forEach(function (element, textOrder) {
      var original = Array.from(element.childNodes);
      var accessible = document.createElement('span');
      accessible.className = 'guide-wave-accessible';
      accessible.textContent = original.map(function (node) { return node.nodeName === 'BR' ? ' ' : node.textContent; }).join('');
      var visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      var characterIndex = 0;
      original.forEach(function (node) {
        if (node.nodeName === 'BR') { visual.appendChild(document.createElement('br')); return; }
        (node.textContent.match(/\s+|\S+/gu) || []).forEach(function (part) {
          if (/^\s+$/u.test(part)) { visual.appendChild(document.createTextNode(part)); return; }
          var word = document.createElement('span');
          word.className = 'guide-wave-word';
          Array.from(part).forEach(function (character) {
            var letter = document.createElement('span');
            letter.className = 'guide-wave-char';
            letter.textContent = character;
            letter.style.setProperty('--guide-letter-delay', (characterIndex++ * (textOrder ? 12 : 24)) + 'ms');
            word.appendChild(letter);
          });
          visual.appendChild(word);
        });
      });
      element.style.setProperty('--guide-wave-start', textOrder ? '620ms' : '160ms');
      element.replaceChildren(accessible, visual);
      element.classList.add('guide-wave-ready');
    });
    // Characters are already transparent when the initial text is unmasked.
    document.documentElement.classList.remove('guide-motion-pending');
    Promise.resolve(window.hbFontsReady).then(function () {
      window.requestAnimationFrame(function () { hero.classList.add('is-revealing'); });
    });
  }
  revealHero();
  var choices = Array.from(document.querySelectorAll('[data-guide-choice]'));
  var panels = Array.from(document.querySelectorAll('[data-guide-panel]'));
  var choiceNav = document.querySelector('.app-guide__layout nav');
  function moveIndicator(id) {
    var choice = choices.find(function (button) { return button.dataset.guideChoice === id; });
    if (!choiceNav || !choice) return;
    if (!choice.offsetWidth || !choice.offsetHeight) return;
    choiceNav.style.setProperty('--app-guide-indicator-x', choice.offsetLeft + 'px');
    choiceNav.style.setProperty('--app-guide-indicator-y', choice.offsetTop + 'px');
    choiceNav.style.setProperty('--app-guide-indicator-w', choice.offsetWidth + 'px');
    choiceNav.style.setProperty('--app-guide-indicator-h', choice.offsetHeight + 'px');
    choiceNav.style.setProperty('--app-guide-indicator-opacity', '1');
  }
  function select(id) {
    if (!panels.some(function (panel) { return panel.dataset.guidePanel === id; })) id = choices[0] && choices[0].dataset.guideChoice;
    choices.forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.guideChoice === id)); });
    panels.forEach(function (panel) {
      panel.hidden = panel.dataset.guidePanel !== id;
      if (panel.hidden) panel.querySelectorAll('video').forEach(function (video) { video.pause(); });
    });
    moveIndicator(id);
  }
  choices.forEach(function (button) {
    button.querySelectorAll('img').forEach(function (image) { image.draggable = false; });
    button.addEventListener('click', function () {
      select(button.dataset.guideChoice);
      history.replaceState(null, '', '#' + button.dataset.guideChoice);
      if (window.matchMedia('(max-width: 760px)').matches) {
        var panel = panels.find(function (item) { return !item.hidden; });
        if (panel) panel.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    });
  });
  panels.forEach(function (panel) {
    var video = panel.querySelector('video');
    var play = panel.querySelector('.app-guide__play');
    var status = panel.querySelector('.app-guide__video-status');
    if (!video || !play) return;
    function showError() {
      if (status) status.hidden = false;
      play.hidden = true;
    }
    play.addEventListener('click', function () {
      if (status) status.hidden = true;
      video.play().then(function () {
        // Keep keyboard users on an available control after hiding the button.
        video.focus({ preventScroll: true });
      }).catch(showError);
    });
    video.addEventListener('play', function () { play.hidden = true; });
    video.addEventListener('error', showError);
  });
  window.addEventListener('hashchange', function () { select(location.hash.slice(1)); });
  window.addEventListener('resize', function () {
    var active = choices.find(function (button) { return button.getAttribute('aria-pressed') === 'true'; });
    if (active) moveIndicator(active.dataset.guideChoice);
  });
  select(location.hash.slice(1));
  window.requestAnimationFrame(function () { if (choiceNav) choiceNav.classList.add('is-indicator-ready'); });
}());
