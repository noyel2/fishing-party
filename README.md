# Fishing Party

Jeu de pêche en 3D à la première personne, pensé pour le téléphone. Un ponton, un lac de montagne, une canne.
Ouvre `index.html` : aucune installation, aucune compilation.

## Jouer
- **Lancer** : tire le doigt vers le bas pour armer la canne, puis fouette vers le haut. Touche l'écran en vol pour freiner le leurre. Glisse de côté pour viser.
- **Animer** : petits coups vers le bas pour faire claquer le leurre à la surface.
- **Ferrer** : quand l'eau explose, tire vers le bas ou mouline.
- **Combattre** : maintiens le moulinet (glisse vers le haut pour aller plus vite), lâche-le quand le poisson démarre.
- Ordinateur : souris pour la canne, Espace pour le moulinet.

## Fichiers
| Fichier | Rôle |
| --- | --- |
| `js/world.js` | lac, forêt, ponton, camping-car, eau et ondes |
| `js/gear.js` | canne qui plie, moulinet, mains, fil, leurre |
| `js/fish.js` | espèces et modèles de poissons |
| `js/sound.js` | sons synthétisés |
| `js/game.js` | gestes, comportement des poissons, combat, caméra |
| `js/assets.js` | arbres, rochers, herbe et mains, préparés à l'avance |

## Sources
- three.js r159, licence MIT.
- Arbres, rochers, herbe et fleurs : EZ-Tree de Daniel Greenheck, licence MIT ; écorces de TextureCan et Poly Haven.
- Mains : `@webxr-input-profiles/assets`, licence MIT, Amazon.
- Polices Lilita One et Nunito, licence OFL.

L'ancienne version (carte, boutiques, tournois) reste dans l'historique git, commit `d53d80c`.
