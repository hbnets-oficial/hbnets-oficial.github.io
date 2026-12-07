(function () {
  "use strict";

  // Cross-page links work before the deferred interface or media have loaded.
  function getPageDestination(event) {
    var target = event.target && event.target.closest ? event.target : null;
    var link = target ? target.closest("a[href]") : null;
    if (!link || link.hasAttribute("download") || (link.target && link.target !== "_self")) return null;
    var url;
    try { url = new URL(link.href, location.href); } catch (error) { return null; }
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return null;
    var path = function (value) { return value.replace(/\/index\.html$/i, "/"); };
    if (path(url.pathname) === path(location.pathname) && url.search === location.search) return null;
    return { link: link, url: url };
  }

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    var destination = getPageDestination(event);
    if (!destination) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (destination.url.hash === "#combos") {
      try { sessionStorage.setItem("hb-plans-confetti-navigation", String(Date.now())); } catch (error) {}
    }
    window.stop();
    location.assign(destination.url.href);
  }, true);

  var prefetchedPages = new Set();
  function prefetchMenuDestination(event) {
    var destination = getPageDestination(event);
    if (!destination || !destination.link.closest(".site-header")) return;
    var connection = navigator.connection;
    if (connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType))) return;
    var url = new URL(destination.url.href);
    url.hash = "";
    if (prefetchedPages.has(url.href) || prefetchedPages.size >= 8) return;
    prefetchedPages.add(url.href);
    var hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.as = "document";
    hint.href = url.href;
    document.head.appendChild(hint);
  }
  document.addEventListener("pointerover", prefetchMenuDestination, { passive: true });
  document.addEventListener("focusin", prefetchMenuDestination);

  var root = document.documentElement;
  var mobileFontBoot = window.matchMedia("(max-width: 767px), (hover: none) and (pointer: coarse)").matches;
  // hbFontsReady avisa quando a fonte terminou de carregar e a tela do celular parou de mudar de
  // tamanho, para quem precisa medir texto. A página aparece antes disso: nada fica escondido.
  if (mobileFontBoot && document.fonts) {
    window.hbFontsReady = new Promise(function (resolve) {
      var finished = false;
      function finish() {
        if (finished) return;
        finished = true;
        resolve();
      }
      function loadFonts() {
        // A folha de estilos ja foi registrada antes de medir ou exibir o texto.
        var fallbackTimer = window.setTimeout(finish, 2500);
        function waitForStableViewport() {
          var startedAt = performance.now();
          var stableSince = startedAt;
          var lastSize = "";
          function checkViewport(now) {
            if (finished) return;
            var viewport = window.visualViewport;
            var size = [window.innerWidth, window.innerHeight,
              viewport ? viewport.width : 0, viewport ? viewport.height : 0,
              viewport ? viewport.offsetTop : 0].join(":");
            if (size !== lastSize) {
              lastSize = size;
              stableSince = now;
            }
            // O Chrome Android ajusta a area das barras durante a recarga.
            if (now - stableSince >= 150 || now - startedAt >= 1000) {
              window.clearTimeout(fallbackTimer);
              finish();
              return;
            }
            window.requestAnimationFrame(checkViewport);
          }
          window.requestAnimationFrame(checkViewport);
        }
        Promise.all([
          document.fonts.load('400 16px "Outfit"'),
          document.fonts.load('800 16px "Outfit"')
        ]).then(waitForStableViewport, waitForStableViewport);
      }
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", loadFonts, { once: true });
      } else {
        loadFonts();
      }
    });
  }
  var initialScrollResetCancelled = false;
  var initialScrollResetQueued = false;

  function cancelInitialScrollReset() {
    initialScrollResetCancelled = true;
  }

  function resetInitialScroll() {
    if (initialScrollResetCancelled) {
      return;
    }

    var previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previousScrollBehavior;
  }

  function queueInitialScrollReset() {
    if (initialScrollResetCancelled || initialScrollResetQueued) {
      return;
    }

    initialScrollResetQueued = true;
    resetInitialScroll();

    window.requestAnimationFrame(function () {
      initialScrollResetQueued = false;
      resetInitialScroll();
    });
  }

  var shouldPreserveDirectHelpPosition = false;
  try {
    shouldPreserveDirectHelpPosition = new URLSearchParams(window.location.search).get("direto") === "1";
  } catch (error) {
    shouldPreserveDirectHelpPosition = false;
  }

  if (!window.location.hash && !shouldPreserveDirectHelpPosition) {
    window.addEventListener("wheel", cancelInitialScrollReset, { passive: true, once: true });
    window.addEventListener("touchstart", cancelInitialScrollReset, { passive: true, once: true });
    window.addEventListener("pointerdown", cancelInitialScrollReset, { passive: true, once: true });
    window.addEventListener("keydown", function (event) {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].indexOf(event.key) !== -1) {
        cancelInitialScrollReset();
      }
    }, { passive: true });

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    queueInitialScrollReset();

    window.addEventListener("pageshow", function (event) {
      if (event.persisted) {
        queueInitialScrollReset();
      }
    }, { passive: true });
  }
})();
