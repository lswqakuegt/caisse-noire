# Caisse noire

Jeu d'ouverture de caisses en 3D, à installer sur l'écran d'accueil d'un iPhone ou d'un téléphone Android. Il fonctionne sans internet après la première ouverture.

Tout est fictif : skins et caisses inventés, dollars fictifs sans valeur réelle. Jeu indépendant, sans lien avec Valve.

Trois onglets : Caisses (un seul bouton, on glisse pour changer de caisse), Inventaire et Jeux (mini-jeux, cadeaux, équipe, échanges). L'écran des caisses est dans `js/scene.js`.

À chaque mise à jour, changer le numéro `V` en haut de `sw.js`.

## Installer

- iPhone, dans Safari : Partager, puis « Sur l'écran d'accueil ».
- Android, dans Chrome : le jeu propose un bouton « Installer ». Sinon, les trois points, puis « Ajouter à l'écran d'accueil ». Les mises à jour se font toutes seules.

La partie reste dans le téléphone. Le jeu garde aussi une copie par jour (cinq au plus), à reprendre depuis le profil. Effacer les données du navigateur efface tout : le profil donne un code à garder ailleurs.

« Protéger ma partie » (profil) l'envoie aussi en ligne. Le jeu donne quatre mots : ils rouvrent la partie sur n'importe quel téléphone. La partie est chiffrée dans le téléphone avant de partir : le serveur ne reçoit ni les mots, ni le pseudo, ni rien de lisible. Sans cette protection, rien n'est envoyé. « Effacer ma partie en ligne » la supprime du serveur. Quatre mots perdus ne se retrouvent pas : personne d'autre ne les a.

## Modèles 3D

Les armes, les couteaux et les gants sont des modèles originaux, dessinés dans Blender pour ce jeu : volumes massifs, métal sombre usé, couleur vive réservée à la peinture. Ils ne reprennent aucun fichier d'un autre jeu.

- `img/forge3.bin` et `img/forge4.bin` : les 42 modèles et leurs reliefs cuits.
- `img/neuf.bin`, `img/usure1.bin` à `img/usure4.bin` (une par niveau d'usure), `img/catch.bin` et `img/rayonx.bin` : les vignettes, caisses, clés, porte-bonheurs, stickers et décors, rendus à partir du jeu lui-même.

Jusqu'à la version 24, les armes étaient tirées de photos libres de Wikimedia Commons. Leurs crédits restent dans l'historique du dépôt.

## Sons

Bruits de métal et de bois : « 100 CC0 metal and wood SFX » par rubberduck, domaine public (CC0), https://opengameart.org/content/100-cc0-metal-and-wood-sfx
Le reste est calculé par le jeu.
