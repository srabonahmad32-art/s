import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const m=c=>new THREE.MeshStandardMaterial({color:c});
function cube(parent,x,y,z,w,h,d,color){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m(color));o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sign(text){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#17263a';x.fillRect(0,0,512,128);x.fillStyle='white';x.font='bold 44px Arial';x.textAlign='center';x.fillText(text,256,82);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));s.scale.set(8,2,1);return s}
export function createBases(scene){
 const bases=[],colors=[0x438be8,0xe85b5b,0x9a65dc,0xe4a52d,0x2da99e,0xd65eae,0x7b9d3d,0x6476cf];
 for(let i=0;i<8;i++){
  const side=i<4?-1:1,row=i%4,x=side*27,z=(row-1.5)*23,g=new THREE.Group();g.position.set(x,0,z);scene.add(g);
  cube(g,0,.15,0,19,.3,19,0x8bdb62);
  for(const a of [-9.2,9.2]){cube(g,a,.65,0,.35,1.3,18.5,0xf4f4f4);cube(g,0,.65,a,18.5,1.3,.35,0xf4f4f4)}
  cube(g,0,1.35,-9.35,7,2.5,.4,colors[i]);
  for(let j=0;j<6;j++){const sx=-6+(j%3)*6,sz=-5+Math.floor(j/3)*6;cube(g,sx,.38,sz,3.7,.25,3.7,0x9b673c)}
  const label=sign(i===0?'YOUR BASE':`PLAYER ${i+1}`);label.position.set(x,4,z-10.2);scene.add(label);
  bases.push({group:g,slots:Array.from({length:6},(_,j)=>({x:-6+(j%3)*6,z:-5+Math.floor(j/3)*6,egg:null})),owner:i===0?'You':`Player ${i+1}`});
 }
 return bases;
}