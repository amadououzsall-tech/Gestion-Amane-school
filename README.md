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

Trois offres : gratuite (1 mois), Amane Pro (1 mois ou 2 mois), Amane Pro annuel (12 mois). Les prix sont fixés dans la console (Abonnements → Modifier les tarifs, au départ 21 400, 36 100 et 250 000 FCFA) et lus par la base à chaque paiement : la page d'accueil et la page Abonnement des centres affichent toujours les prix en vigueur. Le paiement se fait dans l'appli, menu « Abonnement » (promoteur ou direction).

**Wave** (confirmé automatiquement) : dans Supabase, Edge Functions → Secrets, ajouter `WAVE_API_KEY` (clé de l'API Wave Business, avec l'API Checkout activée) et, conseillé, `WAVE_WEBHOOK_SECRET`. Dans le portail Wave Business, déclarer l'adresse de notification :
`https://nykwnnstirqurdachjcd.supabase.co/functions/v1/wave-webhook`
Ne jamais mettre ces clés dans `app.html` ni dans ce dépôt.

**État des moyens de paiement** (console → Paiements) : indique si `WAVE_API_KEY` et `WAVE_WEBHOOK_SECRET` sont enregistrées et si Wave accepte la clé, la date de la dernière notification reçue de Wave (ou refusée pour signature invalide : le secret ne correspond pas à celui du portail Wave), les paiements Wave restés plus d'une heure sans nouvelles, et l'adresse de notification à copier. Les clés n'y sont jamais affichées et ne s'y modifient pas : elles se règlent seulement dans Supabase → Edge Functions → Secrets. Ces informations viennent de la fonction serveur `etat-paiements`, réservée à l'administration avec code de vérification.

**Orange Money** (vérifié par Amane School) : le centre envoie le montant au 78 156 01 58 puis déclare la référence du SMS. Après avoir vérifié la réception sur le téléphone, l'administrateur confirme (glisser pour confirmer) ou refuse, avec un motif, dans l'appli, menu « Administration » : les dates de début et de fin se calculent seules.

## Administration Amane School

Un compte désigné dans la table privée `private.admins_plateforme` (adresse e-mail confirmée) ouvre une **console d'administration** à la place des menus d'un centre : il n'a besoin d'aucun centre. Le code de vérification (application d'authentification) est demandé à chaque connexion.

Pour se connecter la première fois : créer un compte avec l'adresse administrateur depuis `app.html`, confirmer l'adresse e-mail, se connecter, puis scanner le code QR avec Google Authenticator ou Microsoft Authenticator.

La console comprend : Vue d'ensemble (chiffres clés, revenu mensuel récurrent, paiements à vérifier, changements de titulaire et centres gelés, derniers centres, échéances de la semaine), Établissements (et la fiche de chaque centre : accès, gel, dérogation, titulaire, successeur, équipe, paiements), Abonnements (et tarifs), Paiements (confirmer ou refuser un paiement Orange Money), Visites du site et Journal des décisions. Elle ne montre jamais les apprenants, les reçus ni les caisses des centres. L'appli ne peut ni lire ni modifier la liste des administrateurs.

**Visites du site** : la page d'accueil et l'appli enregistrent chaque visite dans la table privée `private.visites`, avec un identifiant aléatoire propre au navigateur, sans nom ni e-mail ; une même page n'est comptée qu'une fois par demi-heure. Pour freiner les robots, au plus 300 visites par jour et par réseau sont comptées : l'adresse IP n'est jamais enregistrée, seulement une empreinte brouillée qui change chaque jour. Pour suivre une campagne, partager le lien avec `?utm_source=nom` (par exemple `?utm_source=whatsapp`).

**Téléphone des centres** : demandé à l'inscription (et à la création du centre), puis modifiable page Sécurité → « Coordonnées du centre » par le promoteur ou la direction, avec un second numéro facultatif. Les centres inscrits avant voient un bandeau « Ajoutez le téléphone du centre ». La base vérifie et met chaque numéro au même format (`77 123 45 67` devient `+221771234567`). Le numéro n'apparaît que dans l'appli du centre et dans la console, jamais sur une page publique ; la fiche du centre propose l'appel direct et WhatsApp.

**Essais en double** : la console signale les centres qui partagent le même téléphone, le même nom dans la même ville ou le même compte créateur (filtre « Doublons possibles », étiquette « Doublon possible » et section « Centres semblables » de la fiche). Un même compte qui crée plusieurs centres peut être un vrai réseau d'écoles : appeler le centre avant toute décision. La recherche accepte aussi un numéro de téléphone.

Ajouter un autre administrateur (Supabase → SQL Editor) :
`insert into private.admins_plateforme (email) values ('adresse@exemple.sn');`
Le retirer : `delete from private.admins_plateforme where email = 'adresse@exemple.sn';`

## Accès selon l'abonnement

La base décide de l'accès de chaque centre, à chaque requête :

| État | Quand | Ce que le centre peut faire |
| --- | --- | --- |
| Accès complet | essai gratuit ou Amane Pro en cours | tout |
| Délai de grâce | 7 jours après l'échéance | tout, avec un bandeau « Renouvelez » |
| Lecture seule | après le délai de grâce | consulter, imprimer, exporter, payer l'abonnement ; la direction peut encore désactiver un compte |
| Dérogation | accordée par Amane School jusqu'à une date | tout, même sans paiement |
| Gelé | posé par Amane School (litige, fraude, compte compromis) | consulter, imprimer, exporter, payer |

Dès qu'un paiement est confirmé (Wave automatiquement, Orange Money par l'administrateur), le centre retrouve toutes ses fonctions : un essai en cours n'est pas raccourci, la période payée s'ajoute à la suite.

