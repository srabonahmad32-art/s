import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
function box(scene,x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o}
export function createWorld(scene){
 box(scene,0,-.65,0,150,1.3,150,mat(0x62bd4d));
 box(scene,0,-.02,0,13,.12,150,mat(0xd8bd86));box(scene,0,-.01,0,150,.12,13,mat(0xd8bd86));
 for(let i=0;i<52;i++){let x=(Math.random()-.5)*135,z=(Math.random()-.5)*135;if(Math.abs(x)<17||Math.abs(z)<17)continue;box(scene,x,.8,z,.5,1.6,.5,mat(0x8b5a35));box(scene,x,2.4,z,2.5,2.4,2.5,mat(0x369a42))}
 // distant low hills
 for(let i=0;i<14;i++){const x=(i-7)*19;box(scene,x,1,-72,17,3,12,mat(i%2?0x69b65a:0x75c65e))}
 return {};
}