// Perguntas frequentes da página inicial: abrir e fechar com animação.

function initHomeFaq() {
 var root = document.querySelector("[data-js-faq]");
 if (!(root instanceof HTMLElement)) return;

 var details = Array.prototype.slice.call(root.querySelectorAll("[data-js-faq-item]"));
 if (!details.length) return;

 var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
 var animationDuration = 420;

 function syncQuestionState(question) {
  question.classList.toggle("is-open", question.open);

  var answer = question.querySelector(".faq-home-answer");
  if (answer) {
   answer.toggleAttribute("inert", !question.open);
   answer.setAttribute("aria-hidden", String(!question.open));
  }
 }

 function clearQuestionAnimation(question) {
  if (question._faqAnimationTimer) {
   window.clearTimeout(question._faqAnimationTimer);
   question._faqAnimationTimer = null;
  }
 }

 function getQuestionAnswer(question) {
  return question.querySelector(".faq-home-answer");
 }

 function finishQuestionOpen(question) {
  clearQuestionAnimation(question);
  question.classList.remove("is-opening");

  var answer = getQuestionAnswer(question);
  if (answer && question.open) {
   answer.style.maxHeight = answer.scrollHeight + "px";
  }
 }

 function finishQuestionClose(question) {
  clearQuestionAnimation(question);
  question.open = false;
  question.classList.remove("is-closing", "is-opening");

  var answer = getQuestionAnswer(question);
  if (answer) {
   answer.style.maxHeight = "";
  }

  syncQuestionState(question);
 }

 function openQuestion(question) {
  var answer = getQuestionAnswer(question);
  var wasClosing = question.classList.contains("is-closing");
  var currentHeight = answer ? answer.getBoundingClientRect().height : 0;

  clearQuestionAnimation(question);
  question.classList.remove("is-closing");
  question.classList.add("is-opening");
  question.open = true;
  syncQuestionState(question);

  if (!answer) {
   question.classList.remove("is-opening");
   return;
  }

  if (prefersReducedMotion.matches) {
   answer.style.maxHeight = answer.scrollHeight + "px";
   finishQuestionOpen(question);
   return;
  }

  answer.style.maxHeight = (wasClosing ? currentHeight : 0) + "px";
  answer.offsetHeight;
  window.requestAnimationFrame(function () {
   if (!question.open || question.classList.contains("is-closing")) {
    return;
   }

   answer.style.maxHeight = answer.scrollHeight + "px";
  });
  question._faqAnimationTimer = window.setTimeout(function () {
   finishQuestionOpen(question);
  }, animationDuration + 40);
 }

 function closeQuestion(question) {
  var answer = getQuestionAnswer(question);
  if (!question.open && !question.classList.contains("is-closing")) {
   return;
  }

  clearQuestionAnimation(question);
  question.classList.remove("is-opening");

  if (prefersReducedMotion.matches) {
   question.open = false;
   question.classList.remove("is-closing");
   if (answer) {
    answer.style.maxHeight = "";
   }
   syncQuestionState(question);
   return;
  }

  question.classList.add("is-closing");
  if (answer) {
   var currentHeight = answer.getBoundingClientRect().height || answer.scrollHeight;
   answer.style.maxHeight = currentHeight + "px";
   answer.offsetHeight;
   answer.toggleAttribute("inert", true);
   answer.setAttribute("aria-hidden", "true");
   window.requestAnimationFrame(function () {
    if (question.classList.contains("is-closing")) {
     answer.style.maxHeight = "0px";
    }
   });
  }

  question._faqAnimationTimer = window.setTimeout(function () {
   finishQuestionClose(question);
  }, animationDuration + 40);
 }

 function toggleQuestion(question) {
  if (question.classList.contains("is-closing")) {
   openQuestion(question);
   return;
  }

  if (question.open) {
   closeQuestion(question);
   return;
  }

  details.forEach(function (otherQuestion) {
   if (otherQuestion !== question && otherQuestion.open) {
    closeQuestion(otherQuestion);
   }
  });
  openQuestion(question);
 }

 details.forEach(function (question) {
  syncQuestionState(question);
  question.addEventListener("toggle", function () {
   if (question.open) {
    details.forEach(function (otherQuestion) {
     if (otherQuestion !== question && otherQuestion.open) {
      closeQuestion(otherQuestion);
     }
    });
   }
   syncQuestionState(question);
  });

  var summary = question.querySelector("summary");
  if (summary) {
   summary.addEventListener("click", function (event) {
    event.preventDefault();
    toggleQuestion(question);
   });
  }
 });
}

initHomeFaq();
