"use strict";
// Finds new versions, offers them on the home screen and installs them on one tap.
// Web and Home Screen installs use the service worker, Android uses the Native bridge.
const HOUR = 3600000;
let worker, // the new version, downloaded and waiting
  offer, // { version, notes, apply }
  registration,
  updating = false,
  reloadAtHome = false;
const memory = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};
const inUse = () => !!rec || exporting || !$("room").hidden || !$("setup").hidden;
const short = (v) => String(v).replace(/^(\d+\.\d+)\.0$/, "$1");
async function latest() {
  const base = window.Native ? APP.site : "./";
  const r = await fetch(base + "version.json", { cache: "no-store" });
  if (!r.ok) throw Error("HTTP " + r.status);
  return r.json();
}
function list(parent, notes) {
  parent.replaceChildren();
  for (const line of notes?.[lang === "hi" ? "hi" : "en"] || []) el("li", parent, line);
}
function showOffer() {
  const later = Number(memory.get("later:" + offer?.version)) || 0;
  $("update").hidden = !offer || (!updating && Date.now() - later < 24 * HOUR);
  if (!offer) return;
  $("updateTitle").textContent = t("नया वर्ज़न ", "Version ") + short(offer.version) + t(" तैयार है", " is ready");
  list($("updateNotes"), offer.notes);
  $("updateNow").textContent = t("अभी अपडेट करें", "Update now");
  $("updateLater").textContent = t("बाद में", "Later");
  $("updateSafe").textContent = window.Native
    ? t("आपकी रिकॉर्डिंग सुरक्षित रहेंगी। इंस्टॉल होने पर ऐप बंद होगा, उसे दोबारा खोलें।", "Your recordings stay. The app closes when it installs. Open it again.")
    : t("आपकी रिकॉर्डिंग सुरक्षित रहेंगी।", "Your recordings stay.");
  navigator.setAppBadge?.().catch(() => {});
}
function waiting(sw) {
  worker = sw;
  offer = { version: "", notes: null, apply: () => {
      worker.postMessage("update");
      setTimeout(() => { if (!inUse()) location.reload(); }, 8000);
    } };
  latest()
    .then((info) => { offer.version = info.version; offer.notes = info.notes; })
    .catch(() => {})
    .finally(showOffer);
}
function watchRegistration(reg) {
  registration = reg;
  // Without a controller this is a first visit, not an update.
  if (reg.waiting && navigator.serviceWorker.controller) waiting(reg.waiting);
  reg.addEventListener("updatefound", () => {
    const sw = reg.installing;
    sw?.addEventListener("statechange", () => {
      if (sw.state === "installed" && navigator.serviceWorker.controller) waiting(sw);
    });
  });
}
async function checkAndroid() {
  const info = await latest();
  if (!(info.android?.code > Native.versionCode())) return false;
  offer = { version: info.android.version, notes: info.notes, apply: installAndroid };
  showOffer();
  return true;
}
function installAndroid() {
  Native.update();
  const timer = setInterval(() => {
    const [state, detail] = Native.updateState().split(":");
    if (state === "downloading") $("updateNow").textContent = t("डाउनलोड हो रहा है ", "Downloading ") + detail + "%";
    else if (state === "installing") $("updateNow").textContent = t("इंस्टॉल हो रहा है…", "Installing…");
    else if (state === "failed" || state === "cancelled") {
      clearInterval(timer);
      updating = false;
      $("updateNow").disabled = $("updateLater").disabled = false;
      showOffer();
      msg(state === "cancelled"
        ? t("अपडेट रोका गया। जब चाहें दोबारा दबाएँ।", "Update cancelled. Tap again when ready.")
        : t("अपडेट नहीं हुआ। इंटरनेट जाँचकर दोबारा दबाएँ।", "Update failed. Check your connection and tap again."));
    }
  }, 300);
}
let checked = 0;
async function check(asked = false) {
  if (!asked && Date.now() - checked < HOUR) return;
  checked = Date.now();
  try {
    let found = !!offer;
    if (window.Native?.versionCode) found = await checkAndroid();
    else if (registration) {
      await registration.update();
      found = !!(registration.waiting || registration.installing);
    }
    if (!asked) return;
    $("about").close();
    if (offer) {
      memory.set("later:" + offer.version, 0);
      showOffer();
      return $("update").scrollIntoView({ block: "center" });
    }
    msg(found
      ? t("नया वर्ज़न डाउनलोड हो रहा है। तैयार होने पर यहीं दिखेगा।", "Downloading the new version. It will appear here when ready.")
      : t("आपके पास सबसे नया वर्ज़न है।", "You have the latest version."));
  } catch {
    if (asked) msg(t("जाँच नहीं हो सकी। इंटरनेट जाँचें।", "Could not check. Check your connection."));
  }
}
$("updateNow").onclick = () => {
  if (!offer || updating) return;
  if (inUse()) return msg(t("पहले रिकॉर्डिंग या एक्सपोर्ट पूरा करें।", "Finish recording or exporting first."));
  updating = true;
  $("updateNow").disabled = $("updateLater").disabled = true;
  $("updateNow").textContent = t("अपडेट हो रहा है…", "Updating…");
  offer.apply();
};
$("updateLater").onclick = () => {
  memory.set("later:" + offer.version, Date.now());
  showOffer();
};
$("checkUpdate").onclick = () => check(true);

// Called by home() whenever the home screen opens.
function homeOpened() {
  if (reloadAtHome) return location.reload();
  $("checkUpdate").textContent = t("अपडेट जाँचें", "Check for updates");
  $("appVersion").textContent = t("वर्ज़न ", "Version ") + short(APP.version);
  if (offer && !updating) showOffer();
}
// Once after an update, say what changed.
async function whatsNew() {
  const before = memory.get("version");
  if (before === APP.version || !memory.get("language")) return memory.set("version", APP.version);
  memory.set("version", APP.version);
  navigator.clearAppBadge?.().catch(() => {});
  try {
    const info = await latest();
    if (info.version !== APP.version || inUse() || $("home").hidden) return;
    $("newTitle").textContent = t("ऐप अपडेट हो गया: ", "Updated to version ") + short(APP.version);
    list($("newNotes"), info.notes);
    $("newClose").textContent = t("ठीक है", "Got it");
    $("whatsNew").showModal();
  } catch {}
}
if ("serviceWorker" in navigator && window.isSecureContext && !window.Native) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!updating && !worker) return; // the first visit
    // Another tab may have pressed Update. Never reload over a call or an export.
    if (inUse()) reloadAtHome = true;
    else location.reload();
  });
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then((reg) => { watchRegistration(reg); checked = Date.now(); })
    .catch(() => {});
} else if (window.Native?.versionCode) check();
document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
window.addEventListener("online", () => check());
setInterval(check, HOUR);
homeOpened();
whatsNew();
