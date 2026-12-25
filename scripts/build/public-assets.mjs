// Canonical public asset contract for build output and service-worker precache.
// Keep product behavior in apps/web; this module only defines which files belong
// to the public artifact and which of those are core offline shell assets.

export const BUILD_FILES=Object.freeze([
  'folkoop-preferences.js','location-regions.json','LOCATION_DATA_LICENSE.md',
  'network-feature-copy.js','network-budget.js','network-workshop.js','network-feedback.js',
  'network-welcome.js',
  'network-stories.js','network-shared-progress.js','network-contribution-log.js','network-discovery.js','network-for-you.js',
  'network-task-basis-notices.js',
  'email-link.js',
  'city-source.html','folkoop.html','styles.css','compact.css','about-project.css',
  'civic-core.js','daily-data.js','today.js','riksdagen.js','nvdb.js',
  'goteborg-plans.js','app.js','about-copy.js','about-project.js',
  'manifest.webmanifest','sw.js','sw-register.js','icon.svg','icon-180.png','icon-192.png',
  'icon-512.png','LICENSE','LICENSING.md','THIRD_PARTY_NOTICES.md',
  'folkoop-core.js','folkoop-i18n-extra.js','folkoop-copy.js','first-contact-preview.js','folkoop-guide.js',
  'folkoop-guide.css','folkoop.js','folkoop.css','folkoop-guide-please.webp',
  'folkoop-guide-confident.webp','folkoop-guide-inspect.webp','folkoop-guide-idea.webp','folkoop-guide-searching.webp','folkoop-guide-lean-in.webp','folkoop-guide-wink.webp',
  
  
  'folkoop-city.js','folkoop-mark.png','mura-scenes-v1.jpg','mura-faces-v1.jpg',
  'folkoop-icon-512.png','network-config.js','analytics.js','network-client.js',
  'network-form-focus.js','network-activity.js','network-messaging.js','public-profile.js','person.html','action.html','action-links.js','network-profile.js','network-communities.js','network-mura-home.js','network-volume-prices.js','network-purchase-actions.js','network-savings.js','neighborhood.css','neighborhood.js','network-deals.js','network-tier-editor.js','network-purchase-lifecycle.js','network-purchase-comparison.js','network-purchase-rounds.js','network-meetings.js','network-decisions.js','network-exchange.js','network-task-work.js','network-needs.js','network-room-requests.js','network-photos.js','network-ui.js','auth-callback.html',
  'auth-callback-core.mjs','auth-callback.mjs','home-welcome.js'
]);

export const PRECACHE_PATHS=Object.freeze([
  'folkoop-preferences.js','location-regions.json','LOCATION_DATA_LICENSE.md',
  'network-feature-copy.js','network-budget.js','network-workshop.js','network-feedback.js',
  'network-welcome.js',
  'network-stories.js','network-shared-progress.js','network-contribution-log.js','network-discovery.js','network-for-you.js',
  'network-task-basis-notices.js',
  'email-link.js',
  '','index.html','styles.css','compact.css','about-project.css','civic-core.js',
  'daily-data.js','today.js','riksdagen.js','nvdb.js','goteborg-plans.js','app.js',
  'about-copy.js','about-project.js','manifest.webmanifest','sw-register.js','icon.svg',
  'icon-180.png','icon-192.png','icon-512.png','city.html','folkoop-core.js',
  'folkoop-i18n-extra.js','folkoop-copy.js','first-contact-preview.js','folkoop-guide.js','folkoop-guide.css',
  'folkoop.js','folkoop.css','folkoop-guide-please.webp','folkoop-guide-confident.webp',
  'folkoop-guide-inspect.webp','folkoop-guide-idea.webp','folkoop-guide-searching.webp',
  'folkoop-guide-lean-in.webp','folkoop-guide-wink.webp',
  
  'folkoop-city.js',
  'folkoop-mark.png','folkoop-icon-512.png','network-config.js','analytics.js','network-client.js',
  'network-form-focus.js','network-activity.js','network-messaging.js','public-profile.js','person.html','action.html','action-links.js','network-profile.js','network-communities.js','network-mura-home.js','network-volume-prices.js','network-purchase-actions.js','network-savings.js','neighborhood.css','neighborhood.js','network-deals.js','network-tier-editor.js','network-purchase-lifecycle.js','network-purchase-comparison.js','network-purchase-rounds.js','network-meetings.js','network-decisions.js','network-exchange.js','network-task-work.js','network-needs.js','network-room-requests.js','network-photos.js','network-ui.js','home-welcome.js'
]);
