import type { RemoteActivityEvent } from './remote';

export type ActivityAttempt = {
  id: string;
  eventId?: string;
  response: string;
  correct: boolean;
  durationSeconds: number | null;
  blockDurationSeconds: number | null;
  recordedNumber?: number;
  stage?: 'first' | 'retry';
};

export type ActivityQuestion = {
  id: string;
  label?: string;
  prompt: string;
  expected: string;
  correctAttempts: number;
  attempts: number;
  history: ActivityAttempt[];
  incomplete?: boolean;
};

export function observedSeconds(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

/** Most games publish one complete play-through per event. Question indexes are local to it. */
export function activityQuestionHistory(activity: RemoteActivityEvent): ActivityQuestion[] {
  const questions = new Map<string, ActivityQuestion>();
  const cumulativeTiming = ['bazar', 'fractionstower2'].includes(activity.game_id);
  const previousTimes = new Map<string, number>();
  for (const [index, detail] of (activity.response_details ?? []).entries()) {
    if (typeof detail.correct !== 'boolean') continue;
    const id = JSON.stringify([detail.questionIndex, detail.questionId ?? null]);
    let question = questions.get(id);
    if (!question) {
      question = {
        id,
        label: detail.category,
        prompt: detail.prompt || `Question ${detail.questionIndex + 1}`,
        expected: detail.expected ?? '—',
        attempts: 0,
        correctAttempts: 0,
        history: []
      };
      questions.set(id, question);
    }
    let seconds = observedSeconds(detail.attemptDurationSeconds);
    const legacy = observedSeconds(detail.durationSeconds);
    if (seconds === null && legacy !== null) {
      if (activity.game_id === 'fractionstower2' && activity.activity_kind === 'course') {
        // Earlier courses recorded a running clock for the whole course.
        seconds = null;
      } else if (cumulativeTiming) {
        const previous = previousTimes.get(id) ?? 0;
        seconds = legacy >= previous ? legacy - previous : null;
        previousTimes.set(id, legacy);
      } else seconds = legacy;
    }
    question.attempts += 1;
    question.correctAttempts += Number(detail.correct);
    const ordinal = detail.attempts;
    if (typeof ordinal === 'number' && ordinal > question.history.length + 1) question.incomplete = true;
    question.history.push({
      id: String(index), response: detail.response ?? '—', correct: detail.correct,
      durationSeconds: seconds, blockDurationSeconds: null,
      ...(typeof ordinal === 'number' && ordinal > question.history.length + 1 ? { recordedNumber: ordinal } : {})
    });
  }
  return [...questions.values()];
}

/** Marée X streams each try; a reload must not split one question into several activities. */
export function coalesceActivitySessions(events: RemoteActivityEvent[]): RemoteActivityEvent[] {
  const groups = new Map<string, RemoteActivityEvent>();
  for (const event of [...events].sort((a,b)=>a.occurred_at.localeCompare(b.occurred_at))) {
    const key=event.game_id==='maree_x'&&event.session_id ? JSON.stringify([event.student_id,event.game_id,event.session_id]) : event.event_id;
    const previous=groups.get(key);
    if(!previous){groups.set(key,{...event,response_details:[...(event.response_details??[])]});continue;}
    const details=new Map<string, NonNullable<RemoteActivityEvent['response_details']>[number]>();
    for(const detail of [...previous.response_details,...event.response_details])details.set(JSON.stringify([detail.questionId,detail.questionIndex,detail.attempts]),detail);
    const history=[...details.values()].sort((a,b)=>(a.attempts??0)-(b.attempts??0));
    groups.set(key,{...event,response_details:history,correct_count:history.some(d=>d.correct)?1:0,question_count:1,error_count:history.filter(d=>!d.correct).length,hints_used:Math.max(previous.hints_used??0,event.hints_used??0),duration_seconds:Math.round(history.reduce((sum,d)=>sum+(d.attemptDurationSeconds??d.durationSeconds??0),0))});
  }
  return [...groups.values()].sort((a,b)=>b.occurred_at.localeCompare(a.occurred_at));
}
