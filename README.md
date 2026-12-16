# Gestion Amane School

Page d'accueil et application de gestion pour écoles et centres de formation (apprenants, scolarité, reçus, caisse ; montants en FCFA).

- `index.html` : page d'accueil
- `app.html` : l'application, reliée au projet Supabase
- `media/` : vidéo du logo, guide vidéo rapide (données fictives), affiche et emblème

## Mise en ligne avec GitHub Pages

Settings → Pages → Build and deployment → Source : « Deploy from a branch », branche `main`, dossier `/ (root)`.

## Réglage Supabase

Authentication → URL Configuration :

- Site URL : `https://amadououzsall-tech.github.io/Gestion-Amane-school/app.html`
- Redirect URLs : `https://amadououzsall-tech.github.io/Gestion-Amane-school/**`

La clé présente dans `app.html` est la clé publique (publishable) : elle est faite pour être visible. Les données sont protégées par les règles d'accès de la base.

## Abonnement Amane Pro : Wave et Orange Money

Trois offres : gratuite (1 mois), Amane Pro (21 400 FCFA pour 1 mois ou 36 100 FCFA pour 2 mois), Amane Pro annuel (250 000 FCFA). Le paiement se fait dans l'appli, menu « Abonnement » (promoteur ou direction).

**Wave** (confirmé automatiquement) : dans Supabase, Edge Functions → Secrets, ajouter `WAVE_API_KEY` (clé de l'API Wave Business, avec l'API Checkout activée) et, conseillé, `WAVE_WEBHOOK_SECRET`. Dans le portail Wave Business, déclarer l'adresse de notification :
`https://nykwnnstirqurdachjcd.supabase.co/functions/v1/wave-webhook`
Ne jamais mettre ces clés dans `app.html` ni dans ce dépôt.

**Orange Money** (vérifié par Amane School) : le centre envoie le montant au 78 156 01 58 puis déclare la référence du SMS. Après avoir vérifié la réception sur le téléphone, l'administrateur confirme (glisser pour confirmer) ou refuse, avec un motif, dans l'appli, menu « Administration » : les dates de début et de fin se calculent seules.

## Administration Amane School

Un compte désigné dans la table privée `private.admins_plateforme` (adresse e-mail confirmée) ouvre une **console d'administration** à la place des menus d'un centre : il n'a besoin d'aucun centre. Le code de vérification (application d'authentification) est demandé à chaque connexion.

Pour se connecter la première fois : créer un compte avec l'adresse administrateur depuis `app.html`, confirmer l'adresse e-mail, se connecter, puis scanner le code QR avec Google Authenticator ou Microsoft Authenticator.

La console comprend : Vue d'ensemble (chiffres clés, revenu mensuel récurrent, paiements à vérifier, derniers centres, échéances de la semaine), Établissements, Abonnements, Paiements (confirmer ou refuser un paiement Orange Money), Visites du site et Journal des décisions. Elle ne montre jamais les apprenants, les reçus ni les caisses des centres. L'appli ne peut ni lire ni modifier la liste des administrateurs.

**Visites du site** : la page d'accueil et l'appli enregistrent chaque visite dans la table privée `private.visites`, avec un identifiant aléatoire propre au navigateur, sans adresse IP, nom ni e-mail ; une même page n'est comptée qu'une fois par demi-heure. Pour suivre une campagne, partager le lien avec `?utm_source=nom` (par exemple `?utm_source=whatsapp`).

Ajouter un autre administrateur (Supabase → SQL Editor) :
`insert into private.admins_plateforme (email) values ('adresse@exemple.sn');`
Le retirer : `delete from private.admins_plateforme where email = 'adresse@exemple.sn';`
