export const RATE_WINDOW=20;
export function practiceGoal(stage:number):number{return [1,2,7,8,11].includes(stage)?6:10;}
export function successRate(history:boolean[]):number {const recent=history.slice(-RATE_WINDOW);return recent.length?recent.filter(Boolean).length/recent.length:0;}
export function practiceReady(stage:number,successes:number,history:boolean[]):boolean{return successes>=practiceGoal(stage)&&successRate(history)>.8;}
export function testLength(stage:number):number{return stage===15?6:3;}
export function testPassed(history:boolean[],stage:number):boolean{return history.length>=testLength(stage)&&successRate(history)>.8;}
