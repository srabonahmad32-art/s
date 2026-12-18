import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { createWorld } from './systems/world.js';
import { createPlayer, updatePlayer } from './systems/player.js';
import { createBases } from './systems/bases.js';
import { createShop, buyEgg } from './systems/shop.js';
import { createEgg, placeEgg, updateEggs, hatchEgg, stealEgg } from './systems/eggs.js';
import { setupUI } from './systems/ui.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bd8ff);
scene.fog = new THREE.Fog(0x8bd8ff, 65, 170);
const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, .1, 350);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.querySelector('#game').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x6d8953,2));
const sun = new THREE.DirectionalLight(0xffffff,2.1);
sun.position.set(-35,55,30); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048); scene.add(sun);

const state = {coins:500, eggs:[], pets:[], carried:null, currentBase:null, keys:{}, yaw:0, pitch:.12, cameraDistance:10, locked:false, toast:msg=>showToast(msg)};
function showToast(msg){const el=document.querySelector('#toast');el.textContent=msg;el.style.display='block';clearTimeout(showToast.t);showToast.t=setTimeout(()=>el.style.display='none',3600)}
const world = createWorld(scene);
const player = createPlayer(scene);
const bases = createBases(scene);
state.bases=bases;
const shop = createShop(scene);
state.shop=shop;
setupUI(state, {
  onBuy: price => buyEgg(price,state,scene),
  onClose: name => document.querySelector(name==='shop'?'#shopPanel':'#helpPanel').classList.add('hidden')
});

function nearestInteractable(){
  let best={distance:Infinity,type:null,data:null};
  const p=player.position;
  const shopDist=Math.hypot(p.x-shop.position.x,p.z-shop.position.z);
  if(shopDist<11)best={distance:shopDist,type:'shop',data:shop};
  for(const base of bases){
    for(const slot of base.slots){
      if(slot.egg){
        const d=Math.hypot(p.x-(base.group.position.x+slot.x),p.z-(base.group.position.z+slot.z));
        if(d<best.distance)best={distance:d,type:base===bases[0]?'ownEgg':'stealEgg',data:{base,slot}};
      }
    }
    if(state.carried && base===bases[0]){
      const d=Math.hypot(p.x-base.group.position.x,p.z-base.group.position.z);
      if(d<best.distance)best={distance:d,type:'place',data:base};
    }
  }
  return best;
}
function interact(){
 const near=nearestInteractable();
 if(near.distance>10){showToast('কাছাকাছি কোনো Shop, Egg বা Base নেই।');return}
 if(near.type==='shop'){document.querySelector('#shopPanel').classList.remove('hidden');return}
 if(near.type==='place'){
   const slot=near.data.slots.find(s=>!s.egg);
   if(!slot){showToast('তোমার Base-এর সব Egg Slot ভরা!');return}
   placeEgg(state,near.data,slot,scene);return;
 }
 if(near.type==='ownEgg'){
   const egg=near.data.slot.egg;
   if(egg.ready){hatchEgg(state,near.data.base,near.data.slot,scene);return}
   showToast(`Egg hatch হতে আর ${Math.ceil(egg.remaining)} সেকেন্ড বাকি।`);return;
 }
 if(near.type==='stealEgg'){
   if(state.carried){showToast('আগে হাতে থাকা Egg নিজের Base-এ রাখো!');return}
   stealEgg(state,near.data.base,near.data.slot);return;
 }
}
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase();state.keys[k]=true;
 if(k==='e'&&!e.repeat)interact();
 if(k===' '){e.preventDefault();player.jump()}
});
addEventListener('keyup',e=>state.keys[e.key.toLowerCase()]=false);
let pointerLocked=false;
renderer.domElement.addEventListener('click',()=>{if(!('ontouchstart'in window))renderer.domElement.requestPointerLock?.()});
document.addEventListener('pointerlockchange',()=>pointerLocked=document.pointerLockElement===renderer.domElement);
document.addEventListener('mousemove',e=>{if(pointerLocked){state.yaw-=e.movementX*.0025;state.pitch=THREE.MathUtils.clamp(state.pitch+e.movementY*.0015,-.15,.65)}});
renderer.domElement.addEventListener('wheel',e=>{state.cameraDistance=THREE.MathUtils.clamp(state.cameraDistance+e.deltaY*.008,5,17)});
let lastTouch=null;
renderer.domElement.addEventListener('touchstart',e=>{lastTouch={x:e.touches[0].clientX,y:e.touches[0].clientY}});
renderer.domElement.addEventListener('touchmove',e=>{if(lastTouch){const t=e.touches[0];state.yaw-=(t.clientX-lastTouch.x)*.006;state.pitch=THREE.MathUtils.clamp(state.pitch+(t.clientY-lastTouch.y)*.003,-.15,.65);lastTouch={x:t.clientX,y:t.clientY}}});
document.querySelectorAll('[data-move]').forEach(btn=>{
 const map={forward:'w',back:'s',left:'a',right:'d'},key=map[btn.dataset.move];
 btn.addEventListener('touchstart',e=>{e.preventDefault();state.keys[key]=true});
 btn.addEventListener('touchend',()=>state.keys[key]=false);
 btn.addEventListener('pointerdown',()=>state.keys[key]=true);
 btn.addEventListener('pointerup',()=>state.keys[key]=false);
});
document.querySelector('#mobileJump').addEventListener('touchstart',e=>{e.preventDefault();player.jump()});
document.querySelector('#helpButton').onclick=()=>document.querySelector('#helpPanel').classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>document.querySelector(b.dataset.close==='shop'?'#shopPanel':'#helpPanel').classList.add('hidden'));

function animate(){
 requestAnimationFrame(animate);
 updatePlayer(player,state,1/60);
 if(state.carried)state.carried.group.position.set(player.position.x,player.position.y+2.4,player.position.z);
 updateEggs(state,1/60);
 const target=new THREE.Vector3(player.position.x,player.position.y+2.1,player.position.z);
 const offset=new THREE.Vector3(Math.sin(state.yaw)*state.cameraDistance,4.5+state.pitch*5,Math.cos(state.yaw)*state.cameraDistance);
 camera.position.lerp(target.clone().add(offset),.13);camera.lookAt(target);
 const near=nearestInteractable(),prompt=document.querySelector('#prompt');
 if(near.distance<10){
   prompt.style.display='block';
   prompt.textContent=near.type==='shop'?'[E] Open Egg Shop':near.type==='place'?'[E] Place Egg in your Base':near.type==='stealEgg'?'[E] Steal this Egg':near.type==='ownEgg'?(near.data.slot.egg.ready?'[E] Hatch Egg':`Hatching: ${Math.ceil(near.data.slot.egg.remaining)}s`):'';
 }else prompt.style.display='none';
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
showToast('Grassland loaded! Go to the central Egg Shop and press E.');
