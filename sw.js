/* Gestion Amane School · service worker : notifications sur le téléphone ou l'ordinateur.
   Il ne garde aucune page en mémoire : l'appli se charge toujours à jour depuis le site. */
"use strict";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

const texte = (v, n) => (typeof v === "string" ? v : "").slice(0, n);
const TAG = /^(conv|annonce|evt|sauv)-[0-9a-f-]{36}$/;
// Page à ouvrir : la conversation, les annonces, l'agenda, les sauvegardes ou la messagerie (jamais une autre adresse)
const ancre = (tag) =>
  !TAG.test(tag) ? "#messagerie" : tag.startsWith("conv-") ? `#messagerie-${tag}` : tag.startsWith("evt-") ? "#agenda" : tag.startsWith("sauv-") ? "#sauvegarde" : "#messagerie-annonces";

self.addEventListener("push", (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch (_) {
    d = {};
  }
  const titre = texte(d.titre, 140) || "Amane School";
  const corps = [texte(d.corps, 200), texte(d.centre, 120)].filter(Boolean).join("\n");
  const tag = TAG.test(d.tag || "") ? d.tag : "amane";
  e.waitUntil(
    (async () => {
      const fen = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      fen.forEach((c) => c.postMessage({ type: "amane-push", tag }));
      // Appli ouverte sous les yeux : elle se met à jour seule (Safari exige quand même un affichage).
      const ua = self.navigator.userAgent || "";
      const safari = /Safari/.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|Android/.test(ua);
      if (!safari && fen.some((c) => c.focused && c.visibilityState === "visible")) return;
      await self.registration.showNotification(titre, {
        body: corps,
        tag,
        renotify: true,
        icon: "media/icone-192.png",
        lang: "fr",
        data: { ancre: ancre(tag) },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const a = (e.notification.data && e.notification.data.ancre) || "#messagerie";
  const cible = new URL("app.html" + (/^#(messagerie(-[a-z0-9-]+)?|agenda|sauvegarde)$/.test(a) ? a : "#messagerie"), self.registration.scope);
  e.waitUntil(
    (async () => {
      const fen = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const c = fen.find((f) => new URL(f.url).pathname === cible.pathname);
      if (c) {
        c.postMessage({ type: "amane-ouvrir", ancre: cible.hash });
        return c.focus();
      }
      return self.clients.openWindow(cible.href);
    })(),
  );
});
