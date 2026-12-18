// No celular, links do Instagram abrem o aplicativo quando ele existe.
import { isMobileDevice } from "../shared/page.mjs";

var instagramProfileUrl = "https://www.instagram.com/hbnetsoficial/";
var instagramAppUrl = "instagram://user?username=hbnetsoficial";

function openHbnetInstagram() {
 if (!isMobileDevice()) {
  window.open(instagramProfileUrl, "_blank", "noopener,noreferrer");
  return;
 }

 var fallbackTimer = null;
 var appOpened = false;
 var cancelFallback = function () {
  appOpened = true;
  if (fallbackTimer !== null) {
   window.clearTimeout(fallbackTimer);
  }
  document.removeEventListener("visibilitychange", handleVisibilityChange);
 };
 var handleVisibilityChange = function () {
  if (document.visibilityState === "hidden") {
   cancelFallback();
  }
 };

 document.addEventListener("visibilitychange", handleVisibilityChange);
 window.location.href = instagramAppUrl;
 fallbackTimer = window.setTimeout(function () {
  if (!appOpened && document.visibilityState !== "hidden") {
   window.location.assign(instagramProfileUrl);
  }
  cancelFallback();
 }, 700);
}

function setupInstagramAppLinks() {
 var instagramLinks = Array.prototype.slice.call(document.querySelectorAll('a[href^="https://www.instagram.com/hbnetsoficial"]'));

 instagramLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
   if (!isMobileDevice()) {
    return;
   }

   event.preventDefault();
   openHbnetInstagram();
  });
 });
}
 setupInstagramAppLinks();
