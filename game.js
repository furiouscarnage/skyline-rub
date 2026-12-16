import * as THREE from './three.module.js';

// Vérification claire si WebGL ou le chargement du module échoue.
const mount=document.querySelector('#game'), notice=document.querySelector('#notice');
function showError(msg){notice.style.display='block';notice.textContent=msg;}
try{
const scene=new THREE.Scene();scene.background=new THREE.Color(0x82c9eb);scene.fog=new THREE.Fog(0x82c9eb,55,145);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,260);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xe8f8ff,0x34445b,2.1));
const sun=new THREE.DirectionalLight(0xffffff,2.4);sun.position.set(-20,35,18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const material=(c,em=0)=>new THREE.MeshStandardMaterial({color:c,roughness:.72,emissive:em});
const geo=new THREE.BoxGeometry(1,1,1), mats={
 base:material(0x243b55),road:material(0x51677e),edge:material(0x25d4c2,0x063d38),
 yellow:material(0xffc247),red:material(0xff625d),blue:material(0x3a9bea),
 player:material(0xffb52e),white:material(0xffe0c2),dark:material(0x182b40),
 gem:new THREE.MeshStandardMaterial({color:0x5ffaff,emissive:0x087d99,metalness:.4,roughness:.2})
};
const platforms=[];
function platform(x,top,z,w,d,color=mats.road,h=.8){
 const m=new THREE.Mesh(geo,color);m.position.set(x,top-h/2,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 platforms.push({x,top,z,w,d});return m;
}
// Grande zone de départ puis parcours en zigzag : tous les éléments sont volontairement visibles.
platform(0,0,2,18,18,mats.base,1.5);
platform(0,.35,-11,6,6,mats.road);
platform(7,1.1,-19,5,5,mats.road);
platform(12,1.8,-28,5,5,mats.road);
platform(5,2.5,-37,5,5,mats.road);
platform(-3,3.2,-46,5,5,mats.road);
platform(-11,3.9,-55,5,5,mats.road);
platform(-5,4.6,-64,5,5,mats.road);
platform(4,5.3,-73,5,5,mats.road);
platform(12,6,-82,9,9,mats.edge);
// Blocs colorés qui matérialisent les bords et les obstacles.
for(const [x,y,z,w,d] of [[-8,.4,-8,1,8],[8,.4,-8,1,8],[-2,.8,-14,1,2],[9,1.5,-22,1,2],[9,2.2,-31,1,2],[2,2.9,-40,1,2],[-7,3.6,-49,1,2],[-14,4.3,-58,1,2],[-2,5,-67,1,2],[8,5.7,-76,1,2]]){
 const b=new THREE.Mesh(geo,mats.yellow);b.position.set(x,y,z);b.scale.set(w,.8,d);b.castShadow=true;scene.add(b);
}
// Skyline visible autour du parcours
for(let i=0;i<42;i++){
 const a=i*2.399,rad=24+(i%5)*5,x=Math.cos(a)*rad,z=8-Math.floor(i/2)*4.1;
 const height=7+(i*13%19),width=2.8+(i%3);
 const b=new THREE.Mesh(geo,material(i%2?0x58728b:0x405a74));b.position.set(x,height/2-1,z);b.scale.set(width,height,width);scene.add(b);
 const roof=new THREE.Mesh(geo,material(0x90a9bc));roof.position.set(x,height-1,z);roof.scale.set(width*1.08,.35,width*1.08);scene.add(roof);
}
const floor=new THREE.Mesh(new THREE.PlaneGeometry(260,260),material(0x314b61));floor.rotation.x=-Math.PI/2;floor.position.set(0,-12, -30);scene.add(floor);

// Personnage lisible : torse, tête, sac, bras et jambes
const player=new THREE.Group();scene.add(player);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.65,4,8),mats.player);torso.position.y=1.05;torso.castShadow=true;player.add(torso);
const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),mats.white);head.position.y=1.78;player.add(head);
const backpack=new THREE.Mesh(new THREE.BoxGeometry(.48,.58,.24),mats.dark);backpack.position.set(0,1.12,.34);player.add(backpack);
const legs=[],arms=[];
for(const x of [-.2,.2]){
 const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.11,.48,3,8),mats.dark);leg.position.set(x,.39,0);player.add(leg);legs.push(leg);
 const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.42,3,8),mats.player);arm.position.set(x*2,1.13,0);player.add(arm);arms.push(arm);
}
player.position.set(0,0,3);

// Cristaux et arche d'arrivée
const crystals=[];
for(const p of [[0,1,-11],[7,1.8,-19],[12,2.5,-28],[-11,4.6,-55],[4,6,-73]]){
 const c=new THREE.Mesh(new THREE.OctahedronGeometry(.48),mats.gem);c.position.set(...p);scene.add(c);crystals.push(c);
}
const arch=new THREE.Group();const ring=new THREE.Mesh(new THREE.TorusGeometry(1.6,.18,12,32),new THREE.MeshStandardMaterial({color:0x65ff9d,emissive:0x168c48}));
ring.position.y=2;arch.add(ring);arch.position.set(12,6,-82);scene.add(arch);
const goalLight=new THREE.PointLight(0x50ff9b,2.5,15);goalLight.position.set(12,8,-82);scene.add(goalLight);

let checkpoint={x:0,y:0,z:3},vy=0,onGround=false,elapsed=0,got=0,won=false,started=false,previousJump=false;
const ui={timer:document.querySelector('#timer'),gems:document.querySelector('#gems'),pad:document.querySelector('#pad'),message:document.querySelector('#message')};
function reset(){player.position.set(checkpoint.x,checkpoint.y,checkpoint.z);vy=0;elapsed=0;won=false;started=false;ui.message.textContent='Rejoins le toit vert !';}
document.querySelector('#restart').addEventListener('click',reset);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function orient(){document.querySelector('#rotate').style.display=innerHeight>innerWidth?'flex':'none';}addEventListener('resize',orient);orient();

