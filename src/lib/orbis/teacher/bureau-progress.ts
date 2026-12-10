import type { RemoteActivityEvent, RemoteGameSave } from './remote';

const bureauRooms = [
  'Salle de pesée', 'Dépôt des colis', 'Atelier de tri', 'Laboratoire des essais',
  'Bureau de l’équilibre', 'Atelier des retours', 'Quai des deux gestes', 'Fabrique des groupes',
  'Papeterie des indices', 'Billetterie du musée', 'Imprimerie des symboles', 'Réserve des tuiles',
  'Tribunal des balances', 'Observatoire sous zéro', 'Atelier des bandes', 'Archives de l’enquête'
];

const phases: Record<string, string> = { theorie: 'Théorie', exercice: 'Exercice', test: 'Test' };

type QuestionSummary = {
  id: string;
  round: number;
  phase: string;
  prompt: string;
  response: string;
  expected: string;
  latestCorrect: boolean;
  correctAttempts: number;
  attempts: number;
};

export function summarizeBureauProgress(saves: RemoteGameSave[], events: RemoteActivityEvent[]) {
  const saved = saves.find(item => item.game_id === 'bureau_algebre')?.state?.validatedRooms;
  const validated = new Set(Array.isArray(saved) ? saved.filter(index => Number.isInteger(index)) : []);
  const questions = bureauRooms.map(() => new Map<string, QuestionSummary>());
  const seen = new Set<string>();
  const activities = events.filter(item => item.game_id === 'bureau_algebre')
    .sort((a, b) => a.occurred_at.localeCompare(b.occurred_at) || a.event_id.localeCompare(b.event_id));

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
      questions[index].set(detail.questionId, {
        id: detail.questionId, round, phase: phases[phase],
        prompt: detail.prompt ?? 'Question',
        response: detail.response ?? '—', expected: detail.expected ?? '—',
        latestCorrect: detail.correct,
        attempts: (previous?.attempts ?? 0) + 1,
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
