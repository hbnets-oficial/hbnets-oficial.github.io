// Índice das páginas de termos e privacidade.

function initLegalSummary() {
 var legalNav = document.querySelector(".legal-summary nav");
 if (!legalNav) {
  return;
 }

 var legalLinks = Array.prototype.slice.call(legalNav.querySelectorAll("a"));
 if (!legalLinks.length) {
  return;
 }

 var activeLegalLink = legalLinks.find(function (link) {
  return link.getAttribute("href") === window.location.hash;
 }) || legalLinks[0];

 function setLegalIndicator(target) {
  if (!target) {
   return;
  }

  var navBox = legalNav.getBoundingClientRect();
  var targetBox = target.getBoundingClientRect();
  if (!targetBox.width || !targetBox.height) {
   return;
  }

  legalNav.style.setProperty("--legal-summary-indicator-y", (targetBox.top - navBox.top) + "px");
  legalNav.style.setProperty("--legal-summary-indicator-h", targetBox.height + "px");
  legalNav.style.setProperty("--legal-summary-indicator-opacity", "1");
 }

 function setActiveLegalLink(target) {
  activeLegalLink = target;
  legalLinks.forEach(function (link) {
   link.classList.toggle("is-active", link === activeLegalLink);
  });
  setLegalIndicator(activeLegalLink);
 }

 legalLinks.forEach(function (link) {
  link.addEventListener("mouseenter", function () {
   setLegalIndicator(link);
  });
  link.addEventListener("focus", function () {
   setLegalIndicator(link);
  });
  link.addEventListener("click", function () {
   setActiveLegalLink(link);
  });
 });

 legalNav.addEventListener("mouseleave", function () {
  setLegalIndicator(activeLegalLink);
 });

 window.addEventListener("hashchange", function () {
  var hashLink = legalLinks.find(function (link) {
   return link.getAttribute("href") === window.location.hash;
  });
  if (hashLink) {
   setActiveLegalLink(hashLink);
  }
 });

 window.addEventListener("resize", function () {
  setLegalIndicator(activeLegalLink);
 });

 setActiveLegalLink(activeLegalLink);
}

initLegalSummary();
