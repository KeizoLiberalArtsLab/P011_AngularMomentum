import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/GLTFLoader.js';
export function createView(canvas,onChange){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.01,100);scene.add(new THREE.HemisphereLight(0xffffff,0xbacbd1,2.5));const light=new THREE.DirectionalLight(0xffffff,3);light.position.set(3,5,4);scene.add(light);
 const grid=new THREE.GridHelper(3,12,0x7f9da8,0xa7bdc6);scene.add(grid);const floor=new THREE.Mesh(new THREE.CircleGeometry(1.5,64),new THREE.MeshStandardMaterial({color:0xf7fbfd,roughness:.85}));floor.rotation.x=-Math.PI/2;floor.position.y=-.005;scene.add(floor);
 const spin=new THREE.Group();scene.add(spin);let yaw=.45,pitch=.18,drag=null,model=null,bones={},lastAngle=0,lastRadius=.645,failed=false;
 const trailSegments=[],previousHands={};let lastTrailTime=0;
 function clearTrails(){for(const segment of trailSegments){scene.remove(segment.line);segment.line.geometry.dispose();segment.line.material.dispose();}trailSegments.length=0;previousHands.L=previousHands.R=null;}
 function updateTrails(moving){const now=performance.now()/1000;
  for(let i=trailSegments.length-1;i>=0;i--){const segment=trailSegments[i],age=now-segment.time;if(age>=.5){scene.remove(segment.line);segment.line.geometry.dispose();segment.line.material.dispose();trailSegments.splice(i,1);}else segment.line.material.opacity=.95*(1-age/.5)**1.1;}
  if(!model||now-lastTrailTime<.025)return;lastTrailTime=now;spin.updateMatrixWorld(true);
  for(const side of ['L','R']){const hand=bones['Fist'+side];if(!hand)continue;const point=hand.getWorldPosition(new THREE.Vector3()),previous=previousHands[side];if(previous&&point.distanceTo(previous)>.001&&point.distanceTo(previous)<.4){const delta=point.clone().sub(previous),line=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,delta.length(),8),new THREE.MeshBasicMaterial({color:0x16b8ff,transparent:true,opacity:.95,depthWrite:false}));line.position.copy(previous).add(point).multiplyScalar(.5);line.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());scene.add(line);trailSegments.push({line,time:now});}previousHands[side]=point;}
 }
 const loading=document.createElement('p');loading.className='note';loading.setAttribute('role','status');loading.textContent='女性3Dモデルを読み込み中…';canvas.after(loading);
 function aim(name,direction){const b=bones[name];if(!b)return;b.parent.updateWorldMatrix(true,false);const parent=b.parent.getWorldQuaternion(new THREE.Quaternion());const desired=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...direction).normalize());b.quaternion.copy(parent.invert().multiply(desired));b.updateWorldMatrix(false,true);}
 function pose(radius){if(!model)return;spin.rotation.y=0;spin.updateMatrixWorld(true);const open=Math.max(0,Math.min(1,(radius-.18)/.62));
  // Narrow the stance at the hips; retain the same vertical leg pose.
  if(bones.UpperLegL){bones.UpperLegL.position.x=.13;bones.UpperLegR.position.x=-.13;}spin.updateMatrixWorld(true);
  for(const [side,sign]of [['L',1],['R',-1]]){aim('UpperLeg'+side,[0,-1,0]);aim('LowerLeg'+side,[0,-1,0]);aim('Shoulder'+side,[sign,0,0]);aim('UpperArm'+side,[sign*(.2+.8*open),-.12*(1-open),.65*(1-open)]);aim('LowerArm'+side,[sign*(-.8+1.8*open),0,.5*(1-open)]);}
 }
 new GLTFLoader().load('./assets/female.glb',gltf=>{model=gltf.scene;model.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh){o.skeleton.pose();o.frustumCulled=false;}if(o.isMesh){o.castShadow=false;for(const material of (Array.isArray(o.material)?o.material:[o.material])){if(material?.name==='Skin'){material.color.set('#f5dcc8');material.roughness=.65;}if(material?.name==='Face')material.color.set('#68452f');if(material?.name==='Shirt')material.color.set('#8d6db1');if(material?.name==='Pants')material.color.set('#ead0ba');if(material?.name==='Belt')material.color.set('#70518e');}}});spin.add(model);pose(.8);const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),factor=1.75/size.y;model.scale.multiplyScalar(factor);model.updateMatrixWorld(true);const fit=new THREE.Box3().setFromObject(model),center=fit.getCenter(new THREE.Vector3());model.position.x-=center.x;model.position.z-=center.z;model.position.y-=fit.min.y;// Add skating dress and white boots to the normalized, rotating figure.
 model.updateMatrixWorld(true);const hip=bones.Hips.getWorldPosition(new THREE.Vector3());
 const dressMaterial=new THREE.MeshStandardMaterial({color:0x9878bc,roughness:.65,side:THREE.DoubleSide});
 const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.12,.25,.22,32,1,true),dressMaterial);skirt.position.set(hip.x,hip.y-.04,hip.z);spin.add(skirt);
 const feet=['L','R'].map(side=>bones['LowerLeg'+side].getWorldPosition(new THREE.Vector3()));
 new GLTFLoader().load('./assets/ice-skate.glb',skate=>{
  const source=skate.scene,box=new THREE.Box3().setFromObject(source),size=box.getSize(new THREE.Vector3()),factor=.30/size.z,center=box.getCenter(new THREE.Vector3());
  for(const foot of feet){const holder=new THREE.Group(),shoe=source.clone(true);shoe.scale.multiplyScalar(factor);shoe.position.set(-center.x*factor,-box.min.y*factor,-center.z*factor);holder.add(shoe);holder.position.set(foot.x,.008,foot.z+.035);spin.add(holder);}
  loading.textContent='3Dモデル：Quaternius／スケート靴：Mint（CC0）';onChange();
 },undefined,()=>{loading.textContent='スケート靴を読み込めませんでした。再読み込みしてください。';onChange();});
 loading.textContent='3Dモデル：Quaternius（CC0）／スケート衣装に調整';onChange();},undefined,()=>{failed=true;loading.textContent='3Dモデルを読み込めませんでした。再読み込みしてください。';onChange();});
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};canvas.setPointerCapture(e.pointerId);e.preventDefault();});canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;yaw=drag.yaw-(e.clientX-drag.x)*.009;pitch=Math.max(-.05,Math.min(1.4,drag.pitch+(e.clientY-drag.y)*.007));onChange();e.preventDefault();});for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>drag=null);
 return{clearTrails,reset(){yaw=.45;pitch=.18;onChange();},draw(angle,radius,moving=true){lastAngle=angle;lastRadius=radius;const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();const distance=camera.aspect<1?4.8:3.9;camera.position.set(Math.sin(yaw)*Math.cos(pitch)*distance,.9+Math.sin(pitch)*distance,Math.cos(yaw)*Math.cos(pitch)*distance);camera.lookAt(0,.9,0);pose(radius);spin.rotation.y=angle;updateTrails(moving);renderer.render(scene,camera);}};
}
