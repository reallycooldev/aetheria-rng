let state={rolls:0,essence:0,luckLvl:0,speedLvl:0,essLvl:0,potionSec:0,heavenlyPotions:0,heavenlyActive:false,cosmicPotions:0,cosmicActive:false,bestOdds:0,bestName:"None",bestBaseOdds:0,bestBaseName:"None",equipped:null,equippedMut:"",inventory:{},unlocked:[],mutInventory:{},craftedGears:[],equippedLeft:null,equippedRight:null,cutMode:"ALL",questIdx:0,questProg:0,questsDone:0,luckCap:99999,stopOnNew:false,idxSort:"rarity",stopOnNew:false,autoEquipBest:true,idxSort:"rarity",idxMutTab:"NORMAL"};
try{const s=JSON.parse(localStorage.getItem("aetheria_rng_save_v1"));if(s)state={...state,...s};if(!Number.isFinite(state.essence))state.essence=0;if(s&&s.potionRolls>0){state.potionSec=(state.potionSec||0)+s.potionRolls*10;delete state.potionRolls}if(!Number.isFinite(state.potionSec))state.potionSec=0;if(!Array.isArray(state.craftedGears))state.craftedGears=[];if(!Array.isArray(state.unlocked))state.unlocked=[];if(!state.mutInventory||typeof state.mutInventory!=="object")state.mutInventory={};if(!state.cutMode)state.cutMode="ALL";if(state.autoEquipBest===undefined)state.autoEquipBest=true;if(!state.idxSort)state.idxSort="rarity";if(!state.idxMutTab)state.idxMutTab="NORMAL"}catch(e){}
Object.entries(state.inventory).forEach(([k,v])=>{if(v>0&&!state.unlocked.includes(k))state.unlocked.push(k)});
if(!state.bestBaseOdds&&state.unlocked.length){const topB=AURAS.filter(a=>state.unlocked.includes(a.name)).sort((a,b)=>b.odds-a.odds)[0];if(topB){state.bestBaseOdds=topB.odds;state.bestBaseName=topB.name}}
let saveTmr=null;const saveGame=(imm=false)=>{if(imm){clearTimeout(saveTmr);localStorage.setItem("aetheria_rng_save_v1",JSON.stringify(state));return}if(!saveTmr)saveTmr=setTimeout(()=>{saveTmr=null;localStorage.setItem("aetheria_rng_save_v1",JSON.stringify(state))},1200)};
const getGear=id=>GEARS.find(g=>g.id===id)||null,fmt=n=>n>=1e6?(n/1e6).toFixed(2).replace(/\.00$/,"")+"M":n.toLocaleString();
let activeAura=AURAS.find(a=>a.name===state.equipped)||AURAS.find(a=>a.name===state.bestBaseName)||null,activeMut=state.equippedMut||"",rebuild3DAura=()=>{},update3DGear=()=>{},apply3DWeather=()=>{};

let curWeather=WEATHERS[0],weatherSec=150,lastTickNow=performance.now(),rollReadyAt=0;
function tickTimers(){
  const now=performance.now();
  const elapsed=(now-lastTickNow)/1000;
  lastTickNow=now;
  if(elapsed<=0)return;
  weatherSec-=elapsed;
  while(weatherSec<=0){weatherSec+=150;curWeather=WEATHERS[(WEATHERS.indexOf(curWeather)+1)%WEATHERS.length];apply3DWeather(curWeather)}
  const wDisp=Math.max(0,Math.ceil(weatherSec)),m=Math.floor(wDisp/60),s=String(wDisp%60).padStart(2,"0");
  document.getElementById("weatherPill").innerHTML=`${curWeather.emoji} <b>${curWeather.name} (${m}:${s})</b>`;
  const ep=document.getElementById("elemPill");
  if(state.potionSec>0){
    state.potionSec=Math.max(0,state.potionSec-elapsed);
    const pDisp=Math.ceil(state.potionSec),pm=Math.floor(pDisp/60),ps=String(pDisp%60).padStart(2,"0");
    ep.style.display="inline-block";ep.innerHTML=`🧪 <b>2.5x (${pm}:${ps})</b>`;
    if(state.potionSec===0)updateHUD();
  }else ep.style.display="none";
}
setInterval(tickTimers,250);

