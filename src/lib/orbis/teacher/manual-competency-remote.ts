import { currentSession } from '$lib/orbis/auth/client';
import { getSupabasePublicConfig } from '$lib/orbis/persistence/supabase-rest';
import type { ManualEntries, ManualPending } from './manual-competency-storage';

function connection(owner: string, prefer?: string) {
  const session = currentSession();
  const config = getSupabasePublicConfig();
  if (!session || session.userId !== owner || !config) throw new Error('manual-session-unavailable');
  return {
    url: config.url + '/rest/v1/teacher_manual_competencies',
    headers: {
      apikey: config.publicKey, authorization: `Bearer ${session.accessToken}`,
      'content-type': 'application/json', ...(prefer ? { prefer } : {})
    }
  };
}

export async function fetchManualEntries(owner: string): Promise<ManualEntries> {
  const result: ManualEntries = {};
  const size = 500;
  for (let offset = 0; ; offset += size) {
    const { url, headers } = connection(owner);
    const query = new URLSearchParams({
      teacher_id: 'eq.' + owner, select: 'entry_key,value', order: 'created_at.asc,entry_key.asc',
      limit: String(size), offset: String(offset)
    });
    const response = await fetch(url + '?' + query, { headers, cache: 'no-store' });
    if (!response.ok) throw new Error('manual-read-' + response.status);
    const rows = await response.json() as Array<{ entry_key: string; value: string }>;
    for (const row of rows) result[row.entry_key] = row.value;
    if (rows.length < size) return result;
  }
}

export async function uploadManualEntries(owner: string, pending: ManualPending, importing: boolean) {
  const { url, headers } = connection(owner, `resolution=${importing ? 'ignore' : 'merge'}-duplicates,return=minimal`);
  const response = await fetch(url + '?on_conflict=teacher_id,entry_key', {
    method: 'POST', headers,
    body: JSON.stringify(Object.entries(pending).map(([entry_key, item]) => ({ teacher_id: owner, entry_key, value: item.value })))
  });
  if (!response.ok) throw new Error('manual-write-' + response.status);
}
