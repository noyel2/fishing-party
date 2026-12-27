# Fishing Party

Jeu de pêche en monde ouvert, pensé pour le téléphone. Une île entière à parcourir à pied, en float tube, en bateau ou en voiture, et de l'eau partout où lancer sa ligne. Le tout en dessin animé : contours à l'encre, ombres franches, poissons à gros yeux.
Ouvre `index.html` : aucune installation, aucune compilation.

## Se promener
- Vue de dessus, le nord toujours en haut. **Marcher** : pose le pouce n'importe où et glisse. **Zoomer** : pince à deux doigts, ou molette. Ordinateur : ZQSD ou flèches, E pour agir, F pour pêcher, M carte, I sac.
- Les arbres se baissent quand ils cachent le personnage. Pastille jaune : boutique. Pastille rouge : un service à rendre.
- **Pêcher** : le bouton rouge apparaît dès qu'il y a de l'eau devant toi. La caméra plonge sur le personnage et arrive dans ses yeux. « Marcher » pour repartir.
- **Monter sa canne** : leurre pour la surface, bouchon et appât pour choisir la profondeur (surface, entre deux eaux, fond).
- **Quatre façons de pêcher** : leurre, bouchon, mouche et aimant. L'aimant remonte des objets que Pistache transforme (vélo, montgolfière, lampe du phare).
- **Se déplacer** : à pied, à vélo, en voiture, en float tube, en bateau ou en montgolfière.
- **Le carnet** (icône bleue) : l'histoire de la photo déchirée, dix mystères, huit merveilles et les défis. La flèche en haut de l'écran montre la suite.
- Le monde, les boutiques et les règles sont décrits dans [MONDE.md](MONDE.md).

## Pêcher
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
- **Bestiaire** : le livre en haut à gauche montre les 109 prises, leurs caractéristiques, leur capacité et des indices sur celles qui manquent. L'ambiance et la distance du lancer changent ce qui mord.
- **Ambiances** : le soleil en haut à gauche permet d'en choisir une parmi neuf, ou de les laisser changer toutes les deux prises.
- Ordinateur : souris ou flèches pour la canne, Espace pour le moulinet.

## Fichiers
| Fichier | Rôle |
| --- | --- |
| `js/carte.js` | forme de l'île : zones, rives, rivières, chemins, relief |
| `js/world.js` | rendu, lumière, eau et ondes, lac du départ |
| `js/ile.js` | sol découpé en parts, forêts, rochers, herbes |
| `js/lieux.js` | maisons, pontons, ponts, portails, coffres, véhicules |
| `js/perso.js` | personnages et leurs gestes |
| `js/figurines.js` | les huit personnages à jouer : formes, visages, mimiques, course, couleurs des mains |
| `js/monde.js` | balade, caméra, habitants, quêtes, véhicules, météo |
| `js/menus.js` | dialogues, boutiques, sac, préparation de la canne, carte |
| `js/materiel.js` | cannes, moulinets, hameçons, appâts, prix |
| `js/especes.js` | poissons réels et où vit chaque prise |
| `js/gear.js` | canne qui plie, moulinet, mains, fil, leurre |
| `js/fish.js` | modèles de poissons, boîte à outils des autres modèles, tirage |
| `js/betes.js` | les 50 autres prises, raretés et capacités |
| `js/coins.js` | ronds d'eau à viser et ombre du leurre |
| `js/bestiaire.js` | écran du bestiaire |
| `js/look.js` | ambiances : couleurs, lumière, météo |
| `js/sound.js` | sons synthétisés |
| `js/game.js` | gestes, comportement des poissons, combat, caméra |
| `js/mains.js` | mains sculptées, trois doigts et un pouce : prise de canne et manivelle pincée |
| `js/histoires.js` | histoire en chapitres, mystères, carnet, surprises |
| `js/merveilles.js` | huit grands lieux où s'installer (manège, géant, source chaude…) |
| `js/nature.js` | bêtes, oiseaux, papillons, pétales et lucioles |
| `js/fers.js` | prises à l'aimant et recettes de l'atelier |
| `js/engins.js` | vélo et montgolfière |
| `js/icones.js` | images 3D des objets et portraits dans les menus |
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

## Rendu

Deux styles, au choix dans le panneau Ambiance (en vue pêche) :

- **Doux et lumineux** (par défaut) : lumière enveloppante, rebond de couleur du sol, liseré de ciel, ombres douces, quatre lampes proches qui éclairent vraiment le décor (feu de camp, lampadaires, phares, cristaux), et une lueur autour des zones claires. Esprit road-trip et camping-car.
- **Bande dessinée** : deux tons, traits d'encre, trame de points.

Tout passe par `lkC` (0 = BD, 1 = doux), `lkE` (force des lampes) et `W.rendu()`. La lueur se coupe d'elle-même si le téléphone peine.

## La maquette

La vue de dessus ressemble à une petite maquette posée sur une table : jouets aux formes rondes, herbe peinte, ombres douces.

- `js/plan.js` : la carte, dessinée lieu par lieu. Chaque `lieu(x, z, orientation, rayon, modèle)` est un vrai endroit (potager, verger, bivouac, ruines, igloos…). Entre les lieux, la forêt est pleine et le bord des chemins est habillé. Pour ajouter un endroit : écrire un modèle dans `M`, puis le poser le long d'un chemin.
- `js/maquette.js` : la boîte à jouets, toutes les formes (arbres, plantes, mobilier, bêtes).
- `js/cuisson.js` : le sol « cuit ». La peinture du terrain, ses ombres et le sombre sous les objets sont calculés une fois, case par case, dans une grande image qui suit le joueur.
- Vu de dessus, les ombres ne sont refaites que si l'on avance, et de jour aucun effet n'est ajouté sur l'image : c'est plus net et plus léger.
- `etal` dans `js/world.js` : l'étalonnage (contraste, profondeur, saturation), commun au décor et à l'eau.
- `FIN` et `MARQUE` dans `js/world.js` : taille et force des motifs (points, lignes, vagues, croix), réglées comme dans `essai-style`.
- `Perso.court` : la course du joueur (genoux, coudes, rebond, écrasement, penché dans les virages). La vitesse et la réponse au pouce sont dans `bouge` (`js/monde.js`).

