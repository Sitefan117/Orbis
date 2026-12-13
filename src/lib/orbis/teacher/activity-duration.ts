import type { RemoteActivityEvent } from './remote';

const decimal = new Intl.NumberFormat('fr-CH', { maximumFractionDigits: 3 });

export function formatActivityDuration(seconds: number): string {
  if (seconds > 0 && seconds < 0.001) return '< 0,001 s';
  const milliseconds = Math.round(seconds * 1000);
  const remainder = (milliseconds % 60000) / 1000;
  return milliseconds < 60000 ? `${decimal.format(milliseconds / 1000)} s`
    : `${Math.floor(milliseconds / 60000)} min ${decimal.format(remainder)} s`;
}

export function activityDurationSeconds(activity: RemoteActivityEvent): number | null {
  const ms = activity.metadata?.activeDurationMilliseconds;
  return activity.game_id === 'atelier_calcul_mental' && typeof ms === 'number' && Number.isFinite(ms) && ms >= 0 && ms <= 86400000
    ? ms / 1000 : activity.duration_seconds;
}