const QUESTS=[
  {type:"roll",title:"Astral Warmup",desc:"Roll 30 Auras",goal:30,reward:"1x Heavenly Potion (15x)",give:()=>state.heavenlyPotions++},
  {type:"sky",title:"Skyward Pilgrim",desc:"Climb to the Sky Shrine",goal:1,reward:"+400 Essence & 1x Heavenly",give:()=>{state.essence+=400;state.heavenlyPotions++}},
  {type:"rare",title:"Elemental Spark",desc:"Roll 6 Rare+ Auras (1/100+)",goal:6,reward:"+450 Essence",give:()=>state.essence+=450},
  {type:"chest",title:"Treasure Hunter",desc:"Open a Golden Lucky Chest",goal:1,reward:"1x Heavenly Potion (15x)",give:()=>state.heavenlyPotions++},
  {type:"crys",title:"Crystal Harvester",desc:"Collect 8 Floating Crystals",goal:8,reward:"+600 Essence",give:()=>state.essence+=600},
  {type:"void",title:"Into the Abyss",desc:"Explore the Void Ruins Isle",goal:1,reward:"1x Heavenly Potion (15x)",give:()=>state.heavenlyPotions++},
  {type:"epic",title:"Astral Resonance",desc:"Roll 3 Epic+ Auras (1/650+)",goal:3,reward:"2x Heavenly Potions",give:()=>state.heavenlyPotions+=2},
  {type:"mut",title:"Anomaly Seeker",desc:"Roll a Mutated Aura",goal:1,reward:"+1,000 Essence & 1x Heavenly",give:()=>{state.essence+=1000;state.heavenlyPotions++}},
  {type:"roll100",title:"Grand Summoner",desc:"Roll 100 Auras",goal:100,reward:"2x Heavenly Potions",give:()=>state.heavenlyPotions+=2},
  {type:"leg",title:"Mythic Awakening",desc:"Roll a Legendary+ (1/5,000+)",goal:1,reward:"3x Heavenly Potions",give:()=>state.heavenlyPotions+=3},
  {type:"secret",title:"Secret of the Void",desc:"Find the Hidden Void Portal",goal:1,reward:"+2,500 Essence & 2x Heavenly",give:()=>{state.essence+=2500;state.heavenlyPotions+=2}},
  {type:"crys15",title:"Aether Collector",desc:"Collect 15 Floating Crystals",goal:15,reward:"+1,200 Essence",give:()=>state.essence+=1200}
];
function advQuest(type,amt=1){const q=QUESTS[state.questIdx%QUESTS.length];if(q.type===type||(type==="roll"&&q.type==="roll100")||(type==="crys"&&q.type==="crys15"))state.questProg=Math.min(q.goal,state.questProg+amt)}
let sfxOn=true,bgmOn=true,audioCtx=null,bgmStarted=false,inCutscene=false,rolling=false,autoOn=false,autoTimer=null,cutAnimId=null,modalTab=null;
const CHORDS={day:[[261.63,329.63,392,493.88],[220,261.63,329.63,392],[174.61,220,261.63,349.23],[196,246.94,293.66,392]],night:[[220,261.63,329.63,493.88],[196,246.94,293.66,440],[164.81,196,246.94,392],[146.83,220,261.63,329.63]],snow:[[293.66,349.23,440,523.25],[261.63,329.63,392,493.88],[220,261.63,349.63,440],[246.94,293.66,392,493.88]],star:[[329.63,415.3,493.88,659.25],[277.18,329.63,415.3,493.88],[220,277.18,329.63,415.3],[246.94,329.63,415.3,493.88]]};
let chordStep=0;
function startBGM(){
  if(bgmStarted)return;bgmStarted=true;
  setInterval(()=>{
    if(!bgmOn||inCutscene)return;
    try{
      if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
      if(audioCtx.state==="suspended")audioCtx.resume();
      const now=audioCtx.currentTime,bank=curWeather.id==="snow"?CHORDS.snow:curWeather.id==="star"?CHORDS.star:document.body.dataset.night==="1"?CHORDS.night:CHORDS.day;
      const notes=bank[chordStep++%bank.length];
      notes.forEach((f,idx)=>{
        const o=audioCtx.createOscillator(),g=audioCtx.createGain(),flt=audioCtx.createBiquadFilter();
        o.type=idx===0?"sine":"triangle";o.frequency.setValueAtTime(f*(idx===0?0.5:1),now);
        flt.type="lowpass";flt.frequency.setValueAtTime(curWeather.id==="rain"?520:950,now);
        g.gain.setValueAtTime(0.0001,now);g.gain.linearRampToValueAtTime(idx===0?0.032:0.016,now+1.1);g.gain.exponentialRampToValueAtTime(0.0001,now+3.7);
        o.connect(flt);flt.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+3.8);
      });
      const chime=audioCtx.createOscillator(),cg=audioCtx.createGain();
      chime.type="sine";chime.frequency.setValueAtTime(notes[chordStep%notes.length]*2,now+1.4);
      cg.gain.setValueAtTime(0.0001,now+1.4);cg.gain.linearRampToValueAtTime(0.014,now+1.55);cg.gain.exponentialRampToValueAtTime(0.0001,now+3.2);
      chime.connect(cg);cg.connect(audioCtx.destination);chime.start(now+1.4);chime.stop(now+3.3);
    }catch(e){}
  },3600);
}
function playAudio(mode,odds=0){
  startBGM();if(!sfxOn)return;
  try{
    if(!audioCtx)audioCtx=new(window.AudioContext||window.webkitAudioContext)();
    const now=audioCtx.currentTime;
    if(mode==="cut"){
      const isTrans=odds>=1e7,isGod=odds>=1e6,isMyth=odds>=75000;
      const dur=isTrans?4.2:isGod?3.4:isMyth?2.8:2.2;
      const freqs=isTrans?[55,110,164.81,220]:isGod?[65.41,130.81,196]:isMyth?[82.41,164.81]:[55];
      freqs.forEach(baseF=>{
        const o=audioCtx.createOscillator(),g=audioCtx.createGain();
        o.type=isTrans||isGod?"sawtooth":isMyth?"triangle":"sine";
        o.frequency.setValueAtTime(baseF,now);
        o.frequency.exponentialRampToValueAtTime(baseF*(isTrans?12:isGod?10:8),now+dur);
        g.gain.setValueAtTime(0.01,now);
        g.gain.exponentialRampToValueAtTime(0.11/freqs.length,now+dur*0.85);
        g.gain.exponentialRampToValueAtTime(0.001,now+dur+0.08);
        o.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+dur+0.1);
      });
      const dropNotes=isTrans?[130.81,196,261.63,329.63,523.25]:isGod?[110,164.81,220,329.63]:[180];
      dropNotes.forEach((df,idx)=>{
        const d=audioCtx.createOscillator(),dg=audioCtx.createGain();
        d.type=idx===0?"triangle":"sine";
        d.frequency.setValueAtTime(df,now+dur);
        d.frequency.exponentialRampToValueAtTime(idx===0?32:df*1.02,now+dur+1.35);
        dg.gain.setValueAtTime(0.26/Math.sqrt(dropNotes.length),now+dur);
        dg.gain.exponentialRampToValueAtTime(0.001,now+dur+1.4);
        d.connect(dg);dg.connect(audioCtx.destination);d.start(now+dur);d.stop(now+dur+1.45);
      });
    }else if(mode==="tick"){
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.type="sine";o.frequency.setValueAtTime(720+Math.random()*180,now);
      g.gain.setValueAtTime(.03,now);g.gain.exponentialRampToValueAtTime(.001,now+.04);
      o.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+.045);
    }else{
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.type=odds>=650?"triangle":"sine";const f=odds>=650?392:261;
      o.frequency.setValueAtTime(f,now);if(odds>=650)o.frequency.exponentialRampToValueAtTime(f*1.4,now+.22);
      g.gain.setValueAtTime(.11,now);g.gain.exponentialRampToValueAtTime(.001,now+.22);
      o.connect(g);g.connect(audioCtx.destination);o.start(now);o.stop(now+.22);
    }
  }catch(e){}
}
let cutFinishFn=null;
function triggerCutscene(a,mut=""){
  inCutscene=true;closeModal();
  if(autoTimer){clearTimeout(autoTimer);autoTimer=null}
  const ov=document.getElementById("cutscene"),rv=document.getElementById("cutReveal"),qt=document.getElementById("cutQuote"),cc=document.getElementById("cutCanvas"),cctx=cc.getContext("2d"),skB=document.getElementById("skipCutBtn");
  cc.width=window.innerWidth||360;cc.height=window.innerHeight||640;
  ov.classList.add("active");rv.classList.remove("show");skB.style.display="block";
  const fullQ=a.quote||"";qt.textContent="";qt.style.color=a.color;qt.classList.add("show");
  const effOdds=a.odds*(MUT_MULTS[mut]||1);
  const isTrans=effOdds>=1e7,isGod=effOdds>=1e6&&!isTrans,isMyth=effOdds>=75000&&effOdds<1e6;
  const dur=isTrans?4200:isGod?3400:isMyth?2800:2200,start=performance.now();
  const rayCnt=isTrans?24:isGod?16:isMyth?12:8;
  const rays=Array.from({length:rayCnt},(_,i)=>({ang:(i/rayCnt)*Math.PI*2,w:0.04+Math.random()*0.05}));
  const cracks=Array.from({length:10},(_,i)=>{
    const ang=(i/10)*Math.PI*2+Math.random()*0.3,pts=[[0,0]];
    for(let s=1;s<=6;s++){const r=s*0.18,jit=(Math.random()-0.5)*0.28;pts.push([Math.cos(ang+jit)*r,Math.sin(ang+jit)*r])}
    return pts;
  });
  playAudio("cut",effOdds);
  if(cutAnimId)cancelAnimationFrame(cutAnimId);
  let lastChar=0;

  function drawStar(cx,cy,pts,rOut,rIn,rot,col,alpha){
    if(rOut<=0)return;
    cctx.save();cctx.globalAlpha=alpha;cctx.translate(cx,cy);cctx.rotate(rot);cctx.beginPath();
    for(let i=0;i<pts*2;i++){const r=i%2===0?rOut:rIn,ang=(i/(pts*2))*Math.PI*2;i?cctx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r):cctx.moveTo(Math.cos(ang)*r,Math.sin(ang)*r)}
    cctx.closePath();cctx.fillStyle=col;cctx.fill();cctx.restore();
  }

  cutFinishFn=()=>{
    if(cutAnimId)cancelAnimationFrame(cutAnimId);cutAnimId=null;cutFinishFn=null;
    cctx.clearRect(0,0,cc.width,cc.height);qt.classList.remove("show");skB.style.display="none";
    document.getElementById("cutRing").style.color=a.color;
    document.getElementById("cutTier").innerHTML=tierSpan(a.tier);document.getElementById("cutTier").style.color=a.color;
    document.getElementById("cutName").textContent=`${a.emoji} ${a.name}${mut?" ["+mut+"]":""}`;document.getElementById("cutName").style.color=a.color;
    document.getElementById("cutOdds").textContent=`1 in ${fmt(effOdds)} Chance`;rv.classList.add("show");
    const fl=document.getElementById("flash");fl.style.background=isTrans?"#ffffff":a.color;fl.style.opacity=isTrans?"1":"0.85";setTimeout(()=>fl.style.opacity="0",isTrans?160:90);
  };
  skB.onclick=()=>{if(cutFinishFn)cutFinishFn()};

  function animCut(now){
    const p=Math.min(1,Math.max(0,(now-start)/dur)),maxR=Math.max(cc.width,cc.height);
    const charCnt=Math.min(fullQ.length,Math.floor(p*1.35*fullQ.length));
    if(charCnt>lastChar){lastChar=charCnt;qt.textContent=fullQ.slice(0,charCnt);if(charCnt%2===0)playAudio("tick")}
    const shk=(isTrans||isGod)&&p>0.55?(p-0.55)*26:0;
    const cx=cc.width/2+(Math.random()-0.5)*shk,cy=cc.height/2+(Math.random()-0.5)*shk;
    cctx.globalAlpha=1;cctx.fillStyle="#020306";cctx.fillRect(0,0,cc.width,cc.height);

    cctx.save();cctx.globalAlpha=Math.min(isTrans?0.55:0.4,p*0.55);cctx.fillStyle=a.color;
    rays.forEach((ry,idx)=>{const ang=ry.ang+p*(idx%2?2.4:-2.4),spread=Math.max(0.01,ry.w*p);cctx.beginPath();cctx.moveTo(cx,cy);cctx.arc(cx,cy,maxR*p*1.25,ang-spread,ang+spread);cctx.closePath();cctx.fill()});
    cctx.restore();

    if(a.name.includes("ECLIPSE")||a.name.includes("Horizon")||a.name.includes("SINGULARITY")){
      const eR=42+p*95;
      cctx.save();cctx.strokeStyle=a.color;cctx.lineWidth=6;cctx.globalAlpha=0.85;
      cctx.beginPath();cctx.ellipse(cx,cy,eR*1.9,eR*0.42,p*3,0,Math.PI*2);cctx.stroke();
      cctx.fillStyle="#000000";cctx.beginPath();cctx.arc(cx,cy,eR*0.72,0,Math.PI*2);cctx.fill();
      cctx.strokeStyle="#ffffff";cctx.lineWidth=3;cctx.stroke();cctx.restore();
    }else if(a.name.includes("CHRONO")||a.name.includes("Chronos")){
      const cR=55+p*115;
      cctx.save();cctx.translate(cx,cy);cctx.strokeStyle=a.color;cctx.lineWidth=3;cctx.globalAlpha=0.85;
      cctx.beginPath();cctx.arc(0,0,cR,0,Math.PI*2);cctx.stroke();
      for(let t=0;t<12;t++){const ag=(t/12)*Math.PI*2;cctx.beginPath();cctx.moveTo(Math.cos(ag)*(cR-12),Math.sin(ag)*(cR-12));cctx.lineTo(Math.cos(ag)*cR,Math.sin(ag)*cR);cctx.stroke()}
      cctx.strokeStyle="#ffffff";cctx.lineWidth=4;cctx.beginPath();cctx.moveTo(0,0);cctx.lineTo(Math.cos(-p*p*28)*cR*0.85,Math.sin(-p*p*28)*cR*0.85);cctx.stroke();
      cctx.beginPath();cctx.moveTo(0,0);cctx.lineTo(Math.cos(-p*7)*cR*0.55,Math.sin(-p*7)*cR*0.55);cctx.stroke();cctx.restore();
    }else if(a.name.includes("ZERO KELVIN")||a.name.includes("Frost")||a.name.includes("Glacial")){
      const fR=45+p*130;
      cctx.save();cctx.translate(cx,cy);cctx.rotate(p*4);cctx.strokeStyle="#e0f2fe";cctx.lineWidth=3;cctx.globalAlpha=0.9;
      for(let b=0;b<6;b++){cctx.rotate(Math.PI/3);cctx.beginPath();cctx.moveTo(0,0);cctx.lineTo(0,-fR);cctx.moveTo(0,-fR*0.6);cctx.lineTo(-fR*0.25,-fR*0.82);cctx.moveTo(0,-fR*0.6);cctx.lineTo(fR*0.25,-fR*0.82);cctx.stroke()}
      cctx.restore();
    }else if(a.name.includes("SOL INVICTUS")||a.name.includes("Solaris")){
      const sR=40+p*110;
      drawStar(cx,cy,16,sR*1.45,sR*0.65,p*8,"#f97316",0.7);
      drawStar(cx,cy,12,sR*1.15,sR*0.5,-p*10,"#fef08a",0.95);
    }else if(isTrans){
      cctx.save();cctx.translate(cx,cy);cctx.rotate(p*9);
      for(let arm=0;arm<4;arm++){
        cctx.rotate(Math.PI/2);
        for(let k=1;k<=22;k++){
          const dist=(1-p*0.75)*(k*13)+16,ang=k*0.26;
          cctx.globalAlpha=Math.min(0.95,p*1.3)*(1-k/25);
          cctx.fillStyle=k%3===0?"#ffffff":a.color;
          cctx.beginPath();cctx.arc(Math.cos(ang)*dist,Math.sin(ang)*dist,2.2+p*3.5,0,Math.PI*2);cctx.fill();
        }
      }
      cctx.restore();
      [3,4,6].forEach((sides,idx)=>{
        cctx.save();cctx.translate(cx,cy);cctx.rotate(p*(idx%2?-5:5));
        cctx.strokeStyle=idx===1?"#ffffff":a.color;cctx.lineWidth=2.5;cctx.globalAlpha=Math.min(0.85,p*1.2);
        const rad=45+p*145-idx*22;cctx.beginPath();
        for(let s=0;s<=sides;s++){const ag=(s/sides)*Math.PI*2;s?cctx.lineTo(Math.cos(ag)*rad,Math.sin(ag)*rad):cctx.moveTo(Math.cos(ag)*rad,Math.sin(ag)*rad)}
        cctx.stroke();cctx.restore();
      });
      const sz=Math.max(0,(34+p*130)*(p>0.9?Math.max(0,1-(p-0.9)*10):1));
      drawStar(cx,cy,8,sz*1.35,sz*0.26,p*16,a.color,0.85);
      drawStar(cx,cy,4,sz*0.85,sz*0.2,-p*12,"#ffffff",1);
    }else if(isGod){
      cctx.save();cctx.translate(cx,cy);cctx.strokeStyle="#ffffff";cctx.shadowColor=a.color;cctx.shadowBlur=18;
      cracks.forEach((pts,ci)=>{
        if(p<ci*0.06)return;
        cctx.lineWidth=1.5+p*3;cctx.globalAlpha=Math.min(1,(p-ci*0.06)*3);
        cctx.beginPath();
        pts.forEach(([px,py],pi)=>{const sc=maxR*0.65*p;pi?cctx.lineTo(px*sc,py*sc):cctx.moveTo(px*sc,py*sc)});
        cctx.stroke();
      });
      cctx.restore();
      const sz=Math.max(0,(32+p*145)*(p>0.9?Math.max(0,1-(p-0.9)*10):1));
      drawStar(cx,cy,6,sz*1.3,sz*0.26,p*p*15,a.color,0.9);
      drawStar(cx,cy,6,sz*0.7,sz*0.14,-p*p*12,"#ffffff",1);
    }else if(isMyth){
      const sz=Math.max(0,(28+p*125)*(p>0.9?Math.max(0,1-(p-0.9)*10):1));
      drawStar(cx,cy,8,sz*1.2,sz*0.3,p*10,a.color,0.85);
      drawStar(cx,cy,4,sz*0.8,sz*0.2,-p*12,"#ffffff",0.95);
    }else{
      cctx.strokeStyle=a.color;cctx.lineWidth=3;cctx.globalAlpha=Math.max(0,1-p*0.4);
      cctx.beginPath();cctx.arc(cx,cy,(p*240)%260,0,Math.PI*2);cctx.stroke();
      const sz=Math.max(0,(26+p*120)*(p>0.9?Math.max(0,1-(p-0.9)*10):1));
      drawStar(cx,cy,4,sz,sz*0.24,p*p*14,a.color,0.95);
      drawStar(cx,cy,4,sz*0.6,sz*0.15,-p*p*10,"#ffffff",1);
    }

    if(p<1)cutAnimId=requestAnimationFrame(animCut);
    else if(cutFinishFn)cutFinishFn();
  }
  cutAnimId=requestAnimationFrame(animCut);
}
const getMaxLuck=()=>{const l=getGear(state.equippedLeft),r=getGear(state.equippedRight),same=l&&r&&l.id===r.id;let b=(1+state.luckLvl*.25+(l?l.luck:0)+(r&&!same?r.luck:0))*curWeather.luck;if(state.potionSec>0)b*=2.5;if(state.heavenlyActive)b*=15;if(state.cosmicActive)b*=250;return b};
const getLuck=()=>Math.min(getMaxLuck(),Math.max(1,state.luckCap||99999));
const getCd=()=>{const l=getGear(state.equippedLeft),r=getGear(state.equippedRight),same=l&&r&&l.id===r.id;return Math.max(75,Math.round(650*Math.pow(.88,state.speedLvl)*(l?l.speedMult:1)*(r&&!same?r.speedMult:1)))};
const getPotCost=()=>Math.max(120,Math.floor(state.essence/4));
let cachedPool=null,cachedWId="";
const getPool=()=>{if(cachedWId!==curWeather.id){cachedWId=curWeather.id;cachedPool=AURAS.filter(a=>!a.weather||a.weather===curWeather.id).sort((a,b)=>a.odds-b.odds)}return cachedPool};

