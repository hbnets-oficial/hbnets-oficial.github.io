// Brilho que segue o ponteiro nos botões.

function setPointerFollowGlow(button, event) {
 var rect = button.getBoundingClientRect();
 button.style.setProperty("--plan-hover-x", (event.clientX - rect.left) + "px");
 button.style.setProperty("--plan-hover-y", (event.clientY - rect.top) + "px");
}

export function bindPointerFollowGlow(button) {
 if (!(button instanceof HTMLElement)) {
  return;
 }

 if (button.__hbPointerGlowBound) {
  return;
 }

 button.__hbPointerGlowBound = true;

 button.addEventListener("pointermove", function (event) {
  if (event.pointerType === "touch") {
   return;
  }

  setPointerFollowGlow(button, event);
 }, { passive: true });
}

document.addEventListener("pointermove", function (event) {
 if (event.pointerType === "touch") {
  return;
 }

 var target = event.target;
 var button = target instanceof Element
  ? target.closest("[data-js-plan-subscribe], [data-form-plan-option]")
  : null;
 if (button) {
  setPointerFollowGlow(button, event);
 }
}, { passive: true });
