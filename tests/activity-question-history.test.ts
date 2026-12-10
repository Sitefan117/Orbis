import assert from 'node:assert/strict';
import type { RemoteActivityEvent } from '../src/lib/orbis/teacher/remote';
import { activityQuestionHistory } from '../src/lib/orbis/teacher/activity-question-history';

const base: RemoteActivityEvent = {
  event_id: 'test', student_id: 'fictional', game_id: 'conju_lab', activity_id: 'practice',
  skill_id: null, correct_count: 2, question_count: 2, error_count: 2, error_families: [],
  hints_used: null, duration_seconds: 35, metadata: {}, activity_kind: 'game',
  session_id: null, occurred_at: '2026-12-10T12:00:00Z', response_details: []
};
const history = activityQuestionHistory({
  ...base,
  response_details: [
    { questionIndex: 0, prompt: 'Complète la phrase.', response: 'parti', correct: false, attempts: 1, attemptDurationSeconds: 0 },
    { questionIndex: 0, prompt: 'Complète la phrase.', response: 'partit', correct: false, attempts: 2, attemptDurationSeconds: 2 },
    { questionIndex: 1, prompt: 'Complète la phrase.', response: 'finissons', correct: true, attempts: 1, attemptDurationSeconds: 1 },
    { questionIndex: 0, prompt: 'Complète la phrase.', response: 'pars', correct: true, attempts: 3, attemptDurationSeconds: 5 }
  ]
});
assert.equal(history.length, 2);
assert.deepEqual(history[0].history.map(({ response, correct, durationSeconds }) => [response, correct, durationSeconds]), [
  ['parti', false, 0], ['partit', false, 2], ['pars', true, 5]
]);
assert.equal(history[0].incomplete, undefined);
const [legacy] = activityQuestionHistory({
  ...base, game_id: 'bazar',
  response_details: [{ questionIndex: 0, correct: true, response: 'réponse finale', attempts: 3, durationSeconds: 18 }]
});
assert.equal(legacy.history.length, 1);
assert.equal(legacy.incomplete, true);
assert.equal(legacy.history[0].recordedNumber, 3);
assert.equal(activityQuestionHistory({...base, game_id: 'fractionstower2', activity_kind: 'course',
  response_details: [{ questionIndex: 0, correct: true, durationSeconds: 18 }]
})[0].history[0].durationSeconds, null);
assert.deepEqual(activityQuestionHistory(base), []);
console.log('Suivi Orbis : ordre des essais, temps zéro et historiques partiels vérifiés.');