const CUT_OPTS=[
  ["ALL","All (1 in 2+)"],
  ["UNCOMMON+","Uncommon+ (1 in 18+)"],
  ["RARE+","Rare+ (1 in 100+)"],
  ["EPIC+","Epic+ (1 in 650+)"],
  ["LEGENDARY+","Legendary+ (1 in 5k+)"],
  ["MYTHIC+","Mythic+ (1 in 75k+)"],
  ["GOD ROLL+","God Roll+ (1 in 1M+)"],
  ["TRANSCENDENT","Transcendent (1 in 10M+)"],
  ["NEW","New Auras Only"],
  ["OFF","Off (No Cutscenes)"]
];
const CUT_THRESH={ALL:0,"UNCOMMON+":18,"RARE+":100,"EPIC+":650,"LEGENDARY+":5000,"MYTHIC+":75000,"GOD ROLL+":1000000,TRANSCENDENT:10000000,OFF:Infinity};

function rollAura(){
  const luck=getLuck(),pool=getPool();
  let chosen=pool[0];
  for(let i=pool.length-1;i>=0;i--){const it=pool[i];if(Math.random()<1/Math.max(1.2,it.odds/luck)){chosen=it;break}}
  let mut="",mutMult=1;const mr=Math.random();
  if(mr<0.008){mut="GLITCHED";mutMult=50}else if(mr<0.025){mut="CORRUPTED";mutMult=15}else if(mr<0.06){mut="RADIANT";mutMult=5}
  const effOdds=chosen.odds*mutMult,isNew=!state.unlocked.includes(chosen.name);
  state.rolls++;
  if(state.heavenlyActive){state.heavenlyActive=false;state.heavenlyPotions=Math.max(0,state.heavenlyPotions-1)}
  if(state.cosmicActive){state.cosmicActive=false;state.cosmicPotions=Math.max(0,(state.cosmicPotions||0)-1)}
  const l=getGear(state.equippedLeft),perk=getAuraPerk(activeAura),essMult=(1+(state.essLvl||0)*0.25)*(l?l.essenceMult:1)*curWeather.ess*perk.ess;
  state.essence+=Math.max(1,Math.round(Math.log2(effOdds+1)*essMult));
  state.inventory[chosen.name]=(state.inventory[chosen.name]||0)+1;
  if(mut){const mk=`${chosen.name}|${mut}`;state.mutInventory[mk]=(state.mutInventory[mk]||0)+1}
  if(isNew)state.unlocked.push(chosen.name);
  advQuest("roll");if(chosen.odds>=100)advQuest("rare");if(chosen.odds>=650)advQuest("epic");if(chosen.odds>=5000)advQuest("leg");if(mut)advQuest("mut");
  const lr=document.getElementById("lastRoll");lr.textContent=`Rolled: ${chosen.emoji} ${chosen.name}${mut?" ["+mut+"]":""} (1 in ${fmt(effOdds)})`;lr.style.color=chosen.color;
  if(chosen.odds>=(state.bestBaseOdds||0)){state.bestBaseOdds=chosen.odds;state.bestBaseName=chosen.name}
  if(effOdds>=state.bestOdds){state.bestOdds=effOdds;state.bestName=chosen.name+(mut?" ["+mut+"]":"")}
  const curBase=activeAura?activeAura.odds:0,curEff=curBase*(MUT_MULTS[activeMut]||1);
  if(!activeAura||(state.autoEquipBest!==false&&(chosen.odds>curBase||(chosen.odds===curBase&&effOdds>=curEff)))){state.equipped=chosen.name;state.equippedMut=mut;activeAura=chosen;activeMut=mut;rebuild3DAura(chosen,mut)}
  if(isNew&&state.stopOnNew&&autoOn){autoOn=false;if(autoTimer){clearTimeout(autoTimer);autoTimer=null}const ab=document.getElementById("autoBtn");ab.textContent="AUTO: OFF";ab.classList.remove("active")}
  const cm=state.cutMode||"ALL";
  const shouldCut=cm==="NEW"?isNew:effOdds>=(CUT_THRESH[cm]??5000);
  if(shouldCut)triggerCutscene(chosen,mut);else playAudio("roll",effOdds);
  saveGame();updateHUD();if(modalTab)renderModal(true);
}

