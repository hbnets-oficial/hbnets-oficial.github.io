(function () {
  "use strict";

  var sequence = document.querySelector("[data-journey-sequence]");
  if (!sequence) return;

  var cards = Array.from(sequence.querySelectorAll(".easy-journey__step"));
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobileLayout = window.matchMedia("(max-width: 767px)");
  var cardRevealDelay = 400;
  var started = false;
  var resizeFrame = 0;

  function equalizeCardHeights() {
    sequence.style.removeProperty("--journey-card-height");
    if (!mobileLayout.matches || !cards.length) return;

    var maxHeight = cards.reduce(function (height, card) {
      return Math.max(height, card.getBoundingClientRect().height);
    }, 0);

    if (maxHeight) sequence.style.setProperty("--journey-card-height", maxHeight + "px");
  }

  function scheduleCardHeightSync() {
    window.cancelAnimationFrame(resizeFrame);
    resizeFrame = window.requestAnimationFrame(equalizeCardHeights);
  }

  equalizeCardHeights();
  window.addEventListener("resize", scheduleCardHeightSync);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(equalizeCardHeights);

  function showCard(card) {
    var index = cards.indexOf(card);
    if (index < 1 || reducedMotion) {
      card.classList.add("is-journey-visible");
      return;
    }
    var previous = cards[index - 1];
    var x = previous.offsetLeft - card.offsetLeft;
    var y = previous.offsetTop - card.offsetTop;
    var animation = card.animate([
      { transform: "translate(" + x + "px," + y + "px)" },
      { transform: "translate(0px,0px)" }
    ], { duration: 780, easing: "cubic-bezier(.22,.78,.2,1)" });
    card.classList.add("is-journey-visible");
    animation.onfinish = function () { animation.cancel(); };
  }

  function revealSequence() {
    if (started) return;
    started = true;

    if (reducedMotion) {
      cards.forEach(showCard);
      return;
    }

    cards.slice(1).forEach(function (card, index) {
      window.setTimeout(function () {
        showCard(card);
      }, (index + 1) * cardRevealDelay);
    });
  }

  if (!("IntersectionObserver" in window)) {
    revealSequence();
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    if (!entries[0].isIntersecting) return;
    observer.disconnect();
    revealSequence();
  }, { threshold: 0.2 });

  observer.observe(sequence);
})();
