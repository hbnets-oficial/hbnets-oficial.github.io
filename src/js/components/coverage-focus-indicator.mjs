function setupCoverageFocusIndicator() {
  const checker = document.querySelector("[data-js-coverage]");
  const fields = checker?.querySelector("[data-js-coverage-edit-view]");
  const hoverIndicator = fields?.querySelector("[data-js-coverage-focus-indicator]");
  const selectionIndicator = fields?.querySelector("[data-js-coverage-selection-indicator]");
  const card = fields?.closest(".hb-coverage-form__card");
  const form = fields?.closest("form");

  if (
    !(checker instanceof HTMLElement)
    || !(fields instanceof HTMLElement)
    || !(hoverIndicator instanceof HTMLElement)
    || !(selectionIndicator instanceof HTMLElement)
    || !(card instanceof HTMLElement)
    || !(form instanceof HTMLFormElement)
  ) {
    return;
  }

  const reducedMotionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
  let selectedField = null;
  let hoveredField = null;
  let hoverIsActive = false;
  let hoverIndicatorField = null;
  let selectionIndicatorField = null;
  const moveTimers = {
    hover: null,
    selection: null
  };
  let hoverResetFrame = 0;
  let resizeFrame = 0;
  let syncFrame = 0;

  function clearMoveTimer(type) {
    if (moveTimers[type] !== null) {
      window.clearTimeout(moveTimers[type]);
      moveTimers[type] = null;
    }
  }

  function clearHoverResetFrame() {
    if (hoverResetFrame) {
      window.cancelAnimationFrame(hoverResetFrame);
      hoverResetFrame = 0;
    }
  }

  function getFieldFromTarget(target) {
    if (!(target instanceof Element)) {
      return null;
    }

    const field = target.closest(".hb-coverage-field");
    if (
      !(field instanceof HTMLElement)
      || !fields.contains(field)
      || field.offsetParent === null
    ) {
      return null;
    }

    return field;
  }

  function getFocusedField() {
    return getFieldFromTarget(document.activeElement);
  }

  function isVisibleField(field) {
    return field instanceof HTMLElement
      && fields.contains(field)
      && field.offsetParent !== null;
  }

  function getFieldPosition(field) {
    if (!isVisibleField(field)) {
      return null;
    }

    const fieldsRect = fields.getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();

    if (!fieldsRect.width || !fieldRect.width || !fieldRect.height || !cardRect.width || !cardRect.height) {
      return null;
    }

    const isStackedMobileLayout = form.classList.contains("is-address-editing")
      && window.matchMedia("(max-width: 639px)").matches;
    const leftInset = Math.max(0, fieldsRect.left - cardRect.left);
    const isFirstField = fieldRect.left <= fieldsRect.left + 0.5;
    const horizontalBleed = 1;
    const verticalBleed = isStackedMobileLayout ? 0 : 1;

    return {
      left: fieldRect.left - fieldsRect.left - (isFirstField ? leftInset + horizontalBleed : 0),
      top: isStackedMobileLayout
        ? fieldRect.top - fieldsRect.top - verticalBleed
        : cardRect.top - fieldsRect.top - verticalBleed,
      width: fieldRect.width + (isFirstField ? leftInset + horizontalBleed : 0),
      height: isStackedMobileLayout
        ? fieldRect.height + verticalBleed * 2
        : cardRect.height + verticalBleed * 2
    };
  }

  function hideIndicator(indicator, type) {
    clearMoveTimer(type);
    indicator.classList.remove("is-visible", "is-moving", "is-appearing-instantly");
  }

  function positionIndicator(indicator, type, previousField, field, animate, appearInstantly = false) {
    const position = getFieldPosition(field);

    if (!position) {
      hideIndicator(indicator, type);
      return;
    }

    const movedToAnotherField = (
      animate
      && previousField
      && previousField !== field
      && !reducedMotionMedia.matches
    );
    const shouldAppearInstantly = Boolean(appearInstantly);

    if (shouldAppearInstantly) {
      indicator.classList.add("is-appearing-instantly");
    } else {
      indicator.classList.remove("is-appearing-instantly");
    }

    indicator.style.setProperty(
      "--hb-coverage-focus-left",
      String(position.left) + "px"
    );
    indicator.style.setProperty(
      "--hb-coverage-focus-top",
      String(position.top) + "px"
    );
    indicator.style.setProperty(
      "--hb-coverage-focus-width",
      String(position.width) + "px"
    );
    indicator.style.setProperty(
      "--hb-coverage-focus-height",
      String(position.height) + "px"
    );
    indicator.classList.add("is-visible");

    if (shouldAppearInstantly) {
      void indicator.offsetWidth;
      indicator.classList.remove("is-appearing-instantly");
    }

    if (movedToAnotherField) {
      clearMoveTimer(type);
      indicator.classList.remove("is-moving");
      void indicator.offsetWidth;
      indicator.classList.add("is-moving");
      moveTimers[type] = window.setTimeout(function () {
        indicator.classList.remove("is-moving");
        moveTimers[type] = null;
      }, 260);
    } else {
      clearMoveTimer(type);
      indicator.classList.remove("is-moving");
    }
  }

  function syncSelectedFieldClass() {
    fields.querySelectorAll(".hb-coverage-field").forEach(function (field) {
      field.classList.toggle("is-coverage-field-selected", field === selectedField);
    });
    fields.classList.toggle("has-coverage-field-selection", Boolean(selectedField));
    card.classList.toggle("is-coverage-selection-active", Boolean(selectedField));
  }

  function setSelection(field, animate) {
    const nextField = isVisibleField(field) ? field : null;
    const previousField = selectedField;
    selectedField = nextField;
    syncSelectedFieldClass();
    positionIndicator(
      selectionIndicator,
      "selection",
      selectionIndicatorField,
      selectedField,
      animate && previousField !== selectedField,
      !selectionIndicatorField || !selectionIndicator.classList.contains("is-visible")
    );
    selectionIndicatorField = selectedField;

    if (!hoveredField) {
      const previousHoverField = hoverIndicatorField;
      hoverIndicatorField = selectedField;
      positionIndicator(
        hoverIndicator,
        "hover",
        previousHoverField,
        hoverIndicatorField,
        animate && hoverIsActive && previousHoverField !== hoverIndicatorField,
        !hoverIsActive
      );
    }
  }

  function setHover(field, animate, appearInstantly = false) {
    const nextHoveredField = isVisibleField(field) ? field : null;
    const nextIndicatorField = nextHoveredField || selectedField;
    const previousIndicatorField = hoverIndicatorField;
    hoveredField = nextHoveredField;
    hoverIndicatorField = nextIndicatorField;
    positionIndicator(
      hoverIndicator,
      "hover",
      previousIndicatorField,
      hoverIndicatorField,
      animate && previousIndicatorField !== hoverIndicatorField,
      appearInstantly
    );
  }

  function clearSelection() {
    selectedField = null;
    hoveredField = null;
    hoverIsActive = false;
    hoverIndicatorField = null;
    selectionIndicatorField = null;
    syncSelectedFieldClass();
    hideIndicator(hoverIndicator, "hover");
    hideIndicator(selectionIndicator, "selection");
  }

  fields.addEventListener("focusin", function (event) {
    const field = getFieldFromTarget(event.target);
    if (!field) {
      return;
    }

    setSelection(field, true);
  });

  fields.addEventListener("focusout", function () {
    clearHoverResetFrame();

    window.requestAnimationFrame(function () {
      if (hoveredField) {
        return;
      }

      setHover(getFocusedField() || selectedField, true);
    });
  });

  fields.addEventListener("click", function (event) {
    const field = getFieldFromTarget(event.target);
    if (field) {
      setSelection(field, true);
    }
  });

  fields.querySelectorAll(".hb-coverage-field").forEach(function (field) {
    field.addEventListener("pointerenter", function (event) {
      if (event.pointerType === "touch") {
        return;
      }

      clearHoverResetFrame();
      const appearInstantly = !hoverIsActive || !hoverIndicator.classList.contains("is-visible");
      hoverIsActive = true;
      hoveredField = field;
      setHover(field, !appearInstantly, appearInstantly);
    });
  });

  fields.addEventListener("pointerleave", function () {
    hoverIsActive = false;
    hoveredField = null;
    clearHoverResetFrame();
    hoverResetFrame = window.requestAnimationFrame(function () {
      hoverResetFrame = 0;
      if (hoveredField) {
        return;
      }
      setHover(null, true);
    });
  });

  document.addEventListener("pointerdown", function (event) {
    if (getFieldFromTarget(event.target)) {
      return;
    }

    clearSelection();
  }, true);

  form.addEventListener("reset", function () {
    window.requestAnimationFrame(clearSelection);
  });

  checker.addEventListener("hb:coverage-reset", clearSelection);

  function syncIndicators() {
    syncFrame = 0;

    if (selectedField && !isVisibleField(selectedField)) {
      clearSelection();
      return;
    }

    positionIndicator(
      selectionIndicator,
      "selection",
      selectionIndicatorField,
      selectedField,
      false
    );
    selectionIndicatorField = selectedField;

    const nextHoverField = hoveredField || selectedField;
    positionIndicator(
      hoverIndicator,
      "hover",
      hoverIndicatorField,
      nextHoverField,
      false
    );
    hoverIndicatorField = nextHoverField;
  }

  function requestIndicatorSync() {
    if (syncFrame) {
      return;
    }
    syncFrame = window.requestAnimationFrame(syncIndicators);
  }

  window.addEventListener("resize", function () {
    if (resizeFrame) {
      return;
    }

    resizeFrame = window.requestAnimationFrame(function () {
      resizeFrame = 0;
      syncIndicators();
    });
  }, { passive: true });

  const mutationObserver = typeof MutationObserver === "function"
    ? new MutationObserver(requestIndicatorSync)
    : null;

  mutationObserver?.observe(form, {
    attributes: true,
    attributeFilter: ["class"]
  });
  mutationObserver?.observe(fields, {
    attributes: true,
    attributeFilter: ["hidden", "aria-hidden", "inert"]
  });

  syncIndicators();
}

setupCoverageFocusIndicator();
