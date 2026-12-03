document.querySelectorAll('[data-combo-speed-picker]').forEach((picker) => {
  const shell = picker.closest('.plans-shell');
  const buttons = Array.from(shell.querySelectorAll('[data-combo-speed]'));
  const panels = Array.from(picker.querySelectorAll('[data-combo-speed-panel]'));
  const visited = new Set();
  const stage = document.createElement('div');
  stage.className = 'hb-combo-stage';
  const speedRow = shell.querySelector('.hb-combo-speeds');
  speedRow.before(stage);
  stage.append(speedRow, picker);
  function selectSpeed(speed) {
    const panel = panels.find((item) => item.dataset.comboSpeedPanel === speed);
    if (!panel) return;
    panels.forEach((item) => { item.hidden = item !== panel; });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.comboSpeed === speed));
    });
    // Hidden tracks have no dimensions. Refresh only after the panel is visible.
    panel.hbCarousel?.refresh();
    if (!visited.has(speed)) panel.hbCarousel?.goTo(matchMedia('(max-width: 767px)').matches ? 1 : 0, { behavior: 'auto', source: 'speed' });
    visited.add(speed);
    picker.dispatchEvent(new CustomEvent('hb:combo-speed-change', { bubbles: true, detail: { speed } }));
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => selectSpeed(button.dataset.comboSpeed));
  });

  function followLinkedCombo() {
    const linkedCard = document.getElementById(location.hash.slice(1));
    const linkedPanel = linkedCard?.closest('[data-combo-speed-panel]');
    if (!linkedPanel || !picker.contains(linkedPanel)) return false;
    selectSpeed(linkedPanel.dataset.comboSpeedPanel);
    const index = Array.from(linkedPanel.querySelectorAll('[data-js-plan]')).indexOf(linkedCard);
    if (index >= 0) linkedPanel.hbCarousel?.goTo(index, { behavior: 'auto', source: 'link' });
    return true;
  }

  if (!followLinkedCombo()) selectSpeed('350');
  window.addEventListener('hashchange', followLinkedCombo);
});
