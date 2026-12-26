# Fishing Party

Jeu de pêche en 3D pour téléphone (et ordinateur), en français. Aucun outil à installer : ouvrir `index.html` suffit.

## Jouer

- Sur l'île : glisser le doigt pour marcher (ou piloter le bateau), toucher le bouton jaune pour entrer ou pêcher.
- En pêche : maintenir, glisser pour viser une ombre, relâcher. Au « ! », toucher vite.
- Pendant le combat : garder la tension dans le vert, lâcher quand le poisson tire, pencher du côté indiqué.
- Vendre les poissons au marché et les trouvailles à la salle des ventes.
- Sur ordinateur : flèches ou WASD (ZQSD en AZERTY), espace, souris.

## Code

| Fichier | Rôle |
| --- | --- |
| `js/data.js` | Contenu et équilibrage : lieux, poissons, objets, prix, défis |
| `js/models.js` | Modèles 3D (poissons, objets, pêcheur, bateaux) |
| `js/world.js` | L'île vue de dessus et les décors de pêche |
| `js/game.js` | Règles, déplacements, pêche, menus |
| `js/audio.js` | Sons et musique synthétisés |
| `js/three.min.js` | Three.js r159, licence MIT |

La partie est enregistrée dans le navigateur (`localStorage`, clé `fishing-party-v1`).

Polices : Lilita One et Nunito, licence SIL OFL 1.1.
