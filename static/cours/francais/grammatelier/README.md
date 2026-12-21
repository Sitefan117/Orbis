# Gramm’Atelier — guide de reprise

Gramm’Atelier est un générateur de cours et d’exercices de grammaire française intégré à Orbis. Il s’inspire de l’atelier de calcul mental (ACM) : l’enseignant ou l’élève choisit librement des compétences, puis travaille en ligne ou imprime des documents. Il ne s’agit pas d’un parcours à déblocage automatique.

- Atelier : `index.html` ; cours et dossiers : `aide-memoire.html`.
- En production : https://sitefan117.github.io/Orbis/cours/francais/grammatelier/index.html
- Public visé : élèves aux besoins variés, notamment en enseignement spécialisé ; exemples adaptés à l’âge sans infantilisation.
- Périmètre actuel : 42 compétences présentées comme le dossier 1H–8H, plus deux compléments facultatifs. Les années sont indicatives et les prérequis ne bloquent pas la sélection. Ce catalogue est un outil de travail : il ne prouve pas à lui seul la couverture exhaustive du PER ni la conformité aux MER, à vérifier sur les documents officiels disponibles.

## Utilisation

1. Choisir les compétences, individuellement ou par chapitre ; « Tout cocher » sélectionne le périmètre 1H–8H et exclut les deux compléments.
2. Choisir **Fiches imprimables**, **Entraînement en ligne**, **Séance complète** ou **Dossier complet**. L’entraînement mélange les compétences ; une séance complète porte sur une seule compétence, avec théorie, six exercices et six questions de validation sans aide.
3. Pour un dossier complet, sélectionner les compétences puis imprimer séparément le dossier élève et le corrigé. La page propose aussi une production écrite facultative. Garder la même page ouverte pour conserver le même tirage dans les deux impressions. Le navigateur permet généralement d’enregistrer en PDF.
4. Une séance en ligne terminée affiche un bilan. Pour le suivi enseignant, l’élève doit être connecté à son propre compte Orbis **avant** de commencer ; le paramètre `eleve` est un nom d’affichage, pas une authentification.

Il n’y a pas de choix de niveau imposé : les banques sont réparties en trois tiers de difficulté croissante. Les quantités proposées pour une fiche ou un entraînement sont 10, 20 ou 30, avec au moins une question par compétence sélectionnée.

## Architecture et fichiers

Application statique HTML/CSS/JavaScript natif, sans compilation JavaScript propre à l’atelier. Les scripts classiques exposent des objets globaux et leur ordre de chargement compte :

| Fichier | Rôle |
| --- | --- |
| `index.html` | Sélection et interface des quatre modes. |
| `aide-memoire.html` | Structure de l’aide-mémoire et constructeur de dossier. |
| `catalogue.js` | `GrammarCatalogue` : chapitres, codes stables, années indicatives, prérequis, objectifs, méthodes, exemples, manipulations, et les 44 leçons détaillées (teach) avec schémas. |
| `questions.js` | `GrammarBanks` : énoncés, réponses et paramètres de chaque banque. |
| `engine.js` | `GrammarEngine` : tirage, découpage par difficulté, correction, synthèse, schémas de mots annotés et théorie commune. |
| `app.js` | Sélection, séance en ligne, aides, correction, chronométrage, aperçu de fiche et bilan. |
| `memory.js` | Génération de l’aide-mémoire, sélection du dossier, corrigé et impression. |
| `results.js` | `GrammarResults` : enregistrement local des bilans et synchronisation distante. |
| `context.js` | Conservation du contexte de navigation et du paramètre `eleve`. |
| `style.css`, `grammar.css` | Présentation commune et éléments pédagogiques. |
| `worksheet.css`, `course-print.css` | Mise en page et règles d’impression des fiches et du dossier. |
| `nox-poses.png` | Illustration utilisée par l’interface. |

`index.html` charge `catalogue.js` → `questions.js` → `engine.js` → `results.js` → `app.js`. L’aide-mémoire charge les trois premiers puis `memory.js`. Les deux pages chargent aussi `../../../orbis/catalog-return.js` avec `data-orbis-navigation-only` et `context.js`. Préserver cet attribut : il maintient le retour au catalogue sans ajouter le suivi générique à celui de Gramm’Atelier.

L’entrée du catalogue Orbis se trouve dans `src/lib/orbis/catalog/courses.ts` et le chemin partagé dans `src/lib/orbis/catalog/course-paths.ts`. Le site est construit par SvelteKit/Vite et publié en statique sous le préfixe `/Orbis` ; les chemins relatifs de l’atelier doivent rester compatibles avec ce préfixe. Les routes serveur locales ne deviennent pas des API sur GitHub Pages.

