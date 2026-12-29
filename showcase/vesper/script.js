'use strict';
document.documentElement.classList.add('js');
const layers=[
 [{name:'Bergamot',desc:'Bright citrus',color:'#caa45c',word:'Golden',phrase:'luminous citrus'},{name:'White tea',desc:'Cool & sheer',color:'#bac8a8',word:'Silver',phrase:'delicate white tea'},{name:'Pink pepper',desc:'Warm spice',color:'#cf7c7d',word:'Crimson',phrase:'sparkling pink pepper'}],
 [{name:'Rose',desc:'Velvet petals',color:'#c98387',word:'Reverie',phrase:'velvety rose petals'},{name:'Magnolia',desc:'Soft floral',color:'#f2dbb7',word:'Veil',phrase:'creamy magnolia'},{name:'Iris',desc:'Powdered silk',color:'#a99abb',word:'Nocturne',phrase:'powdery iris'}],
 [{name:'Amber',desc:'Resin & glow',color:'#b66e2a',word:'No. 01',phrase:'resinous amber warmth'},{name:'Sandalwood',desc:'Creamy wood',color:'#aa8a6e',word:'No. 02',phrase:'smooth sandalwood'},{name:'Oud',desc:'Deep & smoky',color:'#704543',word:'No. 03',phrase:'deep smoky oud'}]
];
const rates={30:88,50:128,100:198};const choices=[0,0,0];let size=50;
const $=id=>document.getElementById(id);
const lab=$('lab'), dialog=$('receipt');
function createOptions(){
 document.querySelectorAll('.options').forEach((group,i)=>{
  layers[i].forEach((note,j)=>{
   const b=document.createElement('button');b.type='button';b.className='option';b.setAttribute('aria-pressed',String(choices[i]===j));
   b.style.setProperty('--swatch',note.color);
   const sw=document.createElement('span');sw.className='swatch';sw.setAttribute('aria-hidden','true');
   const n=document.createElement('strong');n.textContent=note.name;const small=document.createElement('small');small.textContent=note.desc;b.append(sw,n,small);
   b.addEventListener('click',()=>{choices[i]=j;[...group.children].forEach((item,k)=>item.setAttribute('aria-pressed',String(k===j)));render(true);$('announce').textContent=note.name+' selected. Your signature is '+formula().name;});
   group.append(b);
  });
 });
}
function rgb(hex){return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))}
function color(a){return '#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('')}
function formula(){
 const selected=choices.map((c,i)=>layers[i][c]);
 const ordinary=selected[0].word+' '+selected[1].word;
 const custom=$('personalName').value.trim().replace(/\s+/g,' ');
 return {name:custom||ordinary, selected,base:choices[2],desc:selected[0].phrase.charAt(0).toUpperCase()+selected[0].phrase.slice(1)+', '+selected[1].phrase+' and '+selected[2].phrase+'.'};
}
function splitLabel(name){
 const words=name.toUpperCase().split(' ');if(words.length===1)return [words[0],''];
 const middle=Math.ceil(words.length/2);return [words.slice(0,middle).join(' '),words.slice(middle).join(' ')];
}
function render(animate=false){
 const s=formula(), notes=s.selected;
 const weights=[.26,.34,.4];const rgbMix=notes.map(x=>rgb(x.color));const mix=[0,1,2].map(channel=>rgbMix.reduce((sum,v,i)=>sum+v[channel]*weights[i],0));
 const fluid=color(mix), dark=color(mix.map(v=>v*.48)), light=color(mix.map(v=>v*.75+63.75));
 lab.style.setProperty('--fluid',fluid);lab.style.setProperty('--fluid-dark',dark);lab.style.setProperty('--fluid-light',light);lab.style.setProperty('--aura',fluid);
 $('liveName').textContent=s.name;$('accordLine').textContent=notes.map(n=>n.name).join(' · ');$('edition').textContent=String(1+choices[0]*9+choices[1]*3+choices[2]).padStart(2,'0');
 const [first,second]=splitLabel(s.name);$('label1').textContent=first;$('label2').textContent=second;
 for(const [id,value] of [['label1',first],['label2',second]]){$(id).style.setProperty('--label-chars',String(Math.max(1,value.length))); }
 $('labelSize').textContent='EAU DE PARFUM · '+size+' ML';$('price').textContent='S$'+rates[size];$('finalName').textContent=s.name;$('finalNotes').textContent=notes.map(n=>n.name).join(' / ');$('finalDesc').textContent=s.desc;
 notes.forEach((n,i)=>{$('meter'+i).style.background=n.color});
 if(animate){lab.classList.remove('mix');void lab.offsetWidth;lab.classList.add('mix');}
}
function openReceipt(){
 const s=formula();$('receiptName').textContent=s.name;$('receiptDesc').textContent=s.desc;$('receiptSize').textContent=size+' ml eau de parfum';$('receiptPrice').textContent='S$'+rates[size];
 $('receiptNotes').replaceChildren();s.selected.forEach((n,i)=>{const dt=document.createElement('dt');dt.textContent=['Opening','Heart','Depth'][i];const dd=document.createElement('dd');dd.textContent=n.name;$('receiptNotes').append(dt,dd);document.querySelectorAll('.receipt-decoration span')[i].style.background=n.color});
 $('download').href=makeCard(); if(!dialog.open)dialog.showModal();
}
function makeCard(){
 const s=formula();const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=1300;const c=canvas.getContext('2d');c.fillStyle='#f5eddf';c.fillRect(0,0,1000,1300);c.strokeStyle='#ad8a5b';c.lineWidth=3;c.strokeRect(34,34,932,1232);c.textAlign='center';c.fillStyle='#5e4834';c.font='30px Georgia';c.fillText('V E S P E R',500,120);c.font='18px Arial';c.fillText('SCENT ATELIER',500,165);c.font='italic 38px Georgia';c.fillText('Your signature',500,290);c.fillStyle='#38291f';let font=75;do{c.font=font+'px Georgia';font-=2;}while(c.measureText(s.name).width>830&&font>24);c.fillText(s.name,500,420);
 s.selected.forEach((n,i)=>{c.fillStyle=n.color;c.beginPath();c.arc(365+i*135,515,38,0,Math.PI*2);c.fill();c.fillStyle='#5e4834';c.font='20px Arial';c.fillText(['TOP','HEART','BASE'][i],365+i*135,600);c.font='30px Georgia';c.fillText(n.name,365+i*135,650)});
 c.strokeStyle='#ad8a5b';c.beginPath();c.moveTo(170,740);c.lineTo(830,740);c.stroke();c.fillStyle='#38291f';c.font='32px Georgia';c.fillText(size+' ml  /  Eau de parfum',500,820);c.fillText('S$'+rates[size]+' · illustrative price',500,880);c.font='20px Arial';c.fillText('Fictional concept · No order placed',500,1150);c.fillText('A creative website demonstration',500,1187);
 return canvas.toDataURL('image/png');
}
createOptions();render();
$('personalName').addEventListener('input',()=>render());
document.querySelectorAll('#sizes button').forEach(b=>b.addEventListener('click',()=>{size=Number(b.dataset.size);document.querySelectorAll('#sizes button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render();$('announce').textContent=size+' millilitre bottle selected, S$'+rates[size];}));
$('finish').addEventListener('click',openReceipt);$('viewSignature').addEventListener('click',openReceipt);
const menu=document.querySelector('.menu-btn'), nav=document.querySelector('.header nav');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')}));
const motion=matchMedia('(prefers-reduced-motion: reduce)');if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}}},{threshold:.08});document.querySelectorAll('.reveal').forEach(e=>io.observe(e))}else{document.querySelectorAll('.reveal').forEach(e=>e.classList.add('shown'))}
const hero=document.querySelector('.hero-picture');let pending=false;addEventListener('scroll',()=>{if(pending||motion.matches||innerWidth<761)return;pending=true;requestAnimationFrame(()=>{hero.style.setProperty('--parallax',Math.min(scrollY,innerHeight)*.12+'px');pending=false})},{passive:true});