Depuis la console, **Établissements → fiche du centre** : geler ou lever le gel, accorder, prolonger ou retirer une dérogation. Chaque décision est notée dans le journal du centre (au nom d'« Amane School ») et dans le journal des décisions de la console.

## Sécurité : promoteur absent, décès ou départ

- **Connexion par e-mail et mot de passe**, sans code à scanner : chacun arrive directement dans son espace. Restent en place : mots de passe de 10 caractères au moins avec lettres et chiffres, blocage temporaire après plusieurs essais manqués, règles d'accès de la base à chaque requête, et « Déconnecter tous mes appareils » (page Sécurité) en cas de doute.
- **Pas de code de vérification pour les centres** : la page Sécurité ne propose plus de l'activer ni de l'exiger. Un compte qui en aurait encore un peut le retirer lui-même (page Sécurité) ; un centre qui l'exigeait encore voit, dans « Règles du centre », une case à décocher. L'administration Amane School garde le code à chaque connexion.
- **Successeur de confiance** : le promoteur (ou la direction d'un établissement public) désigne, page Sécurité, une personne active de l'équipe. Elle ne reçoit aucun droit de plus ; Amane School sait seulement à qui s'adresser.
- **Changement de titulaire** (console, fiche du centre → « Changer de titulaire… ») : uniquement sur justificatifs (acte de décès, acte de cession, procès-verbal, pièce d'identité), notés dans le dossier. Hors décès, un délai d'au moins 72 heures permet au titulaire actuel de contester : il voit un bandeau rouge avec la date d'effet et le numéro d'Amane School. Le centre peut être gelé pendant ce délai. À l'échéance, « Exécuter le changement » donne le rôle au nouveau titulaire, coupe l'accès des personnes choisies et affiche une seule fois un lien d'accès personnel valable 7 jours (à envoyer par e-mail ou WhatsApp). En cas de décès, le changement peut être immédiat.

Conseils : garder au moins deux administrateurs Amane School, protéger le compte Supabase et le compte GitHub par un code de vérification, et activer dans Supabase la protection contre les mots de passe divulgués (« Leaked password protection », réglages des mots de passe de l'authentification ; offre payante de Supabase).

## Application sur le téléphone

L'appli s'installe sur l'écran d'accueil, sans magasin d'applications (fichier `manifest.webmanifest`, icônes `media/icone-*.png`) :

- **Android** : ouvrir l'appli dans Chrome, menu ⋮ → « Installer l'application » (ou « Ajouter à l'écran d'accueil »).
- **iPhone / iPad** : ouvrir l'appli dans Safari, bouton Partager → « Sur l'écran d'accueil » → « Ajouter ».
- **Ordinateur** : dans Chrome ou Edge, icône d'installation à droite de la barre d'adresse.

La page Sécurité a une ligne « Application sur le téléphone » avec un bouton « Installer » (installation directe quand le navigateur le permet, sinon les étapes ci-dessus). Il n'y a pas de « service worker » : l'appli installée charge toujours la dernière version publiée et a besoin d'Internet, comme dans le navigateur. Après l'installation, on se connecte une fois depuis l'icône.

## Photo, fiche de renseignements et délégations

- **Photo de l'apprenant** : à l'inscription (ou depuis son dossier), « Prendre une photo » ouvre la caméra de l'ordinateur ou du téléphone dans l'appli (caméra avant ou arrière, aperçu, reprendre), ou « Choisir un fichier » prend une photo déjà enregistrée. La photo est recadrée au format d'identité, réduite, puis enregistrée dans le dossier ; le formulaire reste ouvert pour continuer la saisie. Si le navigateur refuse la caméra, l'appli propose de choisir une photo.
- **Fiche de renseignements** (dossier de l'apprenant → « Fiche de renseignements ») : aperçu A4, impression et téléchargement en PDF, avec la photo, l'identité, la scolarité, le tuteur, les autres renseignements, une zone d'observations et les signatures. L'en-tête se règle dans « Personnalisation » (voir plus bas). Le PDF est produit dans le navigateur par jsPDF (licence MIT, copie locale dans `vendor/`, vérifiée par empreinte).
- **Délégations temporaires** (menu « Délégations ») : confier pour une durée choisie (2 h, 4 h, 1 jour, 3 jours, 1 semaine ou une période libre, 90 jours au plus) des fonctions précises : ajouter et modifier les classes, fixer les frais de formation, inscrire les apprenants, tenir les dossiers, consulter le journal, établir l'emploi du temps, saisir les notes et tenir le cahier de texte. Le promoteur ou la direction accorde directement ; un autre employé ne peut confier que les fonctions de son poste, le collègue doit accepter, puis le directeur ou la directrice valide ou refuse. Les droits s'ouvrent et se ferment d'eux-mêmes aux dates prévues (contrôle par la base à chaque requête) ; la délégation peut être annulée à tout moment, et le bénéficiaire peut y renoncer. L'historique indique qui a accordé, à qui, quelles fonctions, la période et l'issue ; chaque étape figure aussi au journal.

## Personnalisation et emploi du temps

- **Personnalisation** (menu « Personnalisation », réservé au promoteur ; dans un établissement public, au directeur ou à la directrice) : logo du centre, couleur des boutons et des liens (douze teintes proposées ou une couleur libre, avec un garde-fou de lisibilité), angles arrondis ou droits, en-tête des documents (couleur, adresse, e-mail, devise, signataire, mentions officielles) et filigrane (aucun, le logo, ou un texte comme « ORIGINAL »). Un aperçu de la fiche, du reçu et de l'emploi du temps se met à jour pendant les réglages. Le logo apparaît dans le menu, l'en-tête mobile et sur tous les documents (reçus, journal de caisse, fiche de renseignements, emplois du temps, bulletins, cahier de texte) ; sans logo, l'espace et les documents portent les initiales du centre dans sa couleur. Dans l'espace d'un centre, aucun logo Gestion Amane n'apparaît : seulement celui du centre, jusque dans l'icône et le titre de l'onglet du navigateur. La marque Gestion Amane reste sur les pages de connexion et dans la console d'administration. La base refuse ces changements à toute autre personne, même hors de l'appli, et chacun est noté au journal.
- **Emploi du temps** (menu « Emploi du temps ») : un tableau général de toutes les classes ; les emplois du temps par classe et par formateur en découlent (un cours saisi une fois apparaît partout). Les jours et les créneaux se règlent dans l'onglet « Horaires » (pauses comprises), et un cours peut aussi prendre des heures précises hors créneaux. La base refuse qu'une classe, un formateur ou une salle soient à deux endroits à la fois. Les formateurs forment un annuaire (nom, téléphone, e-mail, matières), sans compte dans l'appli.
- **Imprimer et envoyer** : chaque emploi du temps (une classe, un formateur, toutes les classes ou le tableau général) s'imprime en A4 paysage et se télécharge en PDF, avec le logo, l'en-tête et le filigrane du centre. Sur téléphone, « Partager » joint directement le PDF à WhatsApp, à un e-mail ou à toute autre application ; ailleurs, « WhatsApp » et « E-mail » téléchargent le PDF et ouvrent un message prêt à envoyer (numéro ou adresse du formateur repris de sa fiche), où il reste à joindre le fichier. L'envoi entièrement automatique par e-mail demanderait un service d'envoi (clé d'API) qui n'est pas en place.
- **Qui fait quoi** : le promoteur, la direction et la direction des études établissent l'emploi du temps, ainsi que toute personne qui en a reçu la délégation ; les autres rôles qui ont le menu le consultent.

## Notes, bulletins et cahier de texte

- **Programme de chaque classe** (Notes et bulletins → « Programme ») : la direction et la direction des études fixent les matières (ou les modules en APC), leur coefficient, leur formateur et leur ordre. Cet ordre est celui des bulletins et du cahier de texte. Un programme se copie d'une autre classe ou se reprend de l'emploi du temps. Chaque classe choisit aussi :
  - son mode d'évaluation : par notes, ou par compétences (APC : acquis, en cours, non acquis) ;
  - l'affichage des moyennes : sur 20 ou en pourcentage ;
  - ses périodes : 2 semestres ou 3 trimestres.

  Le mode d'évaluation ne change plus une fois des résultats saisis.
- **Saisie** : le surveillant ou l'assistant(e) de direction crée les évaluations. Une évaluation est un devoir ou une composition, notée sur 20, sur 10, sur 100… avec un poids (une composition de poids 2 compte double). Les notes se saisissent ensuite apprenant par apprenant, avec « Absent » (compte 0) ou « Dispensé » (ne compte pas). En APC, une grille par module donne le niveau de chaque compétence. La direction consulte sans saisir. La base applique ces règles même hors de l'appli, et chaque saisie, correction ou suppression est notée au journal (ancienne et nouvelle note).
- **Bulletins** : moyennes par matière et générale (pondérées par les coefficients), rang avec ex æquo, moyenne, plus forte et plus faible note de la classe, appréciation, puis moyenne et rang annuels à la dernière période. La direction ajoute l'observation du conseil de classe. Chaque bulletin tient sur une page A4, avec le logo, l'en-tête et le filigrane du centre. Ils s'impriment un par un ou toute la classe d'un coup (« Enregistrer au format PDF » dans la fenêtre d'impression pour un PDF). Un tableau récapitulatif de la classe s'imprime en A4 paysage. La direction clôture une période : plus rien n'y change jusqu'à ce qu'elle la rouvre.
- **Cahier de texte** (menu « Cahier de texte ») : le surveillant ou l'assistant(e) de direction note chaque séance faite. Une séance comprend la date, la matière, le formateur, l'horaire, la leçon, le contenu et le travail à faire. Les cours prévus ce jour-là à l'emploi du temps remplissent la séance d'un geste. L'avancement montre les séances et heures faites par matière. L'impression A4 se fait par classe, par matière ou par formateur, sur une période au choix. Une classe entière donne un récapitulatif, puis une partie par matière dans l'ordre du programme, chacune sur une nouvelle page. Chaque partie liste les séances dans l'ordre des dates, avec une colonne Visa, l'arrêté du nombre de séances et d'heures, et les signatures.
- **Délégation** : le promoteur ou la direction peut confier « Saisir les notes et tenir le cahier de texte » à une autre personne pour une durée choisie (menu « Délégations »).

## Documents, stages et factures

- **Documents** (menu « Documents ») : attestation de fin de formation (diplôme préparé, résultat, moyenne et mention), certificat d'inscription, certificat de scolarité, attestation d'assiduité, « Autre attestation » (titre et texte libres) et contrat de formation entre le centre et l'apprenant, ou son parent s'il est mineur. Rédigés par le promoteur, la direction, l'assistant(e) de direction ou le secrétariat.
- **Stages** (menu « Stages ») : convention de stage entre le centre, l'entreprise d'accueil et le stagiaire (dates, horaires, lieu, tuteur, gratification, missions), puis l'attestation de stage, préremplie depuis la convention. Rédigés par le promoteur, la direction ou le chef d'insertion.
- **Rédaction** : on choisit l'apprenant, son inscription et le signataire, parmi les personnes en poste au promoteur, à la direction ou à la direction des études. L'aperçu se met à jour pendant la saisie. Un document reste modifiable en brouillon. Une fois émis, il reçoit un numéro (ATT-2026-001, CERT-…, CONV-…) et ne change plus. Une erreur se corrige en l'annulant, avec un motif obligatoire, puis en rédigeant un nouveau document. La base note au journal chaque émission, modification et annulation.
- **Modèles** : les articles du contrat et de la convention, et les conditions des factures, partent d'un texte type que chaque centre peut remplacer par le sien (« Enregistrer comme modèle du centre »).
- **Impression** : chaque document porte le logo, l'en-tête, la couleur et le filigrane du centre. Les attestations tiennent sur une page A4 encadrée. Le contrat (deux exemplaires originaux) et la convention (trois) portent une case de signature par partie, plus le représentant légal d'un apprenant mineur. « Enregistrer au format PDF » dans la fenêtre d'impression donne un PDF.
- **Vérification** : chaque document émis porte un code et une adresse. Un employeur ou une administration l'ouvre, ou saisit le code dans « Vérifier un document » (pied de la page d'accueil), sans compte. La page indique si le document est authentique, et s'il a été annulé.
- **Factures et pro forma** (menu « Factures et pro forma ») : établies par le promoteur, la direction, le comptable ou le secrétariat. Une facture se remplit depuis les frais de la classe d'un apprenant (inscription, mensualités, frais annexes) ou à la main, pour un client extérieur. Le montant est écrit en lettres. Une facture d'apprenant déduit les reçus déjà payés et donne le reste à payer. Une pro forma (devis) a une date de validité, et se transforme en facture d'un geste (« Établir la facture »). Numéros FAC-2026-001 et PRO-2026-001, et mêmes règles que les documents : brouillon modifiable, émise figée, annulation motivée.
- **Dossier de l'apprenant** : un onglet « Documents » liste ses documents et factures, et permet d'en rédiger un nouveau directement.
- **Délégation** : « Documents », « Stages » et « Factures » se confient à une autre personne pour une durée choisie (menu « Délégations »).

## Appel et assiduité

- **Appel** (menu « Appel ») : le surveillant ou l'assistant(e) de direction fait l'appel de chaque cours de l'emploi du temps. Tout le monde est présent par défaut : on touche A pour un absent, R pour un retard, puis on valide. Les heures d'absence sont donc exactes, cours par cours. Un cours qui n'est pas à l'emploi du temps (remplacement, rattrapage) s'ajoute avec « Autre cours ». Un apprenant en stage ce jour-là, d'après sa convention, est affiché « En entreprise » : ni présent ni absent au centre.
- **Délai** : l'appel se fait ou se corrige dans les 7 jours qui suivent le cours, jamais pour un jour à venir. Au-delà, seules les justifications restent possibles. La base applique ces règles même hors de l'appli, et note au journal chaque appel, correction et suppression.
- **Prévenir les parents** : après l'appel, un message prêt s'affiche pour chaque contact qui reçoit les absences (case « absences » du dossier). Un clic ouvre WhatsApp, ou les SMS, avec le message rempli : il reste à l'envoyer. WhatsApp n'est proposé qu'avec l'accord du contact. Le message se modifie et peut être gardé pour tout le centre. L'envoi automatique viendra avec le module Relances WhatsApp.
- **Justifications** (onglet « Absences et justifications ») : le surveillant ou l'assistant(e) de direction justifie une absence ou un retard avec un motif, une par une ou plusieurs d'un coup. Une justification se retire si besoin. Chaque justification est notée au journal.
- **Alerte d'absences** : la direction fixe un seuil en heures d'absence non justifiées sur l'année (10 h par défaut), ou désactive l'alerte. Les apprenants au-delà du seuil sont signalés sur l'accueil et dans l'appel.
- **Consultation** : le promoteur, la direction et la direction des études voient l'appel, les absences et l'alerte, sans saisir. L'accueil montre l'appel du jour par classe (cours faits, absents, retards). Le dossier de chaque apprenant a un onglet « Assiduité » : heures d'absence, part justifiée, retards et détail cours par cours.
- **Délégation** : « Faire l'appel et justifier les absences » se confie à une autre personne pour une durée choisie (menu « Délégations »).

## Dépenses, paie et trésorerie

- **Qui fait quoi** : seul(e) le (la) comptable enregistre, modifie et annule les dépenses, les autres recettes, les virements, la paie, les avances et le budget. Le promoteur et la direction consultent tout (listes, justificatifs, bulletins, rapports, export) sans rien pouvoir modifier : la base le refuse même hors de l'appli. Sans comptable, le promoteur peut donner le rôle de comptable à quelqu'un, ou la délégation « Tenir les dépenses, la paie et la trésorerie » pour une durée choisie (menu « Délégations »).
- **Dépenses** (menu « Dépenses ») : chaque dépense a sa date, son montant, sa catégorie, son libellé, son bénéficiaire, le compte qui a payé (caisse, banque ou mobile money) et, s'il y en a une, la photo du justificatif. La photo se prend avec l'appareil photo du téléphone ou de l'ordinateur (image entière, sans recadrage) ou se choisit dans les fichiers (photo ou PDF). Elle est réduite avant l'envoi et rangée dans un espace privé : on l'ouvre par un lien temporaire. Une modification ou une annulation (avec motif obligatoire) reste visible et est notée au journal ; une dépense annulée reste affichée, barrée.
- **Trésorerie** (menu « Trésorerie ») : le solde de chaque compte, à partir du solde de départ indiqué par le (la) comptable (onglet « Comptes »), plus les reçus de la caisse (rangés dans le compte qui correspond au mode de paiement, et classés en inscriptions, mensualités et autres frais), les autres recettes (ventes, prestations, subventions, apports), les dépenses et les virements entre comptes. Rapport A4 de la semaine, du mois, de l'année scolaire ou d'une autre période, avec ou sans le détail des mouvements ; export tableur (fichier CSV qui s'ouvre avec Excel ou LibreOffice).
- **Budget prévisionnel** : montants prévus par catégorie pour l'année scolaire (1er octobre – 30 septembre), comparés au réalisé, avec les écarts. Le budget s'imprime.
- **Paie** (menu « Paie ») : le personnel est payé au mois (salaire de base) ou à l'heure (vacations). Les heures d'un vacataire lié à un formateur sont reprises de l'appel de ses cours du mois ; elles se corrigent si besoin, l'écart avec l'appel restant affiché. Chaque bulletin accepte des primes (soumises ou non) et des retenues. La paie se valide, puis chaque salaire payé devient une dépense « Salaires et vacations ». Bulletins A4 (un par personne) et état de paie A4 avec les sommes à verser à l'IPRES, à la CSS et aux impôts.
- **Cotisations et impôt** : IPRES (régime général et cadres), CSS (prestations familiales et accidents du travail), impôt sur le revenu avec le quotient familial (parts), TRIMF, CFCE et retenue à la source des vacataires sont calculés par la base. Les taux sont des valeurs par défaut, modifiables dans l'onglet « Taux » : le (la) comptable doit les vérifier puis cocher « Taux vérifiés ». Une paie validée ne change plus ; elle se rouvre tant qu'aucun salaire n'est payé.
- **Avances sur salaire** : une avance est versée tout de suite (dépense « Avances sur salaire ») puis retenue sur la paie, en une ou plusieurs fois, dans la limite du net du mois.

## Passage d'année

- **Décisions de fin d'année** (menu « Passage d'année », onglet « Décisions ») : pour chaque classe, l'appli propose une décision par apprenant. En notes, elle compare la moyenne annuelle au seuil de passage du centre (10/20 par défaut, modifiable par le promoteur ou la direction). En APC, elle ramène sur 20 la part des compétences acquises à la dernière période évaluée. La direction ou la direction des études retient les propositions, les corrige (admis(e), redouble, fin de formation, quitte le centre, exclu(e)) puis enregistre. Dans la dernière année d'une formation, « admis(e) » est remplacé par « fin de formation ». Un apprenant parti en cours d'année n'a pas de décision. Chaque enregistrement est noté au journal, avec les corrections apportées aux propositions. Pas de procès-verbal imprimé.
- **Parcours des classes** : pour chaque classe, on indique où vont les admis l'année suivante (BT1 → BT2) ou qu'il s'agit de la dernière année. Le parcours suit la classe d'une année sur l'autre, même si elle est renommée.
- **Ouverture de la nouvelle année** (onglet « Nouvelle année », promoteur ou direction) : les classes cochées sont reprises avec leurs frais (inscription, mensualités, autres frais) et leur parcours. Les matières et l'emploi du temps ne sont pas repris. L'année en cours change alors pour toute l'équipe ; elle ne change plus autrement, même hors de l'appli. Une ouverture faite par erreur s'annule tant que rien n'a été saisi dans la nouvelle année (inscription, note, appel, séance). Les décisions de l'année précédente peuvent encore être prises après l'ouverture.
- **Réinscriptions** (onglet « Réinscriptions ») : les admis et les redoublants de l'année précédente sont listés avec la classe proposée : la classe suivante pour un admis, la même classe pour un redoublant. Chaque apprenant est réinscrit un par un, avec les frais de sa nouvelle classe. La personne qui réinscrit voit une alerte si un impayé reste dû ; seules la comptabilité, la direction et le secrétariat en voient le montant. Une fois l'apprenant réinscrit, sa décision ne se modifie plus.
- **Impayés reportés** : ce qui reste dû sur une année passée ne disparaît pas. Il apparaît dans Scolarité (onglet « Impayés passés », avec son total) et dans le dossier de l'apprenant, et s'encaisse à la caisse comme un paiement ordinaire, avec un reçu.
- **Qui fait quoi** : la direction et la direction des études décident ; le promoteur et la direction ouvrent l'année ; les personnes chargées des inscriptions (direction, direction des études, assistant(e) de direction, ou délégation « inscriptions ») réinscrivent. Une délégation « classes » permet aussi de décider. L'accueil signale les apprenants à réinscrire et les décisions en attente.

## Gestion du stock

- **Qui fait quoi** : le (la) gestionnaire de stock et la direction tiennent le stock (articles, entrées, sorties, inventaire). Le promoteur et le (la) comptable consultent tout sans rien pouvoir modifier : la base le refuse même hors de l'appli. Sans gestionnaire, le promoteur peut donner le rôle « Gestionnaire de stock » à quelqu'un, ou la délégation « Tenir le stock » pour une durée choisie (menu « Délégations »).
- **Articles** (menu « Stock », onglet « Articles ») : chaque article a son nom, sa catégorie (matières d'œuvre, fournitures, matériel et outillage, produits d'entretien, autre), son unité (pièce, mètre, kg, litre, bobine…), son seuil d'alerte, son prix de référence, sa référence et son emplacement. La quantité en stock ne se modifie pas à la main : elle bouge seulement avec les bons d'entrée, les bons de sortie et l'inventaire. Les articles arrivés au seuil sont signalés « Stock bas » et ceux à zéro « Rupture », aussi sur l'accueil. Le stock déjà en magasin se saisit à la création de l'article (« Stock de départ »). Un article ne sert plus ? On le retire du stock une fois sa quantité à zéro ; il reste dans l'historique. État du stock A4 et export tableur (CSV).
- **Entrées et sorties** : un bon d'entrée (BE-1, BE-2…) enregistre un achat, un don ou un retour au magasin ; un bon de sortie (BS-1…) enregistre une utilisation (pour une classe, un atelier ou un service), une perte ou une casse. Un bon peut porter plusieurs articles. Une sortie ne peut pas dépasser la quantité en stock. Chaque bon s'imprime en A4 et reste dans l'onglet « Mouvements », avec la fiche de chaque article (historique des entrées et sorties).
- **Achats et dépenses** : un achat demande le fournisseur et le prix unitaire de chaque article ; le prix de référence de l'article est mis à jour. L'achat ne devient pas une dépense tout seul : le (la) comptable le retrouve dans l'onglet « Achats à passer en dépense » (et dans un rappel de la page « Dépenses ») et crée la dépense, avec la photo de la facture si elle existe, ou relie une dépense déjà saisie. Si cette dépense est annulée plus tard, l'achat revient dans la liste.
- **Inventaire** (onglet « Inventaire ») : on imprime la feuille de comptage, on saisit les quantités comptées, l'appli montre les écarts, puis l'inventaire (INV-1…) corrige le stock. Un inventaire ne s'annule pas ; un nouvel inventaire corrige le précédent.
- **Annulation d'un bon** : avec un motif obligatoire, notée au journal ; le bon annulé reste affiché, barré, et ses quantités sont remises. L'annulation est refusée si l'achat est déjà passé en dépense (le (la) comptable doit d'abord annuler la dépense), si le stock deviendrait négatif, ou si un inventaire a recompté l'article après ce bon.

## Messagerie interne

- **Messages entre deux personnes** (menu « Messagerie », juste après l'accueil, pour toute l'équipe) : on écrit à un membre de l'équipe depuis « Nouveau message ». Seules les deux personnes d'une conversation la lisent : ni le promoteur ni la direction ne peuvent lire les conversations des autres, et la base le refuse même hors de l'appli. Sur ordinateur, Entrée envoie et Maj + Entrée va à la ligne ; sur téléphone, on envoie avec le bouton. « Vu » s'affiche sous le dernier message quand l'autre l'a lu. Un message peut être retiré par son auteur dans les 15 minutes : « Message retiré » reste à sa place chez les deux. Un compte en lecture seule lit ses messages sans pouvoir en envoyer ; on ne peut pas écrire à un membre qui n'a pas (ou plus) accès à l'appli.
- **Annonces à l'équipe** (onglet « Annonces ») : le promoteur, la direction et l'assistant(e) de direction envoient une annonce à toute l'équipe ou à certains postes, avec un objet, un texte, et si besoin une date, une heure et un lieu (réunion, événement). L'assistant(e) peut l'envoyer « à la demande de » la direction ou du promoteur, qui la reçoit aussi. L'auteur, le demandeur et la direction voient qui l'a lue (« Qui l'a lue ? »). Les réunions à venir s'affichent en tête et sur l'accueil. Une annonce peut être retirée dans les 15 minutes ; chaque annonce est notée au journal.
- **Alertes** : le nombre de messages et d'annonces non lus s'affiche dans le menu (et sur l'icône de l'appli installée), et une carte sur l'accueil. L'appli vérifie les nouveautés toutes les 25 secondes quand elle est ouverte. Pour être prévenu même appli fermée, chacun touche « Activer les notifications » dans la messagerie, sur chaque téléphone ou ordinateur. Sur iPhone et iPad, il faut d'abord installer l'appli sur l'écran d'accueil (iOS 16.4 ou plus récent). Le contenu des notifications est chiffré pour chaque appareil : les services de Google, Apple, Mozilla ou Microsoft le transportent sans pouvoir le lire. À la déconnexion, l'appareil ne reçoit plus les notifications de ce compte.
- **Côté technique** : la fonction Edge `push` (Supabase → Edge Functions) envoie les notifications. Elle crée elle-même sa paire de clés au premier usage et la garde dans la base (schéma privé) ; aucun secret à régler. Le fichier `sw.js` (à la racine du site) affiche les notifications ; il ne met aucune page en cache, l'appli reste toujours à jour.

## Protection de la page et journal

- **Anti-cadre et règles du navigateur** : `index.html` et `app.html` refusent de s'afficher dans le cadre d'un autre site (clic piégé), et une règle de sécurité du contenu (balise `Content-Security-Policy` en tête de page) n'autorise que le projet Supabase, la bibliothèque Supabase de jsDelivr et les polices Google. Ajouter un nouveau service externe (images, scripts, API) demande de l'ajouter aussi à cette règle, sinon le navigateur le bloque.
- **Journal tenu par la base** : les réglages du centre, les rôles attribués ou retirés, les dépenses, autres recettes, virements, documents et autres frais sont notés au journal du centre par la base elle-même, au nom de la personne qui agit, même si quelqu'un contourne l'écran. Le journal ne peut plus être écrit dans un centre gelé ou en lecture seule.
- **Opérations réservées à la base** : les actions internes (création d'un centre, acceptation d'une invitation, changement de titulaire) passent par un verrou à usage unique que l'appli ne peut ni lire ni imiter.
