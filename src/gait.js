// Periodic joint curves. Phase zero is heel contact, one cycle covers two steps.
// Hip, knee, foot pitch. The low point of the pelvis follows contact.
const keys=[
 [-.461,.32,-.05],[-.439,.578,-.008],[-.326,.662,.045],[-.065,.526,.18],
 [.165,.32,.46],[.31,.54,.78],[.395,1.05,1.04],[.265,1.43,1.18],
 [.028,1.63,1.15],[-.288,1.77,1.03],[-.59,1.72,.83],[-.83,1.50,.61],
 [-.96,1.15,.39],[-.932,.81,.19],[-.80,.52,.036],[-.592,.354,-.054]
]
export function gait(t,right=false){
 const u=(t*8/Math.PI+(right?8:0))%16,k=Math.floor(u),f=u-k
 const pose=keys[k].map((b,i)=>{
  const a=keys[(k+15)%16][i],c=keys[(k+1)%16][i],d=keys[(k+2)%16][i]
  return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
 })
 pose.push((right?-1:1)*Math.cos(t+.46))
 return pose
}
export function pelvis(t){
 return -.036-.018*Math.sin(2*t)
}

