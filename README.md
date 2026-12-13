# Cléo · prototype étudiant

[Ouvrir Cléo](https://szokks.github.io/) · [Vue téléphone](https://szokks.github.io/?vue=mobile) · [Visite guidée](https://szokks.github.io/?demo)

Une interface commune pour ordinateur, tablette et téléphone. Dès 1 100 px, le menu se trouve dans l’en-tête. En dessous, les quatre pages se trouvent dans la barre du bas. Le bouton du profil permet de configurer ou modifier le parcours. Sans profil, l’accueil reste accessible et les autres pages proposent de créer un profil ou d’essayer celui d’Inès.

## Développement

Avec Python 3, depuis la racine du dépôt, reconstruire les deux points d’entrée puis lancer le serveur local.

```sh
python3 tools/build.py . ""
python3 tools/build.py v2 ../
python3 tools/check.py
python3 -m http.server 8000
```

Ouvrir [le site local](http://localhost:8000/). Les fichiers générés sont versionnés pour GitHub Pages. Modifier les sources puis reconstruire avant chaque envoi. Le dossier `v2/` conserve le lien de l’ancien aperçu.

- `src/index.html` contient la navigation, les routes, le chargement à la demande et le rendu des gabarits.
- `src/component.js` regroupe le comportement partagé des pages, les thèmes, le menu de profil, le défilement et le nettoyage des écouteurs.
- `src/profile-menu.html` et `src/choix.html` contiennent les interfaces communes.
- `src/pages/<page>/` contient le gabarit français, les traductions anglaises, le script, les styles d’origine et les métadonnées de chaque page.
- `src/css/base.css` et `src/css/responsive.css` sont intégrés à `assets/css/app.css`. Les règles manuelles viennent après les classes calculées par `tools/build.py`.
- `assets/js/` contient le profil local, le configurateur et la visite guidée. `assets/data/` contient les données de la maquette. La carte est dans `carte.html`.
- Les anciens fichiers `pc.html` et `mobile.html` redirigent vers l’accueil adaptatif. Les anciens paquets `pc.js` et `mobile.js` ne sont plus chargés.

## Vérifications manuelles

1. Ouvrir le site en navigation privée. Contrôler les largeurs 320, 375, 768, 1 100 et 1 440 px, les deux langues et le zoom.
2. Choisir chacune des quatre étapes sur l’accueil. Vérifier le texte et l’exemple affiché.
3. Ouvrir Logement, essayer le profil d’Inès et parcourir les photos et les logements. Modifier un choix dans Contrats puis cocher une démarche et ouvrir les commissions.
4. Vérifier Précédent et Suivant, les flèches du clavier dans le menu, Échap et le retour du focus. Ouvrir le configurateur depuis l’avatar.
5. Vérifier `?choix`, `?demo`, `?vue=mobile` sur grand écran et les liens `#/Logement`, `#/Contrats`, `#/Demarches`.

Le profil est conservé dans le navigateur (`cleo-profil`), le brouillon dans la session (`cleo-profil-brouillon`). La maquette utilise des exemples et des tarifs de démonstration. Les actions simulées ne constituent pas des souscriptions.
