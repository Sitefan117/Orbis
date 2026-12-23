export type ManualStudent = { id: string; name: string };
export type ManualMark = '' | 'yellow' | 'green' | 'red';
export type ManualCell = { mark: ManualMark; note: string };
export type ManualScope = 'calcul' | 'espace';
type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;
type Snapshot = { students?: ManualStudent[]; cells?: Record<string, ManualCell> };

const originalKey = 'orbis-competency-tracker';
const defaultNames = ['KB', 'DM', 'TD', 'DR', 'ND', 'TJ'];

export function defaultManualStudents(): ManualStudent[] {
  return defaultNames.map(name => ({ id: name, name }));
}

function storageKey(scope: ManualScope): string {
  return scope === 'espace' ? originalKey + '-espace' : originalKey;
}

function readSnapshot(storage: StorageAccess, scope: ManualScope): Snapshot {
  try {
    const value = JSON.parse(storage.getItem(storageKey(scope)) ?? '{}');
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch {
    return {};
  }
}

export function loadManualStudents(storage: StorageAccess): ManualStudent[] {
  const students = readSnapshot(storage, 'calcul').students;
  return Array.isArray(students) ? students : defaultManualStudents();
}

export function saveManualStudents(storage: StorageAccess, students: ManualStudent[]): void {
  const snapshot = readSnapshot(storage, 'calcul');
  storage.setItem(originalKey, JSON.stringify({ ...snapshot, students }));
}

export function loadManualCells(storage: StorageAccess, scope: ManualScope): Record<string, ManualCell> {
  return readSnapshot(storage, scope).cells ?? {};
}

export function saveManualCells(storage: StorageAccess, scope: ManualScope, cells: Record<string, ManualCell>): void {
  const snapshot = readSnapshot(storage, scope);
  storage.setItem(storageKey(scope), JSON.stringify({ ...snapshot, cells }));
}

// A field is the unit of synchronization: editing a note cannot overwrite a mark.
export type ManualEntries = Record<string, string>;
export type ManualPending = Record<string, { value: string; operation: string }>;
export type ManualCache = { entries: ManualEntries; pending: ManualPending; importing: ManualPending; imported: boolean; importStarted: boolean };
export const emptyManualCache = (): ManualCache => ({ entries: {}, pending: {}, importing: {}, imported: false, importStarted: false });
export const rosterEntry = (id: string) => JSON.stringify(['roster', id]);
export const rosterValue = (name: string, position: number) => JSON.stringify({ name, position });
export const cellEntry = (scope: ManualScope, key: string, field: keyof ManualCell) => JSON.stringify([scope, key, field]);
export const manualCacheKey = (owner: string) => originalKey + ':account:' + owner;
const legacyClaimKey = originalKey + ':import-owner';

export function readManualCache(storage: StorageAccess, owner: string): ManualCache {
  const raw = storage.getItem(manualCacheKey(owner));
  return raw ? { ...emptyManualCache(), ...JSON.parse(raw) } : emptyManualCache();
}
export function writeManualCache(storage: StorageAccess, owner: string, cache: ManualCache) {
  storage.setItem(manualCacheKey(owner), JSON.stringify(cache));
}

export function legacyAvailable(storage: StorageAccess, owner: string) {
  const claim = storage.getItem(legacyClaimKey);
  return (!claim || claim === owner) && Boolean(storage.getItem(originalKey) || storage.getItem(storageKey('espace')));
}

export function claimLegacy(storage: StorageAccess, owner: string) {
  if (!legacyAvailable(storage, owner)) throw new Error('legacy-unavailable');
  storage.setItem(legacyClaimKey, owner);
}

export function legacyEntries(storage: StorageAccess): ManualEntries {
  const result: ManualEntries = {};
  for (const [position, student] of loadManualStudents(storage).entries()) {
    if (typeof student.id === 'string' && typeof student.name === 'string') result[rosterEntry(student.id)] = rosterValue(student.name, position);
  }
  for (const scope of ['calcul', 'espace'] as const) {
    for (const [key, cell] of Object.entries(loadManualCells(storage, scope))) {
      if (!cell || typeof cell !== 'object') continue;
      if (['', 'yellow', 'green', 'red'].includes(cell.mark)) result[cellEntry(scope, key, 'mark')] = cell.mark;
      if (typeof cell.note === 'string') result[cellEntry(scope, key, 'note')] = cell.note;
    }
  }
  return result;
}

export function effectiveEntries(cache: ManualCache): ManualEntries {
  return {
    ...Object.fromEntries(Object.entries(cache.importing).map(([key, item]) => [key, item.value])),
    ...cache.entries,
    ...Object.fromEntries(Object.entries(cache.pending).map(([key, item]) => [key, item.value]))
  };
}

export function manualView(entries: ManualEntries) {
  const orderedStudents: (ManualStudent & { position: number })[] = [];
  const cells: Record<ManualScope, Record<string, ManualCell>> = { calcul: {}, espace: {} };
  for (const [key, value] of Object.entries(entries)) {
    try {
      const [scope, id, field] = JSON.parse(key);
      if (typeof id !== 'string' || typeof value !== 'string') continue;
      if (scope === 'roster' && value) {
        let name = value;
        let position = Number.MAX_SAFE_INTEGER;
        try {
          const parsed = JSON.parse(value);
          if (typeof parsed?.name === 'string' && Number.isFinite(parsed.position)) {
            name = parsed.name; position = parsed.position;
          }
        } catch { /* Plain name from an earlier cache. */ }
        if (name) orderedStudents.push({ id, name, position });
      }
      else if (scope === 'calcul' || scope === 'espace') {
        const target = cells[scope as ManualScope];
        if (field === 'mark' && ['', 'yellow', 'green', 'red'].includes(value)) {
          target[id] = { ...target[id] ?? { note: '' }, mark: value as ManualMark };
        } else if (field === 'note') {
          target[id] = { ...target[id] ?? { mark: '' }, note: value };
        }
      }
    } catch { /* Ignore malformed remote entries. */ }
  }
  const students = orderedStudents.sort((a, b) => a.position - b.position).map(({ id, name }) => ({ id, name }));
  return { students, cells };
}

export function acknowledgeManual(queue: ManualPending, sent: ManualPending): ManualPending {
  const result = { ...queue };
  for (const [key, item] of Object.entries(sent)) if (result[key]?.operation === item.operation) delete result[key];
  return result;
}
