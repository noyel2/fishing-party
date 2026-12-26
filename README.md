# Fishing Party

Jeu de pêche en 3D à la première personne, pensé pour le téléphone. Un ponton, un lac de montagne, une canne, le tout en dessin animé : contours à l'encre, ombres franches, poissons à gros yeux.
Ouvre `index.html` : aucune installation, aucune compilation.

## Jouer
- **Lancer** : tire le doigt vers le bas pour armer la canne, puis fouette vers le haut. Glisse de côté pour viser.
- **Animer** : petits coups vers le bas pour faire claquer le leurre à la surface.
- **Ferrer** : quand l'eau explose, tire vers le bas ou mouline.
- **Mouliner** : laisse le doigt appuyé en bas de l'écran. Lâche quand le poisson démarre, sinon le fil casse.
- **Bouger la canne** : glisse le doigt, même pendant que tu moulines. Vers le bas pour la lever, à gauche ou à droite pour la pencher.
- **Fatiguer le poisson** : penche la canne à l'opposé de sa course, lève-la puis mouline pendant qu'elle redescend. La barre montre la force qui lui reste.
- **Enchaîner** : ferrer tout de suite, retourner le poisson, lever la canne quand il souffle. Chaque bon geste monte le compteur (×2, ×3…) et le fatigue un peu plus. Forcer sur le fil remet à zéro.
- **Coup sec** : quand il saute, tire vers le bas pour le faire voler vers toi.
- **Mode triche** : le petit poisson en haut à gauche permet de choisir la prise et la taille. Ces prises ne comptent pas dans les records.
- **Bestiaire** : le livre en haut à gauche montre les 56 prises, leurs caractéristiques, leur capacité et des indices sur celles qui manquent. L'ambiance et la distance du lancer changent ce qui mord.
- **Ambiances** : le soleil en haut à gauche permet d'en choisir une parmi neuf, ou de les laisser changer toutes les deux prises.
- Ordinateur : souris ou flèches pour la canne, Espace pour le moulinet.

## Fichiers
| Fichier | Rôle |
| --- | --- |
| `js/world.js` | lac, forêt, ponton, camping-car, eau et ondes |
| `js/gear.js` | canne qui plie, moulinet, mains, fil, leurre |
| `js/fish.js` | modèles de poissons, boîte à outils des autres modèles, tirage |
| `js/betes.js` | les 50 autres prises, raretés et capacités |
| `js/bestiaire.js` | écran du bestiaire |
| `js/look.js` | ambiances : couleurs, lumière, météo |
| `js/sound.js` | sons synthétisés |
| `js/game.js` | gestes, comportement des poissons, combat, caméra |
| `js/assets.js` | géométrie des mains |

## Sources
- three.js r159, licence MIT.
- Mains : `@webxr-input-profiles/assets`, licence MIT, Amazon.
- Polices Lilita One et Nunito, licence OFL.

L'ancienne version (carte, boutiques, tournois) reste dans l'historique git, commit `d53d80c`, et la version au décor réaliste dans `e0a74f3`.