## Ajouter ou modifier une compétence

1. Dans `catalogue.js`, ajouter une entrée via `skill(...)` dans un ordre où les prérequis existent déjà. Garder les codes `G...` stables : ils servent aux liens, aux sélections et aux résultats. Définir objectif, méthodes, exemples, manipulation et `visual` pour les aides. Ajouter aussi un appel `teach(code, titre, explication, étapes, exemple1, exemple2, pratique)` ; les étapes sont séparées par `|` et chaque exemple comprend question, analyse, vérification et schéma (segments `étiquette|contenu` séparés par `;`, rangées séparées par `~`). Marquer `extra` si la compétence ne fait pas partie de la sélection 1H–8H.
2. Dans `questions.js`, ajouter `banks.G...` avec `task`, éventuellement `kind`, `labels`, `choices`, et `items` sous forme de paires `[énoncé, réponse]`. Prévoir **au moins 20 énoncés distincts**, ordonnés du plus accessible au plus complexe : le moteur découpe le tableau en trois tiers avant de mélanger chaque tiers. Vérifier la qualité grammaticale, le sens des phrases et l’absence d’ambiguïté ; les tests automatiques ne remplacent pas cette relecture.
3. Les réponses à plusieurs champs sont séparées par `|`. Pour les questions à choix, chaque réponse doit correspondre exactement à une option. Les types `oral`, `locate` et `verb` ont des traitements spécifiques dans l’interface et l’impression : les examiner avant d’en créer ou modifier. La ponctuation de G103 est évaluée avec une règle particulière. `engine.js` normalise certaines variantes et abréviations ; étendre avec prudence pour ne pas accepter une réponse fausse.
4. Vérifier l’aperçu **et** le corrigé, en ligne et sur papier. Une banque doit convenir au mode imprimé comme au mode interactif. Une consigne de repérage demande une action adaptée au support. Vérifier les illustrations, aides et libellés pour qu’ils ne révèlent pas la réponse avant validation.
5. Exécuter les tests ci-dessous et contrôler les prérequis, le catalogue, l’accessibilité et les liens. Un ajout ne suffit pas à établir son alignement PER/MER : documenter les sources et faire relire les choix didactiques.

`engine.js` fournit notamment `generate(...)`, `dossier(...)`, `completeSession(...)` et `grade(...)`. Un dossier contient par défaut 12 questions d’entraînement et 6 de validation par compétence, tirées sans chevauchement. La séance complète utilise 6 questions d’entraînement et 6 de validation. Les 44 leçons possèdent une explication conceptuelle, trois étapes, deux exemples distincts résolus et vérifiés, chacun illustré par des groupes annotés, ainsi qu’une application autonome. `theory()` est le rendu commun à la séance et à l’aide-mémoire. `illustration()` produit aussi le schéma d’aide historique. Les 88 schémas des exemples sont créés à partir des rangées `lesson.examples[].visual` ; le PDF hors ligne reprend les mêmes données. Les mots restent sélectionnables et les étiquettes visibles en noir et blanc.

## Résultats et confidentialité

`app.js` mesure le temps actif et le temps par question, en suspendant le chronomètre quand la page est masquée ou que l’élève n’est pas en train de répondre. À la fin, `GrammarResults.report(...)` enregistre un événement par compétence dans `localStorage` sous `orbis:activity-events:v1`. Les événements d’une même séance partagent un `sessionId`. Les données comprennent notamment réponses et corrections, aides, compteurs et durées : les traiter comme des données scolaires personnelles.

`results.js` lit la session `orbis:supabase-session:v1` dans le stockage local ou de session. Si un compte est associé et que la connexion est valide, il envoie les événements en attente à la table Supabase `activity_events` via son API REST. `event_id` permet d’éviter les doublons ; `occurred_at` est transmis. Une erreur réseau laisse le bilan en attente ; un nouvel essai a lieu à l’ouverture, au retour en ligne ou à l’envoi d’un bilan. Un événement ne doit pas être transmis sous un autre propriétaire. Une séance commencée sans compte reste locale et n’est pas rattachée rétroactivement à un compte ultérieur. Le stockage local peut être effacé par le navigateur : il ne constitue pas une garantie de sauvegarde distante.

