import assert from 'node:assert/strict';
import { espaceSkills } from '../src/lib/orbis/teacher/espace-skills';
import {
  loadManualStudents, saveManualStudents, loadManualCells, saveManualCells
} from '../src/lib/orbis/teacher/manual-competency-storage';

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); }
};
const originalKey = 'orbis-competency-tracker';
const initial = [{ id: 'student-1', name: 'Élève A' }];
const calcCells = { 'student-1:PC01': { mark: 'green' as const, note: 'Acquis' } };
const espaceCells = { 'student-1:FP01': { mark: 'yellow' as const, note: 'À consolider' } };

assert.equal(loadManualStudents(storage).length, 6);
storage.setItem(originalKey, JSON.stringify({ students: initial, cells: calcCells }));
assert.deepEqual(loadManualStudents(storage), initial);
assert.deepEqual(loadManualCells(storage, 'calcul'), calcCells);
assert.deepEqual(loadManualCells(storage, 'espace'), {});

saveManualCells(storage, 'espace', espaceCells);
const expanded = [...initial, { id: 'student-2', name: 'Élève B' }];
saveManualStudents(storage, expanded);
assert.deepEqual(loadManualStudents(storage), expanded);
assert.deepEqual(loadManualCells(storage, 'calcul'), calcCells);
assert.deepEqual(loadManualCells(storage, 'espace'), espaceCells);
saveManualCells(storage, 'calcul', { ...calcCells, 'student-2:PC01': { mark: 'red', note: 'À retravailler' } });
assert.deepEqual(loadManualStudents(storage), expanded);
assert.deepEqual(loadManualCells(storage, 'espace'), espaceCells);

saveManualStudents(storage, []);
assert.deepEqual(loadManualStudents(storage), []);
assert.deepEqual(loadManualCells(storage, 'calcul')['student-1:PC01'], calcCells['student-1:PC01']);
assert.deepEqual(loadManualCells(storage, 'espace'), espaceCells);
assert.equal(espaceSkills.length, 56);
assert.equal(new Set(espaceSkills.map(skill => skill.code)).size, 56);
assert.equal(new Set(espaceSkills.map(skill => skill.branch)).size, 5);

console.log('✓ Suivi manuel : liste commune, sauvegardes indépendantes, anciennes données préservées, 56 codes uniques.');

// Account-scoped cache, safe legacy migration and independent mark/note updates.
import {
  acknowledgeManual, cellEntry, claimLegacy, effectiveEntries, emptyManualCache, legacyAvailable,
  legacyEntries, manualView, readManualCache, rosterEntry, writeManualCache
} from '../src/lib/orbis/teacher/manual-competency-storage';
assert.equal(legacyAvailable(storage, 'teacher-a'), true);
claimLegacy(storage, 'teacher-a');
assert.equal(legacyAvailable(storage, 'teacher-b'), false);
const legacy = legacyEntries(storage);
assert.equal(legacy[cellEntry('calcul', 'student-1:PC01', 'mark')], 'green');
assert.equal(legacy[cellEntry('espace', 'student-1:FP01', 'note')], 'À consolider');
assert.deepEqual(manualView(legacy).students, []); // empty historical roster stays empty
assert.equal(loadManualCells(storage, 'calcul')['student-1:PC01'].note, 'Acquis');

const cache = emptyManualCache();
const nameKey = rosterEntry('student-1');
const markKey = cellEntry('calcul', 'student-1:PC01', 'mark');
const noteKey = cellEntry('calcul', 'student-1:PC01', 'note');
cache.entries = { [nameKey]: 'Élève A', [markKey]: 'green', [noteKey]: 'En ligne' };
cache.importing = { [noteKey]: { value: 'Ancienne note', operation: 'import-1' } };
assert.equal(manualView(effectiveEntries(cache)).cells.calcul['student-1:PC01'].note, 'En ligne');
cache.pending = { [markKey]: { value: 'yellow', operation: 'edit-2' } };
assert.deepEqual(manualView(effectiveEntries(cache)).cells.calcul['student-1:PC01'], { mark: 'yellow', note: 'En ligne' });
assert.deepEqual(acknowledgeManual(cache.pending, { [markKey]: { value: 'red', operation: 'edit-1' } }), cache.pending);
assert.deepEqual(acknowledgeManual(cache.pending, cache.pending), {});
writeManualCache(storage, 'teacher-a', cache);
assert.deepEqual(readManualCache(storage, 'teacher-a'), cache);
assert.deepEqual(readManualCache(storage, 'teacher-b'), emptyManualCache());
cache.pending[nameKey] = { value: '', operation: 'remove-1' };
const removed = manualView(effectiveEntries(cache));
assert.deepEqual(removed.students, []);
assert.equal(removed.cells.calcul['student-1:PC01'].mark, 'yellow');
console.log('✓ Synchronisation : comptes isolés, import sans écrasement, modifications indépendantes et file persistante.');
import { rosterValue } from '../src/lib/orbis/teacher/manual-competency-storage';
assert.deepEqual(manualView({
  [rosterEntry('second')]: rosterValue('Deuxième', 1),
  [rosterEntry('first')]: rosterValue('Premier', 0),
  [rosterEntry('new')]: rosterValue('Nouveau', 12345)
}).students.map(s => s.id), ['first', 'second', 'new']);
