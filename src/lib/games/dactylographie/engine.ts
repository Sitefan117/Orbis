import { lessons } from './lessons';

export type Stats = Record<string, { attempts: number; errors: number; sessions: number }>;
export type Mode = 'cours' | 'bilan' | 'défi' | 'repères';
export type Result = {
  lesson: number; mode: Mode; accuracy: number; speed: number; seconds: number;
  attempts: number; errors: number; assisted: boolean;
};
export type Milestone = { achieved: boolean; practiceDates: string[] };
export type Progress = { completed: number[]; history: Result[]; stats: Stats; visits: number; milestones?: Record<number, Milestone>; practiced?: number[] };
export const fresh = (): Progress => ({ completed: [], history: [], stats: {}, visits: 0 });

// Repères de travail provisoires, en caractères corrects par minute.
export function speedGoal(id: number) {
  const zone = lessons[id-1]?.zone ?? 1;
  return [30,40,50,60,70,70,70,70,60,90,100,100][zone-1] ?? 30;
}
export function lessonStatus(progress: Progress, id: number) {
  const milestone = progress.milestones?.[id];
  if (milestone?.practiceDates.length && milestone.practiceDates.length >= 2) return {level:'solid', label:'Maîtrisé', symbol:'🔥'};
  if (milestone?.achieved) return {level:'achieved', label:'Objectif atteint', symbol:'✓'};
  if (progress.completed.includes(id)) return {level:'legacy', label:'Réussi auparavant', symbol:'✓'};
  if (progress.practiced?.includes(id) || progress.history.some(r => r.lesson === id && r.mode === 'cours')) return {level:'learning', label:'En entraînement', symbol:'◐'};
  return {level:'new', label:'À découvrir', symbol:'○'};
}
export function recordMilestone(progress: Progress, result: Result, date: string) {
  const precision = result.accuracy >= 90;
  const speed = result.lesson > 60 || result.speed >= speedGoal(result.lesson);
  const valid = precision && speed && !result.assisted && (result.lesson > 60 || result.attempts >= 30);
  if (!valid) return progress;
  const current = progress.milestones?.[result.lesson] ?? { achieved:false, practiceDates:[] };
  const dates = current.practiceDates.includes(date) ? current.practiceDates : [...current.practiceDates, date];
  return {...progress, milestones:{...progress.milestones, [result.lesson]:{achieved:true, practiceDates:dates.slice(-2)}}};
}

const forms = [
  ['fj jj ff jf jfj ffj fjj jf', 'jf ff jj fj fjf jjf jff fj', 'ff jf jj fj jff fjj jfj ff'],
  ['dk sl fé ja gala hall salé sas', 'kd ls jé fa glas salé hall la', 'ds kl fé ja salle gala dé hall'],
  ['le père est déjà à la gare', 'elle lit la règle à la plage', 'il est déjà près du quai'],
  ['le vélo bleu passe devant le zoo', 'un taxi arrive près du lycée', 'le bus va au marché avec zoé']
];

function shuffled(items: string[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function priority(stats: Stats, pool: string[]) {
  return Object.entries(stats)
    .filter(([key,s]) => s.attempts >= 10 && s.sessions >= 2 && s.errors / s.attempts > 0.1
      && pool.some(sample => sample.includes(key)))
    .sort(([,a],[,b]) => b.errors/b.attempts - a.errors/a.attempts)[0]?.[0];
}

// Les séries de bilan ne dépendent jamais des erreurs de l’élève.
export function series(id: number, mode: Mode, progress: Progress) {
  const lesson = lessons[id-1];
  if (mode === 'repères') return ['fj jf fj jf', 'la salle est là', 'le bus arrive à midi'];
  if (mode === 'bilan') {
    const variants = forms[lesson.zone-1] ?? lesson.samples.filter(s => s.length >= 8);
    const index = progress.history.filter(r => r.mode === mode && r.lesson === id).length;
    return [variants[index % variants.length], variants[(index+1) % variants.length]];
  }
  const pool = lessons.slice(0,id).flatMap(l => l.samples);
  const key = priority(progress.stats, pool);
  const earlier = [1,3,7].flatMap(n => lessons[id-1-n]?.samples ?? []);
  const review = key ? pool.filter(s => s.includes(key)) : earlier;
  const separator = ' ';
  const pick = (items: string[], count: number) => shuffled(items).slice(0,count).join(separator);
  if (mode === 'défi') return [pick(lesson.samples, 4),pick(pool.slice(-12),5)];

  const practice = () => {
    let line = pick(lesson.samples, 3);
    let additions = 0;
    while ((line.length < 18 || [...lesson.focus].some(k => line.split(k).length < 3)) && additions++ < 12) {
      const needed = [...lesson.focus].find(k => line.split(k).length < 3);
      const options = lesson.samples.filter(s => !needed || s.includes(needed));
      if (!options.length) break;
      line += separator + pick(options,1);
    }
    return line;
  };
  return [pick(review.length ? review : lesson.samples,2), lesson.samples[0],
    ...Array.from({length:8}, practice)];
}

export function target(progress: Progress, id: number, mode: Mode) {
  const values = progress.history.filter(r => r.lesson === id && r.mode === mode && r.accuracy >= 90)
    .slice(-3).map(r => r.speed).sort((a,b) => a-b);
  return values.length ? values[Math.floor(values.length/2)] : 0;
}

export const keyboard = ['qwertzuiopè¨','asdfghjkléà$','<yxcvbnm,.-'];
const fingers = ['auriculaire gauche','annulaire gauche','majeur gauche','index gauche',
  'index droit','majeur droit','annulaire droit','auriculaire droit','pouce'];
export const finger = (key: string) => key ? fingers[['qay<','wsx','edc','rftgvb','zuhjnm','ik,','ol.','pè¨éà$-',' ']
  .findIndex(group => group.includes(key.toLocaleLowerCase('fr-CH')))] ?? '' : '';
