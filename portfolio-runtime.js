/* Portable portfolio runtime: static configuration, original sound and interaction logic. */
(function(){
const defaults={fields:{},order:[],hidden:[],projects:[],settings:{}};
const originalNodes=new Map([...document.querySelectorAll('[data-edit-text],[data-edit-src],[data-edit-href],[data-edit-video]')].map(n=>[n,{text:n.textContent,html:n.innerHTML,src:n.getAttribute('src'),href:n.getAttribute('href')}]));
const work=document.querySelector('#work'), projectIds=['anessa','nurture','tiktok','b4t','orientation'];
const allProjects=projectIds.map(id=>document.getElementById(id));
const projectIndex=document.querySelector('.project-index');
const safeUrl=v=>typeof v==='string'&&/^(https:\/\/|mailto:|tel:|assets\/)/i.test(v);
function videoSlot(el,url){
 if(!safeUrl(url)||!url)return;
 el.hidden=false;
 if(el.classList.contains('linked-thumb')){const a=el.querySelector('.sample-link');if(a)a.href=url;return;}
 if(el.classList.contains('showcase-sample')){const a=el.querySelector('.showcase-watch');a.href=url;a.hidden=false;el.classList.add('has-link');return;}
 el.classList.add('filled-video');
 const isDirect=/\.(mp4|webm)(\?|$)/i.test(url);
 if(isDirect){const video=document.createElement('video');video.controls=true;video.preload='metadata';video.playsInline=true;video.src=url;video.setAttribute('aria-label','Project video');el.replaceChildren(video);}
 else {let a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='btn small';a.textContent='▶ Watch video';el.replaceChildren(a);}
}
function apply(state){
 state={...defaults,...state};const fields=state.fields||{};
 for(const [el,original] of originalNodes){
  if(!el.isConnected)continue;
  for(const type of ['text','src','href','video']){
   const key=el.getAttribute('data-edit-'+type);if(!key||!(key in fields))continue;
   const v=fields[key];if(typeof v!=='string')continue;
   if(type==='text')el.textContent=v;
   else if(type==='src'&&safeUrl(v)){el.src=v;el.hidden=false;if(el.classList.contains('showcase-upload-thumb'))el.closest('.showcase-sample')?.classList.add('has-thumb');const btn=el.closest('[data-img]');if(btn)btn.dataset.img=v;}
   else if(type==='href'&&safeUrl(v))el.href=v;
   else if(type==='video')videoSlot(el,v);
  }
 }
 const ordered=[...new Set([...(state.order||[]),...projectIds])].filter(id=>projectIds.includes(id));
 for(const id of ordered){const item=document.getElementById(id);if(item){work.append(item);item.hidden=(state.hidden||[]).includes(id);}}
 if(projectIndex){for(const id of ordered){const a=projectIndex.querySelector('a[href="#'+id+'"]');if(a){projectIndex.append(a);a.hidden=(state.hidden||[]).includes(id);const title=document.getElementById(id)?.querySelector('h3');if(title&&fields[title.dataset.editText])a.textContent=title.textContent;}}}
 document.querySelectorAll('.custom-portfolio-project').forEach(n=>n.remove());
 for(const p of state.projects||[]){
  if(!p.title)continue;
  const article=document.createElement('article');article.className='case compact-case custom-portfolio-project';const h=document.createElement('h3');h.textContent=p.title;article.append(h);
  if(p.metric){const b=document.createElement('div');b.className='case-metrics compact-metrics';const item=document.createElement('div');const label=document.createElement('b');label.textContent=p.metric;item.append(label);b.append(item);article.append(b);}
  const text=document.createElement('p');text.textContent=p.description;article.append(text);
  if(safeUrl(p.image)){const img=document.createElement('img');img.className='custom-project-image';img.alt=p.title;img.src=p.image;article.append(img);}
  if(safeUrl(p.link)){const a=document.createElement('a');a.href=p.link;a.target='_blank';a.rel='noopener';a.className='textlink';a.textContent='View project';article.append(a);}
  work.append(article);
 }
 const s=state.settings||{};if(/^#[0-9a-f]{6}$/i.test(s.accent||''))document.documentElement.style.setProperty('--red',s.accent);
 if(s.font&&s.font!=='original')document.body.dataset.customFont=s.font;
 if(s.fontSize)document.documentElement.style.fontSize=(100*s.fontSize)+'%';
 if(s.motion===false){document.documentElement.classList.add('pause-motion');window.portfolioMotionDisabled=true;}
 if(s.sound===false)document.getElementById('sound-toggle').hidden=true;
 return s;
}
const state=window.PORTFOLIO_CONFIG || {};
const settings=apply(state);
window.initPortfolioMotion();
let enabled=false,ctx,music,lastTick=0;
const toggle=document.getElementById('sound-toggle');
function tone(freq,duration=.14,volume=.05,type='sine',end=freq,start=0){
 if(!enabled||!ctx)return;
 const t=ctx.currentTime+start,osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.type=type;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);
 gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.012);gain.gain.exponentialRampToValueAtTime(.001,t+duration);
 osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.02);
}
function noise(duration=.18,volume=.035){
 if(!enabled||!ctx)return;const len=Math.floor(ctx.sampleRate*duration),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buf;filter.type='bandpass';filter.frequency.value=1800;gain.gain.value=volume;src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start();
}
// Short FM tuner static: band-limited noise scans the station, then drops out.
let tuningSource=null,tuningTimer=null,introAudio=null,introPlaying=false,soundGeneration=0;
function radioTuning(){
 if(!enabled||!ctx)return 0;
 const duration=.86,t=ctx.currentTime,len=Math.floor(ctx.sampleRate*duration);
 const buffer=ctx.createBuffer(1,len,ctx.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<len;i++)data[i]=(Math.random()*2-1);
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 source.buffer=buffer;filter.type='bandpass';filter.Q.value=.8;
 for(const [at,freq] of [[0,950],[.12,3100],[.23,760],[.37,2600],[.51,1350],[.66,3500],[.80,1050]])filter.frequency.setValueAtTime(freq,t+at);
 const envelope=[[0,.001],[.025,.13],[.12,.085],[.18,.014],[.22,.105],[.31,.065],[.37,.018],[.42,.11],[.56,.055],[.64,.125],[.73,.065],[.86,.001]];
 gain.gain.setValueAtTime(envelope[0][1],t);
 for(const [at,vol] of envelope.slice(1))gain.gain.linearRampToValueAtTime(vol,t+at);
 source.connect(filter);filter.connect(gain);gain.connect(ctx.destination);
 tuningSource=source;source.onended=()=>{if(tuningSource===source)tuningSource=null;};
 source.start(t);source.stop(t+duration);return Math.ceil(duration*1000)+30;
}
function cancelTuning(){
 if(tuningTimer!==null){clearTimeout(tuningTimer);tuningTimer=null;}
 if(tuningSource){try{tuningSource.stop();}catch{}tuningSource=null;}
 if(introAudio){const a=introAudio;introAudio=null;a.pause();a.removeAttribute('src');a.load();}
 introPlaying=false;
}
function shutter(){
 if(!enabled||!ctx)return;
 const t=ctx.currentTime;
 // A brief mechanical click followed by the shutter-return click.
 for(const [at,dur,vol,frequency] of [[0,.042,.095,2650],[.055,.032,.06,1700]]){
  const len=Math.floor(ctx.sampleRate*dur),buffer=ctx.createBuffer(1,len,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<len;i++){const u=i/len;data[i]=(Math.random()*2-1)*Math.exp(-u*12);}
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();src.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;filter.Q.value=.7;gain.gain.value=vol;src.connect(filter);filter.connect(gain);gain.connect(ctx.destination);src.start(t+at);
 }
 tone(210,.045,.04,'triangle',100);tone(135,.035,.023,'triangle',75,.055);
}
function fx(kind){
 if(kind==='star'){
  // Kira-kira: four crystalline notes with soft, bright overtone trails.
  [[1046.5,0],[1318.5,.042],[1568,.09],[2093,.15]].forEach(([f,at],i)=>{
   tone(f,.33-i*.025,.042,'sine',f,at);
   tone(f*2,.14,.011,'sine',f*2,at+.007);
  });
 }
 else if(kind==='photo'){shutter();}
 else if(kind==='radio'){noise(.3,.045);tone(350,.2,.025,'triangle',680,.08);tone(820,.15,.025,'sine',520,.25);}
 else if(kind==='page'){noise(.18,.025);}
 else if(kind==='tick'){tone(410,.035,.012,'sine',280);}
 else tone(560,.08,.025,'sine',400);
}
function youtubeSource(value){
 try{
  const u=new URL(value),host=u.hostname.toLowerCase().replace(/^www\./,'');let id='';
  if(host==='youtu.be')id=u.pathname.split('/')[1];
  else if(['youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com'].includes(host)){
   id=u.searchParams.get('v')||(/^\/(embed|shorts|live)\//.test(u.pathname)?u.pathname.split('/')[2]:'');
   const list=u.searchParams.get('list');
   if(!id&&list&&/^[\w-]{10,}$/.test(list))return {playlist:list};
  }
  if(/^[\w-]{11}$/.test(id))return {id};
 }catch{}
 return null;
}
let playerPanel=null,mini=null,voice=null,resumeMusic=false;
const voiceButton=document.getElementById('voice-play'),radioNote=document.querySelector('.radio-note');
function refreshMusic(){
 if(!mini)return;
 const yt=youtubeSource(settings.music),playing=yt?!!playerPanel:!!music&&!music.paused;
 mini.classList.toggle('playing',playing);
 const btn=mini.querySelector('button');btn.disabled=introPlaying;btn.textContent=playing?'Ⅱ':'▶';btn.setAttribute('aria-label',playing?'Pause background music':yt?'Open YouTube music player':'Play background music');
}
function closeYoutube(){if(playerPanel){playerPanel.remove();playerPanel=null;}refreshMusic();}
function openYoutube(){
 const yt=youtubeSource(settings.music);if(!yt||playerPanel)return;
 if(voice&&!voice.paused){resumeMusic=false;voice.pause();}
 const panel=document.createElement('aside');panel.className='music-panel';panel.setAttribute('aria-label','YouTube music player');
 const header=document.createElement('div');header.className='music-panel-heading';const title=document.createElement('strong');title.textContent='Thủy Điện FM · Music';const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close and pause music player');close.onclick=closeYoutube;header.append(title,close);panel.append(header);
 const frame=document.createElement('iframe');frame.title='YouTube music player';frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
 const params=new URLSearchParams({autoplay:'1',loop:'1',playsinline:'1',controls:'1',rel:'0'});
 if(yt.id){params.set('playlist',yt.id);frame.src='https://www.youtube.com/embed/'+yt.id+'?'+params;}
 else{params.set('listType','playlist');params.set('list',yt.playlist);frame.src='https://www.youtube.com/embed/videoseries?'+params;}
 const link=document.createElement('a');link.href=settings.music;link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open on YouTube';panel.append(frame,link);document.body.append(panel);playerPanel=panel;refreshMusic();
}
function ensureMini(){
 if(mini)return;
 mini=document.createElement('aside');mini.className='music-mini';mini.setAttribute('aria-label','Background music');
 const wave=document.createElement('span');wave.className='mini-wave';wave.setAttribute('aria-hidden','true');for(let i=0;i<7;i++)wave.append(document.createElement('i'));
 const title=document.createElement('span');title.className='mini-title';title.textContent='FM · Music';
 const btn=document.createElement('button');btn.type='button';btn.textContent='▶';btn.onclick=()=>{
  if(youtubeSource(settings.music)){if(playerPanel)closeYoutube();else openYoutube();return;}
  if(music&&!music.paused)music.pause();else startDirectMusic();
 };
 mini.append(wave,title,btn);document.body.append(mini);refreshMusic();
}
function startDirectMusic(tuning=false){
 if(voice&&!voice.paused){resumeMusic=false;voice.pause();}
 if(!music){music=new Audio(settings.music);music.loop=true;music.volume=.26;music.preload='metadata';for(const event of ['play','pause','ended','error'])music.addEventListener(event,refreshMusic);}
 music.muted=tuning;music.play().catch(refreshMusic);
}
function stopMusic(){
 cancelTuning();resumeMusic=false;if(music){music.pause();music.muted=false;}closeYoutube();if(mini){mini.remove();mini=null;}if(voice&&!voice.paused)voice.pause();
}
function playMusic(tuning=false){
 if(!safeUrl(settings.music)||!settings.music)return;
 ensureMini();if(!youtubeSource(settings.music))startDirectMusic(tuning);
}
if(voiceButton&&safeUrl(settings.voice)&&settings.voice){
 voiceButton.hidden=false;
 voice=new Audio(settings.voice);voice.preload='metadata';
 const syncVoice=()=>{const playing=!voice.paused;voiceButton.textContent=playing?'Ⅱ Pause voice':'▶ Listen to my voice';radioNote?.classList.toggle('voice-playing',playing);};
 voice.addEventListener('play',syncVoice);
 voice.addEventListener('pause',()=>{syncVoice();if(resumeMusic&&enabled){resumeMusic=false;music?.play().catch(refreshMusic);}});
 voice.addEventListener('ended',()=>{syncVoice();if(resumeMusic&&enabled){resumeMusic=false;music?.play().catch(refreshMusic);}});
 voice.addEventListener('error',()=>{voiceButton.textContent='Voice unavailable';if(resumeMusic&&enabled){resumeMusic=false;music?.play().catch(refreshMusic);}});
 voiceButton.addEventListener('click',()=>{if(introPlaying)return;if(!voice.paused){voice.pause();return;}resumeMusic=!!music&&!music.paused;if(music)music.pause();closeYoutube();voice.play().catch(()=>{voiceButton.textContent='Try playing again';if(resumeMusic&&enabled){resumeMusic=false;music?.play().catch(refreshMusic);}});});
 radioNote?.querySelector('.wave')?.addEventListener('click',()=>voiceButton.click());radioNote?.classList.add('voice-ready');
}
toggle.addEventListener('click',()=>{
 enabled=!enabled;
 const generation=++soundGeneration;
 toggle.setAttribute('aria-pressed',String(enabled));toggle.querySelector('.sound-label').textContent=enabled?'Sound on':'Sound off';toggle.title=enabled?'Disable sound effects and music':'Enable sound effects and music';
 if(!enabled){stopMusic();return;}
 const valid=()=>enabled&&generation===soundGeneration;
 const resumeAt=music?.currentTime||0;
 introPlaying=true;
 // Start music muted within the same user gesture for autoplay compatibility.
 playMusic(true);refreshMusic();
 let contextReady=Promise.resolve();
 try{ctx ||= new (window.AudioContext||window.webkitAudioContext)();contextReady=ctx.resume().catch(()=>{});}catch{}
 function finish(){
  if(!valid())return;
  cancelTuning();
  if(music){try{if(music.seekable.length)music.currentTime=resumeAt;}catch{}music.muted=false;refreshMusic();}
 }
 function builtIn(){
  if(!valid())return;
  cancelTuning();introPlaying=true;refreshMusic();
  contextReady.then(()=>{if(!valid())return;let delay=0;try{delay=radioTuning();}catch{}tuningTimer=setTimeout(finish,delay);});
 }
 const url=String(settings.radioIntro||'').trim();
 if(!safeUrl(url)||youtubeSource(url)){builtIn();return;}
 try{
  const audio=introAudio=new Audio(url);audio.preload='auto';audio.loop=false;
  let settled=false;
  const current=()=>valid()&&introAudio===audio&&!settled;
  const fail=()=>{if(!current())return;settled=true;builtIn();};
  const watchdog=()=>{if(!current())return;clearTimeout(tuningTimer);tuningTimer=setTimeout(fail,8000);};
  audio.addEventListener('playing',()=>{if(current()){clearTimeout(tuningTimer);tuningTimer=null;}});
  audio.addEventListener('waiting',watchdog);audio.addEventListener('stalled',watchdog);
  audio.addEventListener('ended',()=>{if(current()){settled=true;finish();}},{once:true});
  audio.addEventListener('error',fail,{once:true});
  watchdog();audio.play().catch(fail);
 }catch{builtIn();}
});
document.addEventListener('click',e=>{
 if(!enabled||e.target.closest('#sound-toggle,.voice-play,.voice-ready .wave,.music-mini,.music-panel'))return;
 if(e.target.closest('.star-button'))fx('star');
 else if(e.target.closest('[data-img]'))fx('photo');
 else if(e.target.closest('.project-index a,.nav a[href^="#"]'))fx('page');
 else if(e.target.closest('.radio-note'))fx('radio');
 else if(e.target.closest('a,button,summary'))fx('click');
});
const metricObs=new MutationObserver(records=>{
 if(!enabled)return;
 if(records.some(r=>r.target.parentElement?.closest('.counting-metric')||r.target.closest?.('.counting-metric'))&&performance.now()-lastTick>145){lastTick=performance.now();fx('tick');}
});
metricObs.observe(work,{subtree:true,childList:true,characterData:true});
const topStats=document.querySelector('.stats');if(topStats)metricObs.observe(topStats,{subtree:true,childList:true,characterData:true});
document.querySelector('.radio-note')?.setAttribute('tabindex','0');
document.querySelector('.radio-note')?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')fx('radio')});

})();
