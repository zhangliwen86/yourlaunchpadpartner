'use strict';
const flowers=[
 {id:'peony',name:'Blush peony',price:650,kind:'focal',color:'#dba6ae'},
 {id:'rose',name:'Ivory rose',price:500,kind:'focal',color:'#efe0c4'},
 {id:'hydrangea',name:'Blue hydrangea',price:700,kind:'focal',color:'#93acd0'},
 {id:'ranunculus',name:'Velvet ranunculus',price:550,kind:'focal',color:'#881e47'},
 {id:'gypsophila',name:"Baby’s breath",price:300,kind:'fill',color:'#fff2de'},
 {id:'eucalyptus',name:'Eucalyptus',price:250,kind:'fill',color:'#799382'}
];
const wrapping=[
 {id:'bare',name:'Bare stems',price:0,c:'#e5dfd2',d:'#cbbca5'},
 {id:'ivory',name:'Ivory paper',price:400,c:'#f6e6cb',d:'#d9bd9e'},
 {id:'blush',name:'Blush paper',price:400,c:'#eac3c5',d:'#bd8f9a'},
 {id:'plum',name:'Plum paper',price:500,c:'#98677b',d:'#613d55'}
];
const blends=[
 {id:'custom',name:'Your own bouquet',description:'Start from one stem',theme:'ivory',colors:[],ids:[],wrap:'bare'},
 {id:'blush',name:'Blush & ivory',description:'Soft, romantic blooms',theme:'blush',colors:['#dda5af','#f5e4c6','#e7bec4','#839581'],ids:['peony','rose','peony','rose','gypsophila','eucalyptus','peony'],wrap:'ivory'},
 {id:'blue',name:'Blue hour',description:'Calm, cool tones',theme:'blue',colors:['#93afd0','#eddfc5','#a3b4c8','#809b89'],ids:['hydrangea','rose','hydrangea','rose','gypsophila','eucalyptus'],wrap:'ivory'},
 {id:'velvet',name:'Velvet evening',description:'Deep, dramatic colour',theme:'velvet',colors:['#881e47','#dba6ae','#e9dbc5','#748e7b'],ids:['ranunculus','rose','ranunculus','peony','ranunculus','eucalyptus','gypsophila'],wrap:'plum'}
];
const MAX=15, $=id=>document.getElementById(id), lookup=id=>flowers.find(f=>f.id===id), getWrap=id=>wrapping.find(w=>w.id===id), money=c=>'S$'+(c/100).toFixed(2);
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let stems=[], counter=0, blend='custom', wrap='bare', bag=[], success=false;
function quantity(id){return stems.filter(s=>s.id===id).length}
function total(st=stems,w=wrap){return st.reduce((n,s)=>n+(lookup(s.id)?.price||0),0)+(st.length?(getWrap(w)?.price||0):0)}
function summary(st=stems){return flowers.map(f=>{const n=st.filter(s=>s.id===f.id).length;return n?n+' × '+f.name:''}).filter(Boolean).join(' · ')}
function theme(){if(stems.some(s=>s.id==='hydrangea')&&quantity('hydrangea')>=Math.max(quantity('peony'),quantity('ranunculus')))return 'blue';if(quantity('ranunculus')>quantity('peony'))return 'velvet';if(quantity('peony'))return 'blush';return 'ivory'}
function setBlend(id){const b=blends.find(x=>x.id===id);if(!b)return;blend=id;wrap=b.wrap;stems=b.ids.map(id=>({id,uid:++counter}));render(true)}
function addStem(id){if(!lookup(id)||stems.length>=MAX)return;stems.push({id,uid:++counter});blend='custom';render(true);$('flowers').querySelector('[data-add="'+id+'"]')?.focus({preventScroll:true})}
function removeStem(id){const n=stems.map(x=>x.id).lastIndexOf(id);if(n<0)return;stems.splice(n,1);blend='custom';if(!stems.length)wrap='bare';render(false);$('flowers').querySelector('[data-rem="'+id+'"]:not([disabled])')?.focus({preventScroll:true})}
function chooseWrap(id){if(!getWrap(id)||!stems.length&&id!=='bare')return;wrap=id;render(false);$('wraps').querySelector('[data-wrap="'+id+'"]')?.focus({preventScroll:true})}
function renderBlends(){
 $('blends').innerHTML=blends.map(b=>'<button class="blend" data-blend="'+b.id+'" aria-pressed="'+(b.id===blend)+'">'+(b.colors.length?'<span class="color-dots" aria-hidden="true">'+b.colors.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>':'<span class="color-dots empty" aria-hidden="true">+</span>')+'<span><strong>'+b.name+'</strong><small>'+b.description+'</small></span></button>').join('');
}
function renderFlowers(){ $('flowers').innerHTML=flowers.map(f=>{const q=quantity(f.id);return '<div class="flower-tile'+(q?' has':'')+'"><img src="'+f.id+'.webp" alt="" loading="eager"><div class="flower-info"><strong>'+f.name+'</strong><small>'+money(f.price)+' / stem</small><div class="stepper"><button data-rem="'+f.id+'" aria-label="Remove '+f.name+'" '+(!q?'disabled':'')+'>−</button><output aria-label="'+f.name+' stems">'+q+'</output><button class="plus" data-add="'+f.id+'" aria-label="Add '+f.name+'" '+(stems.length>=MAX?'disabled':'')+'>+</button></div></div></div>'}).join('')}
function renderWrap(){ $('wraps').innerHTML=wrapping.map(w=>'<button class="wrap-option" data-wrap="'+w.id+'" aria-pressed="'+(w.id===wrap)+'" '+(!stems.length&&w.id!=='bare'?'disabled':'')+'><span class="swatch" style="--swatch:'+w.c+'"></span><strong>'+w.name+'</strong><small>'+(w.price?'+ '+money(w.price):'No charge')+'</small></button>').join('')}
// A hand-tied spiral: tall back stems, staggered shoulder stems and short foreground blooms.
const fan=[
 {x:-1,rot:-4,h:84,b:6,z:4},{x:-2,rot:-22,h:81,b:7,z:3},{x:2,rot:24,h:80,b:7,z:3},
 {x:-3,rot:-37,h:76,b:7,z:4},{x:4,rot:37,h:73,b:8,z:4},{x:1,rot:9,h:68,b:7,z:6},
 {x:-1,rot:-14,h:66,b:7,z:6},{x:0,rot:10,h:91,b:6,z:2},{x:2,rot:28,h:88,b:7,z:2},
 {x:-4,rot:-30,h:68,b:8,z:6},{x:3,rot:34,h:65,b:8,z:7},{x:-2,rot:-18,h:91,b:6,z:2},
 {x:0,rot:3,h:70,b:14,z:8},{x:-3,rot:-29,h:68,b:15,z:8},{x:3,rot:31,h:70,b:14,z:8}
];
const variants=new Set(['peony','rose','hydrangea','ranunculus']);
function renderArt(animate){
 const art=$('stemArt'), previous=new Set([...art.querySelectorAll('[data-stem]')].map(node=>node.dataset.stem)), occurrences={};
 // Spread different varieties across the bouquet instead of placing them in solid blocks.
 const byVariety=Object.fromEntries(flowers.map(f=>[f.id,stems.filter(st=>st.id===f.id)]));
 const arranged=Object.values(byVariety).flatMap(group=>group.map((st,j)=>({st,point:(j+.5)/group.length}))).sort((a,b)=>a.point-b.point||a.st.uid-b.st.uid).map(r=>r.st);
 art.innerHTML=arranged.map((s,i)=>{
   const f=lookup(s.id),p=fan[i],fill=f.kind==='fill',n=occurrences[s.id]=(occurrences[s.id]||0)+1;
   const option=1+((n+1)%3), src=variants.has(s.id)?s.id+'-'+option:s.id;
   const size=(s.id==='hydrangea'?0.95:s.id==='ranunculus'?0.94:s.id==='rose'?0.98:1);
   const h=(p.h*(stems.length>8?0.9:1)*size+(fill?7:0)).toFixed(1), z=fill?(i%2?1:3):p.z;
   return '<img src="'+src+'.webp" class="stem'+(animate&&!previous.has(String(s.uid))&&!reduced()?' new':'')+'" alt="" data-stem="'+s.uid+'" style="--x:'+p.x+'%;--angle:'+p.rot+'deg;--h:'+h+'%;--bottom:'+p.b+'%;--z:'+z+';--light:'+(z<=3?0.90:z<=6?0.97:1)+'">';
 }).join('');
 art.setAttribute('aria-label',stems.length?'Composed bouquet: '+summary():'Empty bouquet');
 $('empty').hidden=!!stems.length;
 const w=getWrap(wrap);
 $('wrapArt').classList.toggle('show',!!stems.length&&wrap!=='bare');
 $('wrapArt').style.setProperty('--wrap',w.c);$('wrapArt').style.setProperty('--wrap-dark',w.d);
 const width=Math.min(63,28+stems.length*2.5), height=Math.min(43,35+stems.length*.7);
 $('wrapArt').style.setProperty('--wrap-width',width+'%');
 $('wrapArt').style.setProperty('--wrap-height',height+'%');
 // All cut stems tuck beneath the photographed sleeve, instead of crossing its edges.
 // Restrict only the stem layer below the top paper folds. Bare stems stay unobstructed.
 if(stems.length&&wrap!=='bare'){
   const left=50-width/2, top=99-height, at=(x,y)=>(left+x*width).toFixed(2)+'% '+(top+y*height).toFixed(2)+'%';
   art.style.setProperty('clip-path','polygon(0 0, 100% 0, 100% '+(top+.10*height)+'%, '+at(.88,.28)+', '+at(.77,.48)+', '+at(.60,.66)+', '+at(.40,.66)+', '+at(.23,.48)+', '+at(.12,.28)+', 0 '+(top+.10*height)+'%)');
 }else art.style.setProperty('clip-path','none');
 if(wrap!=='bare')$('wrapImage').src='wrap-'+wrap+'.webp';
 $('stage').dataset.theme=theme();$('bouquetName').textContent=blends.find(b=>b.id===blend).name;
}
function renderTotals(){
 $('stemCount').textContent=stems.length+' stem'+(stems.length===1?'':'s');
 $('selectionSummary').textContent=summary()||'Choose a few blooms and make it yours.';
 $('stagePrice').textContent=$('total').textContent=money(total());
 $('totalDetail').textContent=stems.length+' stem'+(stems.length===1?'':'s')+(stems.length&&wrap!=='bare'?' · '+getWrap(wrap).name:'')+(stems.length===MAX?' · maximum reached':'');
 $('addBag').disabled=!stems.length;$('addBag').textContent=stems.length?'Add bouquet · '+money(total()):'Add to bag';
 $('bagCount').textContent=$('studioBagCount').textContent=bag.length;
}
function render(animate=false){renderBlends();renderFlowers();renderWrap();renderArt(animate);renderTotals()}
function openStudio(){if(!$('atelier').open)$('atelier').showModal()}
function cartRender(){
 if(success){$('cartBody').innerHTML='<div class="success"><div class="tick">✓</div><h3>Demo order received</h3><p>In a real shop, the florist would use your stem and wrapping choices to prepare the bouquet. Nothing was transmitted and no payment was taken.</p><button class="cta cart-action" id="backStudio">Back to the atelier</button></div>';return}
 if(!bag.length){$('cartBody').innerHTML='<p>Your bag is empty. Choose your blooms to make a bouquet.</p>';return}
 $('cartBody').innerHTML=bag.map((x,i)=>'<div class="cart-row"><div><strong>'+x.name+'</strong><p>'+summary(x.stems)+'</p><p>'+getWrap(x.wrap).name+'</p><button class="remove" data-remove="'+i+'">Remove</button></div><strong>'+money(total(x.stems,x.wrap))+'</strong></div>').join('')+'<div class="cart-total"><span>Total</span><span>'+money(bag.reduce((n,x)=>n+total(x.stems,x.wrap),0))+'</span></div><p class="smallprint">Simulated only. No customer data, real order or payment is collected.</p><button class="cta cart-action" id="sendOrder">Place demo order</button>';
}
function openCart(){success=false;cartRender();if(!$('cart').open)$('cart').showModal()}
$('flowers').addEventListener('click',e=>{let t=e.target.closest('[data-add],[data-rem]');if(!t)return;t.dataset.add?addStem(t.dataset.add):removeStem(t.dataset.rem)});
$('blends').addEventListener('click',e=>{let b=e.target.closest('[data-blend]');if(b){setBlend(b.dataset.blend);$('blends').querySelector('[data-blend="'+b.dataset.blend+'"]')?.focus({preventScroll:true})}});
$('wraps').addEventListener('click',e=>{let b=e.target.closest('[data-wrap]');if(b)chooseWrap(b.dataset.wrap)});
$('reset').onclick=()=>setBlend('custom');
$('addBag').onclick=()=>{if(!stems.length)return;bag.push({stems:stems.map(s=>({...s})),wrap,name:blends.find(b=>b.id===blend).name});renderTotals();openCart()};
$('headerBag').onclick=$('studioBag').onclick=openCart;
$('closeStudio').onclick=()=>$('atelier').close();$('closeCart').onclick=()=>$('cart').close();
$('cartBody').onclick=e=>{let b=e.target.closest('[data-remove]');if(b){bag.splice(Number(b.dataset.remove),1);cartRender();renderTotals()}else if(e.target.id==='sendOrder'&&bag.length){bag=[];success=true;cartRender();renderTotals()}else if(e.target.id==='backStudio')$('cart').close()};
if(document.querySelectorAll)document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openStudio()}));
render();
