type Basis = readonly [number,number,number];
export type NetStatus = 'incomplete'|'disconnected'|'cycle'|'overlap'|'cube';
export function classifyNet(cells:readonly number[],width=5):NetStatus {
 const available=new Set(cells);
 if(available.size!==6)return 'incomplete';
 const bases=new Map<number,Basis>([[cells[0],[1,2,3]]]);
 let inconsistent=false;
 for(const [cell,[x,y,z]] of bases){
  const neighbors:[number,Basis][]=[[cell-width,[x,z,-y]],[cell+width,[x,-z,y]]];
  if(cell%width>0)neighbors.push([cell-1,[z,y,-x]]);
  if(cell%width<width-1)neighbors.push([cell+1,[-z,y,x]]);
  for(const [other,basis] of neighbors){
   if(!available.has(other))continue;
   const known=bases.get(other);
   if(!known)bases.set(other,basis);
   else if(known.some((axis,i)=>axis!==basis[i]))inconsistent=true;
  }
 }
 if(bases.size!==6)return 'disconnected';
 if(inconsistent)return 'cycle';
 return new Set([...bases.values()].map(b=>b[2])).size===6?'cube':'overlap';
}
