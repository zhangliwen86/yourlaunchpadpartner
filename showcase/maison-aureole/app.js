'use strict';
const partFiles=['case','plate','bridges','dial','hands','crystal'];
const gearSpecs=[[-.62,.72,.56,'gear-large',22,'normal'],[.35,.75,.43,'gear-small',14.7,'reverse'],[.58,-.05,.40,'gear-small',14.7,'normal'],[0,-.69,.40,'gear-small',14.7,'reverse'],[-.66,-.22,.36,'gear-small',14.7,'normal'],[.99,-.54,.24,'gear-small',10,'reverse']];
function sprite(x,y,r,name,animation,duration=12,direction='normal'){
 const left=(x/5.6+.5)*100,top=(.5-(y*.882+.045)/5.6)*100,width=(r*2.06/.92/5.6)*100;
 return `<span class="sprite" style="left:${left}%;top:${top}%;width:${width}%"><img alt="" draggable="false" class="${animation}" style="--duration:${duration}s;--dir:${direction}" src="parts/${name}.webp"></span>`;
}
function photo(i){
 const extra=i===1?gearSpecs.map(g=>sprite(g[0],g[1],g[2],g[3],'spin',g[4],g[5])).join(''):i===2?sprite(.1,-.36,.52,'balance','balance'):i===4?'<span class="seconds-plane"><span class="seconds-needle"></span></span>':i===5?'<span class="sapphire"></span>':i===3?'<span class="dial-signature">MAISON<br>AURÉOLE</span>':'';
 return `<div class="part-render" role="img" aria-label="${names[i][0]}"><img class="part-photo metal-photo" alt="" draggable="false" src="parts/${partFiles[i]}.webp">${extra}</div>`;
}
const names=[
['Case & crown','The exterior','A protective shell and the crown used to wind and set the watch. The exterior frames the movement and keeps its components together.'],
['Mainplate & gear train','Energy transmission','A network of interlocking wheels passes energy through the movement. The different wheel sizes create different rotational speeds.'],
['Bridges & balance','The beating heart','Bridges support the wheel pivots. The balance wheel oscillates to regulate the release of energy; jewel bearings reduce friction.'],
['Openworked dial','A window into time','The skeleton dial leaves space to see the movement while the outer chapter ring provides the time markings.'],
['Hand assembly','Time indication','The hour, minute and seconds hands translate movement into a readable display.'],
['Sapphire crystal','The final layer','The transparent crystal protects the dial and hands while preserving the view of the openworked movement.']
];
const layersDOM=Array.from(document.querySelectorAll('.layer'));
layersDOM.forEach((l,i)=>l.innerHTML=photo(i));
const watch=document.querySelector('#watch'),slider=document.querySelector('#explode'),percent=document.querySelector('#percent'),parts=document.querySelector('#parts');
let selected=-1,paused=false,alt=false,isolated=false;
function render(){const v=Number(slider.value);const f=v/100;watch.classList.toggle('exploded',v>8&&!isolated);watch.classList.toggle('isolated',isolated);watch.classList.toggle('alt',alt);watch.classList.toggle('paused',paused);const step=window.innerWidth<750?49:65;const depth=[7,3,0,-5,-8,-11];layersDOM.forEach((el,i)=>{const y=isolated?0:depth[i]-(i-2.5)*step*f;el.style.transform=`translateY(${y.toFixed(2)}px) translateZ(${i*1.5}px)`;el.classList.toggle('dimmed',!isolated&&selected>=0&&selected!==i&&v>30);el.classList.toggle('hidden-layer',isolated&&selected!==i);el.classList.toggle('focused',selected===i&&v>30)});percent.textContent=v+'%';document.querySelector('#stageCaption').textContent=isolated?'COMPONENT DETAIL':v===0?'ASSEMBLED VIEW':v===100?'FULLY EXPLODED VIEW':'MOVEMENT SEPARATION';document.querySelector('#motionLabel').textContent=paused?'MOVEMENT PAUSED':'MOVEMENT RUNNING';document.querySelector('#pause').textContent=paused?'Resume movement':'Pause movement';document.querySelector('#pause').setAttribute('aria-pressed',String(paused));document.querySelector('#rotate').setAttribute('aria-pressed',String(alt));document.querySelector('#isolate').disabled=selected<0;document.querySelector('#isolate').textContent=isolated?'Show all layers':'Isolate component';document.querySelector('#isolate').setAttribute('aria-pressed',String(isolated));document.querySelector('#assemble').classList.toggle('active',v===0);document.querySelector('#expand').classList.toggle('active',v===100)}
function choose(i){selected=i;slider.value=100;document.querySelector('#partTitle').textContent=names[i][0];document.querySelector('#partDesc').textContent=names[i][2];parts.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));render()}
names.forEach(([name,sub],i)=>{let b=document.createElement('button');b.className='part';b.type='button';b.setAttribute('aria-pressed','false');b.innerHTML=`<span class="index">0${i+1}</span><span><strong>${name}</strong><small>${sub}</small></span>`;b.addEventListener('click',()=>choose(i));parts.append(b)});
function clearSelection(){selected=-1;isolated=false;parts.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));document.querySelector('#partTitle').textContent='An architecture of precision.';document.querySelector('#partDesc').textContent='Select a component to inspect its role in the watch. The layers are shown in their conceptual assembly order.'}
slider.addEventListener('input',()=>{isolated=false;if(+slider.value<30)clearSelection();render()});
document.querySelector('#assemble').addEventListener('click',()=>{slider.value=0;clearSelection();render()});
document.querySelector('#expand').addEventListener('click',()=>{slider.value=100;clearSelection();render()});
document.querySelector('#pause').addEventListener('click',()=>{paused=!paused;render()});
document.querySelector('#isolate').addEventListener('click',()=>{if(selected>=0){isolated=!isolated;render()}});
document.querySelector('#rotate').addEventListener('click',()=>{alt=!alt;render()});
window.addEventListener('resize',render);
const finishes={rose:['#edc5a2','#b67849','#553929','#17191a','Imperial rose','Warm rose-gold · onyx leather','Rose gold'],platinum:['#e0e9eb','#849297','#333d43','#15202d','Moon platinum','Cool silver · midnight navy','Platinum tone'],gold:['#f5d9a0','#b18e45','#5b502a','#39291d','Antique gold','Champagne gold · rich tobacco','Champagne gold']};
const finishKeys=Object.keys(finishes);
const carousel=document.querySelector('#collectionCards');
let finishIndex=0;
finishKeys.forEach((key,i)=>{
 const b=document.createElement('button');b.type='button';b.className='collection-card';b.dataset.finish=key;
 b.setAttribute('aria-label','Select '+finishes[key][4]);
 b.innerHTML='<span class="collection-watch" aria-hidden="true">'+partFiles.map((_,j)=>'<span class="collection-layer" data-thumb-layer="'+j+'">'+photo(j)+'</span>').join('')+'</span><span class="collection-card-label">'+finishes[key][4]+'</span>';
 b.addEventListener('click',()=>selectFinish(i));carousel.append(b);
});
function selectFinish(i){
 finishIndex=(i+finishKeys.length)%finishKeys.length;
 const key=finishKeys[finishIndex],f=finishes[key];document.documentElement.dataset.finish=key;
 ['--metal1','--metal2','--metal3','--strap'].forEach((k,i)=>document.documentElement.style.setProperty(k,f[i]));
 document.querySelectorAll('.finish').forEach(c=>{const active=c.dataset.finish===key;c.classList.toggle('selected',active);c.setAttribute('aria-pressed',String(active))});
 [...carousel.children].forEach((c,j)=>{const r=(j-finishIndex+finishKeys.length)%finishKeys.length;const pos=r===0?'center':r===1?'right':'left';c.dataset.position=pos;c.setAttribute('aria-pressed',String(r===0))});
 document.querySelector('#finishLabel').textContent='Selected: '+f[4];
 document.querySelector('#collectionCounter').textContent=String(finishIndex+1).padStart(2,'0')+' / 03';
 document.querySelector('#collectionName').textContent=f[4];document.querySelector('#movementFinish').textContent=f[4];
 document.querySelector('#collectionDesc').textContent=f[5];
 document.querySelector('#caseFinish').textContent=f[6];
}
document.querySelectorAll('.finish').forEach(b=>b.addEventListener('click',()=>selectFinish(finishKeys.indexOf(b.dataset.finish))));
document.querySelector('#prevFinish').addEventListener('click',()=>selectFinish(finishIndex-1));
document.querySelector('#nextFinish').addEventListener('click',()=>selectFinish(finishIndex+1));
carousel.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selectFinish(finishIndex+(e.key==='ArrowRight'?1:-1));carousel.children[finishIndex].focus()}});
selectFinish(0);
const collectionView=document.querySelector('#collectionView'),movementView=document.querySelector('#movementView');
const collectionTab=document.querySelector('#viewCollection'),movementTab=document.querySelector('#viewMovement');
function showHeroView(view,{focus=false,scroll=false,explode=false}={}){
 const showMovement=view==='movement';
 collectionView.hidden=showMovement;movementView.hidden=!showMovement;
 collectionTab.setAttribute('aria-pressed',String(!showMovement));
 movementTab.setAttribute('aria-pressed',String(showMovement));
 document.querySelector('.hero-unified').classList.toggle('movement-active',showMovement);
 if(showMovement){if(explode){clearSelection();slider.value=100}render()}
 if(scroll)document.querySelector('.hero-unified').scrollIntoView({block:'start',behavior:'smooth'});
 if(focus)(showMovement?movementTab:collectionTab).focus({preventScroll:true});
}
collectionTab.addEventListener('click',()=>showHeroView('collection'));
movementTab.addEventListener('click',()=>showHeroView('movement'));
document.querySelector('#openMovement').addEventListener('click',()=>showHeroView('movement',{focus:true,scroll:true}));
document.querySelectorAll('[data-hero-view]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();showHeroView(a.dataset.heroView,{scroll:true})}));
if(location.hash==='#movement')showHeroView('movement');

if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)paused=true;
render();
