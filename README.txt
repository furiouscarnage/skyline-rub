SKYLINE RUN — build corrigee
Base : Three.js 0.187.0 (depot fourni).
Licence Three.js : MIT, voir THREE-LICENSE.txt.

IMPORTANT — POUR LANCER LE JEU
Les navigateurs Android bloquent souvent les modules JavaScript lorsqu'on ouvre index.html directement depuis un ZIP ou le gestionnaire de fichiers.
Il faut publier/deployer le dossier sur un hebergement HTTPS (par exemple GitHub Pages ou Netlify), puis ouvrir l'URL dans Chrome.
Conserver ensemble index.html, game.js et three.module.js.

COMMANDES
Manette compatible Gamepad API :
- Stick gauche : déplacement
- A / Croix (ou B selon la manette) : saut
- Start : recommencer
Après connexion Bluetooth, revenir dans le jeu et appuyer une fois sur un bouton pour réveiller la détection Gamepad du navigateur.
Si le navigateur affiche « Gamepad indisponible », il ne prend pas en charge l'API ou le contexte n'est pas sécurisé (HTTPS).

Tactile : joystick à gauche, SAUT à droite.
Mode paysage recommandé.
