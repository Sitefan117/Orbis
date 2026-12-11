import type { ResponseDetail } from '$lib/orbis/results/contract';
import type { GameActivityInput } from './contract';

const modes = { drill: 'Entraînement', course: 'Séance complète', assessment: 'Contrôle' } as const;
const integer = (x: unknown, max: number): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= 0 && x <= max;

/** N'accepte que les champs structurés nécessaires au tableau enseignant. */
export function mentalMathResults(value: unknown, studentName: string): GameActivityInput[] | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  if (typeof data.id !== 'string' || !/^[0-9a-f-]{36}$/.test(data.id)
      || typeof data.mode !== 'string' || !Object.hasOwn(modes, data.mode)
      || !integer(data.durationSeconds, 86400) || !integer(data.planned, 1000)
      || !Array.isArray(data.items) || data.items.length < 1 || data.items.length > data.planned) return null;
  const mode = data.mode as keyof typeof modes;
  const details: ResponseDetail[] = [];
  for (const [questionIndex, item] of data.items.entries()) {
    if (!item || typeof item !== 'object' || typeof item.skillId !== 'string' || !/^[A-Z]{2}\d{2}$/.test(item.skillId)
        || typeof item.correct !== 'boolean' || !integer(item.durationSeconds, 86400) || !integer(item.hintsUsed, 3)
        || typeof item.prompt !== 'string' || !item.prompt.trim() || item.prompt.length > 500
        || typeof item.expected !== 'string' || item.expected.length > 200
        || !['practice', 'validation'].includes(item.phase)) return null;
    details.push({
      questionIndex, skillId: item.skillId, correct: item.correct, prompt: item.prompt,
      expected: item.expected, hintsUsed: item.hintsUsed, durationSeconds: item.durationSeconds,
      category: `${item.skillId} · ${item.phase === 'validation' ? 'Validation' : 'Entraînement'}`
    });
  }
  const result: GameActivityInput[] = [];
  for (let i = 0; i < details.length; i += 200) {
    const chunk = details.slice(i, i + 200);
    const correctCount = chunk.filter(item => item.correct).length;
    const skills = [...new Set(chunk.map(item => item.skillId))];
    result.push({
      studentName, gameId: 'atelier_calcul_mental', activityId: modes[mode], activityKind: 'course',
      sessionId: data.id, questionCount: chunk.length, correctCount, errorCount: chunk.length - correctCount,
      ...(skills.length === 1 ? { skillId: skills[0] } : {}),
      hintsUsed: chunk.reduce((sum, item) => sum + (item.hintsUsed ?? 0), 0),
      ...(i === 0 ? { durationSeconds: data.durationSeconds } : {}),
      metadata: { planned: data.planned, answered: details.length, part: i / 200 + 1 },
      responseDetails: chunk
    });
  }
  return result;
}
