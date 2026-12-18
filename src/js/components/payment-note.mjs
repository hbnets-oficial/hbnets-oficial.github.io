// Frase do primeiro pagamento: escrita letra por letra, onda e confete.

function setupPaymentNotes() {
 var paymentNoteSelector = [
  ".hb-home-practicality--easy .easy-journey__step--connected .easy-journey__payment-note-copy",
  ".hb-plans .easy-journey__payment-note-copy",
  ".form-page [data-form-payment-badge] .easy-journey__payment-note-copy",
  ".form-page .form-plan-catalog__benefits .easy-journey__payment-note-copy"
 ].join(", ");
 var paymentNotes = Array.prototype.slice.call(document.querySelectorAll(paymentNoteSelector));
 var comboBenefitLists = Array.prototype.slice.call(document.querySelectorAll(".hb-plans--combos .hb-plan-tier__benefits"));
 var comboBenefitCopies = [];
 comboBenefitLists.forEach(function (list) {
  comboBenefitCopies = comboBenefitCopies.concat(Array.prototype.slice.call(list.querySelectorAll(".easy-journey__payment-note-copy")));
 });
 var regularPaymentNotes = paymentNotes.filter(function (note) {
  return !note.closest(".hb-plan-tier__benefit");
 });
 var recommendedChoiceCopy = document.querySelector("[data-form-recommended-choice-copy]");
 if (!paymentNotes.length && !recommendedChoiceCopy) return;

 var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
 var desktopPaymentNoteHover = window.matchMedia("(min-width: 768px) and (hover: hover) and (pointer: fine)");
 var mobilePaymentNoteTap = window.matchMedia("(max-width: 767px)");
 var plansNavigationReplayPending = false;

 function preparePaymentNote(note) {
  var text = (note.textContent || "").replace(/\s+/g, " ").trim();
  if (!text) return;

  // The text is read once by screen readers; the animated letters stay hidden from them.
  note.removeAttribute("aria-label");
  note.textContent = "";
  var spokenText = document.createElement("span");
  spokenText.className = "hb-visually-hidden easy-journey__payment-note-spoken";
  spokenText.textContent = text;
  note.appendChild(spokenText);
  var characterIndex = 0;
  text.split(" ").forEach(function (word, wordIndex) {
   if (wordIndex > 0) {
    note.appendChild(document.createTextNode(" "));
    characterIndex += 1;
   }

   var wordElement = document.createElement("span");
   wordElement.className = "easy-journey__payment-note-word";
   wordElement.setAttribute("aria-hidden", "true");

   Array.from(word).forEach(function (character) {
    var letter = document.createElement("span");
    letter.className = "easy-journey__payment-note-letter";
    letter.setAttribute("aria-hidden", "true");
    letter.style.setProperty("--payment-note-letter-index", String(characterIndex));
    letter.textContent = character;
    wordElement.appendChild(letter);
    characterIndex += 1;
   });

   note.appendChild(wordElement);
  });
}

 function createPaymentConfettiFlight(index, particleCount) {
  var centeredIndex = index - ((particleCount - 1) / 2);
  var spread = centeredIndex * (1.68 / Math.max(1, particleCount - 1)) + (Math.random() - 0.5) * 0.24;
  var distance = 42 + Math.random() * 52;
  return {
   targetX: Math.sin(spread) * distance,
   targetY: 12 + Math.random() * 52,
   apexY: -(30 + Math.random() * 38),
   sway: (Math.random() - 0.5) * 14,
   duration: 860 + Math.random() * 540,
   spin: (Math.random() - 0.5) * 560
  };
 }

 function replayPaymentConfettiCone(paymentNote) {
  if (!paymentNote || reducedMotion.matches || !Element.prototype.animate) return;
  var cone = paymentNote.querySelector(".payment-note-confetti-body");
  if (!cone) return;

  paymentNote.classList.remove("is-payment-note-confetti-replaying", "is-payment-note-confetti-hovering", "is-payment-note-confetti-hover-ended");
  void cone.offsetWidth;
  paymentNote.classList.add("is-payment-note-confetti-replaying");
 }

 function startPaymentConfettiConeHover(paymentNote) {
  if (!paymentNote || reducedMotion.matches || !Element.prototype.animate) return;
  var cone = paymentNote.querySelector(".payment-note-confetti-body");
  if (!cone) return;
  var coneAnimations = typeof cone.getAnimations === "function" ? cone.getAnimations() : [];
  if (paymentNote.classList.contains("is-payment-note-confetti-hovering") || coneAnimations.some(function (animation) {
   return animation.playState === "running";
  })) return;

  paymentNote.classList.remove("is-payment-note-confetti-hovering", "is-payment-note-confetti-hover-ended");
  void cone.offsetWidth;
  paymentNote.classList.add("is-payment-note-confetti-hovering");
  return true;
 }

 function finishPaymentConfettiConeHover(paymentNote) {
  if (!paymentNote) return;
  paymentNote.classList.remove("is-payment-note-confetti-hovering");
  paymentNote.classList.add("is-payment-note-confetti-hover-ended");
 }

 function animatePaymentConfetti(paymentNote, keepPrevious, replayCone) {
  if (!paymentNote || reducedMotion.matches || !Element.prototype.animate) return;
  // Fora da tela (a capa do formulário depois de começar), nada para animar.
  if (!paymentNote.getClientRects().length) return;
  if (replayCone) replayPaymentConfettiCone(paymentNote);
  var particles = Array.from(paymentNote.querySelectorAll(".payment-note-confetti-burst:not(.is-payment-note-confetti-clone)"));
  if (keepPrevious) {
   particles = particles.map(function (particle) {
    var clone = particle.cloneNode(true);
    clone.classList.add("is-payment-note-confetti-clone");
    particle.parentNode.appendChild(clone);
    return clone;
   });
  }
  var particleCount = particles.length;
  particles.forEach(function (particle, index) {
   var flight = createPaymentConfettiFlight(index, particleCount);
   var frames = [];
   for (var frame = 0; frame <= 60; frame += 1) {
    var progress = frame / 60;
    var x = flight.targetX * progress + flight.sway * Math.sin(progress * Math.PI * 2) * (1 - progress);
    var y = flight.apexY * Math.sin(Math.PI * progress) + flight.targetY * progress * progress;
    var flutter = 0.76 + 0.24 * Math.cos(progress * Math.PI * 4 + index);
    var opacity = progress < 0.08 ? progress / 0.08 : progress < 0.7 ? 1 : 1 - ((progress - 0.7) / 0.3);
    frames.push({
     offset: progress,
     opacity: opacity,
     transform: "translate(" + x + "px," + y + "px) rotate(" + (flight.spin * progress) + "deg) scaleX(" + flutter + ")"
    });
   }
   var animation = particle.animate(frames, { duration: flight.duration, easing: "linear", fill: "forwards" });
   if (particle.classList.contains("is-payment-note-confetti-clone")) {
    animation.finished.then(function () {
     particle.remove();
    }).catch(function () {});
   }
  });
 }

 function markPaymentNoteAsWritten(note) {
  if (note.dataset.paymentNoteWritten === "true") return;
  if (reducedMotion.matches) {
   note.dataset.paymentNoteWritten = "true";
   return;
  }
  var letters = Array.from(note.querySelectorAll(".easy-journey__payment-note-letter"));
  var lastLetter = letters[letters.length - 1];
  if (!lastLetter) {
   note.dataset.paymentNoteWritten = "true";
   return;
  }
  var completed = false;
  function complete() {
   if (completed) return;
   completed = true;
   lastLetter.removeEventListener("animationend", complete);
   note.dataset.paymentNoteWritten = "true";
   replayPlansPaymentNoteIfReady(note);
  }
  lastLetter.addEventListener("animationend", complete);
  var lastIndex = Number(lastLetter.style.getPropertyValue("--payment-note-letter-index")) || 0;
  window.setTimeout(complete, lastIndex * 18 + 620);
 }

 function replayPaymentNoteWave(note) {
  if (!note || note.dataset.paymentNoteWritten !== "true" || reducedMotion.matches || !Element.prototype.animate) return;
  var waveColor = window.getComputedStyle(note).getPropertyValue("--payment-note-wave-color").trim() || "#0168EE";
  var waveLayer = document.createElement("span");
  waveLayer.className = "easy-journey__payment-note-hover-wave-layer";
  waveLayer.setAttribute("aria-hidden", "true");
  Array.from(note.childNodes).forEach(function (node) {
   if (node.nodeType === 1 && node.classList.contains("easy-journey__payment-note-hover-wave-layer")) return;
   waveLayer.appendChild(node.cloneNode(true));
  });
  note.appendChild(waveLayer);

  var animations = [];
  Array.from(waveLayer.querySelectorAll(".easy-journey__payment-note-letter")).forEach(function (letter) {
   var animation = letter.animate([
    { color: "transparent", transform: "scale(1)" },
    { color: waveColor, transform: "scale(1.12)", offset: 0.5 },
    { color: "transparent", transform: "scale(1)" }
   ], {
    duration: 520,
    delay: (Number(letter.style.getPropertyValue("--payment-note-letter-index")) || 0) * 18,
    easing: "linear",
    fill: "both"
   });
   animation.id = "payment-note-hover-wave";
   animations.push(animation.finished);
  });
  Promise.all(animations).then(function () {
   waveLayer.remove();
  }).catch(function () {
   waveLayer.remove();
  });
 }

 function revealPaymentNote(note, replay) {
  var paymentNote = note.closest(".easy-journey__payment-note");
  if (!paymentNote) return;
  if (replay) {
   note.classList.remove("is-payment-note-wave-visible");
   note.dataset.paymentNoteWritten = "false";
   paymentNote.classList.remove("is-payment-note-confetti-visible", "is-payment-note-confetti-hovering", "is-payment-note-confetti-hover-ended");
   void note.offsetWidth;
  }
  var isPlansPaymentNote = paymentNote.classList.contains("hb-plans-payment-note");
  if (isPlansPaymentNote && plansNavigationReplayPending) {
   plansNavigationReplayPending = false;
  }
  note.classList.add("is-payment-note-wave-visible");
  markPaymentNoteAsWritten(note);
  var isComboBenefit = paymentNote.classList.contains("hb-plan-tier__benefit");
  if (isComboBenefit) {
   paymentNote.classList.add("is-benefit-revealed");
   if (paymentNote.hasAttribute("data-benefit-confetti") && !reducedMotion.matches && Element.prototype.animate) {
    paymentNote.classList.add("is-payment-note-confetti-visible");
    animatePaymentConfetti(paymentNote);
   }
  }
  if (isComboBenefit || reducedMotion.matches || !Element.prototype.animate) return;
  paymentNote.classList.add("is-payment-note-confetti-visible");
  animatePaymentConfetti(paymentNote);
 }

 function replayPaymentNoteInteraction(note, paymentNote, replayWave) {
  if (!note || !paymentNote || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;
  animatePaymentConfetti(paymentNote, true, true);
  if (replayWave !== false) replayPaymentNoteWave(note);
 }

 function replayPaymentNoteActivation(note, paymentNote) {
  if (!note || !paymentNote || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;
  if (!startPaymentConfettiConeHover(paymentNote)) return;
  animatePaymentConfetti(paymentNote, true);
 }

 function prepareComboBenefitStack(list) {
  if (!list || list.dataset.benefitSequenceStarted === "true") return;
  list.classList.remove("is-benefit-sequence-ready");
  var benefits = Array.prototype.slice.call(list.querySelectorAll(".hb-plan-tier__benefit"));
  var horizontal = window.matchMedia("(min-width: 1280px)").matches;
  var firstBenefitRect = benefits[0] && benefits[0].getBoundingClientRect();
  benefits.forEach(function (benefit, index) {
   if (!index) return;
   var benefitRect = benefit.getBoundingClientRect();
   benefit.style.setProperty("--benefit-sequence-offset-x", horizontal ? (firstBenefitRect.left - benefitRect.left) + "px" : "0px");
   benefit.style.setProperty("--benefit-sequence-offset-y", horizontal ? "0px" : (firstBenefitRect.top - benefitRect.top) + "px");
  });
  list.classList.add("is-benefit-sequence-ready");
 }

 function comboBenefitTextDuration(note) {
  var letterCount = note.querySelectorAll(".easy-journey__payment-note-letter").length;
  return letterCount ? 280 + (letterCount - 1) * 8 : 0;
 }

 function startComboBenefitSequence(list) {
  if (!list || list.dataset.benefitSequenceStarted === "true") return;
  list.dataset.benefitSequenceStarted = "true";
  list.classList.add("is-benefit-sequence-started");
  var benefits = Array.prototype.slice.call(list.querySelectorAll(".hb-plan-tier__benefit"));

  function revealNext(index) {
   var benefit = benefits[index];
   var note = benefit && benefit.querySelector(".easy-journey__payment-note-copy");
   if (!benefit || !note) return;
   benefit.classList.add("is-benefit-entering");

   function revealTextAndContinue() {
    revealPaymentNote(note);
    var wait = 280;
    window.setTimeout(function () { revealNext(index + 1); }, wait);
   }

   if (index === 0) {
    revealTextAndContinue();
    return;
   }

   var horizontal = window.matchMedia("(min-width: 1280px)").matches;
   var previousBenefitRect = benefits[index - 1].getBoundingClientRect();
   var benefitRect = benefit.getBoundingClientRect();
   var currentOffsetX = parseFloat(benefit.style.getPropertyValue("--benefit-sequence-offset-x")) || 0;
   var currentOffsetY = parseFloat(benefit.style.getPropertyValue("--benefit-sequence-offset-y")) || 0;
   benefit.classList.add("is-benefit-sequence-positioning");
   benefit.style.setProperty("--benefit-sequence-offset-x", horizontal ? (currentOffsetX + previousBenefitRect.left - benefitRect.left) + "px" : "0px");
   benefit.style.setProperty("--benefit-sequence-offset-y", horizontal ? "0px" : (currentOffsetY + previousBenefitRect.top - benefitRect.top) + "px");
   void benefit.offsetWidth;
   benefit.classList.remove("is-benefit-sequence-positioning");
   void benefit.offsetWidth;

   var completed = false;
   var fallbackTimer;
   function finishEntry() {
    if (completed) return;
    completed = true;
    window.clearTimeout(fallbackTimer);
    benefit.removeEventListener("transitionend", onTransitionEnd);
    revealTextAndContinue();
   }
   function onTransitionEnd(event) {
    if (event.target !== benefit || event.propertyName !== "transform") return;
    finishEntry();
   }

   benefit.addEventListener("transitionend", onTransitionEnd);
   fallbackTimer = window.setTimeout(finishEntry, 320);
   window.requestAnimationFrame(function () {
    benefit.classList.add("is-benefit-sequence-settled");
   });
  }

  revealNext(0);
 }

 function replayPlansPaymentNoteIfReady(note) {
  if (!plansNavigationReplayPending || !note) return;
  var paymentNote = note.closest(".hb-plans-payment-note");
  if (!paymentNote || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;

  plansNavigationReplayPending = false;
  if (reducedMotion.matches || !Element.prototype.animate) return;
  replayPaymentNoteInteraction(note, paymentNote);
 }

 function replayPlansPaymentNote() {
  var paymentNote = document.querySelector(".hb-plans-payment-note");
  var note = paymentNote && paymentNote.querySelector(".easy-journey__payment-note-copy");
  if (!paymentNote || !note) return;

  var replayCount = Number(paymentNote.dataset.paymentNoteNavigationReplay) || 0;
  paymentNote.dataset.paymentNoteNavigationReplay = String(replayCount + 1);
  plansNavigationReplayPending = true;
  replayPlansPaymentNoteIfReady(note);
 }

 window.addEventListener("hb:plans-arrived", replayPlansPaymentNote);

 paymentNotes.forEach(preparePaymentNote);
 if (recommendedChoiceCopy) preparePaymentNote(recommendedChoiceCopy);

 function bindPaymentNoteInteraction(note) {
  var paymentNote = note.closest(".easy-journey__payment-note");
  var icon = paymentNote && paymentNote.querySelector(".easy-journey__payment-note-icon");
  if (!icon) return;
  paymentNote.addEventListener("animationend", function (event) {
   if (event.animationName !== "easy-payment-note-confetti-hover-wobble") return;
   finishPaymentConfettiConeHover(paymentNote);
  });
  paymentNote.addEventListener("mouseenter", function () {
   if (!desktopPaymentNoteHover.matches || !paymentNote.classList.contains("is-payment-note-confetti-visible") || note.dataset.paymentNoteWritten !== "true") return;
   replayPaymentNoteActivation(note, paymentNote);
  });
  paymentNote.addEventListener("click", function () {
   if (!mobilePaymentNoteTap.matches) return;
   replayPaymentNoteActivation(note, paymentNote);
  });
 }

 paymentNotes.forEach(bindPaymentNoteInteraction);
 if (recommendedChoiceCopy) {
  bindPaymentNoteInteraction(recommendedChoiceCopy);
  window.addEventListener("hb:form-recommended-choice", function () {
   if (!recommendedChoiceCopy.querySelector(".easy-journey__payment-note-letter")) {
    preparePaymentNote(recommendedChoiceCopy);
   }
   var badge = recommendedChoiceCopy.closest("[data-form-recommended-choice]");
   if (badge) {
    badge.classList.remove("is-revealing");
    if (!reducedMotion.matches) {
     void badge.offsetWidth;
     badge.classList.add("is-revealing");
    }
   }
   revealPaymentNote(recommendedChoiceCopy, recommendedChoiceCopy.dataset.paymentNoteRevealed === "true");
   recommendedChoiceCopy.dataset.paymentNoteRevealed = "true";
  });
 }

 if (reducedMotion.matches || !("IntersectionObserver" in window)) {
  regularPaymentNotes.forEach(function (note) { revealPaymentNote(note); });
  comboBenefitCopies.forEach(function (note) { revealPaymentNote(note); });
  return;
 }

 var pendingPaymentReveals = new WeakMap();
 var observer = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
   if (!entry.isIntersecting) {
    window.clearTimeout(pendingPaymentReveals.get(entry.target));
    pendingPaymentReveals.delete(entry.target);
    return;
   }
   if (pendingPaymentReveals.has(entry.target)) return;
   pendingPaymentReveals.set(entry.target, window.setTimeout(function () {
    pendingPaymentReveals.delete(entry.target);
    observer.unobserve(entry.target);
    revealPaymentNote(entry.target);
   }, 400));
  });
 }, {
  rootMargin: "0px",
  threshold: 0
 });

 regularPaymentNotes.forEach(function (note) {
  observer.observe(note);
 });

 var comboSequenceObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
   if (!entry.isIntersecting) return;
   comboSequenceObserver.unobserve(entry.target);
   window.setTimeout(function () { startComboBenefitSequence(entry.target); }, 180);
  });
 }, {
  rootMargin: "0px",
  threshold: 0.12
 });
 comboBenefitLists.forEach(function (list) {
  prepareComboBenefitStack(list);
  comboSequenceObserver.observe(list);
 });
 window.addEventListener("resize", function () {
  comboBenefitLists.forEach(prepareComboBenefitStack);
 });
}

setupPaymentNotes();
