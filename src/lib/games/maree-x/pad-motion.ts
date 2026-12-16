export const AUTO_RUN_SPEED=48;
/** Reach the selected pad without overshooting; selection still happens on landing. */
export function approachPad(position:number,target:number,dt:number):{position:number;direction:1|-1;moving:boolean;arrived:boolean}{
 const difference=target-position,distance=Math.abs(difference),step=AUTO_RUN_SPEED*Math.max(0,Math.min(.04,dt));
 const arrived=distance<=Math.max(.15,step);
 return{position:arrived?target:position+Math.sign(difference)*step,direction:difference<0?-1:1,moving:!arrived,arrived};
}
