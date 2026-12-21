---
name: orbis-banque-contenus
description: Créer, enrichir ou mutualiser des banques de mots, phrases, questions et illustrations pédagogiques Orbis avec leurs identifiants et médias.
---

# Gérer une banque pédagogique

Repérer la source éditée, les scripts de génération, le format consommé et les exports. Dans le Musée des mots, comparer `src/lib/games/musee-vocabulaire/data/` et `static/vocabulaire/`. Museum.svelte importe un CSV et propose aussi un téléchargement. Vérifier les scripts de package.json avant de modifier un fichier généré. Dans GrammatAtelier, distinguer catalogue.js, questions.js et les règles de engine.js.

Conserver un identifiant stable par entrée et un code distinct pour la compétence. Documenter langue, objectif, prérequis, consigne, réponses admises, justification et ressources selon le format existant. Pour une image ou un texte externe, consigner la provenance et les conditions de réutilisation. Utiliser des exemples fictifs.

Détecter les identifiants dupliqués ou vides, les références manquantes et les questions équivalentes avec corrigés contradictoires. Comparer les formes normalisées sans effacer les différences évaluées. Préserver les identifiants utilisés par les sauvegardes. En cas de renommage, dresser la correspondance ancien → nouveau et vérifier la reprise.

Pour les lexiques, utiliser le contrôle audio décrit dans [maintenance](../orbis-maintenance/SKILL.md). Vérifier également les coordonnées des sprites, les variantes et les fichiers téléchargeables. Pour une banque partagée, charger un échantillon dans chaque activité consommatrice. Rapporter ajouts, conflits et entrées à relire.
