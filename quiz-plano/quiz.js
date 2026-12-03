(function () {
  "use strict";

  var steps = [
    {
      "id": "people",
      "title": "Quem vai aproveitar essa internet com você?",
      "options": [
        {
          "value": "one",
          "label": "Só eu",
          "image": "../imgs/quiz-options/mockup-people-one.webp",
          "score": 0
        },
        {
          "value": "two-three",
          "label": "Eu e mais uma ou duas pessoas",
          "image": "../imgs/quiz-options/mockup-people-two.webp",
          "score": 1
        },
        {
          "value": "four-five",
          "label": "Uma casa com quatro ou cinco pessoas",
          "image": "../imgs/quiz-options/mockup-people-four.webp",
          "score": 3
        },
        {
          "value": "six-plus",
          "label": "Uma casa com seis pessoas ou mais",
          "image": "../imgs/quiz-options/mockup-people-six.webp",
          "score": 5
        }
      ]
    },
    {
      "id": "routine",
      "title": "O que você mais gosta de fazer na internet?",
      "options": [
        {
          "value": "light",
          "label": "Conversar e ver as redes sociais",
          "image": "../imgs/quiz-options/mockup-phone.webp",
          "score": 0
        },
        {
          "value": "streaming",
          "label": "Curtir filmes, séries e vídeos",
          "image": "../imgs/quiz-options/mockup-tv.webp",
          "score": 1
        },
        {
          "value": "work-games",
          "label": "Jogar online",
          "image": "../imgs/quiz-options/mockup-game.webp",
          "score": 3
        },
        {
          "value": "mixed-heavy",
          "label": "Um pouco de tudo isso",
          "image": "../imgs/quiz-options/mockup-tv.webp",
          "companions": ["../imgs/quiz-options/mockup-game.webp", "../imgs/quiz-options/mockup-laptop.webp"],
          "score": 3
        }
      ]
    },
    {
      "id": "simultaneous",
      "title": "Quando todo mundo está em casa, como é por aí?",
      "options": [
        {
          "value": "one-task",
          "label": "Usamos mais um de cada vez",
          "image": "../imgs/quiz-options/mockup-phone.webp",
          "score": 0
        },
        {
          "value": "some-tasks",
          "label": "Um vê TV, outro usa o celular",
          "image": "../imgs/quiz-options/mockup-tv.webp",
          "companions": ["../imgs/quiz-options/mockup-phone.webp"],
          "score": 1
        },
        {
          "value": "many-tasks",
          "label": "Cada um na sua tela",
          "image": "../imgs/quiz-options/mockup-laptop.webp",
          "companions": ["../imgs/quiz-options/mockup-phone.webp", "../imgs/quiz-options/mockup-tv.webp"],
          "score": 3
        },
        {
          "value": "parallel-heavy",
          "label": "Tem filme, jogo e chamada ao mesmo tempo",
          "image": "../imgs/quiz-options/mockup-tv.webp",
          "companions": ["../imgs/quiz-options/mockup-game.webp", "../imgs/quiz-options/mockup-laptop.webp"],
          "score": 5
        }
      ]
    },
    {
      "id": "files",
      "title": "Você costuma baixar jogos ou enviar vídeos e arquivos?",
      "options": [
        {
          "value": "rare",
          "label": "Quase nunca",
          "image": "../imgs/quiz-options/mockup-phone.webp",
          "score": 0
        },
        {
          "value": "sometimes",
          "label": "Só de vez em quando",
          "image": "../imgs/quiz-options/mockup-upload-single.webp",
          "score": 1
        },
        {
          "value": "often",
          "label": "Faz parte da minha semana",
          "image": "../imgs/quiz-options/mockup-upload-weekly.webp",
          "score": 3
        },
        {
          "value": "daily",
          "label": "Todo dia, e são arquivos grandes",
          "image": "../imgs/quiz-options/mockup-transfer.webp",
          "score": 5
        }
      ]
    },
    {
      "id": "priority",
      "title": "O que uma internet boa precisa deixar você fazer?",
      "options": [
        {
          "value": "relax",
          "label": "Curtir sem ficar travando",
          "image": "../imgs/quiz-options/mockup-tv.webp",
          "score": 0
        },
        {
          "value": "focus",
          "label": "Trabalhar e estudar com tranquilidade",
          "image": "../imgs/quiz-options/mockup-laptop.webp",
          "score": 0
        },
        {
          "value": "coverage",
          "label": "Usar pela casa com sinal bom",
          "image": "../imgs/quiz-options/mockup-people-one.webp",
          "score": 0
        },
        {
          "value": "together",
          "label": "Todo mundo usar à vontade",
          "image": "../imgs/quiz-options/mockup-people-four.webp",
          "score": 0
        }
      ]
    }
  ];

  var plans = [
    {
      max: 5,
      slug: "150",
      name: "Home",
      speed: "150",
      price: "R$ 84,99/m&ecirc;s",
      reason: "Combina com casas menores que alternam streaming, chamadas e estudos, sem muitas atividades pesadas juntas.",
      headline: "Conforto no dia a dia, sem exagero.",
      summary: "Voc&ecirc; descreveu uma rotina com alguns usos juntos, mas sem carga pesada constante. Os 150 Mega d&atilde;o a folga necess&aacute;ria sem subir a conta &agrave; toa.",
      honesty: "Tem plano mais r&aacute;pido, claro. Mas pelas suas respostas, voc&ecirc; ainda n&atilde;o precisa pagar por ele.",
      image: "../assets/quiz-results/plano-150.webp",
      imageAlt: "Casal usando televis&atilde;o e tablet ao mesmo tempo em casa",
      features: ["Internet de 150 Mega", "Roteador Wi-Fi 6 incluso", "Instala&ccedil;&atilde;o gr&aacute;tis", "Sem fidelidade"]
    },
    {
      max: 10,
      slug: "250",
      name: "Fast",
      speed: "250",
      price: "R$ 104,99/m&ecirc;s",
      reason: "Entrega equil&iacute;brio para uma casa conectada, com v&aacute;rias telas e atividades dividindo a rede.",
      headline: "O ponto certo entre pre&ccedil;o e folga.",
      summary: "Suas respostas mostram uso simult&acirc;neo moderado, com mais gente e aparelhos ativos. Os 250 Mega equilibram conforto e valor sem escolher velocidade extra por precau&ccedil;&atilde;o.",
      honesty: "A ideia aqui n&atilde;o &eacute; vender o maior plano: &eacute; deixar sua casa confort&aacute;vel pelo valor certo.",
      image: "../assets/quiz-results/plano-250.webp",
      imageAlt: "Fam&iacute;lia usando notebook, televis&atilde;o e celular em uma rotina equilibrada",
      features: ["Internet de 250 Mega", "Roteador Wi-Fi 6 incluso", "Instala&ccedil;&atilde;o gr&aacute;tis", "Sem fidelidade"]
    },
    {
      max: 16,
      slug: "350",
      name: "Ultra",
      speed: "350",
      price: "R$ 124,99/m&ecirc;s",
      reason: "Faz sentido quando trabalho, jogos, streaming e muitos aparelhos precisam funcionar juntos.",
      headline: "Sua rotina pede uma folga de verdade.",
      summary: "Voc&ecirc; relatou atividades exigentes acontecendo juntas e uma rotina que sente a disputa pela rede. Os 350 Mega oferecem uma folga coerente sem pular para o topo.",
      honesty: "Indicamos o Ultra porque existe uso pesado simult&acirc;neo. N&atilde;o porque ele custa mais.",
      image: "../assets/quiz-results/plano-350.webp",
      imageAlt: "Casa usando jogos, streaming e home office simultaneamente",
      features: ["Internet de 350 Mega", "Roteador Wi-Fi 6 incluso", "Ponto extra com Wi-Fi Mesh", "Instala&ccedil;&atilde;o gr&aacute;tis", "Sem fidelidade"]
    },
    {
      max: 99,
      slug: "650",
      name: "Hyper",
      speed: "650",
      price: "R$ 164,99/m&ecirc;s",
      reason: "Indicado apenas quando a casa tem muitos aparelhos e v&aacute;rias atividades exigentes em paralelo.",
      headline: "Aqui, a pot&ecirc;ncia extra faz sentido.",
      summary: "As respostas apontam uma casa muito movimentada, com muitos aparelhos e atividades exigentes em paralelo. Os 650 Mega fazem sentido nesse cen&aacute;rio espec&iacute;fico, n&atilde;o como escolha padr&atilde;o.",
      honesty: "O Hyper s&oacute; aparece quando v&aacute;rios sinais de uso intenso aparecem juntos. Se a sua rotina n&atilde;o for assim, um plano menor &eacute; mais justo.",
      image: "../assets/quiz-results/plano-650.webp",
      imageAlt: "Fam&iacute;lia grande usando muitos dispositivos e telas ao mesmo tempo",
      features: ["Internet de 650 Mega", "Roteador Wi-Fi 6 incluso", "Ponto extra com Wi-Fi Mesh", "Instala&ccedil;&atilde;o gr&aacute;tis", "Sem fidelidade"]
    }
  ];

  var state = {
    index: 0,
    answers: {},
    buttonProgress: 0
  };
  var resultLoadingTimer = 0;
  var resultLoadingScreenTimer = 0;
  var resultLoadingScreenDelay = 800;
  var resultLoadingMinimumDelay = 6200;
  var resultLoadingMessageTimers = [];
  var resultDetailsCloseTimer = 0;
  var questionTransitionTimer = 0;
  var questionTransitionState = null;
  var exactPlanCardsPromise = null;
  var confettiAnimationFrame = 0;
  var confettiRemovalTimer = 0;
  var resultHeadlineTimer = 0;
  var quizEntryFrame = 0;
  var quizEntryTimer = 0;
  var selectionErrorTimer = 0;
  var startButtonMorphTimer = 0;
  var startButtonMorphState = null;
  var quizTouchGestures = new Map();
  var pendingTouchActivations = new WeakMap();
  var suppressedTouchClicks = new WeakMap();

  var card = document.querySelector("[data-js-quiz-card]");
  var startPanel = document.querySelector("[data-js-quiz-start]");
  var startButton = document.querySelector("[data-js-quiz-start-button]");
  var startActions = document.querySelector("[data-js-quiz-start-actions]");
  var questionActions = document.querySelector("[data-js-quiz-question-actions]");
  var result = document.querySelector("[data-js-quiz-result]");
  var quizLayout = document.querySelector("[data-js-quiz-layout]");
  var questionViewport = document.querySelector("[data-js-quiz-question-viewport]");
  var questionPanel = document.querySelector("[data-js-quiz-question-panel]");
  var questionTitle = document.querySelector("[data-js-quiz-question-title]");
  var optionsEl = document.querySelector("[data-js-quiz-options]");
  var prevButton = document.querySelector("[data-js-quiz-prev]");
  var nextButton = document.querySelector("[data-js-quiz-next]");
  var nextButtonLabel = nextButton ? nextButton.querySelector("[data-js-quiz-next-label]") : null;

  if (
    !card ||
    !result ||
    !optionsEl ||
    !nextButton ||
    !prevButton ||
    !startActions ||
    !questionActions ||
    !questionViewport ||
    !questionPanel ||
    !questionTitle
  ) return;

  function currentStep() {
    return steps[state.index];
  }

  function selectedValue() {
    return state.answers[currentStep().id];
  }

  function clearSelectionError() {
    if (selectionErrorTimer) {
      window.clearTimeout(selectionErrorTimer);
      selectionErrorTimer = 0;
    }
    optionsEl.classList.remove("has-selection-error");
  }

  function showSelectionError() {
    clearSelectionError();
    optionsEl.classList.add("has-selection-error");
    selectionErrorTimer = window.setTimeout(function () {
      optionsEl.classList.remove("has-selection-error");
      selectionErrorTimer = 0;
    }, 2000);
  }

  function finishQuestionSlide() {
    var transition = questionTransitionState;
    if (!transition) {
      questionViewport.classList.remove("is-transitioning");
      return;
    }

    window.clearTimeout(questionTransitionTimer);
    questionTransitionTimer = 0;
    if (transition.oldPanel && transition.oldPanel.parentNode) {
      transition.oldPanel.parentNode.removeChild(transition.oldPanel);
    }
    questionPanel.classList.remove("quiz-question--incoming");
    questionPanel.removeAttribute("inert");
    questionPanel.style.transform = "";
    questionPanel.style.transition = "";
    questionViewport.classList.remove("is-transitioning");
    questionTransitionState = null;
  }

  function beginQuestionSlide(direction) {
    if (
      !questionViewport ||
      !questionPanel ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return null;

    finishQuestionSlide();
    questionViewport.classList.add("is-transitioning");

    var oldPanel = questionPanel.cloneNode(true);
    oldPanel.removeAttribute("data-js-quiz-question-panel");
    oldPanel.setAttribute("aria-hidden", "true");
    oldPanel.setAttribute("inert", "");
    oldPanel.querySelectorAll("[data-js-quiz-question-title], [data-js-quiz-options]").forEach(function (element) {
      element.removeAttribute("data-js-quiz-question-title");
      element.removeAttribute("data-js-quiz-options");
    });
    oldPanel.classList.add("quiz-question--outgoing");
    oldPanel.style.transition = "none";
    oldPanel.style.transform = "translateX(0)";
    questionViewport.appendChild(oldPanel);

    questionTransitionState = {
      direction: direction === "backward" ? "backward" : "forward",
      oldPanel: oldPanel
    };
    return questionTransitionState;
  }

  function startQuestionSlide(transition) {
    if (!transition || transition !== questionTransitionState) return;

    questionPanel.classList.add("quiz-question--incoming");
    questionPanel.style.transition = "none";
    questionPanel.style.transform = transition.direction === "backward"
      ? "translateX(calc(-100% - var(--quiz-question-slide-gap)))"
      : "translateX(calc(100% + var(--quiz-question-slide-gap)))";
    questionPanel.getBoundingClientRect();
    questionPanel.style.transition = "";
    transition.oldPanel.style.transition = "";

    window.requestAnimationFrame(function () {
      if (questionTransitionState !== transition) return;
      questionPanel.style.transform = "translateX(0)";
      transition.oldPanel.style.transform = transition.direction === "backward"
        ? "translateX(calc(100% + var(--quiz-question-slide-gap)))"
        : "translateX(calc(-100% - var(--quiz-question-slide-gap)))";
    });

    questionTransitionTimer = window.setTimeout(finishQuestionSlide, 320);
  }

  function updateOptionSelection(selected) {
    clearSelectionError();
    nextButtonLabel.textContent = state.index === steps.length - 1 && Boolean(selected) ? "Ver seu plano" : "Continuar";
    optionsEl.classList.toggle("has-selection", Boolean(selected));
    nextButton.classList.toggle("is-ready", state.index === steps.length - 1 && Boolean(selected));
    optionsEl.querySelectorAll("[data-js-quiz-option]").forEach(function (button) {
      var isSelected = button.getAttribute("data-value") === selected;
      button.classList.toggle("is-selected", isSelected);
      button.setAttribute("aria-pressed", isSelected ? "true" : "false");
    });
    updateNextButtonProgress(getAnswerProgress());
  }

  function getAnswerProgress() {
    var answeredCount = steps.reduce(function (total, step) {
      return total + (state.answers[step.id] ? 1 : 0);
    }, 0);

    return Math.round((answeredCount / steps.length) * 100);
  }

  function updateNextButtonProgress() {
    var progress = arguments.length > 0 && typeof arguments[0] === "number"
      ? Math.min(Math.max(arguments[0], 0), 100)
      : state.buttonProgress;

    state.buttonProgress = progress;
    nextButton.style.setProperty("--quiz-button-progress", progress + "%");
    nextButton.classList.toggle("is-complete", progress >= 100);
  }

  function clearQuizEntryAnimation() {
    if (quizEntryFrame) {
      window.cancelAnimationFrame(quizEntryFrame);
      quizEntryFrame = 0;
    }
    if (quizEntryTimer) {
      window.clearTimeout(quizEntryTimer);
      quizEntryTimer = 0;
    }
    card.classList.remove("quiz-card--entering", "quiz-card--entered");
  }

  function animateQuizEntry() {
    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    clearQuizEntryAnimation();
    card.classList.add("quiz-card--entering");

    if (reducedMotion) {
      card.classList.add("quiz-card--entered");
      return;
    }

    quizEntryFrame = window.requestAnimationFrame(function () {
      quizEntryFrame = 0;
      if (card.hidden) return;

      card.classList.add("quiz-card--entered");
      quizEntryTimer = window.setTimeout(function () {
        clearQuizEntryAnimation();
      }, 520);
    });
  }

  function showQuestionInterface(options) {
    var settings = options || {};

    startPanel.hidden = true;
    card.hidden = false;
    if (quizLayout) quizLayout.classList.add("is-quiz-active");
    animateQuizEntry();

    startActions.hidden = true;
    questionActions.hidden = false;
    prevButton.hidden = false;
    if (settings.focusFirstOption !== false) {
      var firstOption = optionsEl.querySelector("[data-js-quiz-option]");
      if (firstOption) firstOption.focus({ preventScroll: true });
    }
  }

  function finishStartButtonMorph() {
    if (!startButtonMorphState) return;

    window.clearTimeout(startButtonMorphTimer);
    startButtonMorphTimer = 0;
    nextButton.style.visibility = "";
    prevButton.disabled = false;
    startButton.disabled = false;
    startButton.removeAttribute("aria-busy");

    var originalState = startButtonMorphState;
    startButtonMorphState = null;
    startButton.className = originalState.className;
    startButton.innerHTML = originalState.innerHTML;
    if (originalState.style === null) {
      startButton.removeAttribute("style");
    } else {
      startButton.setAttribute("style", originalState.style);
    }
    startActions.appendChild(startButton);

    var firstOption = optionsEl.querySelector("[data-js-quiz-option]");
    if (firstOption) firstOption.focus({ preventScroll: true });
  }

  function animateStartButtonToQuestion() {
    var sourceRect = startButton.getBoundingClientRect();
    startButtonMorphState = {
      className: startButton.className,
      innerHTML: startButton.innerHTML,
      style: startButton.getAttribute("style")
    };

    startButton.classList.add("quiz-start__button--morphing", "quiz-btn--next");
    startButton.innerHTML = nextButton.innerHTML;
    nextButton.style.visibility = "hidden";
    prevButton.disabled = true;
    document.body.appendChild(startButton);
    showQuestionInterface({ focusFirstOption: false });

    var targetRect = nextButton.getBoundingClientRect();
    startButton.style.position = "fixed";
    startButton.style.left = sourceRect.left + "px";
    startButton.style.top = sourceRect.top + "px";
    startButton.style.right = "auto";
    startButton.style.bottom = "auto";
    startButton.style.width = sourceRect.width + "px";
    startButton.style.height = sourceRect.height + "px";
    startButton.style.minWidth = "0";
    startButton.style.minHeight = "0";
    startButton.style.maxWidth = "none";
    startButton.style.margin = "0";
    startButton.style.zIndex = "100";
    startButton.style.setProperty("transition", "none", "important");
    startButton.getBoundingClientRect();
    startButton.style.removeProperty("transition");

    window.requestAnimationFrame(function () {
      if (!startButtonMorphState) return;
      startButton.style.left = targetRect.left + "px";
      startButton.style.top = targetRect.top + "px";
      startButton.style.width = targetRect.width + "px";
      startButton.style.height = targetRect.height + "px";
    });

    startButtonMorphTimer = window.setTimeout(finishStartButtonMorph, 560);
  }

  function revealQuiz() {
    if (!startPanel || !startButton) {
      card.hidden = false;
      return;
    }

    if (startButtonMorphState || startButton.disabled) return;

    startButton.setAttribute("aria-busy", "true");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showQuestionInterface();
      return;
    }
    animateStartButtonToQuestion();
  }

  function renderStep(options) {
    var settings = options || {};
    clearSelectionError();
    var questionSlide = settings.animate !== false ? beginQuestionSlide(settings.direction) : null;
    var step = currentStep();
    var selected = selectedValue();
    questionTitle.textContent = step.title;
    nextButtonLabel.textContent = state.index === steps.length - 1 && Boolean(selected) ? "Ver seu plano" : "Continuar";
    updateNextButtonProgress(getAnswerProgress());
    nextButton.classList.toggle("is-ready", state.index === steps.length - 1 && Boolean(selected));
    optionsEl.classList.toggle("has-selection", Boolean(selected));

    optionsEl.innerHTML = "";
    step.options.forEach(function (option) {
      var isSelected = option.value === selected;
      var button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option" + (isSelected ? " is-selected" : "");
      button.setAttribute("data-js-quiz-option", "");
      button.setAttribute("data-value", option.value);
      button.setAttribute("aria-pressed", isSelected ? "true" : "false");
      var images = [option.image].concat(option.companions || []);
      var visual = images.map(function (source) {
        return '<img class="quiz-option__image" src="' + source + '" width="384" height="384" decoding="async" alt="" aria-hidden="true">';
      }).join("");
      button.innerHTML = '<span class="quiz-option__visual' + (images.length > 1 ? ' quiz-option__visual--group' : '') + '" aria-hidden="true">' + visual + '</span><span class="quiz-option__copy"><strong>' + option.label + "</strong></span>";
      optionsEl.appendChild(button);
    });

    if (questionSlide) startQuestionSlide(questionSlide);
  }

  function selectQuizOption(button) {
    if (!button || !optionsEl.contains(button) || nextButton.classList.contains("is-loading")) return;

    var nextValue = button.getAttribute("data-value");
    var currentValue = selectedValue();
    if (currentValue === nextValue) {
      delete state.answers[currentStep().id];
      updateOptionSelection("");
      return;
    }

    state.answers[currentStep().id] = nextValue;
    updateOptionSelection(nextValue);
  }

  function advanceQuiz() {
    if (nextButton.disabled || questionTransitionState) return;
    if (!selectedValue()) {
      showSelectionError();
      return;
    }

    if (state.index === steps.length - 1) {
      startResultLoading();
      return;
    }

    clearQuizEntryAnimation();
    state.index += 1;
    renderStep({ direction: "forward" });
  }

  function goBackQuiz() {
    if (prevButton.disabled || questionTransitionState) return;
    if (state.index === 0) {
      clearQuizEntryAnimation();
      card.hidden = true;
      startPanel.hidden = false;
      startActions.hidden = false;
      questionActions.hidden = true;
      prevButton.hidden = true;
      startButton.disabled = false;
      startButton.removeAttribute("aria-busy");
      state.answers = {};
      state.buttonProgress = 0;
      renderStep({ animate: false });
      if (quizLayout) quizLayout.classList.remove("is-quiz-active");
      startButton.focus({ preventScroll: true });
      return;
    }
    state.index -= 1;
    renderStep({ direction: "backward" });
  }

  function getQuizControlFromTarget(target) {
    if (!(target instanceof Element)) return null;

    var option = target.closest("[data-js-quiz-option]");
    if (option && optionsEl.contains(option)) return option;
    if (startButton && (target === startButton || startButton.contains(target))) return startButton;
    if (nextButton && (target === nextButton || nextButton.contains(target))) return nextButton;
    if (prevButton && (target === prevButton || prevButton.contains(target))) return prevButton;
    return null;
  }

  function beginQuizTouchGesture(event) {
    if (event.pointerType !== "touch") return;

    var control = getQuizControlFromTarget(event.target);
    if (!control) return;

    pendingTouchActivations.delete(control);
    suppressedTouchClicks.delete(control);
    quizTouchGestures.set(event.pointerId, {
      control: control,
      startX: event.clientX,
      startY: event.clientY,
      moved: false
    });
  }

  function moveQuizTouchGesture(event) {
    if (event.pointerType !== "touch") return;

    var gesture = quizTouchGestures.get(event.pointerId);
    if (!gesture) return;

    if (
      Math.abs(event.clientX - gesture.startX) > 8 ||
      Math.abs(event.clientY - gesture.startY) > 8
    ) gesture.moved = true;
  }

  function cancelQuizTouchGesture(event) {
    if (event.pointerType === "touch") quizTouchGestures.delete(event.pointerId);
  }

  function activateQuizControl(control) {
    if (!control || control.disabled) return;
    if (control.matches("[data-js-quiz-option]")) {
      selectQuizOption(control);
      return;
    }
    if (control === startButton) {
      revealQuiz();
      return;
    }
    if (control === nextButton) {
      advanceQuiz();
      return;
    }
    if (control === prevButton) goBackQuiz();
  }

  function finishQuizTouchGesture(event) {
    if (event.pointerType !== "touch") return;

    var gesture = quizTouchGestures.get(event.pointerId);
    quizTouchGestures.delete(event.pointerId);
    var control = getQuizControlFromTarget(event.target);
    if (!gesture || gesture.moved || control !== gesture.control) return;

    var activation = { control: control };
    pendingTouchActivations.set(control, activation);
    window.setTimeout(function () {
      if (pendingTouchActivations.get(control) !== activation) return;

      pendingTouchActivations.delete(control);
      suppressedTouchClicks.set(control, Date.now() + 400);
      activateQuizControl(control);
    }, 0);
  }

  function consumeQuizTouchClick(control, event) {
    var suppressedUntil = suppressedTouchClicks.get(control);
    if (suppressedUntil) {
      suppressedTouchClicks.delete(control);
      if (suppressedUntil >= Date.now()) {
        event.preventDefault();
        return true;
      }
    }

    if (pendingTouchActivations.has(control)) pendingTouchActivations.delete(control);
    return false;
  }

  function getScore() {
    return steps.reduce(function (total, step) {
      var answer = state.answers[step.id];
      var option = step.options.find(function (item) {
        return item.value === answer;
      });
      return total + (option ? option.score : 0);
    }, 0);
  }

  function getHighNeedCount() {
    return [
      state.answers.people === "six-plus",
      state.answers.files === "daily",
      state.answers.simultaneous === "parallel-heavy"
    ].filter(Boolean).length;
  }

  function qualifiesForHyper() {
    return getScore() >= 16 && getHighNeedCount() >= 3;
  }

  function getPlan() {
    var score = getScore();
    var hyperPlan = plans.find(function (plan) {
      return plan.slug === "650";
    });

    if (qualifiesForHyper()) return hyperPlan;

    return plans.filter(function (plan) {
      return plan.slug !== "50" && plan.slug !== "650";
    }).find(function (plan) {
      return score <= plan.max;
    }) || plans.find(function (plan) {
      return plan.slug === "350";
    });
  }

  function clearQuizConfetti() {
    if (confettiAnimationFrame) {
      window.cancelAnimationFrame(confettiAnimationFrame);
      confettiAnimationFrame = 0;
    }
    if (confettiRemovalTimer) {
      window.clearTimeout(confettiRemovalTimer);
      confettiRemovalTimer = 0;
    }

    var previousConfetti = document.querySelector("[data-js-quiz-confetti]");
    if (previousConfetti && previousConfetti.parentNode) {
      previousConfetti.parentNode.removeChild(previousConfetti);
    }
  }

  function clearResultHeadlineAnimation() {
    if (resultHeadlineTimer) {
      window.clearTimeout(resultHeadlineTimer);
      resultHeadlineTimer = 0;
    }
  }

  function scheduleResultHeadlineAnimation() {
    clearResultHeadlineAnimation();

    var heading = result.querySelector("[data-js-quiz-result-headline]");
    if (!heading) return;

    var headlineText = heading.textContent;
    heading.setAttribute("aria-label", headlineText);
    heading.textContent = "";
    Array.from(headlineText).forEach(function (character, index) {
      var letter = document.createElement("span");
      letter.className = "quiz-result__headline-letter";
      letter.setAttribute("aria-hidden", "true");
      letter.style.setProperty("--quiz-letter-index", String(index));
      letter.textContent = character === " " ? "\u00a0" : character;
      heading.appendChild(letter);
    });

    resultHeadlineTimer = window.setTimeout(function () {
      heading.classList.add("is-animating");
      resultHeadlineTimer = 0;
    }, 700);
  }

  function launchQuizConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    clearQuizConfetti();

    var canvas = document.createElement("canvas");
    var context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    var viewportWidth = Math.max(document.documentElement.clientWidth, window.innerWidth || 0);
    var viewportHeight = Math.max(document.documentElement.clientHeight, window.innerHeight || 0);
    var pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    var colors = ["#6d28d9", "#a855f7", "#ec4899", "#f43f5e", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#3b82f6", "#e879f9"];
    var isMobileViewport = viewportWidth < 640;
    var particleCount = isMobileViewport ? 240 : 330;
    var confettiWaveCount = 1;
    var hardwareConcurrency = window.navigator.hardwareConcurrency || 8;
    var particles = [];
    var lastFrameTime = window.performance.now();
    var explosionOriginX = viewportWidth / 2;
    var explosionOriginY = Math.min(160, viewportHeight * 0.22);

    if (hardwareConcurrency <= 4) particleCount = Math.round(particleCount * 0.75);

    canvas.className = "quiz-confetti";
    canvas.setAttribute("data-js-quiz-confetti", "");
    canvas.setAttribute("data-confetti-direction", "center");
    canvas.setAttribute("data-confetti-motion", "burst-and-rain");
    canvas.setAttribute("data-confetti-start", "immediate");
    canvas.setAttribute("data-confetti-spread", "outward");
    canvas.setAttribute("data-confetti-distribution", "center-out");
    canvas.setAttribute("data-confetti-palette", "vivid");
    canvas.setAttribute("data-confetti-strength", "strong");
    canvas.setAttribute("data-confetti-waves", String(confettiWaveCount));
    canvas.setAttribute("data-confetti-count", String(particleCount));
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = Math.round(viewportWidth * pixelRatio);
    canvas.height = Math.round(viewportHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    function randomBetween(minimum, maximum) {
      return minimum + (Math.random() * (maximum - minimum));
    }

    for (var index = 0; index < particleCount; index += 1) {
      var spreadAngle = randomBetween(Math.PI * 1.05, Math.PI * 1.95);
      var burstSpeed = randomBetween(isMobileViewport ? 220 : 270, isMobileViewport ? 420 : 520);
      var rotationDirection = Math.random() < 0.5 ? -1 : 1;
      var particle = {
        x: explosionOriginX + randomBetween(-18, 18),
        y: explosionOriginY + randomBetween(-10, 10),
        velocityX: Math.cos(spreadAngle) * burstSpeed,
        velocityY: Math.sin(spreadAngle) * burstSpeed - randomBetween(80, 160),
        gravity: randomBetween(500, 700),
        drag: isMobileViewport ? randomBetween(0.978, 0.986) : randomBetween(0.988, 0.994),
        rotation: randomBetween(0, Math.PI * 2),
        rotationSpeed: rotationDirection * randomBetween(7, 15),
        flutterSpeed: randomBetween(6, 11),
        width: randomBetween(6, 10),
        height: randomBetween(10, 18),
        age: 0,
        life: randomBetween(4, 5),
        color: colors[index % colors.length],
        isRound: index % 5 === 0
      };

      particles.push(particle);
    }

    function drawConfetti(frameTime) {
      var elapsed = Math.min((frameTime - lastFrameTime) / 1000, 0.034);
      var remainingParticles = 0;
      lastFrameTime = frameTime;
      context.clearRect(0, 0, viewportWidth, viewportHeight);

      particles.forEach(function (particle) {
        particle.age += elapsed;
        if (particle.age < 0) {
          remainingParticles += 1;
          return;
        }
        if (particle.age >= particle.life) return;

        remainingParticles += 1;
        particle.velocityX *= Math.pow(particle.drag, elapsed * 60);
        particle.velocityY += particle.gravity * elapsed;
        particle.x += particle.velocityX * elapsed;
        particle.y += particle.velocityY * elapsed;
        particle.rotation += particle.rotationSpeed * elapsed;

        var fadeIn = Math.min(particle.age / 0.08, 1);
        var fadeOut = Math.min((particle.life - particle.age) / 0.32, 1);
        var flutter = Math.max(0.18, Math.abs(Math.cos(particle.age * particle.flutterSpeed)));

        context.save();
        context.globalAlpha = Math.min(fadeIn, fadeOut);
        context.fillStyle = particle.color;
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.scale(1, flutter);
        if (particle.isRound) {
          context.beginPath();
          context.arc(0, 0, particle.width * 0.58, 0, Math.PI * 2);
          context.fill();
        } else {
          context.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height);
        }
        context.restore();
      });

      if (remainingParticles) {
        confettiAnimationFrame = window.requestAnimationFrame(drawConfetti);
      } else {
        clearQuizConfetti();
      }
    }

    document.body.appendChild(canvas);
    drawConfetti(window.performance.now());
    confettiRemovalTimer = window.setTimeout(clearQuizConfetti, 8500);
  }

  function loadExactPlanCard(plan) {
    if (!exactPlanCardsPromise) {
      exactPlanCardsPromise = window.fetch("../index.html", { credentials: "same-origin" }).then(function (response) {
        if (!response.ok) throw new Error("N&atilde;o foi poss&iacute;vel carregar os cards de planos.");
        return response.text();
      }).then(function (html) {
        return new window.DOMParser().parseFromString(html, "text/html");
      });
    }

    return exactPlanCardsPromise.then(function (plansDocument) {
      var sourceCard = plansDocument.querySelector(".hb-plan--" + plan.slug);
      if (!sourceCard) throw new Error("Card do plano n&atilde;o encontrado.");
      return sourceCard.outerHTML;
    });
  }

  function createFallbackPlanCard(plan) {
    return [
      '<article class="quiz-plan-fallback hb-card hb-card--raised" data-js-plan-fallback>',
        '<h3>' + plan.name + "</h3>",
        '<p class="quiz-plan-fallback__speed"><strong>' + plan.speed + "</strong> Mega</p>",
        '<p>' + plan.price + "</p>",
        '<p>' + plan.reason + "</p>",
      "</article>"
    ].join("");
  }

  function createPaymentNoteMarkup() {
    var paymentNoteText = "Você paga só 1 mês depois da instalação!";
    var characterIndex = 0;
    var copyMarkup = paymentNoteText.split(" ").map(function (word, wordIndex) {
      var separator = wordIndex > 0 ? " " : "";
      var wordMarkup = Array.from(word).map(function (character) {
        var letterMarkup = '<span class="easy-journey__payment-note-letter" aria-hidden="true" style="--payment-note-letter-index:' + characterIndex + '">' + character + "</span>";
        characterIndex += 1;
        return letterMarkup;
      }).join("");
      return separator + '<span class="easy-journey__payment-note-word" aria-hidden="true">' + wordMarkup + "</span>";
    }).join("");

    return [
      '<div class="quiz-result__payment-note easy-journey__payment-note is-payment-note-confetti-visible" role="note" aria-label="' + paymentNoteText + '">',
        '<span class="easy-journey__payment-note-icon" aria-hidden="true">',
          '<svg viewBox="0 0 24 24" fill="none">',
            '<g class="payment-note-confetti-body">',
              '<path class="payment-note-confetti-cone" d="M3 21 7.5 7.8 16.2 16.5 3 21Z"></path>',
              '<path class="payment-note-confetti-cone-line" d="m5.6 13.5 4.9 4.9M4.3 17.4l2.3 2.3"></path>',
              '<ellipse class="payment-note-confetti-rim" cx="11.8" cy="12.2" rx="2.1" ry="6.2" transform="rotate(-45 11.8 12.2)"></ellipse>',
            '</g>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--blue" d="m12 10 1-2"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--orange" d="m12 10 2 .5"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--green" d="m12 10 1.5-1"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--pink" d="m12 10 0-2"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--yellow" d="m12 10 2 1"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--blue" d="m12 10 .6-2.1"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--orange" d="m12 10 2.2-.4"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--green" d="m12 10 1.8 .1"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--pink" d="m12 10 .6-1.8"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--yellow" d="m12 10 1.7 1.3"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--blue" d="m12 10-.2-2.2"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--orange" d="m12 10 2.3 .9"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--green" d="m12 10 1.1 1.4"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--pink" d="m12 10-.7-1.8"></path>',
            '<path class="payment-note-confetti-burst payment-note-confetti-burst--yellow" d="m12 10 .8 1.8"></path>',
          '</svg>',
        '</span>',
        '<span class="easy-journey__payment-note-copy is-payment-note-wave-visible">' + copyMarkup + '</span>',
      '</div>'
    ].join("");
  }

  function setResultPlanDetails(cardElement, shouldOpen) {
    if (!cardElement) return;
    var toggle = cardElement.querySelector("[data-js-plan-details-toggle]");
    var panel = cardElement.querySelector("[data-js-plan-details-panel]");
    var backButton = cardElement.querySelector("[data-js-plan-details-back]");
    var summaryView = cardElement.querySelector("[data-js-plan-summary]");
    var detailsView = cardElement.querySelector("[data-js-plan-details]");
    if (!toggle || !panel || !backButton || !summaryView || !detailsView) return;

    window.clearTimeout(resultDetailsCloseTimer);
    if (shouldOpen) {
      panel.hidden = false;
      panel.removeAttribute("inert");
      detailsView.removeAttribute("inert");
      summaryView.setAttribute("inert", "");
      toggle.setAttribute("aria-expanded", "true");
      cardElement.getBoundingClientRect();
      cardElement.classList.add("is-details-open");
      panel.focus({ preventScroll: true });
      return;
    }

    cardElement.classList.remove("is-details-open");
    toggle.setAttribute("aria-expanded", "false");
    panel.setAttribute("inert", "");
    detailsView.setAttribute("inert", "");
    summaryView.removeAttribute("inert");
    resultDetailsCloseTimer = window.setTimeout(function () {
      if (!cardElement.classList.contains("is-details-open")) panel.hidden = true;
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380);
    toggle.focus({ preventScroll: true });
  }

  function clearResultLoading() {
    if (resultLoadingTimer) {
      window.clearTimeout(resultLoadingTimer);
      resultLoadingTimer = 0;
    }
    if (resultLoadingScreenTimer) {
      window.clearTimeout(resultLoadingScreenTimer);
      resultLoadingScreenTimer = 0;
    }
    nextButton.classList.remove("is-loading");
    nextButton.disabled = false;
    nextButton.removeAttribute("aria-busy");
    nextButton.removeAttribute("aria-label");
    prevButton.disabled = false;
    result.removeAttribute("aria-busy");
    result.style.removeProperty("--quiz-loading-progress-duration");
    resultLoadingMessageTimers.forEach(function (timer) {
      window.clearTimeout(timer);
    });
    resultLoadingMessageTimers = [];
    if (quizLayout) quizLayout.classList.remove("is-result-loading");
  }

  function renderResultLoadingScreen() {
    if (!quizLayout || !quizLayout.classList.contains("is-result-loading")) return;

    card.hidden = true;
    result.hidden = false;
    result.className = "quiz-result quiz-result--loading";
    result.setAttribute("aria-busy", "true");
    questionActions.hidden = true;
    prevButton.hidden = true;
    result.innerHTML = [
      '<div class="quiz-result__loading-shell" role="status" aria-label="Preparando seu plano">',
        '<div class="quiz-result__loading-progress" aria-hidden="true"><span></span></div>',
        '<div class="quiz-result__anticipation" aria-hidden="true"><span></span><span></span><span></span></div>',
        '<h2 data-js-quiz-loading-title>Preparando seu plano</h2>',
      "</div>",
    ].join("");
    animateLoadingTitle("Preparando seu plano");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    [
      { delay: 1800, title: "Tá quase..." },
      { delay: 3700, title: "Só mais um instante..." },
    ].forEach(function (stage) {
      resultLoadingMessageTimers.push(window.setTimeout(function () {
        if (result.classList.contains("quiz-result--loading")) {
          animateLoadingTitle(stage.title);
        }
      }, stage.delay));
    });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function animateLoadingTitle(text) {
    var heading = result.querySelector("[data-js-quiz-loading-title]");
    if (!heading) return;
    heading.setAttribute("aria-label", text);
    heading.replaceChildren();
    text.split(" ").forEach(function (word, index) {
      var span = document.createElement("span");
      span.className = "quiz-result__loading-word";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--word-index", index);
      span.textContent = word;
      heading.appendChild(span);
      heading.appendChild(document.createTextNode(" "));
    });
  }

  function startResultLoading() {
    var plan = getPlan();
    clearResultLoading();
    clearQuizEntryAnimation();
    nextButton.classList.remove("is-ready");
    card.hidden = false;
    result.hidden = true;
    questionActions.hidden = false;
    prevButton.hidden = false;
    nextButton.classList.add("is-loading");
    nextButton.disabled = true;
    nextButton.setAttribute("aria-busy", "true");
    nextButton.setAttribute("aria-label", "Calculando seu plano");
    prevButton.disabled = true;
    if (quizLayout) quizLayout.classList.add("is-result-loading");

    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var loadingScreenDelay = prefersReducedMotion ? 0 : resultLoadingScreenDelay;
    result.style.setProperty(
      "--quiz-loading-progress-duration",
      (resultLoadingMinimumDelay - loadingScreenDelay) + "ms"
    );
    resultLoadingScreenTimer = window.setTimeout(function () {
      resultLoadingScreenTimer = 0;
      renderResultLoadingScreen();
    }, loadingScreenDelay);

    var minimumDelay = new Promise(function (resolve) {
      resultLoadingTimer = window.setTimeout(function () {
        resultLoadingTimer = 0;
        resolve();
      }, prefersReducedMotion ? 250 : resultLoadingMinimumDelay);
    });
    var planCard = loadExactPlanCard(plan).catch(function () {
      return createFallbackPlanCard(plan);
    });

    Promise.all([planCard, minimumDelay]).then(function (values) {
      if (prefersReducedMotion) {
        renderResult(plan, values[0]);
        return;
      }
      resultLoadingMessageTimers.forEach(window.clearTimeout);
      resultLoadingMessageTimers = [];
      result.classList.add("is-celebrating");
      animateLoadingTitle("Encontramos!");
      launchQuizConfetti();
      resultLoadingTimer = window.setTimeout(function () {
        resultLoadingTimer = 0;
        renderResult(plan, values[0]);
      }, 800);
    });
  }

  function renderResult(plan, planCardMarkup) {
    var selectedPlan = plan || getPlan();
    clearResultLoading();
    clearResultHeadlineAnimation();

    card.hidden = true;
    result.hidden = false;
    result.className = "quiz-result quiz-result--exact quiz-result--" + selectedPlan.slug;
    result.removeAttribute("aria-busy");
    if (quizLayout) quizLayout.classList.add("is-result-view");
    questionActions.hidden = true;
    prevButton.hidden = true;
    result.innerHTML = [
      '<div class="quiz-result__shell">',
        '<div class="quiz-result__plan-column">',
          '<h2 class="quiz-result__plan-heading" data-js-quiz-result-headline>Seu plano perfeito!</h2>',
          '<div class="quiz-result__exact-card" aria-label="Plano recomendado: ' + selectedPlan.name + ' ' + selectedPlan.speed + ' Mega">',
            planCardMarkup,
          "</div>",
          createPaymentNoteMarkup(),
          '<button class="quiz-result__restart quiz-btn--next hb-button hb-button--primary" type="button" data-js-quiz-restart>',
            '<svg class="quiz-result__restart-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 3.5 20 7l-3.5 3.5"></path><path d="M4 7h16"></path><path d="m7.5 13-3.5 4 3.5 4"></path><path d="M20 17H4"></path></svg>',
            '<span>Refazer quiz</span>',
          '</button>',
          '<a class="quiz-home-button" href="../index.html">',
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 10 9-7 9 7"></path><path d="M5 9v11h14V9"></path><path d="M9 20v-6h6v6"></path></svg>',
            '<span>Voltar para a página principal</span>',
          '</a>',
        "</div>",
      "</div>",
    ].join("");
    scheduleResultHeadlineAnimation();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
  }

  document.addEventListener("pointerdown", beginQuizTouchGesture, true);
  document.addEventListener("pointermove", moveQuizTouchGesture, true);
  document.addEventListener("pointercancel", cancelQuizTouchGesture, true);
  document.addEventListener("pointerup", finishQuizTouchGesture, true);

  if (startButton) {
    startButton.addEventListener("click", function (event) {
      if (consumeQuizTouchClick(startButton, event)) return;
      activateQuizControl(startButton);
    });
  }

  optionsEl.addEventListener("click", function (event) {
    var button = event.target instanceof Element
      ? event.target.closest("[data-js-quiz-option]")
      : null;
    if (!button || !optionsEl.contains(button)) return;
    if (consumeQuizTouchClick(button, event)) return;
    activateQuizControl(button);
  });

  nextButton.addEventListener("click", function (event) {
    if (consumeQuizTouchClick(nextButton, event)) return;
    activateQuizControl(nextButton);
  });

  prevButton.addEventListener("click", function (event) {
    if (consumeQuizTouchClick(prevButton, event)) return;
    activateQuizControl(prevButton);
  });

  result.addEventListener("click", function (event) {
    var detailsToggle = event.target.closest("[data-js-plan-details-toggle]");
    var detailsBack = event.target.closest("[data-js-plan-details-back]");
    if (detailsToggle || detailsBack) {
      var resultPlanCard = event.target.closest("[data-js-plan]");
      setResultPlanDetails(resultPlanCard, Boolean(detailsToggle) && !resultPlanCard.classList.contains("is-details-open"));
      return;
    }

    if (!event.target.closest("[data-js-quiz-restart]")) return;

    window.clearTimeout(resultDetailsCloseTimer);
    clearResultHeadlineAnimation();
    clearQuizConfetti();
    state.index = 0;
    state.answers = {};
    state.buttonProgress = 0;
    result.hidden = true;
    card.hidden = false;
    questionActions.hidden = false;
    prevButton.hidden = false;
    if (quizLayout) quizLayout.classList.remove("is-result-view");
    renderStep({ animate: false });
    var firstOption = optionsEl.querySelector("[data-js-quiz-option]");
    if (firstOption) firstOption.focus({ preventScroll: true });
  });

  // Load and decode each mockup once while the introduction is on screen.
  var preloadedImages = new Map();
  steps.forEach(function (step, stepIndex) {
    step.options.forEach(function (option) {
      [option.image].concat(option.companions || []).forEach(function (source) {
        if (preloadedImages.has(source)) return;
        var preview = new Image(384, 384);
        preview.decoding = "async";
        preview.fetchPriority = stepIndex === 0 ? "high" : "low";
        preview.src = source;
        preloadedImages.set(source, preview);
        if (preview.decode) preview.decode().catch(function () {});
      });
    });
  });

  renderStep({ animate: false });
})();
