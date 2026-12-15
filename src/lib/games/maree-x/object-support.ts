import type {Phase} from './curriculum';
/** A reversible design threshold, not a scientific mastery diagnosis. */
export const OBJECT_FADE_STREAK=3;
export function automaticObjects(phase:Phase,streak:number):boolean{return phase==='guide'||phase==='practice'&&streak<OBJECT_FADE_STREAK;}
export function nextObjectStreak(streak:number,success:boolean,attemptCount:number,hints:number):number {
 return success&&attemptCount===1&&hints===0?Math.min(OBJECT_FADE_STREAK,streak+1):0;
}
