// Touch feedback follows the finger without intercepting native activation or scrolling.
const controls = 'button, a[href], summary, [role="button"], input[type="submit"], input[type="button"]';
let touchMode = matchMedia('(hover: none), (pointer: coarse)').matches;
let pressed = null;

function markIdle(root) {
  if (root.matches?.(controls)) root.classList.add('hb-touch-idle');
  root.querySelectorAll?.(controls).forEach((control) => control.classList.add('hb-touch-idle'));
}
function enableTouchMode() {
  if (touchMode) return;
  touchMode = true;
  markIdle(document.body);
}
function restoreStyle(control, name, saved) {
  if (saved.value) control.style.setProperty(name, saved.value, saved.priority);
  else control.style.removeProperty(name);
}
function cancelVisual() {
  if (!pressed) return;
  pressed.cancelled = true;
  pressed.control.classList.add('hb-touch-idle');
  pressed.control.classList.remove('hb-touch-pressed');
  pressed.control.style.setProperty('scale', '1', 'important');
}
function release() {
  if (!pressed) return;
  const { control, scale, transition } = pressed;
  control.classList.add('hb-touch-idle');
  control.classList.remove('hb-touch-pressed');
  restoreStyle(control, 'scale', scale);
  restoreStyle(control, 'transition', transition);
  pressed = null;
}
if (touchMode) markIdle(document.body);
new MutationObserver((records) => {
  if (touchMode) records.forEach((record) => record.addedNodes.forEach((node) => markIdle(node)));
}).observe(document.body, { childList: true, subtree: true });

document.addEventListener('pointerover', (event) => {
  const control = event.target.closest?.(controls);
  if (event.pointerType === 'touch' || event.pointerType === 'pen') {
    enableTouchMode();
    if (control && pressed?.control !== control) control.classList.add('hb-touch-idle');
  } else if (event.pointerType === 'mouse') control?.classList.remove('hb-touch-idle');
}, { capture: true, passive: true });

document.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
  enableTouchMode();
  release();
  const control = event.target.closest?.(controls);
  if (!event.isPrimary || !control || control.matches(':disabled, [aria-disabled="true"]')) return;
  const saved = (name) => ({ value: control.style.getPropertyValue(name), priority: control.style.getPropertyPriority(name) });
  pressed = { control, pointerId: event.pointerId, x: event.clientX, y: event.clientY, cancelled: false, scale: saved('scale'), transition: saved('transition') };
  control.classList.remove('hb-touch-idle');
  control.classList.add('hb-touch-pressed');
  control.style.setProperty('transition', matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'scale 120ms cubic-bezier(.22, 1, .36, 1)', 'important');
  control.style.setProperty('scale', '.97', 'important');
}, { capture: true, passive: true });

document.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'mouse') event.target.closest?.(controls)?.classList.remove('hb-touch-idle');
  if (!pressed || pressed.cancelled || event.pointerId !== pressed.pointerId) return;
  const rect = pressed.control.getBoundingClientRect();
  const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  if (outside || Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) > 10) cancelVisual();
}, { capture: true, passive: true });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((name) => document.addEventListener(name, (event) => {
  if (pressed?.pointerId === event.pointerId) release();
}, { capture: true, passive: true }));
document.addEventListener('keydown', (event) => event.target.closest?.(controls)?.classList.remove('hb-touch-idle'), true);
window.addEventListener('blur', release);
document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
