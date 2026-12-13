# Cléo · prototype

Site : https://szokks.github.io

- `index.html` : seule page du prototype. Écrans ordinateur si la fenêtre fait 700 px ou plus, écrans téléphone en dessous ; bascule automatique au redimensionnement. `?vue=pc`, `?vue=mobile`, `?vue=auto` forcent un choix pour la session ; `?choix` ouvre la fenêtre de choix.
- `assets/pages/pc.js`, `assets/pages/mobile.js` : écrans des deux maquettes, chargés selon la mise en page.
- `assets/data/` : données partagées (campus, logements, traductions, adresses de Nancy).
- `carte.html` : carte du secteur (Leaflet).
- `pc.html`, `mobile.html` : anciennes adresses, redirigées vers `index.html`.
- `assets/js/profil.js` : profil enregistré dans le navigateur (localStorage `cleo-profil`), reconnaissance des fournisseurs (RED by SFR, Nickel…), verdict « tu as déjà la meilleure offre » et adaptation de la page Contrats. Verrou des pages : seul l’accueil est ouvert tant que le profil n’est pas enregistré.
- `assets/js/configurateur.js` : le configurateur en fenêtre (toi, logement, besoins, contrats actuels, récap), ouvert par « Configurer mon parcours » et par l’écran Profil sur téléphone. Le profil d’exemple (Inès) garde les pages d’origine.
- `assets/js/demo.js` : démonstration guidée de l’accueil (`?demo`, ou bouton dans la fenêtre `?choix`). Bulles en français ou en anglais, écrans ordinateur et téléphone ; flèches du clavier et Échap.
