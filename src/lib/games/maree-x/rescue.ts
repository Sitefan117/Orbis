// One exposure every 80 ms. Horizontal distance is a fraction of the
// slide, height is measured from the bottom of the scene in percent.
// [distance, feet, body angle, whale back, squash]
const poses: number[][] = [
  [0,38,0], [.02,38,8], [.05,38,-8], [.12,38,-21],
  [.23,39,-32], [.36,40,-45], [.51,40,-60], [.65,38,-76],
  [.77,34,-91], [.88,28,-108], [.95,20,-124], [1,9,-143],
  [1,-9,-158], [1,-32,-175], [1,-32,0,-12], [1,-32,0,-6],
  [1,0,-18,0,.8], [.99,6,-14,6,.86], [.96,11,-8,11,.94],
  [.91,15,2,15], [.85,17,6,17], [.78,16,5,16,.91],
  [.71,15,-5,15,.8], [.63,19,-9,19,.93], [.55,26,-12,26],
  [.46,34,-7,34], [.37,41,0,38], [.28,46,6,39],
  [.2,48,9,36], [.13,47,10,30], [.07,44,7,22],
  [.02,40,4,12], [0,38,0,4,.79], [0,38,0,-5,.93], [0,38,0]
];
export const exposure = 80;
export const rescueDuration = poses.length * exposure;

export function rescuePose(frame:number, start:number) {
  const [offset,height,angle,back=-40,squash=1] = poses[Math.min(frame,poses.length-1)];
  const side = start <= 50 ? 1 : -1;
  const distance = Math.min(29, Math.abs(50-start)+16);
  return {
    side, height, back, squash, angle:side*angle,
    x:start+side*distance*offset,
    splash:start+side*distance,
    whaleX:start+side*distance*(frame>26 ? .37+(frame-26)*.045 : offset)
  };
}
