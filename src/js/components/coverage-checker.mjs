// Consulta de cobertura por CEP e número.
import { bindPointerFollowGlow } from "./pointer-glow.mjs";
import { getTimeGreeting } from "../shared/page.mjs";

function setupCoverageChecker() {
 var checker = document.querySelector("[data-js-coverage]");
 if (!(checker instanceof HTMLElement)) {
  return;
 }

 var form = checker.querySelector("[data-js-coverage-form]");
 var cepInput = checker.querySelector("[data-js-coverage-cep]");
 var streetInput = checker.querySelector("[data-js-coverage-street]");
 var numberInput = checker.querySelector("[data-js-coverage-number]");
 var submitButton = checker.querySelector("[data-js-coverage-submit]");
 var errorMessage = checker.querySelector("[data-js-coverage-error]");
 var headline = checker.querySelector("[data-js-coverage-headline]");
 var editView = checker.querySelector("[data-js-coverage-edit-view]");
 var confirmationView = checker.querySelector("[data-js-coverage-confirmation]");
 var coverageCard = form.querySelector(".hb-coverage-form__card");
 var confirmationAddress = checker.querySelector("[data-js-coverage-address]");
 var confirmationAddressMeta = checker.querySelector("[data-js-coverage-address-meta]");
 var confirmButton = checker.querySelector("[data-js-coverage-confirm]");
 var editButton = checker.querySelector("[data-js-coverage-edit]");

 if (
  !(form instanceof HTMLFormElement)
  || !(cepInput instanceof HTMLInputElement)
  || !(streetInput instanceof HTMLInputElement)
  || !(numberInput instanceof HTMLInputElement)
  || !(submitButton instanceof HTMLButtonElement)
  || !(errorMessage instanceof HTMLElement)
  || !(headline instanceof HTMLElement)
  || !(editView instanceof HTMLElement)
  || !(confirmationView instanceof HTMLElement)
  || !(coverageCard instanceof HTMLElement)
  || !(confirmationAddress instanceof HTMLElement)
  || !(confirmationAddressMeta instanceof HTMLElement)
  || !(confirmButton instanceof HTMLButtonElement)
  || !(editButton instanceof HTMLButtonElement)
 ) {
  return;
 }

 bindPointerFollowGlow(submitButton);

 var coverageAddressCache = Object.create(null);
 var defaultHeadline = "Será que a HB chegou aí?";
 var editingHeadline = "Corrija o endereço, por favor";
 var confirmationHeadline = "O endereço está certo?";
 var coverageState = "editing";
 var currentCep = "";
 var currentNumber = "";
 var currentAddress = null;
 var requestSequence = 0;
 var headlineTimer = null;
 var headlineAnimationId = 0;
 var coverageSizeAnimation = null;
 var sessionResetTimer = null;
 var sessionResetAt = 0;
 var coverageResetStorageKey = "hbnets-coverage-reset-at";
 var coverageSessionResetDelay = 5000;
 var coverageWhatsappNavigationDelay = 4000;
 var reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");

 function clearCoverageError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
 }

 function getStoredCoverageResetAt() {
  try {
   return Number(window.sessionStorage.getItem(coverageResetStorageKey)) || 0;
  } catch (error) {
   return 0;
  }
 }

 function storeCoverageResetAt(value) {
  try {
   window.sessionStorage.setItem(coverageResetStorageKey, String(value));
  } catch (error) {
   // Some privacy modes disable sessionStorage without affecting the flow.
  }
 }

 function clearStoredCoverageResetAt() {
  try {
   window.sessionStorage.removeItem(coverageResetStorageKey);
  } catch (error) {
   // Some privacy modes disable sessionStorage without affecting the flow.
  }
 }

 function showCoverageError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
 }

 function formatCoverageCep(value) {
  var digits = String(value || "").replace(/\D/g, "").slice(0, 8);
  return digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
 }

 function cleanCoverageAddressValue(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
 }

 function formatCoverageAddress(address, cep, number) {
  var street = cleanCoverageAddressValue(address && address.logradouro);
  var district = cleanCoverageAddressValue(address && address.bairro);
  var city = cleanCoverageAddressValue(address && address.localidade);
  var state = cleanCoverageAddressValue(address && address.uf);
  var primary = street
   ? street + ", " + number
   : "CEP " + formatCoverageCep(cep) + ", número " + number;
  var secondaryParts = [];

  if (district) {
   secondaryParts.push(district);
  }
  if (city) {
   secondaryParts.push(city + (state ? "/" + state : ""));
  }
  secondaryParts.push("CEP " + formatCoverageCep(cep));

  return {
   primary: primary,
   secondary: secondaryParts.join(" • ")
  };
 }

 function buildCoverageWhatsappUrl(cep, number, address) {
  var street = cleanCoverageAddressValue(address && address.logradouro);
  var complement = cleanCoverageAddressValue(address && address.complemento);
  var district = cleanCoverageAddressValue(address && address.bairro);
  var city = cleanCoverageAddressValue(address && address.localidade);
  var state = cleanCoverageAddressValue(address && address.uf);
  var addressLines = ["CEP: " + formatCoverageCep(cep)];

  if (street) {
   addressLines.push("Endereço: " + street + ", " + number);
  } else {
   addressLines.push("Número: " + number);
  }
  if (complement) {
   addressLines.push("Complemento: " + complement);
  }
  if (district) {
   addressLines.push("Bairro: " + district);
  }
  if (city) {
   addressLines.push("Cidade: " + city + (state ? "/" + state : ""));
  }

  var message = [
   getTimeGreeting() + "! Gostaria de verificar a disponibilidade da HBnets neste endereço.",
   "",
   addressLines.join("\n")
  ].join("\n");
  return "https://api.whatsapp.com/send/?phone=5511969208983&text=" + encodeURIComponent(message) + "&type=phone_number&app_absent=0";
 }

 function fetchCoverageAddress(cep) {
  if (Object.prototype.hasOwnProperty.call(coverageAddressCache, cep)) {
   return Promise.resolve(coverageAddressCache[cep]);
  }

  var controller = typeof AbortController === "function" ? new AbortController() : null;
  var timeoutId = window.setTimeout(function () {
   if (controller) {
    controller.abort();
   }
  }, 4000);

  return window.fetch("https://viacep.com.br/ws/" + encodeURIComponent(cep) + "/json/", {
   method: "GET",
   headers: { Accept: "application/json" },
   signal: controller ? controller.signal : undefined
  }).then(function (response) {
   if (!response.ok) {
    throw new Error("cep-service");
   }
   return response.json();
  }).then(function (address) {
   if (!address || address.erro === true) {
    return null;
   }
   coverageAddressCache[cep] = address;
   return address;
  }).catch(function () {
   coverageAddressCache[cep] = null;
   return null;
  }).finally(function () {
   window.clearTimeout(timeoutId);
  });
 }

 function syncCoverageSubmit() {
  submitButton.classList.remove("is-loading");
  submitButton.removeAttribute("disabled");
  submitButton.removeAttribute("aria-disabled");
  submitButton.removeAttribute("aria-busy");
  submitButton.removeAttribute("aria-label");
 }

 function syncCoverageConfirm() {
  confirmButton.classList.remove("is-loading");
  confirmButton.removeAttribute("disabled");
  confirmButton.removeAttribute("aria-disabled");
  confirmButton.removeAttribute("aria-busy");
  confirmButton.setAttribute("aria-label", "Sim, confirmar endereço e ir para o WhatsApp");
  editButton.removeAttribute("disabled");
  editButton.removeAttribute("aria-disabled");
 }

 function setCoverageLoading(isLoading) {
  cepInput.readOnly = isLoading;
  streetInput.readOnly = isLoading;
  numberInput.readOnly = isLoading;
  submitButton.classList.toggle("is-loading", isLoading);

  if (isLoading) {
   checker.dispatchEvent(new CustomEvent("hb:coverage-checking", { bubbles: true }));
   submitButton.setAttribute("disabled", "");
   submitButton.setAttribute("aria-disabled", "true");
   submitButton.setAttribute("aria-busy", "true");
   return;
  }

  cepInput.readOnly = false;
  streetInput.readOnly = false;
  numberInput.readOnly = false;
  syncCoverageSubmit();
 }

 function setHeadlineText(value) {
  headline.textContent = value;
  headline.setAttribute("aria-label", value);
 }

 function stopHeadlineAnimation() {
  headlineAnimationId += 1;
  if (headlineTimer !== null) {
   window.clearTimeout(headlineTimer);
   headlineTimer = null;
  }
  headline.classList.remove("is-typing");
 }

 function animateCoverageHeadline(value) {
  stopHeadlineAnimation();
  var animationId = headlineAnimationId;
  var currentCharacters = Array.from(headline.textContent || "");
  var targetCharacters = Array.from(value);
  var currentLength = currentCharacters.length;
  var targetLength = 0;

  if (reducedMotionMedia.matches) {
   setHeadlineText(value);
   return;
  }

  headline.classList.add("is-typing");
  headline.setAttribute("aria-label", value);

  function typeNextCharacter() {
   if (animationId !== headlineAnimationId) return;
   if (targetLength >= targetCharacters.length) {
    setHeadlineText(value);
    headline.classList.remove("is-typing");
    headlineTimer = null;
    return;
   }

   targetLength += 1;
   setHeadlineText(targetCharacters.slice(0, targetLength).join(""));
   headlineTimer = window.setTimeout(typeNextCharacter, 9);
  }

  function eraseNextCharacter() {
   if (animationId !== headlineAnimationId) return;
   if (currentLength <= 0) {
    typeNextCharacter();
    return;
   }

   currentLength -= 1;
   setHeadlineText(currentCharacters.slice(0, currentLength).join(""));
   headlineTimer = window.setTimeout(eraseNextCharacter, 7);
  }

  eraseNextCharacter();
 }

 function setCoverageView(outgoing, incoming) {
  if (coverageSizeAnimation !== null) {
   coverageSizeAnimation.cancel();
   coverageSizeAnimation = null;
  }
  coverageCard.style.removeProperty("height");
  coverageCard.style.removeProperty("will-change");
  var initialHeight = coverageCard.getBoundingClientRect().height;
  outgoing.setAttribute("hidden", "");
  incoming.removeAttribute("hidden");
  var targetHeight = coverageCard.getBoundingClientRect().height;

  if (reducedMotionMedia.matches) {
   coverageCard.style.removeProperty("height");
   return;
  }

  coverageCard.style.height = initialHeight + "px";
  coverageCard.style.setProperty("will-change", "height, transform");
  coverageSizeAnimation = coverageCard.animate(
   [
    { height: initialHeight + "px", transform: "scale(0.985)" },
    { height: targetHeight + "px", transform: "scale(1)" }
   ],
   { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
  );
  var viewAnimation = coverageSizeAnimation;
  viewAnimation.onfinish = function () {
   coverageCard.style.removeProperty("height");
   coverageCard.style.removeProperty("will-change");
   if (coverageSizeAnimation === viewAnimation) {
    viewAnimation.cancel();
    coverageSizeAnimation = null;
   }
  };
 }

 function showCoverageConfirmation(cep, number, address) {
  var outgoingView = form.classList.contains("is-confirmation") ? confirmationView : editView;
  var editedStreet = cleanCoverageAddressValue(streetInput.value);
  var addressForConfirmation = address;

  if (form.classList.contains("is-address-editing") && editedStreet) {
   addressForConfirmation = Object.assign({}, address || {}, { logradouro: editedStreet });
  }

  var formattedAddress = formatCoverageAddress(addressForConfirmation, cep, number);
  coverageState = "confirmation";
  currentCep = cep;
  currentNumber = number;
  currentAddress = addressForConfirmation;
  confirmationAddress.textContent = formattedAddress.primary;
  confirmationAddressMeta.textContent = formattedAddress.secondary;
  confirmationView.removeAttribute("hidden");
  confirmationView.setAttribute("aria-hidden", "false");
  confirmationView.setAttribute("role", "status");
  confirmationView.removeAttribute("inert");
  editView.setAttribute("aria-hidden", "true");
  editView.setAttribute("inert", "");
  form.classList.add("is-confirmation");
  form.classList.remove("is-address-editing");
  streetInput.removeAttribute("required");
  checker.classList.add("is-address-confirmation");
  syncCoverageConfirm();
  animateCoverageHeadline(confirmationHeadline);
  setCoverageView(outgoingView, confirmationView);
  if (coverageState === "confirmation") {
   confirmButton.focus({ preventScroll: true });
  }
 }

 function returnToCoverageEditing() {
  var outgoingView = form.classList.contains("is-confirmation") ? confirmationView : editView;
  var confirmedAddress = currentAddress;
  coverageState = "editing";
  form.classList.remove("is-sending");
  currentAddress = null;
  requestSequence += 1;

  editView.removeAttribute("hidden");
  editView.setAttribute("aria-hidden", "false");
  editView.removeAttribute("inert");
  confirmationView.setAttribute("aria-hidden", "true");
  confirmationView.setAttribute("inert", "");
  form.classList.remove("is-confirmation");
  form.classList.add("is-address-editing");
  streetInput.value = cleanCoverageAddressValue(confirmedAddress && confirmedAddress.logradouro);
  streetInput.setAttribute("required", "");
  checker.classList.remove("is-address-confirmation");
  checker.dispatchEvent(new CustomEvent("hb:coverage-editing", { bubbles: true }));
  animateCoverageHeadline(editingHeadline);
  syncCoverageConfirm();
  syncCoverageSubmit();

  setCoverageView(outgoingView, editView);
  if (coverageState === "editing") {
   cepInput.focus({ preventScroll: true });
  }
 }

 function resetCoverageSession() {
  if (sessionResetTimer !== null) {
   window.clearTimeout(sessionResetTimer);
   sessionResetTimer = null;
  }
  sessionResetAt = 0;
  clearStoredCoverageResetAt();
  coverageState = "editing";
  form.classList.remove("is-sending");
  currentCep = "";
  currentNumber = "";
  currentAddress = null;
  requestSequence += 1;
  coverageAddressCache = Object.create(null);

  if (coverageSizeAnimation !== null) {
   coverageSizeAnimation.cancel();
   coverageSizeAnimation = null;
  }
  coverageCard.style.removeProperty("height");
  coverageCard.style.removeProperty("will-change");
  stopHeadlineAnimation();
  setHeadlineText(defaultHeadline);
  cepInput.value = "";
  streetInput.value = "";
  numberInput.value = "";
  [cepInput, streetInput, numberInput].forEach(function (input) {
   input.removeAttribute("aria-invalid");
   input.readOnly = false;
  });
  clearCoverageError();

  editView.removeAttribute("hidden");
  editView.setAttribute("aria-hidden", "false");
  editView.removeAttribute("inert");
  confirmationView.setAttribute("hidden", "");
  confirmationView.setAttribute("aria-hidden", "true");
  confirmationView.setAttribute("inert", "");
  confirmationView.removeAttribute("role");
  confirmationAddress.textContent = "";
  confirmationAddressMeta.textContent = "";
  form.classList.remove("is-confirmation", "is-address-editing");
  streetInput.removeAttribute("required");
  checker.classList.remove("is-address-confirmation");
  syncCoverageConfirm();
  syncCoverageSubmit();
  checker.dispatchEvent(new CustomEvent("hb:coverage-reset", { bubbles: true }));
 }

 function scheduleCoverageSessionReset() {
  if (sessionResetTimer !== null) {
   window.clearTimeout(sessionResetTimer);
  }
  var remaining = Math.max(0, sessionResetAt - Date.now());
  sessionResetTimer = window.setTimeout(function () {
   sessionResetTimer = null;
   resetCoverageSession();
  }, remaining);
 }

 function sendCoverageToWhatsapp() {
  if (coverageState !== "confirmation") return;
  if (coverageSizeAnimation !== null) {
   coverageSizeAnimation.cancel();
   coverageSizeAnimation = null;
   coverageCard.style.removeProperty("height");
   coverageCard.style.removeProperty("will-change");
  }
  coverageState = "sending";
  form.classList.add("is-sending");
  confirmButton.setAttribute("disabled", "");
  confirmButton.setAttribute("aria-disabled", "true");
  confirmButton.setAttribute("aria-busy", "true");
  confirmButton.classList.add("is-loading");
  confirmButton.setAttribute("aria-label", "Enviando para o WhatsApp");
  editButton.setAttribute("disabled", "");
  editButton.setAttribute("aria-disabled", "true");
  var destination = buildCoverageWhatsappUrl(currentCep, currentNumber, currentAddress);
  sessionResetAt = Date.now() + coverageSessionResetDelay;
  storeCoverageResetAt(sessionResetAt);
  scheduleCoverageSessionReset();
  var hasNavigated = false;
  var navigationTimer = window.setTimeout(openCoverageWhatsapp, coverageWhatsappNavigationDelay);
  function openCoverageWhatsapp() {
   if (hasNavigated) return;
   hasNavigated = true;
   window.clearTimeout(navigationTimer);
   window.location.assign(destination);
  }
  var animation = new CustomEvent("hb:coverage-confirming", {
   bubbles: true
  });
  checker.dispatchEvent(animation);
 }

 cepInput.addEventListener("input", function (event) {
  event.stopImmediatePropagation();
  if (coverageState === "confirmation") return;
  coverageState = "editing";
  currentAddress = null;
  requestSequence += 1;
  cepInput.value = formatCoverageCep(cepInput.value);
  cepInput.removeAttribute("aria-invalid");
  clearCoverageError();
  var normalizedCep = cepInput.value.replace(/\D/g, "");
  if (normalizedCep.length === 8) {
   fetchCoverageAddress(normalizedCep);
  }
  syncCoverageSubmit();
 });

 numberInput.addEventListener("input", function (event) {
  event.stopImmediatePropagation();
  if (coverageState === "confirmation") return;
  coverageState = "editing";
  currentAddress = null;
  requestSequence += 1;
  numberInput.value = numberInput.value.replace(/[^\dA-Za-zÀ-ÿ .º°/-]/g, "").slice(0, 20);
  numberInput.removeAttribute("aria-invalid");
  clearCoverageError();
  syncCoverageSubmit();
 });

 streetInput.addEventListener("input", function (event) {
  event.stopImmediatePropagation();
  if (coverageState === "confirmation") return;
  coverageState = "editing";
  currentAddress = null;
  requestSequence += 1;
  streetInput.value = streetInput.value.replace(/[\r\n\t]+/g, " ").replace(/\s+/g, " ").slice(0, 100);
  streetInput.removeAttribute("aria-invalid");
  clearCoverageError();
  syncCoverageSubmit();
 });

 cepInput.addEventListener("change", function (event) {
  event.stopImmediatePropagation();
  syncCoverageSubmit();
 });

 numberInput.addEventListener("change", function (event) {
  event.stopImmediatePropagation();
  syncCoverageSubmit();
 });

 streetInput.addEventListener("change", function (event) {
  event.stopImmediatePropagation();
  syncCoverageSubmit();
 });

 form.addEventListener("submit", function (event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  if (coverageState === "confirmation" || coverageState === "loading") return;
  var cep = cepInput.value.replace(/\D/g, "");
  var street = cleanCoverageAddressValue(streetInput.value);
  var number = numberInput.value.trim();

  var cepInvalid = cep.length !== 8;
  var streetInvalid = form.classList.contains("is-address-editing") && !street;
  var numberInvalid = !number;

  if (cepInvalid) {
   cepInput.setAttribute("aria-invalid", "true");
  }
  if (numberInvalid) {
   numberInput.setAttribute("aria-invalid", "true");
  }
  if (streetInvalid) {
   streetInput.setAttribute("aria-invalid", "true");
  }
  if (cepInvalid || streetInvalid || numberInvalid) {
   if (cepInvalid && streetInvalid && numberInvalid) {
    showCoverageError("Digite um CEP válido com oito números, informe o nome da rua e o número do imóvel.");
   } else if (cepInvalid && streetInvalid) {
    showCoverageError("Digite um CEP válido com oito números e informe o nome da rua.");
   } else if (streetInvalid && numberInvalid) {
    showCoverageError("Informe o nome da rua e o número do imóvel.");
   } else if (cepInvalid && numberInvalid) {
    showCoverageError("Digite um CEP válido com oito números e informe o número do imóvel.");
   } else if (cepInvalid) {
    showCoverageError("Digite um CEP válido com oito números.");
   } else if (streetInvalid) {
    showCoverageError("Informe o nome da rua.");
   } else {
    showCoverageError("Informe o número do imóvel.");
   }
   (cepInvalid ? cepInput : streetInvalid ? streetInput : numberInput).focus();
   syncCoverageSubmit();
   return;
  }

  clearCoverageError();
  coverageState = "loading";
  currentCep = cep;
  currentNumber = number;
  var requestId = ++requestSequence;
  setCoverageLoading(true);
  fetchCoverageAddress(cep).then(function (address) {
   if (requestId !== requestSequence) return;
   setCoverageLoading(false);
   var addressForConfirmation = address;
   if (form.classList.contains("is-address-editing") && street) {
    addressForConfirmation = Object.assign({}, address || {}, { logradouro: street });
   }
   showCoverageConfirmation(cep, number, addressForConfirmation);
  });
 });

 confirmButton.addEventListener("click", function (event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  sendCoverageToWhatsapp();
 });

 editButton.addEventListener("click", function (event) {
  event.preventDefault();
  event.stopImmediatePropagation();
  returnToCoverageEditing();
 });

 window.addEventListener("pageshow", function () {
  var storedResetAt = getStoredCoverageResetAt();
  if (coverageState !== "sending" && !storedResetAt) return;
  if (!sessionResetAt) sessionResetAt = storedResetAt || Date.now() + coverageSessionResetDelay;
  if (sessionResetAt <= Date.now()) {
   resetCoverageSession();
  } else {
   scheduleCoverageSessionReset();
  }
 });

 editView.removeAttribute("hidden");
 editView.setAttribute("aria-hidden", "false");
 form.classList.remove("is-address-editing");
 streetInput.removeAttribute("required");
 confirmationView.setAttribute("aria-hidden", "true");
 confirmationView.setAttribute("inert", "");
 syncCoverageSubmit();

 var storedResetAt = getStoredCoverageResetAt();
 if (storedResetAt) {
  sessionResetAt = storedResetAt;
  if (sessionResetAt <= Date.now()) {
   resetCoverageSession();
  } else {
   scheduleCoverageSessionReset();
  }
 }
}

setupCoverageChecker();
