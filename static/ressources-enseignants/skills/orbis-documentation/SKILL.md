---
name: orbis-documentation
description: Créer ou actualiser les README Orbis pour les jeux, cours, ateliers, routes et services techniques avec des indications vérifiables pour un novice et une IA.
---

# Documenter Orbis

Lire le README existant, celui du parent et le code réellement exécuté. Choisir un parcours représentatif et le suivre de l’entrée à la sortie. Conserver les informations historiques encore utiles en les distinguant du comportement actuel.

Ouvrir par le but, le public, l’accès et un premier essai concret. Décrire les étapes visibles, puis relier action, fichier responsable, donnée produite et écran suivant. Utiliser des liens relatifs depuis le README. Décrire les dépendances et la procédure de modification la plus fréquente.

- Jeu. Expliquer moteur, modes, progression, conditions de réussite, aides, reprise et limites pédagogiques.
- Cours ou atelier. Distinguer théorie, sélection, banque, correction, fiche et corrigé. Illustrer l’ajout d’une compétence avec un code existant. Comparer `static/cours/francais/grammatelier/README.md`.
- Route. Indiquer URL, paramètres, catalogue, pages secondaires et retour. Renvoyer au moteur pour les règles.
- Service. Documenter appelants, contrat, erreurs, comportement hors ligne et version des données. Séparer sauvegarde locale, envoi distant et affichage enseignant. Ne pas déduire la configuration distante des fichiers SQL.

Vérifier les chemins, les liens et les commandes dans package.json et les scripts de tests. Distinguer commandes proposées et essais effectivement réussis. Ne publier ni identifiants privés ni données réelles. Pour une mise à jour multiple, dresser la liste des README créés, modifiés et encore manquants.
