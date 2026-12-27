# Le nouveau monde

Le jeu se reconstruit ici, petit à petit : formes simples et rondes, lumière de studio, ombres douces préparées d'avance. L'ancien jeu (racine du dépôt) sert de réserve d'idées.

- `decor.js`, `heros.js` : les formes. `terrain.js` : les eaux (grand lac, mare du bois, lac gelé, Zigzague, mer, lagon, îlots), les chemins, les pontons et le pont ; `neige(x, z)` dit où il neige (sol blanc, glace qui glisse, flocons). `lieux.js` : ce qui remplit chaque lieu (lac gelé, forêt, moulin, phare, plage, lagon, large). `vie.js` : ce qui y bouge (moulin, cascade, feu, phare, lucioles, mouettes, coffre, glaçons, pingouins, aurore) et les noms sur la carte. `rendu.js` : la lumière, l'eau et ses ondes, la préparation des ombres.
- `jeu.js` : la marche, la caméra, le passage de la marche à la pêche. Les lieux se construisent par petites tranches une fois la partie lancée, pour démarrer vite.
- `voiture.js`, `bateau.js`, `marchands.js`, `habitants.js`, `persos.js`, `meteo.js`, `livre.js` : véhicules, village, temps qu'il fait, carnet.
- `plan.js` : la carte de l’île tenue à deux mains (dessin fait par petits bouts dans les temps morts, dépliage, loupe, fiche de chaque lieu). Elle s’ouvre avec son bouton ou en continuant de dézoomer au-delà de `ZMAX` ; `LV` dans `jeu.js` est celui des deux (carnet ou carte) qu’on a en mains.
- `canne.js` : la canne et les mains.
- `pechemonde.js` : le pont entre le monde et la pêche (matières, ondes, gouttes, seau, nénuphars, canards, leurres).
- `peche/` : la pêche elle-même, reprise de l'ancien jeu. `partie.js` : lancer, touche, combat, prise. `especes.js` : qui vit dans quel coin du lac. `nouveaux.js` : les quarante prises ajoutées aux quatre premières zones. Le gros manteau (Zélie, 1500 pièces) ouvre le Lac Gelé : sans lui, `gelee()` dans `jeu.js` te change en glaçon.
- `canyon.js` : le tremplin, le saut au-dessus du ravin (turbo à 4000 pièces chez Mado), le levier et le pont qui reste baissé (`S.pontC`). `fish.js`, `betes.js`, `fers.js` : les modèles. `peche.css` : l'affichage.
- `souterrain.js` : la forme de la Grotte aux Cristaux (salle, grand lac, cinq baies, chemins), placée loin à l'ouest, à x = -300. `grotte.js` : la fente près de la mine, le trou qui s'ouvre au détecteur (`S.grotte`), tout le décor (construit à la première descente), l'échelle et le toboggan. Dans `peche/`, `co: ['cristal', …]` dit dans quelles baies vit une espèce ; `W.baie(x, z)` donne la baie.
- `grain.js` : la petite image peinte qui donne la matière (pinceau, bois, tricot, écailles).
- `terres.js` : tout ce que l’agrandissement a ajouté (pied du Vieux Pic, canyon, marais, étangs, îlots, relief au loin). `terrain.js` fixe la forme de l’île entière.
- `detecteur.js` : le détecteur de métaux (trésors tirés au sort chaque jour, balayage au doigt, pelle, fiche de la trouvaille). `tresors.js` : la liste des trésors et leurs dessins, gonflés en 3D. `dessous.js` : le Grille-Pain à ramasser au phare, monsieur Taupin et son troc, les boîtes de Papi, les lumières sous le lac, le rond dans l’herbe.
- `ombres.js` et `ombres2.js` sont fabriqués (un caractère par sommet : le décor du départ d’abord, le reste ensuite) : ouvrir la page avec `?cuit`, puis `cuit()`. À refaire dès qu'une forme du décor change (la console affiche « ombres à refaire »).
- Visites d'essai : `#grotte` au bout de l'adresse (ou Options, secret, « Visiter tout de suite ») arrive droit dans un lieu, avec une partie à part (`fp-visite-1`). Liste `VISITES` dans `menus.js`.
