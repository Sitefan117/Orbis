import type { GameProgressService, OrbisResult, SaveRecord } from '$lib/orbis/progress/contract';
import { loadLocalGameSave, saveLocalGameState, storeRemoteGameSave } from './local-store';
import { getRemoteSession } from './remote-session';
import { downloadGameSave, getSupabasePublicConfig } from './supabase-rest';
import { installOrbisOnlineSync, syncPendingOrbisData } from './sync';

// A page can close after the server commits but before the acknowledgement.
// JSONB may reorder object keys. Keep array order, including every attempt.
function canonical(value:unknown) {
  return JSON.stringify(value,(_,v)=>v && typeof v==='object' && !Array.isArray(v)
    ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}

/** Adaptateur facultatif : chaque jeu garde la structure interne de son état. */
export function createGameProgressService<TState>(
  studentName: string,
  gameId: string
): GameProgressService<TState> {
  const algebra=gameId==='maree_x'||gameId==='maree_x_carnet';
  const owner=algebra?getRemoteSession({allowExpired:true})?.userId:undefined;
  const legacy=algebra?loadLocalGameSave(studentName,gameId):null;
  const scope=owner?'maree_'+owner:studentName;
  const localCopy=()=>{
    const current=loadLocalGameSave(scope,gameId);
    if(!algebra)return current;
    if(current?.remoteStudentId===owner)return current;
    return legacy?.remoteStudentId===owner?legacy:null;
  };
  return {
    async loadProgress(): Promise<OrbisResult<SaveRecord<TState> | null>> {
      const local = localCopy();
      const config = getSupabasePublicConfig();
      const session = getRemoteSession();
      if (!config || !session || (typeof navigator !== 'undefined' && !navigator.onLine)) {
        return { ok: true, value: local ? local.record as SaveRecord<TState> : null };
      }
      try {
        const remote = await downloadGameSave<TState>(gameId, config, session);
        if (!remote) return { ok: true, value: local ? local.record as SaveRecord<TState> : null };
        if(algebra && local && local.syncState!=='synced' && canonical(local.record.state)===canonical(remote.state)){
          storeRemoteGameSave(scope,gameId,remote);
          return {ok:true,value:remote};
        }
        if (local?.syncState === 'conflict'
          || (local?.syncState === 'pending' && remote.revision > (local.remoteRevision ?? 0))) {
          return { ok: false, error: 'conflict', message: 'Une autre version de cette sauvegarde existe en ligne.' };
        }
        if (!local || (local.syncState === 'synced' && remote.revision > (local.remoteRevision ?? 0))) {
          const record: SaveRecord<TState> = remote;
          storeRemoteGameSave(scope, gameId, record);
          return { ok: true, value: record };
        }
        return { ok: true, value: local.record as SaveRecord<TState> };
      } catch {
        return { ok: true, value: local ? local.record as SaveRecord<TState> : null };
      }
    },
    async saveProgress(state: TState, formatVersion: number, progressSummary?: { label: string; completed?: number; total?: number }): Promise<OrbisResult<SaveRecord<TState>>> {
      if(algebra&&owner!==getRemoteSession()?.userId)return {ok:false,error:'unauthorized'};
      if(owner&&legacy?.remoteStudentId===owner&&!loadLocalGameSave(scope,gameId)&&legacy.syncState==='synced')
        storeRemoteGameSave(scope,gameId,{...legacy.record,revision:legacy.remoteRevision});
      const saved = saveLocalGameState(scope, gameId, state, formatVersion, progressSummary);
      if (!saved) return { ok: false, error: 'storage-unavailable', message: 'Le navigateur refuse le stockage local.' };
      installOrbisOnlineSync();
      void syncPendingOrbisData();
      return { ok: true, value: saved.record as SaveRecord<TState> };
    }
  };
}

/**
 * Copie non bloquante destinée aux jeux qui possèdent déjà leur propre sauvegarde.
 * Leur ancien format reste la source principale pendant la transition.
 */
export function queueGameProgressSnapshot<TState>(
  studentName: string,
  gameId: string,
  state: TState,
  formatVersion = 1,
  progressSummary?: { label: string; completed?: number; total?: number }
): void {
  if (!studentName.trim()) return;
  const saved = saveLocalGameState(studentName, gameId, state, formatVersion, progressSummary);
  if (saved) {
    installOrbisOnlineSync();
    void syncPendingOrbisData();
  }
}
