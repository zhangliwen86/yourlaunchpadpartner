"use strict";
const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
const paints={
 nero:{name:"Nero Titanio",file:"hero.webp",description:"Midnight titanium. A quiet intensity, accented in champagne gold."},
 rosso:{name:"Rosso Vino",file:"red.webp",description:"Deep metallic wine red. Unrestrained passion, with a finish that catches the light."},
 platino:{name:"Platino",file:"silver.webp",description:"Liquid platinum. Sculpted surfaces revealed in every reflection."}
};
const trims={cognac:{name:"Cognac saddle",file:"cockpit.webp"},black:{name:"Nero leather",file:"blackcockpit.webp"}};
let paint="nero",trim="cognac",view="exterior",imageSeq=0;
function showConfig(){
 const info=paints[paint],inside=trims[trim],src="assets/"+(view==="exterior"?info.file:inside.file);
 $("finishTitle").textContent=info.name;$("finishDescription").textContent=info.description;
 $("buildSummary").textContent="Aureus V12 · "+info.name+" · "+inside.name;
 $("imageTag").textContent=(view==="exterior"?info.name:inside.name).toUpperCase();
 const seq=++imageSeq;const im=new Image();im.src=src;const change=()=>{if(seq===imageSeq){$("configImage").src=src;$("configImage").alt=(view==="exterior"?info.name+" exterior":inside.name+" cockpit")+" design preview";$("configImage").classList.remove("fading")}};
 if($("configImage").getAttribute("src")===src){change();return}
 $("configImage").classList.add("fading");im.onload=()=>setTimeout(change,reduce?0:180);im.onerror=()=>{$("configImage").classList.remove("fading")};if(im.complete&&im.naturalWidth)change();
}
function choose(nodes,element){nodes.forEach(b=>{b.classList.toggle("selected",b===element);b.setAttribute("aria-pressed",String(b===element))})}
function viewSelect(v){view=v;all(".tab").forEach(b=>{b.classList.toggle("active",b.dataset.view===v);b.setAttribute("aria-pressed",String(b.dataset.view===v))});showConfig()}
all("[data-paint]").forEach(b=>b.onclick=()=>{paint=b.dataset.paint;choose(all("[data-paint]"),b);viewSelect("exterior")});
all("[data-trim]").forEach(b=>b.onclick=()=>{trim=b.dataset.trim;choose(all("[data-trim]"),b);viewSelect("interior")});
all("[data-view]").forEach(b=>b.onclick=()=>viewSelect(b.dataset.view));
$("downloadSpec").onclick=()=>{const blob=new Blob(["VORTICE / AUREUS V12\nFictional concept specification\n\nExterior: "+paints[paint].name+"\nCockpit: "+trims[trim].name+"\nHybrid target output: 1,050 hp\nEngine: 6.5 L naturally aspirated V12 hybrid\nRedline: 9,000 rpm\n\nIllustrative design only. Not an order or real vehicle.\n"],{type:"text/plain;charset=utf-8"});const link=document.createElement("a");link.href=URL.createObjectURL(blob);link.download="VORTICE-AUREUS-V12.txt";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)};
const navToggle=document.querySelector(".nav-toggle");navToggle.onclick=()=>{const open=$("nav").classList.toggle("open");navToggle.setAttribute("aria-expanded",String(open))};all("nav a").forEach(a=>a.onclick=()=>{$("nav").classList.remove("open");navToggle.setAttribute("aria-expanded","false")});
// Engine: original, non-musical synthesized exhaust. V12 4-stroke = 6 firings per revolution.
// Independent exhaust banks, intake harmonic waveform, filtered broadband turbulence, lower mechanical vibration.
class EngineAudio{
 constructor(){this.ctx=null;this.on=false;this.vol=.35;this.muted=false;this.mode="strada";}
 async initialize(){
  if(this.ctx){await this.ctx.resume();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error("Web Audio unavailable");
  this.ctx=new AC();const c=this.ctx;
  this.master=c.createGain();this.master.gain.value=0;
  this.comp=c.createDynamicsCompressor();this.comp.threshold.value=-20;this.comp.knee.value=18;this.comp.ratio.value=4;this.comp.attack.value=.008;this.comp.release.value=.14;this.master.connect(this.comp).connect(c.destination);
  this.bus=c.createGain();this.bus.gain.value=0;this.low=c.createBiquadFilter();this.low.type="lowpass";this.low.frequency.value=700;this.low.Q.value=.55;this.bus.connect(this.low).connect(this.master);
  const real=new Float32Array(32),imag=new Float32Array(32);for(let i=1;i<32;i++){real[i]=Math.cos(i*.38)*Math.exp(-i/10)/Math.pow(i,.55);imag[i]=Math.sin(i*.38)*Math.exp(-i/10)/Math.pow(i,.55)}
  const wave=c.createPeriodicWave(real,imag);
  this.banks=[-1,1].map((dir,i)=>{const o=c.createOscillator(),g=c.createGain(),filter=c.createBiquadFilter();o.setPeriodicWave(wave);o.frequency.value=100;filter.type="peaking";filter.frequency.value=i?360:180;filter.Q.value=1.3;filter.gain.value=5;g.gain.value=.11;const p=typeof c.createStereoPanner==="function"?c.createStereoPanner():null;o.connect(filter).connect(g);if(p){p.pan.value=.22*dir;g.connect(p).connect(this.bus)}else g.connect(this.bus);o.start();return {o,g,dir,filter}});
  this.sub=c.createOscillator();this.sub.type="triangle";this.subG=c.createGain();this.subG.gain.value=.12;this.sub.connect(this.subG).connect(this.bus);this.sub.start();
  this.noise=c.createBufferSource();const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate);let b=0;for(let i=0;i<n.length;i++){b=.83*b+.17*(Math.random()*2-1);n.getChannelData(0)[i]=b*2.6}this.noise.buffer=n;this.noise.loop=true;this.noiseFilter=c.createBiquadFilter();this.noiseFilter.type="bandpass";this.noiseFilter.Q.value=.8;this.noiseG=c.createGain();this.noiseG.gain.value=.015;this.noise.connect(this.noiseFilter).connect(this.noiseG).connect(this.bus);this.noise.start();
  await c.resume();
  try{
    const res=await fetch("assets/exhaust-loop.wav");if(!res.ok)throw Error("loop unavailable");
    const buf=await c.decodeAudioData(await res.arrayBuffer());this.exhaust=c.createBufferSource();this.exhaust.buffer=buf;this.exhaust.loop=true;
    this.exhaustG=c.createGain();this.exhaustG.gain.value=.22;this.exhaust.connect(this.exhaustG).connect(this.bus);this.exhaust.start();
  }catch{}
 }
 async start(){await this.initialize();this.on=true;this.updateGain();this.bus.gain.setTargetAtTime(.88,this.ctx.currentTime,.08)}
 stop(){this.on=false;if(this.ctx)this.bus.gain.setTargetAtTime(0,this.ctx.currentTime,.12)}
 updateGain(){if(this.ctx)this.master.gain.setTargetAtTime(this.on&&!this.muted?this.vol*.65:0,this.ctx.currentTime,.045)}
 setMode(m){this.mode=m}
 set(rpm,throttle,t){
  if(!this.ctx)return;const c=this.ctx,now=c.currentTime,r=clamp(rpm,250,9200),f=r/10;
  const wide=this.mode==="pista"?1.3:this.mode==="corsa"?1.13:1;
  const vibrato=1+Math.sin(t*19)*.006+Math.sin(t*43)*.003; 
  this.banks.forEach(({o,g,dir,filter})=>{o.frequency.setTargetAtTime(f*vibrato*(1+dir*.0028),now,.025);g.gain.setTargetAtTime((.055+throttle*.105)*wide,now,.05);filter.frequency.setTargetAtTime(clamp(f*(dir===-1?1.7:3.1),100,2200),now,.05)});
  this.sub.frequency.setTargetAtTime(r/60*vibrato,now,.035);this.subG.gain.setTargetAtTime((.11+.075*throttle)*(1-.25*(r/9000)),now,.05);
  this.noiseFilter.frequency.setTargetAtTime(190+r*.20,now,.07);this.noiseG.gain.setTargetAtTime((.015+.12*throttle)*wide,now,.07);
  this.low.frequency.setTargetAtTime(clamp(490+r*.36+throttle*2000*wide,650,6400),now,.06);
  if(this.exhaust){this.exhaust.playbackRate.setTargetAtTime(clamp(Math.pow(r/950,.72),.55,4.6),now,.045);this.exhaustG.gain.setTargetAtTime((.17+.25*throttle)*wide,now,.06)}
 }
}
const engine=new EngineAudio();let engineOn=false,audioPending=false,mode="strada",labRpm=0,labTarget=0,hold=false,crankUntil=0,labThrottle=0;
const modeDesc={strada:"Strada: smooth response and a subdued exhaust note.",corsa:"Corsa: sharper response with a fuller exhaust note.",pista:"Pista: the sharpest simulated throttle response and exhaust."};
all("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;all(".mode").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",String(x===b))});engine.setMode(mode);$("modeHint").textContent=modeDesc[mode];updateEngineUI()});
const ticks=$("tickMarks"),svgNS="http://www.w3.org/2000/svg";
for(let i=0;i<=18;i++){const a=(-116+i/18*232)*Math.PI/180;const r1=141,r2=i%2===0?127:135;const l=document.createElementNS(svgNS,"line");l.setAttribute("x1",210+Math.sin(a)*r1);l.setAttribute("y1",157-Math.cos(a)*r1);l.setAttribute("x2",210+Math.sin(a)*r2);l.setAttribute("y2",157-Math.cos(a)*r2);l.setAttribute("stroke",i>=16?"#d5483b":"#8a7d6a");l.setAttribute("stroke-width",i%2===0?2:1);ticks.appendChild(l);if(i%2===0){const tx=document.createElementNS(svgNS,"text");tx.textContent=String(i/2);tx.setAttribute("x",210+Math.sin(a)*112);tx.setAttribute("y",161-Math.cos(a)*112);tx.setAttribute("text-anchor","middle");tx.setAttribute("font-size","11");tx.setAttribute("fill",i>=16?"#d96e60":"#b5a48e");ticks.appendChild(tx)}}
function updateEngineUI(){let btn=$("ignite");btn.setAttribute("aria-pressed",String(engineOn));btn.innerHTML='<span class="power-icon">⏻</span> '+(engineOn?"Stop engine":"Start engine");$("throttle").disabled=!engineOn;$("holdRev").disabled=!engineOn;btn.disabled=audioPending;$("engineStatus").textContent=engineOn?"Engine running · "+mode.toUpperCase():"Engine off. Press Start engine to activate sound."}
async function activateLab(){if(audioPending)return;audioPending=true;updateEngineUI();try{if(drive.active)pauseDrive();engine.setMode(mode);await engine.start();engineOn=true;crankUntil=performance.now()+650;labRpm=300;$("engineStatus").textContent="Engine starting…"}catch(e){engineOn=false;$("engineStatus").textContent="Audio could not start in this browser."}audioPending=false;updateEngineUI()}
function deactivateLab(){engineOn=false;hold=false;labThrottle=0;$("throttle").value=0;$("throttleValue").textContent="0%";engine.stop();updateEngineUI()}
$("ignite").onclick=()=>engineOn?deactivateLab():activateLab();$("heroIgnite").addEventListener("click",()=>{if(!engineOn)activateLab()});
$("throttle").addEventListener("input",()=>{labThrottle=+$("throttle").value/100;$("throttleValue").textContent=$("throttle").value+"%"});
function pressAndHold(el,fn){let held=false;const release=()=>{if(held){held=false;fn(false)}};el.addEventListener("pointerdown",e=>{if(el.disabled)return;e.preventDefault();held=true;try{el.setPointerCapture(e.pointerId)}catch{}fn(true)});["pointerup","pointercancel","lostpointercapture"].forEach(a=>el.addEventListener(a,release));el.addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="Enter")&&!e.repeat&&!el.disabled){e.preventDefault();held=true;fn(true)}});el.addEventListener("keyup",e=>{if(e.code==="Space"||e.code==="Enter"){e.preventDefault();release()}});el.addEventListener("blur",release)}
pressAndHold($("holdRev"),v=>{hold=v;$("throttleValue").textContent=v?"100%":$("throttle").value+"%"});
$("volume").oninput=()=>{engine.vol=+$("volume").value/100;$("volumeValue").textContent=$("volume").value+"%";engine.updateGain();if(video)video.volume=clamp(engine.vol*.8,0,1)};
$("mute").onclick=()=>{engine.muted=!engine.muted;$("mute").textContent=engine.muted?"Unmute":"Mute";$("mute").setAttribute("aria-pressed",String(engine.muted));engine.updateGain()};
// Driver simulation: speed figures are generated, not vehicle telemetry; generated scenery is not real video.
const drive={active:false,paused:false,sound:false,speed:0,gear:0,rpm:0,gas:false,brake:false,progress:0,shiftAt:0,elapsed:0};
const video=$("driveVideo");
function playVisual(){if(video){video.muted=!drive.sound;video.volume=clamp(engine.vol*.8,0,1);video.play().catch(()=>{$("driveBadge").textContent="TAP RESUME TO PLAY"})}}
function stopVisual(){if(video)video.pause()}
function setDriveMode(){if(engineOn)deactivateLab();engine.setMode("pista");}
$("startLap").onclick=()=>{setDriveMode();drive.active=true;drive.paused=false;$("driveBadge").textContent="AI POV · SIMULATED TELEMETRY";drive.speed=65;drive.gear=2;drive.rpm=3600;drive.progress=0;drive.elapsed=0;drive.gas=false;drive.brake=false;$("driveCover").hidden=true;$("driveControls").hidden=false;$("pauseLap").textContent="Pause";$("pauseLap").disabled=false;if(video){video.currentTime=0;video.playbackRate=.8}playVisual();$("driveControls").scrollIntoView({block:"nearest",behavior:reduce?"instant":"smooth"})};
function pauseDrive(){drive.paused=true;drive.gas=false;drive.brake=false;stopVisual();$("pauseLap").textContent="Resume";engine.stop()}
$("pauseLap").onclick=async()=>{if(!drive.active||drive.progress>=1)return;if(!drive.paused){pauseDrive();return}drive.paused=false;$("pauseLap").textContent="Pause";playVisual()};
$("restartLap").onclick=()=>{$("driveBadge").textContent="AI POV · SIMULATED TELEMETRY";drive.speed=65;drive.gear=2;drive.rpm=3600;drive.progress=0;drive.elapsed=0;drive.gas=false;drive.brake=false;$("pauseLap").disabled=false;if(video)video.currentTime=0;if(drive.paused){drive.paused=false;$("pauseLap").textContent="Pause";playVisual();}};
$("driveSound").onclick=()=>{drive.sound=!drive.sound;video.muted=!drive.sound;video.volume=clamp(engine.vol*.8,0,1);$("driveSound").textContent=drive.sound?"Sound on":"Sound off";$("driveSound").setAttribute("aria-pressed",String(drive.sound));if(drive.active&&!drive.paused)video.play().catch(()=>{})};
pressAndHold($("gas"),v=>drive.gas=v);pressAndHold($("brake"),v=>drive.brake=v);
window.addEventListener("keydown",e=>{if(!drive.active||drive.paused||drive.progress>=1||/INPUT|TEXTAREA/.test(document.activeElement?.tagName))return;if(e.code==="ArrowUp"||e.code==="ArrowDown"){e.preventDefault();drive[e.code==="ArrowUp"?"gas":"brake"]=true}});
window.addEventListener("keyup",e=>{if(e.code==="ArrowUp")drive.gas=false;if(e.code==="ArrowDown")drive.brake=false});
window.addEventListener("blur",()=>{drive.gas=drive.brake=false;hold=false});
$("fullscreen").onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $("driveStage").requestFullscreen()}catch{}};if(!$("driveStage").requestFullscreen)$("fullscreen").hidden=true;
video?.addEventListener("error",()=>{$("driveBadge").textContent="VIDEO UNAVAILABLE";video.style.display="none"});
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(engineOn)deactivateLab();if(drive.active)pauseDrive()}});
let last=performance.now();
function tick(now){const dt=clamp((now-last)/1000,0,.05);last=now;const t=now/1000;
 if(engineOn){const throttle=hold?1:labThrottle;const base=now<crankUntil?400+(650-(crankUntil-now))*1.9:950;labTarget=base+8050*Math.pow(throttle,0.78);labRpm+=(labTarget-labRpm)*Math.min(1,dt*(mode==="pista"?5.5:mode==="corsa"?4.4:3.3));engine.set(labRpm,throttle,t)}
 else labRpm=Math.max(0,labRpm-dt*5500);
 $("rpmNumber").textContent=Math.round(labRpm/10)*10;$("needle").setAttribute("transform","rotate("+(-116+clamp(labRpm/9000,0,1)*232)+" 210 157)");$("tachArc").setAttribute("stroke-dasharray",clamp(labRpm/9000,0,1)*100+" 100");
 if(drive.active&&!drive.paused&&drive.progress<1){drive.elapsed+=dt;const gas=drive.gas?1:.23;drive.speed=clamp(drive.speed+dt*(drive.brake?-53:gas*36-3-drive.speed*.045),0,235);let gear=clamp(Math.floor(drive.speed/37)+1,1,7);if(gear!==drive.gear){drive.shiftAt=now;drive.gear=gear};let target=clamp(1100+(drive.speed-(drive.gear-1)*37)*185+(drive.gas?1400:400),950,9000);if(now-drive.shiftAt<250)target*=.64;drive.rpm+=(target-drive.rpm)*Math.min(1,dt*7);drive.progress=clamp(drive.progress+dt*(drive.speed/235)*.075,0,1);
 if(!reduce&&!video){const shift=Math.sin(t*1.1)*Math.min(drive.speed/100,1)*.55;const scale=1+drive.speed*.00027+.012*Math.sin(t*.8);$("driveVisual").style.transform="translate("+shift+"%, "+(Math.sin(t*2.3)*drive.speed*.0009)+"%) scale("+scale+")"} 
 if(video){video.playbackRate=clamp(.65+drive.speed/180,.65,1.65);if(Number.isFinite(video.duration)&&video.duration>0)drive.progress=clamp(video.currentTime/video.duration,0,1);if(video.ended)drive.progress=1}
 
 if(drive.progress>=1){pauseDrive();drive.speed=0;drive.gear=0;drive.rpm=0;$("driveBadge").textContent="FILM COMPLETE";$("pauseLap").textContent="Film complete";$("pauseLap").disabled=true;}
 }
 $("speed").textContent=Math.round(drive.speed);$("gear").textContent=drive.gear||"N";$("lapRpm").textContent=Math.round(drive.rpm/10)*10+" RPM";$("lapRpmBar").style.width=clamp(drive.rpm/9000*100,0,100)+"%";$("lapProgress").textContent=Math.round(drive.progress*100)+"% of demonstration";
 requestAnimationFrame(tick)
}
updateEngineUI();requestAnimationFrame(tick);
