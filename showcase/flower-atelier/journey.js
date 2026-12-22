(function(){
 const $=id=>document.getElementById(id),journey=$('journey'),stage=$('scene'),next=$('journeyNext'),nav=[...journey.querySelectorAll('[data-scene]')],photos=[0,1,2,3].map(i=>$('photo'+i)),mq=matchMedia('(prefers-reduced-motion: reduce)');
 const copy=[
 {chapter:'01 · Where it begins',eyebrow:'From garden to bouquet',title:'Every bloom<br>begins here.',text:'Morning light, petals still wet with dew. Follow a freshly gathered blossom from the garden to the bouquet that will be yours.',action:'Follow the flowers',hint:'Scroll to follow the journey'},
 {chapter:'02 · The storefront',eyebrow:'From the garden to the city',title:'Gathered with<br>care.',text:'Our story carries the blooms from their beds to a little corner of the city. Come inside the Flower Atelier.',action:'Step inside',hint:'Scroll to enter the atelier'},
 {chapter:'03 · Step inside',eyebrow:'Welcome to the atelier',title:'A room full<br>of possibilities.',text:'Rose petals, soft hydrangeas and the scent of fresh greenery. Explore our little flower sanctuary.',action:'Visit the flower bar',hint:'Scroll to the flower bar'},
 {chapter:'04 · The flower bar',eyebrow:'Chosen with care',title:'Pick the flowers<br>you love.',text:'Begin with one stem or discover a composition. Make your arrangement as personal as the occasion.',action:'Make your bouquet',hint:'Keep scrolling to open the studio'},
 {chapter:'05 · The bouquet studio',eyebrow:'A little piece of you',title:'Make something<br>beautiful.',text:'Every stem adds colour and texture. Choose the wrapping and see your bouquet come to life.',action:'Open bouquet studio',hint:'Your workbench is ready'}
 ];
 const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const anchors=[0,.31,.55,.79,.97],thresholds=[.22,.46,.70,.92],starts=[0,.10,.34,.58];
 let active=0,last=-1,manual=0,opened=false,scheduled=false,visual=0,target=0,lastTime=null,direction=1,textOpacity=1,alphas=[1,0,0,0];
 function readProgress(){
  const r=journey.getBoundingClientRect();
  return clamp(-r.top/Math.max(1,r.height-stage.getBoundingClientRect().height));
 }
 function render(p,dt=16,instant=false){
  const reduced=mq.matches, snap=reduced||instant;
  active=reduced?manual:thresholds.filter(t=>p>=t).length;
  const photoIndex=Math.min(active,3),photoEase=1-Math.exp(-dt/155);
  let animating=false;
  // Timed cross-dissolves finish even if the wheel stops exactly at a
  // chapter edge. Keeping completed lower layers opaque avoids black flashes.
  photos.forEach((img,i)=>{
   const goal=i<=photoIndex?1:0,delta=goal-alphas[i];
   alphas[i]=snap||Math.abs(delta)<.003?goal:alphas[i]+delta*photoEase;
   if(alphas[i]!==goal)animating=true;
   img.style.opacity=alphas[i].toFixed(4);
   const movement=clamp((p-starts[i])/.43);
   const zoom=reduced?1:1.015+.135*smooth(movement);
   img.style.transform='translate3d(0,0,0) scale('+zoom.toFixed(5)+')';
  });
  // Fade out, replace only when nearly invisible, then fade in. Never leave
  // a headline ghosted or invisible at a stationary scroll position.
  const out=last!==active && last>=0;
  if(snap||last<0){textOpacity=1;last=-1;}
  else if(out){textOpacity=Math.max(0,textOpacity-dt/145);}
  else{textOpacity=Math.min(1,textOpacity+dt/245);}
  if(last!==active&&(snap||last<0||textOpacity===0)){
   last=active;let c=copy[active];$('chapter').textContent=c.chapter;$('eyebrow').textContent=c.eyebrow;$('sceneTitle').innerHTML=c.title;$('sceneText').textContent=c.text;next.textContent=c.action;$('scrollHint').textContent=c.hint;nav.forEach((b,i)=>i===active?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
  }
  if(out||textOpacity<1)animating=true;
  const f=smooth(textOpacity);
  const sign=out?-1:1;
  stage.style.setProperty('--text-opacity',f.toFixed(4));
  stage.style.setProperty('--text-shift',(sign*direction*(1-f)*13).toFixed(2)+'px');
  stage.style.setProperty('--chapter-opacity',f.toFixed(4));
  stage.style.setProperty('--progress',(p*100).toFixed(2)+'%');
  if(active<4)opened=false;else if(!opened){opened=true;openStudio()}
  return animating;
 }
 function frame(now){
  scheduled=false;
  if(mq.matches){lastTime=null;render(anchors[manual],16,true);return}
  let dt=lastTime===null?16:Math.min(50,Math.max(1,now-lastTime));lastTime=now;
  const delta=target-visual;
  if(Math.abs(delta)>.0008)direction=delta<0?-1:1;
  // Frame-rate independent damping: touch, wheel, and trackpad keep their
  // native scrolling; the cinematic camera catches up softly.
  visual=Math.abs(delta)<.0008?target:visual+delta*(1-Math.exp(-dt/110));
  const animating=render(visual,dt);
  if(visual!==target||animating){scheduled=true;requestAnimationFrame(frame)}else lastTime=null;
 }
 function onScroll(){if(mq.matches)return;target=readProgress();if(!scheduled){scheduled=true;lastTime=null;requestAnimationFrame(frame)}}
 function navigate(i){if(i>=5){openStudio();return}if(mq.matches){manual=i;render(anchors[i],16,true);return}let r=journey.getBoundingClientRect(),total=Math.max(1,r.height-stage.getBoundingClientRect().height);window.scrollTo({top:window.scrollY+r.top+total*anchors[i],behavior:'smooth'})}
 window.addEventListener('scroll',onScroll,{passive:true});
 window.addEventListener('resize',onScroll);
 mq.addEventListener?.('change',()=>{manual=active;if(mq.matches)render(anchors[manual],16,true);else{target=readProgress();visual=target;render(visual,16,true)}});
 next.addEventListener('click',()=>navigate(active+1));nav.forEach(b=>b.addEventListener('click',()=>navigate(Number(b.dataset.scene))));
 target=visual=readProgress();render(mq.matches?anchors[manual]:visual,16,true);
})();
