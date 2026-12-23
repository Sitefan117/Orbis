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
