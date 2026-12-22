/* Gestion Amane School · service worker : notifications, et appli utilisable sans réseau.
   · Il garde la page de l'appli (app.html), sa bibliothèque de connexion, ses icônes et ses modules : l'appli
     s'ouvre même sans réseau. Avec du réseau, la page vient toujours du site (version à jour) ; la copie ne sert
     que si le site ne répond pas (ou après 6 secondes d'attente).
   · Il ne garde aucune donnée du centre : les copies consultables hors ligne sont gérées par l'appli elle-même,
     au nom du compte connecté, et effacées à la déconnexion ou après 7 jours sans réseau.
   · Il ne touche jamais aux échanges avec la base (Supabase) ni à la page d'accueil du site. */
"use strict";
const APPLI = "amane-appli-v1";
const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js";
const COQUILLE = ["app.html", "manifest.webmanifest", "media/icone-192.png", "media/icone-512.png", "media/favicon.png", "media/embleme.webp"];
const RACINE = new URL("./", self.location).pathname;
// Fichiers gardés à la demande : modules (vendor/) et images ; jamais les vidéos de la page d'accueil.
const FICHIER = /^(vendor\/[a-z0-9._-]+\.js|media\/[a-z0-9._-]+\.(png|webp|jpg|svg|ico)|manifest\.webmanifest)$/;

self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(APPLI);
      // Au mieux : un fichier injoignable n'empêche pas les notifications de fonctionner.
      await Promise.allSettled([
        ...COQUILLE.map((u) => c.add(new Request(u, { cache: "reload" }))),
        c.add(new Request(LIB, { mode: "cors", credentials: "omit" })),
      ]);
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const n of await caches.keys()) if (n.startsWith("amane-") && n !== APPLI) await caches.delete(n);
      await self.clients.claim();
    })(),
  ),
);

async function pageAppli(e) {
  const c = await caches.open(APPLI);
  const reseau = fetch(e.request).then(async (r) => {
    if (r.ok && r.type === "basic") await c.put("app.html", r.clone());
    return r;
  });
  e.waitUntil(reseau.catch(() => {}));
  const garde = await c.match("app.html");
  if (!garde) return reseau;
  // Site en panne ou réseau coupé : la copie ; site trop lent : la copie au bout de 6 secondes.
  return Promise.race([reseau.then((r) => (r.ok ? r : garde), () => garde), new Promise((ok) => setTimeout(() => ok(garde), 6000))]);
}
async function fichier(e) {
  const c = await caches.open(APPLI);
  const garde = await c.match(e.request, { ignoreVary: true, ignoreSearch: true });
  const reseau = fetch(e.request).then(async (r) => {
    if (r.ok && (r.type === "basic" || r.type === "cors")) await c.put(e.request.url.split("?")[0], r.clone());
    return r;
  });
  if (garde) {
    e.waitUntil(reseau.catch(() => {})); // mise à jour discrète pour la prochaine fois
    return garde;
  }
  return reseau;
}
self.addEventListener("fetch", (e) => {
  const q = e.request;
  if (q.method !== "GET") return;
  const u = new URL(q.url);
  if (u.href === LIB) {
    e.respondWith(
      caches.open(APPLI).then(async (c) => {
        const garde = await c.match(LIB, { ignoreVary: true });
        if (garde) return garde; // version fixe, vérifiée par son empreinte (SRI) : jamais à mettre à jour
        const r = await fetch(q);
        if (r.ok) await c.put(LIB, r.clone());
        return r;
      }),
    );
    return;
  }
  if (u.origin !== self.location.origin || !u.pathname.startsWith(RACINE)) return;
  const chemin = u.pathname.slice(RACINE.length);
  if (chemin === "app.html" && q.mode === "navigate") e.respondWith(pageAppli(e));
  else if (FICHIER.test(chemin)) e.respondWith(fichier(e));
});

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
