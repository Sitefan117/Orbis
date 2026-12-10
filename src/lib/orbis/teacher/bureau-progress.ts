import type { RemoteActivityEvent, RemoteGameSave } from './remote';

const bureauRooms = [
  'Salle de pesée', 'Dépôt des colis', 'Atelier de tri', 'Laboratoire des essais',
  'Bureau de l’équilibre', 'Atelier des retours', 'Quai des deux gestes', 'Fabrique des groupes',
  'Papeterie des indices', 'Billetterie du musée', 'Imprimerie des symboles', 'Réserve des tuiles',
  'Tribunal des balances', 'Observatoire sous zéro', 'Atelier des bandes', 'Archives de l’enquête'
];

const phases: Record<string, string> = { theorie: 'Théorie', exercice: 'Exercice', test: 'Test' };

export function bureauActivityLabel(activity: RemoteActivityEvent): string {
  const { roomIndex, phase } = activity.metadata ?? {};
  if (typeof roomIndex !== 'number' || !bureauRooms[roomIndex]) return '';
  return typeof phase === 'string' && Object.hasOwn(phases, phase)
    ? [bureauRooms[roomIndex], phases[phase]].join(' · ') : bureauRooms[roomIndex];
}

export type BureauAttempt = {
  eventId: string;
  response: string;
  correct: boolean;
  durationSeconds: number | null;
  blockDurationSeconds: number | null;
};

export type QuestionSummary = {
  id: string;
  round: number;
  phase: string;
  prompt: string;
  response: string;
  expected: string;
  latestCorrect: boolean;
  correctAttempts: number;
  attempts: number;
  history: BureauAttempt[];
};

function observedSeconds(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}

export function summarizeBureauProgress(saves: RemoteGameSave[], events: RemoteActivityEvent[]) {
  const saved = saves.find(item => item.game_id === 'bureau_algebre')?.state?.validatedRooms;
  const validated = new Set(Array.isArray(saved) ? saved.filter(index => Number.isInteger(index)) : []);
  const questions = bureauRooms.map(() => new Map<string, QuestionSummary>());
  const seen = new Set<string>();
  const activities = events.filter(item => item.game_id === 'bureau_algebre')
    .sort((a, b) => Date.parse(a.occurred_at) - Date.parse(b.occurred_at) || a.event_id.localeCompare(b.event_id));

  for (const activity of activities) {
    if (seen.has(activity.event_id)) continue;
    seen.add(activity.event_id);
    const metadata = activity.metadata;
    const index = metadata?.roomIndex;
    const round = metadata?.round;
    const phase = metadata?.phase;
    if (typeof index !== 'number' || !Number.isInteger(index) || !questions[index] ||
      typeof round !== 'number' || !Number.isInteger(round) || round < 0 ||
      typeof phase !== 'string' || !Object.hasOwn(phases, phase)) continue;
    if (phase === 'test' && metadata.roomValidated === true) validated.add(index);

    for (const detail of activity.response_details ?? []) {
      if (!detail.questionId || typeof detail.correct !== 'boolean') continue;
      const previous = questions[index].get(detail.questionId);
      const entry: BureauAttempt = {
        eventId: activity.event_id,
        response: detail.response ?? '—',
        correct: detail.correct,
        durationSeconds: observedSeconds(detail.durationSeconds),
        blockDurationSeconds: metadata.timingScope === 'block' ? observedSeconds(activity.duration_seconds) : null
      };
      const history = previous?.history ?? [];
      history.push(entry);
      questions[index].set(detail.questionId, {
        id: detail.questionId, round, phase: phases[phase],
        prompt: detail.prompt ?? 'Question',
        response: detail.response ?? '—', expected: detail.expected ?? '—',
        latestCorrect: detail.correct,
        attempts: history.length,
        history,
        correctAttempts: (previous?.correctAttempts ?? 0) + Number(detail.correct)
      });
    }
  }
  return bureauRooms.map((name, index) => ({
    name, index, validated: validated.has(index),
    questions: [...questions[index].values()].sort((a, b) =>
      a.round - b.round || a.id.localeCompare(b.id, undefined, { numeric: true }))
  }));
}
