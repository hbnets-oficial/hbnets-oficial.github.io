(function () {
  var page = document.querySelector("[data-form-page]");
  if (!page) {
    return;
  }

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
  var contactTitle = page.querySelector("#form-contact-title");
  var additionalTitle = page.querySelector("#form-additional-title");
  var isEditingReview = false;
  var transition = page.querySelector("[data-form-transition]");
  var wifiTransition = page.querySelector("[data-form-wifi-transition]");
  var wifiTransitionPanel = page.querySelector('[data-form-step-panel="wifi-transition"]');
  var personalTransition = page.querySelector("[data-form-personal-transition]");
  var personalTransitionPanel = page.querySelector('[data-form-step-panel="personal-transition"]');
  var addressTransitionPanel = page.querySelector('[data-form-step-panel="address-transition"]');
  var addressTransition = page.querySelector("[data-form-address-transition]");
  var roomsPanel = page.querySelector('[data-form-step-panel="rooms"]');
  var roomsRange = page.querySelector("[data-form-rooms-range]");
  var roomsCount = page.querySelector("[data-form-rooms-count]");
  var addressPanel = page.querySelector('[data-form-step-panel="address"]');
  var contactTransitionPanel = page.querySelector('[data-form-step-panel="contact-transition"]');
  var contactTransition = page.querySelector("[data-form-contact-transition]");
  var contactPanel = page.querySelector('[data-form-step-panel="contact"]');
  var additionalTransitionPanel = page.querySelector('[data-form-step-panel="additional-transition"]');
  var additionalPanel = page.querySelector('[data-form-step-panel="additional"]');
  var backButton = page.querySelector("[data-form-back]");
  var progressTrack = page.querySelector("[data-form-progress-track]");
  var progressFill = page.querySelector("[data-form-progress-fill]");
  var displayedProgressPercentage = null;
  var stepLabel = page.querySelector("[data-form-step]");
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
  var recommendationCard = page.querySelector("[data-form-recommendation]");
  var recommendationHeading = page.querySelector(".form-page__recommendation-heading");
  var recommendationHeadingBeams = page.querySelector("[data-form-recommendation-beams]");
  var recommendationCopy = page.querySelector("[data-form-recommendation-copy]");
  var recommendationImpact = page.querySelector("[data-form-recommendation-impact]");
  var recommendationDetail = page.querySelector("[data-form-recommendation-detail]");
  var recommendationCards = page.querySelector("[data-form-recommendation-cards]");
  var recommendationSpeedDetail = page.querySelector("[data-form-recommendation-speed-detail]");
  var recommendationThirdTitle = page.querySelector("[data-form-recommendation-third-title]");
  var recommendationThirdDetail = page.querySelector("[data-form-recommendation-third-detail]");
  var recommendationThirdCard = recommendationCards && recommendationCards.querySelector(".form-page__recommendation-benefit-card--use");
  var recommendationThirdIcon = page.querySelector("[data-form-recommendation-third-icon]");
  var recommendationSpotlight = page.querySelector("[data-form-recommendation-spotlight]");
  var recommendationSpotlightSpeed = page.querySelector("[data-form-recommendation-spotlight-speed]");
  var recommendationCloseButton = page.querySelector("[data-form-recommendation-close]");
  var recommendedChoiceBadge = page.querySelector("[data-form-recommended-choice]");
  var recommendedChoiceCopy = page.querySelector("[data-form-recommended-choice-copy]");
  var selectRecommendedButton = page.querySelector("[data-form-select-recommended]");
  var chosenPlanCard = page.querySelector("[data-form-chosen-plan-card]");
  var deviceButtons = Array.prototype.slice.call(page.querySelectorAll("[data-form-device-option]"));
  var planButtons = Array.prototype.slice.call(page.querySelectorAll("[data-form-plan-option]"));
  var appOptions = Array.prototype.slice.call(page.querySelectorAll("[data-form-app-option]"));
  var dueDateButtons = Array.prototype.slice.call(page.querySelectorAll("[data-form-due-option]"));
  var deviceValue = page.querySelector("[data-form-device-value]");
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
  var wifiContinueButton = continueButton;
  var personalPartTwo = false;
  var personalPartAnimating = false;
  var personalFields = page.querySelector("[data-form-personal-fields]");
  var personalName = page.querySelector("[data-form-personal-name]");
  var personalCpf = page.querySelector("[data-form-personal-cpf]");
  var personalCnpj = page.querySelector("[data-form-personal-cnpj]");
  var personalRg = page.querySelector("[data-form-personal-rg]");
  var personalGender = page.querySelector("[data-form-personal-gender]");
  var personalBirthDate = page.querySelector("[data-form-personal-birth-date]");
  var personalBirthError = page.querySelector("[data-form-personal-birth-error]");
  var personalIcms = page.querySelector("[data-form-personal-icms]");
  var personalCpfField = page.querySelector("[data-form-personal-cpf-field]");
  var personalCnpjField = page.querySelector("[data-form-personal-cnpj-field]");
  var personalRgField = page.querySelector("[data-form-personal-rg-field]");
  var personalGenderField = page.querySelector("[data-form-personal-gender-field]");
  var personalBirthField = page.querySelector("[data-form-personal-birth-field]");
  var personalIcmsField = page.querySelector("[data-form-personal-icms-field]");
  var useCnpjButton = page.querySelector("[data-form-use-cnpj]");
  var useCpfButton = page.querySelector("[data-form-use-cpf]");
  var personalContinueButton = continueButton;
  var addressCep = page.querySelector("[data-form-address-cep]");
  var addressCepStatus = page.querySelector("[data-form-address-cep-status]");
  var addressNoCep = page.querySelector("[data-form-address-no-cep]");
  var addressStreet = page.querySelector("[data-form-address-street]");
  var addressNumber = page.querySelector("[data-form-address-number]");
  var addressComplement = page.querySelector("[data-form-address-complement]");
  var addressNoComplement = page.querySelector("[data-form-address-no-complement]");
  var addressReference = page.querySelector("[data-form-address-reference]");
  var addressRooms = page.querySelector("[data-form-address-rooms]");
  var addressContinueButton = continueButton;
  var contactPhone = page.querySelector("[data-form-contact-phone]");
  var contactPhoneError = page.querySelector("[data-form-contact-phone-error]");
  var contactEmail = page.querySelector("[data-form-contact-email]");
  var contactEmailError = page.querySelector("[data-form-contact-email-error]");
  var contactEmailValidationReady = false;
  var contactEmailValidationTimer = null;
  var contactEmailSuggestions = page.querySelector("[data-form-email-suggestions]");
  var contactPhoneExtraField = page.querySelector("[data-form-contact-phone-extra]");
  var contactPhoneExtra = page.querySelector("[data-form-contact-phone-additional]");
  var contactPhoneExtraError = page.querySelector("[data-form-contact-phone-additional-error]");
  var contactAddPhoneButton = page.querySelector("[data-form-contact-add-phone]");
  var contactRemovePhoneButton = page.querySelector("[data-form-contact-remove-phone]");
  var contactContinueButton = continueButton;
  var sourceOther = page.querySelector("[data-form-source-other]");
  var sourceOtherField = page.querySelector("[data-form-source-other-field]");
  var sourceOtherText = page.querySelector("[data-form-source-other-text]");
  var sourceOptions = Array.prototype.slice.call(page.querySelectorAll(".form-page__source-option"));
  var contractCheckbox = page.querySelector("[data-form-contract-checkbox]");
  var contractCard = page.querySelector("[data-form-contract-card]");
  var personalNameTouched = false;
  var personalCpfTouched = false;
  var personalCnpjTouched = false;
  var personalBirthTouched = false;
  var addressCepTouched = false;
  var addressRoomsTouched = false;
  var contactPhoneTouched = false;
  var contactPhoneExtraTouched = false;
  var addressCepLookupKey = "";
  var addressCepLookupRequest = 0;
  var addressCepController = null;
  var addressStreetTypingTimer = null;
  var addressTransitionTimer = null;
  var contactTransitionTimer = null;
  var additionalTransitionTimer = null;
  var wifiViewportBaseHeight = 0;
  var wifiViewportBaseWidth = Math.round(window.innerWidth || 0);
  var dueContinueButton = continueButton;
  var activeContinueAction = null;
  var pendingContinueExit = null;
  var stationaryContinueTargetAction = null;
  var planDeselectTimers = new WeakMap();
  var planContinueTransitionCleanup = null;
  var planContinueTransitionTimer = null;
  var hasStarted = false;
  var transitionTimer = null;
  // Tempo que cada tela intermediária ("Vamos configurar sua rede de internet!" etc.) fica visível.
  // Casa com a barrinha de progresso dessas telas (3s no CSS) e dá tempo de as letras terminarem
  // de aparecer e de uma pessoa sem pressa ler a frase. Vale também com movimento reduzido:
  // menos animação não significa menos tempo para ler.
  var INTERLUDE_HOLD_MS = 3000;
  var stepTransitionTimer = null;
  var stepTransitionFrame = null;
  var activeStepTransition = null;
  var wifiTransitionTimer = null;
  var personalTransitionTimer = null;
  var recommendationDismissed = false;
  var recommendationCloseTimer = null;
  var recommendationExitGhost = null;
  var recommendationUpgradeTimer = null;
  var activeRecommendationUpgrade = null;
  var recommendedChoiceRevealTimer = null;
  var delayRecommendedChoiceReveal = false;
  var recommendedChoiceAfterStepTransition = false;
  var recommendedChoiceSpaceReserved = false;
  var recommendedChoiceSpaceAnimation = null;
  var recommendationUpgradeInProgress = false;
  var recommendationUpgradeUsed = false;
  var recommendedPlans = {
    "1-3": "150",
    "4-6": "250",
    "7-9": "350",
    "10-plus": "650"
  };
  var planOrder = ["50", "150", "250", "350", "650"];
  var usesPlanCatalog = Boolean(page.querySelector(".form-plan-catalog"));
  var planDetails = {
    "50": { speed: "50", name: "Básico", price: 64.99 },
    "150": { speed: "150", name: "Básico+", price: 84.99 },
    "250": { speed: "250", name: "Home", price: 104.99 },
    "350": { speed: "350", name: "Ultra", price: 124.99 },
    "650": { speed: "650", name: "Máximo", price: 164.99 }
  };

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
      var price = card.querySelector(".hb-plan__price strong").textContent.trim();
      planDetails[button.getAttribute("data-value")] = { speed: button.dataset.planSpeed, name: card.dataset.formPlanName, price: Number(price.replace(".", "").replace(",", ".")) };
    });
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL"
    }).format(value);
  }

  function getPlanDetails(value) {
    return planDetails[value] || null;
  }

  function isWifi6RouterInclusion(text) {
    return /^roteador\s+wi-?fi\s*6\b/i.test(String(text || "").trim());
  }

  function planIncludesWifi6Router(value) {
    var planButton = planButtons.filter(function (button) {
      return button.getAttribute("data-value") === value;
    })[0];

    if (!planButton) {
      return false;
    }

    return Array.prototype.some.call(
      planButton.querySelectorAll(".form-page__plan-inclusion-item"),
      function (item) {
        return isWifi6RouterInclusion(item.textContent);
      }
    );
  }

  function getDeviceLabel(value) {
    return {
      "1-3": "1 a 3",
      "4-6": "4 a 6",
      "7-9": "7 a 9",
      "10-plus": "10 ou mais"
    }[value] || "a quantidade escolhida";
  }

  function getNextPlanValue(value) {
    var currentIndex = planOrder.indexOf(String(value));
    return currentIndex >= 0 && currentIndex < planOrder.length - 1
      ? planOrder[currentIndex + 1]
      : "";
  }

  function syncRecommendationButtonArt(targetValue) {
    if (!selectRecommendedButton) {
      return;
    }

    var currentArt = selectRecommendedButton.querySelector(".form-page__recommendation-plan-art");
    if (!targetValue) {
      selectRecommendedButton.style.removeProperty("--form-plan-glow");
      if (currentArt) {
        currentArt.remove();
      }
      return;
    }

    if (currentArt && currentArt.getAttribute("data-target-value") === targetValue) {
      return;
    }

    if (currentArt) {
      currentArt.remove();
    }

    var targetButton = planButtons.filter(function (button) {
      return button.getAttribute("data-value") === targetValue;
    })[0];
    var sourceArt = targetButton && targetButton.querySelector(".form-page__plan-art");
    if (!sourceArt) {
      return;
    }

    var planStyle = window.getComputedStyle(targetButton);
    var planGlow = planStyle.getPropertyValue("--form-plan-glow").trim();
    if (planGlow) {
      selectRecommendedButton.style.setProperty("--form-plan-glow", planGlow);
    }
    var art = sourceArt.cloneNode(true);
    art.classList.add(
      "form-page__recommendation-plan-art",
      "form-page__plan-option--" + targetValue,
      "hb-plan--" + targetValue
    );
    art.setAttribute("data-target-value", targetValue);
    art.setAttribute("aria-hidden", "true");
    for (var styleIndex = 0; styleIndex < planStyle.length; styleIndex += 1) {
      var propertyName = planStyle[styleIndex];
      if (propertyName.indexOf("--") === 0) {
        art.style.setProperty(propertyName, planStyle.getPropertyValue(propertyName));
      }
    }
    var artStyle = window.getComputedStyle(sourceArt);
    art.style.background = artStyle.background;
    art.style.boxShadow = artStyle.boxShadow;
    var ripple = selectRecommendedButton.querySelector(".form-page__recommendation-ripple");
    selectRecommendedButton.insertBefore(art, ripple || selectRecommendedButton.firstChild);
  }

  function syncRecommendationHeadingBeams(targetValue) {
    if (!recommendationHeading || !recommendationHeadingBeams) {
      return;
    }

    var themeValues = ["50", "150", "250", "350", "650"];
    themeValues.forEach(function (value) {
      recommendationHeading.classList.remove("hb-plan--" + value);
    });

    if (!targetValue) {
      recommendationHeadingBeams.replaceChildren();
      recommendationHeading.style.removeProperty("--plan-banner-start");
      recommendationHeading.style.removeProperty("--plan-banner-end");
      return;
    }

    var targetButton = planButtons.filter(function (button) {
      return button.getAttribute("data-value") === targetValue;
    })[0];
    var targetButtonStyle = targetButton ? window.getComputedStyle(targetButton) : null;
    var planBannerStart = targetButtonStyle
      ? targetButtonStyle.getPropertyValue("--plan-banner-start").trim()
      : "";
    var planBannerEnd = targetButtonStyle
      ? targetButtonStyle.getPropertyValue("--plan-banner-end").trim()
      : "";
    if (planBannerStart && planBannerEnd) {
      recommendationHeading.style.setProperty("--plan-banner-start", planBannerStart);
      recommendationHeading.style.setProperty("--plan-banner-end", planBannerEnd);
    }
    var sourceArt = targetButton && targetButton.querySelector(".form-page__plan-art");
    if (!sourceArt) {
      recommendationHeadingBeams.replaceChildren();
      recommendationHeading.style.removeProperty("--plan-banner-start");
      recommendationHeading.style.removeProperty("--plan-banner-end");
      return;
    }

    recommendationHeading.classList.add("hb-plan--" + targetValue);
    var currentArt = recommendationHeadingBeams.querySelector(".form-page__recommendation-heading-art");
    if (currentArt && currentArt.getAttribute("data-target-value") === targetValue) {
      return;
    }

    var headingArt = sourceArt.cloneNode(true);
    Array.prototype.forEach.call(
      headingArt.querySelectorAll(".hb-plan__beams, .hb-plan__beam"),
      function (beamLayer) {
        beamLayer.remove();
      }
    );
    headingArt.classList.add(
      "form-page__recommendation-heading-art",
      "form-page__plan-option--" + targetValue,
      "hb-plan--" + targetValue
    );
    headingArt.setAttribute("data-target-value", targetValue);
    headingArt.setAttribute("aria-hidden", "true");
    for (var styleIndex = 0; styleIndex < targetButtonStyle.length; styleIndex += 1) {
      var propertyName = targetButtonStyle[styleIndex];
      if (propertyName.indexOf("--") === 0) {
        headingArt.style.setProperty(propertyName, targetButtonStyle.getPropertyValue(propertyName));
      }
    }
    var headingArtStyle = window.getComputedStyle(sourceArt);
    headingArt.style.background = headingArtStyle.background;
    headingArt.style.boxShadow = headingArtStyle.boxShadow;
    recommendationHeadingBeams.replaceChildren(headingArt);
  }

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
        addSummaryRow("Streaming", chosenApp.value === "Globoplay" ? "Globoplay: Plano Premium" : chosenApp.value === "Universal+" ? "UNIVERSAL+" : chosenApp.value === "Disney+" ? "Disney+ Premium" : chosenApp.value, [chosenApp.closest(".form-page__app-option").querySelector("img")]);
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
    if (!chosenPlanCard) {
      return;
    }

    chosenPlanCard.replaceChildren();

    var selectedValue = planValue && planValue.value;
    var selectedButton = planButtons.filter(function (button) {
      return button.getAttribute("data-value") === selectedValue;
    })[0];
    var details = getPlanDetails(selectedValue);

    if (!selectedButton || !details) {
      return;
    }

    var previewButton = selectedButton.cloneNode(true);
    previewButton.removeAttribute("data-form-plan-option");
    previewButton.classList.remove("is-rippling");
    Array.prototype.forEach.call(
      previewButton.querySelectorAll(".form-page__plan-ripple.is-rippling"),
      function (ripple) {
        ripple.remove();
      }
    );
    previewButton.classList.add("is-static");
    var recommendedPlan = recommendedPlans[deviceValue && deviceValue.value] || "250";
    var isRecommended = selectedValue === recommendedPlan;
    previewButton.classList.toggle("is-recommended", isRecommended);
    var previewBadges = previewButton.querySelector(".form-page__plan-badges");
    var previewRecommendationBadge = previewButton.querySelector("[data-form-recommendation-badge]");
    var previewSelectedLabel = previewButton.querySelector(".form-page__selected-label");
    if (previewRecommendationBadge) {
      previewRecommendationBadge.setAttribute("aria-hidden", String(!isRecommended));
      if (!isRecommended) {
        previewRecommendationBadge.remove();
      }
    }
    if (previewSelectedLabel) {
      previewSelectedLabel.remove();
    }
    if (previewBadges && !previewBadges.children.length) {
      previewBadges.remove();
    }
    previewButton.disabled = true;
    previewButton.tabIndex = -1;
    previewButton.setAttribute("aria-disabled", "true");
    previewButton.setAttribute("aria-pressed", "true");
    previewButton.setAttribute("aria-label", "Plano escolhido: " + details.speed + " Mega");
    chosenPlanCard.appendChild(previewButton);
  }

  function createRecommendationPrice(text) {
    var price = document.createElement("strong");
    price.className = "form-page__recommendation-price";
    price.textContent = text;
    return price;
  }

  function clearRecommendedChoiceSpaceAnimation() {
    if (recommendedChoiceSpaceAnimation) {
      recommendedChoiceSpaceAnimation.cancel();
      recommendedChoiceSpaceAnimation = null;
    }
  }

  function updateRecommendationCard() {
    if (usesPlanCatalog) {
      if (recommendationCard) { recommendationCard.hidden = true; recommendationCard.setAttribute("aria-hidden", "true"); }
      if (recommendedChoiceBadge) { recommendedChoiceBadge.hidden = true; recommendedChoiceBadge.setAttribute("aria-hidden", "true"); }
      return;
    }
    if (!recommendationCard || !planValue || !planList) {
      return;
    }

    var selectedPlan = planValue.value;
    var recommendedPlan = recommendedPlans[deviceValue && deviceValue.value] || "250";
    var recommendedDetails = getPlanDetails(recommendedPlan);
    var selectedDetails = getPlanDetails(selectedPlan);
    var isEntryPlanWithoutRecommendation = Boolean(
      deviceValue
      && deviceValue.value === "1-3"
      && selectedPlan === "50"
    );
    var upgradeTargetValue = selectedDetails
      && Number(selectedPlan) < Number(recommendedPlan)
      && !recommendationUpgradeUsed
      && !isEntryPlanWithoutRecommendation
      ? getNextPlanValue(selectedPlan)
      : "";
    var upgradeTargetDetails = getPlanDetails(upgradeTargetValue);
    var selectedPlanButton = planButtons.filter(function (button) {
      return button.getAttribute("data-value") === selectedPlan;
    })[0];
    var recommendationThemeButton = upgradeTargetValue
      ? planButtons.filter(function (button) {
        return button.getAttribute("data-value") === upgradeTargetValue;
      })[0]
      : selectedPlanButton;
    var recommendationThemeStyle = recommendationThemeButton ? window.getComputedStyle(recommendationThemeButton) : null;
    var recommendationThemeAccent = recommendationThemeStyle
      ? recommendationThemeStyle.getPropertyValue("--form-plan-accent").trim()
      : "";
    var selectedPlanStyle = selectedPlanButton ? window.getComputedStyle(selectedPlanButton) : null;
    var selectedPlanAccent = selectedPlanStyle
      ? selectedPlanStyle.getPropertyValue("--form-plan-accent").trim()
      : "";
    var isDueDateStep = page.classList.contains("is-due-date");
    var shouldShow = Boolean(
      isDueDateStep
      && planList.classList.contains("has-selection")
      && selectedDetails
      && recommendedDetails
      && upgradeTargetDetails
      && !recommendationDismissed
      && !recommendationUpgradeUsed
      && !recommendationUpgradeInProgress
    );
    var wasRecommendedChoiceUnavailable = recommendedChoiceBadge && (
      recommendedChoiceBadge.hidden
      || recommendedChoiceBadge.getAttribute("aria-hidden") === "true"
    );
    var shouldShowRecommendedChoice = Boolean(
      isDueDateStep
      && planList.classList.contains("has-selection")
      && selectedDetails
      && recommendedDetails
      && selectedPlan === recommendedPlan
    );
    var isDismissedInCurrentStep = Boolean(
      isDueDateStep
      && planList.classList.contains("has-selection")
      && selectedDetails
      && recommendedDetails
      && Number(selectedPlan) < Number(recommendedPlan)
      && !recommendationUpgradeUsed
      && !isEntryPlanWithoutRecommendation
      && recommendationDismissed
      && recommendationCard.classList.contains("is-closing")
    );

    if (recommendationThemeAccent) {
      recommendationCard.style.setProperty("--form-recommendation-accent", recommendationThemeAccent);
      recommendationCard.style.setProperty(
        "--form-recommendation-surface",
        "color-mix(in srgb, " + recommendationThemeAccent + " 7%, #ffffff)"
      );
    }
    if (selectedPlanAccent) {
      recommendationCard.style.setProperty("--form-recommendation-selected-plan-accent", selectedPlanAccent);
    } else {
      recommendationCard.style.removeProperty("--form-recommendation-selected-plan-accent");
    }
    syncRecommendationHeadingBeams(upgradeTargetValue);
    recommendationCard.style.setProperty("--form-recommendation-text", "#303640");
    recommendationCard.style.setProperty("--form-recommendation-warning", "#303640");
    recommendationCard.style.setProperty("--form-recommendation-benefit", "#438c12");
    recommendationCard.style.setProperty("--form-recommendation-detail", "#303640");

    if (!isDueDateStep) {
      recommendationDismissed = false;
      delayRecommendedChoiceReveal = false;
      recommendedChoiceAfterStepTransition = false;
      recommendedChoiceSpaceReserved = false;
      recommendationUpgradeInProgress = false;
      if (recommendedChoiceRevealTimer !== null) {
        window.clearTimeout(recommendedChoiceRevealTimer);
        recommendedChoiceRevealTimer = null;
      }
      if (recommendationCloseTimer !== null) {
        window.clearTimeout(recommendationCloseTimer);
        recommendationCloseTimer = null;
      }
      if (recommendationExitGhost) {
        recommendationExitGhost.remove();
        recommendationExitGhost = null;
      }
      recommendationCard.style.maxHeight = "";
      recommendationCard.style.height = "";
      recommendationCard.classList.remove("is-closing", "is-collapsed");
    }

    recommendationCard.classList.toggle("is-visible", shouldShow || isDismissedInCurrentStep);
    recommendationCard.classList.toggle("is-upgrade", Boolean(upgradeTargetDetails));
    recommendationCard.classList.remove("is-downgrade");
    recommendationCard.setAttribute("aria-hidden", String(!shouldShow));
    recommendationCard.inert = !shouldShow;
    if (recommendedChoiceBadge) {
      var chosenPlanOption = chosenPlanCard && chosenPlanCard.querySelector(".form-page__plan-option");
      var chosenPlanAccent = chosenPlanOption
        ? window.getComputedStyle(chosenPlanOption).getPropertyValue("--form-plan-accent").trim()
        : "";
      if (chosenPlanAccent) {
        recommendedChoiceBadge.style.setProperty("--payment-note-wave-color", chosenPlanAccent);
      }
      if (recommendedChoiceCopy && selectedDetails && recommendedDetails) {
        var choiceCopy = "Boa escolha! Esse é o plano recomendado.";
        if (recommendedChoiceCopy.textContent !== choiceCopy) {
          recommendedChoiceCopy.textContent = choiceCopy;
        }
      }

      if (!shouldShowRecommendedChoice) {
        delayRecommendedChoiceReveal = false;
        recommendedChoiceAfterStepTransition = false;
        if (recommendedChoiceRevealTimer !== null) {
          window.clearTimeout(recommendedChoiceRevealTimer);
          recommendedChoiceRevealTimer = null;
        }
        var keepChoiceSpace = isDueDateStep
          && recommendationUpgradeInProgress
          && recommendedChoiceSpaceReserved;
        recommendedChoiceBadge.hidden = !keepChoiceSpace;
        recommendedChoiceBadge.classList.toggle("is-feedback-reserved", keepChoiceSpace);
        if (!keepChoiceSpace) {
          recommendedChoiceSpaceReserved = false;
          clearRecommendedChoiceSpaceAnimation();
        }
        recommendedChoiceBadge.setAttribute("aria-hidden", "true");
      } else if (recommendedChoiceAfterStepTransition) {
        recommendedChoiceSpaceReserved = true;
        recommendedChoiceBadge.hidden = false;
        recommendedChoiceBadge.classList.add("is-feedback-reserved");
        recommendedChoiceBadge.setAttribute("aria-hidden", "true");
      } else if (recommendedChoiceRevealTimer !== null) {
        recommendedChoiceBadge.hidden = false;
        recommendedChoiceBadge.classList.add("is-feedback-reserved");
        recommendedChoiceBadge.setAttribute("aria-hidden", "true");
      } else if (delayRecommendedChoiceReveal) {
        delayRecommendedChoiceReveal = false;
        recommendedChoiceSpaceReserved = true;
        recommendedChoiceBadge.hidden = false;
        recommendedChoiceBadge.classList.add("is-feedback-reserved");
        recommendedChoiceBadge.setAttribute("aria-hidden", "true");
        recommendedChoiceRevealTimer = window.setTimeout(function () {
          recommendedChoiceRevealTimer = null;
          var currentRecommendedPlan = recommendedPlans[deviceValue && deviceValue.value] || "250";
          if (
            !page.classList.contains("is-due-date")
            || !planList.classList.contains("has-selection")
            || !planValue
            || planValue.value !== currentRecommendedPlan
          ) {
            recommendedChoiceSpaceReserved = false;
            recommendedChoiceBadge.hidden = true;
            recommendedChoiceBadge.classList.remove("is-feedback-reserved");
            clearRecommendedChoiceSpaceAnimation();
            recommendedChoiceBadge.setAttribute("aria-hidden", "true");
            return;
          }
          recommendedChoiceSpaceReserved = false;
          recommendedChoiceBadge.hidden = false;
          recommendedChoiceBadge.classList.remove("is-feedback-reserved");
          clearRecommendedChoiceSpaceAnimation();
          recommendedChoiceBadge.setAttribute("aria-hidden", "false");
          window.dispatchEvent(new CustomEvent("hb:form-recommended-choice"));
        }, 500);
      } else {
        recommendedChoiceSpaceReserved = false;
        recommendedChoiceBadge.hidden = false;
        recommendedChoiceBadge.classList.remove("is-feedback-reserved");
        clearRecommendedChoiceSpaceAnimation();
        recommendedChoiceBadge.setAttribute("aria-hidden", "false");
        if (wasRecommendedChoiceUnavailable) {
          window.dispatchEvent(new CustomEvent("hb:form-recommended-choice"));
        }
      }
    }

    if (selectedDetails && upgradeTargetDetails && recommendationCopy) {
      var priceDifference = upgradeTargetDetails.price - selectedDetails.price;
      var speedDifference = Number(upgradeTargetDetails.speed) - Number(selectedDetails.speed);
      var addsWifi6Router = !planIncludesWifi6Router(selectedPlan)
        && planIncludesWifi6Router(upgradeTargetValue);
      if (recommendationCards) {
        recommendationCards.classList.toggle("has-router-bonus", addsWifi6Router);
        recommendationCards.classList.toggle("has-speed-only", !addsWifi6Router);
      }
      if (recommendationThirdCard) {
        recommendationThirdCard.hidden = !addsWifi6Router;
      }
      var deviceLabel = getDeviceLabel(deviceValue && deviceValue.value);
      var selectedPlanEmphasis = document.createElement("strong");
      selectedPlanEmphasis.className = "form-page__recommendation-copy-emphasis";
      selectedPlanEmphasis.textContent = selectedDetails.speed + " Mega";
      recommendationCopy.replaceChildren(
        document.createTextNode("Com " + deviceLabel + " aparelhos usando a internet ao mesmo tempo, o plano de "),
        selectedPlanEmphasis,
        document.createTextNode(" pode não te atender tão bem.")
      );
      if (recommendationImpact) {
        recommendationImpact.textContent = "Mais " + speedDifference + " Mega";
      }
      if (recommendationCards) recommendationCards.hidden = false;
      if (recommendationSpotlight) recommendationSpotlight.hidden = true;
      if (recommendationSpeedDetail) {
        recommendationSpeedDetail.textContent = "Mais agilidade para abrir páginas e baixar arquivos.";
      }
      if (recommendationThirdTitle && recommendationThirdDetail) {
        if (addsWifi6Router) {
          var wifi6Emphasis = document.createElement("span");
          wifi6Emphasis.className = "form-page__recommendation-wifi6-emphasis";
          wifi6Emphasis.textContent = "WiFi 6";
          recommendationThirdTitle.replaceChildren(
            document.createTextNode("Roteador "),
            wifi6Emphasis,
            document.createTextNode(" incluso")
          );
        } else {
          recommendationThirdTitle.textContent = "Mais espaço para sua rotina";
        }
        recommendationThirdDetail.textContent = addsWifi6Router
          ? "Roteador mais potente para você na sua casa com Wi-Fi 6."
          : "Mais margem para vídeos, trabalho e chamadas ao mesmo tempo.";
      }
      if (recommendationThirdIcon) {
        recommendationThirdIcon.classList.toggle("is-router", addsWifi6Router);
      }
      if (recommendationSpotlightSpeed) {
        recommendationSpotlightSpeed.textContent = "+ " + speedDifference + " Mega";
      }
      if (recommendationDetail) {
        recommendationDetail.replaceChildren(
          document.createTextNode("por apenas "),
          createRecommendationPrice(formatPrice(priceDifference)),
          document.createTextNode(" a mais por mês, você tem:")
        );
      }
    }

    if (selectRecommendedButton) {
      selectRecommendedButton.setAttribute("data-recommended-value", upgradeTargetValue);
      var buttonLabel = selectRecommendedButton.querySelector(".form-page__recommendation-button-label");
      if (buttonLabel && upgradeTargetDetails) {
        buttonLabel.textContent = "Melhorar para " + upgradeTargetDetails.speed + " Mega";
      }
      syncRecommendationButtonArt(upgradeTargetValue);
    }
  }

  function animateWifiRuleVisibility(rule, completed) {
    if (rule.completionAnimation) rule.completionAnimation.cancel();
    rule.completionAnimation = null;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { rule.hidden = completed; return; }
    if (!completed) {
      var wasHidden = rule.hidden;
      rule.hidden = false;
      if (wasHidden) rule.animate([{ opacity: 0, transform: "scale(.88)" }, { opacity: 1, transform: "scale(1)" }], { duration: 220, easing: "cubic-bezier(.22,1,.36,1)" });
      return;
    }
    if (rule.hidden) return;
    var animation = rule.animate([
      { offset: 0, opacity: 1, transform: "scale(1)" },
      { offset: .35, opacity: 1, transform: "scale(1.045)" },
      { offset: 1, opacity: 0, transform: "scale(.82)" }
    ], { duration: 260, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" });
    rule.completionAnimation = animation;
    animation.onfinish = function () {
      var siblings = wifiPasswordRules.filter(function (item) { return !item.hidden && !item.classList.contains("is-met") && item !== rule; });
      var tops = siblings.map(function (item) { return item.getBoundingClientRect().top; });
      rule.hidden = rule.classList.contains("is-met");
      animation.cancel();
      rule.completionAnimation = null;
      siblings.forEach(function (item, index) {
        var delta = tops[index] - item.getBoundingClientRect().top;
        if (delta) item.animate([{ transform: "translateY(" + delta + "px)" }, { transform: "translateY(0)" }], { duration: 230, easing: "cubic-bezier(.22,1,.36,1)" });
      });
    };
  }

  function updateWifiConfigurationFeedback() {
    var ssid = wifiSsid ? wifiSsid.value.trim() : "";
    var ssidLength = wifiSsid ? wifiSsid.value.length : 0;
    var isSsidValid = ssid.length >= 3 && ssidLength <= 32;

    if (wifiSsidCount) {
      wifiSsidCount.textContent = ssidLength + " / 32";
    }
    if (wifiSsidRule) {
      wifiSsidRule.classList.toggle("is-met", isSsidValid);
    }
    if (wifiSsid) {
      if (ssid && !isSsidValid) {
        wifiSsid.setAttribute("aria-invalid", "true");
      } else {
        wifiSsid.removeAttribute("aria-invalid");
      }
    }

    var password = wifiPassword ? wifiPassword.value : "";
    var passwordLength = password.length;
    var rules = {
      length: passwordLength >= 8 && passwordLength <= 32,
      number: /\d/.test(password),
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password)
    };
    var strength = 0;

    if (wifiPasswordCount) {
      wifiPasswordCount.textContent = passwordLength + " / 32";
    }
    wifiPasswordRules.forEach(function (rule) {
      var isMet = Boolean(rules[rule.getAttribute("data-form-wifi-rule")]);
      rule.classList.toggle("is-met", isMet);
      if (rule.dataset.completed === undefined) {
        rule.hidden = isMet;
      } else if (rule.dataset.completed !== String(isMet)) {
        animateWifiRuleVisibility(rule, isMet);
      }
      rule.dataset.completed = String(isMet);
      if (isMet) {
        strength += 1;
      }
    });
    if (wifiPasswordStrength) {
      wifiPasswordStrength.style.width = (strength * 25) + "%";
    }
    if (wifiPasswordStrengthTrack) {
      wifiPasswordStrengthTrack.setAttribute("aria-valuenow", String(strength));
      wifiPasswordStrengthTrack.setAttribute(
        "aria-valuetext",
        strength === 0 ? "Ainda não preenchida" : strength < 2 ? "Fraca" : strength < 4 ? "Regular" : "Forte"
      );
      wifiPasswordStrengthTrack.classList.toggle("is-weak", strength > 0 && strength < 2);
      wifiPasswordStrengthTrack.classList.toggle("is-medium", strength >= 2 && strength < 4);
      wifiPasswordStrengthTrack.classList.toggle("is-strong", strength === 4);
    }
    if (wifiPassword) {
      if (password && strength < 4) {
        wifiPassword.setAttribute("aria-invalid", "true");
      } else {
        wifiPassword.removeAttribute("aria-invalid");
      }
    }

    updateWifiActions(isSsidValid && strength === 4);
  }

  function updateWifiActions(isValid) {
    updateContinueActions();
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

  function setPersonalDocumentMode(mode) {
    if (!personalFields) {
      return;
    }

    var isCnpj = mode === "cnpj";
    var contractDocument = page.querySelector("[data-form-contract-document]");
    if (contractDocument) contractDocument.textContent = isCnpj ? "CNPJ" : "CPF";
    personalPartTwo = false;
    personalFields.setAttribute("data-form-document-mode", isCnpj ? "cnpj" : "cpf");
    setPersonalFieldMode(personalCpfField, personalCpf, !isCnpj, true);
    setPersonalFieldMode(personalCnpjField, personalCnpj, isCnpj, true);
    setPersonalFieldMode(personalRgField, personalRg, !isCnpj, false);
    setPersonalFieldMode(personalGenderField, personalGender, !isCnpj, true);
    setPersonalFieldMode(personalBirthField, personalBirthDate, !isCnpj, true);
    setPersonalFieldMode(personalIcmsField, personalIcms, isCnpj, true);
    if (personalBirthError) {
      personalBirthError.hidden = true;
    }
    personalNameTouched = false;
    personalCpfTouched = false;
    personalCnpjTouched = false;
    personalBirthTouched = false;
    updatePersonalPartVisibility();
    updatePersonalDataFeedback();
  }

  function updatePersonalPartVisibility() {
    var isCnpj = personalFields.getAttribute("data-form-document-mode") === "cnpj";
    [personalName && personalName.closest(".form-page__personal-field"), personalCpfField, personalRgField].forEach(function (field) {
      if (field) field.hidden = personalPartTwo || (isCnpj && field !== personalName.closest(".form-page__personal-field"));
    });
    if (personalCnpjField) personalCnpjField.hidden = !isCnpj;
    if (personalIcmsField) personalIcmsField.hidden = !isCnpj;
    if (personalGenderField) personalGenderField.hidden = isCnpj || !personalPartTwo;
    if (personalBirthField) personalBirthField.hidden = isCnpj || !personalPartTwo;
    if (personalTitle) personalTitle.textContent = personalPartTwo ? "Nascimento e gênero" : "Dados pessoais";
  }

  function showPersonalPart(second) {
    if (personalPartAnimating) return;
    clearContinueStationaryNavigation();
    personalPartAnimating = true;
    updatePersonalActions();
    var direction = second ? 1 : -1;
    var duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180;
    var exit = personalFields.animate([{ transform: "translateX(0)" }, { transform: "translateX(" + (-direction * 100) + "vw)" }], { duration: duration, easing: "cubic-bezier(.4, 0, .7, 1)" });
    exit.onfinish = function () {
      personalPartTwo = second;
      updatePersonalPartVisibility();
      updateProgress(5, true);
      updatePersonalDataFeedback();
      resetFormScroll();
      var entry = personalFields.animate([{ transform: "translateX(" + (direction * 100) + "vw)" }, { transform: "translateX(0)" }], { duration: duration + (duration ? 100 : 0), easing: "cubic-bezier(.22, 1, .36, 1)" });
      entry.onfinish = function () { personalPartAnimating = false; updatePersonalDataFeedback(); if (personalTitle) personalTitle.focus({ preventScroll: true }); };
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
      return "Informe uma data válida.";
    }
    var today = new Date();
    var age = today.getFullYear() - birthDate.getFullYear();
    var birthdayHasPassed = today.getMonth() > birthDate.getMonth()
      || (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());
    if (!birthdayHasPassed) {
      age -= 1;
    }
    return age < 18 ? "Você precisa ter 18+ anos." : "";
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

  function updatePersonalDataFeedback() {
    if (!personalFields) {
      return;
    }

    var isCnpj = personalFields.getAttribute("data-form-document-mode") === "cnpj";
    if (personalName) {
      var normalizedName = personalName.value.trim().replace(/\s+/g, " ");
      var nameError = personalName.value && !normalizedName
        ? "Digite seu nome completo, com sobrenome, igual ao documento."
        : normalizedName && normalizedName.split(" ").length < 2
          ? "Digite seu nome completo, com sobrenome, igual ao documento."
          : "";
      personalName.setCustomValidity(nameError);
      if (personalNameTouched && nameError) {
        personalName.setAttribute("aria-invalid", "true");
      } else {
        personalName.removeAttribute("aria-invalid");
      }
    }
    var cpfDigits = personalCpf ? normalizeDigits(personalCpf.value) : "";
    var cnpjCharacters = personalCnpj ? normalizeCnpj(personalCnpj.value) : "";
    if (personalCpf) {
      var cpfError = !isCnpj && cpfDigits ? (cpfDigits.length !== 11 ? "Informe os 11 números do CPF." : !isValidCpf(cpfDigits) ? "CPF inválido. Confira os números digitados." : "") : "";
      personalCpf.setCustomValidity(cpfError);
      var showCpfError = Boolean(cpfError && (personalCpfTouched || cpfDigits.length === 11));
      var cpfErrorMessage = page.querySelector("[data-form-personal-cpf-error]");
      if (cpfErrorMessage) { cpfErrorMessage.textContent = cpfError; cpfErrorMessage.hidden = !showCpfError; }
      if (showCpfError) {
        personalCpf.setAttribute("aria-invalid", "true");
      } else {
        personalCpf.removeAttribute("aria-invalid");
      }
    }
    if (personalCnpj) {
      var cnpjError = isCnpj && cnpjCharacters && !/^[A-Z0-9]{12}\d{2}$/.test(cnpjCharacters)
        ? "Informe 12 letras ou números e os 2 dígitos finais do CNPJ."
        : "";
      personalCnpj.setCustomValidity(cnpjError);
      if (personalCnpjTouched && cnpjError) {
        personalCnpj.setAttribute("aria-invalid", "true");
      } else {
        personalCnpj.removeAttribute("aria-invalid");
      }
    }

    var birthError = isCnpj ? "" : getBirthDateError();
    if (personalBirthDate) {
      personalBirthDate.setCustomValidity(birthError);
      if (personalBirthTouched && birthError) {
        personalBirthDate.setAttribute("aria-invalid", "true");
      } else {
        personalBirthDate.removeAttribute("aria-invalid");
      }
    }
    if (personalBirthError) {
      personalBirthError.textContent = birthError;
      personalBirthError.hidden = !personalBirthTouched || !birthError;
    }

    updatePersonalActions();
  }

  function areRequiredFieldsValid(panel) {
    if (!panel) {
      return false;
    }
    return Array.prototype.every.call(
      panel.querySelectorAll("input[required], select[required], textarea[required]"),
      function (field) {
        return field.disabled || (field.checkValidity() && (field.tagName === "SELECT" || Boolean(field.value.trim())));
      }
    );
  }

  function updatePersonalActions() {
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

  function updateAddressFeedback() {
    if (!addressCep) {
      return;
    }

    var cepIsUnknown = Boolean(addressNoCep && addressNoCep.checked);
    var cepDigits = normalizeDigits(addressCep.value);
    addressCep.disabled = cepIsUnknown;
    addressCep.required = !cepIsUnknown;
    var cepError = !cepIsUnknown && cepDigits && cepDigits.length !== 8
      ? "Informe os 8 números do CEP."
      : "";
    addressCep.setCustomValidity(cepError);
    if (!cepIsUnknown && addressCepTouched && !addressCep.checkValidity()) {
      addressCep.setAttribute("aria-invalid", "true");
    } else {
      addressCep.removeAttribute("aria-invalid");
    }

    if (addressComplement) {
      var complementIsMissing = Boolean(addressNoComplement && addressNoComplement.checked);
      addressComplement.disabled = complementIsMissing;
      addressComplement.required = !complementIsMissing;
      addressComplement.removeAttribute("aria-invalid");
    }

    if (addressRooms) {
      var roomValue = normalizeDigits(addressRooms.value);
      var roomCount = Number(roomValue);
      var roomError = roomValue && (!Number.isInteger(roomCount) || roomCount < 1 || roomCount > 999)
        ? "Informe uma quantidade válida de cômodos."
        : "";
      addressRooms.setCustomValidity(roomError);
      if (addressRoomsTouched && !addressRooms.checkValidity()) {
        addressRooms.setAttribute("aria-invalid", "true");
      } else {
        addressRooms.removeAttribute("aria-invalid");
      }
    }

    updateAddressActions();
  }

  function updateAddressActions() {
    updateContinueActions();
  }

  function updateContactPhoneField(input, errorElement, isTouched) {
    if (!input) {
      return;
    }

    var digits = normalizeDigits(input.value);
    var phoneError = digits && digits.length !== 10 && digits.length !== 11
      ? "Informe DDD e um telefone com 10 ou 11 números."
      : "";
    input.setCustomValidity(phoneError);
    var showPhoneError = isTouched && document.activeElement !== input && Boolean(phoneError);
    if (showPhoneError) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
    if (errorElement) {
      errorElement.textContent = phoneError;
      errorElement.hidden = !showPhoneError;
    }
  }

  function updateContactFeedback() {
    updateContactPhoneField(contactPhone, contactPhoneError, contactPhoneTouched);
    updateContactPhoneField(contactPhoneExtra, contactPhoneExtraError, contactPhoneExtraTouched);
    if (contactEmail) {
      var emailError = contactEmail.value && !contactEmail.checkValidity()
        ? "Informe um email válido."
        : "";
      if (contactEmailError) {
        contactEmailError.textContent = emailError;
        contactEmailError.hidden = !contactEmailValidationReady || !emailError;
      }
      if (contactEmailValidationReady && emailError) {
        contactEmail.setAttribute("aria-invalid", "true");
      } else {
        contactEmail.removeAttribute("aria-invalid");
      }
    }

    updateContactActions();
  }

  function updateContactActions() {
    updateContinueActions();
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
      contactPhoneExtraTouched = false;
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
      setAddressLookupStatus("A consulta automática não está disponível. Preencha o nome da rua manualmente.", "error");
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
          setAddressLookupStatus("Não achamos seu CEP, preencha o endereço abaixo.", "error");
          return;
        }

        var streetName = typeof result.logradouro === "string" ? result.logradouro.trim() : "";
        if (!streetName) {
          setAddressLookupStatus("CEP localizado. Preencha o nome da rua manualmente.", "notice");
          return;
        }

        if (addressStreet.value.trim()) {
          setAddressLookupStatus("CEP localizado. Endereço preenchido preservado.", "success");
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
            setAddressLookupStatus("CEP localizado. Endereço preenchido preservado.", "success");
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
            setAddressLookupStatus("Rua localizada e preenchida.", "success");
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
            ? "A consulta demorou. Preencha o nome da rua manualmente ou tente novamente."
            : "Não foi possível consultar agora. Preencha o nome da rua manualmente ou tente novamente.",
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
    updateRecommendationCard();
    updateContinueActions();
  }

  function animatePlanContinueBeams(previousArt, continueArt, duration) {
    var layers = [];
    [previousArt, continueArt].forEach(function (art) {
      if (!art) {
        return;
      }
      Array.prototype.forEach.call(art.querySelectorAll(".hb-plan__beams"), function (layer) {
        layers.push(layer);
      });
    });

    if (!layers.length || !duration) {
      return function () {};
    }

    var animationStates = [];
    var animationStateByAnimation = new WeakMap();
    var layerSpeedBoosts = new WeakMap();
    var frame = null;
    var startTime = null;

    layers.forEach(function (layer) {
      layer.style.setProperty("--beam-speed-boost", "1");
      layerSpeedBoosts.set(layer, 1);
    });

    function updateAnimationRate(animation, rate) {
      if (animation.updatePlaybackRate) {
        animation.updatePlaybackRate(rate);
      } else {
        animation.playbackRate = rate;
      }
    }

    function updateLayerAnimations(layer, rate) {
      var initialLayerRate = layerSpeedBoosts.get(layer) || 1;
      Array.prototype.forEach.call(layer.querySelectorAll(".hb-plan__beam"), function (beam) {
        Array.prototype.forEach.call(beam.getAnimations(), function (animation) {
          if (animation.animationName !== "hb-plan-beam-flow") {
            return;
          }
          var state = animationStateByAnimation.get(animation);
          if (!state) {
            state = {
              animation: animation,
              initialLayerRate: initialLayerRate,
              initialPlaybackRate: animation.playbackRate || 1
            };
            animationStateByAnimation.set(animation, state);
            animationStates.push(state);
          }
          updateAnimationRate(
            animation,
            state.initialPlaybackRate * (rate / state.initialLayerRate)
          );
        });
      });
      layer.style.setProperty("--beam-speed-boost", rate.toFixed(3));
      layerSpeedBoosts.set(layer, rate);
    }

    function smoothStep(progress) {
      var boundedProgress = Math.max(0, Math.min(1, progress));
      return boundedProgress * boundedProgress * (3 - 2 * boundedProgress);
    }

    function advance(time) {
      if (startTime === null) {
        startTime = time;
      }
      var progress = Math.min(1, (time - startTime) / duration);
      var speedPulse = progress <= 0.5
        ? smoothStep(progress * 2)
        : 1 - smoothStep((progress - 0.5) * 2);
      var rate = 1 + speedPulse * 0.48;
      layers.forEach(function (layer) {
        updateLayerAnimations(layer, rate);
      });
      if (progress < 1) {
        frame = window.requestAnimationFrame(advance);
      } else {
        frame = null;
      }
    }

    frame = window.requestAnimationFrame(advance);

    return function () {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
      layers.forEach(function (layer) {
        updateLayerAnimations(layer, 1);
        layer.style.removeProperty("--beam-speed-boost");
      });
      animationStates.forEach(function (state) {
        updateAnimationRate(
          state.animation,
          state.initialPlaybackRate / state.initialLayerRate
        );
      });
    };
  }

  function updatePlanContinueAppearance(selectedButton) {
    if (usesPlanCatalog && selectedButton && continueButton) {
      var speed = selectedButton.dataset.planSpeed;
      if (continueButton.dataset.planSpeed === speed && continueButton.querySelector(".form-page__continue-plan-art")) return;
      Array.prototype.forEach.call(continueButton.querySelectorAll(".form-page__continue-plan-art"), function (art) { art.remove(); });
      ["50", "150", "250", "350", "650"].forEach(function (value) { continueButton.classList.remove("hb-plan--" + value); });
      var art = document.createElement("span");
      art.className = "form-page__continue-plan-art";
      art.style.background = selectedButton.__formPlanBackground;
      art.appendChild(selectedButton.__formPlanBeams.cloneNode(true));
      continueButton.prepend(art);
      continueButton.dataset.planSpeed = speed;
      continueButton.style.background = selectedButton.__formPlanBackground;
      continueButton.style.color = "#fff";
      continueButton.classList.add("is-plan-themed", "hb-plan--" + speed);
      return;
    }
    if (!continueActions || !selectedButton) {
      return;
    }

    var planContinueButton = continueActions.querySelector("[data-form-continue]");
    var planValue = selectedButton.getAttribute("data-value");
    var planArt = selectedButton.querySelector(".form-page__plan-art");
    if (!planContinueButton || !planArt || !planValue) {
      return;
    }

    if (planContinueTransitionCleanup) {
      planContinueTransitionCleanup();
      planContinueTransitionCleanup = null;
    }
    if (planContinueTransitionTimer !== null) {
      window.clearTimeout(planContinueTransitionTimer);
      planContinueTransitionTimer = null;
    }

    var previousPlanValue = ["50", "150", "250", "350", "650"].filter(function (value) {
      return planContinueButton.classList.contains("hb-plan--" + value);
    })[0];
    var transitionDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 680;
    var previousPlanButton = previousPlanValue
      ? planButtons.filter(function (button) {
        return button.getAttribute("data-value") === previousPlanValue;
      })[0]
      : null;
    var previousPlanArt = previousPlanButton
      ? previousPlanButton.querySelector(".form-page__plan-art")
      : null;
    var previousArt = null;
    Array.prototype.forEach.call(
      planContinueButton.querySelectorAll(".form-page__continue-plan-art"),
      function (art) {
        art.remove();
      }
    );

    if (previousPlanArt && transitionDuration) {
      previousArt = previousPlanArt.cloneNode(true);
      previousArt.classList.add(
        "form-page__continue-plan-art",
        "is-transitioning-from",
        "hb-plan--" + previousPlanValue,
        "form-page__plan-option--" + previousPlanValue
      );
      previousArt.setAttribute("aria-hidden", "true");
      previousArt.style.background = window.getComputedStyle(previousPlanArt).background;
      previousArt.style.boxShadow = window.getComputedStyle(previousPlanArt).boxShadow;
      planContinueButton.insertBefore(previousArt, planContinueButton.firstChild);
    }

    var continueArt = planArt.cloneNode(true);
    continueArt.classList.add("form-page__continue-plan-art");
    continueArt.setAttribute("aria-hidden", "true");
    continueArt.style.background = window.getComputedStyle(planArt).background;
    continueArt.style.boxShadow = window.getComputedStyle(planArt).boxShadow;
    if (previousArt) {
      continueArt.classList.add("is-transitioning-in");
    }
    planContinueButton.insertBefore(continueArt, planContinueButton.firstChild);

    ["50", "150", "250", "350", "650"].forEach(function (value) {
      planContinueButton.classList.remove("hb-plan--" + value);
      planContinueButton.classList.remove("form-page__plan-option--" + value);
    });
    planContinueButton.classList.add("is-plan-themed", "hb-plan--" + planValue);
    planContinueButton.classList.add("form-page__plan-option--" + planValue);

    if (previousArt && transitionDuration) {
      void continueArt.offsetWidth;
      window.requestAnimationFrame(function () {
        continueArt.classList.add("is-transitioning-active");
      });
      planContinueTransitionCleanup = animatePlanContinueBeams(
        previousArt,
        continueArt,
        transitionDuration
      );
      var activeTransitionCleanup = planContinueTransitionCleanup;
      planContinueTransitionTimer = window.setTimeout(function () {
        previousArt.remove();
        continueArt.classList.remove("is-transitioning-in", "is-transitioning-active");
        if (planContinueTransitionCleanup === activeTransitionCleanup) {
          activeTransitionCleanup();
          planContinueTransitionCleanup = null;
          planContinueTransitionTimer = null;
        }
      }, transitionDuration + 48);
    } else if (previousArt) {
      previousArt.remove();
    }
  }

  function clearPlanContinueAppearance() {
    if (!continueButton) {
      return;
    }

    if (planContinueTransitionCleanup) {
      planContinueTransitionCleanup();
      planContinueTransitionCleanup = null;
    }
    if (planContinueTransitionTimer !== null) {
      window.clearTimeout(planContinueTransitionTimer);
      planContinueTransitionTimer = null;
    }
    Array.prototype.forEach.call(
      continueButton.querySelectorAll(".form-page__continue-plan-art"),
      function (art) {
        art.remove();
      }
    );
    ["50", "150", "250", "350", "650"].forEach(function (value) {
      continueButton.classList.remove("hb-plan--" + value);
      continueButton.classList.remove("form-page__plan-option--" + value);
    });
    continueButton.classList.remove("is-plan-themed");
    continueButton.style.removeProperty("background");
    continueButton.style.removeProperty("color");
    delete continueButton.dataset.planSpeed;
  }

  function clearPlanDeselectAnimation(button) {
    if (!button) {
      return;
    }

    var timer = planDeselectTimers.get(button);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      planDeselectTimers.delete(button);
    }
    button.classList.remove("is-deselecting");
  }

  function animatePlanDeselection(button) {
    if (!button) {
      return;
    }

    var previousTimer = planDeselectTimers.get(button);
    if (previousTimer !== undefined) {
      window.clearTimeout(previousTimer);
    }
    button.classList.add("is-deselecting");
    var timer = window.setTimeout(function () {
      if (planDeselectTimers.get(button) !== timer) {
        return;
      }
      planDeselectTimers.delete(button);
      button.classList.remove("is-deselecting");
    }, 360);
    planDeselectTimers.set(button, timer);
  }

  function selectOption(buttons, selectedButton, hiddenInput, options) {
    var previousValue = hiddenInput && hiddenInput.value;
    var isPlanSelection = hiddenInput === planValue;
    var isDeselecting = Boolean(
      isPlanSelection &&
      selectedButton &&
      selectedButton.classList.contains("is-selected")
    );
    var previousSelectedPlan = isPlanSelection && !isDeselecting && selectedButton
      ? buttons.find(function (button) {
        return button !== selectedButton && button.classList.contains("is-selected");
      })
      : null;

    if (isPlanSelection && selectedButton) {
      clearPlanDeselectAnimation(selectedButton);
    }
    if (previousSelectedPlan && !usesPlanCatalog) {
      animatePlanDeselection(previousSelectedPlan);
    }

    if (isPlanSelection && usesPlanCatalog) {
      if (selectedCatalogButton) {
        selectedCatalogButton.classList.remove("is-selected");
        selectedCatalogButton.setAttribute("aria-pressed", "false");
        selectedCatalogButton.__formPlanCard.classList.remove("is-form-selected");
        selectedCatalogButton.__formPlanCard.setAttribute("aria-checked", "false");
      }
      selectedCatalogButton = isDeselecting ? null : selectedButton;
      if (selectedCatalogButton) {
        selectedCatalogButton.classList.add("is-selected");
        selectedCatalogButton.setAttribute("aria-pressed", "true");
        selectedCatalogButton.__formPlanCard.classList.add("is-form-selected");
        selectedCatalogButton.__formPlanCard.setAttribute("aria-checked", "true");
      }
    } else {
      buttons.forEach(function (button) {
        var isSelected = !isDeselecting && button === selectedButton;
        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
      });
    }

    if (hiddenInput && selectedButton) {
      hiddenInput.value = isDeselecting
        ? ""
        : selectedButton.getAttribute("data-value") || "";
    }

    if (isPlanSelection && previousValue !== hiddenInput.value && !page.classList.contains("is-due-date")) {
      recommendationUpgradeUsed = false;
    }

    if (hiddenInput === deviceValue && selectedButton) {
      var nextDeviceValue = selectedButton.getAttribute("data-value") || "";
      if (previousValue !== nextDeviceValue) {
        clearPlanSelection();
      }
      updateRecommendedPlan(nextDeviceValue);
    }

    if (isPlanSelection) {
      if (!isDeselecting && selectedButton) {
        updatePlanContinueAppearance(selectedButton);
      }
      if (planList) {
        planList.classList.toggle("has-selection", !isDeselecting);
      }
      if (continueActions) {
        updatePlanActions();
      }
      if ((!usesPlanCatalog || page.classList.contains("is-due-date")) && (!options || !options.preserveChosenPlan)) {
        updateChosenPlan();
      }
      updateRecommendationCard();
    }

    if (continueButton) {
      continueButton.disabled = !(deviceValue && deviceValue.value && planValue && planValue.value);
    }
  }

  function updateRecommendedPlan(deviceSelection) {
    if (usesPlanCatalog) return;
    var recommendedPlan = recommendedPlans[deviceSelection] || "250";

    planButtons.forEach(function (button) {
      var isRecommended = button.getAttribute("data-value") === recommendedPlan;
      var badge = button.querySelector("[data-form-recommendation-badge]");
      button.classList.toggle("is-recommended", isRecommended);
      if (badge) {
        badge.setAttribute("aria-hidden", String(!isRecommended));
      }
    });

    updateRecommendationCard();
  }

  function updateProgress(step, shouldBounce, canAdvance, nextPersonalPart) {
    var isCnpj = personalFields && personalFields.getAttribute("data-form-document-mode") === "cnpj";
    var totalSteps = isCnpj ? 9 : 10;
    var position = Number(step) || 1;
    if (position === 6.5) position = 7;
    else if (position >= 7) position += 1;
    if (!isCnpj && (position > 5 || (position === 5 && (nextPersonalPart === undefined ? personalPartTwo : nextPersonalPart)))) position += 1;
    if (!selectedPlanIncludesApp()) {
      totalSteps -= 1;
      if (position > 1) position -= 1;
    }
    var safeStep = Math.max(1, Math.min(totalSteps, position));
    var percentage = Math.round(100 * (1 - Math.pow(1 - safeStep / totalSteps, 1.7)));
    if (displayedProgressPercentage !== null && percentage > displayedProgressPercentage && !canAdvance) return;
    displayedProgressPercentage = percentage;

    if (progressFill) {
      progressFill.style.width = percentage + "%";
    }

    if (progressTrack) {
      var previousStep = Number(progressTrack.getAttribute("aria-valuenow")) || 1;
      progressTrack.setAttribute("aria-valuemax", String(totalSteps));
      progressTrack.setAttribute("aria-valuenow", String(safeStep));
      if (shouldBounce && safeStep !== previousStep) {
        progressTrack.classList.remove("is-filling", "is-unfilling");
        void progressTrack.offsetWidth;
        progressTrack.classList.add(safeStep > previousStep ? "is-filling" : "is-unfilling");
      }
    }

    if (stepLabel) {
      stepLabel.textContent = "Etapa " + safeStep + " de " + totalSteps;
    }
  }

  function updateDueActions() {
    updateContinueActions();
  }

  function updatePlanActions() {
    updateContinueActions();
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

  function getContinueActionForState() {
    var state = page.getAttribute("data-form-state");
    var actionsByState = {
      question: "plan",
      "question-ready": "plan",
      "app-selection": "app",
      "due-date": "due",
      "wifi-transition": "wifi",
      "wifi-configuration": "wifi",
      "personal-transition": "personal",
      "personal-details": "personal",
      "address-transition": "address",
      "address-details": "address",
      "rooms-details": "rooms",
      "contact-transition": "contact",
      "contact-details": "contact",
      "additional-details": "additional"
    };
    return actionsByState[state] || null;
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

  function isContinueActionValid(action) {
    if (action === "plan") {
      return Boolean(deviceValue && deviceValue.value && planValue && planValue.value);
    }
    if (action === "app") {
      return appOptions.some(function (option) {
        return option.checked;
      });
    }
    if (action === "due") {
      return Boolean(dueDateValue && dueDateValue.value);
    }
    if (action === "wifi") {
      var ssid = wifiSsid ? wifiSsid.value.trim() : "";
      var password = wifiPassword ? wifiPassword.value : "";
      return Boolean(
        ssid.length >= 3
        && ssid.length <= 32
        && password.length >= 8
        && password.length <= 32
        && /\d/.test(password)
        && /^[\x21-\x7E]+$/.test(password)
        && /[A-Z]/.test(password)
        && /[a-z]/.test(password)
      );
    }
    if (action === "personal") {
      if (personalPartAnimating) return false;
      var fields = personalPartTwo ? [personalGender, personalBirthDate] : personalFields.getAttribute("data-form-document-mode") === "cnpj" ? [personalName, personalCnpj, personalIcms] : [personalName, personalCpf];
      return fields.every(function (field) { return !field || field.disabled || (field.checkValidity() && Boolean(field.value.trim())); });
    }
    if (action === "rooms") return Boolean(addressRooms && addressRooms.value && addressRooms.checkValidity());
    if (action === "address") {
      return areRequiredFieldsValid(addressPanel);
    }
    if (action === "additional") {
      return areRequiredFieldsValid(additionalPanel);
    }
    if (action === "contact") {
      var emailIsValid = !contactEmail || !contactEmail.value || contactEmail.checkValidity();
      return areRequiredFieldsValid(contactPanel) && emailIsValid;
    }
    return false;
  }

  function showContinueErrors() {
    var action = activeContinueAction;
    var panel = page.querySelector('[data-form-step-panel="' + (action === "personal" ? "personal" : action) + '"]');
    if (!panel) return;
    panel.querySelectorAll('[data-continue-error]').forEach(function (node) { node.remove(); });
    var fields = Array.from(panel.querySelectorAll('input,select,textarea')).filter(function (field) { return !field.disabled && !field.closest('[hidden]') && (field.required || field.value); });
    if (action === "personal") fields = personalPartTwo ? [personalGender, personalBirthDate] : personalFields.getAttribute('data-form-document-mode') === 'cnpj' ? [personalName,personalCnpj,personalIcms] : [personalName,personalCpf];
    var invalid = fields.filter(function (field) { return field && (!field.checkValidity() || (field.required && (!field.value.trim() || (field.type === 'checkbox' && !field.checked)))); });
    if (action === 'wifi') {
      if (wifiSsid.value.trim().length < 3) invalid.push(wifiSsid);
      if (!/^(?=.*[0-9])(?=.*[A-Z])(?=.*[a-z])[\x21-\x7E]{8,32}$/.test(wifiPassword.value)) invalid.push(wifiPassword);
    }
    if (action === 'rooms' && !isContinueActionValid(action)) invalid = [roomsRange];
    var messages = { nome_completo:'Digite seu nome completo, com sobrenome, igual ao documento.', cpf:'Digite um CPF válido com 11 números.', cnpj:'Digite um CNPJ válido.', genero:'Escolha uma opção de gênero.', data_nascimento:getBirthDateError() || 'Digite sua data de nascimento completa.', wifi_ssid:'Digite um nome para sua rede com pelo menos 3 caracteres.', wifi_password:'Crie uma senha com pelo menos 8 caracteres, uma letra maiúscula, uma minúscula e um número.', cep:'Digite os 8 números do CEP ou marque que não sabe o CEP.', numero:'Digite o número da casa.', bairro:'Digite o bairro.', cidade_uf:'Digite a cidade e o estado. Ex.: São Paulo/SP.', rua:'Digite o nome da rua.', complemento:'Preencha o complemento ou marque que não tem complemento.', ponto_referencia:'Digite uma referência para ajudar o técnico a achar sua casa.', telefone_contato:'Digite o telefone com DDD.', telefone_adicional:'Digite o telefone adicional com DDD.', email:'Confira seu email. Ex.: nome@email.com.', aceite_contrato_comodato:'Marque a opção para confirmar o contrato.', origem_contato:'Escolha onde você conheceu a HBnets.' };
    var first;
    Array.from(new Set(invalid)).forEach(function (field) {
      var node = document.createElement('p');
      node.className = 'form-page__validation-error'; node.dataset.continueError = ''; node.setAttribute('role','alert');
      node.textContent = messages[field.name] || (action === 'rooms' ? 'Arraste a barra para informar quantos cômodos tem a casa.' : 'Preencha este campo para continuar.');
      var container = field.closest('.form-page__personal-field,.form-page__wifi-field,fieldset,.form-rooms') || field.parentElement;
      if (field === personalGender) {
        node.id = 'form-personal-gender-validation-error';
        if (genderTrigger) genderTrigger.setAttribute('aria-describedby', node.id);
      }
      container.appendChild(node); field.setAttribute('aria-invalid','true');
      if (!first) first = field === personalGender && genderTrigger ? genderTrigger : field;
    });
    if (!first) {
      var node = document.createElement('p'); node.dataset.continueError='';node.className='form-page__validation-error';node.setAttribute('role','alert');
      node.textContent = action === 'plan' ? 'Escolha um plano para continuar.' : action === 'app' ? 'Escolha um aplicativo para continuar.' : action === 'due' ? 'Escolha o dia de vencimento para continuar.' : 'Preencha os campos desta etapa para continuar.';
      panel.appendChild(node); first = node;
    }
    first.scrollIntoView({block:'center',behavior:'smooth'});
    if (first.focus && first.type !== 'hidden') first.focus({preventScroll:true});
  }
  page.addEventListener('input', function (event) {
    var container = event.target.closest('.form-page__personal-field,.form-page__wifi-field,fieldset,.form-rooms');
    if (container) container.querySelectorAll('[data-continue-error]').forEach(function (node) { node.remove(); });
  });

  function getNextContinueAction(action) {
    var nextActions = {
      plan: "app",
      app: "due",
      due: "wifi",
      wifi: "personal",
      personal: "address",
      address: "rooms",
      rooms: "contact"
    };
    return nextActions[action] || null;
  }

  function getPreviousContinueAction() {
    var previousActions = {
      "app-selection": "plan",
      "due-date": "app",
      "wifi-transition": "due",
      "wifi-configuration": "due",
      "personal-transition": "wifi",
      "personal-details": "wifi",
      "address-transition": "personal",
      "address-details": "personal",
      "rooms-details": "address",
      "contact-transition": "rooms",
      "contact-details": "rooms",
      "additional-transition": "contact",
      "additional-details": "contact"
    };
    return previousActions[page.getAttribute("data-form-state")] || null;
  }

  function isContinueDestinationSettled(action, state) {
    if (page.classList.contains("is-step-transitioning") || !isContinueActionValid(action)) {
      return false;
    }

    var settledStates = {
      plan: state === "question-ready" && !page.classList.contains("is-returning-to-plan"),
      app: state === "app-selection" && page.classList.contains("is-app-selection"),
      due: state === "due-date" && page.classList.contains("is-due-date") && !page.classList.contains("is-wifi-transitioning"),
      wifi: state === "wifi-configuration" && page.classList.contains("is-wifi-configuration") && !page.classList.contains("is-wifi-transitioning"),
      personal: state === "personal-details" && page.classList.contains("is-personal-details") && !page.classList.contains("is-personal-transitioning"),
      rooms: state === "rooms-details" && page.classList.contains("is-rooms-details"),
      additional: state === "additional-details" && page.classList.contains("is-additional-details"),
      address: state === "address-details" && page.classList.contains("is-address-details") && !page.classList.contains("is-address-transitioning"),
      contact: state === "contact-details" && page.classList.contains("is-contact-details")
        && !page.classList.contains("is-contact-transitioning")
        && !page.classList.contains("is-additional-transitioning")
        && !page.classList.contains("is-additional-details")
    };
    return Boolean(settledStates[action]);
  }

  function startContinueStationaryNavigation(targetAction) {
    if (
      !targetAction
      || !continueActions
      || !continueButton
      || !continueActions.classList.contains("is-visible")
      || continueActions.getAttribute("aria-hidden") === "true"
      || continueButton.disabled
      || !isContinueActionValid(activeContinueAction)
      || !isContinueActionValid(targetAction)
    ) {
      return false;
    }

    stationaryContinueTargetAction = targetAction;
    page.classList.add("is-continue-stationary");
    return true;
  }

  function clearContinueStationaryNavigation() {
    stationaryContinueTargetAction = null;
    page.classList.remove("is-continue-stationary");
  }

  function updateContinueActions() {
    if (!continueActions || !continueButton) {
      return;
    }

    var action = getContinueActionForState();
    var previousAction = activeContinueAction;
    var continueLabel = continueButton.querySelector(".form-page__continue-label");
    if (continueLabel) continueLabel.textContent = isEditingReview ? "Voltar à revisão" : action === "additional" ? "Revisar dados" : "Continuar";
    var isExiting = Boolean(
      pendingContinueExit
      && continueActions.classList.contains("is-descending-out")
    );
    activeContinueAction = action;
    if (!isExiting) {
      if (action) {
        continueActions.setAttribute("data-form-action", action);
      } else {
        continueActions.removeAttribute("data-form-action");
      }
    }

    if (action !== "plan" && !isExiting) {
      var hasPlanContinueAppearance = continueButton.classList.contains("is-plan-themed")
        || Boolean(continueButton.querySelector(".form-page__continue-plan-art"))
        || planContinueTransitionTimer !== null
        || Boolean(planContinueTransitionCleanup);
      if (previousAction === "plan" || hasPlanContinueAppearance) {
        clearPlanContinueAppearance();
      }
    }

    if (!pendingContinueExit || !continueActions.classList.contains("is-descending-out")) {
      applyContinueActionLayout(action);
    }

    if (action === "plan" && planValue && planValue.value && !continueButton.classList.contains("is-plan-themed")) {
      var selectedPlan = planButtons.find(function (button) {
        return button.getAttribute("data-value") === planValue.value;
      });
      if (selectedPlan) {
        updatePlanContinueAppearance(selectedPlan);
      }
    }

    var state = page.getAttribute("data-form-state");
    var isStepTransitioning = page.classList.contains("is-step-transitioning");
    var isVisible = Boolean(
      action
      && isContinueActionValid(action)
      && (
        (action === "plan" && ["question", "question-ready"].indexOf(state) !== -1
          && (!isStepTransitioning || page.classList.contains("is-returning-to-plan")))
        || (action === "app" && state === "app-selection"
          && !isStepTransitioning)
        || (action === "due" && state === "due-date"
          && !isStepTransitioning
          && !page.classList.contains("is-wifi-transitioning"))
        || (action === "wifi" && state === "wifi-configuration"
          && !isStepTransitioning
          && !page.classList.contains("is-wifi-transitioning"))
        || (action === "personal" && state === "personal-details"
          && !isStepTransitioning
          && !page.classList.contains("is-personal-transitioning"))
        || (action === "address" && state === "address-details"
          && !isStepTransitioning
          && !page.classList.contains("is-address-transitioning"))
        || (action === "rooms" && state === "rooms-details" && !isStepTransitioning)
        || (action === "additional" && state === "additional-details" && !isStepTransitioning)
        || (action === "contact" && state === "contact-details"
          && !isStepTransitioning
          && !page.classList.contains("is-contact-transitioning")
          && !page.classList.contains("is-additional-transitioning")
          && !page.classList.contains("is-additional-details"))
      )
    );
    if (stationaryContinueTargetAction && isContinueDestinationSettled(stationaryContinueTargetAction, state)) {
      clearContinueStationaryNavigation();
    }
    var keepContinueStationary = stationaryContinueTargetAction !== null;
    var addressFooterVisible = action === "address" && isVisible;
    var addressFooterWasVisible = page.classList.contains("is-address-continue-visible");
    page.classList.toggle("is-address-continue-visible", addressFooterVisible);
    continueActions.classList.toggle("is-visible", isVisible || isExiting || keepContinueStationary);
    var hiddenState = String(!isVisible && !keepContinueStationary);
    if (continueActions.getAttribute("aria-hidden") !== hiddenState) continueActions.setAttribute("aria-hidden", hiddenState);
    var inertState = !isVisible || isExiting || keepContinueStationary;
    if (continueActions.inert !== inertState) continueActions.inert = inertState;
    continueButton.disabled = keepContinueStationary ? false : (!isVisible || isExiting);
  }

  function clearPendingContinueExit() {
    if (!pendingContinueExit) {
      return;
    }

    window.clearTimeout(pendingContinueExit.cleanupTimer);
    window.clearTimeout(pendingContinueExit.pollTimer);
    if (pendingContinueExit.actionBar) {
      pendingContinueExit.actionBar.classList.remove("is-descending-out");
    }
    pendingContinueExit = null;
    if (continueActions) {
      applyContinueActionLayout(activeContinueAction);
    }
    updateContinueActions();
  }

  function finishContinueExitWhenHidden(state) {
    if (pendingContinueExit !== state) {
      return;
    }

    var hasAdvancedToNextAction = state.action !== activeContinueAction;
    var actionBarIsHidden = hasAdvancedToNextAction || !state.actionBar
      || state.actionBar.getAttribute("aria-hidden") === "true"
      || !state.actionBar.classList.contains("is-visible");

    if (actionBarIsHidden) {
      if (state.cleanupTimer === null) {
        var elapsed = Date.now() - state.startedAt;
        var remainingExitDuration = Math.max(0, state.exitDuration - elapsed);
        state.cleanupTimer = window.setTimeout(function () {
          if (pendingContinueExit === state) {
            clearPendingContinueExit();
          }
        }, remainingExitDuration);
      }
      return;
    }

    state.pollTimer = window.setTimeout(function () {
      finishContinueExitWhenHidden(state);
    }, 60);
  }

  function runNavigation(handler, event) {
    navigatingForm = true;
    try { handler(event); } finally { navigatingForm = false; }
  }

  function activateBoundButton(button, handler, event) {
    if (button === backButton) {
      clearPendingContinueExit();
    }

    if (!button.classList.contains("form-page__continue")) {
      runNavigation(handler, event);
      return;
    }

    var actionBar = button.closest(".form-page__action-bar");
    if (!actionBar) {
      runNavigation(handler, event);
      return;
    }

    if (!isContinueActionValid(activeContinueAction)) { showContinueErrors(); return; }
    var previousState = page.getAttribute("data-form-state");
    if (!pendingContinueExit && !page.classList.contains("is-step-transitioning") && isContinueActionValid(activeContinueAction)) {
      var identityNext = activeContinueAction === "personal" && !personalPartTwo && personalFields.getAttribute("data-form-document-mode") !== "cnpj";
      var nextProgressStep = { plan: selectedPlanIncludesApp() ? 2 : 3, app: 3, due: 4, wifi: 5, personal: identityNext ? 5 : 6, address: 6.5, rooms: 7, contact: 8 }[activeContinueAction];
      if (nextProgressStep) updateProgress(nextProgressStep, true, true, identityNext);
    }
    var prefersReducedMotion = window.matchMedia
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      runNavigation(handler, event);
      return;
    }

    if (pendingContinueExit) {
      return;
    }

    var planExitDuration = usesPlanCatalog ? 280 : (window.matchMedia("(min-width: 640px)").matches ? 780 : 500);
    var state = {
      actionBar: actionBar,
      cleanupTimer: null,
      exitDuration: planExitDuration,
      startedAt: Date.now(),
      action: activeContinueAction,
      pollTimer: null
    };
    pendingContinueExit = state;
    actionBar.classList.add("is-descending-out");

    runNavigation(handler, event);
    updateContinueActions();
    var transitionStarted = page.classList.contains("is-step-transitioning")
      || page.getAttribute("data-form-state") !== previousState;
    if (!transitionStarted) {
      clearPendingContinueExit();
      return;
    }

    finishContinueExitWhenHidden(state);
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

  function updateBackButton(isVisible) {
    if (!backButton) {
      return;
    }

    backButton.hidden = !isVisible;
    backButton.setAttribute("aria-hidden", String(!isVisible));
    backButton.tabIndex = isVisible ? 0 : -1;
    backButton.disabled = false;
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
      if (dueContinueButton) {
        dueContinueButton.disabled = true;
      }
      updateDueActions();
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
    if (dueContinueButton) {
      dueContinueButton.disabled = !(dueDateValue && dueDateValue.value);
    }
    updateDueActions();
  }

  deviceButtons.forEach(function (button) {
    bindActivation(button, function () {
      selectOption(deviceButtons, button, deviceValue);
      window.requestAnimationFrame(resetOuterFormScroll);
    });
  });

  if (usesPlanCatalog && planList) {
    planList.setAttribute("role", "radiogroup");
    planList.setAttribute("aria-label", "Planos disponíveis");
  }

  page.addEventListener("hb:combo-speed-change", function (event) {
    if (selectedCatalogButton && selectedCatalogButton.__formPlanCard.closest("[data-combo-speed-panel][hidden]")) {
      clearPlanSelection();
    }
  });

  planButtons.forEach(function (button) {
    bindActivation(button, function (event) {
      selectOption(planButtons, button, planValue);
      if (!usesPlanCatalog) setPlanRippleOrigin(button, event);
    });

    if (usesPlanCatalog) {
      var planCard = button.closest("[data-form-plan-card]");
      if (planCard) {
        planCard.setAttribute("role", "radio");
        planCard.setAttribute("aria-checked", "false");
        planCard.setAttribute("aria-label", "Selecionar " + planCard.dataset.formPlanName);
        planCard.tabIndex = 0;
        planCard.addEventListener("keydown", function (event) {
          if (event.target !== planCard || (event.key !== "Enter" && event.key !== " ")) return;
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
      personalNameTouched = true;
      updatePersonalDataFeedback();
    });
  }
  if (personalCpf) {
    personalCpf.addEventListener("blur", function () {
      personalCpfTouched = true;
      updatePersonalDataFeedback();
    });
  }
  if (personalCnpj) {
    personalCnpj.addEventListener("blur", function () {
      personalCnpjTouched = true;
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
    genderTrigger.setAttribute("aria-required", "true");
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
        personalGender.removeAttribute("aria-invalid");
        genderTrigger.removeAttribute("aria-invalid");
        genderTrigger.removeAttribute("aria-describedby");
        personalGenderField.querySelectorAll("[data-continue-error]").forEach(function (node) { node.remove(); });
        personalGender.dispatchEvent(new Event("change", { bubbles: true }));
        closeGenderMenu();
        genderTrigger.focus({ preventScroll: true });
      });
      genderMenu.appendChild(choice);
      return choice;
    });

    function syncGenderPicker() {
      var selectedOption = personalGender.selectedOptions[0];
      genderValue.textContent = personalGender.value && selectedOption ? selectedOption.textContent : "Selecione uma opção...";
      genderTrigger.classList.toggle("has-value", Boolean(personalGender.value));
      genderChoices.forEach(function (choice) {
        choice.setAttribute("aria-selected", String(choice.dataset.value === personalGender.value));
      });
      if (personalGender.hasAttribute("aria-invalid")) genderTrigger.setAttribute("aria-invalid", "true");
      else genderTrigger.removeAttribute("aria-invalid");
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
    personalBirthDate.addEventListener("focus", function () {
      personalBirthTouched = false;
      updatePersonalDataFeedback();
    });
    personalBirthDate.addEventListener("blur", function () {
      personalBirthTouched = true;
      updatePersonalDataFeedback();
    });
  }
  if (addressCep) {
    bindInputMask(addressCep, normalizeDigits, formatCep, /\d/, function () {
      updateAddressFeedback();
      handleAddressCepInput();
    });
    addressCep.addEventListener("blur", function () {
      addressCepTouched = true;
      updateAddressFeedback();
    });
  }
  if (addressNoCep) {
    addressNoCep.addEventListener("change", function () {
      if (addressNoCep.checked) {
        cancelAddressCepLookup();
        addressCepLookupKey = "";
        addressCep.value = "";
        addressCepTouched = false;
        setAddressLookupStatus("", "");
      }
      updateAddressFeedback();
      if (addressNoCep.checked && addressStreet) {
        addressStreet.focus({ preventScroll: true });
      }
    });
  }
  if (addressNoComplement) {
    addressNoComplement.addEventListener("change", updateAddressFeedback);
  }
  if (addressRooms) {
    bindInputMask(addressRooms, normalizeDigits, function (value) {
      return normalizeDigits(value).slice(0, 3);
    }, /\d/, updateAddressFeedback);
    addressRooms.addEventListener("blur", function () {
      addressRoomsTouched = true;
      updateAddressFeedback();
    });
  }
  [addressStreet, addressNumber, addressComplement, addressReference].forEach(function (field) {
    if (!field) {
      return;
    }
    field.addEventListener("blur", function () {
      if (!field.disabled && !field.checkValidity()) {
        field.setAttribute("aria-invalid", "true");
      } else {
        field.removeAttribute("aria-invalid");
      }
      updateAddressFeedback();
    });
    field.addEventListener("input", function () {
      if (field.hasAttribute("aria-invalid") && field.checkValidity()) {
        field.removeAttribute("aria-invalid");
      }
      updateAddressFeedback();
    });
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
      if (index === 0) {
        contactPhoneTouched = true;
      } else {
        contactPhoneExtraTouched = true;
      }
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
        button.setAttribute("aria-label", "Completar email com @" + domain);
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
      contactEmailValidationReady = false;
      updateEmailSuggestions();
      updateContactFeedback();
      contactEmailValidationTimer = window.setTimeout(function () {
        contactEmailValidationReady = true;
        updateContactFeedback();
      }, 1000);
    });
    contactEmail.addEventListener("blur", function () {
      window.clearTimeout(contactEmailValidationTimer);
      contactEmailValidationReady = true;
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

    [planPanel, appPanel, duePanel, wifiTransitionPanel, wifiPanel, personalTransitionPanel, personalPanel, addressTransitionPanel, addressPanel, roomsPanel, contactTransitionPanel, contactPanel, additionalTransitionPanel, additionalPanel].forEach(function (panel) {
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
    stepTransitionFrame = window.requestAnimationFrame(function () {
      stepTransitionFrame = null;
      if (activeStepTransition !== transition) {
        return;
      }
      stepContent.classList.add("is-transitioning-active");
      fromPanel.classList.add("is-transitioning-out-active");
      toPanel.classList.add("is-transitioning-in-active");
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
    });

    var transitionDuration = window.matchMedia("(min-width: 640px)").matches ? 360 : 320;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      transitionDuration = 0;
    }

    stepTransitionTimer = window.setTimeout(function () {
      completeStepChange(transition);
    }, transitionDuration + 20);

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

  function showAppSelectionStep() {
    var includesApp = selectedPlanIncludesApp();
    appOptions.forEach(function (option) {
      option.disabled = !includesApp;
      if (!includesApp) option.checked = false;
    });
    if (!includesApp) { showDueDateStep(); return; }
    if (!planValue || !planValue.value || !planPanel || !appPanel || stepTransitionTimer !== null) {
      return;
    }

    planPanel.inert = true;
    appPanel.inert = false;
    page.classList.add("is-step-transitioning", "is-app-selection");
    page.classList.remove("is-due-date", "is-wifi-configuration");
    page.setAttribute("data-form-state", "app-selection");
    if (question) {
      question.setAttribute("aria-labelledby", "form-app-title");
    }
    updateBackButton(true);
    updateAppActions();
    updateProgress(2, true);
    window.requestAnimationFrame(resetFormScroll);

    animateStepChange(planPanel, appPanel, "forward", function () {
      page.classList.remove("is-step-transitioning");
      updateAppActions();
      if (appTitle) {
        appTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });
  }

  function showDueDateStep() {
    var selectedApp = appOptions.some(function (option) {
      return option.checked;
    });
    if (!planValue || !planValue.value || (selectedPlanIncludesApp() && !selectedApp) || !appPanel || !duePanel || stepTransitionTimer !== null) {
      return;
    }

    var nextStepAlreadyAnswered = Boolean(dueDateValue && dueDateValue.value);
    if (nextStepAlreadyAnswered) {
      page.classList.add("is-continue-stationary");
    }

    recommendationDismissed = false;
    if (recommendationCloseTimer !== null) {
      window.clearTimeout(recommendationCloseTimer);
      recommendationCloseTimer = null;
    }
    if (recommendationExitGhost) {
      recommendationExitGhost.remove();
      recommendationExitGhost = null;
    }
    if (recommendationCard) {
      recommendationCard.style.maxHeight = "";
      recommendationCard.style.height = "";
      recommendationCard.classList.remove("is-closing", "is-collapsed");
    }
    var fromPanel = page.classList.contains("is-app-selection") ? appPanel : planPanel;
    if (duePanel) duePanel.inert = false;
    fromPanel.inert = true;
    page.classList.add("is-step-transitioning", "is-due-date");
    page.classList.remove("is-app-selection", "is-wifi-configuration");
    updateWifiActions(false);
    page.setAttribute("data-form-state", "due-date");
    if (question) {
      question.setAttribute("aria-labelledby", "form-due-title");
    }
    updateBackButton(true);
    var recommendedPlanForSelection = recommendedPlans[deviceValue && deviceValue.value] || "250";
    recommendedChoiceAfterStepTransition = Boolean(
      recommendedChoiceBadge
      && planList
      && planList.classList.contains("has-selection")
      && planValue
      && planValue.value === recommendedPlanForSelection
    );
    updateChosenPlan();
    updateRecommendationCard();
    if (!nextStepAlreadyAnswered) {
      updatePlanActions();
      updateDueActions();
    }
    updateProgress(3, true);
    window.requestAnimationFrame(resetFormScroll);

    animateStepChange(fromPanel, duePanel, "forward", function () {
      page.classList.remove("is-step-transitioning");
      if (recommendedChoiceAfterStepTransition) {
        recommendedChoiceAfterStepTransition = false;
        updateRecommendationCard();
      }
      if (nextStepAlreadyAnswered) {
        updatePlanActions();
        updateDueActions();
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () {
            page.classList.remove("is-continue-stationary");
          });
        });
      }
      if (dueTitle) {
        dueTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });
  }

  function showAppFromDueStep() {
    if (!selectedPlanIncludesApp()) { showPlanStep(); return; }
    if (stepTransitionTimer !== null || !duePanel || !appPanel) {
      return;
    }

    duePanel.inert = true;
    appPanel.inert = false;
    page.classList.add("is-step-transitioning", "is-app-selection");
    page.classList.remove("is-due-date", "is-wifi-configuration");
    page.setAttribute("data-form-state", "app-selection");
    if (question) {
      question.setAttribute("aria-labelledby", "form-app-title");
    }
    updateBackButton(true);
    updateProgress(2, true);
    updateAppActions();
    updatePlanActions();
    updateDueActions();
    window.requestAnimationFrame(resetFormScroll);

    animateStepChange(duePanel, appPanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      if (appTitle) {
        appTitle.focus({ preventScroll: true });
      }
      updateAppActions();
      resetFormScroll();
    });
  }

  function showWifiConfigurationStep() {
    if (!dueDateValue || !dueDateValue.value || wifiTransitionTimer !== null || stepTransitionTimer !== null) {
      return;
    }

    resetFormScroll();

    if (duePanel) {
      duePanel.inert = true;
    }
    if (wifiTransitionPanel) {
      wifiTransitionPanel.inert = false;
      wifiTransitionPanel.setAttribute("aria-hidden", "false");
    } else if (wifiTransition) {
      wifiTransition.setAttribute("aria-hidden", "false");
      wifiTransition.inert = false;
    }
    page.classList.add("is-step-transitioning", "is-wifi-transitioning");
    page.setAttribute("data-form-state", "wifi-transition");
    updateDueActions();

    var transitionStarted = animateStepChange(duePanel, wifiTransitionPanel, "forward", function () {
      page.setAttribute("data-form-state", "wifi-transition");
      if (wifiTransitionPanel) {
        wifiTransitionPanel.focus({ preventScroll: true });
      }

      wifiTransitionTimer = window.setTimeout(function () {
        wifiTransitionTimer = null;
        if (!page.classList.contains("is-wifi-transitioning")) {
          return;
        }

        page.classList.add("is-step-transitioning", "is-wifi-configuration");
        page.classList.remove("is-due-date");
        page.setAttribute("data-form-state", "wifi-configuration");
        if (question) {
          question.setAttribute("aria-labelledby", "form-wifi-title");
        }
        if (wifiTransitionPanel) {
          wifiTransitionPanel.inert = true;
        }
        if (wifiPanel) {
          wifiPanel.inert = false;
        }
        updateBackButton(true);
        if (backButton) {
          backButton.disabled = false;
        }
        updateDueActions();
        updatePlanActions();
        updateWifiActions(false);
        updateRecommendationCard();
        updateProgress(4, true);

        animateStepChange(wifiTransitionPanel, wifiPanel, "forward", function () {
          page.classList.remove("is-step-transitioning", "is-wifi-transitioning");
          if (wifiTransitionPanel) {
            wifiTransitionPanel.setAttribute("aria-hidden", "true");
            wifiTransitionPanel.inert = true;
          }
          if (wifiTitle) {
            wifiTitle.focus({ preventScroll: true });
          }
          updateWifiConfigurationFeedback();
          resetFormScroll();
        });
      }, INTERLUDE_HOLD_MS);
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-wifi-transitioning");
      if (duePanel) {
        duePanel.inert = false;
      }
      if (wifiTransitionPanel) {
        wifiTransitionPanel.setAttribute("aria-hidden", "true");
        wifiTransitionPanel.inert = true;
      }
      updateDueActions();
    }
  }

  function showPersonalDetailsStep() {
    if (
      !page.classList.contains("is-wifi-configuration")
      || !wifiContinueButton
      || wifiContinueButton.disabled
      || !wifiPanel
      || !personalTransitionPanel
      || !personalPanel
      || personalTransitionTimer !== null
      || stepTransitionTimer !== null
    ) {
      return;
    }

    resetFormScroll();
    page.classList.add("is-step-transitioning", "is-personal-transitioning");
    page.classList.remove("is-personal-transition-progress-running");
    page.setAttribute("data-form-state", "personal-transition");
    if (question) {
      question.setAttribute("aria-labelledby", "form-personal-transition-title");
    }
    wifiPanel.inert = true;
    personalTransitionPanel.inert = false;
    personalTransitionPanel.setAttribute("aria-hidden", "false");
    personalPanel.inert = true;
    updateWifiActions(false);
    updateDueActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(wifiPanel, personalTransitionPanel, "forward", function () {
      page.setAttribute("data-form-state", "personal-transition");
      personalTransitionPanel.focus({ preventScroll: true });
      page.classList.add("is-personal-transition-progress-running");

      personalTransitionTimer = window.setTimeout(function () {
        personalTransitionTimer = null;
        page.classList.remove("is-personal-transition-progress-running");
        if (!page.classList.contains("is-personal-transitioning")) {
          return;
        }

        page.classList.add("is-step-transitioning", "is-personal-details");
        page.classList.remove("is-wifi-configuration");
        page.setAttribute("data-form-state", "personal-details");
        if (question) {
          question.setAttribute("aria-labelledby", "form-personal-title");
        }
        personalTransitionPanel.inert = true;
        personalPanel.inert = false;
        updateProgress(5, true);
        updateWifiActions(false);
        updateDueActions();
        updatePlanActions();

        var personalStepStarted = animateStepChange(personalTransitionPanel, personalPanel, "forward", function () {
          page.classList.remove("is-step-transitioning", "is-personal-transitioning");
          personalTransitionPanel.setAttribute("aria-hidden", "true");
          personalTransitionPanel.inert = true;
          updatePersonalDataFeedback();
          if (personalTitle) {
            personalTitle.focus({ preventScroll: true });
          }
          resetFormScroll();
        });

        if (!personalStepStarted) {
          page.classList.remove("is-step-transitioning", "is-personal-details");
          page.classList.add("is-personal-transitioning");
          page.setAttribute("data-form-state", "personal-transition");
          if (question) {
            question.setAttribute("aria-labelledby", "form-personal-transition-title");
          }
          personalTransitionPanel.inert = false;
          personalPanel.inert = true;
        }
      }, INTERLUDE_HOLD_MS);
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-personal-transitioning");
      page.classList.remove("is-personal-transition-progress-running");
      page.setAttribute("data-form-state", "wifi-configuration");
      if (question) {
        question.setAttribute("aria-labelledby", "form-wifi-title");
      }
      wifiPanel.inert = false;
      personalTransitionPanel.setAttribute("aria-hidden", "true");
      personalTransitionPanel.inert = true;
      personalPanel.inert = true;
      updateWifiActions(true);
      updatePlanActions();
      updateDueActions();
    }
  }

  function showAddressStep() {
    if (
      !page.classList.contains("is-personal-details")
      || !personalContinueButton
      || personalContinueButton.disabled
      || !personalPanel
      || !addressTransitionPanel
      || !addressPanel
      || addressTransitionTimer !== null
      || stepTransitionTimer !== null
    ) {
      return;
    }

    resetFormScroll();
    page.classList.add("is-step-transitioning", "is-address-transitioning");
    page.classList.remove("is-address-transition-progress-running");
    page.setAttribute("data-form-state", "address-transition");
    if (question) {
      question.setAttribute("aria-labelledby", "form-address-transition-title");
    }
    personalPanel.inert = true;
    addressTransitionPanel.inert = false;
    addressTransitionPanel.setAttribute("aria-hidden", "false");
    addressPanel.inert = true;
    updatePersonalActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(personalPanel, addressTransitionPanel, "forward", function () {
      page.classList.remove("is-step-transitioning");
      if (!page.classList.contains("is-address-transitioning")) {
        return;
      }
      addressTransitionPanel.focus({ preventScroll: true });
      page.classList.add("is-address-transition-progress-running");

      addressTransitionTimer = window.setTimeout(function () {
        addressTransitionTimer = null;
        page.classList.remove("is-address-transition-progress-running");
        if (!page.classList.contains("is-address-transitioning")) {
          return;
        }

        page.classList.add("is-step-transitioning", "is-address-details");
        page.classList.remove("is-personal-details", "is-address-transitioning");
        page.setAttribute("data-form-state", "address-details");
        if (question) {
          question.setAttribute("aria-labelledby", "form-address-title");
        }
        addressTransitionPanel.inert = true;
        addressPanel.inert = false;
        updateProgress(6, true);
        updatePersonalActions();
        updatePlanActions();

        var addressStepStarted = animateStepChange(addressTransitionPanel, addressPanel, "forward", function () {
          page.classList.remove("is-step-transitioning");
          addressTransitionPanel.setAttribute("aria-hidden", "true");
          addressTransitionPanel.inert = true;
          updateAddressFeedback();
          if (addressTitle) {
            addressTitle.focus({ preventScroll: true });
          }
          resetFormScroll();
        });

        if (!addressStepStarted) {
          page.classList.remove("is-step-transitioning", "is-address-details");
          page.classList.add("is-address-transitioning");
          page.setAttribute("data-form-state", "address-transition");
          if (question) {
            question.setAttribute("aria-labelledby", "form-address-transition-title");
          }
          addressTransitionPanel.inert = false;
          addressPanel.inert = true;
        }
      }, INTERLUDE_HOLD_MS);
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-address-transitioning", "is-address-transition-progress-running");
      page.setAttribute("data-form-state", "personal-details");
      if (question) {
        question.setAttribute("aria-labelledby", "form-personal-title");
      }
      personalPanel.inert = false;
      addressTransitionPanel.setAttribute("aria-hidden", "true");
      addressTransitionPanel.inert = true;
      updatePersonalActions();
    }
  }

  function showPersonalFromAddressStep(isTransition) {
    var fromPanel = isTransition ? addressTransitionPanel : addressPanel;
    if (
      !fromPanel
      || !personalPanel
      || (!page.classList.contains("is-address-transitioning") && !page.classList.contains("is-address-details"))
      || stepTransitionTimer !== null
    ) {
      return;
    }

    if (addressTransitionTimer !== null) {
      window.clearTimeout(addressTransitionTimer);
      addressTransitionTimer = null;
    }
    page.classList.remove("is-address-transition-progress-running");
    page.classList.add("is-step-transitioning", "is-personal-details");
    page.classList.remove("is-address-transitioning", "is-address-details");
    page.setAttribute("data-form-state", "personal-details");
    if (question) {
      question.setAttribute("aria-labelledby", "form-personal-title");
    }
    fromPanel.inert = false;
    personalPanel.inert = false;
    updateProgress(5, !isTransition);
    updatePersonalActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(fromPanel, personalPanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      fromPanel.setAttribute("aria-hidden", "true");
      fromPanel.inert = true;
      updatePersonalDataFeedback();
      if (personalTitle) {
        personalTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-personal-details");
      page.classList.add(isTransition ? "is-address-transitioning" : "is-address-details");
      page.setAttribute("data-form-state", isTransition ? "address-transition" : "address-details");
      if (question) {
        question.setAttribute("aria-labelledby", isTransition ? "form-address-transition-title" : "form-address-title");
      }
      fromPanel.inert = false;
      personalPanel.inert = true;
      updatePersonalActions();
    }
  }

  function navigateRooms(from, to, forward) {
    if (stepTransitionTimer !== null) return;
    var isRooms = to === roomsPanel;
    page.classList.toggle("is-rooms-details", isRooms);
    page.classList.toggle("is-address-details", !isRooms);
    page.classList.add("is-step-transitioning");
    page.setAttribute("data-form-state", isRooms ? "rooms-details" : "address-details");
    question.setAttribute("aria-labelledby", isRooms ? "form-rooms-title" : "form-address-title");
    from.inert = true;
    to.inert = false;
    updateProgress(isRooms ? 6.5 : 6, true, forward);
    animateStepChange(from, to, forward ? "forward" : "back", function () {
      page.classList.remove("is-step-transitioning");
      updateContinueActions();
      resetFormScroll();
      to.querySelector("h2").focus({ preventScroll: true });
    });
    updateContinueActions();
  }
  function showRoomsStep() { navigateRooms(addressPanel, roomsPanel, true); }
  function showAddressFromRooms() { navigateRooms(roomsPanel, addressPanel, false); }
  function syncRoomsControl(freeFraction) {
    var count = Number(addressRooms.value);
    roomsCount.textContent = addressRooms.value ? count : "0";
    if (addressRooms.value && typeof freeFraction !== "number") roomsRange.value = Math.min(30, Math.max(0, count));
    roomsRange.setAttribute("aria-valuetext", addressRooms.value ? count + " cômodos" : "Escolha a quantidade de cômodos");
    var roomsFraction = typeof freeFraction === "number" ? freeFraction : Number(roomsRange.value) / 30;
    var slider = roomsRange.closest(".form-rooms__slider");
    slider.style.setProperty("--rooms-position", (roomsFraction * 100) + "%");
    slider.style.setProperty("--rooms-fraction", roomsFraction);
    updateAddressFeedback();
  }
  if (roomsRange) {
    var roomsSlider = roomsRange.closest(".form-rooms__slider");
    var roomsDragging = false;
    function commitRoomsRange() {
      addressRooms.value = Math.round(Number(roomsRange.value));
      syncRoomsControl(roomsDragging ? Number(roomsRange.value) / 30 : undefined);
    }
    function settleRoomsRange() {
      roomsDragging = false;
      roomsSlider.classList.remove("is-dragging");
      commitRoomsRange();
    }
    roomsRange.addEventListener("input", commitRoomsRange);
    roomsRange.addEventListener("change", function () { if (!roomsDragging) commitRoomsRange(); });
    var roomsPointer = null;
    function moveRoomsPointer(event) {
      var bounds = roomsRange.getBoundingClientRect();
      var fraction = Math.max(0, Math.min(1, (event.clientX - bounds.left - 16) / (bounds.width - 32)));
      roomsRange.value = fraction * 30;
      commitRoomsRange();
    }
    roomsRange.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      event.preventDefault();
      roomsRange.focus({ preventScroll: true });
      roomsRange.setPointerCapture(event.pointerId);
      roomsPointer = event.pointerId;
      roomsDragging = true;
      roomsSlider.classList.add("is-dragging");
      moveRoomsPointer(event);
    });
    roomsRange.addEventListener("pointermove", function (event) {
      if (roomsDragging && roomsPointer === event.pointerId) moveRoomsPointer(event);
    });
    roomsRange.addEventListener("pointerup", function (event) {
      if (roomsPointer !== event.pointerId) return;
      moveRoomsPointer(event);
      roomsPointer = null;
      settleRoomsRange();
    });
    roomsRange.addEventListener("pointercancel", function () {
      roomsDragging = false;
      roomsSlider.classList.remove("is-dragging");
      syncRoomsControl();
    });
    roomsRange.addEventListener("keydown", function (event) {
      var value = Math.round(Number(roomsRange.value));
      if (event.key === "ArrowRight" || event.key === "ArrowUp") value += 1;
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") value -= 1;
      else if (event.key === "Home") value = 0;
      else if (event.key === "End") value = 30;
      else return;
      event.preventDefault();
      roomsRange.value = Math.min(30, Math.max(0, value));
      commitRoomsRange();
    });
    addressRooms.addEventListener("input", syncRoomsControl);
    page.querySelectorAll("[data-form-rooms-adjust]").forEach(function (button) {
      button.addEventListener("click", function () {
        addressRooms.value = Math.min(999, Math.max(1, (Number(addressRooms.value) || 4) + Number(button.dataset.formRoomsAdjust)));
        syncRoomsControl();
      });
    });
    syncRoomsControl();
  }

  function showContactStep() {
    var roomsTitle = roomsPanel && roomsPanel.querySelector("h2");
    if (
      !page.classList.contains("is-rooms-details")
      || !addressContinueButton
      || addressContinueButton.disabled
      || !roomsPanel
      || !contactTransitionPanel
      || !contactPanel
      || contactTransitionTimer !== null
      || stepTransitionTimer !== null
    ) {
      return;
    }

    resetFormScroll();
    page.classList.add("is-step-transitioning", "is-contact-transitioning");
    page.classList.remove("is-contact-transition-progress-running");
    page.setAttribute("data-form-state", "contact-transition");
    if (question) {
      question.setAttribute("aria-labelledby", "form-contact-transition-title");
    }
    roomsPanel.inert = true;
    contactTransitionPanel.inert = false;
    contactTransitionPanel.setAttribute("aria-hidden", "false");
    contactPanel.inert = true;
    updateAddressActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(roomsPanel, contactTransitionPanel, "forward", function () {
      page.classList.remove("is-step-transitioning");
      if (!page.classList.contains("is-contact-transitioning")) {
        return;
      }
      contactTransitionPanel.focus({ preventScroll: true });
      page.classList.add("is-contact-transition-progress-running");

      contactTransitionTimer = window.setTimeout(function () {
        contactTransitionTimer = null;
        page.classList.remove("is-contact-transition-progress-running");
        if (!page.classList.contains("is-contact-transitioning")) {
          return;
        }

        page.classList.add("is-step-transitioning", "is-contact-details");
        page.classList.remove("is-rooms-details", "is-contact-transitioning");
        page.setAttribute("data-form-state", "contact-details");
        if (question) {
          question.setAttribute("aria-labelledby", "form-contact-title");
        }
        contactTransitionPanel.inert = true;
        contactPanel.inert = false;
        updateProgress(7, true);
        updateAddressActions();
        updatePlanActions();

        var contactStepStarted = animateStepChange(contactTransitionPanel, contactPanel, "forward", function () {
          page.classList.remove("is-step-transitioning");
          contactTransitionPanel.setAttribute("aria-hidden", "true");
          contactTransitionPanel.inert = true;
          updateContactFeedback();
          if (contactTitle) {
            contactTitle.focus({ preventScroll: true });
          }
          resetFormScroll();
        });

        if (!contactStepStarted) {
          page.classList.remove("is-step-transitioning", "is-contact-details");
          page.classList.add("is-contact-transitioning");
          page.setAttribute("data-form-state", "contact-transition");
          if (question) {
            question.setAttribute("aria-labelledby", "form-contact-transition-title");
          }
          contactTransitionPanel.inert = false;
          contactPanel.inert = true;
        }
      }, INTERLUDE_HOLD_MS);
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-contact-transitioning", "is-contact-transition-progress-running");
      page.setAttribute("data-form-state", "rooms-details");
      if (question) {
        question.setAttribute("aria-labelledby", "form-rooms-title");
      }
      roomsPanel.inert = false;
      contactTransitionPanel.setAttribute("aria-hidden", "true");
      contactTransitionPanel.inert = true;
      updateAddressActions();
    }
  }

  function showAddressFromContactStep(isTransition) {
    var roomsTitle = roomsPanel && roomsPanel.querySelector("h2");
    var fromPanel = isTransition ? contactTransitionPanel : contactPanel;
    if (
      !fromPanel
      || !roomsPanel
      || (!page.classList.contains("is-contact-transitioning") && !page.classList.contains("is-contact-details"))
      || stepTransitionTimer !== null
    ) {
      return;
    }

    if (contactTransitionTimer !== null) {
      window.clearTimeout(contactTransitionTimer);
      contactTransitionTimer = null;
    }
    page.classList.remove("is-contact-transition-progress-running");
    page.classList.add("is-step-transitioning", "is-rooms-details");
    page.classList.remove("is-contact-transitioning", "is-contact-details");
    page.setAttribute("data-form-state", "rooms-details");
    if (question) {
      question.setAttribute("aria-labelledby", "form-rooms-title");
    }
    fromPanel.inert = false;
    roomsPanel.inert = false;
    roomsPanel.setAttribute("aria-hidden", "false");
    updateProgress(6.5, !isTransition);
    updateAddressFeedback();
    updateAddressActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(fromPanel, roomsPanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      fromPanel.setAttribute("aria-hidden", "true");
      fromPanel.inert = true;
      updateAddressFeedback();
      if (roomsTitle) {
        roomsTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-rooms-details");
      page.classList.add(isTransition ? "is-contact-transitioning" : "is-contact-details");
      page.setAttribute("data-form-state", isTransition ? "contact-transition" : "contact-details");
      if (question) {
        question.setAttribute("aria-labelledby", isTransition ? "form-contact-transition-title" : "form-contact-title");
      }
      fromPanel.inert = false;
      roomsPanel.inert = true;
      updateAddressActions();
    }
  }

  function showAdditionalStep() {
    if (
      !page.classList.contains("is-contact-details")
      || !contactContinueButton
      || contactContinueButton.disabled
      || !contactPanel
      || !additionalTransitionPanel
      || !additionalPanel
      || additionalTransitionTimer !== null
      || stepTransitionTimer !== null
    ) {
      return;
    }

    resetFormScroll();
    page.classList.add("is-step-transitioning", "is-additional-transitioning");
    page.classList.remove("is-additional-transition-progress-running");
    page.setAttribute("data-form-state", "additional-transition");
    if (question) {
      question.setAttribute("aria-labelledby", "form-additional-transition-title");
    }
    contactPanel.inert = true;
    additionalTransitionPanel.inert = false;
    additionalTransitionPanel.setAttribute("aria-hidden", "false");
    additionalPanel.inert = true;
    updateContactActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(contactPanel, additionalTransitionPanel, "forward", function () {
      page.classList.remove("is-step-transitioning");
      if (!page.classList.contains("is-additional-transitioning")) {
        return;
      }
      additionalTransitionPanel.focus({ preventScroll: true });
      page.classList.add("is-additional-transition-progress-running");

      additionalTransitionTimer = window.setTimeout(function () {
        additionalTransitionTimer = null;
        page.classList.remove("is-additional-transition-progress-running");
        if (!page.classList.contains("is-additional-transitioning")) {
          return;
        }

        page.classList.add("is-step-transitioning", "is-additional-details");
        page.classList.remove("is-contact-details", "is-additional-transitioning");
        page.setAttribute("data-form-state", "additional-details");
        if (question) {
          question.setAttribute("aria-labelledby", "form-additional-title");
        }
        additionalTransitionPanel.inert = true;
        additionalPanel.inert = false;
        updateProgress(8, true);
        updateContactActions();
        updatePlanActions();

        var additionalStepStarted = animateStepChange(additionalTransitionPanel, additionalPanel, "forward", function () {
          page.classList.remove("is-step-transitioning");
          additionalTransitionPanel.setAttribute("aria-hidden", "true");
          additionalTransitionPanel.inert = true;
          updateAdditionalSelectionFeedback();
          if (additionalTitle) {
            additionalTitle.focus({ preventScroll: true });
          }
          resetFormScroll();
        });

        if (!additionalStepStarted) {
          page.classList.remove("is-step-transitioning", "is-additional-details");
          page.classList.add("is-additional-transitioning");
          page.setAttribute("data-form-state", "additional-transition");
          if (question) {
            question.setAttribute("aria-labelledby", "form-additional-transition-title");
          }
          additionalTransitionPanel.inert = false;
          additionalPanel.inert = true;
        }
      }, INTERLUDE_HOLD_MS);
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-additional-transitioning", "is-additional-transition-progress-running");
      page.setAttribute("data-form-state", "contact-details");
      if (question) {
        question.setAttribute("aria-labelledby", "form-contact-title");
      }
      contactPanel.inert = false;
      additionalTransitionPanel.setAttribute("aria-hidden", "true");
      additionalTransitionPanel.inert = true;
      updateContactActions();
    }
  }

  function showContactFromAdditionalStep(isTransition) {
    var fromPanel = isTransition ? additionalTransitionPanel : additionalPanel;
    if (
      !fromPanel
      || !contactPanel
      || (!page.classList.contains("is-additional-transitioning") && !page.classList.contains("is-additional-details"))
      || stepTransitionTimer !== null
    ) {
      return;
    }

    if (additionalTransitionTimer !== null) {
      window.clearTimeout(additionalTransitionTimer);
      additionalTransitionTimer = null;
    }
    page.classList.remove("is-additional-transition-progress-running");
    page.classList.add("is-step-transitioning", "is-contact-details");
    page.classList.remove("is-additional-transitioning", "is-additional-details");
    page.setAttribute("data-form-state", "contact-details");
    if (question) {
      question.setAttribute("aria-labelledby", "form-contact-title");
    }
    fromPanel.inert = false;
    contactPanel.inert = false;
    contactPanel.setAttribute("aria-hidden", "false");
    updateProgress(7, !isTransition);
    updateContactFeedback();
    updateContactActions();
    updatePlanActions();

    var transitionStarted = animateStepChange(fromPanel, contactPanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      fromPanel.setAttribute("aria-hidden", "true");
      fromPanel.inert = true;
      updateContactFeedback();
      if (contactTitle) {
        contactTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-contact-details");
      page.classList.add(isTransition ? "is-additional-transitioning" : "is-additional-details");
      page.setAttribute("data-form-state", isTransition ? "additional-transition" : "additional-details");
      if (question) {
        question.setAttribute("aria-labelledby", isTransition ? "form-additional-transition-title" : "form-additional-title");
      }
      fromPanel.inert = false;
      contactPanel.inert = true;
      updateContactActions();
    }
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

  function showWifiFromPersonalTransition() {
    if (!page.classList.contains("is-personal-transitioning") || stepTransitionTimer !== null) {
      return;
    }

    if (personalTransitionTimer !== null) {
      window.clearTimeout(personalTransitionTimer);
      personalTransitionTimer = null;
    }
    page.classList.remove("is-personal-transition-progress-running");

    page.classList.add("is-step-transitioning", "is-wifi-configuration");
    page.classList.remove("is-personal-transitioning");
    page.setAttribute("data-form-state", "wifi-configuration");
    if (question) {
      question.setAttribute("aria-labelledby", "form-wifi-title");
    }
    personalTransitionPanel.inert = true;
    wifiPanel.inert = false;
    updateProgress(4, true);
    updateWifiActions(false);
    updatePersonalActions();
    updatePlanActions();
    updateDueActions();

    var transitionStarted = animateStepChange(personalTransitionPanel, wifiPanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      personalTransitionPanel.setAttribute("aria-hidden", "true");
      personalTransitionPanel.inert = true;
      updateWifiConfigurationFeedback();
      if (wifiTitle) {
        wifiTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-wifi-configuration");
      page.classList.add("is-personal-transitioning");
      page.setAttribute("data-form-state", "personal-transition");
      if (question) {
        question.setAttribute("aria-labelledby", "form-personal-transition-title");
      }
      personalTransitionPanel.inert = false;
      wifiPanel.inert = true;
      updateWifiActions(false);
    }
  }

  function showWifiFromPersonalStep() {
    if (!page.classList.contains("is-personal-details") || stepTransitionTimer !== null) {
      return;
    }

    page.classList.add("is-step-transitioning", "is-wifi-configuration");
    page.classList.remove("is-personal-details");
    page.setAttribute("data-form-state", "wifi-configuration");
    if (question) {
      question.setAttribute("aria-labelledby", "form-wifi-title");
    }
    if (personalPanel) {
      personalPanel.inert = true;
    }
    if (wifiPanel) {
      wifiPanel.inert = false;
    }
    updateProgress(4, true);
    updateWifiActions(false);
    updatePersonalActions();
    updatePlanActions();
    updateDueActions();

    var transitionStarted = animateStepChange(personalPanel, wifiPanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      updateWifiConfigurationFeedback();
      if (wifiTitle) {
        wifiTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });

    if (!transitionStarted) {
      page.classList.remove("is-step-transitioning", "is-wifi-configuration");
      page.classList.add("is-personal-details");
      page.setAttribute("data-form-state", "personal-details");
      if (question) {
        question.setAttribute("aria-labelledby", "form-personal-title");
      }
      if (personalPanel) {
        personalPanel.inert = false;
      }
      if (wifiPanel) {
        wifiPanel.inert = true;
      }
      updatePersonalActions();
      updatePlanActions();
      updateDueActions();
    }
  }

  function showPlanStep() {
    if (stepTransitionTimer !== null) {
      return;
    }

    var previousPanel = page.classList.contains("is-app-selection") ? appPanel : duePanel;
    cancelRecommendationUpgrade();

    page.classList.add("is-step-transitioning", "is-returning-to-plan");
    page.classList.remove("is-app-selection", "is-due-date", "is-wifi-configuration");
    updateWifiActions(false);
    page.setAttribute("data-form-state", "question-ready");
    if (question) {
      question.setAttribute("aria-labelledby", "form-question-title");
    }
    updateBackButton(true);
    updatePlanActions();
    updateDueActions();
    updateProgress(1, true);
    updateRecommendationCard();
    window.requestAnimationFrame(resetFormScroll);

    if (previousPanel) previousPanel.inert = true;
    if (planPanel) planPanel.inert = false;
    animateStepChange(previousPanel, planPanel, "back", function () {
      page.classList.remove("is-step-transitioning", "is-returning-to-plan");
      updatePlanActions();
      if (questionTitle) {
        questionTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });
  }

  function showDueDateFromWifiStep() {
    if (stepTransitionTimer !== null) {
      return;
    }

    if (wifiTransitionTimer !== null) {
      window.clearTimeout(wifiTransitionTimer);
      wifiTransitionTimer = null;
    }

    var previousWifiPanel = wifiPanel && wifiPanel.classList.contains("is-active")
      ? wifiPanel
      : wifiTransitionPanel;
    if (!previousWifiPanel || !duePanel) {
      return;
    }

    page.classList.add("is-step-transitioning", "is-due-date");
    page.classList.remove("is-wifi-configuration");
    updateWifiActions(false);
    page.setAttribute("data-form-state", "due-date");
    if (question) {
      question.setAttribute("aria-labelledby", "form-due-title");
    }
    updateBackButton(true);
    updateProgress(3, true);
    if (wifiPanel) {
      wifiPanel.inert = true;
      wifiPanel.setAttribute("aria-hidden", "true");
    }
    if (wifiTransitionPanel) {
      wifiTransitionPanel.inert = true;
      wifiTransitionPanel.setAttribute("aria-hidden", "true");
    }
    if (duePanel) {
      duePanel.inert = false;
    }
    updateDueActions();
    updatePlanActions();
    updateRecommendationCard();

    previousWifiPanel.inert = false;
    animateStepChange(previousWifiPanel, duePanel, "back", function () {
      page.classList.remove("is-step-transitioning");
      page.classList.remove("is-wifi-transitioning");
      updateDueActions();
      previousWifiPanel.inert = true;
      if (question) {
        question.inert = false;
      }
      if (dueTitle) {
        dueTitle.focus({ preventScroll: true });
      }
      resetFormScroll();
    });
  }

  function revealQuestion() {
    page.classList.add("is-question-visible");
    page.setAttribute("data-form-state", "question");
    if (intro) {
      intro.setAttribute("aria-hidden", "true");
    }
    if (question) {
      question.setAttribute("aria-hidden", "true");
    }
  }

  function finishTransition() {
    page.classList.add("is-stage-moving");
    window.setTimeout(function () { page.classList.remove("is-stage-moving"); }, 550);
    page.classList.remove("is-transitioning");
    page.classList.add("is-question-ready");
    page.setAttribute("data-form-state", "question-ready");
    updateContinueActions();
    updateBackButton(true);
    if (question) {
      question.setAttribute("aria-hidden", "false");
    }
    if (transition) {
      transition.setAttribute("aria-hidden", "true");
    }
    if (questionTitle) {
      questionTitle.focus({ preventScroll: true });
    }
    clearTextSelection();
    transitionTimer = null;
  }

  function returnToIntro() {
    if (personalPartAnimating) return;
    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
      transitionTimer = null;
    }

    var interlude = page.getAttribute("data-form-state");
    if (activeStepTransition && /-transition$/.test(activeStepTransition.fromPanel.dataset.formStepPanel)) interlude = activeStepTransition.fromPanel.dataset.formStepPanel;
    finishActiveStepChange();
    if (/-transition$/.test(interlude)) {
      if (interlude === "wifi-transition") showDueDateFromWifiStep();
      else if (interlude === "personal-transition") {
        page.classList.remove("is-personal-details");
        page.classList.add("is-personal-transitioning");
        showWifiFromPersonalTransition();
      } else if (interlude === "address-transition") {
        page.classList.remove("is-address-details");
        page.classList.add("is-address-transitioning");
        showPersonalFromAddressStep(true);
      } else if (interlude === "contact-transition") {
        page.classList.remove("is-contact-details");
        page.classList.add("is-contact-transitioning");
        showAddressFromContactStep(true);
      } else if (interlude === "additional-transition") {
        page.classList.remove("is-additional-details");
        page.classList.add("is-additional-transitioning");
        showContactFromAdditionalStep(true);
      }
      return;
    }
    if (page.classList.contains("is-rooms-details")) { showAddressFromRooms(); return; }

    if (page.classList.contains("is-additional-details")) {
      showContactFromAdditionalStep(false);
      return;
    }

    if (page.classList.contains("is-additional-transitioning")) {
      showContactFromAdditionalStep(true);
      return;
    }

    if (page.classList.contains("is-contact-details")) {
      showAddressFromContactStep(false);
      return;
    }

    if (page.classList.contains("is-contact-transitioning")) {
      showAddressFromContactStep(true);
      return;
    }

    if (page.classList.contains("is-personal-details")) {
      if (personalPartTwo) { showPersonalPart(false); return; }
      showWifiFromPersonalStep();
      return;
    }

    if (page.classList.contains("is-address-details")) {
      showPersonalFromAddressStep(false);
      return;
    }

    if (page.classList.contains("is-address-transitioning")) {
      showPersonalFromAddressStep(true);
      return;
    }

    if (page.classList.contains("is-personal-transitioning")) {
      showWifiFromPersonalTransition();
      return;
    }

    if (page.classList.contains("is-wifi-transitioning")) {
      showDueDateFromWifiStep();
      return;
    }

    if (page.classList.contains("is-wifi-configuration")) {
      showDueDateFromWifiStep();
      return;
    }

    if (page.classList.contains("is-due-date")) {
      showAppFromDueStep();
      return;
    }

    if (page.classList.contains("is-app-selection")) {
      showPlanStep();
      return;
    }

    hasStarted = false;
    page.classList.remove("is-question-visible", "is-question-ready", "is-transitioning");
    page.setAttribute("data-form-state", "intro");
    updateContinueActions();
    document.body.classList.remove("form-page-running");
    updateBackButton(false);

    if (intro) {
      intro.setAttribute("aria-hidden", "false");
    }
    if (question) {
      question.setAttribute("aria-hidden", "true");
      question.setAttribute("aria-labelledby", "form-question-title");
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
    if (planPanel) {
      planPanel.classList.add("is-active");
      planPanel.setAttribute("aria-hidden", "false");
    }
    if (duePanel) {
      duePanel.classList.remove("is-active");
      duePanel.setAttribute("aria-hidden", "true");
    }
    if (planList) {
      planList.classList.remove("has-selection");
    }
    if (recommendationCard) {
      recommendationCard.classList.remove("is-visible", "is-closing");
      recommendationCard.setAttribute("aria-hidden", "true");
      recommendationCard.inert = true;
    }
    recommendationDismissed = false;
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

  function setPlanRippleOrigin(button, event) {
    if (!button) {
      return;
    }

    var buttonRect = button.getBoundingClientRect();
    var hasPointerPosition = event
      && Number.isFinite(event.clientX)
      && Number.isFinite(event.clientY)
      && (event.type !== "click" || event.detail !== 0);
    var x = hasPointerPosition ? event.clientX - buttonRect.left : buttonRect.width / 2;
    var y = hasPointerPosition ? event.clientY - buttonRect.top : buttonRect.height / 2;
    var clampedX = Math.max(0, Math.min(buttonRect.width, x));
    var clampedY = Math.max(0, Math.min(buttonRect.height, y));

    var rippleTemplate = button.querySelector(".form-page__plan-ripple");
    var ripple = rippleTemplate
      ? rippleTemplate.cloneNode(false)
      : document.createElement("span");
    ripple.className = "form-page__plan-ripple is-rippling";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.setProperty("--form-plan-ripple-x", clampedX + "px");
    ripple.style.setProperty("--form-plan-ripple-y", clampedY + "px");
    button.appendChild(ripple);
    var rippleDuration = window.matchMedia && window.matchMedia("(max-width: 639px)").matches
      ? 2400
      : 1400;
    window.setTimeout(function () {
      ripple.remove();
    }, rippleDuration);
  }

  function setRecommendationRippleOrigin(button, event) {
    if (
      !button
      || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      return;
    }

    var ripple = button.querySelector(".form-page__recommendation-ripple");
    if (!ripple) {
      return;
    }

    var buttonRect = button.getBoundingClientRect();
    var hasPointerPosition = event
      && Number.isFinite(event.clientX)
      && Number.isFinite(event.clientY)
      && (event.type !== "click" || event.detail !== 0);
    var x = hasPointerPosition ? event.clientX - buttonRect.left : buttonRect.width / 2;
    var y = hasPointerPosition ? event.clientY - buttonRect.top : buttonRect.height / 2;
    var clampedX = Math.max(0, Math.min(buttonRect.width, x));
    var clampedY = Math.max(0, Math.min(buttonRect.height, y));
    var farthestX = Math.max(clampedX, buttonRect.width - clampedX);
    var farthestY = Math.max(clampedY, buttonRect.height - clampedY);
    var diameter = Math.ceil(Math.sqrt(farthestX * farthestX + farthestY * farthestY) * 2) + 2;

    ripple.style.setProperty("--form-recommendation-ripple-x", clampedX + "px");
    ripple.style.setProperty("--form-recommendation-ripple-y", clampedY + "px");
    ripple.style.setProperty("--form-recommendation-ripple-diameter", diameter + "px");
    button.classList.remove("is-rippling");
    void ripple.offsetHeight;
    button.classList.add("is-rippling");
    window.setTimeout(function () {
      button.classList.remove("is-rippling");
    }, 700);
  }

  function playRecommendationClickBurst(button, event, bounds) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    var previous = document.querySelector(".form-page__upgrade-click-burst");
    if (previous) {
      previous.remove();
    }
    var hasPointerPosition = event && Number.isFinite(event.clientX)
      && Number.isFinite(event.clientY) && (event.type !== "click" || event.detail !== 0);
    var x = hasPointerPosition ? event.clientX : bounds.left + bounds.width / 2;
    var y = hasPointerPosition ? event.clientY : bounds.top + bounds.height / 2;
    var burst = document.createElement("span");
    burst.className = "form-page__upgrade-click-burst";
    burst.setAttribute("aria-hidden", "true");
    burst.style.left = Math.max(bounds.left, Math.min(bounds.right, x)) + "px";
    burst.style.top = Math.max(bounds.top, Math.min(bounds.bottom, y)) + "px";
    burst.style.setProperty("--upgrade-click-color",
      window.getComputedStyle(button).getPropertyValue("--form-plan-glow").trim() || "#C4F20A");
    for (var index = 0; index < 8; index += 1) {
      var spark = document.createElement("span");
      spark.className = "form-page__upgrade-click-spark";
      spark.style.setProperty("--spark-angle", (index * 45 + 22.5) + "deg");
      spark.style.setProperty("--spark-distance", (index % 2 ? 42 : 58) + "px");
      burst.appendChild(spark);
    }
    document.body.appendChild(burst);
    window.setTimeout(function () { burst.remove(); }, 650);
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
    page.classList.add("is-stage-moving");
    window.setTimeout(function () { page.classList.remove("is-stage-moving"); }, 550);
    recommendationUpgradeUsed = false;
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

  bindActivation(continueButton, function () {
    if (isEditingReview && isContinueActionValid(activeContinueAction)) {
      if (activeContinueAction === "plan") {
        var includesStreaming = selectedPlanIncludesApp();
        appOptions.forEach(function (option) {
          option.disabled = !includesStreaming;
          if (!includesStreaming) option.checked = false;
        });
        if (includesStreaming && !isContinueActionValid("app")) {
          showAppSelectionStep();
          return;
        }
      }
      openReview();
      return;
    }
    switch (activeContinueAction) {
      case "plan":
        showAppSelectionStep();
        break;
      case "app":
        showDueDateStep();
        break;
      case "due":
        showWifiConfigurationStep();
        break;
      case "wifi":
        showPersonalDetailsStep();
        break;
      case "personal":
        if (!personalPartTwo && personalFields.getAttribute("data-form-document-mode") !== "cnpj") showPersonalPart(true);
        else showAddressStep();
        break;
      case "address":
        showRoomsStep();
        break;
      case "rooms":
        showContactStep();
        break;
      case "contact":
        showAdditionalStep();
        break;
      case "additional":
        updateProgress(8, true, true);
        openReview();
        break;
    }
  }, { deferPointerUp: true });

  function openReview() {
    var continueButton = page.querySelector("[data-form-continue]");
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
    page.dispatchEvent(new CustomEvent("hb:review-edit", { detail: "additional" }));
    isEditingReview = false;
    updateContinueActions();
    updateChosenPlan();
    var form = page.querySelector("[data-form-wizard]");
    page.dispatchEvent(new CustomEvent("hb:review-open", { bubbles: true, detail: {
      values: Object.fromEntries(new FormData(form)),
      plan: chosenPlanCard.querySelector(".form-plan-summary") && chosenPlanCard.querySelector(".form-plan-summary").cloneNode(true),
      transitionButton: transitionButton
    } }));
  }
  page.addEventListener("hb:review-edit", function (event) {
    finishActiveStepChange();
    clearPendingContinueExit();
    clearContinueStationaryNavigation();
    var target = event.detail;
    var states = { plan: "question-ready", app: "app-selection", due: "due-date", wifi: "wifi-configuration", personal: "personal-details", birth: "personal-details", address: "address-details", rooms: "rooms-details", contact: "contact-details", additional: "additional-details" };
    var classes = { plan: "", app: "is-app-selection", due: "is-due-date", wifi: "is-wifi-configuration", personal: "is-personal-details", birth: "is-personal-details", address: "is-address-details", rooms: "is-rooms-details", contact: "is-contact-details", additional: "is-additional-details" };
    if (!states[target]) return;
    page.classList.remove("is-app-selection", "is-due-date", "is-wifi-configuration", "is-personal-details", "is-address-details", "is-contact-details", "is-additional-details", "is-rooms-details", "is-wifi-transitioning", "is-personal-transitioning", "is-address-transitioning", "is-contact-transitioning", "is-additional-transitioning", "is-step-transitioning", "is-address-continue-visible");
    if (classes[target]) page.classList.add(classes[target]);
    var panelName = target === "birth" ? "personal" : target;
    page.querySelectorAll("[data-form-step-panel]").forEach(function (panel) {
      var active = panel.dataset.formStepPanel === panelName;
      panel.classList.toggle("is-active", active);
      panel.setAttribute("aria-hidden", String(!active));
      panel.inert = !active;
    });
    page.setAttribute("data-form-state", states[target]);
    personalPartTwo = target === "birth";
    updatePersonalPartVisibility();
    isEditingReview = true;
    updateContinueActions();
    resetFormScroll();
    var panel = page.querySelector('[data-form-step-panel="' + panelName + '"]');
    var heading = panel && panel.querySelector("h2");
    if (heading) heading.focus({ preventScroll: true });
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

  if (sourceOtherText) sourceOtherText.addEventListener("input", updateAdditionalSelectionFeedback);
  bindAdditionalRippleChoice(contractCard, contractCheckbox);

  function closeRecommendationCard() {
    if (
      !recommendationCard
      || !recommendationCard.classList.contains("is-visible")
      || recommendationCard.classList.contains("is-closing")
    ) {
      return false;
    }

    var bounds = recommendationCard.getBoundingClientRect();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      recommendationExitGhost = recommendationCard.cloneNode(true);
      recommendationExitGhost.classList.add("form-page__recommendation-exit");
      recommendationExitGhost.style.left = bounds.left + "px";
      recommendationExitGhost.style.top = bounds.top + "px";
      recommendationExitGhost.style.width = bounds.width + "px";
      recommendationExitGhost.style.height = bounds.height + "px";
      recommendationExitGhost.setAttribute("aria-hidden", "true");
      recommendationExitGhost.inert = true;
      document.body.appendChild(recommendationExitGhost);
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          if (recommendationExitGhost) {
            recommendationExitGhost.classList.add("is-leaving");
          }
        });
      });
    }

    recommendationDismissed = true;
    recommendationCard.style.height = bounds.height + "px";
    void recommendationCard.offsetHeight;
    recommendationCard.classList.add("is-closing", "is-collapsed");
    recommendationCard.setAttribute("aria-hidden", "true");
    recommendationCard.inert = true;
    if (recommendationCloseTimer !== null) {
      window.clearTimeout(recommendationCloseTimer);
    }
    recommendationCloseTimer = window.setTimeout(function () {
      recommendationCloseTimer = null;
      recommendationCard.style.height = "";
      if (recommendationExitGhost) {
        recommendationExitGhost.remove();
        recommendationExitGhost = null;
      }
    }, 760);
    return true;
  }

  function finalizeRecommendationUpgrade(recommendedButton, recommendedValue, preserveChosenPlan) {
    var isStillOnDueDate = page.classList.contains("is-due-date");
    var recommendedPlan = recommendedPlans[deviceValue && deviceValue.value] || "250";
    recommendationUpgradeUsed = true;
    recommendationDismissed = false;
    delayRecommendedChoiceReveal = Boolean(isStillOnDueDate && recommendedValue === recommendedPlan);
    recommendationUpgradeInProgress = false;
    if (recommendationCloseTimer !== null) {
      window.clearTimeout(recommendationCloseTimer);
      recommendationCloseTimer = null;
    }
    if (recommendationExitGhost) {
      recommendationExitGhost.remove();
      recommendationExitGhost = null;
    }
    if (recommendationCard) {
      recommendationCard.classList.remove("is-visible");
    }
    selectOption(
      planButtons,
      recommendedButton,
      planValue,
      preserveChosenPlan ? { preserveChosenPlan: true } : undefined
    );
  }

  function cancelRecommendationUpgrade() {
    if (recommendationUpgradeTimer !== null) {
      window.clearTimeout(recommendationUpgradeTimer);
      recommendationUpgradeTimer = null;
    }

    var upgrade = activeRecommendationUpgrade;
    activeRecommendationUpgrade = null;
    recommendationUpgradeInProgress = false;
    recommendedChoiceSpaceReserved = false;
    clearRecommendedChoiceSpaceAnimation();
    if (!upgrade) {
      return false;
    }

    upgrade.stopBeamAcceleration(true);
    upgrade.finishValueAnimation(false);
    upgrade.chosenPlanCard.classList.remove("is-transforming", "is-transforming-active");
    upgrade.oldCard.classList.remove("is-upgrade-theme");
    upgrade.oldCard.style.removeProperty("--upgrade-target-accent");
    upgrade.oldCard.style.removeProperty("--upgrade-target-inclusion-glow");
    upgrade.targetArt.remove();
    return true;
  }

  function acceleratePlanBeams(sourceCard, targetCard, duration) {
    var sourceBeam = sourceCard.querySelector(".hb-plan__beam");
    var targetBeam = targetCard.querySelector(".hb-plan__beam");
    if (!sourceBeam || !targetBeam) {
      return function () {};
    }

    var sourceDuration = parseFloat(window.getComputedStyle(sourceBeam).getPropertyValue("--beam-duration"));
    var targetDuration = parseFloat(window.getComputedStyle(targetBeam).getPropertyValue("--beam-duration"));
    if (!sourceDuration || !targetDuration) {
      return function () {};
    }

    var finalRate = Math.max(1, sourceDuration / targetDuration);
    var animations = [];
    var sourceLayers = Array.prototype.slice.call(sourceCard.querySelectorAll(".hb-plan__beams"));
    Array.prototype.forEach.call(sourceCard.querySelectorAll(".hb-plan__beam"), function (beam) {
      Array.prototype.forEach.call(beam.getAnimations(), function (animation) {
        if (animation.animationName === "hb-plan-beam-flow") {
          animations.push(animation);
        }
      });
    });
    sourceLayers.forEach(function (layer) {
      layer.style.setProperty("--beam-speed-boost", "1");
    });

    var frame = null;
    var startTime = null;
    var lastUpdate = 0;
    function advance(time) {
      if (startTime === null) {
        startTime = time;
      }
      var progress = Math.min(1, (time - startTime) / duration);
      if (time - lastUpdate >= 45 || progress === 1) {
        var eased = progress * progress * (3 - 2 * progress);
        var rate = 1 + (finalRate - 1) * eased;
        sourceLayers.forEach(function (layer) {
          layer.style.setProperty("--beam-speed-boost", rate.toFixed(3));
        });
        animations.forEach(function (animation) {
          if (animation.updatePlaybackRate) {
            animation.updatePlaybackRate(rate);
          } else {
            animation.playbackRate = rate;
          }
        });
        lastUpdate = time;
      }
      if (progress < 1) {
        frame = window.requestAnimationFrame(advance);
      }
    }
    frame = window.requestAnimationFrame(advance);

    return function (restore) {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
      if (restore) {
        animations.forEach(function (animation) {
          if (animation.updatePlaybackRate) {
            animation.updatePlaybackRate(1);
          } else {
            animation.playbackRate = 1;
          }
        });
      }
      sourceLayers.forEach(function (layer) {
        layer.style.removeProperty("--beam-speed-boost");
      });
    };
  }

  function animateChosenPlanValues(card, fromPlan, toPlan, targetButton, duration, shakeTarget) {
    var speed = card.querySelector(".form-page__plan-speed strong");
    var price = card.querySelector(".form-page__plan-price-main strong");
    var currentList = card.querySelector(".form-page__plan-inclusion-list");
    var targetList = targetButton.querySelector(".form-page__plan-inclusion-list");
    var currentLabel = card.querySelector(".form-page__plan-inclusions-label");
    var targetLabel = targetButton.querySelector(".form-page__plan-inclusions-label");
    var priceFormatter = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    var fromPrice = Number(fromPlan.price);
    var toPrice = Number(toPlan.price);
    if (price) {
      price.textContent = priceFormatter.format(toPrice);
    }
    var existingItems = currentList
      ? Array.prototype.slice.call(currentList.querySelectorAll(".form-page__plan-inclusion-item"))
      : [];
    var originalInclusionMarkup = currentList ? currentList.innerHTML : "";
    var targetItems = targetList
      ? Array.prototype.slice.call(targetList.querySelectorAll(".form-page__plan-inclusion-item"))
      : [];
    var newItems = [];
    var changedItems = [];
    if (currentList) {
      targetItems.forEach(function (targetItem, index) {
        if (!existingItems[index]) {
          var newItem = targetItem.cloneNode(true);
          newItem.classList.add("is-upgrade-new-item");
          newItem.setAttribute("aria-hidden", "true");
          newItem.style.setProperty("--upgrade-reveal-delay", (index * 90) + "ms");
          currentList.appendChild(newItem);
          newItems.push(newItem);
        } else if (existingItems[index].textContent !== targetItem.textContent) {
          var existingItem = existingItems[index];
          var addsWifi6Router = isWifi6RouterInclusion(targetItem.textContent)
            && !isWifi6RouterInclusion(existingItem.textContent);
          var inclusionCopy = document.createElement("span");
          var currentCopy = document.createElement("span");
          var nextCopy = document.createElement("span");
          inclusionCopy.className = "form-page__plan-inclusion-copy";
          currentCopy.className = "form-page__plan-inclusion-copy-current";
          currentCopy.textContent = existingItem.textContent;
          nextCopy.className = "form-page__plan-inclusion-copy-next";
          nextCopy.textContent = targetItem.textContent;
          nextCopy.setAttribute("aria-hidden", "true");
          inclusionCopy.appendChild(currentCopy);
          inclusionCopy.appendChild(nextCopy);
          existingItem.replaceChildren(inclusionCopy);
          existingItem.classList.add("is-upgrade-replacing-item");
          if (addsWifi6Router) {
            existingItem.classList.add("is-upgrade-wifi6");
          }
          changedItems.push({
            item: existingItem,
            currentCopy: currentCopy,
            nextCopy: nextCopy,
            text: targetItem.textContent
          });
        }
      });
    }
    if (currentLabel && targetLabel) {
      currentLabel.style.transition = "color " + duration + "ms ease-in-out";
      void currentLabel.offsetWidth;
      currentLabel.style.color = window.getComputedStyle(targetLabel).color;
    }

    var startedAt = null;
    var frame = null;
    var inclusionsRevealed = false;
    var originalShakeTransform = shakeTarget ? shakeTarget.style.transform : "";
    function revealInclusions() {
      if (inclusionsRevealed) {
        return;
      }
      inclusionsRevealed = true;
      changedItems.forEach(function (entry) {
        entry.currentCopy.setAttribute("aria-hidden", "true");
        entry.nextCopy.removeAttribute("aria-hidden");
        entry.item.classList.add("is-visible");
      });
      newItems.forEach(function (item) {
        item.removeAttribute("aria-hidden");
        item.classList.add("is-visible");
      });
    }
    function advance(time) {
      if (startedAt === null) {
        startedAt = time;
      }
      var progress = Math.min(1, (time - startedAt) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      if (shakeTarget) {
        var elapsed = time - startedAt;
        var intensity = 2.1 * Math.pow(1 - progress, 1.5);
        var phase = elapsed * 0.058;
        var shakeX = (Math.sin(phase) * 0.82 + Math.sin(phase * 1.7) * 0.18) * intensity;
        var shakeY = (Math.cos(phase * 1.13) * 0.65 + Math.sin(phase * 0.71) * 0.15) * intensity;
        shakeTarget.style.transform = "translate3d(" + shakeX.toFixed(3) + "px, " + shakeY.toFixed(3) + "px, 0)";
      }
      if (speed) {
        speed.textContent = String(Math.round(Number(fromPlan.speed) + (Number(toPlan.speed) - Number(fromPlan.speed)) * eased));
      }
      if (progress >= 0.38) {
        revealInclusions();
      }
      if (progress < 1) {
        frame = window.requestAnimationFrame(advance);
      }
    }
    frame = window.requestAnimationFrame(advance);

    return function (complete) {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }
      if (complete) {
        if (speed) {
          speed.textContent = toPlan.speed;
        }
        if (price) {
          price.textContent = priceFormatter.format(toPrice);
        }
        revealInclusions();
        changedItems.forEach(function (entry) {
          entry.item.textContent = entry.text;
          entry.item.classList.remove("is-upgrade-replacing-item", "is-upgrade-wifi6", "is-visible");
        });
        newItems.forEach(function (item) {
          item.classList.remove("is-upgrade-new-item", "is-visible");
          item.style.removeProperty("--upgrade-reveal-delay");
        });
      } else {
        if (speed) {
          speed.textContent = fromPlan.speed;
        }
        if (price) {
          price.textContent = priceFormatter.format(fromPrice);
        }
        if (currentList) {
          currentList.innerHTML = originalInclusionMarkup;
        }
      }
      if (shakeTarget) {
        if (originalShakeTransform) {
          shakeTarget.style.transform = originalShakeTransform;
        } else {
          shakeTarget.style.removeProperty("transform");
        }
      }
      if (currentLabel) {
        currentLabel.style.removeProperty("transition");
        currentLabel.style.removeProperty("color");
      }
    };
  }

  function playPlanUpgradeReward(target, accent) {
    if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    var planCard = target.querySelector(".form-page__plan-option");
    if (!planCard) {
      return;
    }

    var previousEffect = planCard.querySelector(".form-page__upgrade-reward");
    if (previousEffect) {
      previousEffect.remove();
    }

    var effect = document.createElement("span");
    effect.className = "form-page__upgrade-reward";
    effect.setAttribute("aria-hidden", "true");
    if (accent) {
      effect.style.setProperty("--upgrade-reward-color", accent);
    }

    ["is-upper", "is-lower"].forEach(function (position) {
      var streak = document.createElement("span");
      streak.className = "form-page__upgrade-reward-streak " + position;
      effect.appendChild(streak);
    });

    planCard.appendChild(effect);

    function removeEffect() {
      if (effect.parentNode) {
        effect.remove();
      }
    }

    window.setTimeout(removeEffect, 1450);
  }

  bindActivation(selectRecommendedButton, function (event) {
    if (
      recommendationUpgradeTimer !== null
      || recommendationUpgradeUsed
      || !page.classList.contains("is-due-date")
    ) {
      return;
    }
    var recommendedValue = selectRecommendedButton.getAttribute("data-recommended-value");
    var recommendedButton = planButtons.filter(function (button) {
      return button.getAttribute("data-value") === recommendedValue;
    })[0];
    if (!recommendedButton || !chosenPlanCard) {
      return;
    }
    setRecommendationRippleOrigin(selectRecommendedButton, event);
    var upgradeClickBounds = selectRecommendedButton.getBoundingClientRect();
    if (!closeRecommendationCard()) {
      return;
    }
    playRecommendationClickBurst(selectRecommendedButton, event, upgradeClickBounds);
    var recommendedPlan = recommendedPlans[deviceValue && deviceValue.value] || "250";
    var willShowRecommendedChoice = Number(recommendedValue) >= Number(recommendedPlan);
    recommendationUpgradeInProgress = true;
    recommendedChoiceSpaceReserved = willShowRecommendedChoice;
    if (recommendedChoiceBadge && willShowRecommendedChoice) {
      recommendedChoiceBadge.hidden = false;
      recommendedChoiceBadge.classList.add("is-feedback-reserved");
      recommendedChoiceBadge.setAttribute("aria-hidden", "true");
    }
    updateRecommendationCard();

    if (recommendedChoiceBadge
      && willShowRecommendedChoice
      && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      && recommendedChoiceBadge.animate) {
      var feedbackStyle = window.getComputedStyle(recommendedChoiceBadge);
      var feedbackHeight = recommendedChoiceBadge.getBoundingClientRect().height;
      recommendedChoiceSpaceAnimation = recommendedChoiceBadge.animate([
        {
          height: "0px", minHeight: "0px", boxSizing: "border-box",
          marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px",
          borderTopWidth: "0px", borderBottomWidth: "0px", overflow: "hidden"
        },
        {
          height: feedbackHeight + "px", minHeight: "0px", boxSizing: "border-box",
          marginBottom: feedbackStyle.marginBottom,
          paddingTop: feedbackStyle.paddingTop, paddingBottom: feedbackStyle.paddingBottom,
          borderTopWidth: feedbackStyle.borderTopWidth,
          borderBottomWidth: feedbackStyle.borderBottomWidth, overflow: "hidden"
        }
      ], { duration: 700, easing: "cubic-bezier(0.42, 0, 0.58, 1)", fill: "both" });
      var spaceAnimation = recommendedChoiceSpaceAnimation;
      spaceAnimation.finished.then(function () {
        if (recommendedChoiceSpaceAnimation === spaceAnimation) {
          clearRecommendedChoiceSpaceAnimation();
        }
      }).catch(function () {});
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finalizeRecommendationUpgrade(recommendedButton, recommendedValue, false);
      return;
    }

    var oldCard = chosenPlanCard.querySelector(".form-page__plan-option");
    var details = getPlanDetails(recommendedValue);
    var originalValue = planValue && planValue.value;
    var originalDetails = getPlanDetails(originalValue);
    if (!oldCard || !details || !originalDetails) {
      finalizeRecommendationUpgrade(recommendedButton, recommendedValue, false);
      return;
    }

    var oldArt = oldCard.querySelector(".form-page__plan-art");
    var recommendedArt = recommendedButton.querySelector(".form-page__plan-art");
    if (!oldArt || !recommendedArt) {
      finalizeRecommendationUpgrade(recommendedButton, recommendedValue, false);
      return;
    }
    var targetArt = recommendedArt.cloneNode(true);
    targetArt.classList.add("is-upgrade-art", "hb-plan--" + recommendedValue);
    targetArt.style.background = window.getComputedStyle(recommendedArt).background;
    var recommendedPlanStyle = window.getComputedStyle(recommendedButton);
    var rewardAccent = recommendedPlanStyle.getPropertyValue("--form-plan-accent").trim();
    var targetInclusionGlow = recommendedPlanStyle.getPropertyValue("--form-plan-glow").trim();
    oldArt.after(targetArt);
    oldCard.style.setProperty(
      "--upgrade-target-accent",
      recommendedPlanStyle.getPropertyValue("--form-plan-accent")
    );
    oldCard.style.setProperty("--upgrade-target-inclusion-glow", targetInclusionGlow);
    oldCard.classList.add("is-upgrade-theme");
    chosenPlanCard.classList.add("is-transforming");
    var stopBeamAcceleration = acceleratePlanBeams(oldArt, targetArt, 4000);
    var finishValueAnimation = animateChosenPlanValues(oldCard, originalDetails, details, recommendedButton, 4000, chosenPlanCard);
    var activeUpgrade = {
      chosenPlanCard: chosenPlanCard,
      oldCard: oldCard,
      targetArt: targetArt,
      stopBeamAcceleration: stopBeamAcceleration,
      finishValueAnimation: finishValueAnimation
    };
    activeRecommendationUpgrade = activeUpgrade;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (activeRecommendationUpgrade === activeUpgrade) {
          chosenPlanCard.classList.add("is-transforming-active");
        }
      });
    });

    recommendationUpgradeTimer = window.setTimeout(function () {
      if (activeRecommendationUpgrade !== activeUpgrade) {
        return;
      }
      activeRecommendationUpgrade = null;
      recommendationUpgradeTimer = null;
      var isStillOnDueDate = page.classList.contains("is-due-date");
      stopBeamAcceleration(!isStillOnDueDate);
      chosenPlanCard.classList.remove("is-transforming", "is-transforming-active");
      if (planValue && planValue.value === originalValue) {
        oldCard.classList.remove("form-page__plan-option--" + originalValue, "hb-plan--" + originalValue, "is-upgrade-theme");
        oldCard.classList.add("form-page__plan-option--" + recommendedValue, "hb-plan--" + recommendedValue, "is-recommended");
        oldCard.style.removeProperty("--upgrade-target-accent");
        oldCard.style.removeProperty("--upgrade-target-inclusion-glow");
        oldArt.remove();
        targetArt.classList.remove("is-upgrade-art", "hb-plan--" + recommendedValue);
        targetArt.style.removeProperty("background");
        finishValueAnimation(true);
        oldCard.setAttribute("aria-label", "Plano escolhido: " + details.speed + " Mega");
        finalizeRecommendationUpgrade(recommendedButton, recommendedValue, true);
        if (isStillOnDueDate) {
          playPlanUpgradeReward(chosenPlanCard, rewardAccent);
        }
      } else {
        recommendationUpgradeInProgress = false;
        recommendedChoiceSpaceReserved = false;
        finishValueAnimation(false);
        updateChosenPlan();
        updateRecommendationCard();
      }
    }, 4000);
  });

  if (recommendationCloseButton) {
    recommendationCloseButton.addEventListener("click", closeRecommendationCard);
  }

  prepareTransitionText();
  bindWifiKeyboardViewport();
  updateChosenPlan();
  updateRecommendedPlan(deviceValue && deviceValue.value ? deviceValue.value : "4-6");
  setPersonalDocumentMode("cpf");
  updateWifiConfigurationFeedback();
  updateProgress(1, false);
  updateBackButton(false);
  updateDueActions();
  updateWifiActions(false);
  updatePersonalActions();
  updateAddressActions();
  updateContactFeedback();
  updateAdditionalSelectionFeedback();
  updateContinueActions();
  bindActivation(startButton, startForm);
  bindActivation(backButton, returnToIntro);

  page.addEventListener("pagehide", function () {
    clearPendingContinueExit();
    cancelRecommendationUpgrade();
    var hadStepTransition = activeStepTransition !== null
      || stepTransitionTimer !== null
      || stepTransitionFrame !== null
      || personalTransitionTimer !== null
      || addressTransitionTimer !== null
      || contactTransitionTimer !== null
      || additionalTransitionTimer !== null;
    if (wifiTransitionTimer !== null) {
      window.clearTimeout(wifiTransitionTimer);
      wifiTransitionTimer = null;
    }
    page.classList.remove("is-wifi-transitioning");
    page.classList.remove("is-personal-transitioning");
    page.classList.remove("is-personal-transition-progress-running");
    page.classList.remove("is-address-transitioning", "is-address-transition-progress-running");
    page.classList.remove("is-contact-transitioning", "is-contact-transition-progress-running");
    page.classList.remove("is-additional-transitioning", "is-additional-transition-progress-running");
    if (personalTransitionTimer !== null) {
      window.clearTimeout(personalTransitionTimer);
      personalTransitionTimer = null;
    }
    if (addressTransitionTimer !== null) {
      window.clearTimeout(addressTransitionTimer);
      addressTransitionTimer = null;
    }
    if (contactTransitionTimer !== null) {
      window.clearTimeout(contactTransitionTimer);
      contactTransitionTimer = null;
    }
    if (additionalTransitionTimer !== null) {
      window.clearTimeout(additionalTransitionTimer);
      additionalTransitionTimer = null;
    }
    cancelAddressCepLookup();
    if (wifiTransition) {
      wifiTransition.setAttribute("aria-hidden", "true");
      wifiTransition.inert = true;
    }
    if (personalTransition) {
      personalTransition.setAttribute("aria-hidden", "true");
      personalTransition.inert = true;
    }
    if (addressTransition) {
      addressTransition.setAttribute("aria-hidden", "true");
      addressTransition.inert = true;
    }
    if (contactTransition) {
      contactTransition.setAttribute("aria-hidden", "true");
      contactTransition.inert = true;
    }
    if (additionalTransitionPanel) {
      additionalTransitionPanel.setAttribute("aria-hidden", "true");
      additionalTransitionPanel.inert = true;
    }
    if (transitionTimer !== null) {
      window.clearTimeout(transitionTimer);
    }
    if (stepTransitionTimer !== null) {
      window.clearTimeout(stepTransitionTimer);
      stepTransitionTimer = null;
      activeStepTransition = null;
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
