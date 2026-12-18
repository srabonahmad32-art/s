import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { eggTypes } from './shop.js';
const pets=[{name:'Meadow Bunny',color:0xd9c7a5,rarity:'Common'},{name:'Golden Chick',color:0xffd447,rarity:'Rare'},{name:'Ocean Turtle',color:0x45c4bb,rarity:'Rare'},{name:'Fire Fox',color:0xf07837,rarity:'Epic'},{name:'Frost Dragon',color:0x9ce8f5,rarity:'Legendary'},{name:'Thunder Cat',color:0x9a79ed,rarity:'Mythic'}];
function makePet(scene,position,pet){
 const g=new THREE.Group();g.position.copy(position);scene.add(g);
 const body=new THREE.Mesh(new THREE.BoxGeometry(1.1,.8,.9),new THREE.MeshStandardMaterial({color:pet.color}));body.position.y=.55;body.castShadow=true;g.add(body);
 const head=new THREE.Mesh(new THREE.BoxGeometry(.75,.7,.7),new THREE.MeshStandardMaterial({color:pet.color}));head.position.set(0,1.15,.48);head.castShadow=true;g.add(head);
 for(const x of [-.2,.2]){const eye=new THREE.Mesh(new THREE.BoxGeometry(.09,.09,.05),new THREE.MeshStandardMaterial({color:0x222222}));eye.position.set(x,1.2,.85);g.add(eye)}
 return g;
}
export function createEgg(scene,x,y,z,color,name,time=10){
 const group=new THREE.Group();scene.add(group);group.position.set(x,y,z);
 const shell=new THREE.Mesh(new THREE.SphereGeometry(.65,20,16),new THREE.MeshStandardMaterial({color,roughness:.4,metalness:.05}));shell.scale.y=1.25;shell.castShadow=true;group.add(shell);
 const band=new THREE.Mesh(new THREE.TorusGeometry(.57,.075,8,24),new THREE.MeshStandardMaterial({color:0xffffff}));band.rotation.x=Math.PI/2;band.position.y=-.12;group.add(band);
 return {group,name,color,time,remaining:time,ready:false,placed:false,shell,pet:null};
}
export function placeEgg(state,base,slot,scene){
 if(!state.carried)return;
 if(slot.egg){state.toast('এই Slot-এ Egg আছে!');return}
 const egg=state.carried;state.carried=null;egg.placed=true;egg.remaining=egg.time;egg.group.position.set(base.group.position.x+slot.x,.95,base.group.position.z+slot.z);slot.egg=egg;state.eggs.push(egg);
 state.toast(`${egg.name} মাটিতে রাখা হয়েছে! ${egg.time} সেকেন্ড অপেক্ষা করো।`);
}
export function updateEggs(state,dt){
 for(const egg of state.eggs){if(!egg.ready){egg.remaining=Math.max(0,egg.remaining-dt);egg.group.rotation.y+=dt*.7;const pulse=1+Math.sin(performance.now()*.006)*.025;egg.group.scale.set(pulse,pulse,pulse);if(egg.remaining===0){egg.ready=true;state.toast(`${egg.name} ready! কাছে গিয়ে E চাপো, Hatch হবে।`)}}}
}
export function hatchEgg(state,base,slot,scene){
 const egg=slot.egg;if(!egg||!egg.ready)return;
 const pet=pets[Math.floor(Math.random()*pets.length)];const position=new THREE.Vector3(base.group.position.x+slot.x,0,base.group.position.z+slot.z);
 egg.group.removeFromParent();slot.egg=null;
 const petGroup=makePet(scene,position,pet);state.pets.push({name:pet.name,rarity:pet.rarity,group:petGroup});
 document.querySelector('#petCount').textContent=state.pets.length;
 const list=document.querySelector('#inventoryList');list.innerHTML=state.pets.map((p,i)=>`${i+1}. 🐾 ${p.name} <b>(${p.rarity})</b>`).join('<br>');
 state.toast(`🎉 Hatch! তুমি পেয়েছ ${pet.rarity} ${pet.name}!`);
}
export function stealEgg(state,base,slot){
 if(state.carried){state.toast('আগে হাতে থাকা Egg নিজের Base-এ রাখো!');return}
 if(!slot.egg){state.toast('এই Egg আর এখানে নেই।');return}
 state.carried=slot.egg;slot.egg=null;state.eggs=state.eggs.filter(e=>e!==state.carried);
 state.toast(`🥷 ${state.carried.name} চুরি করেছ! নিজের Base-এ নিয়ে যাও।`);
}