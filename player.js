import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const material=c=>new THREE.MeshStandardMaterial({color:c});
function part(parent,x,y,z,w,h,d,color){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material(color));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
export function createPlayer(scene){
 const group=new THREE.Group();scene.add(group);
 part(group,0,1.3,0,.9,1,.5,0x438be8);part(group,0,2.05,0,.72,.72,.72,0xffc48c);
 part(group,-.22,2.13,.37,.09,.09,.04,0x222222);part(group,.22,2.13,.37,.09,.09,.04,0x222222);
 part(group,-.23,.5,0,.32,.65,.35,0x263c76);part(group,.23,.5,0,.32,.65,.35,0x263c76);
 part(group,-.62,1.35,0,.28,.8,.3,0xffc48c);part(group,.62,1.35,0,.28,.8,.3,0xffc48c);
 return {group,position:new THREE.Vector3(0,0,20),velocityY:0,onGround:true,jump(){if(this.onGround){this.velocityY=8.5;this.onGround=false}}};
}
export function updatePlayer(p,state,dt){
 const k=state.keys,forward=new THREE.Vector3(-Math.sin(state.yaw),0,-Math.cos(state.yaw)),right=new THREE.Vector3(Math.cos(state.yaw),0,-Math.sin(state.yaw)),move=new THREE.Vector3();
 if(k.w||k.arrowup)move.add(forward);if(k.s||k.arrowdown)move.sub(forward);if(k.d||k.arrowright)move.add(right);if(k.a||k.arrowleft)move.sub(right);
 if(move.lengthSq())p.position.add(move.normalize().multiplyScalar((k.shift?10:6)*dt));
 p.position.x=THREE.MathUtils.clamp(p.position.x,-68,68);p.position.z=THREE.MathUtils.clamp(p.position.z,-68,68);
 p.velocityY-=22*dt;p.position.y+=p.velocityY*dt;if(p.position.y<0){p.position.y=0;p.velocityY=0;p.onGround=true}
 p.group.position.copy(p.position);p.group.rotation.y=state.yaw;
}