// Touch joystick
let tx=0,ty=0,tjump=false,pid=null;const stick=document.querySelector('#stick'),nub=document.querySelector('#nub');
function stickMove(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),k=len>38?38/len:1;tx=dx*k/38;ty=dy*k/38;nub.style.transform=`translate(${dx*k}px,${dy*k}px)`;}
stick.addEventListener('pointerdown',e=>{pid=e.pointerId;stick.setPointerCapture(pid);stickMove(e);});
stick.addEventListener('pointermove',e=>{if(pid===e.pointerId)stickMove(e);});
function endStick(e){if(pid===e.pointerId){pid=null;tx=ty=0;nub.style.transform='';}}
stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
const jump=document.querySelector('#jump');jump.addEventListener('pointerdown',e=>{e.preventDefault();tjump=true;});jump.addEventListener('pointerup',()=>tjump=false);jump.addEventListener('pointercancel',()=>tjump=false);

// Gamepad: polling + events. Appuyer une fois sur un bouton après connexion pour que le navigateur le rende visible.
let padConnected=false;addEventListener('gamepadconnected',e=>{padConnected=true;ui.pad.textContent='🎮 '+e.gamepad.id.slice(0,22);});
addEventListener('gamepaddisconnected',()=>{padConnected=false;ui.pad.textContent='🎮 Manette déconnectée';});
function controls(){
 let x=tx,z=ty,jumpNow=tjump,restart=false;
 const list=navigator.getGamepads?.()||[];let gp=null;
 for(let i=0;i<list.length;i++){if(list[i]&&list[i].connected){gp=list[i];break;}}
 if(gp){
  padConnected=true;ui.pad.textContent='🎮 Manette connectée';
  const ax=gp.axes[0]||0,az=gp.axes[1]||0;
  if(Math.abs(ax)>.16)x=ax;if(Math.abs(az)>.16)z=az;
  jumpNow=jumpNow||!!gp.buttons[0]?.pressed||!!gp.buttons[1]?.pressed;
  restart=!!gp.buttons[9]?.pressed;
 }else if(!padConnected){ui.pad.textContent=navigator.getGamepads?'🎮 Appuie sur un bouton':'🎮 Gamepad indisponible';}
 if(restart)reset();return{x,z,jump:jumpNow};
}
const clock=new THREE.Clock();
function update(dt){
 const c=controls();if(won)return;
 if(Math.abs(c.x)+Math.abs(c.z)>.1)started=true;if(started)elapsed+=dt;ui.timer.textContent=elapsed.toFixed(1);
 // Caméra derrière le personnage, direction du déplacement relative à l'orientation caméra.
 const forward=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);forward.y=0;forward.normalize();
 const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);right.y=0;right.normalize();
 const dir=right.multiplyScalar(c.x).add(forward.multiplyScalar(-c.z));if(dir.lengthSq()>1)dir.normalize();
 player.position.x+=dir.x*7*dt;player.position.z+=dir.z*7*dt;
 if(dir.lengthSq()>.01)player.rotation.y=Math.atan2(dir.x,dir.z)+Math.PI;
 if(c.jump&&!previousJump&&onGround){vy=8.7;onGround=false;started=true;}previousJump=c.jump;
 vy-=21*dt;player.position.y+=vy*dt;onGround=false;
 const px=player.position.x,pz=player.position.z,feet=player.position.y;
 for(const p of platforms){if(px>p.x-p.w/2+.12&&px<p.x+p.w/2-.12&&pz>p.z-p.d/2+.12&&pz<p.z+p.d/2-.12&&vy<=0&&feet<=p.top+.15&&feet>=p.top-.65){player.position.y=p.top;vy=0;onGround=true;}}
 if(pz < -9 && pz > -14 && onGround)checkpoint={x:0,y:.35,z:-11};
 if(player.position.y < -10){player.position.set(checkpoint.x,checkpoint.y+1.5,checkpoint.z);vy=0;}
 crystals.forEach(c=>{if(c.visible&&c.position.distanceTo(new THREE.Vector3(px,player.position.y+1,pz))<1.2){c.visible=false;got++;ui.gems.textContent=got;}c.rotation.y+=dt*1.8;c.rotation.x+=dt;});
 arch.rotation.y=Math.sin(elapsed*1.3)*.12;
 if(Math.hypot(px-12,pz+82)<2.4&&player.position.y>5){won=true;ui.message.textContent=`🏆 Terminé en ${elapsed.toFixed(1)} s — ${got}/5 cristaux`;}
 const walking=dir.lengthSq()>.01;legs[0].rotation.x=walking?Math.sin(elapsed*11)*.6:0;legs[1].rotation.x=walking?-Math.sin(elapsed*11)*.6:0;
 arms[0].rotation.x=walking?-Math.sin(elapsed*11)*.4:0;arms[1].rotation.x=walking?Math.sin(elapsed*11)*.4:0;
 const desired=player.position.clone().add(new THREE.Vector3(0,4.4,9.5));camera.position.lerp(desired,1-Math.pow(.002,dt));camera.lookAt(player.position.x,player.position.y+1.15,player.position.z-2.8);
}
function loop(){const dt=Math.min(clock.getDelta(),.035);update(dt);renderer.render(scene,camera);requestAnimationFrame(loop);}
camera.position.set(0,5,13);camera.lookAt(0,1,-3);loop();
}catch(e){console.error(e);showError('Impossible de lancer le moteur 3D : '+e.message+'. Ouvre le jeu depuis une adresse HTTPS (pas directement depuis le ZIP).');}
