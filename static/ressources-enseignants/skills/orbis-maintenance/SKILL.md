---
name: orbis-maintenance
description: Inventorier les fichiers obsolètes, doublons, médias et dépendances d’Orbis ou effectuer un nettoyage ciblé demandé.
---

# Entretenir le dépôt

Lire git status et distinguer fichiers suivis, modifications en cours, archives, sorties de compilation et ressources publiées. Refaire les mesures sur l’état courant. Pour un inventaire seul, conserver les fichiers en place.

1. Comparer les tailles puis les octets des copies. Chiffrer séparément le gain maximal sur disque et les transferts réellement mesurés. Deux URL publiques peuvent avoir des utilisateurs différents.
2. Rechercher chemins exacts, noms interpolés, imports, CSS, catalogues, scripts de génération, tests et téléchargements. Pour les routes, vérifier les liens internes, anciennes adresses et accès directs. Une route absente du menu peut être une page secondaire.
3. Pour les voix du Musée et d’English Lab, exécuter depuis la racine `python3 static/ressources-enseignants/skills/orbis-maintenance/scripts/audio.py`. Le script compare les identifiants des CSV importés aux noms attendus par audioPath. Un fichier hors lexique demande une enquête sur les anciennes versions et les autres consommateurs. Un nom concordant ne garantit pas le contenu sonore.
4. Classer chaque piste comme utilisée, mutualisable après adaptation, à vérifier ou supprimable avec preuve. Indiquer chemin, taille, consommateur et risque. Conserver les archives documentées et les migrations historiques sans décision explicite de retrait.
5. Si le nettoyage est demandé, procéder par famille, préserver les travaux en cours et prévoir une restauration. Vérifier les références modifiées dans le build avec le préfixe de production, puis tester le parcours concerné. Rapporter le gain réellement mesuré.
