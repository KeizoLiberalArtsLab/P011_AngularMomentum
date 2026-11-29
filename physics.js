export const BODY_INERTIA=2,ARM_MASS=3,MIN_RADIUS=.18,MAX_RADIUS=.8;
export const radius=openness=>MIN_RADIUS+(MAX_RADIUS-MIN_RADIUS)*openness;
export function inertia(openness){if(!Number.isFinite(openness)||openness<0||openness>1)throw Error('腕の開きが範囲外です');return BODY_INERTIA+2*ARM_MASS*radius(openness)**2;}
export function initialMomentum(openness,rpm){if(!Number.isFinite(rpm)||rpm<=0)throw Error('回転速度が範囲外です');return inertia(openness)*rpm*2*Math.PI/60;}
export function rotation(openness,momentum){if(!Number.isFinite(momentum))throw Error('角運動量が範囲外です');const I=inertia(openness),omega=momentum/I;return{I,omega,rpm:omega*60/(2*Math.PI),L:I*omega,energy:.5*I*omega*omega};}
