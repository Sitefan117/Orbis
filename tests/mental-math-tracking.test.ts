import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { mentalMathResults } from '../src/lib/orbis/tracking/mental-math';
import { activityQuestionHistory } from '../src/lib/orbis/teacher/activity-question-history';
import { activityDurationSeconds, formatActivityDuration } from '../src/lib/orbis/teacher/activity-duration';

const id = '8e5c3ef7-6f1a-4ec2-9956-cd1e74a60321';
const item = { skillId: 'CV04', prompt: '75 min = … h … min', expected: '1 h 15 min',
  phase: 'validation', correct: true, durationSeconds: 7, hintsUsed: 0, response: 'heures : 1 ; minutes : 15' };
const report = { id, mode: 'assessment', planned: 10, durationSeconds: 22,
  activeDurationMilliseconds: 22123.45,
  items: [item, { ...item, response: '99999', correct: false, durationSeconds: 0.12345 }] };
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
assert.deepEqual(event.responseDetails?.map(detail => detail.response), [item.response, '99999']);
assert.equal(event.responseDetails?.[1].attemptDurationSeconds, 0.12345);
const revised = mentalMathResults({ ...report, items: [
  { ...item, skillId: 'GE19', prompt: 'Calcule l’aire de la figure composée.', expected: '24 cm²',
    response: '24', durationSeconds: 1.234, correct: true },
  { ...item, skillId: 'GE19', prompt: 'Calcule l’aire de la figure composée.', expected: '24 cm²',
    response: '25', durationSeconds: 0.234, correct: false }
] }, 'Élève test');
assert(revised);
assert.equal(revised[0].skillId, 'GE19');
assert.deepEqual(revised[0].responseDetails?.map(detail => [detail.response, detail.correct, detail.attemptDurationSeconds]),
  [['24', true, 1.234], ['25', false, 0.234]]);
const activity = {
  activity_id: event.activityId, skill_id: event.skillId ?? null, game_id: event.gameId,
  event_id: id, student_id: id, question_count: event.questionCount, correct_count: event.correctCount,
  error_count: event.errorCount ?? 0, error_families: [], hints_used: event.hintsUsed ?? null,
  duration_seconds: event.durationSeconds ?? null, metadata: event.metadata ?? {}, activity_kind: 'course' as const, session_id: id,
  response_details: event.responseDetails ?? [], occurred_at: '2026-12-11T10:00:00Z'
};
const teacherRows = activityQuestionHistory(activity);
assert.deepEqual(teacherRows.map(row => [row.label, row.history[0].correct, row.history[0].durationSeconds]),
  [['CV04 · Validation', true, 7], ['CV04 · Validation', false, 0.12345]]);
assert.equal(teacherRows[1].history[0].response, '99999');
assert(Math.abs(activityDurationSeconds(activity)! - 22.12345) < 1e-10);
assert.equal(formatActivityDuration(0.12345), '0,123 s');
assert.equal(formatActivityDuration(0.0001), '< 0,001 s');
assert.equal(formatActivityDuration(61.125), '1 min 1,125 s');
assert.equal(activityDurationSeconds({...activity, metadata: {}}), 22);
const legacy = mentalMathResults({...report, activeDurationMilliseconds: undefined,
  items: [{...item, response: undefined, durationSeconds: 0}]}, 'Élève test');
assert(legacy);
assert.equal(legacy[0].responseDetails?.[0].response, undefined);
assert.equal(legacy[0].responseDetails?.[0].durationSeconds, 0);
for (const invalid of [
  { ...report, mode: 'print' }, { ...report, items: [] }, { ...report, planned: 1 },
  { ...report, items: [{ ...item, correct: 'true' }] },
  { ...report, items: [{ ...item, skillId: 'x<script>' }] },
  { ...report, items: [{ ...item, response: 'x'.repeat(201) }] },
  { ...report, items: [{ ...item, durationSeconds: NaN }] },
  { ...report, activeDurationMilliseconds: '123' }
]) assert.equal(mentalMathResults(invalid, 'Élève test'), null);
const long = mentalMathResults({ ...report, planned: 201, items: Array(201).fill(item) }, 'Élève test');
assert(long);
assert.deepEqual(long.map(e => e.questionCount), [200, 1]);
assert.deepEqual(long.map(e => e.durationSeconds), [22, undefined]);
assert.equal(long[1].responseDetails?.[0].questionIndex, 200);
// Exercise the actual browser clock, including a hidden-tab pause, without remote writes.
let now = 0;
let sent: { report: { activeDurationMilliseconds: number; durationSeconds: number } } | undefined;
const listeners = new Map<string, (event?: unknown) => void>();
const frame = { contentWindow: { postMessage: (value: typeof sent) => { sent = value; } }, remove() {} };
const document = { hidden: false, createElement: () => frame, body: { append() {} },
  addEventListener: (name: string, callback: (event?: unknown) => void) => listeners.set(name, callback),
  removeEventListener() {} };
const context = { document, performance: { now: () => now }, location: { protocol: 'https:', origin: 'https://test.invalid' },
  crypto: { randomUUID: () => id }, setTimeout: () => 1, clearTimeout() {},
  window: { addEventListener: document.addEventListener, removeEventListener() {} },
  MentalTracking: undefined as unknown as { start(): { beginQuestion(): void; questionSeconds(): number; finish(...args: unknown[]): void } } };
runInNewContext(readFileSync('static/cours/maths/calcul-mental/atelier/assets/tracking.js', 'utf8'), context);
const clock = context.MentalTracking.start();
listeners.get('message')?.({ origin: context.location.origin, source: frame.contentWindow,
  data: { type: 'orbis-mental-math', kind: 'ready' } });
clock.beginQuestion();
now = 123.45;
assert.equal(clock.questionSeconds(), 0.12345);
document.hidden = true;
listeners.get('visibilitychange')?.();
now = 5123.45;
assert.equal(clock.questionSeconds(), 0.12345);
document.hidden = false;
listeners.get('visibilitychange')?.();
now += 200;
clock.finish('drill', 1, [item], () => {});
assert(sent);
assert(Math.abs(sent.report.activeDurationMilliseconds - 323.45) < 1e-8);
assert.equal(sent.report.durationSeconds, 0);
console.log('Suivi du calcul mental : bilan du contrôle, détail enseignant, filtrage et durée sans double comptage.');