La clé publiée dans le client est une clé publique, pas un secret serveur : la sécurité dépend des règles d’accès côté Supabase. Ne jamais ajouter de mot de passe, jeton utilisateur ou clé privilégiée au dépôt. Avant toute modification de contrat, vérifier les politiques et migrations Supabase, les consommateurs de `activity_events` et le tableau enseignant. Ne pas déduire que la synchronisation fonctionne en production uniquement à partir des tests simulés.

## Vérifications et lancement

Depuis la racine d’Orbis :

```sh
npm install
npm run dev
node --test tests/grammatelier.test.cjs tests/grammatelier-results.test.cjs
npm run check
npm run build
```

Ouvrir l’URL locale indiquée par Vite avec `/cours/francais/grammatelier/index.html` ; vérifier le préfixe réellement configuré si nécessaire. Les tests ciblés couvrent notamment les banques, prérequis, tirages, corrections et synchronisation simulée. `npm test` exécute la suite de vérifications du dépôt. Le build vérifie l’intégration statique ; consulter aussi `tests/README-TESTS.md`.

Avant une mise à disposition, contrôler manuellement : sélection de plusieurs compétences et des 42 ; modes en ligne ; dossier élève et corrigé issus du même tirage ; aperçu PDF/impression (sauts de page, espaces d’écriture, couleurs et lisibilité en niveaux de gris) ; clavier et tablette ; retours au catalogue ; et parcours complet avec un **compte élève de test**, puis lecture des réponses dans l’espace enseignant. Tester aussi hors ligne, reconnexion avec le même compte et changement de compte. Ne pas utiliser de véritables données d’élèves pour un test technique.

## État de validation et points de vigilance

Version publiée comme essai. La génération du dossier complet a été observée avec 42 compétences ; le compteur annonce 126 pages élève et 42 pages de corrigé, ce qui reste à vérifier dans le PDF réel, notamment pour les débordements. Un événement de diagnostic envoyé manuellement a été vu dans l’espace enseignant avec réponses et temps : cela ne démontre pas encore qu’une séance de la version publiée remonte automatiquement de bout en bout. Effectuer ce test avant usage en classe et noter son résultat.

Les objectifs PER, l’ordre, les prérequis, les astuces et les exemples exigent une validation pédagogique continue, particulièrement en l’absence des MER complets. La présence d’un schéma ou d’une aide ne garantit pas son efficacité pour tous les élèves. Pour les futures recherches, conserver les références et distinguer résultats scientifiques, choix de conception et hypothèses ; signaler les contradictions. Réviser les données sans supprimer ni réattribuer les codes historiques, sauf migration explicite des liens et bilans.

## Choix didactiques de la refonte des théories

- [PER L1 16, CIIP](https://per.ciip.ch/api/files/271) et [PER L1 26, CIIP](https://bdper.plandetudes.ch/uploads/per_pdf/Langues/Francais/PER_print_L1_26.pdf) : privilégier les unités de sens et les manipulations syntaxiques, distinguer classe et fonction ; les tests sont des indices à croiser, non des règles mécaniques universelles.
- [Fisher et Nadeau (2014)](https://doi.org/10.3406/airdf.2014.2010) : intérêt des démarches réflexives avec métalangage et manipulations pour l’orthographe grammaticale. Application : justifier les accords plutôt que deviner à l’oreille.
- [Graham et Perin (2007)](https://doi.org/10.1037/0022-0663.99.3.445), méta-analyse : les stratégies d’écriture et la combinaison de phrases montrent des bénéfices, contrairement à l’enseignement grammatical isolé tel qu’évalué dans les études incluses. Application : manipuler et reconstruire des phrases porteuses de sens, conserver la tâche de transfert écrit.
- [Myhill, Jones, Lines et Watson (2012)](https://doi.org/10.1080/02671522.2011.637640), essai randomisé en anglais : effet positif de la grammaire contextualisée dans l’écriture, plus marqué chez les scripteurs déjà à l’aise. Application prudente : expliciter et illustrer, sans présumer d’un transfert automatique chez les élèves en difficulté.

Ces sources justifient des orientations, pas l’efficacité démontrée des fiches Orbis. Les exemples sont originaux ; les illustrations sont des schémas textuels, pas des images décoratives. Tester la compréhension sans adulte avec des élèves et la réutilisation en production écrite.

Pour exporter uniquement les théories en PDF, lancer `node scripts/grammatelier-pdf.cjs /chemin/de/sortie --theories` (42 compétences par défaut ; préciser les codes pour inclure G604 et G606). Sans l’option, le script produit le dossier et son corrigé comme auparavant.
