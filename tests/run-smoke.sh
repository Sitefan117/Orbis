#!/usr/bin/env bash
# Lance les vérifications rapides qui peuvent s’exécuter sans démarrer le site.
set -euo pipefail

node --import tsx tests/maree-x.test.ts
node tests/orbis-update-detection.test.cjs

node tests/engine.test.cjs
node tests/engine-v3.test.cjs
node tests/content-quality-v3.test.cjs
node --import tsx tests/mesurovia-curriculum.test.ts
node --import tsx tests/mesurovia-conversion-table.test.ts
node --import tsx tests/race-table-selection.test.ts
./node_modules/.bin/tsx tests/fractionstower2-generator.test.ts
python3 tests/orbis-route-structure.py
python3 tests/orbis-navigation-smoke.py
node --import tsx tests/orbis-catalog-navigation.test.ts
node tests/orbis-algebra-saves.test.cjs
node --import tsx tests/orbis-bureau-algebra.test.ts
node --import tsx tests/orbis-local-student.test.ts
node --import tsx tests/orbis-remote-session.test.ts
node --import tsx tests/orbis-result-export.test.ts
node --import tsx tests/manual-competency-storage.test.ts
node --import tsx tests/activity-question-history.test.ts
node tests/orbis-multi-student-persistence.test.cjs
node tests/orbis-student-profile-simulation.test.cjs
node --import tsx tests/grammaire-lab-engine.test.ts
node tests/geometry-engine-smoke.cjs
node --import tsx tests/nexus-visual-consistency.test.ts
node tests/espace-themes.test.cjs
node tests/espace-interface.test.cjs
node --import tsx tests/geometrie-gamification.test.ts
node --import tsx tests/nexus-extension.test.ts
node --import tsx tests/geometrie-construction.test.ts
node --import tsx tests/nexus-construction-summary.test.ts
node tests/numeria-engine-smoke.cjs
node tests/numeria-progress-smoke.cjs
bash tests/run-conju-lab-smoke.sh

node tests/mental-math-workshop.test.cjs
node tests/mental-math-theory.test.cjs
node tests/mental-math-refonte.test.cjs
node tests/mental-math-algebra.test.cjs
node tests/mental-math-problems.test.cjs
node --import tsx tests/mental-math-tracking.test.ts
node --import tsx tests/shift-task-generator.test.ts
node --import tsx tests/musee-vocabulaire-progress.test.ts
node --import tsx tests/musee-vocabulaire.test.ts
node --import tsx tests/bazar-curriculum.test.ts

node tests/espace-export-levels.test.cjs
./node_modules/.bin/tsx tests/nexus-manipulation.test.ts
