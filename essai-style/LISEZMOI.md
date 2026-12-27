# Le nouveau monde

Le jeu se reconstruit ici, petit à petit : formes simples et rondes, lumière de studio, ombres douces préparées d'avance. L'ancien jeu (racine du dépôt) sert de réserve d'idées.

- `decor.js`, `heros.js` : les formes. `terrain.js` : le grand lac, la plage, le chemin. `rendu.js` : la lumière, l'eau et ses ondes, la préparation des ombres.
- `jeu.js` : la marche, la caméra, le passage de la marche à la pêche.
- `canne.js` : la canne et les mains.
- `pechemonde.js` : le pont entre le monde et la pêche (matières, ondes, gouttes, seau, nénuphars, canards, leurres).
- `peche/` : la pêche elle-même, reprise de l'ancien jeu. `partie.js` : lancer, touche, combat, prise. `especes.js` : qui vit dans quel coin du lac. `fish.js`, `betes.js`, `fers.js` : les modèles. `peche.css` : l'affichage.
- `grain.js` : la petite image peinte qui donne la matière (pinceau, bois, tricot, écailles).
- `ombres.js` est fabriqué : ouvrir la page avec `?cuit`, puis `cuit()`. À refaire dès qu'une forme du décor change.
