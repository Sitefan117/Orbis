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
