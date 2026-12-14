# Cléo · prototype étudiant

[Ouvrir Cléo](https://szokks.github.io/) · [Vue téléphone](https://szokks.github.io/?vue=mobile) · [Mes aides](https://szokks.github.io/#/Aides)

Une interface commune pour ordinateur, tablette et téléphone. Dès 1 100 px, le menu se trouve dans l’en-tête. En dessous, les cinq pages se trouvent dans la barre du bas. Le bouton du profil permet de configurer ou modifier le parcours. Le bouton « Voir le profil de Cléo » ouvre un aperçu. « Tester avec Cléo » crée un profil temporaire en mémoire. Quitter le test ou recharger la page rétablit le profil et le brouillon personnels. Logement, Contrats et Démarches demandent un profil valide.

Les 24 fiches bilingues de la rubrique Aides sont accessibles sans inscription. Les critères facultatifs servent à classer les dispositifs, les organismes confirment les droits. Les favoris et les réponses sont temporaires en visite libre et en mode test. Avec un profil enregistré, ils restent dans ce navigateur. Vérifier les barèmes, notamment le Smic et les tarifs locaux, dans `src/pages/aides/script.js` avant de mettre à jour les fiches.

Les 35 annonces et les 24 offres du relevé de décembre 2026 sont dans `assets/data/catalogue.js`. Les identifiants enregistrés sont indépendants du classement. Le loyer est plafonné au plus petit montant entre budget et loyer maximal. Les logements au mobilier inconnu ne sont visibles qu’avec « Peu importe ». Les trajets sont facultatifs et estimés à vol d’oiseau depuis les coordonnées du catalogue, sans calcul d’itinéraire.

Dans chaque catégorie, le budget utilise le choix explicite, à défaut le contrat détenu, puis la suggestion. Les prestations incluses et les tarifs inconnus sont exclus. Les montants sont additionnés en centimes. Le montant mensuel de Nickel est arrondi à 2,08 € pour 25 € par an. Les simulations d’électricité utilisent 1 100 kWh par an. Les avis sont calculés localement. Un clic sur « Voir l’avis de Cléo » évalue le contrat actuel. « Choisir cette offre » met à jour le budget et révèle l’avis progressivement, sauf si les animations sont réduites. La recommandation tient compte des critères, des tarifs et de la remise box et mobile. Les offres hors catalogue ne sont pas déclarées meilleures sur le seul critère du prix. Les remarques propres aux 24 offres figurent dans `insight` de `assets/js/profil.js` et doivent être revues à chaque mise à jour des tarifs. Au bas de la page Démarches, le volet facultatif estime 20 à 40 € de commission brute par nouveau contrat sélectionné via Cléo (assurance, électricité, internet ou mobile). Les choix en direct et les contrats conservés sont exclus. Cette fourchette est une hypothèse de démonstration inspirée des ordres de grandeur [évoqués par Papernest en 2019](https://www.latribune.fr/technos-medias/innovation-et-start-up/la-croissance-folle-de-papernest-la-startup-qui-simplifie-les-demenagements-810237.html). Aucune rémunération n’est acquise.

Les 30 annonces supplémentaires renvoient vers LocService. Chaque galerie utilise cinq photos hébergées par LocService, chargées à la demande. Les annonces et les images peuvent disparaître. Une illustration générique en pixel art prend le relais en cas d’erreur. Les coordonnées de quartier sont approximatives. Le champ `published` est réservé à la date de publication fournie par l’annonceur. Sinon, la fiche indique la date du relevé `catalogued` et, si disponible, l’ancienneté estimée par l’annonceur à cette date.

## Développement

Avec Python 3 et Node.js, depuis la racine du dépôt, reconstruire les deux points d’entrée puis lancer le serveur local.

```sh
python3 tools/build.py . ""
python3 tools/build.py v2 ../
python3 tools/check.py
node tools/test-profile.js
python3 -m http.server 8000
```

Ouvrir [le site local](http://localhost:8000/). Les fichiers générés sont versionnés pour GitHub Pages. Modifier les sources puis reconstruire avant chaque envoi. Le dossier `v2/` conserve le lien de l’ancien aperçu.

- `src/index.html` contient la navigation, les routes, le chargement à la demande et le rendu des gabarits.
- `src/component.js` regroupe le comportement partagé des pages, les thèmes, le menu de profil, le défilement et le nettoyage des écouteurs.
- `src/nav.html` et `src/logo.svg` sont partagés entre les pages. La mascotte repose sur la clé jaune animée. Le point du « o » reste bleu. Le pied de page est partagé dans `src/footer.html`. La mascotte en pixel art de `assets/img/chat.svg` sert aussi d’icône d’onglet.
- `src/profile-menu.html` et `src/choix.html` contiennent les interfaces communes.
- `src/pages/<page>/` contient le gabarit français, les traductions anglaises, le script, les styles d’origine et les métadonnées de chaque page.
- `src/css/base.css` et `src/css/responsive.css` sont intégrés à `assets/css/app.css`. Les règles manuelles viennent après les classes calculées par `tools/build.py`.
- `assets/js/` contient le profil local, le configurateur et la visite guidée. `assets/data/` contient les données de la maquette. La carte est dans `carte.html`.
- Les anciens fichiers `pc.html` et `mobile.html` redirigent vers l’accueil adaptatif. Les anciens paquets `pc.js` et `mobile.js` ne sont plus chargés.

## Vérifications manuelles

1. Ouvrir le site en navigation privée. Contrôler les largeurs 320, 375, 768, 1 100 et 1 440 px, les deux langues et le zoom.
2. Choisir chacune des quatre étapes sur l’accueil. Vérifier le texte et l’exemple affiché.
3. Ouvrir Logement, essayer le profil de Manon et parcourir les photos et les logements. Modifier un choix dans Contrats puis ouvrir « Voir ce que touche Cléo » en bas de Démarches avant et après avoir coché une tâche.
4. Vérifier Précédent et Suivant, les flèches du clavier dans le menu, Échap et le retour du focus. Ouvrir le configurateur depuis l’avatar.
5. Vérifier `?choix`, `?demo`, `?vue=mobile` sur grand écran et les liens `#/Logement`, `#/Contrats`, `#/Demarches`.

Le profil est conservé dans le navigateur (`cleo-profil`), le brouillon dans la session (`cleo-profil-brouillon`). La maquette utilise des exemples et des tarifs de démonstration. Les actions simulées ne constituent pas des souscriptions.
