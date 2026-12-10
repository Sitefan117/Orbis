import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createContext, runInContext } from 'node:vm';
import { summarizeBureauProgress } from '../src/lib/orbis/teacher/bureau-progress';
import type { RemoteActivityEvent } from '../src/lib/orbis/teacher/remote';

const restClient = readFileSync('src/lib/orbis/persistence/supabase-rest.ts', 'utf8');
const bureauClient = readFileSync('static/jeux/bureau-algebre/sauvegarde.js', 'utf8');
const supabaseHost = /https:\/\/([a-z0-9]+\.supabase\.co)/;
const orbisHost = restClient.match(supabaseHost)?.[1];
assert(orbisHost);
assert.equal(bureauClient.match(supabaseHost)?.[1], orbisHost, 'Le jeu doit utiliser le même projet Supabase qu’Orbis.');

const context = createContext({ window: {} });
for (const file of ['dossiers.js', 'suites.js', 'sauvegarde.js']) {
  runInContext(readFileSync(join('static', 'jeux', 'bureau-algebre', file), 'utf8'), context);
}
const { bureauSuites, bureauSync } = context.window;
for (let round = 0; round < 144; round++) {
  const laboratory = bureauSuites[0].build(round);
  for (const example of laboratory.examples) {
    for (const step of [example.steps[0], example.steps[2]]) {
      const [factor, count] = step.formula.split(' + ')[0].split(' · ').map(Number);
      assert.notEqual(factor, count);
      assert(step.visual.includes('object-key'));
    }
  }
}

const layout = bureauSuites[0].build(0).report.fields[0].visual as string;
const [, equation] = layout.split('class="prop-row equality-strip"');
const [left, right] = equation.split('class="equals-sign"');
assert.match(left, /<b>x<\/b>/);
assert.equal((left.match(/class="counter"/g) ?? []).length, 4);
assert.doesNotMatch(left, /x sachets|À part|4 jetons/);
assert.match(right, /<strong>16 jetons<\/strong>/);
assert.equal((right.match(/class="counter"/g) ?? []).length, 16);

const local = {
  updatedAt: '2026-12-10T10:00:00Z', validatedRooms: [0],
  state: { dossier: 0, character: 'ada', theory: [2, 0, 0], practised: false, passed: false },
  campaign: { room: 0, unlocked: 0, rooms: [null] }
};
const remote = {
  updatedAt: '2026-12-10T10:01:00Z', validatedRooms: [3],
  state: { dossier: 0, character: 'mina', theory: [0, 3, 0], practised: false, passed: false },
  campaign: { room: 3, unlocked: 0, rooms: [null] }
};
const merged = bureauSync.merge(local, remote);
assert.deepEqual(Array.from(merged.state.theory), [2, 3, 0]);
assert.deepEqual(Array.from(merged.validatedRooms), [0, 3]);
assert.equal(merged.campaign.room, 3);

function attempt(eventId: string, correct: boolean): RemoteActivityEvent {
  return {
    event_id: eventId, student_id: 'test', game_id: 'bureau_algebre', activity_id: 'test-quai',
    skill_id: null, correct_count: Number(correct), question_count: 1, error_count: Number(!correct),
    error_families: [], hints_used: null, duration_seconds: null,
    response_details: [{ questionIndex: 0, questionId: 'r3-d0-test-0-q', prompt: 'Trouve x.',
      response: correct ? '7' : '3', expected: '7', correct, attempts: 1, ...(correct ? {durationSeconds: 8} : {}) }],
    metadata: { roomIndex: 3, round: 0, phase: 'test', roomValidated: correct },
    activity_kind: 'game', session_id: null, occurred_at: correct ? '2026-12-10T10:01:00Z' : '2026-12-10T10:00:00Z'
  };
}
const correct = attempt('correct', true);
const rooms = summarizeBureauProgress([], [correct, attempt('incorrect', false), correct]);
assert.equal(rooms[3].validated, true);
assert.equal(rooms[3].questions[0].attempts, 2);
assert.equal(rooms[3].questions[0].correctAttempts, 1);
assert.equal(rooms[3].questions[0].response, '7');
assert.equal(rooms[3].questions[0].latestCorrect, true);
assert.deepEqual(rooms[3].questions[0].history.map(item => [item.response, item.correct, item.durationSeconds]), [
  ['3', false, null], ['7', true, 8]
]);
const block = { ...correct, event_id: 'block', duration_seconds: 21, metadata: { ...correct.metadata, timingScope: 'block' },
  response_details: correct.response_details.map(({durationSeconds, ...detail}) => detail) };
const grouped = summarizeBureauProgress([], [block]);
assert.equal(grouped[3].questions[0].history[0].blockDurationSeconds, 21);
assert.equal(grouped[3].questions[0].history[0].durationSeconds, null);
console.log('Bureau d’algèbre : facteurs distincts, fusion de deux appareils et essais dédupliqués.');
