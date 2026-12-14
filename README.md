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