function equipGearObj(g){
  if(g.slot==="both"){state.equippedLeft=state.equippedLeft===g.id?null:g.id;state.equippedRight=state.equippedLeft;update3DGear();return}
  if(state.equippedLeft==="omnipotence"||state.equippedRight==="omnipotence"){state.equippedLeft=null;state.equippedRight=null}
  if(g.slot==="left")state.equippedLeft=state.equippedLeft===g.id?null:g.id;else state.equippedRight=state.equippedRight===g.id?null:g.id;
  update3DGear();
}
function craftOrEquip(id){
  const g=getGear(id);if(!g)return;
  if(state.craftedGears.includes(id)){equipGearObj(g);saveGame(true);updateHUD();renderModal();return}
  for(const[a,req]of Object.entries(g.recipe))if((state.inventory[a]||0)<req)return;
  for(const[a,req]of Object.entries(g.recipe))state.inventory[a]-=req;
  state.craftedGears.push(id);equipGearObj(g);playAudio("roll",10000);saveGame(true);updateHUD();renderModal();
}
const FUSIONS=[{id:"f_void",out:"Voidwalker",ess:5000,req:{"Abyssal Tide":2,Starfall:1}},{id:"f_hor",out:"Event Horizon",ess:12000,req:{Voidwalker:2,"Nebula Oracle":1}},{id:"f_cel",out:"Celestial",ess:30000,req:{Chronos:2,Seraphim:1}},{id:"f_ecl",out:"ECLIPSE // 0",ess:80000,req:{Celestial:2,Hyperion:1}},{id:"f_ast",out:"ASTRAL SOVEREIGN",ess:120000,req:{Hyperion:2,"Abyssal Sovereign":1}},{id:"f_sol",out:"SOL INVICTUS",ess:150000,req:{"ECLIPSE // 0":2,"ASTRAL SOVEREIGN":1}},{id:"f_omg",out:"OMEGA SINGULARITY",ess:350000,req:{"SOL INVICTUS":2,"CELESTIAL OVERLORD":1}},{id:"f_arc",out:"THE ARCHITECT",ess:1000000,req:{"INFINITUM // PRIME":2,GENESIS:1}}];
let forgeSub="gears";
function fuseAura(id){
  const f=FUSIONS.find(x=>x.id===id);if(!f||state.essence<f.ess)return;
  for(const[a,r]of Object.entries(f.req))if((state.inventory[a]||0)<r)return;
  state.essence-=f.ess;
  for(const[a,r]of Object.entries(f.req))state.inventory[a]-=r;
  state.inventory[f.out]=(state.inventory[f.out]||0)+1;
  const outObj=AURAS.find(a=>a.name===f.out),isNew=!state.unlocked.includes(f.out);
  if(isNew)state.unlocked.push(f.out);
  if(outObj){
    if(outObj.odds>=(state.bestBaseOdds||0)){state.bestBaseOdds=outObj.odds;state.bestBaseName=outObj.name}
    if(outObj.odds>=state.bestOdds){state.bestOdds=outObj.odds;state.bestName=outObj.name}
    const cm=state.cutMode||"ALL";
    if(cm==="NEW"?isNew:outObj.odds>=(CUT_THRESH[cm]??5000))triggerCutscene(outObj,"");
    else playAudio("roll",outObj.odds);
  }
  saveGame(true);updateHUD();renderModal();
}
function updateHUD(){
  document.getElementById("statRolls").textContent=fmt(state.rolls);document.getElementById("statLuck").textContent=getLuck().toFixed(2)+"x";
  document.getElementById("statEssence").textContent=fmt(state.essence);
  const unlCnt=AURAS.filter(a=>(state.inventory[a.name]||0)>0||state.unlocked.includes(a.name)).length;
  document.getElementById("indexPct").textContent=((unlCnt/AURAS.length)*100).toFixed(1)+"%";
  const hb=document.getElementById("heavBtn");
  if(state.heavenlyPotions>0){hb.style.display="inline-block";hb.textContent=state.heavenlyActive?"🌟 ACTIVE (15x)":`🌟 HEAVENLY (${state.heavenlyPotions})`}else hb.style.display="none";
  const cb=document.getElementById("cosmBtn");
  if((state.cosmicPotions||0)>0){cb.style.display="inline-block";cb.textContent=state.cosmicActive?"🌌 ACTIVE (250x)":`🌌 COSMIC (${state.cosmicPotions})`}else cb.style.display="none";
  if(activeAura){
    const b=document.getElementById("tierBadge"),n=document.getElementById("auraName"),pk=getAuraPerk(activeAura),eff=activeAura.odds*(MUT_MULTS[activeMut]||1);
    b.innerHTML=`${tierSpan(activeAura.tier)} • ${pk.txt}`;b.style.color=TIER_COLS[activeAura.tier]||activeAura.color;n.textContent=`${activeAura.emoji} ${activeAura.name}${activeMut?" ["+activeMut+"]":""}`;n.style.color=activeAura.color;
    document.getElementById("auraOdds").textContent=`1 in ${fmt(eff)} Chance`;
  }
}
function openModal(tab){modalTab=tab;document.getElementById("modalBody").innerHTML="";document.getElementById("modal").classList.add("open");renderModal()}
function closeModal(){modalTab=null;document.getElementById("modal").classList.remove("open")}
const hexHue=h=>{const r=parseInt(h.slice(1,3),16)/255,g=parseInt(h.slice(3,5),16)/255,b=parseInt(h.slice(5,7),16)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx===mn)return 0;const d=mx-mn;return mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4)};
function renderModal(fromRoll=false){
  const body=document.getElementById("modalBody"),title=document.getElementById("modalTitle");
  if(modalTab==="index"){
    const mTab=state.idxMutTab||"NORMAL",mult=MUT_MULTS[mTab];
    const unlCnt=mTab==="NORMAL"?AURAS.filter(a=>(state.inventory[a.name]||0)>0||state.unlocked.includes(a.name)).length:AURAS.filter(a=>(state.mutInventory[`${a.name}|${mTab}`]||0)>0).length;
    title.textContent=`${mTab==="NORMAL"?"INDEX":mTab} ${unlCnt}/${AURAS.length} (${((unlCnt/AURAS.length)*100).toFixed(1)}%)`;
    let listBox=document.getElementById("idxList"),sel=document.getElementById("idxSortSel");
    if(!listBox){
      body.innerHTML="";
      const tBar=document.createElement("div");tBar.className="tab-bar";tBar.id="idxMutBar";
      [["NORMAL","NORMAL"],["RADIANT","✨ RADIANT"],["CORRUPTED","🩸 CORRUPTED"],["GLITCHED","👾 GLITCHED"]].forEach(([id,lbl])=>{
        const b=document.createElement("button");b.dataset.mut=id;b.textContent=lbl;
        b.onclick=()=>{state.idxMutTab=id;saveGame();renderModal()};tBar.appendChild(b);
      });
      body.appendChild(tBar);
      sel=document.createElement("select");sel.id="idxSortSel";
      sel.innerHTML=`<option value="rarity">Sort: Rarity Sections</option><option value="color">Sort: Color Hue</option><option value="alpha">Sort: Alphabetical (A–Z)</option><option value="added">Sort: Order Added</option>`;
      sel.value=state.idxSort;sel.onchange=()=>{state.idxSort=sel.value;saveGame();renderModal()};body.appendChild(sel);
      listBox=document.createElement("div");listBox.id="idxList";listBox.style.cssText="display:flex;flex-direction:column;gap:8px";body.appendChild(listBox);
    }
    document.querySelectorAll("#idxMutBar button").forEach(b=>b.classList.toggle("act",b.dataset.mut===mTab));
    listBox.innerHTML="";
    const isMut=mTab!=="NORMAL";
    const makeRow=a=>{
      const c=isMut?(state.mutInventory[`${a.name}|${mTab}`]||0):(state.inventory[a.name]||0);
      const isUnl=isMut?c>0:(c>0||state.unlocked.includes(a.name)),eff=a.odds*mult,d=document.createElement("div");
      d.className="aura-item"+(!isUnl?" locked":"");d.style.color=a.color;
      const wTag=a.weather?` [${a.weather.toUpperCase()}]`:"",mTag=isMut?` [${mTab}]`:"";
      d.innerHTML=`<div><b>${isUnl?a.emoji+" "+a.name+mTag:"❓ ???"}${wTag}</b><div style="font-size:.69rem">${isUnl?tierSpan(a.tier):a.tier} • 1 in ${fmt(eff)}</div></div><div>${isUnl&&eff>=5000?'<button class="replay-btn">▶</button>':''}<span class="count">${isUnl?"x"+c:"LOCKED"}</span></div>`;
      if(isUnl){d.onclick=()=>{activeAura=a;activeMut=isMut?mTab:"";state.equipped=a.name;state.equippedMut=activeMut;rebuild3DAura(a,activeMut);saveGame();updateHUD()};const rb=d.querySelector(".replay-btn");if(rb)rb.onclick=e=>{e.stopPropagation();triggerCutscene(a,isMut?mTab:"")}}
      listBox.appendChild(d);
    };
    if(state.idxSort==="rarity"){
      ["COMMON","UNCOMMON","RARE","EPIC","LEGENDARY","MYTHIC","GOD ROLL","TRANSCENDENT"].forEach(tr=>{
        const list=AURAS.filter(a=>a.tier===tr).sort((a,b)=>a.odds-b.odds);
        const got=list.filter(a=>isMut?(state.mutInventory[`${a.name}|${mTab}`]||0)>0:((state.inventory[a.name]||0)>0||state.unlocked.includes(a.name))).length;
        const h=document.createElement("div");h.className="sec-hdr";h.style.color=TIER_COLS[tr]||list[0].color;h.innerHTML=`<span>${tierSpan(tr)}</span><span>${got}/${list.length}</span>`;listBox.appendChild(h);
        list.forEach(makeRow);
      });
    }else{
      const sorted=[...AURAS].sort((a,b)=>state.idxSort==="color"?hexHue(a.color)-hexHue(b.color):state.idxSort==="alpha"?a.name.localeCompare(b.name):a.idx-b.idx);
      sorted.forEach(makeRow);
    }
  }else if(modalTab==="settings"){
    if(fromRoll)return;
    body.innerHTML="";title.textContent="⚙️ SETTINGS & LUCK";
    const mx=getMaxLuck(),curCap=Math.min(mx,Math.max(1,state.luckCap||mx));
    const cutOptsHtml=CUT_OPTS.map(([val,lbl])=>`<option value="${val}"${state.cutMode===val?" selected":""}>${lbl}</option>`).join("");
    body.innerHTML=`
      <div class="card"><div class="card-info"><h4>Custom Luck Limiter: <b id="capLbl">${curCap.toFixed(2)}x</b> / ${mx.toFixed(2)}x</h4><p>Slide down to 1.00x to farm Common/Uncommon Forge mats</p><input type="range" id="lSlider" min="1" max="${mx.toFixed(2)}" step="0.25" value="${curCap}" style="margin-top:6px" /></div></div>
      <div class="card"><div class="card-info" style="width:100%"><h4>Cutscene Filter</h4><p>Choose which tiers or discoveries trigger full cutscenes</p><select id="sCutSel" style="margin-top:6px">${cutOptsHtml}</select></div></div>
      <div class="card"><div class="card-info"><h4>Auto-Equip Best Aura</h4><p>Automatically equip newly rolled auras that are rarer than your current one</p></div><button id="sAutoEq">${state.autoEquipBest!==false?"ON":"OFF"}</button></div>
      <div class="card"><div class="card-info"><h4>Stop Auto-Roll on New Aura</h4><p>Pause auto-rolling when discovering a new aura</p></div><button id="sNew">${state.stopOnNew?"ON":"OFF"}</button></div>
      <div class="card"><div class="card-info"><h4>Sound Effects</h4><p>Toggle roll & cutscene audio</p></div><button id="sSfx">${sfxOn?"ON":"OFF"}</button></div>
      <div class="card"><div class="card-info"><h4>Ambient Music</h4><p>Dynamic synth pads that adapt to Day/Night & Weather</p></div><button id="sBgm">${bgmOn?"ON":"OFF"}</button></div>
      <button id="flxB" class="btn-craft">📋 Copy Flex Stats Card</button>
      <button id="exB">Copy Save Code</button><textarea id="svT" placeholder="Paste Save Code..."></textarea><button id="imB">Load Save Code</button>`;
    const hashSave=s=>{let h=2166136261;const str="AETH_V3_SALT_"+s+"_9917";for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
    document.getElementById("lSlider").oninput=function(){const v=parseFloat(this.value);state.luckCap=v>=mx-0.1?99999:v;document.getElementById("capLbl").textContent=getLuck().toFixed(2)+"x";saveGame();updateHUD()};
    document.getElementById("sCutSel").onchange=function(){state.cutMode=this.value;saveGame()};
    document.getElementById("sNew").onclick=()=>{state.stopOnNew=!state.stopOnNew;saveGame();renderModal()};
    document.getElementById("sAutoEq").onclick=()=>{state.autoEquipBest=state.autoEquipBest===false;saveGame();renderModal()};
    document.getElementById("sSfx").onclick=()=>{sfxOn=!sfxOn;renderModal()};
    document.getElementById("sBgm").onclick=()=>{bgmOn=!bgmOn;if(bgmOn)startBGM();renderModal()};
    document.getElementById("flxB").onclick=()=>{const unl=AURAS.filter(a=>(state.inventory[a.name]||0)>0||state.unlocked.includes(a.name)).length;const txt=`✦ AETHERIA RNG ✦\nRolls: ${fmt(state.rolls)} | Luck: ${getLuck().toFixed(2)}x\nRarest Base: ${state.bestBaseName||state.bestName} (1 in ${fmt(state.bestBaseOdds||state.bestOdds)})\nRarest Eff: ${state.bestName} (1 in ${fmt(state.bestOdds)})\nIndex: ${unl}/${AURAS.length} (${((unl/AURAS.length)*100).toFixed(1)}%) | Quests: ${state.questsDone}`;navigator.clipboard?.writeText(txt);document.getElementById("flxB").textContent="Copied Flex Card!"};
    document.getElementById("exB").onclick=()=>{const b=btoa(JSON.stringify(state)),c=`AE3.${b}.${hashSave(b)}`,t=document.getElementById("svT");t.value=c;t.select();navigator.clipboard?.writeText(c)};
    document.getElementById("imB").onclick=()=>{try{const raw=document.getElementById("svT").value.trim();let b=raw;if(raw.startsWith("AE3.")){const p=raw.split(".");if(p.length!==3||hashSave(p[1])!==p[2])return alert("Invalid or edited save code!");b=p[1]}else return alert("Outdated or unverified save code!");const ld=JSON.parse(atob(b));if(ld&&typeof ld.rolls==="number"){state={rolls:0,essence:0,luckLvl:0,speedLvl:0,essLvl:0,potionSec:0,heavenlyPotions:0,heavenlyActive:false,cosmicPotions:0,cosmicActive:false,bestOdds:0,bestName:"None",bestBaseOdds:0,bestBaseName:"None",equipped:null,equippedMut:"",inventory:{},unlocked:[],mutInventory:{},craftedGears:[],equippedLeft:null,equippedRight:null,cutMode:"ALL",questIdx:0,questProg:0,questsDone:0,luckCap:99999,stopOnNew:false,idxSort:"rarity",idxMutTab:"NORMAL",...ld};if(ld.potionRolls>0){state.potionSec=(state.potionSec||0)+ld.potionRolls*10;delete state.potionRolls}activeMut=state.equippedMut||"";Object.entries(state.inventory).forEach(([k,v])=>{if(v>0&&!state.unlocked.includes(k))state.unlocked.push(k)});if(!state.bestBaseOdds&&state.unlocked.length){const topB=AURAS.filter(a=>state.unlocked.includes(a.name)).sort((a,b)=>b.odds-a.odds)[0];if(topB){state.bestBaseOdds=topB.odds;state.bestBaseName=topB.name}}activeAura=AURAS.find(a=>a.name===state.equipped)||AURAS.at(0);rebuild3DAura(activeAura,state.equippedMut||"");update3DGear();saveGame(true);updateHUD();closeModal()}}catch(e){alert("Invalid code")}};
  }else if(modalTab==="gear"){
    title.textContent=forgeSub==="gears"?`⚒ IGNIS'S FORGE (${GEARS.length})`:`🔮 AURA FUSION (${FUSIONS.length})`;
    if(!fromRoll||!body.querySelector("#forgeTabs")){
      body.innerHTML=`<div class="tab-bar" id="forgeTabs"><button id="fTabG">⚒ GEARS</button><button id="fTabF">🔮 FUSION</button></div><div id="forgeList" style="display:flex;flex-direction:column;gap:8px"></div>`;
      document.getElementById("fTabG").onclick=()=>{forgeSub="gears";renderModal()};
      document.getElementById("fTabF").onclick=()=>{forgeSub="fusion";renderModal()};
    }
    document.getElementById("fTabG").classList.toggle("act",forgeSub==="gears");
    document.getElementById("fTabF").classList.toggle("act",forgeSub==="fusion");
    const fList=document.getElementById("forgeList");
    if(forgeSub==="gears"){
      if(!fromRoll||!fList.querySelector("[data-gid]")){
        fList.innerHTML="";
        GEARS.forEach(g=>{
          const d=document.createElement("div");d.className="card"+(g.id==="omnipotence"?" omni":"");d.dataset.gid=g.id;
          d.innerHTML=`<div class="card-info"><h4>${g.name} <span style="font-size:.68rem;color:#818cf8">[${g.slot.toUpperCase()}]</span></h4><p>${g.desc}</p><div class="req-list"></div></div><button></button>`;
          d.querySelector("button").onclick=()=>craftOrEquip(g.id);fList.appendChild(d);
        });
      }
      GEARS.forEach(g=>{
        const d=fList.querySelector(`[data-gid="${g.id}"]`);if(!d)return;
        const cr=state.craftedGears.includes(g.id),eq=state.equippedLeft===g.id||state.equippedRight===g.id;let can=true;
        const rl=d.querySelector(".req-list");
        if(cr)rl.innerHTML="";
        else if(g.id==="omnipotence"){const okCnt=Object.keys(g.recipe).filter(a=>(state.inventory[a]||0)>=1).length;can=okCnt===AURAS.length;rl.innerHTML=`<span class="req-pill ${can?'ok':'no'}">All Auras: ${okCnt}/${AURAS.length}</span>`}
        else rl.innerHTML=Object.entries(g.recipe).map(([a,req])=>{const h=state.inventory[a]||0;if(h<req)can=false;return`<span class="req-pill ${h>=req?'ok':'no'}">${a}: ${h}/${req}</span>`}).join("");
        const btn=d.querySelector("button");btn.className=eq?'btn-equipped':cr?'':'btn-craft';btn.disabled=!cr&&!can;btn.textContent=eq?"EQUIPPED":cr?"EQUIP":"CRAFT";
      });
    }else{
      if(!fromRoll||!fList.querySelector("[data-fid]")){
        fList.innerHTML="";
        FUSIONS.forEach(f=>{
          const outObj=AURAS.find(a=>a.name===f.out),d=document.createElement("div");d.className="card";d.dataset.fid=f.id;
          d.innerHTML=`<div class="card-info"><h4 style="color:${outObj?outObj.color:'#fff'}">${outObj?outObj.emoji+' ':''}${f.out} <span style="font-size:.68rem;color:var(--mt)">(1 in ${fmt(outObj?outObj.odds:0)})</span></h4><div class="req-list"></div></div><button class="btn-craft"></button>`;
          d.querySelector("button").onclick=()=>fuseAura(f.id);fList.appendChild(d);
        });
      }
      FUSIONS.forEach(f=>{
        const d=fList.querySelector(`[data-fid="${f.id}"]`);if(!d)return;
        let can=state.essence>=f.ess;
        const essPill=`<span class="req-pill ${state.essence>=f.ess?'ok':'no'}">${fmt(f.ess)} Ess</span>`;
        const matPills=Object.entries(f.req).map(([a,req])=>{const h=state.inventory[a]||0;if(h<req)can=false;return`<span class="req-pill ${h>=req?'ok':'no'}">${a}: ${h}/${req}</span>`}).join("");
        d.querySelector(".req-list").innerHTML=essPill+matPills;
        const btn=d.querySelector("button");btn.disabled=!can;btn.textContent=`FUSE (${state.inventory[f.out]||0})`;
      });
    }
  }else if(modalTab==="shop"){
    title.textContent="🧪 LYRA'S CAULDRON";
    const lc=Math.round(25*Math.pow(1.45,state.luckLvl)),sc=Math.round(40*Math.pow(1.5,state.speedLvl)),ec=Math.round(60*Math.pow(1.55,state.essLvl||0)),pc=getPotCost();
    const canHeav=state.essence>=25000&&(state.inventory["Starfall"]||0)>=1&&(state.inventory["Abyssal Tide"]||0)>=2;
    const canCosm=state.essence>=150000&&(state.inventory["Voidwalker"]||0)>=1&&(state.inventory["Event Horizon"]||0)>=1;
    if(!fromRoll||!body.children.length){
      body.innerHTML=`
        <div class="card"><div class="card-info"><h4>Luck Charm (+0.25x)</h4><p id="pL"></p></div><button id="bL"></button></div>
        <div class="card"><div class="card-info"><h4>Quick Roll (-12% CD)</h4><p id="pS"></p></div><button id="bS"></button></div>
        <div class="card"><div class="card-info"><h4>Essence Siphon (+25% Ess)</h4><p id="pE"></p></div><button id="bE"></button></div>
        <div class="card"><div class="card-info"><h4>Elemental Potion (2.5x • +5:00)</h4><p id="pP"></p></div><button id="bP"></button></div>
        <div class="card"><div class="card-info"><h4>Heavenly Potion (15x • 1 Roll)</h4><p id="pH"></p></div><button id="bH" class="btn-craft"></button></div>
        <div class="card"><div class="card-info"><h4>Cosmic Potion (250x • 1 Roll)</h4><p id="pC"></p></div><button id="bC" class="btn-craft"></button></div>`;
      document.getElementById("bL").onclick=()=>{const c=Math.round(25*Math.pow(1.45,state.luckLvl));if(state.essence<c)return;state.essence-=c;state.luckLvl++;saveGame(true);updateHUD();renderModal()};
      document.getElementById("bS").onclick=()=>{const c=Math.round(40*Math.pow(1.5,state.speedLvl));if(state.essence<c)return;state.essence-=c;state.speedLvl++;saveGame(true);updateHUD();renderModal()};
      document.getElementById("bE").onclick=()=>{const c=Math.round(60*Math.pow(1.55,state.essLvl||0));if(state.essence<c)return;state.essence-=c;state.essLvl=(state.essLvl||0)+1;saveGame(true);updateHUD();renderModal()};
      document.getElementById("bP").onclick=()=>{const c=getPotCost();if(state.essence<c)return;state.essence-=c;state.potionSec=(state.potionSec||0)+300;saveGame(true);updateHUD();renderModal()};
      document.getElementById("bH").onclick=()=>{if(state.essence<25000||(state.inventory["Starfall"]||0)<1||(state.inventory["Abyssal Tide"]||0)<2)return;state.essence-=25000;state.inventory["Starfall"]--;state.inventory["Abyssal Tide"]-=2;state.heavenlyPotions++;playAudio("roll",10000);saveGame(true);updateHUD();renderModal()};
      document.getElementById("bC").onclick=()=>{if(state.essence<150000||(state.inventory["Voidwalker"]||0)<1||(state.inventory["Event Horizon"]||0)<1)return;state.essence-=150000;state.inventory["Voidwalker"]--;state.inventory["Event Horizon"]--;state.cosmicPotions=(state.cosmicPotions||0)+1;playAudio("roll",10000);saveGame(true);updateHUD();renderModal()};
    }
    document.getElementById("pL").textContent=`Lvl ${state.luckLvl}`;document.getElementById("bL").disabled=state.essence<lc;document.getElementById("bL").textContent=`${fmt(lc)} Ess`;
    document.getElementById("pS").textContent=`Lvl ${state.speedLvl}`;document.getElementById("bS").disabled=state.essence<sc;document.getElementById("bS").textContent=`${fmt(sc)} Ess`;
    document.getElementById("pE").textContent=`Lvl ${state.essLvl||0}`;document.getElementById("bE").disabled=state.essence<ec;document.getElementById("bE").textContent=`${fmt(ec)} Ess`;
    document.getElementById("pP").textContent=state.potionSec>0?`${Math.ceil(state.potionSec/60)}m ${Math.ceil(state.potionSec)%60}s active (+5:00)`:'Adds 5:00 timer (Scales w/ Ess)';document.getElementById("bP").disabled=state.essence<pc;document.getElementById("bP").textContent=`${fmt(pc)} Ess`;
    document.getElementById("pH").textContent=`Req: 25k Ess, 1x Starfall (${state.inventory["Starfall"]||0}), 2x Abyssal Tide (${state.inventory["Abyssal Tide"]||0})`;document.getElementById("bH").disabled=!canHeav;document.getElementById("bH").textContent=`BREW (${state.heavenlyPotions})`;
    document.getElementById("pC").textContent=`Req: 150k Ess, 1x Voidwalker (${state.inventory["Voidwalker"]||0}), 1x Event Horizon (${state.inventory["Event Horizon"]||0})`;document.getElementById("bC").disabled=!canCosm;document.getElementById("bC").textContent=`BREW (${state.cosmicPotions})`;
  }else if(modalTab==="quest"){
    title.textContent="📜 STELLA'S QUESTS";
    const q=QUESTS[state.questIdx%QUESTS.length],done=state.questProg>=q.goal;
    if(!fromRoll||!body.children.length){
      body.innerHTML=`<div class="card"><div class="card-info"><h4 id="qTit"></h4><p id="qDsc"></p><p id="qRwd" style="color:#fbbf24;margin-top:4px"></p></div><button id="qClm"></button></div><p id="qTot" style="font-size:.75rem;color:var(--mt)"></p>`;
      document.getElementById("qClm").onclick=()=>{const cq=QUESTS[state.questIdx%QUESTS.length];if(state.questProg<cq.goal)return;cq.give();state.questIdx++;state.questProg=0;state.questsDone++;playAudio("roll",10000);saveGame(true);updateHUD();renderModal()};
    }
    document.getElementById("qTit").textContent=q.title;document.getElementById("qDsc").textContent=`${q.desc} (${state.questProg}/${q.goal})`;document.getElementById("qRwd").textContent=`Reward: ${q.reward}`;
    const qb=document.getElementById("qClm");qb.className=done?'btn-craft':'';qb.disabled=!done;qb.textContent=done?"CLAIM":"ACTIVE";
    document.getElementById("qTot").textContent=`Quests Completed: ${state.questsDone}`;
  }
}
function scheduleAuto(){if(autoOn&&!inCutscene){const wait=Math.max(15,(rollReadyAt-performance.now())+20);autoTimer=setTimeout(()=>{if(autoOn&&!inCutscene){triggerRoll();scheduleAuto()}},wait)}}
document.getElementById("claimCutBtn").onclick=()=>{if(cutAnimId)cancelAnimationFrame(cutAnimId);document.getElementById("cutscene").classList.remove("active");inCutscene=false;if(autoOn&&!autoTimer)scheduleAuto()};
function triggerRoll(){const now=performance.now();if(rolling||inCutscene||now<rollReadyAt)return;rolling=true;const cd=getCd();rollReadyAt=now+cd;const b=document.getElementById("rollBtn");b.disabled=true;rollAura();setTimeout(()=>{rolling=false;b.disabled=false},cd)}
document.getElementById("rollBtn").onclick=triggerRoll;
document.getElementById("autoBtn").onclick=function(){autoOn=!autoOn;if(!autoOn){if(autoTimer){clearTimeout(autoTimer);autoTimer=null}this.textContent="AUTO: OFF";this.classList.remove("active")}else{this.textContent="AUTO: ON";this.classList.add("active");triggerRoll();scheduleAuto()}};
document.getElementById("heavBtn").onclick=()=>{if(state.heavenlyPotions>0){state.heavenlyActive=!state.heavenlyActive;if(state.heavenlyActive)state.cosmicActive=false;saveGame(true);updateHUD()}};
document.getElementById("cosmBtn").onclick=()=>{if((state.cosmicPotions||0)>0){state.cosmicActive=!state.cosmicActive;if(state.cosmicActive)state.heavenlyActive=false;saveGame(true);updateHUD()}};
updateHUD();