window.initPortfolioMotion = function(){
const dialog=document.querySelector('#lightbox'), photo=dialog.querySelector('img');
document.querySelectorAll('[data-img]').forEach(button=>button.addEventListener('click',()=>{photo.src=button.dataset.img;photo.alt=button.querySelector('img').alt;dialog.showModal()}));dialog.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});

// Restore the original star stickers as tactile, animated scrapbook elements.
const motionAllowed=!window.portfolioMotionDisabled&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
if(motionAllowed){
 document.documentElement.classList.add('js-motion');
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('entered');observer.unobserve(e.target)}}),{threshold:.13});
 document.querySelectorAll('.motion-item').forEach((el,i)=>{el.style.setProperty('--delay',((i%4)*45)+'ms');observer.observe(el)});
 // Count visible metrics once, preserving the original formatting and exact final value.
 const metricFormat=new Intl.NumberFormat('en-US');
 function animateMetric(node,delay=0){
  const final=node.textContent.trim();
  const match=final.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if(!match)return;
  const [,prefix,digits,suffix]=match,target=Number(digits.replaceAll(',',''));
  const precision=(digits.split('.')[1]||'').length;
  const rank=suffix.match(/^(st|nd|rd|th)(\/.*)$/);
  function display(value){
   if(rank){
    if(value===0)return prefix+'0'+rank[2];
    const n=value%100,ending=n>=11&&n<=13?'th':({1:'st',2:'nd',3:'rd'}[value%10]||'th');
    return prefix+value+ending+rank[2];
   }
   const formatted=precision?value.toFixed(precision):(digits.includes(',')?metricFormat.format(value):String(value));
   return prefix+formatted+suffix;
  }
  node.setAttribute('aria-label',final);
  node.classList.add('counting-metric','metric-flight');
  node.style.animationDelay=delay+'ms';
  node.textContent=display(0);
  let started;
  const duration=1250;
  function step(now){
   if(started===undefined)started=now+delay;
   const progress=Math.max(0,Math.min(1,(now-started)/duration));
   const eased=1-Math.pow(1-progress,3),factor=10**precision;
   const value=Math.floor(target*eased*factor)/factor;
   node.textContent=progress>=1?final:display(value);
   if(progress<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
 }
 const metricObserver=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;
  const nodes=e.target.matches('.reel-featured')?e.target.querySelectorAll('.reel-screen b,.reel-screen small'):e.target.querySelectorAll('b,strong');
  nodes.forEach((n,i)=>animateMetric(n,i*75));
  metricObserver.unobserve(e.target);
 }),{threshold:.35});
 document.querySelectorAll('.case-metrics,.stats,.reel-featured').forEach(el=>metricObserver.observe(el));
}
let ticking=false;
function updateProgress(){let max=document.documentElement.scrollHeight-innerHeight;document.querySelector('.reading-progress').style.width=(max>0?scrollY/max*100:0)+'%';ticking=false}
window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateProgress);ticking=true}},{passive:true});updateProgress();
document.querySelectorAll('.star-button').forEach(button=>button.addEventListener('click',()=>{
 if(!motionAllowed)return;
 const image=button.querySelector('img');image.animate([{scale:1,rotate:'0deg'},{scale:1.35,rotate:'90deg'},{scale:1,rotate:'360deg'}],{duration:650,easing:'cubic-bezier(.2,.7,.3,1)'});
 const b=button.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
 for(let i=0;i<9;i++){const angle=i*Math.PI*2/9,particle=document.createElement('i'),radius=55+((i*17)%45);particle.className='star-pop';particle.style.setProperty('--x',x+'px');particle.style.setProperty('--y',y+'px');particle.style.setProperty('--dx',Math.cos(angle)*radius+'px');particle.style.setProperty('--dy',Math.sin(angle)*radius+'px');particle.style.setProperty('--rot',(i*43+120)+'deg');particle.style.setProperty('--size',(13+i%3*5)+'px');document.body.append(particle);setTimeout(()=>particle.remove(),850)}
}));

// On desktop, the original red star gently follows the normal cursor and leaves a brief shimmer.
if(motionAllowed && matchMedia('(hover:hover) and (pointer:fine)').matches){
 const follower=document.createElement('div');follower.className='fm-cursor-star';follower.setAttribute('aria-hidden','true');
 const icon=document.createElement('img');icon.src='assets/star-five.webp';icon.alt='';follower.append(icon);document.body.append(follower);
 let x=0,y=0,tx=0,ty=0,frame=0,visible=false,lastSpark=0,lastX=0,lastY=0;
 function renderCursor(){
  frame=0;if(!visible)return;
  x+=(tx-x)*.23;y+=(ty-y)*.23;
  follower.style.transform='translate3d('+x+'px,'+y+'px,0)';
  if(Math.abs(tx-x)+Math.abs(ty-y)>.4)frame=requestAnimationFrame(renderCursor);
 }
 function hideCursor(){visible=false;follower.classList.remove('visible');if(frame)cancelAnimationFrame(frame);frame=0;}
 function sparkle(px,py){
  const p=document.createElement('i');p.className='fm-sparkle';p.setAttribute('aria-hidden','true');p.style.left=px+'px';p.style.top=py+'px';
  p.style.setProperty('--dx',((Math.random()-.5)*38).toFixed(1)+'px');p.style.setProperty('--dy',(-5-Math.random()*24).toFixed(1)+'px');p.style.setProperty('--spark-size',(6+Math.random()*8).toFixed(1)+'px');
  p.style.setProperty('--spark-color',['#fff0a4','#b32931','#fffaf0','#9dbde7'][Math.floor(Math.random()*4)]);document.body.append(p);p.addEventListener('animationend',()=>p.remove(),{once:true});setTimeout(()=>p.remove(),850);
 }
 window.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;tx=e.clientX+16;ty=e.clientY+15;
  if(!visible){visible=true;x=tx;y=ty;follower.classList.add('visible');}
  if(!frame)frame=requestAnimationFrame(renderCursor);
  const now=performance.now();
  if(now-lastSpark>75&&Math.hypot(tx-lastX,ty-lastY)>10){lastSpark=now;lastX=tx;lastY=ty;sparkle(x+13,y+11);if(Math.random()>.45)sparkle(x+4,y+3);}
 },{passive:true});
 document.documentElement.addEventListener('pointerleave',hideCursor);window.addEventListener('blur',hideCursor);
}

// Keep the navigation's paper-tab highlight in sync with the section being read.
const journalHeader=document.querySelector('.journal-nav');
if(journalHeader){
 const links=[...journalHeader.querySelectorAll('nav a[href^="#"]')];
 const targets=links.map(link=>document.getElementById(link.hash.slice(1)));
 let pending=false;
 function updateJournalNav(){
  pending=false;
  const guide=journalHeader.getBoundingClientRect().bottom+Math.min(125,innerHeight*.16);
  let active=-1;
  targets.forEach((target,i)=>{if(target&&target.getBoundingClientRect().top<=guide)active=i});
  if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-5)active=links.length-1;
  links.forEach((link,i)=>{if(i===active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
 }
 function scheduleJournalNav(){if(!pending){pending=true;requestAnimationFrame(updateJournalNav)}}
 addEventListener('scroll',scheduleJournalNav,{passive:true});
 addEventListener('resize',scheduleJournalNav,{passive:true});
 addEventListener('hashchange',scheduleJournalNav);
 updateJournalNav();
}

};
