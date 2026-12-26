# Fishing Party

Jeu de pêche en 3D à la première personne, pensé pour le téléphone. Un ponton, un lac de montagne, une canne, le tout en dessin animé : contours à l'encre, ombres franches, poissons à gros yeux.
Ouvre `index.html` : aucune installation, aucune compilation.

## Jouer
- **Lancer** : tire le doigt vers le bas pour armer la canne, puis fouette vers le haut. Glisse de côté pour viser. Une jauge dorée annonce la charge maximale.
- **Viser** : les ronds d'eau où sautent des petits poissons mordent plus vite et mieux, surtout les dorés. Touche le haut de l'écran pendant le vol pour freiner le leurre ; son ombre montre où il va tomber.
- **Animer** : petits coups vers le bas pour faire claquer le leurre à la surface.
- **Ferrer** : quand l'eau explose, tire vers le bas.
- **Pomper et mouliner** : garde le pouce posé, n'importe où. Vers le bas, la canne se lève et tire le poisson. Vers le haut, elle s'abaisse et ça mouline fort. Canne basse et pouce immobile, ça mouline normalement ; canne haute, le moulinet s'arrête.
- **Quand il démarre** : laisse-le filer, canne haute ou doigt levé. Tirer ou mouliner contre lui finit par casser le fil.
- **Pencher la canne** : glisse à gauche ou à droite, canne haute ou basse. Le poisson est entraîné de ce côté, un grand coup sec le secoue, et le leurre zigzague quand tu moulines.
- **Fatiguer le poisson** : penche la canne à l'opposé de sa course, et enchaîne les coups de pompe. La barre montre la force qui lui reste.
- **Enchaîner** : ferrer tout de suite, retourner le poisson, lever la canne quand il souffle. Chaque bon geste monte le compteur (×2, ×3…) et le fatigue un peu plus. Forcer sur le fil remet à zéro.
- **Coup sec** : quand il saute, tire vers le bas pour le faire voler vers toi.
- **Sortir la prise** : au pied du ponton, un grand coup vers le bas l'arrache à l'eau.
- **Lire le fil** : il jaunit puis rougit quand il va casser.
- **Série** : chaque prise d'affilée rend les raretés plus fréquentes. Une prise perdue peut revenir mordre, un peu plus grosse.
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
| `js/coins.js` | ronds d'eau à viser et ombre du leurre |
| `js/bestiaire.js` | écran du bestiaire |
| `js/look.js` | ambiances : couleurs, lumière, météo |
| `js/sound.js` | sons synthétisés |
| `js/game.js` | gestes, comportement des poissons, combat, caméra |
| `js/mains.js` | mains sculptées : prise de canne et manivelle pincée du bout des doigts |
| `js/vivant.js` | canards et nénuphars qui réagissent |

## Sources
- three.js r159, licence MIT.
- Polices Lilita One et Nunito, licence OFL.

L'ancienne version (carte, boutiques, tournois) reste dans l'historique git, commit `d53d80c`, et la version au décor réaliste dans `e0a74f3`.

## Démarrage

Un seul programme graphique par matière (l'épaisseur du trait et la brume sont des réglages), compilés ensemble sans figer la page. Les prises de main secondaires se sculptent juste après l'affichage. Si un lancement ne va pas au bout, le suivant part en version légère (`LEGER` dans `index.html`) ; une panne s'affiche à l'écran avec sa raison.

## Fluidité

Ce qui coûte, c'est le nombre de pixels calculés, pas le nombre d'objets.

- Mains dessinées en premier, ciel en dernier : rien n'est calculé derrière autre chose.
- Forêt et herbe découpées en parts, ignorées hors du champ.
- Prises préparées une à une au calme (`chauffe` dans `game.js`), pour éviter les à-coups.
- `W.pace` baisse un peu la définition sous 52 images par seconde, et la rend si ça ne sert à rien.
