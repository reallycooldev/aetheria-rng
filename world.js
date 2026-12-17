const keys={};window.onkeydown=e=>{const k=e.key.toLowerCase();keys[k]=true;if(k===" ")jumpReq=true};window.onkeyup=e=>{const k=e.key.toLowerCase();keys[k]=false;if(k===" ")jumpReq=false};
let joyVec={x:0,y:0},joyId=null,camYaw=0,camPitch=0.52,camDist=19.5,dragId=null,dragStart=null,pinchDist=0,jumpReq=false;
const jZone=document.getElementById("joyZone"),jKnob=document.getElementById("joyKnob"),gEl=document.getElementById("gameCanvas");
function handleJoy(t){const r=jZone.getBoundingClientRect();let dx=t.clientX-(r.left+52.5),dy=t.clientY-(r.top+52.5),d=Math.hypot(dx,dy);if(d>34){dx=(dx/d)*34;dy=(dy/d)*34}jKnob.style.transform=`translate(${dx}px,${dy}px)`;joyVec={x:dx/34,y:dy/34}}
jZone.ontouchstart=e=>{e.stopPropagation();if(joyId===null){const t=e.changedTouches[0];joyId=t.identifier;handleJoy(t)}};
jZone.ontouchmove=e=>{e.stopPropagation();for(const t of e.changedTouches)if(t.identifier===joyId)handleJoy(t)};
jZone.ontouchend=jZone.ontouchcancel=e=>{for(const t of e.changedTouches)if(t.identifier===joyId){joyId=null;joyVec={x:0,y:0};jKnob.style.transform="translate(0,0)"}};
const jmpB=document.getElementById("jumpBtn");
jmpB.onpointerdown=e=>{e.stopPropagation();jumpReq=true};
jmpB.onpointerup=jmpB.onpointerleave=jmpB.onpointercancel=()=>{jumpReq=false};
gEl.onpointerdown=e=>{if(dragId===null){dragId=e.pointerId;dragStart={x:e.clientX,y:e.clientY}}};
window.onpointermove=e=>{if(e.pointerId!==dragId||!dragStart)return;camYaw-=(e.clientX-dragStart.x)*0.0075;camPitch=Math.max(0.2,Math.min(1.2,camPitch+(e.clientY-dragStart.y)*0.0065));dragStart={x:e.clientX,y:e.clientY}};
window.onpointerup=window.onpointercancel=e=>{if(e.pointerId===dragId){dragId=null;dragStart=null}};
gEl.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(pinchDist>0)camDist=Math.max(9,Math.min(34,camDist-(d-pinchDist)*0.05));pinchDist=d}},{passive:true});
gEl.addEventListener("touchend",()=>{pinchDist=0});
window.addEventListener("wheel",e=>{if(e.ctrlKey)e.preventDefault();camDist=Math.max(9,Math.min(34,camDist+e.deltaY*(e.ctrlKey?0.08:0.015)))},{passive:false});

