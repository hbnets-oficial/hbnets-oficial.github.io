// Partes do comportamento do site, na ordem em que rodam.
// O build monta um arquivo por página só com as partes que ela usa: "when" é o que precisa aparecer
// no HTML da página para a parte entrar (sem "when", entra em todas). A ordem importa: mantenha-a.
export const features = [
  { file: "components/touch-button-feedback.mjs" },
  { file: "components/streaming-film-marquee.mjs", when: /data-streaming-film-marquee/ },
  { file: "components/hero-typewriter.mjs", when: /data-js-hero-carousel/ },
  { file: "components/hero-banner.mjs", when: /data-js-hero[\s>=]/ },
  { file: "components/coverage-globe.mjs", when: /data-js-coverage[\s>=]/ },
  { file: "components/coverage-focus-indicator.mjs", when: /data-js-coverage[\s>=]/ },
  { file: "components/plan-beams.mjs", when: /hb-plan__beams/ },

  { file: "components/error-page.mjs", when: /data-error-back/ },
  { file: "components/proof-counters.mjs", when: /data-js-proof/ },
  { file: "header/elements.mjs" },
  { file: "header/search-index.mjs" },
  { file: "components/cookie-preferences.mjs" },
  { file: "header/nav-indicator.mjs" },
  { file: "header/search.mjs" },
  { file: "header/mobile-menu.mjs" },
  { file: "header/auto-hide.mjs" },
  { file: "components/plans-navigation.mjs" },
  { file: "components/help-center.mjs", when: /data-help-(?:search|question-list)/ },
  { file: "components/legal-summary.mjs", when: /class="[^"]*\blegal-summary\b/ },
  { file: "components/copy-button.mjs" },
  { file: "components/contact.mjs" },
  { file: "components/coverage-checker.mjs", when: /data-js-coverage[\s>=]/ },
  { file: "components/plan-carousel.mjs", when: /data-js-plan-carousel/ },
  { file: "components/plan-details.mjs", when: /data-js-plan-details-root/ },
  { file: "components/glow-buttons.mjs" },
  { file: "components/plan-subscribe.mjs", when: /data-js-plan-subscribe/ },
  { file: "components/hero-carousel.mjs", when: /data-js-hero-carousel/ },
  { file: "components/deferred-map.mjs", when: /data-deferred-map-src/ },
  { file: "components/review-deck.mjs", when: /data-review-platform-deck/ },
  { file: "components/home-reviews.mjs", when: /data-home-reviews/ },
  { file: "components/instagram-links.mjs" },
  { file: "components/social-video-feed.mjs", when: /data-social-video-track/ },

  { file: "components/home-faq.mjs", when: /data-js-faq/ },
  { file: "components/coverage-links.mjs", when: /href="#cobertura"/ },
  { file: "components/payment-note.mjs", when: /easy-journey__payment-note-copy|data-form-recommended-choice-copy/ },

  { file: "components/combo-link.mjs", when: /id="combo-/ },
  { file: "components/platform-destination.mjs", when: /id="combo-/ },
  { file: "components/combo-apps-dialog.mjs", when: /data-js-plan[\s>=]/ },
  { file: "components/plan-carousel-focus.mjs", when: /data-js-plan-carousel/ },
  { file: "components/combo-app-tooltip.mjs", when: /hb-plans--combos/ },

  { file: "natal/botoes.mjs" },
  { file: "natal/neve.mjs" },
  { file: "natal/galhos.mjs" }
];
