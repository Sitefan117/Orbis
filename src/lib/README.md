# lib

**Rôle du dossier :** Fonctions et composants réutilisables, séparés des pages.

## Sous-dossiers

| Dossier | Rôle |
|---|---|
| [`client/`](./client/README.md) | Ancien emplacement conservé comme repère ; les services partagés sont dans `orbis/`. |
| [`games/`](./games/README.md) | Moteurs et composants propres aux jeux ; chaque jeu garde ses règles. |
| [`orbis/`](./orbis/README.md) | Services transversaux facultatifs : catalogue, profil local, résultats. |
| [`server/`](./server/README.md) | Code exécuté côté serveur : résultats, authentification et base. |

## Fichiers


## Précautions

Les modules de navigateur et serveur n’ont pas le même environnement. Ne pas importer un module serveur dans une page publiée statiquement. Avant de changer une API partagée, chercher tous ses appelants, préserver les formats de données existants et adapter les tests. Une règle propre à une activité reste dans `games/<jeu>/`.