import("./three.module.js").then(THREE=>{
  const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x172554,0.0045);
  const camera=new THREE.PerspectiveCamera(60,window.innerWidth/window.innerHeight,0.1,320);
  const renderer=new THREE.WebGLRenderer({canvas:gEl,antialias:false,powerPreference:"high-performance"});
  renderer.setSize(window.innerWidth,window.innerHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.25));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.BasicShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.45;

  const skyC=document.createElement("canvas");skyC.width=16;skyC.height=128;const sCtx=skyC.getContext("2d");
  const skyTex=new THREE.CanvasTexture(skyC);
  function paintSky(topCol,midCol,botCol){const g=sCtx.createLinearGradient(0,0,0,128);g.addColorStop(0,topCol);g.addColorStop(.62,midCol);g.addColorStop(1,botCol);sCtx.fillStyle=g;sCtx.fillRect(0,0,16,128);skyTex.needsUpdate=true}
  paintSky("#0c2461","#1e40af","#38bdf8");
  const skyMat=new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,depthWrite:false});
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(210,16,12),skyMat));

  const starGeo=new THREE.BufferGeometry(),starPos=new Float32Array(750);
  for(let i=0;i<750;i+=3){const th=Math.random()*Math.PI*2,ph=Math.acos(Math.random()*0.85);starPos[i]=Math.sin(ph)*Math.cos(th)*195;starPos[i+1]=Math.cos(ph)*195;starPos[i+2]=Math.sin(ph)*Math.sin(th)*195}
  starGeo.setAttribute("position",new THREE.BufferAttribute(starPos,3));
  const starMat=new THREE.PointsMaterial({color:0xffffff,size:1.4,transparent:true,opacity:0});
  scene.add(new THREE.Points(starGeo,starMat));

  const sunOrb=new THREE.Mesh(new THREE.SphereGeometry(6,12,12),new THREE.MeshBasicMaterial({color:0xfef08a}));scene.add(sunOrb);
  const cloudPlane=new THREE.Mesh(new THREE.PlaneGeometry(320,320),new THREE.MeshBasicMaterial({color:0x1e293b,transparent:true,opacity:.35}));
  cloudPlane.rotation.x=-Math.PI/2;cloudPlane.position.y=-18;scene.add(cloudPlane);

  function makeNoiseTex(c1,c2){const c=document.createElement("canvas");c.width=64;c.height=64;const x=c.getContext("2d");x.fillStyle=c1;x.fillRect(0,0,64,64);x.fillStyle=c2;for(let i=0;i<220;i++)x.fillRect(Math.random()*64,Math.random()*64,2,2);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,4);return t}
  const grassTex=makeNoiseTex("#0f3d28","#15803d"),stoneTex=makeNoiseTex("#1e293b","#334155");
  const glC=document.createElement("canvas");glC.width=64;glC.height=64;const glCtx=glC.getContext("2d");
  const grd=glCtx.createRadialGradient(32,32,2,32,32,32);grd.addColorStop(0,"rgba(255,255,255,1)");grd.addColorStop(.3,"rgba(255,255,255,.5)");grd.addColorStop(1,"rgba(255,255,255,0)");
  glCtx.fillStyle=grd;glCtx.fillRect(0,0,64,64);const glowTex=new THREE.CanvasTexture(glC);
  const makeGlow=(col,sz,op=.85)=>{const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(sz,sz,1);return sp};

  const hemi=new THREE.HemisphereLight(0x93c5fd,0x1e1b4b,0.85);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfffbeb,1.65);sun.position.set(28,46,24);sun.castShadow=true;sun.shadow.mapSize.set(512,512);
  sun.shadow.camera.left=-42;sun.shadow.camera.right=42;sun.shadow.camera.top=42;sun.shadow.camera.bottom=-42;scene.add(sun);
  const rimLight=new THREE.DirectionalLight(0x6366f1,0.65);rimLight.position.set(-28,18,-26);scene.add(rimLight);

  const ffGeo=new THREE.BufferGeometry(),ffPos=new Float32Array(450);
  for(let i=0;i<450;i+=3){ffPos[i]=(Math.random()-.5)*110;ffPos[i+1]=Math.random()*26-2;ffPos[i+2]=(Math.random()-.5)*110}
  ffGeo.setAttribute("position",new THREE.BufferAttribute(ffPos,3));
  scene.add(new THREE.Points(ffGeo,new THREE.PointsMaterial({map:glowTex,color:0x7dd3fc,size:1.35,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false})));

  const wGeo=new THREE.BufferGeometry(),wPos=new Float32Array(600);
  for(let i=0;i<600;i+=3){wPos[i]=(Math.random()-.5)*95;wPos[i+1]=Math.random()*40;wPos[i+2]=(Math.random()-.5)*95}
  wGeo.setAttribute("position",new THREE.BufferAttribute(wPos,3));
  const wMat=new THREE.PointsMaterial({color:0xffffff,size:0.45,transparent:true,opacity:0});
  scene.add(new THREE.Points(wGeo,wMat));
  apply3DWeather=w=>{wMat.opacity=w.id==="rain"||w.id==="snow"?0.75:0;wMat.color.setHex(w.id==="rain"?0x38bdf8:0xffffff);wMat.size=w.id==="rain"?0.35:0.65};

  const hexRkGeo=new THREE.CylinderGeometry(0.95,0.35,1,6),hexTpGeo=new THREE.CylinderGeometry(1,0.96,0.55,6),wfMat=new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.45,blending:THREE.AdditiveBlending});
  const walkPads=[];
  function buildGeoIsland(x,y,z,r,gCol,rCol,rimCol,hasWaterfall){
    const grp=new THREE.Group();grp.position.set(x,y,z);
    const rMat=new THREE.MeshStandardMaterial({map:stoneTex,color:rCol,roughness:.85,flatShading:true}),gMat=new THREE.MeshStandardMaterial({map:grassTex,color:gCol,roughness:.65,flatShading:true});
    for(let i=0;i<5;i++){
      const ang=(i/5)*Math.PI*2,off=i===0?0:r*0.42,rad=i===0?r:r*0.58,h=i===0?6.5:4.5;
      const rk=new THREE.Mesh(hexRkGeo,rMat);rk.scale.set(rad,h,rad);rk.position.set(Math.cos(ang)*off,-h/2,Math.sin(ang)*off);rk.rotation.y=ang;grp.add(rk);
      const top=new THREE.Mesh(hexTpGeo,gMat);top.scale.set(rad,1,rad);top.position.set(Math.cos(ang)*off,0.2,Math.sin(ang)*off);top.rotation.y=ang;top.receiveShadow=true;grp.add(top);
    }
    const rim=new THREE.Mesh(new THREE.TorusGeometry(r*1.05,0.12,5,6),new THREE.MeshBasicMaterial({color:rimCol}));rim.rotation.x=Math.PI/2;rim.position.y=0.45;grp.add(rim);
    if(hasWaterfall){const wf=new THREE.Mesh(new THREE.BoxGeometry(2.6,18,0.4),wfMat);wf.position.set(0,-8.5,r*0.95);grp.add(wf)}
    scene.add(grp);walkPads.push({x,y:y+0.48,z,r:r*1.12});
  }
  buildGeoIsland(0,0,0,16,0x14532d,0x1e293b,0x2dd4bf,true);
  buildGeoIsland(-29,0,-6,9.5,0x451a03,0x292524,0xf97316,false);
  buildGeoIsland(29,0,-6,9.5,0x064e3b,0x1e293b,0x10b981,true);
  buildGeoIsland(0,0,-31,10,0x2e1065,0x18181b,0xc084fc,false);
  buildGeoIsland(0,6.5,28,7.5,0x1e3a8a,0x1e293b,0xfde047,true);
  buildGeoIsland(0,-4.5,-42,3.5,0x312e81,0x090d16,0xa855f7,false);
  buildGeoIsland(0,18,-55,6.5,0x422006,0x1c1917,0xfde047,false);
  buildGeoIsland(-29,0,22,8.5,0x0c4a6e,0x1e293b,0x38bdf8,true);
  buildGeoIsland(29,0,22,8.5,0x311042,0x1e293b,0xfbbf24,false);
  buildGeoIsland(0,14,52,7.0,0x1e1b4b,0x0f172a,0xf472b6,true);
  const brMat=new THREE.MeshStandardMaterial({map:stoneTex,color:0x475569,roughness:.5,metalness:.3});
  function addBridge(x1,y1,z1,x2,y2,z2,w=3.2){
    const dx=x2-x1,dy=y2-y1,dz=z2-z1,len=Math.hypot(dx,dy,dz);
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.4,len),brMat);
    m.position.set((x1+x2)/2,(y1+y2)/2+0.3,(z1+z2)/2);m.lookAt(x2,y2+0.3,z2);m.receiveShadow=true;scene.add(m);
    for(let t=0;t<=1;t+=0.12)walkPads.push({x:x1+dx*t,y:y1+dy*t+0.5,z:z1+dz*t,r:2.3});
  }
  addBridge(-14,0,-3,-21,0,-5);addBridge(14,0,-3,21,0,-5);addBridge(0,0,-14,0,0,-22);
  addBridge(-29,0,2,-29,0,14);addBridge(29,0,2,29,0,14);
  const stGeo=new THREE.CylinderGeometry(1.7,1.4,0.45,6),stMat=new THREE.MeshStandardMaterial({color:0x6366f1,emissive:0x4338ca,emissiveIntensity:.5});
  const stepCoords=[[0,1.4,16.5],[2.4,2.8,19],[-2.2,4.2,21.5],[0,5.5,24],[0,8.2,36],[2.8,10.0,39.5],[-2.6,11.8,43],[0,13.4,46.5]];
  stepCoords.forEach(([ox,oy,oz])=>{
    const st=new THREE.Mesh(stGeo,stMat);st.position.set(ox,oy,oz);st.receiveShadow=true;scene.add(st);walkPads.push({x:ox,y:oy+0.25,z:oz,r:1.95});
  });

  const postGeo=new THREE.CylinderGeometry(0.18,0.25,2.4,6),bulbGeo=new THREE.OctahedronGeometry(0.32),bulbM1=new THREE.MeshBasicMaterial({color:0x38bdf8}),bulbM2=new THREE.MeshBasicMaterial({color:0xfbbf24});
  const poolGeo=new THREE.PlaneGeometry(5.5,5.5),poolM1=new THREE.MeshBasicMaterial({map:glowTex,color:0x38bdf8,transparent:true,opacity:.38,blending:THREE.AdditiveBlending,depthWrite:false}),poolM2=new THREE.MeshBasicMaterial({map:glowTex,color:0xfbbf24,transparent:true,opacity:.38,blending:THREE.AdditiveBlending,depthWrite:false});
  const lampCoords=[[-11,0,9],[11,0,9],[-11,0,-11],[11,0,-11],[-29,0,1],[29,0,1],[-6,0,-34],[6,0,-34],[-4,6.5,28],[4,6.5,28],[-29,0,28],[29,0,28],[-4,14,52],[4,14,52]];
  lampCoords.forEach(([lx,ly,lz],i)=>{
    const post=new THREE.Mesh(postGeo,brMat);post.position.set(lx,ly+1.6,lz);scene.add(post);
    const bulb=new THREE.Mesh(bulbGeo,i%2?bulbM1:bulbM2);bulb.position.set(lx,ly+3.0,lz);bulb.add(makeGlow(i%2?0x38bdf8:0xfbbf24,3.8,.9));scene.add(bulb);
    const pool=new THREE.Mesh(poolGeo,i%2?poolM1:poolM2);pool.rotation.x=-Math.PI/2;pool.position.set(lx,ly+0.5,lz);scene.add(pool);
  });
  const bmGeo=new THREE.CylinderGeometry(1.1,2.2,26,10,1,true);
  const beamCoords=[[-29,0,-6,0xf97316],[29,0,-6,0x10b981],[0,0,-31,0xc084fc],[0,6.5,28,0xfde047],[0,18,-55,0xfde047],[-29,0,22,0x38bdf8],[29,0,22,0xfbbf24],[0,14,52,0xf472b6]];
  beamCoords.forEach(([bx,by,bz,bCol])=>{
    const bm=new THREE.Mesh(bmGeo,new THREE.MeshBasicMaterial({color:bCol,transparent:true,opacity:.13,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));
    bm.position.set(bx,by+13,bz);scene.add(bm);
  });
  const archGeo=new THREE.TorusGeometry(2.4,0.28,5,10,Math.PI),archMat=new THREE.MeshStandardMaterial({color:0x475569,emissive:0x6366f1,emissiveIntensity:.6});
  const archCoords=[[-17.5,0,-4],[17.5,0,-4],[0,0,-18],[-29,0,8],[29,0,8]];
  archCoords.forEach(([ax,ay,az],idx)=>{const arch=new THREE.Mesh(archGeo,archMat);arch.position.set(ax,ay+0.5,az);if(idx<2)arch.rotation.y=Math.PI/2;scene.add(arch)});
  const trGeo=new THREE.CylinderGeometry(0.28,0.42,2.4,5),trMat=new THREE.MeshStandardMaterial({color:0x451a03}),lfGeo=new THREE.DodecahedronGeometry(1.65),lfM1=new THREE.MeshStandardMaterial({color:0x10b981,emissive:0x059669,emissiveIntensity:.45,flatShading:true}),lfM2=new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x0284c7,emissiveIntensity:.45,flatShading:true});
  const treeCoords=[[-12,0,6],[12,0,6],[-9,0,-12],[9,0,-12],[-33,0,-9],[33,0,-9],[-6,0,-35],[6,0,-27],[-33,0,25],[33,0,25]];
  treeCoords.forEach(([tx,ty,tz],i)=>{
    const tr=new THREE.Mesh(trGeo,trMat);tr.position.set(tx,ty+1.5,tz);scene.add(tr);
    const lf=new THREE.Mesh(lfGeo,i%2?lfM1:lfM2);lf.position.set(tx,ty+3.5,tz);scene.add(lf);
  });
  const altar=new THREE.Mesh(new THREE.CylinderGeometry(3.4,4.1,0.45,6),new THREE.MeshStandardMaterial({color:0x312e81,emissive:0x4f46e5,emissiveIntensity:.85,roughness:.3,metalness:.5}));altar.position.y=0.6;altar.receiveShadow=true;scene.add(altar);
  const altarBeam=new THREE.Mesh(new THREE.CylinderGeometry(2.5,3.2,10,6,1,true),new THREE.MeshBasicMaterial({color:0x6366f1,transparent:true,opacity:.14,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false}));altarBeam.position.y=5.4;scene.add(altarBeam);

  const pedOrbs=new Array(),pedGeo=new THREE.CylinderGeometry(0.9,1.1,1.0,6),pOrbGeo=new THREE.OctahedronGeometry(0.55);
  const pedCoords=[[-5.2,0,-3.2],[0,0,-6.2],[5.2,0,-3.2]];
  pedCoords.forEach(([px,py,pz])=>{
    const pBase=new THREE.Mesh(pedGeo,brMat);pBase.position.set(px,0.95,pz);scene.add(pBase);
    const pOrb=new THREE.Mesh(pOrbGeo,new THREE.MeshBasicMaterial({color:0x6366f1}));pOrb.position.set(px,2.1,pz);const pGl=makeGlow("#6366f1",3.2,.9);pOrb.add(pGl);scene.add(pOrb);
    pedOrbs.push({orb:pOrb,glow:pGl});
  });
  function refreshPedestals(){
    const top3=AURAS.filter(a=>(state.inventory[a.name]||0)>0||state.unlocked.includes(a.name)).sort((a,b)=>b.odds-a.odds).slice(0,3);
    pedOrbs.forEach((p,i)=>{const a=top3.at(i);p.orb.visible=!!a;if(a){p.orb.material.color.set(a.color);p.glow.material.color.set(a.color)}});
  }
  refreshPedestals();

  function makeSign(txt,col,x,y,z){
    const c=document.createElement("canvas");c.width=256;c.height=64;const ctx=c.getContext("2d");
    ctx.fillStyle="rgba(10,14,26,0.88)";ctx.fillRect(4,4,248,56);ctx.strokeStyle=col;ctx.lineWidth=4;ctx.strokeRect(4,4,248,56);
    ctx.fillStyle="#fff";ctx.font="bold 24px sans-serif";ctx.textAlign="center";ctx.fillText(txt,128,42);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));sp.position.set(x,y,z);sp.scale.set(4.2,1.05,1);scene.add(sp);
  }
  const stBaseGeo=new THREE.BoxGeometry(3.6,1.3,3.0),stRoofGeo=new THREE.ConeGeometry(2.8,1.5,6),stOrbGeo=new THREE.OctahedronGeometry(0.72);
  function makeStation(x,y,z,col,label){
    const g=new THREE.Group();g.position.set(x,y+0.4,z);
    const base=new THREE.Mesh(stBaseGeo,brMat);base.position.y=0.65;g.add(base);
    const roof=new THREE.Mesh(stRoofGeo,new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.45}));roof.position.y=3.1;g.add(roof);
    const orb=new THREE.Mesh(stOrbGeo,new THREE.MeshStandardMaterial({color:0xffffff,emissive:col,emissiveIntensity:1.5}));orb.position.y=1.9;orb.add(makeGlow(col,4.4,.9));g.add(orb);
    scene.add(g);makeSign(label,col,x,y+5.1,z);return orb;
  }
  const fOrb=makeStation(-29,0,-6,"#f97316","⚒ IGNIS FORGE");
  const cOrb=makeStation(29,0,-6,"#10b981","🧪 LYRA CAULDRON");
  const sOrb=makeStation(0,6.5,28,"#fde047","✨ SKY SHRINE");
  const vOrb=makeStation(0,18,-55,"#fde047","👁️ ARCHITECT VAULT");
  const iOrb=makeStation(-29,0,22,"#38bdf8","❄️ FROST OBELISK");
  const tOrb=makeStation(29,0,22,"#fbbf24","🌠 STAR OBSERVATORY");
  const citOrb=makeStation(0,14,52,"#f472b6","⚡ CELESTIA CITADEL");

  const portal=new THREE.Mesh(new THREE.TorusGeometry(1.4,0.18,6,20),new THREE.MeshBasicMaterial({color:0xc084fc,blending:THREE.AdditiveBlending}));
  portal.position.set(0,-2.5,-42);portal.add(makeGlow("#c084fc",5.0,.95));scene.add(portal);

  const npcBGeo=new THREE.BoxGeometry(1.0,1.35,0.55),npcHGeo=new THREE.BoxGeometry(0.8,0.8,0.8),npcHatGeo=new THREE.ConeGeometry(0.7,1.0,6),npcHMat=new THREE.MeshStandardMaterial({color:0xfde68a});
  function spawnNPC(x,y,z,bodyCol,hatCol,tag){
    const n=new THREE.Group();n.position.set(x,y+0.48,z);
    const b=new THREE.Mesh(npcBGeo,new THREE.MeshStandardMaterial({color:bodyCol}));b.position.y=1.1;n.add(b);
    const h=new THREE.Mesh(npcHGeo,npcHMat);h.position.y=2.2;n.add(h);
    const hat=new THREE.Mesh(npcHatGeo,new THREE.MeshStandardMaterial({color:hatCol,emissive:hatCol,emissiveIntensity:.4}));hat.position.y=3.0;n.add(hat);
    scene.add(n);makeSign(tag,hatCol,x,y+4.5,z);
  }
  spawnNPC(5.5,0,5.5,"#4338ca","#fde047","❗ STELLA (QUESTS)");
  spawnNPC(-25.5,0,-3,"#9a3412","#f97316","⚒ IGNIS");
  spawnNPC(25.5,0,-3,"#065f46","#10b981","🧪 LYRA");
  const spawnPts=[[0,0.48,8],[-8,0.48,-8],[8,0.48,-8],[-29,0.48,-1],[29,0.48,-1],[0,0.48,-31],[-5,0.48,-28],[5,0.48,-28],[-29,0.48,22],[29,0.48,22]];
  const cryGeo=new THREE.OctahedronGeometry(0.45),cryMat=new THREE.MeshStandardMaterial({color:0xe0f2fe,emissive:0x38bdf8,emissiveIntensity:1.4});
  const crystals=Array.from({length:12},(_,i)=>{
    const m=new THREE.Mesh(cryGeo,cryMat);m.add(makeGlow("#38bdf8",2.6,.8));
    const sp=spawnPts.at(i%spawnPts.length);m.position.set(sp.at(0)+(Math.random()-.5)*6,sp.at(1)+0.8,sp.at(2)+(Math.random()-.5)*6);scene.add(m);return m;
  });
  const chest=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.9,0.9),new THREE.MeshStandardMaterial({color:0xf59e0b,emissive:0xd97706,emissiveIntensity:.8}));
  chest.add(makeGlow("#fde047",4.5,.95));chest.position.set(0,1.0,-31);scene.add(chest);
  let shrineCd=0,chestCd=0,vaultCd=0,frostCd=0,obsCd=0,citCd=0;
  const player=new THREE.Group();player.position.set(0,0.5,5);scene.add(player);
  const torso=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.3,0.62),new THREE.MeshStandardMaterial({color:0x312e81,roughness:.4,metalness:.3}));torso.position.y=1.45;torso.castShadow=true;player.add(torso);
  const belt=new THREE.Mesh(new THREE.BoxGeometry(1.16,0.22,0.68),new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:.7,roughness:.2}));belt.position.y=0.92;player.add(belt);
  const cape=new THREE.Mesh(new THREE.BoxGeometry(1.05,1.55,0.12),new THREE.MeshStandardMaterial({color:0x4f46e5,emissive:0x312e81,emissiveIntensity:.35}));cape.position.set(0,1.35,-0.38);cape.rotation.x=0.18;player.add(cape);
  const fc=document.createElement("canvas");fc.width=64;fc.height=64;const fctx=fc.getContext("2d");fctx.fillStyle="#1e1b4b";fctx.fillRect(0,0,64,64);fctx.fillStyle="#38bdf8";fctx.fillRect(14,26,11,8);fctx.fillRect(39,26,11,8);
  const fTex=new THREE.CanvasTexture(fc),headMats=Array.from({length:6},(_,i)=>new THREE.MeshStandardMaterial(i===4?{map:fTex,emissive:0x38bdf8,emissiveMap:fTex,emissiveIntensity:.9}:{color:0x1e1b4b,roughness:.5}));
  const head=new THREE.Mesh(new THREE.BoxGeometry(0.86,0.86,0.86),headMats);head.position.y=2.6;head.castShadow=true;player.add(head);
  const hood=new THREE.Mesh(new THREE.ConeGeometry(0.75,0.75,4),new THREE.MeshStandardMaterial({color:0x4338ca,roughness:.5}));hood.position.set(0,3.25,-0.05);hood.rotation.y=Math.PI/4;player.add(hood);
  const legL=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.9,0.5),new THREE.MeshStandardMaterial({color:0x0f172a}));legL.position.set(-0.3,0.45,0);player.add(legL);
  const legR=legL.clone();legR.position.x=0.3;player.add(legR);
  const armL=new THREE.Mesh(new THREE.BoxGeometry(0.4,1.15,0.45),new THREE.MeshStandardMaterial({color:0x3730a3}));armL.position.set(-0.82,1.5,0);player.add(armL);
  const armR=armL.clone();armR.position.x=0.82;player.add(armR);
  const gauntL=new THREE.Mesh(new THREE.BoxGeometry(0.54,0.56,0.58),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:1.4,metalness:.6}));gauntL.position.y=-0.38;const gGlowL=makeGlow("#ffffff",2.3,.85);gauntL.add(gGlowL);armL.add(gauntL);
  const gauntR=gauntL.clone();const gGlowR=makeGlow("#ffffff",2.3,.85);gauntR.add(gGlowR);armR.add(gauntR);

  update3DGear=()=>{
    const l=getGear(state.equippedLeft),r=getGear(state.equippedRight);
    gauntL.visible=!!l;if(l){gauntL.material.color.set(l.col);gauntL.material.emissive.set(l.col);gGlowL.material.color.set(l.col)}
    gauntR.visible=!!r;if(r){gauntR.material.color.set(r.col);gauntR.material.emissive.set(r.col);gGlowR.material.color.set(r.col)}
  };
  update3DGear();

  const auraGroup=new THREE.Group();auraGroup.position.y=1.5;player.add(auraGroup);
  const auraLight=new THREE.PointLight(0x6366f1,3.2,22);auraGroup.add(auraLight);
  const aPtGeo=new THREE.BufferGeometry(),aPtArr=new Float32Array(72);
  for(let i=0;i<72;i+=3){aPtArr.fill((Math.random()-.5)*3.0,i,i+1);aPtArr.fill(-1+Math.random()*3.2,i+1,i+2);aPtArr.fill((Math.random()-.5)*3.0,i+2,i+3)}
  aPtGeo.setAttribute("position",new THREE.BufferAttribute(aPtArr,3));
  const aPtMat=new THREE.PointsMaterial({map:glowTex,color:0xffffff,size:0.7,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});
  const aPts=new THREE.Points(aPtGeo,aPtMat);auraGroup.add(aPts);

  let auraMeshes=new Array(),walkT=0,nearAction=null,floatT=0,velY=0,onGround=true,dayT=0.25,lastFrameTime=performance.now();
  const pBtn=document.getElementById("promptBtn");pBtn.onclick=()=>{if(nearAction)nearAction()};

  rebuild3DAura=(a,mut="")=>{
    refreshPedestals();auraMeshes.forEach(m=>auraGroup.remove(m));auraMeshes=new Array();aPts.visible=!!a;if(!a)return;
    const col=new THREE.Color(mut==="GLITCHED"?"#38bdf8":mut==="CORRUPTED"?"#dc2626":mut==="RADIANT"?"#fde047":a.color);
    auraLight.color=col;auraLight.intensity=2.4+a.rings*0.55;aPtMat.color=col;
    const coreHalo=makeGlow(col,5.4+a.rings*0.75,a.odds>=5000?.95:.65);auraGroup.add(coreHalo);auraMeshes.push(coreHalo);
    const gRune=new THREE.Mesh(new THREE.RingGeometry(1.6,1.88,24),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,transparent:true,opacity:.85,blending:THREE.AdditiveBlending}));
    gRune.rotation.x=-Math.PI/2;gRune.position.y=-1.06;gRune.userData={spinY:0.025};auraGroup.add(gRune);auraMeshes.push(gRune);
    if(a.odds>=100){const poly=new THREE.Mesh(new THREE.RingGeometry(1.1,1.25,a.odds>=75000?6:3),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));poly.rotation.x=-Math.PI/2;poly.position.y=-1.05;poly.userData={spinY:-0.035};auraGroup.add(poly);auraMeshes.push(poly)}
    if(a.name.includes("Horizon")||a.name.includes("Singularity")||a.name.includes("ECLIPSE")||a.name.includes("SINGULARITY")){
      const bh=new THREE.Mesh(new THREE.SphereGeometry(0.95,12,12),new THREE.MeshBasicMaterial({color:0x000000}));bh.position.set(0,0.8,-1.2);auraGroup.add(bh);auraMeshes.push(bh);
      const disk=new THREE.Mesh(new THREE.TorusGeometry(1.75,0.14,6,28),new THREE.MeshBasicMaterial({color:col,blending:THREE.AdditiveBlending}));disk.position.set(0,0.8,-1.2);disk.rotation.x=1.2;disk.userData={spd:2.2};auraGroup.add(disk);auraMeshes.push(disk);
    }else if(a.name.includes("SOL INVICTUS")||a.name.includes("Solaris")){
      const sunC=new THREE.Mesh(new THREE.SphereGeometry(0.85,12,12),new THREE.MeshBasicMaterial({color:0xfef08a}));sunC.position.set(0,1.1,-1.1);auraGroup.add(sunC);auraMeshes.push(sunC);
      const cor=new THREE.Mesh(new THREE.TorusGeometry(1.65,0.16,6,24),new THREE.MeshBasicMaterial({color:0xf97316,blending:THREE.AdditiveBlending}));cor.position.set(0,1.1,-1.1);cor.userData={spd:2.6};auraGroup.add(cor);auraMeshes.push(cor);
    }else if(a.name.includes("ARCHITECT")){
      const pyr=new THREE.Mesh(new THREE.ConeGeometry(1.1,1.6,4),new THREE.MeshBasicMaterial({color:0xfde047,wireframe:true}));pyr.position.set(0,1.2,-1.1);pyr.userData={spinY:0.04};auraGroup.add(pyr);auraMeshes.push(pyr);
    }else if(a.name.includes("Chronos")||a.name.includes("CHRONO")){
      const dial=new THREE.Mesh(new THREE.RingGeometry(1.8,2.05,12),new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));dial.position.set(0,0.7,-0.8);auraGroup.add(dial);auraMeshes.push(dial);
      const hand=new THREE.Mesh(new THREE.BoxGeometry(0.12,1.8,0.08),new THREE.MeshBasicMaterial({color:0xffffff}));hand.position.set(0,0.7,-0.78);hand.userData={spd:1.8};auraGroup.add(hand);auraMeshes.push(hand);
    }else if(a.name.includes("Moon")||a.name.includes("Eclipse")){
      const moon=new THREE.Mesh(new THREE.TorusGeometry(1.6,0.22,6,22,Math.PI*1.3),new THREE.MeshBasicMaterial({color:col,blending:THREE.AdditiveBlending}));moon.position.set(0,0.9,-0.8);moon.rotation.z=0.5;auraGroup.add(moon);auraMeshes.push(moon);
    }
    for(let r=0;r<Math.min(a.rings,5);r++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.4+r*0.34,0.045,6,30),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));ring.rotation.set(Math.PI/2+(r%2?0.45:-0.45),r*0.4,0);ring.userData={spd:(r%2?1:-1)*(0.7+r*0.2)};auraGroup.add(ring);auraMeshes.push(ring)}
    const wingPairs=a.odds>=1e6?3:a.odds>=75000?2:a.odds>=5000?1:0;
    for(let w=0;w<wingPairs;w++){[-1,1].forEach(side=>{const wing=new THREE.Mesh(new THREE.ConeGeometry(0.75+w*0.18,3.2+w*0.5,4),new THREE.MeshBasicMaterial({color:w%2?0xffffff:col,transparent:true,opacity:.8,blending:THREE.AdditiveBlending}));wing.position.set(side*(1.35+w*0.45),0.65-w*0.25,-0.55);wing.rotation.z=side*(-0.55-w*0.28);wing.rotation.x=-0.15;auraGroup.add(wing);auraMeshes.push(wing)})}
    if(a.odds>=75000){const halo=new THREE.Mesh(new THREE.TorusGeometry(0.65,0.05,6,24),new THREE.MeshBasicMaterial({color:0xffffff}));halo.rotation.x=Math.PI/2;halo.position.y=1.75;auraGroup.add(halo);auraMeshes.push(halo)}
  };
  rebuild3DAura(activeAura,activeMut);
  window.onresize=()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight)};
  const vVoid=new THREE.Vector3(0,0.5,-31),vForge=new THREE.Vector3(-29,0.5,-6),vShop=new THREE.Vector3(29,0.5,-6),vStella=new THREE.Vector3(5.5,0.5,5.5),vSky=new THREE.Vector3(0,7,28),vPort=new THREE.Vector3(0,-4,-42),vVault=new THREE.Vector3(0,18.5,-55);
  const vFrost=new THREE.Vector3(-29,0.5,22),vObs=new THREE.Vector3(29,0.5,22),vCit=new THREE.Vector3(0,14.5,52);
  const bodyParts=[torso,belt,cape,head,hood,legL,legR,armL,armR,auraGroup];
  const lr=(a,b,t)=>Math.round(a+(b-a)*t);

  (function loop(now){
    requestAnimationFrame(loop);
    const dt=Math.min(0.1,Math.max(0.001,(now-lastFrameTime)/1000)),dt60=dt*60;
    lastFrameTime=now;
    floatT+=3.0*dt;dayT=(dayT+0.021*dt)%1;
    if(shrineCd>0)shrineCd=Math.max(0,shrineCd-dt);
    if(vaultCd>0)vaultCd=Math.max(0,vaultCd-dt);
    if(frostCd>0)frostCd=Math.max(0,frostCd-dt);
    if(obsCd>0)obsCd=Math.max(0,obsCd-dt);
    if(citCd>0)citCd=Math.max(0,citCd-dt);
    if(chestCd>0){chestCd=Math.max(0,chestCd-dt);if(chestCd===0){chest.visible=true;const sp=spawnPts.at(Math.floor(Math.random()*spawnPts.length));chest.position.set(sp.at(0),sp.at(1)+0.6,sp.at(2))}}

    const sunAng=dayT*Math.PI*2,sinA=Math.sin(sunAng),dayAmt=Math.max(0,sinA),twi=Math.max(0,1-Math.abs(sinA)*3.5);
    sun.position.set(Math.cos(sunAng)*42,Math.max(8,sinA*48),24);sunOrb.position.set(Math.cos(sunAng)*165,sinA*165,65);
    sunOrb.material.color.setHex(sinA>0?0xfef08a:0xe0e7ff);sun.color.setRGB(1,0.82+dayAmt*0.16,0.62+dayAmt*0.36);
    sun.intensity=0.35+dayAmt*1.35;hemi.intensity=0.35+dayAmt*0.55;starMat.opacity=Math.max(0,0.85-dayAmt*1.6);
    document.body.dataset.night=dayAmt<0.25?"1":"0";
    if(Math.floor(dayT*240)!==skyMat.userData.lastStep){
      skyMat.userData.lastStep=Math.floor(dayT*240);
      const tD=Math.min(1,dayAmt*2.2),mxA=(a,b,t)=>a.map((v,i)=>lr(v,b.at(i),t)),toRgb=c=>`rgb(${c.at(0)},${c.at(1)},${c.at(2)})`;
      const topC=toRgb(mxA([2,4,10],[12,36,97],tD)),midC=toRgb(mxA(mxA([9,13,31],[30,64,175],tD),[76,29,149],twi*0.7)),botC=toRgb(mxA(mxA([30,27,75],[56,189,248],tD),[249,115,22],twi*0.85));
      paintSky(topC,midC,botC);scene.fog.color.set(midC);
    }

    if(wMat.opacity>0){const arr=wGeo.attributes.position.array,dropSpd=(curWeather.id==="rain"?33:8.4)*dt;for(let i=1;i<arr.length;i+=3){const nv=arr.at(i)-dropSpd;arr.fill(nv<-4?36:nv,i,i+1)}wGeo.attributes.position.needsUpdate=true}

    const perk=getAuraPerk(activeAura),floats=activeAura&&activeAura.odds>=650;
    let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joyVec.x;
    let iz=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+joyVec.y;
    const len=Math.hypot(ix,iz);
    if(len>0.05&&!inCutscene){
      ix/=Math.max(1,len);iz/=Math.max(1,len);
      const sin=Math.sin(camYaw),cos=Math.cos(camYaw),mx=ix*cos+iz*sin,mz=iz*cos-ix*sin;
      player.position.x+=mx*12*perk.spd*dt;player.position.z+=mz*12*perk.spd*dt;
      player.rotation.y=Math.atan2(mx,mz);walkT+=15.6*perk.spd*dt;cape.rotation.x=0.45+Math.sin(walkT)*0.15;
      legL.rotation.x=floats?0.25:Math.sin(walkT)*0.65;legR.rotation.x=floats?-0.15:-Math.sin(walkT)*0.65;
      armL.rotation.x=floats?-0.35:-Math.sin(walkT)*0.55;armR.rotation.x=floats?-0.35:Math.sin(walkT)*0.55;
    }else{cape.rotation.x=0.18;legL.rotation.x=floats?0.2:0;legR.rotation.x=floats?-0.1:0;armL.rotation.x=floats?-0.3:0;armR.rotation.x=floats?-0.3:0}

    if(jumpReq&&onGround){velY=0.35*perk.jmp;onGround=false}
    velY-=0.018*dt60;player.position.y+=velY*dt60;onGround=false;
    for(const pad of walkPads){
      if(Math.hypot(player.position.x-pad.x,player.position.z-pad.z)<pad.r&&player.position.y<=pad.y+0.35&&player.position.y>=pad.y-1.2&&velY<=0){
        player.position.y=pad.y;velY=0;onGround=true;break;
      }
    }
    if(player.position.y<-14){player.position.set(0,1.5,5);velY=0}
    const visOff=floats&&onGround?0.45+Math.sin(floatT)*0.16:0;
    for(let i=0;i<bodyParts.length;i++){const m=bodyParts.at(i);if(m.userData.baseY===undefined)m.userData.baseY=m.position.y;m.position.y=m.userData.baseY+visOff}
    if(activeMut==="GLITCHED"){auraGroup.position.x=(Math.random()-.5)*0.22;auraGroup.position.z=(Math.random()-.5)*0.22}else{auraGroup.position.x=0;auraGroup.position.z=0}

    camera.position.set(player.position.x+Math.sin(camYaw)*Math.cos(camPitch)*camDist,player.position.y+Math.sin(camPitch)*camDist+1.8,player.position.z+Math.cos(camYaw)*Math.cos(camPitch)*camDist);
    camera.lookAt(player.position.x,player.position.y+1.6+visOff,player.position.z);

    fOrb.rotation.y+=1.8*dt;cOrb.rotation.y-=1.8*dt;sOrb.rotation.y+=2.4*dt;vOrb.rotation.y+=3.0*dt;iOrb.rotation.y+=1.8*dt;tOrb.rotation.y-=1.8*dt;citOrb.rotation.y+=3.0*dt;portal.rotation.z+=2.4*dt;chest.rotation.y+=1.8*dt;
    for(let i=0;i<pedOrbs.length;i++){pedOrbs.at(i).orb.rotation.y+=1.8*dt;pedOrbs.at(i).orb.position.y=2.1+Math.sin(floatT+i)*0.15}
    for(let i=0;i<crystals.length;i++){const c=crystals.at(i);c.rotation.y+=2.4*dt;if(player.position.distanceTo(c.position)<perk.mag){state.essence+=8;advQuest("crys");updateHUD();saveGame();const sp=spawnPts.at(Math.floor(Math.random()*spawnPts.length));c.position.set(sp.at(0)+(Math.random()-.5)*6,sp.at(1)+0.8,sp.at(2)+(Math.random()-.5)*6)}}
    if(chest.visible&&player.position.distanceTo(chest.position)<2.4){state.essence+=150;state.potionSec=(state.potionSec||0)+90;advQuest("chest");chest.visible=false;chestCd=45;playAudio("roll",10000);updateHUD();saveGame()}
    for(let i=0;i<auraMeshes.length;i++){const m=auraMeshes.at(i);if(m.userData.spd)m.rotation.z+=1.2*m.userData.spd*dt;if(m.userData.spinY)m.rotation.z+=60*m.userData.spinY*dt}
    if(aPts.visible){for(let i=1;i<72;i+=3){const nv=aPtArr.at(i)+2.4*dt;aPtArr.fill(nv>2.5?-1.1:nv,i,i+1)}aPtGeo.attributes.position.needsUpdate=true}

    const p=player.position;
    if(p.distanceTo(vVoid)<9)advQuest("void");
    if(p.distanceTo(vForge)<4){nearAction=()=>openModal("gear");pBtn.textContent="⚒ OPEN IGNIS FORGE";pBtn.classList.add("show")}
    else if(p.distanceTo(vShop)<4){nearAction=()=>openModal("shop");pBtn.textContent="🧪 OPEN LYRA CAULDRON";pBtn.classList.add("show")}
    else if(p.distanceTo(vStella)<3.6){nearAction=()=>openModal("quest");pBtn.textContent="❗ TALK TO STELLA";pBtn.classList.add("show")}
    else if(p.distanceTo(vSky)<4&&shrineCd===0){nearAction=()=>{advQuest("sky");state.potionSec=(state.potionSec||0)+300;shrineCd=90;playAudio("roll",10000);saveGame(true);updateHUD()};pBtn.textContent="✨ CLAIM SKY SHRINE (+5:00 LUCK)";pBtn.classList.add("show")}
    else if(p.distanceTo(vPort)<3.2){nearAction=()=>{advQuest("secret");player.position.set(0,19,-52);velY=0;playAudio("roll",10000)};pBtn.textContent="🌀 ENTER SECRET VOID PORTAL";pBtn.classList.add("show")}
    else if(p.distanceTo(vVault)<4&&vaultCd===0){nearAction=()=>{state.heavenlyPotions+=2;state.essence+=1000;vaultCd=120;playAudio("roll",10000);saveGame(true);updateHUD()};pBtn.textContent="👁️ CLAIM ARCHITECT VAULT (+2 HEAVENLY)";pBtn.classList.add("show")}
    else if(p.distanceTo(vFrost)<4&&frostCd===0){nearAction=()=>{state.potionSec=(state.potionSec||0)+150;frostCd=75;playAudio("roll",10000);saveGame(true);updateHUD()};pBtn.textContent="❄️ CLAIM FROST OBELISK (+2:30 LUCK)";pBtn.classList.add("show")}
    else if(p.distanceTo(vObs)<4&&obsCd===0){nearAction=()=>{state.essence+=500;obsCd=75;playAudio("roll",10000);saveGame(true);updateHUD()};pBtn.textContent="🌠 CLAIM OBSERVATORY (+500 ESS)";pBtn.classList.add("show")}
    else if(p.distanceTo(vCit)<4&&citCd===0){nearAction=()=>{state.cosmicPotions=(state.cosmicPotions||0)+1;state.essence+=2500;citCd=180;playAudio("roll",10000);saveGame(true);updateHUD()};pBtn.textContent="⚡ CLAIM CITADEL (+1 COSMIC POTION)";pBtn.classList.add("show")}
    else{nearAction=null;pBtn.classList.remove("show")}
    renderer.render(scene,camera);
  })(performance.now());
}).catch(err=>{document.getElementById("auraOdds").textContent="3D Error: "+err.message});
