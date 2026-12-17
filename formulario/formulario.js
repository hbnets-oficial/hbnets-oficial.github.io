(function () {
  var page = document.querySelector("[data-form-page]");
  if (!page) {
    return;
  }

  // O Apps Script publicado hoje recusa senha de Wi-Fi sem letra maiúscula e minúscula.
  // Depois de publicar a versão nova do script (que pede só 8 caracteres, 1 letra e 1 número),
  // troque para false: o site passa a pedir apenas letra e número.
  var WIFI_SENHA_MAIUSCULA_OBRIGATORIA = true;

  var stage = page.querySelector("[data-form-stage]");
  var intro = page.querySelector("[data-form-intro]");
  var startButton = page.querySelector("[data-form-start]");
  var question = page.querySelector("[data-form-question]");
  var stepContent = page.querySelector("[data-form-step-content]");
  var questionTitle = page.querySelector("#form-question-title");
  var appTitle = page.querySelector("#form-app-title");
  var dueTitle = page.querySelector("#form-due-title");
  var wifiTitle = page.querySelector("#form-wifi-title");
  var personalTitle = page.querySelector("#form-personal-title");
  var addressTitle = page.querySelector("#form-address-title");
  var roomsTitle = page.querySelector("#form-rooms-title");
  var contactTitle = page.querySelector("#form-contact-title");
  var additionalTitle = page.querySelector("#form-additional-title");
  var isEditingReview = false;
  var transition = page.querySelector("[data-form-transition]");
  var wifiTransitionPanel = page.querySelector('[data-form-step-panel="wifi-transition"]');
  var personalTransitionPanel = page.querySelector('[data-form-step-panel="personal-transition"]');
  var addressTransitionPanel = page.querySelector('[data-form-step-panel="address-transition"]');
  var roomsPanel = page.querySelector('[data-form-step-panel="rooms"]');
  var roomsValue = page.querySelector("[data-form-rooms-value]");
  var roomsCount = page.querySelector("[data-form-rooms-count]");
  var roomsUnit = page.querySelector("[data-form-rooms-unit]");
  var roomsChips = Array.prototype.slice.call(page.querySelectorAll("[data-form-rooms-chip]"));
  var addressPanel = page.querySelector('[data-form-step-panel="address"]');
  var contactTransitionPanel = page.querySelector('[data-form-step-panel="contact-transition"]');
  var contactPanel = page.querySelector('[data-form-step-panel="contact"]');
  var additionalTransitionPanel = page.querySelector('[data-form-step-panel="additional-transition"]');
  var additionalPanel = page.querySelector('[data-form-step-panel="additional"]');
  var backButton = page.querySelector("[data-form-back]");
  var progressTrack = page.querySelector("[data-form-progress-track]");
  var progressFill = page.querySelector("[data-form-progress-fill]");
  var displayedProgressPercentage = null;
  var stepLabel = page.querySelector("[data-form-step]");
  var kindPanel = page.querySelector('[data-form-step-panel="kind"]');
  var kindTitle = page.querySelector("#form-kind-title");
  var kindButtons = Array.prototype.slice.call(page.querySelectorAll("[data-form-kind-option]"));
  var planKind = "";
  var planPanel = page.querySelector('[data-form-step-panel="plan"]');
  var appPanel = page.querySelector('[data-form-step-panel="app"]');
  var duePanel = page.querySelector('[data-form-step-panel="due"]');
  var wifiPanel = page.querySelector('[data-form-step-panel="wifi"]');
  var personalPanel = page.querySelector('[data-form-step-panel="personal"]');
  var planList = page.querySelector("[data-form-plans]");
  var continueActions = page.querySelector("[data-form-action-bar]");
  var continueButton = continueActions && continueActions.querySelector("[data-form-continue]");
  // Anchor the footer to the viewport, outside the transformed step stage.
  if (continueActions) page.appendChild(continueActions);
  var progressRow = page.querySelector(".form-page__progress-row");
  if (progressRow) page.appendChild(progressRow);
  var transitionBars = Array.from(page.querySelectorAll(".form-page__step-panel .form-page__transition-progress"));
  transitionBars.forEach(function (progress) {
    progress.transitionPanel = progress.closest("[data-form-step-panel]");
    page.appendChild(progress);
  });
  var chosenPlanCard = page.querySelector("[data-form-chosen-plan-card]");
  var planButtons = Array.prototype.slice.call(page.querySelectorAll("[data-form-plan-option]"));
  var appOptions = Array.prototype.slice.call(page.querySelectorAll("[data-form-app-option]"));
  var dueDateButtons = Array.prototype.slice.call(page.querySelectorAll("[data-form-due-option]"));
  var planValue = page.querySelector("[data-form-plan-value]");
  var dueDateValue = page.querySelector("[data-form-due-value]");
  var wifiSsid = page.querySelector("[data-form-wifi-ssid]");
  var wifiSsidCount = page.querySelector("[data-form-wifi-ssid-count]");
  var wifiSsidRule = page.querySelector("[data-form-wifi-ssid-rule]");
  var wifiPassword = page.querySelector("[data-form-wifi-password]");
  var wifiPasswordCount = page.querySelector("[data-form-wifi-password-count]");
  var wifiPasswordToggle = page.querySelector("[data-form-wifi-password-toggle]");
  var wifiPasswordStrength = page.querySelector("[data-form-wifi-password-strength]");
  var wifiPasswordStrengthTrack = page.querySelector("#form-wifi-password-strength");
  var wifiPasswordRules = Array.prototype.slice.call(page.querySelectorAll("[data-form-wifi-rule]"));
  var personalPartTwo = false;
  var personalPartAnimating = false;
  var personalFields = page.querySelector("[data-form-personal-fields]");
  var personalName = page.querySelector("[data-form-personal-name]");
  var personalNameLabel = page.querySelector("[data-form-personal-name-label]");
  var personalNameHint = page.querySelector("[data-form-personal-name-hint]");
  var personalCpf = page.querySelector("[data-form-personal-cpf]");
  var personalCnpj = page.querySelector("[data-form-personal-cnpj]");
  var personalRg = page.querySelector("[data-form-personal-rg]");
  var personalGender = page.querySelector("[data-form-personal-gender]");
  var personalBirthDate = page.querySelector("[data-form-personal-birth-date]");
  var personalIcms = page.querySelector("[data-form-personal-icms]");
  var personalCpfField = page.querySelector("[data-form-personal-cpf-field]");
  var personalCnpjField = page.querySelector("[data-form-personal-cnpj-field]");
  var personalRgField = page.querySelector("[data-form-personal-rg-field]");
  var personalGenderField = page.querySelector("[data-form-personal-gender-field]");
  var personalBirthField = page.querySelector("[data-form-personal-birth-field]");
  var personalIcmsField = page.querySelector("[data-form-personal-icms-field]");
  var useCnpjButton = page.querySelector("[data-form-use-cnpj]");
  var useCpfButton = page.querySelector("[data-form-use-cpf]");
  var addressCep = page.querySelector("[data-form-address-cep]");
  var addressCepStatus = page.querySelector("[data-form-address-cep-status]");
  var addressNoCep = page.querySelector("[data-form-address-no-cep]");
  var addressDistrict = page.querySelector("[data-form-address-district]");
  var addressDistrictField = page.querySelector("[data-form-address-district-field]");
  var addressCity = page.querySelector("[data-form-address-city]");
  var addressCityField = page.querySelector("[data-form-address-city-field]");
  var addressStreet = page.querySelector("[data-form-address-street]");
  var addressNumber = page.querySelector("[data-form-address-number]");
  var addressComplement = page.querySelector("[data-form-address-complement]");
  var addressReference = page.querySelector("[data-form-address-reference]");
  var addressRooms = page.querySelector("[data-form-address-rooms]");
  var contactPhone = page.querySelector("[data-form-contact-phone]");
  var contactEmail = page.querySelector("[data-form-contact-email]");
  var contactEmailValidationTimer = null;
  var contactEmailSuggestions = page.querySelector("[data-form-email-suggestions]");
  var contactPhoneExtraField = page.querySelector("[data-form-contact-phone-extra]");
  var contactPhoneExtra = page.querySelector("[data-form-contact-phone-additional]");
  var contactAddPhoneButton = page.querySelector("[data-form-contact-add-phone]");
  var contactRemovePhoneButton = page.querySelector("[data-form-contact-remove-phone]");
  var sourceOther = page.querySelector("[data-form-source-other]");
  var sourceOtherField = page.querySelector("[data-form-source-other-field]");
  var sourceOtherText = page.querySelector("[data-form-source-other-text]");
  var sourceOptions = Array.prototype.slice.call(page.querySelectorAll(".form-page__source-option"));
  var sourceGroup = page.querySelector(".form-page__source-options");
  var contractCheckbox = page.querySelector("[data-form-contract-checkbox]");
  var contractCard = page.querySelector("[data-form-contract-card]");
  var addressCepLookupKey = "";
  var addressCepLookupRequest = 0;
  var addressCepController = null;
  var addressStreetTypingTimer = null;
  var wifiViewportBaseHeight = 0;
  var wifiViewportBaseWidth = Math.round(window.innerWidth || 0);
  var hasStarted = false;
  var transitionTimer = null;
  // Tempo que cada tela intermediária ("Agora, vamos criar sua rede Wi-Fi!" etc.) fica visível.
  // Casa com a barrinha de progresso dessas telas (3s no CSS) e dá tempo de as letras terminarem
  // de aparecer e de uma pessoa sem pressa ler a frase. Vale também com movimento reduzido:
  // menos animação não significa menos tempo para ler.
  var INTERLUDE_HOLD_MS = 3000;
  var stepTransitionTimer = null;
  var stepTransitionFrame = null;
  var activeStepTransition = null;
  var interludeTimer = null;
  var activeInterlude = null;
  var currentStepId = "kind";
  var usesPlanCatalog = Boolean(page.querySelector(".form-plan-catalog"));

  var selectedCatalogButton = null;
  if (usesPlanCatalog) {
    var catalogVisibilityObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { entry.target.classList.toggle("is-form-visible", entry.isIntersecting); });
    }, { root: stepContent, rootMargin: "32px", threshold: 0 });
    planButtons.forEach(function (button) {
      var card = button.closest("[data-form-plan-card]");
      button.__formPlanCard = card;
      catalogVisibilityObserver.observe(card);
      button.__formPlanAccent = window.getComputedStyle(card).getPropertyValue("--plan-button-color").trim();
      var header = card.querySelector(".hb-plan__header");
      button.__formPlanBackground = window.getComputedStyle(header).background;
      button.__formPlanBeams = header.querySelector(".hb-plan__beams").cloneNode(true);
    });
  }

  // script.js troca o texto dos benefícios por letras animadas e põe o texto num aria-label,
  // que não vale em <span>. Deixamos o texto num trecho só para leitores de tela.
  Array.prototype.forEach.call(page.querySelectorAll(".easy-journey__payment-note-copy[aria-label]"), function (note) {
    if (note.getAttribute("role")) return;
    var label = note.getAttribute("aria-label");
    note.removeAttribute("aria-label");
    if (!label || note.querySelector(".form-page__sr-only")) return;
    var readable = document.createElement("span");
    readable.className = "form-page__sr-only";
    readable.textContent = label;
    note.appendChild(readable);
  });

  function resetOuterFormScroll() {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    if (page) {
      page.scrollTop = 0;
    }
    if (question) {
      question.scrollTop = 0;
    }
  }

  var navigatingForm = false;
  function resetFormScroll() {
    if (navigatingForm || activeStepTransition) return;
    resetOuterFormScroll();
    if (stepContent) {
      stepContent.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function syncWifiKeyboardViewport() {
    // Keep the layout viewport stable while the keyboard changes only the visual viewport.
    var focusedInput = page.contains(document.activeElement)
      && document.activeElement.matches('input:not([type="hidden"]), textarea, select');
    var width = Math.round(window.innerWidth);
    if (!wifiViewportBaseHeight || (!focusedInput && Math.abs(width - wifiViewportBaseWidth) > 80)) {
      wifiViewportBaseHeight = Math.round(window.innerHeight);
      wifiViewportBaseWidth = width;
    }
    page.style.setProperty("--form-visual-height", wifiViewportBaseHeight + "px");
    page.style.setProperty("--form-visual-stage-height", wifiViewportBaseHeight * 3 + "px");
    page.style.setProperty("--form-visual-stage-offset-one", -wifiViewportBaseHeight + "px");
    page.style.setProperty("--form-visual-stage-offset-two", -wifiViewportBaseHeight * 2 + "px");
  }

  function bindWifiKeyboardViewport() {
    window.addEventListener("resize", syncWifiKeyboardViewport);
    syncWifiKeyboardViewport();
  }

  function clearTextSelection() {
    var selection = window.getSelection && window.getSelection();
    if (selection) {
      selection.removeAllRanges();
    }
  }

  function updateChosenPlan() {
    if (usesPlanCatalog && chosenPlanCard) {
      chosenPlanCard.replaceChildren();
      var selected = planButtons.find(function (button) { return button.dataset.value === planValue.value; });
      if (!selected) return;
      var card = selected.closest("[data-form-plan-card]");
      var planName = card.dataset.formPlanName || "Plano selecionado";
      var summary = document.createElement("section");
      summary.className = "form-plan-summary form-plan-summary--card";
      summary.style.setProperty("--summary-color", getComputedStyle(card).getPropertyValue("--plan-button-color") || "#6a00b8");
      summary.setAttribute("aria-label", "Plano selecionado: " + planName);
      var heading = document.createElement("h3");
      var comboHeading = card.querySelector(".hb-plan__combo-name");
      heading.textContent = comboHeading ? comboHeading.textContent.trim() : planName;
      summary.appendChild(heading);
      var compactCard = document.createElement("div");
      compactCard.className = "form-plan-summary__card";
      summary.appendChild(compactCard);
      var cardHeader = document.createElement("div");
      cardHeader.className = "form-plan-summary__header";
      var speed = document.createElement("div");
      speed.className = "form-plan-summary__speed";
      var speedValue = document.createElement("strong");
      speedValue.textContent = selected.dataset.planSpeed;
      var speedUnit = document.createElement("span");
      speedUnit.textContent = "Mega";
      speed.append(speedValue, speedUnit);
      var beams = document.createElement("span");
      beams.className = "hb-plan__beams";
      beams.setAttribute("aria-hidden", "true");
      var sourceBeams = card.querySelector(".hb-plan__beams");
      var beamStyles = getComputedStyle(sourceBeams);
      ["--plan-contour-image", "--plan-contour-opacity", "--beam-color", "--beam-alt-color", "--beam-opacity", "--beam-duration", "--beam-y-shift"].concat(
        [1, 2, 3, 4, 5, 6, 7].map(function (n) { return "--beam-tone-" + n; })
      ).forEach(function (name) { beams.style.setProperty(name, beamStyles.getPropertyValue(name)); });
      for (var beamIndex = 1; beamIndex <= 8; beamIndex++) {
        var beam = document.createElement("span");
        beam.className = "hb-plan__beam hb-plan__beam--" + beamIndex;
        beam.style.animationDelay = (-beamIndex * 0.11) + "s";
        beams.appendChild(beam);
      }
      cardHeader.append(beams, speed);
      compactCard.appendChild(cardHeader);
      var list = document.createElement("dl");
      function addSummaryRow(label, value, images) {
        var row = document.createElement("div");
        row.className = "form-plan-summary__row";
        var term = document.createElement("dt");
        term.textContent = label;
        var detail = document.createElement("dd");
        if (value) {
          var text = document.createElement("span");
          if (typeof value === "string") text.textContent = value;
          else Array.from(value.childNodes).forEach(function (node) { text.appendChild(node.cloneNode(true)); });
          detail.appendChild(text);
        }
        (images || []).forEach(function (image) {
          var logo = image.cloneNode(true);
          logo.removeAttribute("class");
          logo.loading = "eager";
          logo.className = label === "Streaming" ? "form-plan-summary__app" : "form-plan-summary__brand";
          detail.appendChild(logo);
        });
        if (label === "Streaming" && images && images.length) {
          var swapNote = document.createElement("p");
          swapNote.className = "hb-plan__app-swap-note";
          swapNote.textContent = "Você pode trocar uma vez por mês";
          detail.appendChild(swapNote);
        }
        row.append(term, detail);
        list.appendChild(row);
      }
      addSummaryRow("Internet", selected.dataset.planSpeed + " Mega");
      if (!comboHeading) {
        summary.classList.add("form-plan-summary--internet");
        var inclusions = card.querySelector(".hb-plan__features");
        if (inclusions) {
          var featureList = inclusions.cloneNode(true);
          featureList.classList.add("form-plan-summary__features");
          compactCard.appendChild(featureList);
        }
      }
      var chosenApp = appOptions.find(function (option) { return option.checked && !option.disabled; });
      if (card.querySelector(".hb-plan__combo-part--apps") && chosenApp) {
        addSummaryRow("Streaming", chosenApp.value === "Globoplay" ? "Globoplay: Plano Premium" : chosenApp.value === "Disney+" ? "Disney+ Premium" : chosenApp.value === "Universal+" ? "UNIVERSAL+" : chosenApp.value, [chosenApp.closest(".form-page__app-option").querySelector("img")]);
      }
      var tv = card.querySelector(".hb-plan__combo-part--tv");
      var premiere = card.querySelector(".hb-plan__combo-part--premier");
      if (tv) addSummaryRow("TV", tv.querySelector(".hb-plan__combo-label"), Array.from(tv.querySelectorAll("img")));
      if (premiere) addSummaryRow("Premiere", premiere.querySelector(".hb-plan__combo-label"), Array.from(premiere.querySelectorAll("img")));
      compactCard.appendChild(list);
      var price = document.createElement("div");
      price.className = "form-plan-summary__price";
      var priceValue = document.createElement("strong");
      var currency = document.createElement("span");
      currency.textContent = "R$ ";
      var period = document.createElement("span");
      period.textContent = " /mês";
      priceValue.append(currency, document.createTextNode(card.querySelector(".hb-plan__price strong").textContent.trim()), period);
      price.appendChild(priceValue);
      compactCard.appendChild(price);
      chosenPlanCard.appendChild(summary);
      return;
    }
  }

  function getWifiPasswordRules(password) {
    var rules = {
      length: password.length >= 8 && password.length <= 32,
      number: /\d/.test(password)
    };
    if (WIFI_SENHA_MAIUSCULA_OBRIGATORIA) {
      rules.uppercase = /[A-Z]/.test(password);
      rules.lowercase = /[a-z]/.test(password);
    } else {
      rules.letter = /[A-Za-z]/.test(password);
    }
    return rules;
  }

  var WIFI_RULE_TEXT = {
    length: "pelo menos 8 caracteres",
    number: "1 número",
    letter: "1 letra",
    uppercase: "1 letra maiúscula",
    lowercase: "1 letra minúscula"
  };

  function joinWithE(items) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + " e " + items[items.length - 1];
  }

  function wifiSsidError() {
    var ssid = wifiSsid ? wifiSsid.value.trim() : "";
    if (!ssid) return "Escolha um nome para a sua rede Wi-Fi.";
    if (ssid.length < 3) return "O nome da rede precisa ter pelo menos 3 caracteres.";
    return "";
  }

  function wifiPasswordError() {
    var password = wifiPassword ? wifiPassword.value : "";
    if (!password) return "Crie uma senha para a sua rede Wi-Fi.";
    var rules = getWifiPasswordRules(password);
    var missing = Object.keys(rules).filter(function (key) { return !rules[key]; }).map(function (key) { return WIFI_RULE_TEXT[key]; });
    if (password.length > 32) return "A senha pode ter no máximo 32 caracteres.";
    return missing.length ? "Para continuar, a senha precisa de " + joinWithE(missing) + "." : "";
  }

  function updateWifiConfigurationFeedback() {
    var ssid = wifiSsid ? wifiSsid.value.trim() : "";
    var ssidLength = wifiSsid ? wifiSsid.value.length : 0;
    if (wifiSsidCount) {
      wifiSsidCount.textContent = ssidLength + " / 32";
    }
    if (wifiSsidRule) {
      wifiSsidRule.classList.toggle("is-met", ssid.length >= 3 && ssidLength <= 32);
    }

    var password = wifiPassword ? wifiPassword.value : "";
    var rules = getWifiPasswordRules(password);
    var ruleCount = Object.keys(rules).length;
    var strength = 0;
    if (wifiPasswordCount) {
      wifiPasswordCount.textContent = password.length + " / 32";
    }
    // As regras ficam sempre visíveis e ganham um visto quando são cumpridas.
    wifiPasswordRules.forEach(function (rule) {
      var key = rule.getAttribute("data-form-wifi-rule");
      var applies = Object.prototype.hasOwnProperty.call(rules, key);
      rule.hidden = !applies;
      var isMet = applies && rules[key];
      rule.classList.toggle("is-met", isMet);
      if (isMet) strength += 1;
    });
    if (wifiPasswordStrength) {
      wifiPasswordStrength.style.width = Math.round(strength / ruleCount * 100) + "%";
    }
    if (wifiPasswordStrengthTrack) {
      wifiPasswordStrengthTrack.setAttribute("aria-valuemax", String(ruleCount));
      wifiPasswordStrengthTrack.setAttribute("aria-valuenow", String(strength));
      wifiPasswordStrengthTrack.setAttribute(
        "aria-valuetext",
        strength === 0 ? "Ainda não preenchida" : strength < ruleCount / 2 ? "Fraca" : strength < ruleCount ? "Regular" : "Forte"
      );
      wifiPasswordStrengthTrack.classList.toggle("is-weak", strength > 0 && strength < ruleCount / 2);
      wifiPasswordStrengthTrack.classList.toggle("is-medium", strength >= ruleCount / 2 && strength < ruleCount);
      wifiPasswordStrengthTrack.classList.toggle("is-strong", strength === ruleCount);
    }
    refreshFieldError(wifiSsid);
    refreshFieldError(wifiPassword);
  }

  function normalizeDigits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function normalizeCnpj(value) {
    var characters = String(value || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14);
    return characters.slice(0, 12) + characters.slice(12).replace(/\D/g, "").slice(0, 2);
  }

  function formatCpf(value) {
    var digits = normalizeDigits(value).slice(0, 11);
    if (digits.length > 9) {
      return digits.slice(0, 3) + "." + digits.slice(3, 6) + "." + digits.slice(6, 9) + "-" + digits.slice(9);
    }
    if (digits.length > 6) {
      return digits.slice(0, 3) + "." + digits.slice(3, 6) + "." + digits.slice(6);
    }
    if (digits.length > 3) {
      return digits.slice(0, 3) + "." + digits.slice(3);
    }
    return digits;
  }

  function formatCnpj(value) {
    var characters = normalizeCnpj(value);
    var formatted = characters;
    if (formatted.length > 2) {
      formatted = formatted.slice(0, 2) + "." + formatted.slice(2);
    }
    if (formatted.length > 6) {
      formatted = formatted.slice(0, 6) + "." + formatted.slice(6);
    }
    if (formatted.length > 10) {
      formatted = formatted.slice(0, 10) + "/" + formatted.slice(10);
    }
    if (formatted.length > 15) {
      formatted = formatted.slice(0, 15) + "-" + formatted.slice(15);
    }
    return formatted;
  }

  function formatBirthDate(value) {
    var digits = normalizeDigits(value).slice(0, 8);
    if (digits.length > 4) {
      return digits.slice(0, 2) + "/" + digits.slice(2, 4) + "/" + digits.slice(4);
    }
    if (digits.length > 2) {
      return digits.slice(0, 2) + "/" + digits.slice(2);
    }
    return digits;
  }

  function formatCep(value) {
    var digits = normalizeDigits(value).slice(0, 8);
    return digits.length > 5 ? digits.slice(0, 5) + "-" + digits.slice(5) : digits;
  }

  function formatContactPhone(value) {
    var digits = normalizeDigits(value).slice(0, 11);
    if (!digits) {
      return "";
    }
    if (digits.length <= 2) {
      return "(" + digits;
    }

    var areaCode = digits.slice(0, 2);
    var subscriber = digits.slice(2);
    var prefixLength = digits.length > 10 ? 5 : 4;
    var formattedSubscriber = subscriber.length > prefixLength
      ? subscriber.slice(0, prefixLength) + "-" + subscriber.slice(prefixLength)
      : subscriber;
    return "(" + areaCode + ") " + formattedSubscriber;
  }

  function getCaretPosition(formattedValue, characterCount, characterPattern) {
    if (characterCount <= 0) {
      return 0;
    }
    var count = 0;
    for (var index = 0; index < formattedValue.length; index += 1) {
      if (characterPattern.test(formattedValue.charAt(index))) {
        count += 1;
        if (count === characterCount) {
          return index + 1;
        }
      }
    }
    return formattedValue.length;
  }

  function bindInputMask(input, normalize, format, characterPattern, onInput) {
    if (!input) {
      return;
    }

    input.addEventListener("input", function () {
      var currentValue = input.value;
      var selectionStart = input.selectionStart === null ? currentValue.length : input.selectionStart;
      var charactersBeforeCaret = normalize(currentValue.slice(0, selectionStart)).length;
      var formattedValue = format(currentValue);
      if (formattedValue !== currentValue) {
        input.value = formattedValue;
        var nextCaret = getCaretPosition(formattedValue, charactersBeforeCaret, characterPattern);
        input.setSelectionRange(nextCaret, nextCaret);
      }
      if (onInput) {
        onInput();
      }
    });
  }

  function setPersonalFieldMode(field, input, isVisible, isRequired) {
    if (field) {
      field.hidden = !isVisible;
    }
    if (input) {
      input.disabled = !isVisible;
      input.required = Boolean(isVisible && isRequired);
      if (!isVisible) {
        input.removeAttribute("aria-invalid");
        input.setCustomValidity("");
      }
    }
  }

  function isCpfMode() {
    return !personalFields || personalFields.getAttribute("data-form-document-mode") !== "cnpj";
  }

  function setPersonalDocumentMode(mode) {
    if (!personalFields) {
      return;
    }

    var isCnpj = mode === "cnpj";
    personalPartTwo = false;
    personalFields.setAttribute("data-form-document-mode", isCnpj ? "cnpj" : "cpf");
    setPersonalFieldMode(personalCpfField, personalCpf, !isCnpj, true);
    setPersonalFieldMode(personalCnpjField, personalCnpj, isCnpj, true);
    setPersonalFieldMode(personalRgField, personalRg, !isCnpj, false);
    setPersonalFieldMode(personalGenderField, personalGender, !isCnpj, true);
    setPersonalFieldMode(personalBirthField, personalBirthDate, !isCnpj, true);
    setPersonalFieldMode(personalIcmsField, personalIcms, isCnpj, true);
    [personalName, personalCpf, personalCnpj, personalIcms, personalBirthDate, genderTrigger].forEach(function (field) {
      if (!field) return;
      field.__forceError = false;
      field.__touched = false;
      setFieldError(field, "");
    });
    if (personalName) {
      personalName.setAttribute("autocomplete", isCnpj ? "organization" : "name");
      personalName.placeholder = isCnpj ? "Ex.: Padaria Silva Ltda" : "Ex.: Maria da Silva Santos";
    }
    if (personalNameLabel) personalNameLabel.textContent = isCnpj ? "Razão social" : "Nome completo";
    if (personalNameHint) personalNameHint.textContent = isCnpj ? "Escreva o nome da empresa igual ao cartão do CNPJ." : "Escreva sem abreviar, igual ao documento.";
    updatePersonalPartVisibility();
    updatePersonalDataFeedback();
    updateProgress();
  }

  function updatePersonalPartVisibility() {
    var isCnpj = !isCpfMode();
    var nameField = personalName && personalName.closest(".form-page__personal-field");
    if (nameField) nameField.hidden = personalPartTwo;
    if (personalCpfField) personalCpfField.hidden = isCnpj || personalPartTwo;
    if (personalRgField) personalRgField.hidden = isCnpj || personalPartTwo;
    if (personalCnpjField) personalCnpjField.hidden = !isCnpj;
    if (personalIcmsField) personalIcmsField.hidden = !isCnpj;
    if (personalGenderField) personalGenderField.hidden = isCnpj || !personalPartTwo;
    if (personalBirthField) personalBirthField.hidden = isCnpj || !personalPartTwo;
    if (personalTitle) personalTitle.textContent = personalPartTwo ? "Nascimento e gênero" : isCnpj ? "Dados da empresa" : "Dados pessoais";
  }

  // CPF tem duas partes no mesmo painel: nome e documentos, depois nascimento e gênero.
  function showPersonalPart(second, onDone) {
    if (personalPartAnimating) return;
    personalPartAnimating = true;
    updateContinueActions();
    var direction = second ? 1 : -1;
    var duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;
    var exit = personalFields.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + (-direction * 100) + "vw)" }], { duration: duration, easing: "cubic-bezier(.4, 0, .7, 1)" });
    exit.onfinish = function () {
      personalPartTwo = second;
      updatePersonalPartVisibility();
      updatePersonalDataFeedback();
      resetFormScroll();
      var entry = personalFields.animate([{ transform: "translateX(" + (direction * 100) + "vw)" }, { transform: "translateX(0)" }], { duration: duration + (duration ? 100 : 0), easing: "cubic-bezier(.22, 1, .36, 1)" });
      entry.onfinish = function () {
        personalPartAnimating = false;
        updatePersonalDataFeedback();
        updateContinueActions();
        if (personalTitle) personalTitle.focus({ preventScroll: true });
        if (onDone) onDone();
      };
    };
  }

  function parseBirthDate(value) {
    var match = String(value || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!match) {
      return null;
    }
    var day = Number(match[1]);
    var month = Number(match[2]);
    var year = Number(match[3]);
    var date = new Date(year, month - 1, day);
    if (
      date.getFullYear() !== year
      || date.getMonth() !== month - 1
      || date.getDate() !== day
      || year < 1900
    ) {
      return null;
    }
    return date;
  }

  function getBirthDateError() {
    var value = personalBirthDate ? personalBirthDate.value.trim() : "";
    if (!value) {
      return "";
    }
    var birthDate = parseBirthDate(value);
    if (!birthDate) {
      return "Essa data não existe. Confira o dia, o mês e o ano.";
    }
    var today = new Date();
    var age = today.getFullYear() - birthDate.getFullYear();
    var birthdayHasPassed = today.getMonth() > birthDate.getMonth()
      || (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
    if (!birthdayHasPassed) {
      age -= 1;
    }
    return age < 18 ? "É preciso ter 18 anos ou mais para contratar." : "";
  }

  function isValidCpf(value) {
    var digits = normalizeDigits(value);
    if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) return false;
    for (var length = 9; length <= 10; length += 1) {
      var sum = 0;
      for (var index = 0; index < length; index += 1) sum += Number(digits[index]) * (length + 1 - index);
      var remainder = sum % 11;
      if (Number(digits[length]) !== (remainder < 2 ? 0 : 11 - remainder)) return false;
    }
    return true;
  }

  // Mesma conta do Apps Script (documentoValidoHBnets), inclusive para CNPJ com letras.
  function isValidCnpj(value) {
    var clean = normalizeCnpj(value);
    if (!/^[A-Z0-9]{12}\d{2}$/.test(clean) || /^(\d)\1+$/.test(clean)) return false;
    for (var length = 12; length <= 13; length += 1) {
      var weights = length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
      var sum = 0;
      for (var index = 0; index < length; index += 1) sum += (clean.charCodeAt(index) - 48) * weights[index];
      var remainder = sum % 11;
      if (Number(clean[length]) !== (remainder < 2 ? 0 : 11 - remainder)) return false;
    }
    return true;
  }

  // Mesma regra de e-mail do Apps Script.
  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function phoneError(input, isMain) {
    var digits = normalizeDigits(input.value);
    if (!digits) return isMain ? "Digite seu WhatsApp com DDD." : "Digite o outro telefone com DDD ou escolha Remover.";
    if (digits.length !== 10 && digits.length !== 11) return "Confira o número: ele precisa ter o DDD e mais 8 ou 9 números.";
    return "";
  }

  // Mensagem de erro de cada campo. Texto vazio quer dizer que o campo está certo.
  function fieldErrorMessage(field) {
    if (!field || field.disabled) return "";
    if (field === personalName) {
      var name = personalName.value.trim().replace(/\s+/g, " ");
      if (!isCpfMode()) return name.length < 2 ? "Digite a razão social da empresa." : "";
      if (!name) return "Digite seu nome completo.";
      return name.split(" ").length < 2 ? "Digite seu nome completo, com sobrenome, igual ao documento." : "";
    }
    if (field === personalCpf) {
      var cpf = normalizeDigits(personalCpf.value);
      if (!cpf) return "Digite o seu CPF.";
      if (cpf.length !== 11) return "O CPF tem 11 números. Confira o que falta.";
      return isValidCpf(cpf) ? "" : "Esse CPF não é válido. Confira os números.";
    }
    if (field === personalCnpj) {
      var cnpj = normalizeCnpj(personalCnpj.value);
      if (!cnpj) return "Digite o CNPJ da empresa.";
      if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) return "O CNPJ tem 14 caracteres. Confira o que falta.";
      return isValidCnpj(cnpj) ? "" : "Esse CNPJ não é válido. Confira os números.";
    }
    if (field === personalIcms) return personalIcms.value ? "" : "Escolha se a empresa é contribuinte de ICMS.";
    if (field === genderTrigger) return personalGender && personalGender.value ? "" : "Escolha uma opção de gênero.";
    if (field === personalBirthDate) {
      if (!personalBirthDate.value.trim()) return "Digite sua data de nascimento com dia, mês e ano.";
      return getBirthDateError();
    }
    if (field === addressCep) {
      var cep = normalizeDigits(addressCep.value);
      if (!cep) return "Digite o CEP ou marque “Não sei o CEP”.";
      return cep.length === 8 ? "" : "O CEP tem 8 números. Confira o que falta.";
    }
    if (field === addressDistrict) return addressDistrict.value.trim() ? "" : "Digite o bairro.";
    if (field === addressCity) return addressCity.value.trim() ? "" : "Digite a cidade e o estado. Ex.: São Paulo/SP.";
    if (field === addressStreet) return addressStreet.value.trim() ? "" : "Digite o nome da rua.";
    if (field === addressNumber) return addressNumber.value.trim() ? "" : "Digite o número da casa. Se não tiver número, escreva S/N.";
    if (field === addressReference) return addressReference.value.trim() ? "" : "Digite um ponto de referência para o técnico achar sua casa.";
    if (field === roomsValue) return addressRooms && /^\d{1,3}$/.test(addressRooms.value) && Number(addressRooms.value) >= 1 ? "" : "Escolha quantos cômodos tem sua casa.";
    if (field === contactPhone) return phoneError(contactPhone, true);
    if (field === contactPhoneExtra) return phoneError(contactPhoneExtra, false);
    if (field === contactEmail) {
      var email = contactEmail.value.trim();
      if (!email) return contactEmailRequired() ? "Digite seu e-mail. É nele que você recebe o acesso ao aplicativo do combo." : "";
      return isValidEmail(email) ? "" : "Confira o e-mail. Ex.: nome@email.com";
    }
    if (field === wifiSsid) return wifiSsidError();
    if (field === wifiPassword) return wifiPasswordError();
    if (field === sourceGroup) {
      return page.querySelector('input[name="origem_contato"]:checked') ? "" : "Escolha como você conheceu a HBnets.";
    }
    if (field === sourceOtherText) return sourceOtherText.value.trim() ? "" : "Conte como você conheceu a HBnets.";
    if (field === contractCheckbox) return contractCheckbox.checked ? "" : "Para continuar, marque que você concorda com o empréstimo dos aparelhos.";
    return "";
  }

  // Lugar da mensagem: logo abaixo do campo, ligada a ele por aria-describedby.
  function existingErrorNode(field) {
    if (field.__errorNode) return field.__errorNode;
    var dedicated = (field.getAttribute("aria-describedby") || "").split(/\s+/).map(function (id) {
      return id && document.getElementById(id);
    }).filter(function (node) { return node && /-error$/.test(node.id); })[0];
    if (dedicated) field.__errorNode = dedicated;
    return dedicated || null;
  }

  function errorNodeFor(field) {
    var existing = existingErrorNode(field);
    if (existing) return existing;
    var node = document.createElement("p");
    node.className = "form-page__validation-error";
    node.id = (field.id || "form-field") + "-error";
    node.hidden = true;
    node.setAttribute("aria-live", "polite");
    if (field === contractCheckbox && contractCard) contractCard.after(node);
    else if (field === sourceGroup) sourceGroup.after(node);
    else if (field === genderTrigger && personalGenderField) personalGenderField.appendChild(node);
    else if (field === roomsValue) roomsValue.closest(".form-rooms__stepper").after(node);
    else if (field === wifiPassword || field === wifiSsid) field.closest(".form-page__wifi-field").appendChild(node);
    else field.after(node);
    field.setAttribute("aria-describedby", ((field.getAttribute("aria-describedby") || "") + " " + node.id).trim());
    field.__errorNode = node;
    return node;
  }

  function setFieldError(field, message) {
    if (!field) return;
    var node = message ? errorNodeFor(field) : existingErrorNode(field);
    if (node) {
      if (node.textContent !== message) node.textContent = message;
      node.hidden = !message;
    }
    // Botões não aceitam aria-invalid; neles a marca de erro fica em data-invalid.
    var mark = field.tagName === "BUTTON" ? "data-invalid" : "aria-invalid";
    if (message) field.setAttribute(mark, "true");
    else field.removeAttribute(mark);
  }

  // Mostra o erro de um campo quando faz sentido: depois de tocar em Continuar
  // (__forceError) ou depois de sair de um campo preenchido (__touched).
  function refreshFieldError(field, showNow) {
    if (!field) return;
    var message = fieldErrorMessage(field);
    if (!message) {
      field.__forceError = false;
      setFieldError(field, "");
      return;
    }
    var hasValue = field.value !== undefined && field.value !== "" && field.type !== "checkbox";
    if (field.__forceError || showNow || (field.__touched && hasValue)) setFieldError(field, message);
    else if (field.getAttribute("aria-invalid") === "true" || field.getAttribute("data-invalid") === "true") setFieldError(field, message);
  }

  function updatePersonalDataFeedback() {
    if (!personalFields) {
      return;
    }
    refreshFieldError(personalName);
    if (isCpfMode()) {
      // O CPF completo e errado já mostra o aviso, sem esperar sair do campo.
      refreshFieldError(personalCpf, normalizeDigits(personalCpf.value).length === 11);
      refreshFieldError(personalBirthDate);
      refreshFieldError(genderTrigger);
    } else {
      refreshFieldError(personalCnpj, normalizeCnpj(personalCnpj.value).length === 14);
      refreshFieldError(personalIcms);
    }
    updateContinueActions();
  }

  function setAddressLookupStatus(message, state) {
    if (!addressCepStatus) {
      return;
    }
    addressCepStatus.textContent = message;
    addressCepStatus.hidden = !message;
    if (state) {
      addressCepStatus.setAttribute("data-state", state);
    } else {
      addressCepStatus.removeAttribute("data-state");
    }
  }

  // Sem CEP, pedimos bairro e cidade para a equipe achar o endereço.
  function syncNoCepFields() {
    var cepIsUnknown = Boolean(addressNoCep && addressNoCep.checked);
    if (addressCep) {
      addressCep.disabled = cepIsUnknown;
      addressCep.required = !cepIsUnknown;
      if (cepIsUnknown) setFieldError(addressCep, "");
    }
    [[addressDistrictField, addressDistrict], [addressCityField, addressCity]].forEach(function (pair) {
      if (!pair[0] || !pair[1]) return;
      pair[0].hidden = !cepIsUnknown;
      pair[1].disabled = !cepIsUnknown;
      pair[1].required = cepIsUnknown;
      if (!cepIsUnknown) {
        pair[1].__forceError = false;
        setFieldError(pair[1], "");
      }
    });
  }

  function updateAddressFeedback() {
    [addressCep, addressDistrict, addressCity, addressStreet, addressNumber, addressReference].forEach(function (field) {
      refreshFieldError(field);
    });
    updateContinueActions();
  }

  // Nos combos, o e-mail é obrigatório: é por ele que a HBnets libera o acesso ao aplicativo.
  var CONTACT_EMAIL_HINTS = {
    combo: "Os boletos também chegam nele.",
    internet: "Os boletos chegam no seu e-mail. Sem e-mail? Tudo bem, enviamos pelo WhatsApp e pelo aplicativo."
  };
  function selectedPlanIsCombo() {
    if (!usesPlanCatalog || !planValue || !planValue.value) return false;
    var selected = planButtons.find(function (button) { return button.dataset.value === planValue.value; });
    var card = selected && selected.closest("[data-form-plan-card]");
    return Boolean(card && card.querySelector(".hb-plan__combo-name"));
  }
  function contactEmailRequired() {
    return selectedPlanIsCombo();
  }
  function syncContactEmailRequirement() {
    if (!contactEmail) return;
    var required = contactEmailRequired();
    contactEmail.required = required;
    contactEmail.setAttribute("aria-required", String(required));
    var optional = page.querySelector("[data-form-contact-email-optional]");
    if (optional) optional.hidden = required;
    var hint = page.querySelector("[data-form-contact-email-hint]");
    if (hint) hint.textContent = CONTACT_EMAIL_HINTS[required ? "combo" : "internet"];
    // No combo o e-mail cria a conta do aplicativo: o aviso fica logo abaixo do título da etapa.
    var comboNote = page.querySelector("[data-form-contact-combo-note]");
    if (comboNote) comboNote.hidden = !required;
    var describedBy = (contactEmail.getAttribute("aria-describedby") || "").split(/\s+/).filter(function (id) { return id && id !== "form-contact-combo-note"; });
    if (required) describedBy.unshift("form-contact-combo-note");
    contactEmail.setAttribute("aria-describedby", describedBy.join(" "));
  }

  function updateContactFeedback() {
    refreshFieldError(contactPhone);
    if (contactPhoneExtra && !contactPhoneExtra.disabled) refreshFieldError(contactPhoneExtra);
    refreshFieldError(contactEmail);
    updateContinueActions();
  }

  // Campos que cada etapa confere ao tocar em Continuar, na ordem da tela.
  function stepFields(id) {
    if (id === "personal") return isCpfMode() ? [personalName, personalCpf] : [personalName, personalCnpj, personalIcms];
    if (id === "birth") return [genderTrigger, personalBirthDate];
    if (id === "contact") return [contactPhone, contactPhoneExtra && !contactPhoneExtra.disabled ? contactPhoneExtra : null, contactEmail];
    if (id === "address") {
      var noCep = Boolean(addressNoCep && addressNoCep.checked);
      return [noCep ? null : addressCep, noCep ? addressDistrict : null, noCep ? addressCity : null, addressStreet, addressNumber, addressReference];
    }
    if (id === "rooms") return [roomsValue];
    if (id === "wifi") return [wifiSsid, wifiPassword];
    if (id === "additional") return [sourceGroup, sourceOther && sourceOther.checked ? sourceOtherText : null, contractCheckbox];
    return [];
  }

  var STEP_CHOICE_MESSAGES = {
    plan: "Escolha um plano para continuar.",
    app: "Escolha um aplicativo para continuar.",
    due: "Escolha o dia de vencimento para continuar."
  };

  function stepChoiceIsMade(id) {
    if (id === "plan") return Boolean(planValue && planValue.value);
    if (id === "app") return appOptions.some(function (option) { return option.checked && !option.disabled; });
    if (id === "due") return Boolean(dueDateValue && dueDateValue.value);
    return true;
  }

  function stepErrors(id) {
    if (STEP_CHOICE_MESSAGES[id]) {
      return stepChoiceIsMade(id) ? [] : [{ step: id, message: STEP_CHOICE_MESSAGES[id] }];
    }
    return stepFields(id).filter(Boolean).map(function (field) {
      return { field: field, message: fieldErrorMessage(field) };
    }).filter(function (item) { return item.message; });
  }

  // Aviso de etapas de escolha (plano, aplicativo, vencimento), perto do topo da etapa.
  var stepMessageNodes = {};
  function stepMessageNode(id) {
    if (stepMessageNodes[id]) return stepMessageNodes[id];
    var node = document.createElement("p");
    node.className = "form-page__validation-error form-page__step-error";
    node.id = "form-step-error-" + id;
    node.tabIndex = -1;
    node.setAttribute("role", "alert");
    node.hidden = true;
    if (id === "plan") planPanel.querySelector(".form-page__question-heading").after(node);
    else if (id === "app") appPanel.querySelector(".form-page__app-picker legend").after(node);
    else duePanel.querySelector(".form-page__due-date-question legend").after(node);
    stepMessageNodes[id] = node;
    return node;
  }

  function refreshStepMessages() {
    Object.keys(stepMessageNodes).forEach(function (id) {
      if (stepChoiceIsMade(id)) stepMessageNodes[id].hidden = true;
    });
  }

  function presentStepErrors(errors) {
    var first = null;
    errors.forEach(function (item) {
      if (item.step) {
        var node = stepMessageNode(item.step);
        node.textContent = item.message;
        node.hidden = false;
        if (!first) first = node;
        return;
      }
      item.field.__forceError = true;
      setFieldError(item.field, item.message);
      if (!first) {
        first = item.field === sourceGroup
          ? (sourceGroup.querySelector("input:checked") || sourceGroup.querySelector("input"))
          : item.field;
      }
    });
    if (!first) return;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var visibleTarget = first.type === "checkbox" && first === contractCheckbox ? contractCard : first.type === "radio" ? first.closest("label") : first;
    visibleTarget.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    first.focus({ preventScroll: true });
  }

  var contactExtraAnimation = null;
  var contactBadge = page.querySelector(".form-page__contact-badge");
  if (contactBadge) page.appendChild(contactBadge);
  function setContactExtraPhoneVisible(isVisible) {
    if (!contactPhoneExtraField || !contactPhoneExtra || contactExtraAnimation) return;
    var field = contactPhoneExtraField;
    var emailField = contactEmail && contactEmail.closest(".form-page__contact-field");
    var emailTop = emailField && emailField.getBoundingClientRect().top;
    var fieldHeight = field.hidden ? 0 : field.offsetHeight;
    contactPhoneExtra.disabled = !isVisible;
    contactPhoneExtra.required = Boolean(isVisible);
    contactAddPhoneButton.setAttribute("aria-expanded", String(isVisible));
    contactAddPhoneButton.hidden = isVisible;
    if (isVisible) {
      field.hidden = false;
      fieldHeight = field.offsetHeight;
    } else {
      field.style.height = fieldHeight + "px";
      field.style.width = field.offsetWidth + "px";
      field.style.top = field.offsetTop + "px";
      field.style.position = "absolute";
      contactPhoneExtra.value = "";
      contactPhoneExtra.__touched = false;
      contactPhoneExtra.__forceError = false;
      setFieldError(contactPhoneExtra, "");
      contactPhone.focus({ preventScroll: true });
    }
    updateContactFeedback();
    var timing = { duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220, easing: "cubic-bezier(.22, .68, .25, 1)" };
    if (emailField) {
      var delta = emailTop - emailField.getBoundingClientRect().top;
      if (Math.abs(delta) > 1) emailField.animate([
        { transform: "translateY(" + delta + "px)" }, { transform: "translateY(0)" }
      ], timing);
    }
    var away = "translateY(-" + fieldHeight + "px) scale(.98)";
    var animation = field.animate([
      { transform: isVisible ? away : "translateY(0) scale(1)" },
      { transform: isVisible ? "translateY(0) scale(1)" : away }
    ], timing);
    contactExtraAnimation = animation;
    animation.onfinish = function () {
      if (contactExtraAnimation !== animation) return;
      field.hidden = !isVisible;
      ["height", "width", "top", "position"].forEach(function (property) { field.style.removeProperty(property); });
      contactExtraAnimation = null;
      if (isVisible) contactPhoneExtra.focus({ preventScroll: true });
    };
  }

  function cancelAddressCepLookup() {
    addressCepLookupRequest += 1;
    if (addressStreetTypingTimer !== null) {
      window.clearTimeout(addressStreetTypingTimer);
      addressStreetTypingTimer = null;
      addressStreet.value = "";
    }
    if (addressStreet) {
      addressStreet.readOnly = false;
      addressStreet.removeAttribute("aria-busy");
    }
    if (addressCepController) {
      addressCepController.abort();
      addressCepController = null;
    }
  }

  function lookupAddressByCep(cepDigits) {
    if (!addressCep || !cepDigits || cepDigits.length !== 8 || (addressNoCep && addressNoCep.checked)) {
      return;
    }
    if (typeof window.fetch !== "function") {
      setAddressLookupStatus("Não deu para buscar a rua pelo CEP. Escreva o nome da rua abaixo.", "error");
      return;
    }

    cancelAddressCepLookup();
    var requestId = addressCepLookupRequest;
    var controller = typeof window.AbortController === "function" ? new window.AbortController() : null;
    addressCepController = controller;
    addressCepLookupKey = cepDigits;
    var lookupStartedAt = window.performance.now();
    setAddressLookupStatus("Buscando o nome da rua…", "loading");

    var timedOut = false;
    var rejectTimeout;
    var timeoutId = window.setTimeout(function () {
      timedOut = true;
      if (controller) {
        controller.abort();
      } else if (rejectTimeout) {
        rejectTimeout(new Error("A consulta do CEP excedeu o tempo limite."));
      }
    }, 10000);
    var timeoutPromise = new Promise(function (resolve, reject) {
      rejectTimeout = reject;
    });
    var requestOptions = {
      headers: { Accept: "application/json" },
      cache: "no-store"
    };
    if (controller) {
      requestOptions.signal = controller.signal;
    }

    var fetchPromise = window.fetch("https://viacep.com.br/ws/" + cepDigits + "/json/", requestOptions);
    Promise.race([fetchPromise, timeoutPromise])
      .then(function (response) {
        if (!response.ok) {
          throw new Error("A consulta do CEP não respondeu.");
        }
        return response.json();
      })
      .then(function (result) {
        if (
          requestId !== addressCepLookupRequest
          || !addressCep
          || normalizeDigits(addressCep.value) !== cepDigits
          || (addressNoCep && addressNoCep.checked)
        ) {
          return;
        }
        if (!result || result.erro) {
          setAddressLookupStatus("Não achamos esse CEP. Confira os números ou escreva o endereço abaixo.", "error");
          return;
        }

        var streetName = typeof result.logradouro === "string" ? result.logradouro.trim() : "";
        if (!streetName) {
          setAddressLookupStatus("CEP encontrado. Escreva o nome da rua abaixo.", "notice");
          return;
        }

        if (addressStreet.value.trim()) {
          setAddressLookupStatus("CEP encontrado. Mantivemos a rua que você escreveu.", "success");
          return;
        }
        var characters = Array.from(streetName);
        var characterIndex = 0;
        var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        // Wait for browser autofill before taking ownership of the street field.
        updateAddressFeedback();
        function writeStreetCharacter() {
          if (requestId !== addressCepLookupRequest) return;
          if (!characterIndex && addressStreet.value.trim()) {
            addressStreetTypingTimer = null;
            setAddressLookupStatus("CEP encontrado. Mantivemos a rua que você escreveu.", "success");
            return;
          }
          addressStreet.readOnly = true;
          addressStreet.setAttribute("aria-busy", "true");
          characterIndex = reducedMotion ? characters.length : characterIndex + 1;
          addressStreet.value = characters.slice(0, characterIndex).join("");
          if (characterIndex < characters.length) {
            addressStreetTypingTimer = window.setTimeout(writeStreetCharacter, Math.min(12, 320 / characters.length));
          } else {
            addressStreetTypingTimer = null;
            addressStreet.readOnly = false;
            addressStreet.removeAttribute("aria-busy");
            addressStreet.dispatchEvent(new Event("input", { bubbles: true }));
            setAddressLookupStatus("Encontramos a rua pelo CEP. Confira se está certa.", "success");
          }
        }
        addressStreetTypingTimer = window.setTimeout(writeStreetCharacter, Math.max(0, 250 - (window.performance.now() - lookupStartedAt)));
      })
      .catch(function () {
        if (requestId !== addressCepLookupRequest) {
          return;
        }
        setAddressLookupStatus(
          timedOut
            ? "A busca pelo CEP demorou. Escreva o nome da rua abaixo."
            : "Não deu para buscar a rua agora. Escreva o nome da rua abaixo.",
          "error"
        );
      })
      .finally(function () {
        window.clearTimeout(timeoutId);
        if (requestId === addressCepLookupRequest) {
          addressCepController = null;
          updateAddressFeedback();
        }
      });
  }

  function handleAddressCepInput() {
    if (!addressCep || (addressNoCep && addressNoCep.checked)) {
      return;
    }

    var cepDigits = normalizeDigits(addressCep.value);
    if (cepDigits.length !== 8) {
      addressCepLookupKey = "";
      if (addressCepController || addressStreetTypingTimer !== null) {
        cancelAddressCepLookup();
      }
      if (addressCepStatus && addressCepStatus.getAttribute("data-state")) {
        setAddressLookupStatus("", "");
      }
      return;
    }

    if (cepDigits !== addressCepLookupKey) {
      lookupAddressByCep(cepDigits);
    }
  }

  function prepareTransitionText() {
    var transitionTexts = page.querySelectorAll("[data-form-transition-text], [data-form-wifi-transition-text], [data-form-personal-transition-text], [data-form-address-transition-text], [data-form-contact-transition-text], [data-form-additional-transition-text]");
    if (!transitionTexts.length) {
      return;
    }

    transitionTexts.forEach(function (transitionText) {
      var text = (transitionText.getAttribute("aria-label") || transitionText.textContent || "").trim();
      transitionText.textContent = "";
      var spoken = document.createElement("span");
      spoken.className = "form-page__sr-only";
      spoken.textContent = text;
      transitionText.appendChild(spoken);
      var characterIndex = 0;

      text.split(/\s+/).forEach(function (word) {
        var wordElement = document.createElement("span");
        wordElement.className = "form-page__transition-word";
        wordElement.setAttribute("aria-hidden", "true");
        Array.from(word).forEach(function (character) {
          var characterElement = document.createElement("span");
          characterElement.className = "form-page__transition-character";
          characterElement.setAttribute("aria-hidden", "true");
          characterElement.style.setProperty("--form-character-index", String(characterIndex));
          characterElement.textContent = character;
          wordElement.appendChild(characterElement);
          characterIndex += 1;
        });

        transitionText.appendChild(wordElement);
        characterIndex += 1;
      });
    });
  }

  function clearPlanSelection() {
    selectedCatalogButton = null;
    if (planValue) {
      planValue.value = "";
    }

    planButtons.forEach(function (button) {
      button.classList.remove("is-selected");
      if (usesPlanCatalog) {
        var card = button.closest("[data-form-plan-card]");
        card.classList.remove("is-form-selected");
        card.setAttribute("aria-checked", "false");
      }
      button.setAttribute("aria-pressed", "false");
    });

    if (planList) {
      planList.classList.remove("has-selection");
    }
    clearPlanContinueAppearance();

    updateChosenPlan();
    syncAppAvailability();
    updateProgress();
    updateContinueActions();
  }

  function updatePlanContinueAppearance(selectedButton) {
    if (!selectedButton || !continueButton) return;
    var speed = selectedButton.dataset.planSpeed;
    if (continueButton.dataset.planSpeed === speed && continueButton.querySelector(".form-page__continue-plan-art")) return;
    Array.prototype.forEach.call(continueButton.querySelectorAll(".form-page__continue-plan-art"), function (art) { art.remove(); });
    ["100", "200", "300", "600", "650"].forEach(function (value) { continueButton.classList.remove("hb-plan--" + value); });
    var art = document.createElement("span");
    art.className = "form-page__continue-plan-art";
    art.style.background = selectedButton.__formPlanBackground;
    art.appendChild(selectedButton.__formPlanBeams.cloneNode(true));
    continueButton.prepend(art);
    continueButton.dataset.planSpeed = speed;
    continueButton.style.background = selectedButton.__formPlanBackground;
    continueButton.style.color = "#fff";
    // Os combos de 700 Mega usam a cor roxa do plano de 650.
    continueButton.classList.add("is-plan-themed", "hb-plan--" + (speed === "700" ? "650" : speed));
  }

  function clearPlanContinueAppearance() {
    if (!continueButton) {
      return;
    }
    Array.prototype.forEach.call(
      continueButton.querySelectorAll(".form-page__continue-plan-art"),
      function (art) {
        art.remove();
      }
    );
    ["100", "200", "300", "600", "650"].forEach(function (value) {
      continueButton.classList.remove("hb-plan--" + value);
      continueButton.classList.remove("form-page__plan-option--" + value);
    });
    continueButton.classList.remove("is-plan-themed");
    continueButton.style.removeProperty("background");
    continueButton.style.removeProperty("color");
    delete continueButton.dataset.planSpeed;
  }

  // Combos sem streaming não pedem aplicativo: desmarca o que estava escolhido.
  function syncAppAvailability() {
    var includesApp = selectedPlanIncludesApp();
    appOptions.forEach(function (option) {
      option.disabled = !includesApp;
      if (!includesApp) option.checked = false;
    });
    updateAppActions();
  }

  function selectOption(buttons, selectedButton, hiddenInput) {
    var isPlanSelection = hiddenInput === planValue;
    var isDeselecting = Boolean(isPlanSelection && selectedButton && selectedButton.classList.contains("is-selected"));

    if (isPlanSelection && usesPlanCatalog) {
      if (selectedCatalogButton) {
        selectedCatalogButton.classList.remove("is-selected");
        selectedCatalogButton.setAttribute("aria-pressed", "false");
        selectedCatalogButton.__formPlanCard.classList.remove("is-form-selected");
        selectedCatalogButton.__formPlanChoice.setAttribute("aria-checked", "false");
      }
      selectedCatalogButton = isDeselecting ? null : selectedButton;
      if (selectedCatalogButton) {
        selectedCatalogButton.classList.add("is-selected");
        selectedCatalogButton.setAttribute("aria-pressed", "true");
        selectedCatalogButton.__formPlanCard.classList.add("is-form-selected");
        selectedCatalogButton.__formPlanChoice.setAttribute("aria-checked", "true");
      }
    } else {
      buttons.forEach(function (button) {
        var isSelected = !isDeselecting && button === selectedButton;
        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });
    }

    if (hiddenInput && selectedButton) {
      hiddenInput.value = isDeselecting ? "" : selectedButton.getAttribute("data-value") || "";
    }

    if (isPlanSelection) {
      if (isDeselecting) clearPlanContinueAppearance();
      else if (selectedButton) updatePlanContinueAppearance(selectedButton);
      if (planList) {
        planList.classList.toggle("has-selection", !isDeselecting);
      }
      syncAppAvailability();
      updateChosenPlan();
      updateProgress();
      updateContinueActions();
    }
  }

  // Ordem das etapas. "birth" é a segunda parte do painel de dados pessoais (só com CPF).
  // "interlude" é a tela intermediária mostrada ao avançar para a etapa.
  // "kind" é a escolha entre combos e só internet; a etapa de planos mostra só o grupo escolhido.
  // As escolhas simples vêm primeiro e os dados pessoais e de contato ficam para o fim.
  var STEP_DEFS = [
    { id: "kind", panel: kindPanel, state: "question-ready", pageClass: "is-kind-choice", title: kindTitle },
    { id: "plan", panel: planPanel, state: "question-ready", pageClass: "", title: questionTitle },
    { id: "app", panel: appPanel, state: "app-selection", pageClass: "is-app-selection", title: appTitle, when: function () { return selectedPlanIncludesApp(); } },
    { id: "due", panel: duePanel, state: "due-date", pageClass: "is-due-date", title: dueTitle },
    { id: "address", panel: addressPanel, state: "address-details", pageClass: "is-address-details", title: addressTitle, interlude: "address" },
    { id: "rooms", panel: roomsPanel, state: "rooms-details", pageClass: "is-rooms-details", title: roomsTitle },
    { id: "wifi", panel: wifiPanel, state: "wifi-configuration", pageClass: "is-wifi-configuration", title: wifiTitle, interlude: "wifi" },
    { id: "personal", panel: personalPanel, state: "personal-details", pageClass: "is-personal-details", title: personalTitle, interlude: "personal" },
    { id: "birth", panel: personalPanel, state: "personal-details", pageClass: "is-personal-details", title: personalTitle, when: function () { return isCpfMode(); } },
    { id: "contact", panel: contactPanel, state: "contact-details", pageClass: "is-contact-details", title: contactTitle, interlude: "contact" },
    { id: "additional", panel: additionalPanel, state: "additional-details", pageClass: "is-additional-details", title: additionalTitle, interlude: "additional" }
  ];
  var INTERLUDES = {
    personal: { panel: personalTransitionPanel, state: "personal-transition", pageClass: "is-personal-transitioning", runningClass: "is-personal-transition-progress-running", titleId: "form-personal-transition-title" },
    contact: { panel: contactTransitionPanel, state: "contact-transition", pageClass: "is-contact-transitioning", runningClass: "is-contact-transition-progress-running", titleId: "form-contact-transition-title" },
    address: { panel: addressTransitionPanel, state: "address-transition", pageClass: "is-address-transitioning", runningClass: "is-address-transition-progress-running", titleId: "form-address-transition-title" },
    wifi: { panel: wifiTransitionPanel, state: "wifi-transition", pageClass: "is-wifi-transitioning", runningClass: "", titleId: "form-wifi-transition-title" },
    additional: { panel: additionalTransitionPanel, state: "additional-transition", pageClass: "is-additional-transitioning", runningClass: "is-additional-transition-progress-running", titleId: "form-additional-transition-title" }
  };
  var STEP_PAGE_CLASSES = STEP_DEFS.map(function (step) { return step.pageClass; }).filter(Boolean);
  var INTERLUDE_PAGE_CLASSES = Object.keys(INTERLUDES).reduce(function (list, key) {
    return list.concat([INTERLUDES[key].pageClass, INTERLUDES[key].runningClass].filter(Boolean));
  }, []);

  // Combos ou só internet. Ao escolher, a etapa de planos mostra só aquele grupo.
  var PLAN_KIND_TITLES = { combos: "Escolha seu combo", internet: "Escolha seu plano de internet" };
  function planKindOfButton(button) {
    return button && button.closest("#form-combos") ? "combos" : "internet";
  }
  function syncPlanKind() {
    if (planList) planList.setAttribute("data-form-plan-kind", planKind || "all");
    if (questionTitle) questionTitle.textContent = PLAN_KIND_TITLES[planKind] || "Escolha seu plano";
    kindButtons.forEach(function (button) {
      var selected = button.getAttribute("data-form-kind-option") === planKind;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("is-selected", selected);
    });
  }
  function fillPlanKindPrices() {
    function price(button) {
      var card = button.closest("[data-form-plan-card]");
      var strong = card && card.querySelector(".hb-plan__price strong");
      return strong ? strong.textContent.trim() : "";
    }
    function cents(text) { return Number(text.replace(/\./g, "").replace(",", ".")) || Infinity; }
    ["combos", "internet"].forEach(function (kind) {
      var group = planButtons.filter(function (button) { return planKindOfButton(button) === kind; });
      var prices = group.map(price).filter(Boolean).sort(function (a, b) { return cents(a) - cents(b); });
      var target = page.querySelector('[data-form-kind-price="' + kind + '"]');
      if (target && prices.length) {
        var amount = document.createElement("span");
        amount.className = "form-kind__amount";
        var value = document.createElement("strong");
        value.textContent = "R$ " + prices[0];
        amount.append(value, document.createTextNode(" /mês"));
        target.replaceChildren(document.createTextNode("A partir de "), amount);
      }
      if (kind === "internet") {
        var speeds = group.map(function (button) { return Number(button.dataset.planSpeed); }).filter(Boolean).sort(function (a, b) { return a - b; });
        var range = page.querySelector('[data-form-kind-speed="internet"]');
        if (range && speeds.length > 1) range.textContent = speeds[0] + " a " + speeds[speeds.length - 1];
      }
    });
  }
  function choosePlanKind(kind) {
    if (navigationBusy() || currentStepId !== "kind") return;
    planKind = kind;
    var selected = planButtons.find(function (button) { return planValue && button.dataset.value === planValue.value; });
    if (selected && planKindOfButton(selected) !== kind) clearPlanSelection();
    syncPlanKind();
    // Os carrosséis do grupo que volta a aparecer refazem as medidas.
    window.requestAnimationFrame(function () { window.dispatchEvent(new Event("resize")); });
    goToStep("plan", "forward", isEditingReview ? { direct: true } : undefined);
  }

  function getStep(id) {
    return STEP_DEFS.filter(function (step) { return step.id === id; })[0] || null;
  }

  function activeSteps() {
    return STEP_DEFS.filter(function (step) { return !step.when || step.when(); });
  }

  function neighbourStepId(id, offset) {
    var ids = activeSteps().map(function (step) { return step.id; });
    var index = ids.indexOf(id);
    if (index === -1) return null;
    return ids[index + offset] || null;
  }

  function firstInvalidStepId() {
    var steps = activeSteps();
    for (var index = 0; index < steps.length; index += 1) {
      if (stepErrors(steps[index].id).length) return steps[index].id;
    }
    return null;
  }

  function navigationBusy() {
    return Boolean(activeStepTransition || activeInterlude || personalPartAnimating);
  }

  function updateProgress(targetId) {
    var ids = activeSteps().map(function (step) { return step.id; });
    var totalSteps = ids.length + 1;
    var position = Math.max(1, ids.indexOf(targetId || currentStepId) + 1);
    var percentage = Math.round(100 * (1 - Math.pow(1 - position / totalSteps, 1.7)));
    var previous = displayedProgressPercentage;
    displayedProgressPercentage = percentage;

    if (progressFill) {
      progressFill.style.width = percentage + "%";
    }

    if (progressTrack) {
      progressTrack.setAttribute("aria-valuemax", String(totalSteps));
      progressTrack.setAttribute("aria-valuenow", String(position));
      progressTrack.setAttribute("aria-valuetext", "Etapa " + position + " de " + totalSteps);
      if (previous !== null && percentage !== previous) {
        progressTrack.classList.remove("is-filling", "is-unfilling");
        void progressTrack.offsetWidth;
        progressTrack.classList.add(percentage > previous ? "is-filling" : "is-unfilling");
      }
    }

    if (stepLabel) {
      stepLabel.textContent = "Etapa " + position + " de " + totalSteps;
    }
  }

  function updateAppActions() {
    var globoplayInfo = page.querySelector("[data-form-globoplay-info]");
    if (globoplayInfo) {
      globoplayInfo.hidden = !appOptions.some(function (option) {
        return option.checked && option.value === "Globoplay";
      });
    }
    updateContinueActions();
  }

  function applyContinueActionLayout(action) {
    if (!continueActions) {
      return;
    }

    var actionAttributes = [
      "data-form-plan-actions",
      "data-form-app-actions",
      "data-form-due-actions",
      "data-form-wifi-actions",
      "data-form-personal-actions",
      "data-form-address-actions",
      "data-form-contact-actions"
    ];
    actionAttributes.forEach(function (attribute) {
      continueActions.removeAttribute(attribute);
    });
    continueActions.classList.remove(
      "form-page__action-bar--due",
      "form-page__action-bar--app",
      "form-page__action-bar--wifi",
      "form-page__action-bar--personal",
      "form-page__action-bar--address",
      "form-page__action-bar--contact",
      "form-page__action-bar--rooms",
      "form-page__action-bar--additional"
    );

    var attributeByAction = {
      plan: "data-form-plan-actions",
      app: "data-form-app-actions",
      due: "data-form-due-actions",
      wifi: "data-form-wifi-actions",
      personal: "data-form-personal-actions",
      address: "data-form-address-actions",
      contact: "data-form-contact-actions"
    };
    var attribute = attributeByAction[action];
    if (attribute) {
      continueActions.setAttribute(attribute, "");
    }
    if (action && action !== "plan") {
      continueActions.classList.add("form-page__action-bar--due");
      continueActions.classList.add("form-page__action-bar--" + action);
    }
  }

  // O botão Continuar fica sempre visível nas etapas. Se faltar algo, ele mostra o que falta.
  function updateContinueActions() {
    if (!continueActions || !continueButton) {
      return;
    }

    var action = currentStepId === "birth" ? "personal" : currentStepId;
    var continueLabel = continueButton.querySelector(".form-page__continue-label");
    var labelText = isEditingReview ? "Voltar à revisão" : currentStepId === "additional" ? "Revisar dados" : "Continuar";
    if (continueLabel && continueLabel.textContent !== labelText) continueLabel.textContent = labelText;
    if (continueActions.getAttribute("data-form-action") !== action) {
      continueActions.setAttribute("data-form-action", action);
      applyContinueActionLayout(action);
    }

    var selectedPlan = currentStepId === "plan" && planValue && planValue.value
      ? planButtons.filter(function (button) { return button.getAttribute("data-value") === planValue.value; })[0]
      : null;
    if (selectedPlan) updatePlanContinueAppearance(selectedPlan);
    else if (continueButton.classList.contains("is-plan-themed")) clearPlanContinueAppearance();

    var state = page.getAttribute("data-form-state");
    var isVisible = Boolean(hasStarted && !activeInterlude && currentStepId !== "kind" && state && state !== "intro" && !/-transition$/.test(state));
    page.classList.toggle("is-address-continue-visible", isVisible && currentStepId === "address");
    continueActions.classList.toggle("is-visible", isVisible);
    var hiddenState = String(!isVisible);
    if (continueActions.getAttribute("aria-hidden") !== hiddenState) continueActions.setAttribute("aria-hidden", hiddenState);
    if (continueActions.inert !== !isVisible) continueActions.inert = !isVisible;
    continueButton.disabled = false;
    refreshStepMessages();
  }

  var navigatingFormDepth = 0;
  function runNavigation(handler, event) {
    navigatingForm = true;
    navigatingFormDepth += 1;
    try { handler(event); } finally {
      navigatingFormDepth -= 1;
      if (!navigatingFormDepth) navigatingForm = false;
    }
  }

  function activateBoundButton(button, handler, event) {
    runNavigation(handler, event);
  }

  function bindActivation(button, handler, options) {
    if (!button) {
      return;
    }

    var activateOnPointerUp = !options || options.pointerUp !== false;
    var ignoreClickUntil = 0;

    button.addEventListener("click", function (event) {
      if (button.disabled || Date.now() < ignoreClickUntil) {
        return;
      }
      activateBoundButton(button, handler, event);
    });
    if (!activateOnPointerUp) {
      return;
    }
    button.addEventListener("pointerup", function (event) {
      if (button.disabled || (event.pointerType !== "touch" && event.pointerType !== "pen" && !(button === continueButton && event.pointerType === "mouse" && event.button === 0))) {
        return;
      }

      var bounds = button.getBoundingClientRect();
      var releasedInside = event.clientX >= bounds.left
        && event.clientX <= bounds.right
        && event.clientY >= bounds.top
        && event.clientY <= bounds.bottom;

      if (!releasedInside) {
        return;
      }

      ignoreClickUntil = Date.now() + 450;
      if (options && options.deferPointerUp) {
        window.setTimeout(function () {
          if (!button.disabled) {
            activateBoundButton(button, handler, event);
          }
        }, 0);
        return;
      }

      activateBoundButton(button, handler, event);
    });
  }

  function selectDueDateOption(button, event, shouldRipple) {
    if (!button) {
      return;
    }

    var isAlreadySelected = button.classList.contains("is-selected");
    var previousSelection = dueDateButtons.find(function (option) {
      return option !== button && option.classList.contains("is-selected");
    });

    function clearRipple(option) {
      if (!option) {
        return;
      }
      var previousRipple = option.querySelector(".form-page__due-date-ripple");
      if (previousRipple) {
        previousRipple.remove();
      }
      option.classList.remove("is-rippling", "is-unselecting");
    }

    clearRipple(previousSelection);
    clearRipple(button);

    if (isAlreadySelected) {
      dueDateButtons.forEach(function (option) {
        option.classList.remove("is-selected");
        option.setAttribute("aria-pressed", "false");
        option.tabIndex = option === button ? 0 : -1;
      });
      if (dueDateValue) {
        dueDateValue.value = "";
      }
      updateContinueActions();
      return;
    }

    dueDateButtons.forEach(function (option) {
      var isSelected = option === button;
      option.classList.toggle("is-selected", isSelected);
      option.setAttribute("aria-pressed", String(isSelected));
      option.tabIndex = isSelected ? 0 : -1;
    });

    if (shouldRipple) {
      if (previousSelection) {
        setDueDateRippleOrigin(previousSelection, null, true);
      }
      setDueDateRippleOrigin(button, event, false);
    }
    if (dueDateValue) {
      dueDateValue.value = button.getAttribute("data-value") || "";
    }
    updateContinueActions();
  }

  if (usesPlanCatalog && planList) {
    planList.setAttribute("role", "radiogroup");
    planList.setAttribute("aria-label", "Planos disponíveis");
  }

  planButtons.forEach(function (button) {
    bindActivation(button, function (event) {
      selectOption(planButtons, button, planValue);
    });

    if (usesPlanCatalog) {
      var planCard = button.closest("[data-form-plan-card]");
      if (planCard) {
        var planChoice = planCard.querySelector(".hb-plan__header") || planCard;
        button.__formPlanChoice = planChoice;
        planChoice.setAttribute("role", "radio");
        planChoice.setAttribute("aria-checked", "false");
        planChoice.setAttribute("aria-label", "Escolher " + planCard.dataset.formPlanName.replace(/\bStream\b/g, "Streaming"));
        planChoice.tabIndex = 0;
        planChoice.addEventListener("keydown", function (event) {
          if (event.target !== planChoice || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault();
          button.click();
        });
        planCard.addEventListener("click", function (event) {
          var target = event.target;
          if (event.defaultPrevented || event.button !== 0 || button.disabled) return;
          if (target instanceof Element && target.closest("a, button, input, select, textarea, summary, [role=\"button\"]")) return;
          button.click();
        });
      }
    }
  });

  appOptions.forEach(function (option) {
    var label = option.closest(".form-page__app-option");
    label.addEventListener("pointerdown", function (event) {
      if (event.button !== 0 || option.disabled || option.checked) return;
      var surface = label.querySelector(".form-page__app-option-card");
      var bounds = surface.getBoundingClientRect();
      var ripple = document.createElement("span");
      ripple.className = "form-page__app-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.left = (event.clientX - bounds.left) + "px";
      ripple.style.top = (event.clientY - bounds.top) + "px";
      surface.appendChild(ripple);
      ripple.addEventListener("animationend", function () { ripple.remove(); }, { once: true });
    });
    option.addEventListener("change", function () {
      if (option.checked) {
        appOptions.forEach(function (other) {
          if (other !== option) other.checked = false;
        });
      }
      updateAppActions();
    });
  });

  dueDateButtons.forEach(function (button, index) {
    var buttonSurface = document.createElement("span");
    buttonSurface.className = "form-page__due-date-surface";
    var buttonLabel = document.createElement("span");
    buttonLabel.className = "form-page__due-date-label";
    buttonLabel.textContent = button.textContent.trim();
    button.textContent = "";
    buttonSurface.appendChild(buttonLabel);
    button.appendChild(buttonSurface);
    button.tabIndex = index === 0 ? 0 : -1;

    bindActivation(button, function (event) {
      selectDueDateOption(button, event, true);
    });

    button.addEventListener("keydown", function (event) {
      var nextIndex = index;
      if (event.key === "ArrowRight") {
        nextIndex = Math.min(dueDateButtons.length - 1, index + 1);
      } else if (event.key === "ArrowLeft") {
        nextIndex = Math.max(0, index - 1);
      } else if (event.key === "ArrowDown") {
        nextIndex = index + 7;
        if (nextIndex >= dueDateButtons.length) {
          event.preventDefault();
          return;
        }
      } else if (event.key === "ArrowUp") {
        nextIndex = index - 7;
        if (nextIndex < 0) {
          event.preventDefault();
          return;
        }
      } else if (event.key === "Home") {
        nextIndex = index - index % 7;
      } else if (event.key === "End") {
        nextIndex = Math.min(dueDateButtons.length - 1, index + (6 - index % 7));
      } else {
        return;
      }

      event.preventDefault();
      var nextButton = dueDateButtons[nextIndex];
      nextButton.focus();
      selectDueDateOption(nextButton, event, true);
    });
  });

  [wifiSsid, wifiPassword].forEach(function (field) {
    if (!field) return;
    field.addEventListener("blur", function () {
      field.__touched = true;
      refreshFieldError(field);
      updateContinueActions();
    });
  });
  if (wifiSsid) {
    wifiSsid.addEventListener("input", updateWifiConfigurationFeedback);
  }
  if (wifiPassword) {
    wifiPassword.addEventListener("beforeinput", function (event) {
      if (!event.isComposing && event.inputType === "insertText" && event.data && /[^\x21-\x7E]/.test(event.data)) event.preventDefault();
    });
    wifiPassword.addEventListener("paste", function (event) {
      if (!event.clipboardData) return;
      event.preventDefault();
      var text = event.clipboardData.getData("text").replace(/[^\x21-\x7E]/g, "");
      var available = wifiPassword.maxLength - wifiPassword.value.length + wifiPassword.selectionEnd - wifiPassword.selectionStart;
      wifiPassword.setRangeText(text.slice(0, Math.max(0, available)), wifiPassword.selectionStart, wifiPassword.selectionEnd, "end");
      wifiPassword.dispatchEvent(new Event("input", { bubbles: true }));
    });
    wifiPassword.addEventListener("input", function () {
      var original = wifiPassword.value;
      var caret = wifiPassword.selectionStart;
      var cleaned = original.replace(/[^\x21-\x7E]/g, "");
      if (cleaned !== original) {
        wifiPassword.value = cleaned;
        var position = original.slice(0, caret).replace(/[^\x21-\x7E]/g, "").length;
        wifiPassword.setSelectionRange(position, position);
      }
      updateWifiConfigurationFeedback();
    });
    var passwordPeekTimer = null;
    var passwordPeek = document.createElement("span");
    passwordPeek.className = "form-page__wifi-password-peek";
    passwordPeek.setAttribute("aria-hidden", "true");
    passwordPeek.hidden = true;
    var passwordPeekText = document.createElement("span");
    var passwordPeekCaret = document.createElement("i");
    passwordPeekCaret.className = "form-page__password-caret";
    var passwordPeekSuffix = document.createElement("span");
    passwordPeek.append(passwordPeekText, passwordPeekCaret, passwordPeekSuffix);
    wifiPassword.parentElement.appendChild(passwordPeek);
    var clearWifiPasswordPeek = function () {
      window.clearTimeout(passwordPeekTimer);
      passwordPeekTimer = null;
      passwordPeek.hidden = true;
      passwordPeekText.textContent = "";
      passwordPeekSuffix.textContent = "";
      wifiPassword.classList.remove("is-peeking-last-character");
    };
    var syncPasswordPeekScroll = function () {
      passwordPeek.style.setProperty("--peek-scroll", (-wifiPassword.scrollLeft) + "px");
    };
    wifiPassword.addEventListener("input", function (event) {
      clearWifiPasswordPeek();
      if (wifiPassword.type !== "password" || !wifiPassword.value || !event.inputType || event.inputType.indexOf("insert") !== 0) return;
      var value = wifiPassword.value;
      var end = wifiPassword.selectionStart;
      if (!end) return;
      var character = Array.from(value.slice(0, end)).pop();
      var start = end - character.length;
      passwordPeekText.textContent = "•".repeat(start) + character;
      passwordPeekSuffix.textContent = "•".repeat(value.length - end);
      var appearance = getComputedStyle(wifiPassword);
      passwordPeek.style.font = appearance.font;
      passwordPeek.style.paddingLeft = appearance.paddingLeft;
      passwordPeek.style.paddingRight = appearance.paddingRight;
      passwordPeek.style.color = appearance.color;
      passwordPeek.hidden = false;
      wifiPassword.classList.add("is-peeking-last-character");
      syncPasswordPeekScroll();
      requestAnimationFrame(syncPasswordPeekScroll);
      passwordPeekTimer = window.setTimeout(clearWifiPasswordPeek, 2000);
    });
    wifiPassword.addEventListener("scroll", syncPasswordPeekScroll);
    wifiPassword.addEventListener("blur", clearWifiPasswordPeek);
  }
  bindInputMask(
    personalCpf,
    normalizeDigits,
    formatCpf,
    /\d/,
    updatePersonalDataFeedback
  );
  bindInputMask(
    personalCnpj,
    normalizeCnpj,
    formatCnpj,
    /[A-Z0-9]/,
    updatePersonalDataFeedback
  );
  bindInputMask(
    personalBirthDate,
    normalizeDigits,
    formatBirthDate,
    /\d/,
    function () {
      updatePersonalDataFeedback();
    }
  );
  function formatPersonalName(value) {
    return value.toLocaleLowerCase("pt-BR").replace(/\S+/g, function (word, offset) {
      return offset === 0 || Array.from(word).length >= 3
        ? word.charAt(0).toLocaleUpperCase("pt-BR") + word.slice(1)
        : word;
    });
  }

  function normalizePersonalName() {
    if (!personalName || personalFields.getAttribute("data-form-document-mode") === "cnpj") return;
    var start = personalName.selectionStart;
    var end = personalName.selectionEnd;
    var original = personalName.value;
    personalName.value = formatPersonalName(original);
    if (start !== null) personalName.setSelectionRange(start, end);
  }

  var normalizedForm = page.querySelector("[data-form-wizard]");
  if (normalizedForm) normalizedForm.addEventListener("formdata", function (event) {
    event.formData.forEach(function (value, name) {
      if (typeof value === "string") event.formData.set(name, value.trim());
    });
  });

  if (personalName) {
    personalName.addEventListener("input", function (event) {
      if (!event.isComposing) normalizePersonalName();
    });
    personalName.addEventListener("compositionend", normalizePersonalName);
    personalName.addEventListener("input", updatePersonalDataFeedback);
    personalName.addEventListener("blur", function () {
      personalName.__touched = true;
      updatePersonalDataFeedback();
    });
  }
  if (personalCpf) {
    personalCpf.addEventListener("blur", function () {
      personalCpf.__touched = true;
      updatePersonalDataFeedback();
    });
  }
  if (personalCnpj) {
    personalCnpj.addEventListener("blur", function () {
      personalCnpj.__touched = true;
      updatePersonalDataFeedback();
    });
  }
  var genderTrigger = null;
  function bindPickerActivation(button, handler) {
    var start = null;
    var suppressClickUntil = 0;
    button.addEventListener("pointerdown", function (event) {
      if (event.button !== 0 || button.disabled) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    button.addEventListener("pointercancel", function () { start = null; });
    button.addEventListener("pointerup", function (event) {
      var press = start;
      start = null;
      if (!press || press.id !== event.pointerId || button.disabled) return;
      suppressClickUntil = Date.now() + 450;
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) return;
      var box = button.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) return;
      event.preventDefault();
      handler();
    });
    button.addEventListener("click", function (event) {
      if (button.disabled || (event.detail !== 0 && Date.now() < suppressClickUntil)) return;
      handler();
    });
  }

  if (personalGender && personalGenderField) {
    var genderPicker = document.createElement("div");
    genderPicker.className = "form-page__gender-picker";
    var genderValue = document.createElement("span");
    genderValue.id = "form-gender-value";
    genderTrigger = document.createElement("button");
    genderTrigger.type = "button";
    genderTrigger.id = "form-gender-trigger";
    genderTrigger.className = "form-page__gender-trigger";
    genderTrigger.setAttribute("aria-haspopup", "listbox");
    genderTrigger.setAttribute("aria-expanded", "false");
    genderTrigger.setAttribute("aria-controls", "form-gender-options");
    genderTrigger.setAttribute("aria-labelledby", "form-personal-gender-label form-gender-value");
    var genderChevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    genderChevron.setAttribute("viewBox", "0 0 24 24");
    genderChevron.setAttribute("aria-hidden", "true");
    var genderChevronPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
    genderChevronPath.setAttribute("d", "m6 9 6 6 6-6");
    genderChevron.appendChild(genderChevronPath);
    genderTrigger.append(genderValue, genderChevron);

    var genderMenu = document.createElement("div");
    genderMenu.id = "form-gender-options";
    genderMenu.className = "form-page__gender-menu";
    genderMenu.setAttribute("role", "listbox");
    genderMenu.setAttribute("aria-labelledby", "form-personal-gender-label");
    genderMenu.hidden = true;
    var genderChoices = Array.from(personalGender.options).filter(function (option) { return option.value; }).map(function (option) {
      var choice = document.createElement("button");
      choice.type = "button";
      choice.id = "form-gender-option-" + option.value;
      choice.className = "form-page__gender-choice";
      choice.setAttribute("role", "option");
      choice.dataset.value = option.value;
      choice.textContent = option.textContent;
      bindPickerActivation(choice, function () {
        personalGender.value = choice.dataset.value;
        personalGender.dispatchEvent(new Event("change", { bubbles: true }));
        closeGenderMenu();
        genderTrigger.focus({ preventScroll: true });
      });
      genderMenu.appendChild(choice);
      return choice;
    });

    function syncGenderPicker() {
      var selectedOption = personalGender.selectedOptions[0];
      genderValue.textContent = personalGender.value && selectedOption ? selectedOption.textContent : "Escolha uma opção";
      genderTrigger.classList.toggle("has-value", Boolean(personalGender.value));
      genderChoices.forEach(function (choice) {
        choice.setAttribute("aria-selected", String(choice.dataset.value === personalGender.value));
      });
    }

    function closeGenderMenu() {
      genderPicker.classList.remove("is-open");
      genderMenu.hidden = true;
      genderTrigger.setAttribute("aria-expanded", "false");
    }

    function openGenderMenu() {
      if (personalGender.disabled) return;
      genderPicker.classList.add("is-open");
      genderMenu.hidden = false;
      genderTrigger.setAttribute("aria-expanded", "true");
      var selected = genderChoices.find(function (choice) { return choice.dataset.value === personalGender.value; }) || genderChoices[0];
      if (selected) selected.focus({ preventScroll: true });
    }

    bindPickerActivation(genderTrigger, function () {
      if (genderMenu.hidden) openGenderMenu();
      else closeGenderMenu();
    });
    genderPicker.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !genderMenu.hidden) {
        event.preventDefault();
        closeGenderMenu();
        genderTrigger.focus({ preventScroll: true });
      } else if (["ArrowDown", "ArrowUp", "Home", "End"].indexOf(event.key) !== -1) {
        event.preventDefault();
        if (genderMenu.hidden) {
          openGenderMenu();
          return;
        }
        var index = genderChoices.indexOf(document.activeElement);
        var next = event.key === "Home" ? 0 : event.key === "End" ? genderChoices.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + genderChoices.length) % genderChoices.length;
        if (genderChoices[next]) genderChoices[next].focus({ preventScroll: true });
      }
    });
    document.addEventListener("pointerdown", function (event) {
      if (!genderPicker.contains(event.target)) closeGenderMenu();
    });
    genderPicker.addEventListener("focusout", function (event) {
      if (event.relatedTarget && !genderPicker.contains(event.relatedTarget)) closeGenderMenu();
    });
    personalGender.addEventListener("change", function () {
      syncGenderPicker();
      updatePersonalDataFeedback();
    });
    personalGender.hidden = false;
    personalGenderField.insertBefore(genderPicker, personalGender.nextSibling);
    genderPicker.append(genderTrigger, genderMenu);
    syncGenderPicker();
  }
  if (personalIcms) {
    personalIcms.hidden = false;
    personalIcms.addEventListener("change", updatePersonalDataFeedback);
  }
  if (personalBirthDate) {
    personalBirthDate.addEventListener("blur", function () {
      personalBirthDate.__touched = true;
      updatePersonalDataFeedback();
    });
  }
  if (addressCep) {
    bindInputMask(addressCep, normalizeDigits, formatCep, /\d/, function () {
      updateAddressFeedback();
      handleAddressCepInput();
    });
    addressCep.addEventListener("blur", function () {
      addressCep.__touched = true;
      updateAddressFeedback();
    });
  }
  if (addressNoCep) {
    addressNoCep.addEventListener("change", function () {
      if (addressNoCep.checked) {
        cancelAddressCepLookup();
        addressCepLookupKey = "";
        addressCep.value = "";
        addressCep.__touched = false;
        setAddressLookupStatus("", "");
      }
      syncNoCepFields();
      updateAddressFeedback();
      if (addressNoCep.checked && addressDistrict) {
        addressDistrict.focus({ preventScroll: true });
      } else if (!addressNoCep.checked && addressCep) {
        addressCep.focus({ preventScroll: true });
      }
    });
  }
  [addressDistrict, addressCity, addressStreet, addressNumber, addressComplement, addressReference].forEach(function (field) {
    if (!field) {
      return;
    }
    field.addEventListener("blur", function () {
      field.__touched = true;
      updateAddressFeedback();
    });
    field.addEventListener("input", updateAddressFeedback);
  });
  [contactPhone, contactPhoneExtra].forEach(function (input, index) {
    bindInputMask(input, normalizeDigits, formatContactPhone, /\d/, updateContactFeedback);
    if (!input) {
      return;
    }
    input.addEventListener("focus", function () {
      updateContactFeedback();
    });
    input.addEventListener("blur", function () {
      input.__touched = true;
      updateContactFeedback();
    });
  });
  if (contactEmail) {
    var emailDomains = ["gmail.com", "hotmail.com", "outlook.com", "yahoo.com", "icloud.com"];
    var emailSuggestionButtons = [];
    function updateEmailSuggestions() {
      if (!contactEmailSuggestions) return;
      var value = contactEmail.value.trim();
      var parts = value.split("@");
      var localPart = parts[0];
      var domainPrefix = (parts[1] || "").toLowerCase();
      var count = 0;
      emailSuggestionButtons.forEach(function (button, index) {
        var domain = emailDomains[index];
        var matches = Boolean(localPart && !/\s/.test(localPart) && parts.length <= 2 && domain.indexOf(domainPrefix) === 0 && domain !== domainPrefix);
        button.hidden = !matches;
        if (matches) count += 1;
      });
      contactEmailSuggestions.hidden = count === 0;
    }
    if (contactEmailSuggestions) {
      emailDomains.forEach(function (domain) {
        var button = document.createElement("button");
        button.type = "button";
        button.className = "form-page__email-suggestion";
        button.textContent = "@" + domain;
        button.setAttribute("aria-label", "Completar e-mail com @" + domain);
        button.addEventListener("pointerdown", function (event) { event.preventDefault(); });
        button.addEventListener("click", function () {
          var localPart = contactEmail.value.trim().split("@")[0];
          if (!localPart) return;
          contactEmail.value = localPart + "@" + domain;
          contactEmail.dispatchEvent(new Event("input", { bubbles: true }));
          contactEmail.focus({ preventScroll: true });
        });
        contactEmailSuggestions.appendChild(button);
        emailSuggestionButtons.push(button);
      });
      updateEmailSuggestions();
    }
    contactEmail.addEventListener("input", function () {
      window.clearTimeout(contactEmailValidationTimer);
      updateEmailSuggestions();
      updateContactFeedback();
      // Avisa sobre e-mail incompleto só depois de uma pausa na digitação.
      contactEmailValidationTimer = window.setTimeout(function () {
        if (contactEmail.value.trim()) contactEmail.__touched = true;
        updateContactFeedback();
      }, 1000);
    });
    contactEmail.addEventListener("blur", function () {
      window.clearTimeout(contactEmailValidationTimer);
      contactEmail.__touched = true;
      updateContactFeedback();
    });
  }
  bindActivation(contactAddPhoneButton, function () {
    setContactExtraPhoneVisible(true);
  }, { pointerUp: false });
  bindActivation(contactRemovePhoneButton, function () {
    setContactExtraPhoneVisible(false);
  }, { pointerUp: false });
  var documentModeTouchClickUntil = 0;
  function bindDocumentModeToggle(button, mode) {
    if (!button) return;
    var touchStart = null;
    function changeMode() {
      if (document.activeElement) document.activeElement.blur();
      setPersonalDocumentMode(mode);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        [personalCpfField, personalCnpjField, personalRgField, personalIcmsField].forEach(function (field) {
          if (!field || field.hidden) return;
          field.getAnimations().forEach(function (animation) { animation.cancel(); });
          field.animate([{ opacity: 0, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 200, easing: "cubic-bezier(.22,1,.36,1)" });
        });
      }
    }
    button.addEventListener("pointerdown", function (event) {
      if (!event.isPrimary || (event.pointerType !== "touch" && event.pointerType !== "pen")) return;
      touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    button.addEventListener("pointercancel", function () { touchStart = null; });
    button.addEventListener("pointerup", function (event) {
      var start = touchStart;
      touchStart = null;
      if (!start || start.id !== event.pointerId || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 12) return;
      var bounds = button.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return;
      event.preventDefault();
      // Both controls share this guard because changing mode replaces the touched control.
      documentModeTouchClickUntil = Date.now() + 450;
      changeMode();
    });
    button.addEventListener("click", function (event) {
      if (event.detail !== 0 && Date.now() < documentModeTouchClickUntil) return;
      changeMode();
    });
  }
  bindDocumentModeToggle(useCnpjButton, "cnpj");
  bindDocumentModeToggle(useCpfButton, "cpf");
  bindActivation(wifiPasswordToggle, function () {
    if (!wifiPassword) {
      return;
    }
    var shouldShowPassword = wifiPassword.type !== "text";
    clearWifiPasswordPeek();
    wifiPassword.type = shouldShowPassword ? "text" : "password";
    wifiPasswordToggle.setAttribute("aria-pressed", String(shouldShowPassword));
    wifiPasswordToggle.setAttribute("aria-label", shouldShowPassword ? "Ocultar senha" : "Mostrar senha");
  });

  function clearStepTransitionClasses() {
    if (stepContent) {
      stepContent.classList.remove(
        "is-transitioning",
        "is-transitioning-forward",
        "is-transitioning-back",
        "is-transitioning-active"
      );
      stepContent.style.removeProperty("--form-step-exit-x");
      stepContent.style.removeProperty("--form-step-enter-x");
    }

    [kindPanel, planPanel, appPanel, duePanel, wifiTransitionPanel, wifiPanel, personalTransitionPanel, personalPanel, addressTransitionPanel, addressPanel, roomsPanel, contactTransitionPanel, contactPanel, additionalTransitionPanel, additionalPanel].forEach(function (panel) {
      if (!panel) {
        return;
      }
      panel.classList.remove(
        "is-transitioning-out",
        "is-transitioning-in",
        "is-transitioning-out-active",
        "is-transitioning-in-active"
      );
    });
  }

  function animateStepChange(fromPanel, toPanel, direction, onComplete) {
    if (!stepContent || !fromPanel || !toPanel || stepTransitionTimer !== null) {
      return false;
    }

    page.querySelectorAll("[data-form-step-panel]").forEach(function (panel) {
      if (panel === fromPanel || panel === toPanel) return;
      panel.classList.remove("is-active");
      panel.setAttribute("aria-hidden", "true");
      panel.inert = true;
    });
    var outgoingScroll = stepContent.scrollTop;
    var slideWidth = Math.max(stepContent.clientWidth, window.innerWidth);
    fromPanel.style.setProperty("--form-step-out-y", -outgoingScroll + "px");
    var isForward = direction === "forward";
    var exitX = isForward ? -slideWidth : slideWidth;
    var enterX = -exitX;
    stepContent.style.setProperty(
      "--form-step-exit-x",
      (isForward ? -slideWidth : slideWidth) + "px"
    );
    stepContent.style.setProperty(
      "--form-step-enter-x",
      (isForward ? slideWidth : -slideWidth) + "px"
    );
    stepContent.classList.add(
      "is-transitioning",
      isForward ? "is-transitioning-forward" : "is-transitioning-back"
    );

    fromPanel.classList.add("is-transitioning-out");
    fromPanel.setAttribute("aria-hidden", "false");
    toPanel.classList.add("is-transitioning-in");
    toPanel.setAttribute("aria-hidden", "false");

    var transition = {
      fromPanel: fromPanel,
      toPanel: toPanel,
      onComplete: onComplete
    };
    activeStepTransition = transition;
    // Preserve the outgoing viewport while the next panel starts at its top.
    stepContent.scrollTo({ top: 0, behavior: "instant" });
    // Commit the starting transforms before enabling the slide transition.
    void stepContent.offsetWidth;

    transitionBars.forEach(function (bar) {
      var incoming = bar.transitionPanel === toPanel;
      var outgoing = bar.transitionPanel === fromPanel;
      if (!incoming && !outgoing) return;
      if (bar.stepAnimation) bar.stepAnimation.cancel();
      bar.classList.add("is-transition-bar-visible");
      var fill = bar.querySelector(".form-page__transition-progress-fill");
      if (incoming) {
        fill.style.removeProperty("animation");
        fill.style.removeProperty("transform");
        bar.style.transform = "translateX(" + ((isForward ? 1 : -1) * (window.innerWidth + toPanel.getBoundingClientRect().width)) + "px)";
      } else {
        var filledTransform = getComputedStyle(fill).transform;
        fill.style.animation = "none";
        fill.style.transform = filledTransform;
      }
    });
    stepTransitionFrame = window.requestAnimationFrame(startSlide);
    function startSlide() {
      stepTransitionFrame = null;
      if (activeStepTransition !== transition) {
        return;
      }
      stepContent.classList.add("is-transitioning-active");
      // A etapa que entra está parada à direita (transform do CSS) e a que sai está no lugar.
      // O deslize usa a propriedade translate, que soma com esse transform. Com Web Animations,
      // a animação só começa quando o quadro fica pronto, então não pula pedaços num computador
      // lento, e a troca só termina quando as duas etapas chegam ao fim do caminho.
      var slideTiming = { duration: transitionDuration, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" };
      transition.panelAnimations = [
        fromPanel.animate([{ translate: "0px 0px" }, { translate: exitX + "px 0px" }], slideTiming),
        toPanel.animate([{ translate: "0px 0px" }, { translate: -enterX + "px 0px" }], slideTiming)
      ];
      Promise.all(transition.panelAnimations.map(function (animation) { return animation.finished; })).then(function () {
        completeStepChange(transition);
      }, function () {});
      transitionBars.forEach(function (bar) {
        var incoming = bar.transitionPanel === toPanel;
        var outgoing = bar.transitionPanel === fromPanel;
        if (!incoming && !outgoing) return;
        var panel = incoming ? toPanel : fromPanel;
        var direction = (incoming ? 1 : -1) * (isForward ? 1 : -1);
        var away = "translateX(" + (direction * (window.innerWidth + panel.getBoundingClientRect().width)) + "px)";
        bar.stepAnimation = bar.animate([
          { transform: incoming ? away : "translateX(0)" },
          { transform: incoming ? "translateX(0)" : away }
        ], { duration: transitionDuration, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      });
      [
        { panel: contactPanel, note: contactBadge }
      ].forEach(function (item) {
        if (fromPanel !== item.panel && toPanel !== item.panel) return;
        var note = item.note;
        if (note) {
          note.getAnimations().forEach(function (animation) { animation.cancel(); });
          note.style.visibility = "visible";
          var offset = fromPanel === item.panel
            ? (isForward ? "- 100vw - 100%" : "+ 100vw + 100%")
            : (isForward ? "+ 100vw + 100%" : "- 100vw - 100%");
          var rest = "translateX(-50%)";
          var away = "translateX(calc(-50% " + offset + "))";
          note.animate([
            { transform: fromPanel === item.panel ? rest : away },
            { transform: fromPanel === item.panel ? away : rest }
          ], {
            duration: transitionDuration,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "forwards"
          });
        }
      });
    }

    var transitionDuration = window.matchMedia("(min-width: 640px)").matches ? 360 : 320;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      transitionDuration = 0;
    }

    // Garantia caso o navegador não termine as animações (aba em segundo plano, por exemplo).
    stepTransitionTimer = window.setTimeout(function () {
      completeStepChange(transition);
    }, transitionDuration + 1500);

    return true;
  }

  function completeStepChange(transition) {
    if (!transition || activeStepTransition !== transition) {
      return;
    }

    if (stepTransitionFrame !== null) {
      window.cancelAnimationFrame(stepTransitionFrame);
      stepTransitionFrame = null;
    }
    if (stepTransitionTimer !== null) {
      window.clearTimeout(stepTransitionTimer);
      stepTransitionTimer = null;
    }

    transitionBars.forEach(function (bar) {
      if (bar.transitionPanel !== transition.fromPanel && bar.transitionPanel !== transition.toPanel) return;
      bar.classList.toggle("is-transition-bar-visible", bar.transitionPanel === transition.toPanel);
      if (bar.stepAnimation) { bar.stepAnimation.cancel(); bar.stepAnimation = null; }
      bar.style.removeProperty("transform");
    });
    transition.fromPanel.classList.remove("is-active");
    transition.fromPanel.setAttribute("aria-hidden", "true");
    transition.fromPanel.inert = true;
    transition.toPanel.classList.add("is-active");
    transition.toPanel.setAttribute("aria-hidden", "false");
    transition.toPanel.inert = false;
    var stepName = transition.toPanel.dataset.formStepPanel;
    var settledClasses = { plan: "", app: "is-app-selection", due: "is-due-date", wifi: "is-wifi-configuration", personal: "is-personal-details", address: "is-address-details", rooms: "is-rooms-details", contact: "is-contact-details", additional: "is-additional-details" };
    if (Object.prototype.hasOwnProperty.call(settledClasses, stepName)) {
      page.classList.remove("is-app-selection", "is-due-date", "is-wifi-configuration", "is-personal-details", "is-address-details", "is-rooms-details", "is-contact-details", "is-additional-details", "is-wifi-transitioning", "is-personal-transitioning", "is-address-transitioning", "is-contact-transitioning", "is-additional-transitioning");
      if (settledClasses[stepName]) page.classList.add(settledClasses[stepName]);
    }
    clearStepTransitionClasses();
    stepContent.style.removeProperty("min-height");
    activeStepTransition = null;
    transition.fromPanel.style.removeProperty("--form-step-out-y");
    if (transition.fromPanel === contactPanel && contactBadge) contactBadge.style.visibility = "hidden";
    if (transition.panelAnimations) {
      transition.panelAnimations.forEach(function (animation) { animation.cancel(); });
      transition.panelAnimations = null;
    }
    if (transition.onComplete) {
      transition.onComplete();
    }
    updateContinueActions();
  }

  function finishActiveStepChange() {
    if (!activeStepTransition) {
      return false;
    }

    completeStepChange(activeStepTransition);
    return true;
  }

  function selectedPlanIncludesApp() {
    if (!usesPlanCatalog || !planValue || !planValue.value) return true;
    var selected = planButtons.find(function (button) { return button.dataset.value === planValue.value; });
    var card = selected && selected.closest("[data-form-plan-card]");
    return Boolean(card && card.querySelector(".hb-plan__combo-part--apps"));
  }

  // Cômodos: atalhos de 1 a 6+ e o número escolhido no meio (no teclado, setas e números). Começa vazio.
  var ROOMS_MIN = 1;
  var ROOMS_MAX = 30;
  function syncRoomsControl() {
    if (!addressRooms || !roomsValue) return;
    var count = /^\d{1,3}$/.test(addressRooms.value) ? Number(addressRooms.value) : 0;
    var hasValue = count >= ROOMS_MIN;
    if (roomsCount) roomsCount.textContent = hasValue ? String(count) : "";
    if (roomsUnit) roomsUnit.textContent = hasValue ? (count === 1 ? "cômodo" : "cômodos") : "Escolha";
    roomsValue.classList.toggle("is-empty", !hasValue);
    if (hasValue) roomsValue.setAttribute("aria-valuenow", String(count));
    else roomsValue.removeAttribute("aria-valuenow");
    roomsValue.setAttribute("aria-valuetext", hasValue ? count + (count === 1 ? " cômodo" : " cômodos") : "Nenhum número escolhido");
    roomsChips.forEach(function (chip) {
      var chipValue = Number(chip.getAttribute("data-form-rooms-chip"));
      var pressed = hasValue && (chipValue === 6 ? count >= 6 : count === chipValue);
      chip.setAttribute("aria-pressed", String(pressed));
      chip.classList.toggle("is-selected", pressed);
    });
    page.querySelectorAll("[data-form-rooms-adjust]").forEach(function (button) {
      var step = Number(button.getAttribute("data-form-rooms-adjust"));
      button.disabled = step < 0 ? count <= ROOMS_MIN : count >= ROOMS_MAX;
    });
    refreshFieldError(roomsValue);
    updateContinueActions();
  }

  function setRoomsCount(value) {
    if (!addressRooms) return;
    var count = Math.min(ROOMS_MAX, Math.max(ROOMS_MIN, Math.round(value)));
    addressRooms.value = String(count);
    syncRoomsControl();
  }

  if (roomsValue && addressRooms) {
    page.querySelectorAll("[data-form-rooms-adjust]").forEach(function (button) {
      button.addEventListener("click", function () {
        var current = Number(addressRooms.value) || 0;
        var step = Number(button.getAttribute("data-form-rooms-adjust"));
        setRoomsCount(current ? current + step : ROOMS_MIN);
      });
    });
    roomsChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setRoomsCount(Number(chip.getAttribute("data-form-rooms-chip")));
      });
    });
    roomsValue.addEventListener("keydown", function (event) {
      var current = Number(addressRooms.value) || 0;
      var next = null;
      if (event.key === "ArrowUp" || event.key === "ArrowRight" || event.key === "+") next = current ? current + 1 : ROOMS_MIN;
      else if (event.key === "ArrowDown" || event.key === "ArrowLeft" || event.key === "-") next = current ? current - 1 : ROOMS_MIN;
      else if (event.key === "Home") next = ROOMS_MIN;
      else if (event.key === "End") next = ROOMS_MAX;
      else if (/^[0-9]$/.test(event.key)) {
        var typed = Number((current && Date.now() - (roomsValue.__typedAt || 0) < 900 ? String(current) : "") + event.key);
        roomsValue.__typedAt = Date.now();
        next = typed > ROOMS_MAX ? Number(event.key) : typed;
        if (!next) return;
      } else {
        return;
      }
      event.preventDefault();
      setRoomsCount(next);
    });
    syncRoomsControl();
  }

  function updateAdditionalSelectionFeedback() {
    if (sourceOther && sourceOtherText && sourceOtherField) {
      var showOther = sourceOther.checked;
      if (sourceOtherField.hidden === showOther) {
        var contractTop = contractCard && contractCard.getBoundingClientRect().top;
        sourceOtherField.getAnimations().forEach(function (animation) { animation.cancel(); });
        sourceOtherField.hidden = !showOther;
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          var timing = { duration: 220, easing: "cubic-bezier(.22,.68,.25,1)" };
          if (showOther) sourceOtherField.animate([{ opacity: 0, transform: "translateY(-18px)" }, { opacity: 1, transform: "translateY(0)" }], timing);
          if (contractCard) contractCard.animate([{ transform: "translateY(" + (contractTop - contractCard.getBoundingClientRect().top) + "px)" }, { transform: "translateY(0)" }], timing);
        }
      }
      sourceOtherText.disabled = !sourceOther.checked;
      sourceOtherText.required = sourceOther.checked;
      sourceOther.value = sourceOtherText.value.trim() || "outro";
    }
    sourceOptions.forEach(function (option) {
      var input = option.querySelector('input[type="radio"]');
      var selected = Boolean(input && input.checked);
      option.classList.toggle("is-selected", selected);
      setAdditionalRippleSelected(option, selected);
    });
    if (contractCard && contractCheckbox) {
      contractCard.classList.toggle("is-checked", contractCheckbox.checked);
      setAdditionalRippleSelected(contractCard, contractCheckbox.checked);
    }
    refreshFieldError(sourceGroup);
    refreshFieldError(sourceOtherText);
    refreshFieldError(contractCheckbox);
    updateContinueActions();
  }

  function rememberAdditionalRipplePoint(option, event) {
    var bounds = option.getBoundingClientRect();
    var hasPointer = Number.isFinite(event.clientX) && Number.isFinite(event.clientY) && event.detail !== 0;
    option.__sourceRipplePoint = {
      x: hasPointer ? event.clientX - bounds.left : bounds.width / 2,
      y: hasPointer ? event.clientY - bounds.top : bounds.height / 2
    };
  }

  function setAdditionalRippleSelected(option, selected) {
    if (Boolean(option.__sourceRippleSelected) === selected) return;
    option.__sourceRippleSelected = selected;
    var ripple = option.querySelector(".form-page__source-ripple");
    if (!ripple) return;
    var previousAnimation = option.__sourceRippleAnimation;
    if (!selected) {
      if (previousAnimation) previousAnimation.cancel();
      option.__sourceRippleAnimation = null;
      ripple.classList.remove("is-rippling");
      ripple.style.clipPath = "circle(0px at 50% 50%)";
      return;
    }
    var currentClip = getComputedStyle(ripple).clipPath;
    var geometry = option.__sourceRippleGeometry;
    if (previousAnimation) previousAnimation.cancel();
    if (selected && !ripple.classList.contains("is-rippling")) {
      var bounds = option.getBoundingClientRect();
      var point = option.__sourceRipplePoint || { x: bounds.width / 2, y: bounds.height / 2 };
      var x = Math.max(0, Math.min(bounds.width, point.x));
      var y = Math.max(0, Math.min(bounds.height, point.y));
      geometry = {
        x: x, y: y,
        radius: Math.ceil(Math.hypot(Math.max(x, bounds.width - x), Math.max(y, bounds.height - y))) + 2
      };
      option.__sourceRippleGeometry = geometry;
      currentClip = "circle(0px at " + x + "px " + y + "px)";
    }
    if (!geometry) return;
    var content = option.querySelector(".form-page__source-option-content");
    if (content && !ripple.firstElementChild) ripple.appendChild(content.cloneNode(true));
    ripple.classList.add("is-rippling");
    var targetClip = "circle(" + (selected ? geometry.radius : 0) + "px at " + geometry.x + "px " + geometry.y + "px)";
    var animation = ripple.animate([
      { clipPath: currentClip }, { clipPath: targetClip }
    ], {
      duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 560,
      easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both"
    });
    option.__sourceRippleAnimation = animation;
    function finishRipple() {
      if (option.__sourceRippleAnimation !== animation) return;
      ripple.style.clipPath = targetClip;
      ripple.classList.toggle("is-rippling", selected);
      animation.cancel();
      option.__sourceRippleAnimation = null;
    }
    animation.onfinish = finishRipple;
    animation.finishRipple = finishRipple;
  }

  function updateBackButton(isVisible) {
    if (!backButton) {
      return;
    }

    backButton.hidden = !isVisible;
    backButton.setAttribute("aria-hidden", String(!isVisible));
    backButton.tabIndex = isVisible ? 0 : -1;
    backButton.disabled = false;
    backButton.setAttribute(
      "aria-label",
      isEditingReview ? "Voltar à revisão" : currentStepId === "kind" && !activeInterlude ? "Voltar para o início" : "Voltar para a etapa anterior"
    );
  }

  function revealQuestion() {
    page.classList.add("is-question-visible");
    page.setAttribute("data-form-state", "question");
    // inert em vez de aria-hidden: a tela escondida não pode ter nada focável.
    if (intro) {
      intro.inert = true;
    }
    if (question) {
      question.inert = true;
    }
  }

  function finishTransition() {
    page.classList.add("is-stage-moving");
    window.setTimeout(function () { page.classList.remove("is-stage-moving"); }, 550);
    page.classList.remove("is-transitioning");
    page.classList.add("is-question-ready");
    page.setAttribute("data-form-state", "question-ready");
    currentStepId = "kind";
    setSettledStepState(getStep("kind"));
    updateProgress();
    updateContinueActions();
    updateBackButton(true);
    if (question) {
      question.inert = false;
    }
    if (transition) {
      transition.setAttribute("aria-hidden", "true");
    }
    if (kindTitle) {
      kindTitle.focus({ preventScroll: true });
    }
    clearTextSelection();
    transitionTimer = null;
  }

  // Ajustes de cada etapa logo antes de ela aparecer.
  function prepareStep(step) {
    if (step.panel === personalPanel) {
      personalPartTwo = step.id === "birth";
      updatePersonalPartVisibility();
      updatePersonalDataFeedback();
    }
    if (step.id === "due") updateChosenPlan();
    if (step.id === "wifi") updateWifiConfigurationFeedback();
    if (step.id === "rooms") syncRoomsControl();
    if (step.id === "contact") syncContactEmailRequirement();
    if (step.id === "plan") syncPlanKind();
  }

  function setSettledStepState(step) {
    page.classList.remove.apply(page.classList, STEP_PAGE_CLASSES);
    if (step.pageClass) page.classList.add(step.pageClass);
    page.setAttribute("data-form-state", step.state);
  }

  function afterStepShown(step) {
    page.classList.remove("is-step-transitioning");
    if (step.id === "personal" || step.id === "birth") updatePersonalDataFeedback();
    if (step.id === "contact") updateContactFeedback();
    if (step.id === "additional") updateAdditionalSelectionFeedback();
    updateContinueActions();
    if (step.title) {
      step.title.focus({ preventScroll: true });
    }
    resetFormScroll();
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (!activeStepTransition) page.classList.remove("is-continue-stationary");
      });
    });
  }

  // Desliza direto de um painel para a etapa, sem tela intermediária.
  function slideToStep(fromPanel, step, direction) {
    currentStepId = step.id;
    prepareStep(step);
    setSettledStepState(step);
    page.classList.add("is-step-transitioning", "is-continue-stationary");
    updateProgress();
    updateBackButton(true);
    updateContinueActions();
    step.panel.inert = false;
    window.requestAnimationFrame(resetFormScroll);
    var started = animateStepChange(fromPanel, step.panel, direction, function () {
      afterStepShown(step);
    });
    if (!started) {
      showStepImmediately(step.id);
      afterStepShown(step);
    }
  }

  // Avança mostrando a tela intermediária da etapa por INTERLUDE_HOLD_MS.
  function slideThroughInterlude(fromStep, step) {
    var interlude = INTERLUDES[step.interlude];
    var state = { from: fromStep.id, to: step.id, def: interlude };
    activeInterlude = state;
    page.classList.add("is-step-transitioning", interlude.pageClass);
    if (interlude.runningClass) page.classList.remove(interlude.runningClass);
    page.setAttribute("data-form-state", interlude.state);
    interlude.panel.inert = false;
    updateProgress(step.id);
    updateBackButton(true);
    updateContinueActions();
    resetFormScroll();
    var started = animateStepChange(fromStep.panel, interlude.panel, "forward", function () {
      if (activeInterlude !== state) return;
      page.setAttribute("data-form-state", interlude.state);
      interlude.panel.focus({ preventScroll: true });
      if (interlude.runningClass) page.classList.add(interlude.runningClass);
      interludeTimer = window.setTimeout(function () {
        interludeTimer = null;
        if (activeInterlude !== state) return;
        if (interlude.runningClass) page.classList.remove(interlude.runningClass);
        currentStepId = step.id;
        prepareStep(step);
        setSettledStepState(step);
        page.classList.add("is-step-transitioning");
        step.panel.inert = false;
        var secondStarted = animateStepChange(interlude.panel, step.panel, "forward", function () {
          activeInterlude = null;
          page.classList.remove(interlude.pageClass);
          updateBackButton(true);
          afterStepShown(step);
        });
        if (!secondStarted) {
          activeInterlude = null;
          showStepImmediately(step.id);
          afterStepShown(step);
        }
      }, INTERLUDE_HOLD_MS);
    });
    if (!started) {
      activeInterlude = null;
      page.classList.remove(interlude.pageClass);
      showStepImmediately(step.id);
      afterStepShown(step);
    }
  }

  function goToStep(targetId, direction, options) {
    var from = getStep(currentStepId);
    var step = getStep(targetId);
    if (!step || !from || navigationBusy()) return;
    clearTextSelection();
    if (from.panel === step.panel) {
      // Dados pessoais e nascimento dividem o mesmo painel.
      currentStepId = step.id;
      setSettledStepState(step);
      updateProgress();
      updateBackButton(true);
      showPersonalPart(step.id === "birth");
      return;
    }
    var useInterlude = direction === "forward" && step.interlude && !(options && options.direct);
    if (useInterlude) slideThroughInterlude(from, step);
    else slideToStep(from.panel, step, direction);
  }

  // Mostra uma etapa na hora, sem animação (usado ao voltar da revisão).
  function showStepImmediately(id) {
    var step = getStep(id);
    if (!step) return;
    if (interludeTimer !== null) {
      window.clearTimeout(interludeTimer);
      interludeTimer = null;
    }
    activeInterlude = null;
    finishActiveStepChange();
    page.classList.remove.apply(page.classList, INTERLUDE_PAGE_CLASSES.concat(["is-step-transitioning", "is-continue-stationary"]));
    page.querySelectorAll("[data-form-step-panel]").forEach(function (panel) {
      var active = panel === step.panel;
      panel.classList.toggle("is-active", active);
      panel.setAttribute("aria-hidden", String(!active));
      panel.inert = !active;
    });
    transitionBars.forEach(function (bar) { bar.classList.remove("is-transition-bar-visible"); });
    currentStepId = step.id;
    prepareStep(step);
    setSettledStepState(step);
    updateProgress();
    updateBackButton(true);
    updateContinueActions();
    resetFormScroll();
  }

  // Voltar durante uma tela intermediária retorna à etapa de onde a pessoa saiu.
  function leaveInterlude() {
    var state = activeInterlude;
    if (!state) return false;
    if (interludeTimer !== null) {
      window.clearTimeout(interludeTimer);
      interludeTimer = null;
    }
    finishActiveStepChange();
    if (activeInterlude !== state) return false;
    if (interludeTimer !== null) {
      window.clearTimeout(interludeTimer);
      interludeTimer = null;
    }
    activeInterlude = null;
    page.classList.remove(state.def.pageClass);
    if (state.def.runningClass) page.classList.remove(state.def.runningClass);
    slideToStep(state.def.panel, getStep(state.from), "back");
    return true;
  }

  function returnToIntro() {
    hasStarted = false;
    page.classList.remove("is-question-visible", "is-question-ready", "is-transitioning");
    page.setAttribute("data-form-state", "intro");
    updateContinueActions();
    document.body.classList.remove("form-page-running");
    updateBackButton(false);

    if (intro) {
      intro.inert = false;
    }
    if (question) {
      question.inert = true;
    }
    if (transition) {
      transition.setAttribute("aria-hidden", "true");
    }
    if (startButton) {
      startButton.removeAttribute("aria-disabled");
      startButton.classList.remove("is-started", "is-rippling");
      startButton.removeAttribute("tabindex");
      startButton.focus({ preventScroll: true });
    }
  }

  function goBack() {
    if (personalPartAnimating) return;
    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
      transitionTimer = null;
    }
    if (leaveInterlude()) return;
    finishActiveStepChange();
    if (isEditingReview) {
      returnToReview();
      return;
    }
    if (currentStepId === "kind") {
      returnToIntro();
      return;
    }
    var previous = neighbourStepId(currentStepId, -1);
    if (previous) goToStep(previous, "back");
  }

  function setRippleOrigin(event) {
    if (!startButton) {
      return;
    }

    var buttonRect = startButton.getBoundingClientRect();
    var hasPointerPosition = event
      && Number.isFinite(event.clientX)
      && Number.isFinite(event.clientY)
      && (event.type !== "click" || event.detail !== 0);
    var x = hasPointerPosition ? event.clientX - buttonRect.left : buttonRect.width / 2;
    var y = hasPointerPosition ? event.clientY - buttonRect.top : buttonRect.height / 2;
    var clampedX = Math.max(0, Math.min(buttonRect.width, x));
    var clampedY = Math.max(0, Math.min(buttonRect.height, y));

    startButton.style.setProperty("--form-ripple-x", clampedX + "px");
    startButton.style.setProperty("--form-ripple-y", clampedY + "px");
  }

  function setDueDateRippleOrigin(button, event, isReverse) {
    if (!button || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      return;
    }

    var surface = button.querySelector(".form-page__due-date-surface");
    if (!surface) {
      return;
    }

    var buttonRect = surface.getBoundingClientRect();
    var hasPointerPosition = event
      && Number.isFinite(event.clientX)
      && Number.isFinite(event.clientY)
      && (event.type !== "click" || event.detail !== 0);
    var x = isReverse && surface.dataset.rippleX
      ? Number(surface.dataset.rippleX)
      : hasPointerPosition ? event.clientX - buttonRect.left : buttonRect.width / 2;
    var y = isReverse && surface.dataset.rippleY
      ? Number(surface.dataset.rippleY)
      : hasPointerPosition ? event.clientY - buttonRect.top : buttonRect.height / 2;
    var clampedX = Math.max(0, Math.min(buttonRect.width, x));
    var clampedY = Math.max(0, Math.min(buttonRect.height, y));
    var farthestX = Math.max(clampedX, buttonRect.width - clampedX);
    var farthestY = Math.max(clampedY, buttonRect.height - clampedY);
    var rippleRadius = Math.ceil(Math.sqrt(farthestX * farthestX + farthestY * farthestY)) + 1;
    var ripple = document.createElement("span");

    ripple.className = "form-page__due-date-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.setAttribute("data-label", button.getAttribute("data-value") || "");
    ripple.style.setProperty("--form-due-ripple-x", clampedX + "px");
    ripple.style.setProperty("--form-due-ripple-y", clampedY + "px");
    ripple.style.setProperty("--form-due-ripple-radius", rippleRadius + "px");
    surface.appendChild(ripple);
    button.classList.add(isReverse ? "is-unselecting" : "is-rippling");
    if (!isReverse) {
      surface.dataset.rippleX = String(clampedX);
      surface.dataset.rippleY = String(clampedY);
    }

    function finishRipple() {
      if (!ripple.parentNode) {
        return;
      }
      ripple.remove();
      button.classList.remove(isReverse ? "is-unselecting" : "is-rippling");
    }

    ripple.addEventListener("animationend", finishRipple, { once: true });
    window.setTimeout(finishRipple, 760);
  }

  function startForm(event) {
    if (hasStarted) {
      return;
    }

    hasStarted = true;
    // Marca o início do preenchimento; o envio usa isso para barrar robôs apressados.
    if (!page.dataset.formStartedAt) page.dataset.formStartedAt = String(Date.now());
    page.classList.add("is-stage-moving");
    window.setTimeout(function () { page.classList.remove("is-stage-moving"); }, 550);
    clearTextSelection();
    setRippleOrigin(event);
    resetFormScroll();
    startButton.setAttribute("aria-disabled", "true");
    startButton.classList.add("is-started");
    startButton.tabIndex = -1;
    startButton.classList.add("is-rippling");
    document.body.classList.add("form-page-running");
    revealQuestion();
    updateBackButton(true);
    page.classList.add("is-transitioning");
    page.setAttribute("data-form-state", "transition");
    if (transition) {
      transition.setAttribute("aria-hidden", "false");
    }

    finishTransition();
    window.setTimeout(function () {
      startButton.classList.remove("is-rippling");
    }, 1400);
    window.requestAnimationFrame(resetFormScroll);
  }

  // Volta para a revisão depois de editar. Se outra etapa ficou pendente
  // (por exemplo, trocou para um combo com aplicativo), vai para ela antes.
  function returnToReview() {
    var errors = stepErrors(currentStepId);
    if (errors.length) {
      presentStepErrors(errors);
      return;
    }
    var pending = firstInvalidStepId();
    if (pending && pending !== currentStepId) {
      var currentIndex = activeSteps().map(function (step) { return step.id; }).indexOf(currentStepId);
      var pendingIndex = activeSteps().map(function (step) { return step.id; }).indexOf(pending);
      goToStep(pending, pendingIndex > currentIndex ? "forward" : "back", { direct: true });
      return;
    }
    openReview();
  }

  function continueForward() {
    if (navigationBusy()) return;
    var errors = stepErrors(currentStepId);
    if (errors.length) {
      presentStepErrors(errors);
      return;
    }
    if (isEditingReview) {
      // Quem troca o plano na revisão também confirma o streaming do combo.
      if (currentStepId === "plan" && selectedPlanIncludesApp()) {
        goToStep("app", "forward", { direct: true });
        return;
      }
      returnToReview();
      return;
    }
    var next = neighbourStepId(currentStepId, 1);
    if (next) {
      goToStep(next, "forward");
      return;
    }
    openReview();
  }

  bindActivation(continueButton, continueForward, { deferPointerUp: true });
  kindButtons.forEach(function (button) {
    bindActivation(button, function () { choosePlanKind(button.getAttribute("data-form-kind-option")); });
  });
  fillPlanKindPrices();
  syncPlanKind();

  function openReview() {
    var continueBounds = continueButton.getBoundingClientRect();
    var continueStyle = window.getComputedStyle(continueButton);
    var continueLabel = continueButton.querySelector(".form-page__continue-label");
    var transitionButton = {
      bounds: { left: continueBounds.left, top: continueBounds.top, width: continueBounds.width, height: continueBounds.height },
      borderRadius: continueStyle.borderRadius,
      background: continueStyle.background,
      backgroundColor: continueStyle.backgroundColor,
      color: continueStyle.color,
      fontFamily: continueStyle.fontFamily,
      fontSize: continueStyle.fontSize,
      fontWeight: continueStyle.fontWeight,
      label: continueLabel ? continueLabel.textContent : "Revisar dados"
    };
    isEditingReview = false;
    updateProgress("additional");
    updateContinueActions();
    updateBackButton(true);
    updateChosenPlan();
    var form = page.querySelector("[data-form-wizard]");
    page.dispatchEvent(new CustomEvent("hb:review-open", { bubbles: true, detail: {
      values: Object.fromEntries(new FormData(form)),
      plan: chosenPlanCard.querySelector(".form-plan-summary") && chosenPlanCard.querySelector(".form-plan-summary").cloneNode(true),
      transitionButton: transitionButton
    } }));
  }

  // "Editar" na revisão abre a etapa escolhida; Continuar e a seta voltam para a revisão.
  page.addEventListener("hb:review-edit", function (event) {
    var target = event.detail;
    if (!getStep(target)) return;
    if (target === "plan") target = "kind";
    if (target === "app" && !selectedPlanIncludesApp()) target = "kind";
    if (target === "birth" && !isCpfMode()) target = "personal";
    isEditingReview = true;
    showStepImmediately(target);
    var step = getStep(target);
    if (step && step.title) step.title.focus({ preventScroll: true });
  });

  // A seta da revisão volta para a última etapa, no fluxo normal.
  page.addEventListener("hb:review-back", function () {
    isEditingReview = false;
    showStepImmediately("additional");
  });

  function bindAdditionalRippleChoice(option, input) {
    if (!option || !input) return;
    option.addEventListener("click", function (event) {
      if (!input.checked) rememberAdditionalRipplePoint(option, event);
    });
    input.addEventListener("keydown", function (event) {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      if (!event.repeat) input.click();
    });
    input.addEventListener("change", updateAdditionalSelectionFeedback);
  }
  sourceOptions.forEach(function (option) {
    bindAdditionalRippleChoice(option, option.querySelector('input[type="radio"]'));
  });

  if (sourceOtherText) {
    sourceOtherText.addEventListener("input", updateAdditionalSelectionFeedback);
    sourceOtherText.addEventListener("blur", function () {
      sourceOtherText.__touched = true;
      refreshFieldError(sourceOtherText);
    });
  }
  bindAdditionalRippleChoice(contractCard, contractCheckbox);

  prepareTransitionText();
  bindWifiKeyboardViewport();
  updateChosenPlan();
  setPersonalDocumentMode("cpf");
  syncNoCepFields();
  syncAppAvailability();
  updateWifiConfigurationFeedback();
  updateProgress();
  updateBackButton(false);
  updateContactFeedback();
  updateAdditionalSelectionFeedback();
  updateContinueActions();
  bindActivation(startButton, startForm);
  bindActivation(backButton, goBack);

  window.addEventListener("pagehide", function () {
    if (interludeTimer !== null) {
      window.clearTimeout(interludeTimer);
      interludeTimer = null;
    }
    activeInterlude = null;
    page.classList.remove.apply(page.classList, INTERLUDE_PAGE_CLASSES);
    cancelAddressCepLookup();
    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
    }
    var hadStepTransition = activeStepTransition !== null || stepTransitionTimer !== null || stepTransitionFrame !== null;
    if (stepTransitionTimer !== null) {
      window.clearTimeout(stepTransitionTimer);
      stepTransitionTimer = null;
    }
    if (stepTransitionFrame !== null) {
      window.cancelAnimationFrame(stepTransitionFrame);
      stepTransitionFrame = null;
    }
    activeStepTransition = null;
    if (hadStepTransition) {
      clearStepTransitionClasses();
    }
  });
})();
