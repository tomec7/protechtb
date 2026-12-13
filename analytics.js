"use strict";

(() => {
  const script = document.currentScript;
  const measurementId = script.dataset.measurementId;
  const key = "site-analytics-consent-v1";
  const panel = document.querySelector("#analytics-consent");
  const preferences = document.querySelector("#analytics-preferences");
  let loaded = false;
  let choice;

  try { choice = localStorage.getItem(key); } catch { /* Storage may be unavailable. */ }

  function enableAnalytics() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    gtag("js", new Date());
    gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: document.referrer ? new URL(document.referrer).origin : ""
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.append(tag);
  }

  function disableAnalytics() {
    window["ga-disable-" + measurementId] = true;
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
      document.cookie = name + "=; Max-Age=0; Path=/";
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + location.hostname;
    }
  }

  function save(next) {
    choice = next;
    try { localStorage.setItem(key, next); } catch { /* Keep the choice for this page. */ }
    if (next === "allow") {
      window["ga-disable-" + measurementId] = false;
      enableAnalytics();
    } else if (loaded) {
      disableAnalytics();
    }
    panel.hidden = true;
    if (panel.contains(document.activeElement)) preferences.focus();
  }

  panel.querySelector("[data-allow]").addEventListener("click", () => save("allow"));
  panel.querySelector("[data-deny]").addEventListener("click", () => save("deny"));
  preferences.addEventListener("click", () => {
    panel.hidden = false;
    panel.querySelector("[data-deny]").focus();
  });
  window.addEventListener("storage", event => {
    if (event.key === key && event.newValue === "deny" && loaded) disableAnalytics();
  });
  preferences.hidden = false;
  if (choice === "allow") enableAnalytics();
  if (choice !== "allow" && choice !== "deny") panel.hidden = false;
})();
