import type { WorldId } from '$lib/orbis/catalog/games';
import type { ActivitySourceId } from '$lib/orbis/results/contract';

/** Bilan commun : tous les jeux emploient ces mêmes noms de champs. */
export type GameActivityInput = {
  studentName: string;
  gameId: ActivitySourceId;
  activityId: string;
  correctCount: number;
  questionCount: number;
  skillId?: string;
  errorCount?: number;
  errorFamilies?: Array<string | object>;
  hintsUsed?: number;
  durationSeconds?: number;
  responseDetails?: import('$lib/orbis/results/contract').ResponseDetail[];
  metadata?: Record<string, unknown>;
  activityKind?: 'game' | 'course';
  sessionId?: string;
};

/** Copie de progression facultative ; la structure de state reste celle du jeu. */
export type GameProgressInput<TState> = {
  studentName: string;
  gameId: WorldId;
  state: TState;
  formatVersion: number;
  summary?: {
    label: string;
    completed?: number;
    total?: number;
  };
};
