import assert from 'node:assert/strict';
import { mentalMathResults } from '../src/lib/orbis/tracking/mental-math';
import { activityQuestionHistory } from '../src/lib/orbis/teacher/activity-question-history';

const id = '8e5c3ef7-6f1a-4ec2-9956-cd1e74a60321';
const item = { skillId: 'CV04', prompt: '75 min = … h … min', expected: '1 h 15 min',
  phase: 'validation', correct: true, durationSeconds: 7, hintsUsed: 0, response: 'entrée à ignorer' };
const report = { id, mode: 'assessment', planned: 10, durationSeconds: 22,
  items: [item, { ...item, correct: false, durationSeconds: 13 }] };
const result = mentalMathResults(report, 'Élève test');
assert(result);
const [event] = result;
assert.equal(event.gameId, 'atelier_calcul_mental');
assert.equal(event.activityKind, 'course');
assert.equal(event.activityId, 'Contrôle');
assert.equal(event.sessionId, id);
assert.equal(event.durationSeconds, 22);
assert.equal(event.correctCount, 1);
assert.equal(event.errorCount, 1);
assert.equal(event.questionCount, 2);
assert(event.responseDetails?.every(detail => !('response' in detail)));
const teacherRows = activityQuestionHistory({
  activity_id: event.activityId, skill_id: event.skillId ?? null, game_id: event.gameId,
  event_id: id, student_id: id, question_count: event.questionCount, correct_count: event.correctCount,
  error_count: event.errorCount ?? 0, error_families: [], hints_used: event.hintsUsed ?? null,
  duration_seconds: event.durationSeconds ?? null, metadata: {}, activity_kind: 'course', session_id: id,
  response_details: event.responseDetails ?? [], occurred_at: '2026-12-11T10:00:00Z'
});
assert.deepEqual(teacherRows.map(row => [row.label, row.history[0].correct, row.history[0].durationSeconds]),
  [['CV04 · Validation', true, 7], ['CV04 · Validation', false, 13]]);
for (const invalid of [
  { ...report, mode: 'print' }, { ...report, items: [] }, { ...report, planned: 1 },
  { ...report, items: [{ ...item, correct: 'true' }] },
  { ...report, items: [{ ...item, skillId: 'x<script>' }] }
]) assert.equal(mentalMathResults(invalid, 'Élève test'), null);
const long = mentalMathResults({ ...report, planned: 201, items: Array(201).fill(item) }, 'Élève test');
assert(long);
assert.deepEqual(long.map(e => e.questionCount), [200, 1]);
assert.deepEqual(long.map(e => e.durationSeconds), [22, undefined]);
assert.equal(long[1].responseDetails?.[0].questionIndex, 200);
console.log('Suivi du calcul mental : bilan du contrôle, détail enseignant, filtrage et durée sans double comptage.');
