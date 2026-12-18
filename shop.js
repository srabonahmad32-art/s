import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { createEgg } from './eggs.js';
export const eggTypes=[{name:'Grass Egg',price:100,color:0x79d66b,time:10},{name:'Desert Egg',price:250,color:0xe6c15a,time:20},{name:'Ocean Egg',price:400,color:0x55bce8,time:30},{name:'Volcano Egg',price:650,color:0xe66b38,time:45},{name:'Tundra Egg',price:1000,color:0x9ce8f5,time:60}];
export function createShop(scene){
 const g=new THREE.Group();g.position.set(0,0,-20);scene.add(g);
 const box=(x,y,z,w,h,d,c)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color:c}));o.position.set(x,y,z);o.castShadow=true;g.add(o)};
 box(0,1.5,0,14,3,7,0x9557ce);box(0,3.2,0,15,.5,8,0xffd447);box(0,.35,6,8,.5,17,0x454c55);
 for(let x of [-3.2,3.2])box(x,.7,6,.25,.25,17,0xaeb8c2);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#17263a';ctx.fillRect(0,0,512,128);ctx.fillStyle='white';ctx.font='bold 65px Arial';ctx.textAlign='center';ctx.fillText('EGG SHOP',256,86);
 const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas)}));sprite.scale.set(9,2.2,1);sprite.position.set(0,5,0);g.add(sprite);
 eggTypes.slice(0,4).forEach((e,i)=>{const egg=createEgg(scene, -4.5+i*3,1.4,-13,e.color,e.name);});
 return {position:new THREE.Vector3(0,0,-20)};
}
export function buyEgg(price,state,scene){
 const type=eggTypes.find(e=>e.price===price);if(!type)return;
 if(state.coins<price){state.toast('Not enough coins!');return}
 if(state.carried){state.toast('তোমার হাতে আগে থেকেই একটি Egg আছে।');return}
 state.coins-=price;state.carried=createEgg(scene,0,2,0,type.color,type.name,type.time);
 state.toast(`${type.name} কিনেছ! নিজের Base-এর খালি Slot-এ নিয়ে যাও।`);
 document.querySelector('#shopPanel').classList.add('hidden');
 document.querySelector('#coins').textContent=state.coins;
}