# Fishing Party

Jeu de pêche arcade pour téléphone (et ordinateur), en français. Aucun outil à installer : ouvrir `index.html` suffit.

## Jouer

- Maintenir pour armer, relâcher pour lancer.
- Laisser couler ; maintenir pour remonter. Au « ! », toucher vite pour ferrer.
- Pendant le combat, garder la tension dans le vert et lâcher quand le poisson tire.
- Sur ordinateur : souris ou barre d'espace.

## Code

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Tout le contenu et l'équilibrage : lieux, poissons, objets, prix, défis |
| `js/draw.js` | Dessins (poissons, objets, pêcheur, bateaux) |
| `js/audio.js` | Sons et musique synthétisés |
| `js/game.js` | Règles, menus, rendu |

La partie est enregistrée dans le navigateur (`localStorage`, clé `fishing-party-v1`).

Polices : Lilita One et Nunito, licence SIL OFL 1.1.
