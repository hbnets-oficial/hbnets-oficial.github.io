// Mapa carregado só quando chega perto da tela.

function setupDeferredMap() {
 var mapFrame = document.querySelector("iframe[data-deferred-map-src]");
 if (!(mapFrame instanceof HTMLIFrameElement)) {
  return;
 }

 function loadMap() {
  var source = mapFrame.getAttribute("data-deferred-map-src");
  if (!source) {
   return;
  }

  mapFrame.src = source;
  mapFrame.removeAttribute("data-deferred-map-src");
 }

 if (!("IntersectionObserver" in window)) {
  loadMap();
  return;
 }

 var mapObserver = new IntersectionObserver(function (entries, observer) {
  if (!entries.some(function (entry) { return entry.isIntersecting; })) {
   return;
  }

  observer.disconnect();
  loadMap();
 }, {
  rootMargin: "420px 0px",
  threshold: 0.01
 });

 mapObserver.observe(mapFrame);
}

 setupDeferredMap();
