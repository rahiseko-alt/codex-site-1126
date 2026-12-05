import * as THREE from 'three';

const shades = {
  stucco: 0xd7a38d, shade: 0x80524a, glass: 0x4d6878, dark: 0x242a38,
  pale: 0xf5dbc4, land: 0x827c69, tree: 0x546755, copper: 0xae654f,
};
const mat = Object.fromEntries(Object.entries(shades).map(([name,color])=>[name,new THREE.MeshStandardMaterial({color,roughness:.72})]));
const cube = new THREE.BoxGeometry(1,1,1);
const leaf = new THREE.IcosahedronGeometry(1,1);
const ring = new THREE.CylinderGeometry(1,1,1,36);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
let unavailable=false;
const visible = new Set();
let frame=0;
let timer=0;
let renderWidth=0;
let renderHeight=0;

const interiorTypes = new Set(['lobby','interior','studio','one','two','three','four','office','restaurant','garage','fitness']);
const box = (scene, material, x,y,z,w,h,d) => element(scene,cube,material,x,y,z,w,h,d);
function element(scene, geometry, material, x,y,z,w,h,d) {
  const obj=new THREE.Mesh(geometry,mat[material]);
  obj.position.set(x,y,z);
  obj.scale.set(w,h,d);
  obj.castShadow=true;
  obj.receiveShadow=true;
  scene.add(obj);
  return obj;
}
function tree(scene,x,z,size) {
  element(scene,ring,'shade',x,size*.5,z,size*.09,size,size*.09);
  element(scene,leaf,'tree',x-.11,size*1.03,z,size*.45,size*.67,size*.40);
  element(scene,leaf,'land',x+size*.2,size*.85,z,size*.28,size*.39,size*.26);
}
function building(scene, x,z, levels, width, depth) {
  box(scene,'shade',x,1,z,width,2,depth);
  box(scene,'glass',x,levels*.7+1,z,width-.32,levels*1.4,depth-.32);
  for(let i=0;i<=levels;i++) {
    box(scene,'stucco',x,2+i*1.4,z,width,.18,depth);
    if(i%2===0) box(scene,'pale',x,2+i*1.4,z+depth/2-.18,width+.6,.19,.82);
  }
  for(let i=0;i<13;i++) {
    const fx=x-width/2+(i+.5)*width/13;
    const angle=i%4===0?.08:-.05;
    for (const side of [-1,1]) {
      const fin=box(scene,i%3===0?'copper':'stucco',fx,2+levels*.7,z+side*(depth/2+.12),.13,levels*1.4,.49);
      fin.rotation.z=angle;
    }
  }
  for(let i=0;i<7;i++) {
    for (const side of [-1,1]) box(scene,'stucco',x+side*width/2,levels*.7+2,z-depth/2+(i+.5)*depth/7,.27,levels*1.4,.16);
  }
  box(scene,'pale',x,2.1+levels*1.4,z-1,width/3,1.35,depth/2);
  box(scene,'land',x+width*.2,2.15+levels*1.4,z+.45,width*.43,.3,depth*.6);
  for(let i=0;i<3;i++) tree(scene,x+width*.13+i*1.25,z+.9,.9);
  for(let i=0;i<7;i++) {
    box(scene,'glass',x-width/2+.9+i*(width-1.8)/6,.99,z+depth/2+.014,.7,1.1,.04);
  }
}
function exterior(scene) {
  box(scene,'land',0,-.6,0,155,1,155);
  box(scene,'dark',0,-.06,10,155,.14,4);
  box(scene,'pale',0,-.025,7.4,155,.19,1.2);
  box(scene,'pale',0,-.02,0,43,.15,1.5);
  for(let x=-55;x<56;x+=4) box(scene,'pale',x,.02,10,1,.025,.065);
  building(scene,-8,1.25,7,13,8);
  building(scene,8,-3.2,5,12,9);
  for(let i=0;i<24;i++) {
    const x=-31+i*2.7;
    tree(scene,x,6.25+(i%3)*.35,1.45+(i%5)*.32);
    if(i%2===0) tree(scene,x,-10.1,2+i%4*.23);
  }
  for(let i=0;i<9;i++) box(scene,i%2?'stucco':'shade',-33+i*9,2+(i%3),-28+(i%2)*7,5,4+(i%3)*2,5);
}
function interior(scene,type) {
  const work=type==='office'||type==='fitness'||type==='garage';
  box(scene,'shade',0,-.3,0,26,.6,19);
  box(scene,'stucco',0,4.8,-7,26,9.6,.28);
  box(scene,'pale',-12,4.8,0,.3,9.6,16);
  box(scene,'dark',0,9.5,0,26,.4,19);
  box(scene,'glass',12,4.8,0,.22,9.6,16);
  for(let i=0;i<7;i++) box(scene,'pale',11.85,4.8,-7+i*2.35,.22,9.6,.2);
  for(let i=0;i<5;i++) box(scene,'copper',-11+i*.65,4.8,-6.79,.24,9.6,.14);
  box(scene,'pale',.5,.56,-1.1,8,.25,4.5);
  if (type==='garage') {
    for(let i=-2;i<3;i++) box(scene,'pale',i*3.4,.012,-1,.1,.025,5);
  } else {
    const shift=['lobby','studio','one'].includes(type)?0:2.7;
    box(scene,'copper',-2+shift,.95,-3.3,6.5,.82,2);
    box(scene,'copper',-2+shift,1.57,-4.05,6.5,1,.45);
    box(scene,'pale',-2+shift,1.06,-.3,6.5,.18,.15);
    element(scene,ring,'dark',1.6,.85,1.25,1.45,.13,1.45);
    element(scene,ring,'copper',1.6,.48,1.25,.19,.74,.19);
    for(let i=0;i<(work?4:2);i++) {
      const x=7.4-i*1.38,z=-3+i*.52;
      element(scene,ring,'copper',x,.27,z,.38,.54,.38);
      tree(scene,x,z,.95+i*.2);
    }
    for(let i=0;i<3;i++) {
      element(scene,ring,'dark',-2.1+i*1.44,6.9,-1.2,.56,.29,.56);
      box(scene,'dark',-2.1+i*1.44,8.3,-1.2,.032,2.6,.032);
    }
  }
  for(let i=0;i<32;i++) box(scene,'land',-11.4+i*.74,.016,0,.026,.025,18);
}
function batchMeshes(scene) {
  const batch=new Map();
  for(const mesh of scene.children.filter(item=>item.isMesh)){
    const key=mesh.geometry.id+':'+mesh.material.id;
    if(!batch.has(key)) batch.set(key,[]);
    batch.get(key).push(mesh);
  }
  for(const list of batch.values()){
    if(list.length<2) continue;
    const group=new THREE.InstancedMesh(list[0].geometry,list[0].material,list.length);
    group.castShadow=true;
    group.receiveShadow=true;
    list.forEach((mesh,index)=>{
      mesh.updateMatrix();
      group.setMatrixAt(index,mesh.matrix);
      scene.remove(mesh);
    });
    scene.add(group);
  }
}
function setup(type) {
  const indoor=interiorTypes.has(type);
  const scene=new THREE.Scene();
  const sky=indoor?0xe4b49c:type==='overhead'?0xada18f:0xd6c5bb;
  scene.background=new THREE.Color(sky);
  scene.fog=new THREE.Fog(sky,70,155);
  scene.add(new THREE.HemisphereLight(0xffead4,0x70768f,indoor?2.4:2.2));
  const sun=new THREE.DirectionalLight(0xffe1c4,3.3);
  sun.position.set(25,45,18);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:.1,far:100});
  sun.shadow.normalBias=.05;
  sun.shadow.needsUpdate=true;
  scene.add(sun);
  if (indoor) interior(scene,type);
  else exterior(scene);
  batchMeshes(scene);
  const camera=new THREE.PerspectiveCamera(38,1,.1,180);
  return {scene,camera};
}
function shot(state,t) {
  const {camera,type,progress,start,view}=state;
  const elapsed=reduced.matches?0:(t-start)/1000;
  const p=reduced.matches?0:progress;
  const small=state.width/state.height<.95;
  let coord,target;
  if(type==='overhead'){
    coord=[-10+20*p,39+(small?9:0),2.5];
    target=[coord[0]+.01,0,2.4];
  }else if(interiorTypes.has(type)){
    const spread=Math.sin(elapsed*.22)*1.5;
    coord=[1.4+spread+(view===1?5.5:view===2?-5:0),3.4+view*.35,(small?11:9)-view*.8];
    target=[1+Math.sin(elapsed*.18),2.3,-2];
  }else if(type==='hero'){
    const angle=.56+Math.sin(elapsed*.12)*.4;
    const distance=small?43:34;
    coord=[distance*Math.sin(angle),9+2*Math.cos(elapsed*.16),distance*Math.cos(angle)];
    target=[-2,5.5,0];
  }else if(type==='rooftop'){
    coord=[-3+Math.sin(elapsed*.24)*4,17,13];
    target=[-8,11,1];
  }else if(type==='facade'||type==='detail'){
    coord=[-10+Math.sin(elapsed*.28)*2+p*18,7+p*2,16-(type==='detail'?5:0)];
    target=[-8+p*6,6,2.6];
  }else{
    coord=[22+Math.sin(elapsed*.2)*2,5.8,19];
    target=[1,4,0];
  }
  camera.position.set(...coord);
  camera.lookAt(...target);
}
function tick(t) {
  frame=0;
  if (!visible.size || !renderer) return;
  for (const state of visible) {
    if (t-state.last<105 || !state.width || !state.height) continue;
    state.last=t;
    if(renderWidth!==state.width||renderHeight!==state.height) {
      renderer.setSize(state.width,state.height,false);
      renderWidth=state.width;
      renderHeight=state.height;
    }
    renderer.shadowMap.needsUpdate=true;
    shot(state,t);
    renderer.render(state.scene,state.camera);
    state.context.drawImage(renderer.domElement,0,0,state.width,state.height);
    state.node.dataset.sceneReady='true';
  }
  if (!reduced.matches) timer=setTimeout(()=>{timer=0;schedule();},95);
}
const schedule=()=>{ if (!frame && !timer && visible.size) frame=requestAnimationFrame(tick); };
export function mountArchitecture(node,type,view=0) {
  if (!renderer&&!unavailable) {
    try {
      renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      renderer.shadowMap.autoUpdate=false;
      renderer.shadowMap.needsUpdate=true;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.15;
    } catch {
      unavailable=true;
    }
  }
  if (unavailable) {
    node.dataset.sceneReady='fallback';
    return {activate(){},setProgress(){},dispose(){}};
  }
  const canvas=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  node.replaceChildren(canvas);
  const state={node,type,view,context:canvas.getContext('2d'),...setup(type),progress:0,last:0,start:performance.now()};
  const fit=new ResizeObserver(([entry])=>{
    const {width,height}=entry.contentRect;
    if(!width||!height)return;
    const factor=Math.min(1,780/width,540/height);
    state.width=canvas.width=Math.round(width*factor);
    state.height=canvas.height=Math.round(height*factor);
    state.camera.aspect=width/height;
    state.camera.updateProjectionMatrix();
    state.last=0;
    schedule();
  });
  fit.observe(node);
  return {
    activate(on){
      if(on) visible.add(state);
      else visible.delete(state);
      schedule();
    },
    setProgress(progress){state.progress=progress;schedule();},
    dispose(){
      fit.disconnect();
      visible.delete(state);
      state.scene.traverse(obj=>{
        if (obj.isLight && obj.shadow?.map) obj.shadow.map.dispose();
      });
      canvas.remove();
    },
  };
}
