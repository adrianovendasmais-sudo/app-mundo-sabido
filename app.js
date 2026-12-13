(function(){
'use strict';

/* ========== utilidades ========== */
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
let RNG=Math.random;
const rand=n=>Math.floor(RNG()*n);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let FIXED=false;function seeded(seed,fn){const keep=RNG,kf=FIXED;RNG=mulberry(seed);FIXED=true;try{return fn();}finally{RNG=keep;FIXED=kf;}}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);const t=a[i];a[i]=a[j];a[j]=t;}return a;};
const pick=(a,n)=>shuffle(a).slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{try{return new Date().toLocaleDateString('sv-SE');}catch(e){return new Date().toISOString().slice(0,10);}};
const PRAISE=['Muito bem!','Isso mesmo!','Parabéns!','Você acertou!','Show!','Perfeito!','Arrasou!'];
const praise=()=>PRAISE[rand(PRAISE.length)];

/* ========== progresso salvo ========== */
const KEY='ferias-sabidas-v1';
const PRIV_V=3;                /* suba este número se o uso dos dados mudar: o aviso inicial volta a aparecer */
const LIC_URL='https://mundo-licenca.adriano-vendasmais.workers.dev';              /* endereço do Worker de licença (veja worker/LEIAME.md). Vazio = app 100% liberado, sem venda. */
const BUY_HOTMART='';          /* link de compra no Hotmart */
const BUY_KIWIFY=[           /* links de compra na Kiwify, um por plano */
  {k:'familia1',nome:'Família 1 criança',preco:'R$ 9,90/mês',url:'https://pay.kiwify.com.br/d0Jzc7K'},
  {k:'familia2',nome:'Família até 2 crianças',preco:'R$ 14,90/mês',url:'https://pay.kiwify.com.br/usJmX67'},
  {k:'pro',nome:'Profissional',preco:'R$ 49,90/mês',url:'https://pay.kiwify.com.br/DeJeY34'},
  {k:'escola',nome:'Escola',preco:'R$ 149,90/mês',url:'https://pay.kiwify.com.br/uMbySQH'}
];
const SUP_WA='5583993659725';   /* WhatsApp do suporte (DDI+DDD+número) */
const SUP_MAIL='adriano.gestao.360@gmail.com';
const PRIV_CONTACT='WhatsApp (83) 99365-9725 ou e-mail '+SUP_MAIL;         /* nome e e-mail do responsável pelo app (preencher antes de divulgar) */
/* Preferências ficam em cada aluno (P.prefs) e são lidas por S.rate, S.sound, S.fx... (propriedades não enumeráveis).
   Estrelas, rodadas, dia e tema também ficam no aluno. S guarda só a lista de alunos e o aluno atual. */
const DEFAULT_PREFS={rate:0.85,sound:true,auto:'listen',upper:true,big:false,legible:false,
  fx:true,conf:true,anim:true,masc:true,dots:true,vol:1,fewOpts:false,mediated:false,
  pv:2,pausebtn:true,pauseSec:120,reinf:'stars',goalTokens:5,reward:'Hora de brincar!',interest:'',vPt:'',vEn:'',vrec:true,noite:'off'};
const GUEST=Object.assign({},DEFAULT_PREFS);
let S={cur:null,profiles:[]};
let P=null,SESS=null;
let legacy=null;
try{const r=localStorage.getItem(KEY);if(r){legacy=JSON.parse(r);Object.assign(S,legacy);}}catch(e){}
const oldPrefs={};
['rate','sound','auto','upper','big','legible'].forEach(k=>{if(S[k]!==undefined)oldPrefs[k]=S[k];});
if(S.calm){['fx','conf','anim','dots'].forEach(k=>{oldPrefs[k]=false;});}
const normSkin=v=>v==='algodao'||v==='mundo'?v:'aventura';
function newProfile(o){
  return {id:'p'+Date.now().toString(36)+Math.floor(Math.random()*1000),name:o.name||'Aluno(a)',birth:o.birth||'',grade:o.grade||'',klass:o.klass||'',notes:o.notes||'',
    skin:normSkin(o.skin),stars:o.stars||0,rounds:o.rounds||{},
    day:(o.day&&typeof o.day==='object')?o.day:{d:'',m:{}},log:[],sessions:[],rep:{by:'',obs:'',beh:''},
    band:o.band||'auto',worlds:o.worlds||null,an:o.an||{},prefs:Object.assign({},DEFAULT_PREFS,o.prefs||{}),tokens:{n:0},routine:[],rday:{d:'',done:{}},goals:[],streak:{last:'',n:0},stick:[],chal:'',cap:{eyes:'',neck:'',ear:'',back:''},lvl:{},proj:{}};
}
if(!Array.isArray(S.profiles))S.profiles=[];
if(!S.profiles.length&&legacy&&(legacy.stars||legacy.skin||(legacy.rounds&&Object.keys(legacy.rounds).length))){
  S.profiles.push(newProfile({name:'Aluno(a)',skin:legacy.skin,stars:legacy.stars,rounds:legacy.rounds,day:legacy.day,prefs:oldPrefs}));
  S.cur=S.profiles[0].id;
}
['stars','rounds','day','skin','rate','sound','auto','upper','calm','big','legible'].forEach(k=>{delete S[k];});
S.profiles.forEach(p=>{
  if(!Array.isArray(p.log))p.log=[];
  if(!Array.isArray(p.sessions))p.sessions=[];
  if(!p.rep)p.rep={by:'',obs:'',beh:''};
  if(!p.day||typeof p.day!=='object')p.day={d:'',m:{}};
  if(!p.rounds)p.rounds={};
  if(!p.stars)p.stars=0;
  const pvOk=!!(p.prefs&&p.prefs.pv>=2);
  p.prefs=Object.assign({},DEFAULT_PREFS,p.prefs||(Object.keys(oldPrefs).length?oldPrefs:{}));
  if(!pvOk){p.prefs.masc=true;p.prefs.pv=2;}
  if(!p.tokens)p.tokens={n:0};
  if(!Array.isArray(p.routine))p.routine=[];
  if(!p.rday)p.rday={d:'',done:{}};
  if(!Array.isArray(p.goals))p.goals=[];
  if(!p.streak)p.streak={last:'',n:0};
  if(!Array.isArray(p.stick))p.stick=[];
  if(!p.chal)p.chal='';
  if(!p.cap)p.cap={eyes:'',neck:'',ear:'',back:''};
  if(!p.lvl)p.lvl={};
  if(!p.proj||typeof p.proj!=='object')p.proj={};
  if(!p.band)p.band='auto';
  if(!Array.isArray(p.worlds)||!p.worlds.length)p.worlds=null;
  if(!p.an)p.an={};
});
Object.keys(DEFAULT_PREFS).forEach(k=>{
  Object.defineProperty(S,k,{get(){const o=P?P.prefs:GUEST;return o[k]===undefined?DEFAULT_PREFS[k]:o[k];},set(v){(P?P.prefs:GUEST)[k]=v;}});
});
Object.defineProperty(S,'calm',{get(){return !S.fx&&!S.conf&&!S.anim&&!S.dots;},set(v){['fx','conf','anim','dots'].forEach(k=>{S[k]=!v;});}});
Object.defineProperties(S,{
  stars:{get(){return P?P.stars:0},set(v){if(P)P.stars=v;}},
  rounds:{get(){return P?P.rounds:{}},set(v){if(P)P.rounds=v;}},
  day:{get(){return P?P.day:{d:'',m:{}}},set(v){if(P)P.day=v;}},
  skin:{get(){return P?P.skin:null},set(v){if(P)P.skin=v;}}
});
function save(){if(typeof WIPED!=='undefined'&&WIPED)return;try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function setProfile(id){P=S.profiles.find(p=>p.id===id)||null;S.cur=P?P.id:null;save();applySkin();applyPrefs();}
function logEntry(e,sid){
  if(!P)return null;
  e.ts=Date.now();e.sid=sid||null;
  P.log.push(e);
  if(P.log.length>5000)P.log.splice(0,P.log.length-5000);
  save();
  return e;
}
const strip=s=>String(s==null?'':s).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
function markToday(mod){if(S.day.d!==today())S.day={d:today(),m:{}};S.day.m[mod]=true;bumpStreak();save();}
function rank(){const t=[[300,'Lenda das Férias'],[160,'Mestre'],[80,'Campeão'],[30,'Aventureiro'],[0,'Explorador']];return t.find(x=>S.stars>=x[0])[1];}
function roundsOf(k){return Object.keys(S.rounds).filter(x=>x.indexOf(k+':')===0).reduce((a,x)=>a+S.rounds[x],0);}

/* ========== sons ========== */
let ac=null;
function tone(f,t0,d,type,g){
  if(!S.sound||!S.fx)return;
  try{
    ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    const o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+t0;
    o.type=type||'sine';o.frequency.value=f;
    v.gain.setValueAtTime(0.0001,t);v.gain.linearRampToValueAtTime((g||0.12)*S.vol,t+0.02);v.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d+0.05);
  }catch(e){}
}
const sfx={
  ok(){tone(660,0,.12);tone(880,.1,.2);},
  bad(){tone(190,0,.25,'triangle',.14);},
  win(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.22));},
  tap(){tone(520,0,.05,'sine',.06);}
};

/* ========== voz (leitura em voz alta) ========== */
const hasTTS=('speechSynthesis' in window)&&('SpeechSynthesisUtterance' in window);
let voices=[];
function loadVoices(){if(!hasTTS)return;try{voices=speechSynthesis.getVoices()||[];}catch(e){voices=[];}}
if(hasTTS){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',loadVoices);}catch(e){}}
/* nota de qualidade da voz: prefere vozes neurais/naturais e o português do Brasil; evita vozes robóticas */
function voiceScore(v,l){
  const n=v.name||'',lg=(v.lang||'').toLowerCase().replace('_','-');let s=0;
  if(lg===l)s+=40;else if(lg.indexOf(l.slice(0,2))===0)s+=10;
  if(/natural|neural|online|enhanced|premium|siri/i.test(n))s+=60;
  if(/google/i.test(n))s+=35;
  if(/francisca|antonio|thalita|luciana|felipe|fernanda|vit[oó]ria|camila|joana|samantha|aria|jenny|ava|allison|karen|zira|susan/i.test(n))s+=20;
  if(!v.localService)s+=5;
  if(/compact|espeak|novelty|bad news|whisper|bubbles|boing|zarvox|trinoids|cellos|organ/i.test(n))s-=80;
  return s;
}
function vKey(lang){return lang.toLowerCase().indexOf('pt')===0?'vPt':'vEn';}
function voiceList(lang){
  const l=lang.toLowerCase(),norm=v=>(v.lang||'').toLowerCase().replace('_','-');
  return voices.filter(v=>norm(v).indexOf(l.slice(0,2))===0).sort((a,b)=>voiceScore(b,l)-voiceScore(a,l));
}
function isNeural(v){return !!v&&/natural|neural|online|enhanced|premium|google|siri/i.test(v.name||'');}
function voiceFor(lang){
  const l=lang.toLowerCase(),pool=voiceList(lang);
  let want='';try{want=S[vKey(lang)]||'';}catch(e){}
  if(want){const w=pool.find(v=>v.name===want);if(w)return w;}
  return pool[0]||null;
}
/* textos longos viram frases menores: a voz fica mais natural e o Chrome não corta no meio */
function splitText(t,max){
  if(t.length<=max)return [t];
  const sents=t.match(/[^.!?…]+[.!?…]*\s*/g)||[t],out=[];let cur='';
  sents.forEach(x=>{if(cur&&(cur+x).length>max){out.push(cur.trim());cur=x;}else cur+=x;});
  if(cur.trim())out.push(cur.trim());return out;
}
/* ---- voz gravada da Capi (clipes em voz-NN.mp3 + voz.json); se algo falhar, usa a voz do aparelho ---- */
const VREC={man:null,tried:false,bufs:{},pend:{},src:null};
function fnv32(s){const b=new TextEncoder().encode(s);let h=0x811c9dc5;for(let i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,0x01000193)>>>0;}return h;}
function recKey(lang,t){const s=lang+'|'+t,a=fnv32(s),b=fnv32(s+'#'+Array.from(s).length);return a.toString(16).padStart(8,'0')+b.toString(16).padStart(8,'0');}
function recCtx(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();return ac;}catch(e){return null;}}
function recInit(){
  if(VREC.tried||!('fetch' in window))return;VREC.tried=true;
  VREC.p=fetch('voz.json').then(r=>r.ok?r.json():null).then(m=>{if(m&&m.c&&m.s){VREC.man=m;recSprite(0).catch(()=>{});}}).catch(()=>{});
}
function recSprite(i){
  if(VREC.bufs[i])return Promise.resolve(VREC.bufs[i]);
  if(VREC.pend[i])return VREC.pend[i];
  const c=recCtx();if(!c||!VREC.man)return Promise.reject(new Error('sem áudio'));
  VREC.pend[i]=fetch(VREC.man.s[i]).then(r=>{if(!r.ok)throw new Error('http');return r.arrayBuffer();})
    .then(ab=>new Promise((ok,no)=>{const p=c.decodeAudioData(ab,ok,no);if(p&&p.catch)p.catch(no);}))
    .then(b=>{VREC.bufs[i]=b;delete VREC.pend[i];return b;}).catch(e=>{delete VREC.pend[i];throw e;});
  return VREC.pend[i];
}
function recUse(lang){try{const k=vKey(lang);return S.vrec&&!S[k];}catch(e){return false;}}
function recEntries(parts){
  if(!VREC.man||!S.vrec)return null;
  const out=[];
  for(const p of parts){
    const lang=p.lang||'pt-BR';
    if(!recUse(lang))return null;
    const e=VREC.man.c[recKey(lang,p.t)];if(!e)return null;out.push(e);
  }
  return out.length?out:null;
}
function recStop(){try{if(VREC.src){VREC.src.onended=null;VREC.src.stop();}}catch(e){}VREC.src=null;}
function recPlay(ents,my,done,onpart,fallback){
  const need=Array.from(new Set(ents.map(e=>e[0])));
  let late=false;
  const tm=setTimeout(()=>{late=true;if(my===token)fallback();},1300);
  Promise.all(need.map(recSprite)).then(()=>{
    if(late||my!==token)return;clearTimeout(tm);
    const c=recCtx();if(!c){fallback();return;}
    const rate=Math.max(0.8,Math.min(1.15,(S.rate||0.85)/0.85));
    const g=c.createGain();g.gain.value=Math.max(0,Math.min(1,S.vol===undefined?1:S.vol));g.connect(c.destination);
    let i=0;
    const next=()=>{
      if(my!==token)return;
      if(i>=ents.length){VREC.src=null;if(done)done();return;}
      const e=ents[i],idx=i;i++;
      const s=c.createBufferSource();s.buffer=VREC.bufs[e[0]];s.playbackRate.value=rate;s.connect(g);
      s.onended=()=>{if(my===token)setTimeout(next,90);};
      VREC.src=s;if(onpart)onpart(idx);
      try{s.start(0,e[1]/1000,e[2]/1000+0.02);}catch(x){fallback();}
    };
    next();
  }).catch(()=>{clearTimeout(tm);if(!late&&my===token)fallback();});
}
let token=0;
function stopSpeech(){token++;recStop();if(hasTTS){try{speechSynthesis.cancel();}catch(e){}}}
function say(parts,done,onpart){
  if(!S.sound||PAUSED){if(done)done();return;}
  if(!Array.isArray(parts))parts=[parts];
  parts=parts.reduce((acc,p)=>acc.concat(splitText(p.t,140).map(x=>Object.assign({},p,{t:x}))),[]);
  stopSpeech();
  const my=token;
  const tts=()=>{if(my!==token)return;if(!hasTTS){if(done)done();return;}ttsSay(parts,done,onpart,my);};
  recInit();
  const go=()=>{if(my!==token)return;const ents=recEntries(parts);if(ents)recPlay(ents,my,done,onpart,tts);else tts();};
  if(!VREC.man&&VREC.p&&S.vrec){let fin=false;const run=()=>{if(!fin){fin=true;go();}};VREC.p.then(run);setTimeout(run,800);}else go();
}
function ttsSay(parts,done,onpart,my){
  setTimeout(()=>{
    if(my!==token)return;
    if(!parts.length){if(done)done();return;}
    let fin=false,tm=null;
    const end=()=>{if(fin||my!==token)return;fin=true;clearTimeout(tm);if(done)done();};
    let est=500;
    parts.forEach((p,idx)=>{
      const u=new SpeechSynthesisUtterance(p.t);
      u.lang=p.lang||'pt-BR';
      const v=voiceFor(u.lang);let vok=null;if(v){try{u.voice=v;vok=v;}catch(e){}}
      u.rate=p.rate||S.rate;u.pitch=isNeural(vok)?1:1.06;u.volume=S.vol;
      u.onstart=()=>{if(my===token&&onpart)onpart(idx);};
      if(idx===parts.length-1){u.onend=end;u.onerror=end;}
      est+=Math.max(1200,p.t.length*150/(p.rate||S.rate)+500);
      try{speechSynthesis.speak(u);}catch(e){end();}
    });
    tm=setTimeout(end,est+1500);
  },70);
}

/* ========== ícones ========== */
const ICON={
  speaker:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mute:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#FFC21A" stroke="#E69500" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  piece:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6.2a2.3 2.3 0 1 1 4.6 0H20v6.2a2.3 2.3 0 1 0 0 4.6V20h-6.2a2.3 2.3 0 1 0-4.6 0H4v-5.2a2.3 2.3 0 1 1 0-4.6V4z" fill="currentColor"/></svg>'
};

/* ========== mascote, confete e nível ========== */
function mascot(mood,cls){
  return '<span class="cfig'+(cls?' '+cls:'')+'">'+accSvg(true)+'<img class="mascot" src="'+MIMG.capy+'" alt="Lia e Léo, as crianças do aplicativo" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'mascot capifb\',textContent:\'👧👦\'}))">'+accSvg(false)+'</span>';
}
function confetti(){
  if(!S.conf||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  const box=document.createElement('div');box.className='confetti';box.setAttribute('aria-hidden','true');
  const cols=['var(--c-letras)','var(--c-leitura)','var(--c-contas)','var(--c-puzzle)','var(--c-ingles)','#FFC21A'];
  for(let i=0;i<26;i++){
    const s=document.createElement('i'),a=Math.random()*Math.PI*2,d=90+Math.random()*160;
    s.style.cssText='--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d-60)+'px;--r:'+Math.round(Math.random()*540-270)+'deg;background:'+cols[i%cols.length]+';animation-delay:'+(Math.random()*.08).toFixed(2)+'s';
    box.appendChild(s);
  }
  document.body.appendChild(box);setTimeout(()=>box.remove(),1300);
}
const RANKS=[[0,'Explorador'],[30,'Aventureiro'],[80,'Campeão'],[160,'Mestre'],[300,'Lenda das Férias']];
function rankInfo(){
  let k=0;RANKS.forEach((r,i)=>{if(S.stars>=r[0])k=i;});
  const cur=RANKS[k],nx=RANKS[k+1]||null;
  return {name:cur[1],next:nx,pct:nx?Math.max(6,Math.round(100*(S.stars-cur[0])/(nx[0]-cur[0]))):100};
}
const TILE={letras:'Mundo das Letras',leitura:'Mundo da Leitura',contas:'Mundo dos Números',mente:'Mundo da Mente',puzzle:'Mundo dos Quebra-Cabeças',ingles:'Mundo do Inglês'};
const SHORT={letras:'Alfabeto e sílabas',leitura:'Palavras, frases e histórias',contas:'Somar, subtrair e tabuada',mente:'Atenção, memória e lógica',puzzle:'Monte a imagem',ingles:'Palavras com som'};
const BADGE={letras:['Aa','Letras'],leitura:['📖','Leitura'],contas:['➕','Números'],mente:['🧠','Mente'],puzzle:['🧩','Quebra-cabeças'],ingles:['🌎','Inglês']};

/* ========== interesses, fichas, pausa e rotina ========== */
const MIMG={"capy":"data:image/png;base64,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","head":"data:image/png;base64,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","abc":"data:image/png;base64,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","n123":"data:image/png;base64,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","puz":"data:image/png;base64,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","flag":"data:image/png;base64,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","book":"data:image/png;base64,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","bulb":"data:image/png;base64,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"};
const GLOBE='<svg class="globe" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="gg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6FD0FF"/><stop offset="1" stop-color="#1668D8"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="#fff"/><circle cx="24" cy="24" r="19.5" fill="url(#gg)"/><path d="M12 14c4-4 9-4 10 0s-3 5-2 9-6 3-8-1-3-5 0-8zM28 24c4-2 9 0 8 5s-5 8-8 6-3-9 0-11zM30 10c3-1 6 1 5 3s-4 3-6 2-1-4 1-5z" fill="#5BC236"/><path d="M14 10c3-3 6-4 9-3" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/></svg>';
const ICON_GEAR='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6a.5.5 0 0 0 .1-.6l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.4 1a7.4 7.4 0 0 0-1.7-1l-.4-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1a.5.5 0 0 0-.6.2L2.5 8.8a.5.5 0 0 0 .1.6l2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6a.5.5 0 0 0-.1.6l1.9 3.3c.1.2.4.3.6.2l2.4-1c.5.4 1.1.7 1.7 1l.4 2.5c0 .2.3.4.5.4h3.8c.2 0 .5-.2.5-.4l.4-2.5c.6-.3 1.2-.6 1.7-1l2.4 1c.2.1.5 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.6l-2-1.6zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>';
const INTERESTS=[['','Nenhum','✨'],['trens','Trens','🚂'],['dino','Dinossauros','🦖'],['carros','Carros','🚗'],['espaco','Espaço','🚀'],['animais','Animais','🐶'],['futebol','Futebol','⚽'],['princesas','Princesas','👑']];
const INT_EMOJI={trens:['🚂','🚃','🚉','🛤️','🚄'],dino:['🦖','🦕','🥚','🦴','🌋'],carros:['🚗','🚕','🚙','🏍️','🚌'],espaco:['🚀','🪐','🌙','⭐','🛸'],
  animais:['🐶','🐱','🐰','🦁','🐘'],futebol:['⚽','🥅','🏆','👟','🎽'],princesas:['👑','🏰','🧚','🪄','🦄']};
const TOKEN_EMOJI={trens:'🚂',dino:'🦖',carros:'🚗',espaco:'🚀',animais:'🐶',futebol:'⚽',princesas:'👑'};
const INT_ITEMS={trens:[{w:'vagões',g:'os'},{w:'trens',g:'os'}],dino:[{w:'dinossauros',g:'os'},{w:'ovos de dinossauro',g:'os'}],carros:[{w:'carrinhos',g:'os'}],
  espaco:[{w:'foguetes',g:'os'},{w:'estrelas',g:'as'}],animais:[{w:'bichinhos',g:'os'},{w:'gatinhos',g:'os'}],futebol:[{w:'bolas',g:'as'},{w:'gols',g:'os'}],princesas:[{w:'coroas',g:'as'},{w:'fadas',g:'as'}]};
const INT_WORDS={trens:[['trem','🚂'],['trilho','🛤️'],['vagão','🚃'],['estação','🚉']],dino:[['dino','🦖'],['ovo','🥚'],['osso','🦴'],['vulcão','🌋']],
  carros:[['carro','🚗'],['roda','🛞'],['moto','🏍️'],['ônibus','🚌']],espaco:[['lua','🌙'],['foguete','🚀'],['planeta','🪐'],['estrela','⭐']],
  animais:[['gato','🐱'],['cão','🐶'],['peixe','🐟'],['leão','🦁']],futebol:[['bola','⚽'],['gol','🥅'],['taça','🏆'],['chuteira','👟']],
  princesas:[['coroa','👑'],['castelo','🏰'],['fada','🧚'],['varinha','🪄']]};
const hasInt=()=>!!(S.interest&&INT_EMOJI[S.interest]&&!FIXED);
const tokenEmoji=()=>TOKEN_EMOJI[S.interest]||'⭐';
const wordsBase=()=>FIXED?WORDS:WORDS.concat(WORDS_X);
function allWords(){return wordsBase().concat(hasInt()?INT_WORDS[S.interest].map(x=>({w:x[0],e:x[1]})):[]);}
function pickWords(n){
  if(!hasInt())return pick(wordsBase(),n);
  const iw=INT_WORDS[S.interest].map(x=>({w:x[0],e:x[1]})),a=pick(iw,Math.min(3,iw.length));
  return shuffle(a.concat(pick(wordsBase().filter(x=>!a.some(y=>y.e===x.e)),n-a.length)));
}

let PAUSED=false,PAUSED_MS=0;
function overlay(html,cls){
  const d=document.createElement('div');d.className='ovl '+(cls||'');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML=html;document.body.appendChild(d);return d;
}
function startPause(onEnd){
  if(PAUSED)return;
  PAUSED=true;stopSpeech();
  const t0=Date.now(),secs=S.pauseSec|0;
  const d=overlay(`<div class="pcircle" aria-hidden="true"></div><h2>Pausa</h2><p>Respire com calma. Volte quando quiser.</p>
    ${secs?'<div class="pbar" aria-hidden="true"><i id="pfill"></i></div><p id="pleft"></p>':''}
    <button class="btn primary" id="pback" style="--c:var(--c-puzzle)">Voltar às atividades</button>`,'pause');
  let iv=null;
  if(secs){
    const upd=()=>{const el=Math.floor((Date.now()-t0)/1000),f=d.querySelector('#pfill'),l=d.querySelector('#pleft');
      if(f)f.style.width=Math.min(100,100*el/secs)+'%';
      if(l)l.textContent=el>=secs?'Quando estiver pronto, toque no botão.':'';};
    upd();iv=setInterval(upd,1000);
  }
  d.querySelector('#pback').onclick=()=>{
    if(iv)clearInterval(iv);
    d.remove();PAUSED=false;
    const ms=Date.now()-t0;PAUSED_MS+=ms;
    logEntry({mod:'pausa',act:'pausa',dom:'',lab:'Pausa',ans:'',ms:ms},SESS&&view.name==='avalrun'?SESS.id:null);
    if(onEnd)onEnd();
  };
  d.querySelector('#pback').focus();
}
function startBreak(onEnd){
  const d=overlay('<span class="emo xl" aria-hidden="true">🎈</span><h2>Hora de brincar!</h2><p>Quando terminar, toque no botão.</p><button class="btn primary" id="bkOk" style="--c:var(--c-ingles)">Terminei</button>','pause');
  d.querySelector('#bkOk').onclick=()=>{d.remove();if(onEnd)onEnd();};
  d.querySelector('#bkOk').focus();
}
const tokenOn=()=>!!P&&S.reinf==='tokens';
function tokenAdd(){if(!tokenOn())return false;P.tokens.n=(P.tokens.n||0)+1;save();return P.tokens.n>=S.goalTokens;}
function tokenBarHTML(){
  const g=S.goalTokens,n=Math.min(P.tokens.n||0,g),e=tokenEmoji();
  return '<div class="tokbar" role="img" aria-label="Fichas: '+n+' de '+g+'">'+Array.from({length:g},(_,i)=>'<span class="tk'+(i<n?' on':'')+'">'+e+'</span>').join('')+'</div>';
}
function refreshTokens(m){const el=$('.tokbar',m);if(el)el.outerHTML=tokenBarHTML();}
function showReward(){
  if(PAUSED)return;
  PAUSED=true;stopSpeech();sfx.win();fanfare();rain();
  const t0=Date.now(),e=tokenEmoji();
  const d=overlay('<div class="rwd" aria-hidden="true">'+Array.from({length:S.goalTokens},()=>'<span>'+e+'</span>').join('')+'</div><h2>Quadro completo!</h2><p class="bigtxt">'+esc(S.reward||'Hora de brincar!')+'</p><button class="btn primary" id="rwOk" style="--c:var(--c-contas)">Combinado!</button>','reward');
  d.querySelector('#rwOk').onclick=()=>{d.remove();PAUSED=false;PAUSED_MS+=Date.now()-t0;P.tokens.n=0;save();if(view.name==='home')screens.home($('#main'));};
  d.querySelector('#rwOk').focus();
}
function progressHTML(ri){
  if(S.reinf==='none')return '';
  if(S.reinf==='tokens')return '<div class="xp"><div class="rx"><span>Meu quadro de fichas</span><span>'+Math.min(P.tokens.n||0,S.goalTokens)+'/'+S.goalTokens+'</span></div>'+tokenBarHTML()+'<div class="rx"><small>Complete para: '+esc(S.reward||'Hora de brincar!')+'</small></div></div>';
  return '<div class="xp"><div class="rx"><span>'+ICON.star.replace('<svg','<svg width="26" height="26" style="vertical-align:-5px"')+' '+S.stars+' '+(S.stars===1?'estrela':'estrelas')+'</span><span>'+esc(ri.name)+'</span></div>'
    +'<div class="xpbar" role="img" aria-label="Progresso para o próximo nível"><i style="width:'+ri.pct+'%"></i></div>'
    +'<div class="rx"><small>'+(ri.next?'Faltam '+(ri.next[0]-S.stars)+' estrelas para '+esc(ri.next[1]):'Você chegou ao nível mais alto!')+'</small></div></div>';
}

const ROUTINE_STEPS={letras:['Aa','Letras'],leitura:['📖','Leitura'],contas:['➕','Números'],mente:['🧠','Mente'],puzzle:['🧩','Quebra-cabeças'],ingles:['🌎','Inglês'],pausa:['🌿','Pausa'],brincar:['🎈','Brincar']};
function routineDone(k){
  if(ROUTINE_STEPS[k]&&MODS[k])return !!(P.day.m&&P.day.m[k]);
  return !!(P.rday&&P.rday.d===today()&&P.rday.done[k]);
}
function progressCompact(ri){
  if(S.reinf!=='stars')return progressHTML(ri);
  return '<div class="xp xpc"><div class="rx"><span>Nível: '+esc(ri.name)+'</span></div>'
    +'<div class="xpbar" role="img" aria-label="Progresso para o próximo nível"><i style="width:'+ri.pct+'%"></i></div>'
    +'<div class="rx"><small>'+(ri.next?'Faltam '+(ri.next[0]-S.stars)+' '+((ri.next[0]-S.stars)===1?'estrela':'estrelas')+' para '+esc(ri.next[1]):'Você chegou ao nível mais alto!')+'</small></div></div>';
}
const STAR_HOW='Você ganha 1 estrela a cada resposta certa de primeira, 2 a 5 estrelas ao montar um quebra-cabeça e 5 estrelas ao concluir o desafio do dia.';
function missionBtn(d){
  const w=worlds(),left=w.filter(k=>!d[k]);
  if(!left.length)return '<p class="missiondone">Missão de hoje cumprida! Você pode jogar mais quando quiser.</p>';
  const k=left[0],cont=left.length<w.length;
  const bd=BADGE[k]||['★',''];
  return '<button class="btn primary mission" style="--c:var(--c-'+k+');--p:'+Math.round(100*(w.length-left.length)/w.length)+'%" data-go="menu"'+dataArg(k)+' aria-label="'+(cont?'Continuar':'Começar')+' minha missão: '+esc(TILE[k]||MODS[k].title)+'"><span class="mico" aria-hidden="true">'+bd[0]+'</span><span class="mtx"><b>'+(cont?'Continuar minha missão':'Começar minha missão')+'</b><small>Próximo: '+esc(TILE[k]||MODS[k].title)+'</small></span><span aria-hidden="true" class="mgo">›</span></button>';
}
function routineHTML(){
  const R=P.routine||[];
  if(!R.length)return '';
  const cur=R.findIndex(k=>!routineDone(k));
  return '<div class="xp routine"><div class="rx"><span>Minha rotina de hoje</span><span>'+R.filter(routineDone).length+'/'+R.length+'</span></div><div class="steps">'
    +R.map((k,i)=>{const done=routineDone(k),st=ROUTINE_STEPS[k],tag=done?'Feito':i===cur?'Agora':(cur>=0&&i===cur+1)?'Depois':'';
      return '<button class="step'+(done?' done':'')+(i===cur?' now':'')+'" data-act="step" data-k="'+k+'" aria-label="'+st[1]+(tag?', '+tag:'')+'"><span class="si">'+(done?'✓':st[0])+'</span><b>'+st[1]+'</b><small>'+tag+'</small></button>';}).join('')
    +'</div></div>';
}
function rdone(k){
  if(!P.rday||P.rday.d!==today())P.rday={d:today(),done:{}};
  P.rday.done[k]=true;save();
  if(view.name==='home')screens.home($('#main'));
}

/* apoio do adulto (modo mediado) */
const SUP=[['Sozinha(o)',0],['Com dica',1],['Com ajuda',2]];
const supportHTML=()=>'<div class="sup" role="group" aria-label="Nível de apoio dado pelo adulto"><span>Apoio:</span>'+SUP.map((s,i)=>'<button type="button" class="supchip'+(i===0?' on':'')+'" data-l="'+s[1]+'">'+s[0]+'</button>').join('')+'</div>';


/* ========== conteúdo: letras e sílabas ========== */
const LETTERS=[
['A','abelha','🐝','á'],['B','bola','⚽','bê'],['C','casa','🏠','cê'],['D','dado','🎲','dê'],['E','elefante','🐘','é'],
['F','flor','🌸','éfe'],['G','gato','🐱','gê'],['H','helicóptero','🚁','agá'],['I','igreja','⛪','i'],['J','jacaré','🐊','jota'],
['K','kiwi','🥝','cá'],['L','leão','🦁','éle'],['M','maçã','🍎','ême'],['N','navio','🚢','êne'],['O','ovo','🥚','ó'],
['P','pato','🦆','pê'],['Q','queijo','🧀','quê'],['R','rato','🐭','érre'],['S','sol','☀️','ésse'],['T','tartaruga','🐢','tê'],
['U','uva','🍇','u'],['V','vaca','🐮','vê'],['W','waffle','🧇','dáblio'],['X','xícara','☕','xis'],['Y','yakisoba','🍜','ípsilon'],['Z','zebra','🦓','zê']
];
const SYL=[
{s:['BO','LA'],e:'⚽'},{s:['GA','TO'],e:'🐱'},{s:['CA','SA'],e:'🏠'},{s:['PA','TO'],e:'🦆'},{s:['SA','PO'],e:'🐸'},
{s:['FA','DA'],e:'🧚'},{s:['VA','CA'],e:'🐮'},{s:['U','VA'],e:'🍇'},{s:['LU','A'],e:'🌙'},{s:['LI','VRO'],e:'📖'},
{s:['PEI','XE'],e:'🐟'},{s:['BO','NÉ'],e:'🧢'},{s:['MA','CA','CO'],e:'🐒'},{s:['BA','NA','NA'],e:'🍌'},{s:['SA','PA','TO'],e:'👟'},
{s:['TO','MA','TE'],e:'🍅'},{s:['PI','PO','CA'],e:'🍿'},{s:['A','BE','LHA'],e:'🐝'},{s:['FO','GUE','TE'],e:'🚀'},{s:['CO','E','LHO'],e:'🐰'},
{s:['ES','TRE','LA'],e:'⭐'},{s:['CA','VA','LO'],e:'🐴'},{s:['JA','CA','RÉ'],e:'🐊'}
];
const SYLPOOL=Array.from(new Set(SYL.reduce((a,x)=>a.concat(x.s),[])));
const WORDS=(()=>{
  const m={};
  LETTERS.forEach(l=>{if(['kiwi','waffle','yakisoba'].indexOf(l[1])<0)m[l[1]]=l[2];});
  SYL.forEach(x=>{m[x.s.join('').toLowerCase()]=x.e;});
  return Object.keys(m).map(w=>({w:w,e:m[w]}));
})();

/* ========== conteúdo: leitura ========== */
const SENT=[
{t:'O sol brilha no ___.',o:['céu','chão','mar'],a:'céu'},
{t:'A abelha faz ___.',o:['mel','pão','sopa'],a:'mel'},
{t:'O peixe vive na ___.',o:['água','terra','nuvem'],a:'água'},
{t:'Eu escovo os ___ todos os dias.',o:['dentes','livros','pratos'],a:'dentes'},
{t:'O passarinho canta na ___.',o:['árvore','panela','água'],a:'árvore'},
{t:'Eu leio um ___ antes de dormir.',o:['livro','sapato','copo'],a:'livro'},
{t:'Quando chove, eu uso o ___.',o:['guarda-chuva','chinelo','ventilador'],a:'guarda-chuva'},
{t:'O bolo é feito no ___.',o:['forno','sofá','jardim'],a:'forno'},
{t:'Na escola, a professora escreve na ___.',o:['lousa','cama','geladeira'],a:'lousa'},
{t:'O leão é o rei da ___.',o:['selva','cozinha','escola'],a:'selva'},
{t:'De noite, a ___ ilumina o céu.',o:['lua','mesa','bola'],a:'lua'},
{t:'A vaca dá ___.',o:['leite','suco','café'],a:'leite'}
];
const STORIES=[
{t:'O gato Bino',s:['Bino é um gato pequeno.','Ele gosta de brincar com uma bola azul.','Um dia, a bola rolou para debaixo do sofá.','Bino miou bem alto.','A Ana ouviu e pegou a bola para ele.'],
 q:[{q:'Qual é o nome do gato?',o:['Bino','Ana','Bola'],a:'Bino'},{q:'De que cor era a bola?',o:['Azul','Vermelha','Verde'],a:'Azul'},{q:'Onde a bola foi parar?',o:['Debaixo do sofá','Na cozinha','No jardim'],a:'Debaixo do sofá'}]},
{t:'A tartaruga Lia',s:['Lia é uma tartaruga muito lenta.','Todo dia ela caminha até o lago.','No caminho, ela encontra uma borboleta amarela.','As duas ficam amigas e passam a tarde ao sol.'],
 q:[{q:'Como é a Lia?',o:['Lenta','Rápida','Barulhenta'],a:'Lenta'},{q:'Quem a Lia encontra no caminho?',o:['Uma borboleta amarela','Um sapo verde','Um peixe'],a:'Uma borboleta amarela'}]},
{t:'Dia de chuva',s:['Hoje o céu está cinza.','A chuva começou a cair.','Pedro veste a capa e calça as botas.','Ele pula nas poças e ri muito.','Depois, toma um chocolate quente com a mãe.'],
 q:[{q:'O que Pedro veste?',o:['Uma capa','Um short','Uma fantasia'],a:'Uma capa'},{q:'Com quem ele toma chocolate quente?',o:['Com a mãe','Com o pai','Com a vovó'],a:'Com a mãe'},{q:'Como está o céu?',o:['Cinza','Azul','Rosa'],a:'Cinza'}]}
];

/* ========== conteúdo: inglês ========== */
const EN={
animais:{title:'Animais',d:'Dog, cat, bird...',g:'Dog',items:[
 {en:'dog',pt:'cachorro',e:'🐶'},{en:'cat',pt:'gato',e:'🐱'},{en:'bird',pt:'pássaro',e:'🐦'},{en:'fish',pt:'peixe',e:'🐟'},{en:'cow',pt:'vaca',e:'🐮'},
 {en:'horse',pt:'cavalo',e:'🐴'},{en:'rabbit',pt:'coelho',e:'🐰'},{en:'duck',pt:'pato',e:'🦆'},{en:'pig',pt:'porco',e:'🐷'},{en:'sheep',pt:'ovelha',e:'🐑'}]},
cores:{title:'Cores',d:'Red, blue, green...',g:'Red',items:[
 {en:'red',pt:'vermelho',c:'#E03131'},{en:'blue',pt:'azul',c:'#1C7ED6'},{en:'yellow',pt:'amarelo',c:'#FCC419'},{en:'green',pt:'verde',c:'#2F9E44'},{en:'orange',pt:'laranja',c:'#F76707'},
 {en:'purple',pt:'roxo',c:'#7048E8'},{en:'pink',pt:'rosa',c:'#F783AC'},{en:'black',pt:'preto',c:'#212529'},{en:'white',pt:'branco',c:'#FFFFFF'},{en:'brown',pt:'marrom',c:'#8D5524'}]},
numeros:{title:'Números',d:'One, two, three...',g:'1 2',items:[
 {en:'one',pt:'um',n:1},{en:'two',pt:'dois',n:2},{en:'three',pt:'três',n:3},{en:'four',pt:'quatro',n:4},{en:'five',pt:'cinco',n:5},
 {en:'six',pt:'seis',n:6},{en:'seven',pt:'sete',n:7},{en:'eight',pt:'oito',n:8},{en:'nine',pt:'nove',n:9},{en:'ten',pt:'dez',n:10}]},
frutas:{title:'Frutas',d:'Apple, banana, grape...',g:'Apple',items:[
 {en:'apple',pt:'maçã',e:'🍎'},{en:'banana',pt:'banana',e:'🍌'},{en:'grape',pt:'uva',e:'🍇'},{en:'orange',pt:'laranja',e:'🍊'},{en:'strawberry',pt:'morango',e:'🍓'},
 {en:'watermelon',pt:'melancia',e:'🍉'},{en:'pineapple',pt:'abacaxi',e:'🍍'},{en:'pear',pt:'pera',e:'🍐'},{en:'lemon',pt:'limão',e:'🍋'},{en:'cherry',pt:'cereja',e:'🍒'}]},
familia:{title:'Família',d:'Mother, father, baby...',g:'Mom',items:[
 {en:'mother',pt:'mãe',e:'👩'},{en:'father',pt:'pai',e:'👨'},{en:'sister',pt:'irmã',e:'👧'},{en:'brother',pt:'irmão',e:'👦'},
 {en:'baby',pt:'bebê',e:'👶'},{en:'grandma',pt:'vovó',e:'👵'},{en:'grandpa',pt:'vovô',e:'👴'}]},
frases:{title:'Palavrinhas úteis',d:'Hello, thank you...',g:'Hi!',items:[
 {en:'Hello',pt:'olá',e:'👋'},{en:'Good morning',pt:'bom dia',e:'🌅'},{en:'Good night',pt:'boa noite',e:'🌙'},
 {en:'Thank you',pt:'obrigado',e:'🙏'},{en:'Please',pt:'por favor',e:'🤲'},{en:'Goodbye',pt:'tchau',e:'🚶'}]}
};
const enVisual=it=>it.c?`<span class="swatch" style="background:${it.c}"></span>`:(it.n?`<span class="bignum">${it.n}</span>`:`<span class="emo">${it.e}</span>`);

/* ========== mais conteúdo (só para as atividades livres; a avaliação guiada continua usando os bancos originais) ========== */
const SYL_X=[{s:['BO','LO'],e:'🎂'},{s:['SO','PA'],e:'🍲'},{s:['CO','BRA'],e:'🐍'},{s:['UR','SO'],e:'🐻'},{s:['TI','GRE'],e:'🐯'},{s:['SI','NO'],e:'🔔'},
{s:['LU','VA'],e:'🧤'},{s:['ME','IA'],e:'🧦'},{s:['BA','LÃO'],e:'🎈'},{s:['RO','BÔ'],e:'🤖'},{s:['CHA','PÉU'],e:'🎩'},{s:['GI','RA','FA'],e:'🦒'},
{s:['SOR','VE','TE'],e:'🍦'},{s:['VI','O','LÃO'],e:'🎸'},{s:['PRE','SEN','TE'],e:'🎁'},{s:['RE','LÓ','GIO'],e:'⏰'},{s:['GA','LI','NHA'],e:'🐔'},
{s:['LA','RAN','JA'],e:'🍊'},{s:['ME','LAN','CI','A'],e:'🍉'},{s:['CO','RA','ÇÃO'],e:'❤️'},{s:['ES','CO','LA'],e:'🏫'}];
const WORDS_X=((l)=>{const s={};return l.filter(x=>{if(s[x.w]||s['e'+x.e])return false;s[x.w]=s['e'+x.e]=1;return true;});})(SYL_X.map(x=>({w:x.s.join('').toLowerCase(),e:x.e})).concat([['bolo','🎂'],['pizza','🍕'],['avião','✈️'],['trem','🚂'],['barco','⛵'],['nuvem','☁️'],['chuva','🌧️'],
 ['árvore','🌳'],['urso','🐻'],['pão','🍞'],['leite','🥛'],['suco','🧃'],['lápis','✏️'],['chave','🔑'],['mão','✋'],['olho','👁️'],['bicicleta','🚲'],['telefone','📞'],['tambor','🥁'],['carro','🚗'],['moto','🏍️'],['bruxa','🧙'],['vela','🕯️']].map(x=>({w:x[0],e:x[1]}))));
const SENT_X=[
{t:'O cachorro abana o ___.',o:['rabo','prato','livro'],a:'rabo'},{t:'Eu uso o ___ para escrever.',o:['lápis','garfo','travesseiro'],a:'lápis'},
{t:'No verão faz muito ___.',o:['calor','gelo','frio'],a:'calor'},{t:'A galinha bota ___.',o:['ovos','leite','pão'],a:'ovos'},
{t:'À noite eu durmo na ___.',o:['cama','pia','rua'],a:'cama'},{t:'O barco navega no ___.',o:['mar','sofá','ar'],a:'mar'},
{t:'O avião voa no ___.',o:['céu','mar','chão'],a:'céu'},{t:'Eu lavo as mãos com água e ___.',o:['sabão','areia','tinta'],a:'sabão'},
{t:'O carro tem quatro ___.',o:['rodas','asas','patas'],a:'rodas'},{t:'O pão é feito com ___.',o:['farinha','pedra','papel'],a:'farinha'},
{t:'A girafa tem o pescoço bem ___.',o:['comprido','curto','azul'],a:'comprido'},{t:'A professora ensina as crianças na ___.',o:['escola','praia','padaria'],a:'escola'},
{t:'Para ver as horas, olhamos o ___.',o:['relógio','sapato','pente'],a:'relógio'},{t:'O sorvete é bem ___.',o:['gelado','quente','duro'],a:'gelado'},
{t:'Antes de atravessar a rua, olho para os dois ___.',o:['lados','pés','pratos'],a:'lados'},{t:'O sapo pula na ___.',o:['lagoa','nuvem','cama'],a:'lagoa'},
{t:'Eu uso óculos para ___ melhor.',o:['ver','pular','comer'],a:'ver'},{t:'A formiga é muito ___.',o:['pequena','gigante','barulhenta'],a:'pequena'}];
STORIES.push(
{t:'O foguete de Théo',s:['Théo construiu um foguete com caixas de papelão.','Ele pintou de vermelho e colou uma estrela dourada.','O cachorro Max entrou como astronauta.','Eles contaram juntos: três, dois, um, decolar!','Na imaginação deles, o foguete chegou até a lua.'],
 q:[{q:'Com o que Théo fez o foguete?',o:['Caixas de papelão','Madeira','Areia'],a:'Caixas de papelão'},{q:'Quem foi o astronauta?',o:['Max','A lua','Théo'],a:'Max'},{q:'Até onde o foguete chegou?',o:['Até a lua','Até o mar','Até a escola'],a:'Até a lua'}]},
{t:'A festa da Malu',s:['Hoje é aniversário da Malu.','Ela está fazendo sete anos.','Os amigos trouxeram presentes e balões.','Todos cantaram parabéns e comeram bolo de morango.','Malu soprou as velas e fez um pedido.'],
 q:[{q:'Quantos anos a Malu faz?',o:['Sete','Dez','Três'],a:'Sete'},{q:'De que era o bolo?',o:['Morango','Chocolate','Cenoura'],a:'Morango'},{q:'O que a Malu fez com as velas?',o:['Soprou','Guardou','Comeu'],a:'Soprou'}]},
{t:'O jardim da vovó',s:['A vovó tem um jardim cheio de flores.','Tem rosas vermelhas, margaridas brancas e girassóis amarelos.','Toda manhã, ela rega as plantas com um regador azul.','As abelhas visitam as flores e a vovó sorri.'],
 q:[{q:'Quem cuida do jardim?',o:['A vovó','O vovô','O gato'],a:'A vovó'},{q:'De que cor são os girassóis?',o:['Amarelos','Brancos','Vermelhos'],a:'Amarelos'},{q:'Quem visita as flores?',o:['As abelhas','Os peixes','Os leões'],a:'As abelhas'}]});
Object.assign(EN,{
corpo:{title:'Corpo',d:'Eye, ear, nose...',g:'Eye',items:[{en:'eye',pt:'olho',e:'👁️'},{en:'ear',pt:'orelha',e:'👂'},{en:'nose',pt:'nariz',e:'👃'},{en:'mouth',pt:'boca',e:'👄'},{en:'hand',pt:'mão',e:'✋'},{en:'foot',pt:'pé',e:'🦶'},{en:'tooth',pt:'dente',e:'🦷'},{en:'arm',pt:'braço',e:'💪'}]},
escola:{title:'Escola',d:'Book, pencil, bag...',g:'Book',items:[{en:'book',pt:'livro',e:'📖'},{en:'pencil',pt:'lápis',e:'✏️'},{en:'bag',pt:'mochila',e:'🎒'},{en:'ruler',pt:'régua',e:'📏'},{en:'scissors',pt:'tesoura',e:'✂️'},{en:'school',pt:'escola',e:'🏫'},{en:'clock',pt:'relógio',e:'⏰'},{en:'paint',pt:'tinta',e:'🎨'}]},
comidas:{title:'Comidas',d:'Bread, milk, cake...',g:'Milk',items:[{en:'bread',pt:'pão',e:'🍞'},{en:'milk',pt:'leite',e:'🥛'},{en:'egg',pt:'ovo',e:'🥚'},{en:'cheese',pt:'queijo',e:'🧀'},{en:'rice',pt:'arroz',e:'🍚'},{en:'cake',pt:'bolo',e:'🎂'},{en:'pizza',pt:'pizza',e:'🍕'},{en:'juice',pt:'suco',e:'🧃'},{en:'ice cream',pt:'sorvete',e:'🍦'}]},
clima:{title:'Tempo',d:'Sun, rain, cloud...',g:'Sun',items:[{en:'sun',pt:'sol',e:'☀️'},{en:'rain',pt:'chuva',e:'🌧️'},{en:'cloud',pt:'nuvem',e:'☁️'},{en:'snow',pt:'neve',e:'❄️'},{en:'wind',pt:'vento',e:'💨'},{en:'rainbow',pt:'arco-íris',e:'🌈'},{en:'moon',pt:'lua',e:'🌙'},{en:'star',pt:'estrela',e:'⭐'}]},
roupas:{title:'Roupas',d:'Shirt, shoes, hat...',g:'Hat',items:[{en:'shirt',pt:'camiseta',e:'👕'},{en:'pants',pt:'calça',e:'👖'},{en:'shoes',pt:'sapatos',e:'👟'},{en:'hat',pt:'boné',e:'🧢'},{en:'dress',pt:'vestido',e:'👗'},{en:'socks',pt:'meias',e:'🧦'},{en:'gloves',pt:'luvas',e:'🧤'},{en:'glasses',pt:'óculos',e:'👓'}]},
transporte:{title:'Transportes',d:'Car, bus, plane...',g:'Car',items:[{en:'car',pt:'carro',e:'🚗'},{en:'bus',pt:'ônibus',e:'🚌'},{en:'bike',pt:'bicicleta',e:'🚲'},{en:'train',pt:'trem',e:'🚂'},{en:'plane',pt:'avião',e:'✈️'},{en:'boat',pt:'barco',e:'⛵'},{en:'truck',pt:'caminhão',e:'🚚'},{en:'rocket',pt:'foguete',e:'🚀'}]},
casa:{title:'Casa',d:'House, bed, door...',g:'Bed',items:[{en:'house',pt:'casa',e:'🏠'},{en:'bed',pt:'cama',e:'🛏️'},{en:'door',pt:'porta',e:'🚪'},{en:'key',pt:'chave',e:'🔑'},{en:'phone',pt:'telefone',e:'📞'},{en:'TV',pt:'televisão',e:'📺'},{en:'lamp',pt:'lâmpada',e:'💡'}]},
acoes:{title:'Ações',d:'Run, eat, sleep...',g:'Run',items:[{en:'run',pt:'correr',e:'🏃'},{en:'eat',pt:'comer',e:'🍽️'},{en:'sleep',pt:'dormir',e:'😴'},{en:'read',pt:'ler',e:'📖'},{en:'swim',pt:'nadar',e:'🏊'},{en:'sing',pt:'cantar',e:'🎤'},{en:'dance',pt:'dançar',e:'💃'},{en:'draw',pt:'desenhar',e:'🎨'}]}
});
const sylPool=()=>FIXED?SYL:SYL.concat(SYL_X);
const sentPool=()=>FIXED?SENT:SENT.concat(SENT_X);

/* ---- novos jogos ---- */
const RIMAS=[['gato','pato','rato','prato'],['bola','cola','sola','escola'],['pão','mão','chão','balão'],['casa','asa','brasa'],['dedo','medo','cedo'],['pente','dente','gente'],
 ['luz','cruz','capuz'],['leão','limão','feijão','coração'],['mala','bala','sala','fala'],['fada','nada','espada','estrada'],['festa','floresta','testa'],['anel','papel','pincel','cascavel'],
 ['sol','farol','lençol','anzol'],['rei','lei','grei'],['faca','vaca','placa','macaca']];
function qRima(){
  return pick(RIMAS,6).map(g=>{
    const w=pick(g,2),base=w[0],ans=w[1];
    const others=pick([].concat.apply([],RIMAS.filter(x=>x!==g)).filter(x=>g.indexOf(x)<0),3);
    return {dom:'ler',lab:'Rima com “'+base+'”',ans:ans,stem:`<span class="bigword w">${base}</span>`,prompt:'Qual palavra termina com o mesmo som?',say:[{t:'Qual palavra rima com '+base+'?'}],noauto:false,
      opts:shuffle([ans].concat(others)).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===ans})),cols:2,after:[{t:base+' rima com '+ans}]};
  });
}
const OPOS=[['grande','pequeno'],['alto','baixo'],['dia','noite'],['quente','frio'],['cheio','vazio'],['feliz','triste'],['rápido','devagar'],['aberto','fechado'],['claro','escuro'],['novo','velho'],['perto','longe'],['forte','fraco'],['molhado','seco'],['entrar','sair'],['subir','descer'],['liso','áspero']];
function qOpostos(){
  return pick(OPOS,6).map(pr=>{
    const f=rand(2),w=pr[f],ans=pr[1-f];
    const others=pick([].concat.apply([],OPOS.filter(x=>x!==pr)),3);
    return {dom:'comp',lab:'Oposto de “'+w+'”',ans:ans,stem:`<span class="bigword w">${w}</span>`,prompt:'Qual é o oposto?',say:[{t:'Qual é o oposto de '+w+'?'}],
      opts:shuffle([ans].concat(others)).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===ans})),cols:2,after:[{t:w+' é o contrário de '+ans}]};
  });
}
function qOrdemAlfa(){
  return pick(Array.from({length:24},(_,i)=>i+1),6).map(i=>{
    const after=rand(2)===1,base=LETTERS[i],ans=LETTERS[after?i+1:i-1];
    const others=pick(LETTERS.filter(x=>x[0]!==ans[0]&&x[0]!==base[0]),3);
    return {dom:'letra',lab:'Letra '+(after?'depois':'antes')+' de '+base[0],ans:ans[0],stem:`<span class="bigword w">${base[0]}</span>`,prompt:'Qual letra vem '+(after?'depois':'antes')+' desta no alfabeto?',
      say:[{t:'Qual letra vem '+(after?'depois':'antes')+' do '+base[3]+'?'}],opts:shuffle([ans].concat(others)).map(x=>({lab:x[0],h:`<span class="w">${x[0]}</span>`,ok:x===ans})),cols:2,after:[{t:ans[0]+', '+ans[3]}]};
  });
}
function qMaiMin(){
  return pick(LETTERS,6).map(L=>{
    const low=rand(2)===1,ans=low?L[0].toLowerCase():L[0];
    const others=pick(LETTERS.filter(x=>x[0]!==L[0]),3).map(x=>low?x[0].toLowerCase():x[0]);
    return {dom:'letra',lab:(low?'Minúscula':'Maiúscula')+' de '+L[0],ans:ans,stem:`<span class="bigword w">${low?L[0]:L[0].toLowerCase()}</span>`,prompt:low?'Toque na letra minúscula (pequena) que combina.':'Toque na letra maiúscula (grande) que combina.',
      say:[{t:low?'Qual é a letra minúscula do '+L[3]+'?':'Qual é a letra maiúscula do '+L[3]+'?'}],opts:shuffle([ans].concat(others)).map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===ans})),cols:2,after:[{t:L[3]}]};
  });
}
function qFalta(level){
  const out=[],seen=new Set();let g=0;
  while(out.length<8&&g++<200){
    const max=level===2?20:10,c=rand(max-2)+3,a=rand(c-1)+1,b=c-a,key=a+'_'+c;if(seen.has(key))continue;seen.add(key);
    out.push({dom:'calc',lab:a+' + ? = '+c,ans:b,stem:`<span class="eq">${a} + ❔ = ${c}</span>`,prompt:'Quanto falta para completar?',say:[{t:'Quanto falta para '+a+' chegar a '+c+'?'}],opts:numOpts(b),cols:2,after:[{t:a+' mais '+b+' é '+c}]});
  }
  return out;
}
function qMaior(){
  return Array.from({length:8},()=>{
    const a=rand(40)+1;let b=rand(40)+1;if(b===a)b=a+3;const big=rand(2)===0,ans=big?Math.max(a,b):Math.min(a,b);
    return {dom:'calc',lab:(big?'Maior':'Menor')+': '+a+' ou '+b,ans:ans,stem:`<div class="dots2"><span class="bignum">${a}</span><span class="plus">ou</span><span class="bignum">${b}</span></div>`,prompt:big?'Qual número é o MAIOR?':'Qual número é o MENOR?',
      say:[{t:big?'Qual número é o maior?':'Qual número é o menor?'}],opts:shuffle([a,b]).map(n=>({lab:String(n),h:`<span class="num">${n}</span>`,ok:n===ans})),cols:2,after:[{t:String(ans)}]};
  });
}
function qDobro(){
  return Array.from({length:8},(_,i)=>{
    const half=i%2===1,n=half?(rand(9)+1)*2:rand(10)+1,ans=half?n/2:n*2;
    return {dom:'calc',lab:(half?'Metade de ':'Dobro de ')+n,ans:ans,stem:`<span class="eq">${half?'Metade':'Dobro'} de ${n}</span>`,prompt:half?'Divida em duas partes iguais.':'É o mesmo número duas vezes.',
      say:[{t:'Qual é '+(half?'a metade':'o dobro')+' de '+n+'?'}],opts:numOpts(ans,[n]),cols:2,after:[{t:String(ans)}]};
  });
}
function qVizinho(){
  return Array.from({length:8},()=>{
    const n=rand(88)+6,after=rand(2)===1,ans=after?n+1:n-1;
    return {dom:'calc',lab:'Número '+(after?'depois':'antes')+' de '+n,ans:ans,stem:`<span class="eq">${n}</span>`,prompt:'Qual número vem '+(after?'logo depois':'logo antes')+'?',
      say:[{t:'Qual número vem '+(after?'depois':'antes')+' do '+n+'?'}],opts:numOpts(ans,[n]),cols:2,after:[{t:String(ans)}]};
  });
}
const CONT_E=['⭐','🍎','🐟','🎈','🍪','🚗','🌸','⚽','🐞','🍓'];
function qContar(){
  return Array.from({length:8},(_,i)=>{
    const n=i<3?rand(5)+2:rand(9)+4,e=CONT_E[rand(CONT_E.length)];
    return {dom:'calc',lab:'Contar '+n+' figuras',ans:n,stem:`<div class="dots2">${Array.from({length:n},()=>`<span class="emo sm">${e}</span>`).join('')}</div>`,prompt:'Quantas figuras tem?',say:[{t:'Quantas figuras tem?'}],opts:numOpts(n),cols:2,after:[{t:String(n)}]};
  });
}
const GRUPOS=[['🐶','🐱','🐰','🐻','🐯','🦁'],['🍎','🍌','🍇','🍓','🍉','🍊'],['🚗','🚌','🚲','✈️','🚂','⛵'],['⚽','🏀','🎾','🏐','🏈'],['👕','👖','🧦','🧢','🧤','👗'],['☀️','🌧️','⛈️','❄️','🌈','☁️'],['📖','✏️','🎒','📏','✂️']];
function qIntruso(){
  return Array.from({length:6},()=>{
    const gs=pick(GRUPOS,2),mine=pick(gs[0],3),odd=pick(gs[1],1)[0];
    return {dom:'aten',lab:'Qual não combina',ans:odd,stem:'<span class="stemtext">Qual não combina com os outros?</span>',prompt:'Três são do mesmo grupo. Ache o que não é.',say:[{t:'Qual figura não combina com as outras?'}],
      opts:shuffle(mine.concat([odd])).map(x=>({lab:x,h:`<span class="emo">${x}</span>`,ok:x===odd})),cols:2};
  });
}

/* ========== módulos ========== */
/* ---- mais conteúdo (só prática livre; a avaliação usa apenas o conteúdo base) ---- */
SYL_X.push({s:['JA','CA','RÉ'],e:'🐊'},{s:['PE','TE','CA'],e:'🥎'},{s:['CA','MI','SA'],e:'👕'},{s:['SA','PO','TE'],e:'🧦'},{s:['TE','LE','FO','NE'],e:'📞'},
 {s:['MA','CA','CO'],e:'🐒'},{s:['PI','PO','CA'],e:'🍿'},{s:['BA','NA','NA'],e:'🍌'},{s:['TO','MA','TE'],e:'🍅'},{s:['CE','NOU','RA'],e:'🥕'},
 {s:['FO','GUE','TE'],e:'🚀'},{s:['A','BE','LHA'],e:'🐝'},{s:['TA','TU'],e:'🦔'},{s:['CA','VA','LO'],e:'🐴'},{s:['PA','TO'],e:'🦆'});
(()=>{const have=new Set(WORDS.concat(WORDS_X).map(x=>x.w));const haveE=new Set(WORDS.concat(WORDS_X).map(x=>x.e));
  [['foguete','🚀'],['abelha','🐝'],['cavalo','🐴'],['pato','🦆'],['banana','🍌'],['tomate','🍅'],['cenoura','🥕'],['macaco','🐒'],['jacaré','🐊'],['camisa','👕'],
   ['pipoca','🍿'],['coruja','🦉'],['sapo','🐸'],['peixe','🐟'],['coelho','🐰'],['nuvem','☁️'],['estrela','⭐'],['vulcão','🌋'],['tesoura','✂️'],['guitarra','🎸']]
   .forEach(a=>{if(!have.has(a[0])&&!haveE.has(a[1])){have.add(a[0]);haveE.add(a[1]);WORDS_X.push({w:a[0],e:a[1]});}});})();
SENT_X.push(
{t:'A abelha faz ___.',o:['mel','sopa','gelo'],a:'mel'},{t:'A lua aparece à ___.',o:['noite','manhã','tarde'],a:'noite'},
{t:'O peixe vive na ___.',o:['água','areia seca','árvore'],a:'água'},{t:'A vaca dá ___.',o:['leite','suco','chá'],a:'leite'},
{t:'Eu escovo os ___ depois de comer.',o:['dentes','sapatos','livros'],a:'dentes'},{t:'O sol é muito ___.',o:['quente','frio','gelado'],a:'quente'},
{t:'A bicicleta tem duas ___.',o:['rodas','asas','portas'],a:'rodas'},{t:'Eu guardo os brinquedos na ___.',o:['caixa','panela','pia'],a:'caixa'},
{t:'O passarinho faz o ninho na ___.',o:['árvore','geladeira','mesa'],a:'árvore'},{t:'Quando chove, eu abro o ___.',o:['guarda-chuva','garfo','livro'],a:'guarda-chuva'},
{t:'A tartaruga anda muito ___.',o:['devagar','rápido','alto'],a:'devagar'},{t:'Eu bebo água no ___.',o:['copo','sapato','chapéu'],a:'copo'});
STORIES.push(
{t:'A abelha Zuzu',s:['Zuzu é uma abelha trabalhadeira.','Toda manhã ela voa até o jardim.','Ela pousa nas flores amarelas e colhe o néctar.','À tarde, volta para a colmeia e faz mel com as amigas.'],
 q:[{q:'O que a Zuzu faz com o néctar?',o:['Mel','Suco','Bolo'],a:'Mel'},{q:'Quando ela voa até o jardim?',o:['De manhã','De noite','Na hora do jantar'],a:'De manhã'},{q:'De que cor são as flores?',o:['Amarelas','Roxas','Brancas'],a:'Amarelas'}]},
{t:'O piquenique',s:['No sábado, a família foi ao parque.','Eles estenderam uma toalha na grama.','Lia levou sanduíches e Davi levou suco de uva.','Depois de comer, todos jogaram bola até o sol se pôr.'],
 q:[{q:'Para onde a família foi?',o:['Ao parque','À praia','À escola'],a:'Ao parque'},{q:'Quem levou o suco?',o:['Davi','Lia','A mãe'],a:'Davi'},{q:'O que fizeram depois de comer?',o:['Jogaram bola','Dormiram','Pintaram'],a:'Jogaram bola'}]},
{t:'O robô Zeca',s:['Zeca é um robô pequeno e prateado.','Ele ajuda a arrumar o quarto de Bia.','Zeca guarda os livros na estante e os carrinhos na caixa.','Bia agradece e dá um abraço no amigo de lata.'],
 q:[{q:'Como é o Zeca?',o:['Um robô pequeno','Um gato grande','Um pássaro'],a:'Um robô pequeno'},{q:'Onde ele guarda os livros?',o:['Na estante','Na pia','No jardim'],a:'Na estante'},{q:'O que Bia faz no final?',o:['Dá um abraço','Chora','Vai embora'],a:'Dá um abraço'}]});
Object.assign(EN,{
brinquedos:{title:'Brinquedos',d:'Ball, doll, kite...',g:'Toy',items:[
 {en:'ball',pt:'bola',e:'⚽'},{en:'kite',pt:'pipa',e:'🪁'},{en:'doll',pt:'boneca',e:'🪆'},{en:'teddy bear',pt:'ursinho de pelúcia',e:'🧸'},{en:'robot',pt:'robô',e:'🤖'},
 {en:'puzzle',pt:'quebra-cabeça',e:'🧩'},{en:'balloon',pt:'balão',e:'🎈'},{en:'drum',pt:'tambor',e:'🥁'},{en:'car',pt:'carrinho',e:'🚗'},{en:'train',pt:'trem',e:'🚂'}]},
profissoes:{title:'Profissões',d:'Doctor, teacher, chef...',g:'Job',items:[
 {en:'doctor',pt:'médico',e:'🧑‍⚕️'},{en:'teacher',pt:'professor',e:'🧑‍🏫'},{en:'chef',pt:'cozinheiro',e:'🧑‍🍳'},{en:'farmer',pt:'agricultor',e:'🧑‍🌾'},{en:'firefighter',pt:'bombeiro',e:'🧑‍🚒'},
 {en:'astronaut',pt:'astronauta',e:'🧑‍🚀'},{en:'artist',pt:'artista',e:'🧑‍🎨'},{en:'pilot',pt:'piloto',e:'🧑‍✈️'},{en:'police officer',pt:'policial',e:'👮'},{en:'singer',pt:'cantor',e:'🧑‍🎤'}]},
natureza:{title:'Natureza',d:'Tree, flower, moon...',g:'Sun',items:[
 {en:'tree',pt:'árvore',e:'🌳'},{en:'flower',pt:'flor',e:'🌸'},{en:'sun',pt:'sol',e:'☀️'},{en:'moon',pt:'lua',e:'🌙'},{en:'star',pt:'estrela',e:'⭐'},
 {en:'mountain',pt:'montanha',e:'⛰️'},{en:'sea',pt:'mar',e:'🌊'},{en:'cloud',pt:'nuvem',e:'☁️'},{en:'rainbow',pt:'arco-íris',e:'🌈'},{en:'leaf',pt:'folha',e:'🍃'}]}
});

STORIES.push(
{t:'O dia de chuva',s:['Pedro olhou pela janela e viu a chuva cair.','A mãe fez um bolo de milho para o lanche.','Depois, Pedro vestiu a capa amarela e pulou nas poças.','À noite, ele tomou chocolate quente e dormiu feliz.'],
 q:[{q:'De que cor era a capa do Pedro?',o:['Amarela','Azul','Vermelha'],a:'Amarela'},{q:'O que a mãe fez?',o:['Um bolo de milho','Uma sopa','Um suco'],a:'Um bolo de milho'},{q:'Onde o Pedro pulou?',o:['Nas poças','No sofá','Na cama'],a:'Nas poças'}]},
{t:'A pipa da Duda',s:['Duda ganhou uma pipa vermelha.','No sábado, ela foi até a praça.','O vento estava forte, e a pipa subiu bem alto.','Duda segurou a linha com as duas mãos e sorriu.'],
 q:[{q:'De que cor era a pipa?',o:['Vermelha','Verde','Rosa'],a:'Vermelha'},{q:'Aonde a Duda foi?',o:['À praça','À escola','Ao mercado'],a:'À praça'},{q:'Como estava o vento?',o:['Forte','Parado','Gelado'],a:'Forte'}]},
{t:'O jardim da vovó',s:['A vovó Rosa tem um jardim cheio de flores.','Todas as manhãs, ela rega as plantas.','Uma abelha vem visitar as flores amarelas.','Quando as flores crescem, a vovó faz um buquê para a neta.'],
 q:[{q:'Qual é o nome da vovó?',o:['Rosa','Lia','Ana'],a:'Rosa'},{q:'O que a vovó faz de manhã?',o:['Rega as plantas','Faz bolo','Vai à praia'],a:'Rega as plantas'},{q:'Quem visita as flores amarelas?',o:['Uma abelha','Um gato','Um cavalo'],a:'Uma abelha'}]},
{t:'O cachorro Tobi',s:['Tobi é um cachorro cor de caramelo.','Ele adora passear no parque.','Um dia, Tobi achou um osso grande debaixo da árvore.','Então ele escondeu o osso no quintal.'],
 q:[{q:'Qual é a cor do Tobi?',o:['Caramelo','Preto','Branco'],a:'Caramelo'},{q:'Onde o Tobi gosta de passear?',o:['No parque','Na escola','No mar'],a:'No parque'},{q:'Onde ele escondeu o osso?',o:['No quintal','No sofá','Na cozinha'],a:'No quintal'}]}
);
Object.assign(EN,{
esportes:{title:'Esportes',d:'Soccer, swim, dance...',g:'Run',items:[
 {en:'basketball',pt:'basquete',e:'🏀'},{en:'volleyball',pt:'vôlei',e:'🏐'},{en:'tennis',pt:'tênis',e:'🎾'},{en:'surf',pt:'surfar',e:'🏄'},
 {en:'skate',pt:'skate',e:'🛹'},{en:'golf',pt:'golfe',e:'⛳'},{en:'karate',pt:'caratê',e:'🥋'},{en:'fishing',pt:'pescar',e:'🎣'},{en:'medal',pt:'medalha',e:'🏅'},{en:'trophy',pt:'troféu',e:'🏆'}]},
verduras:{title:'Legumes e verduras',d:'Carrot, tomato, corn...',g:'Corn',items:[
 {en:'carrot',pt:'cenoura',e:'🥕'},{en:'tomato',pt:'tomate',e:'🍅'},{en:'potato',pt:'batata',e:'🥔'},{en:'corn',pt:'milho',e:'🌽'},{en:'onion',pt:'cebola',e:'🧅'},
 {en:'lettuce',pt:'alface',e:'🥬'},{en:'broccoli',pt:'brócolis',e:'🥦'},{en:'cucumber',pt:'pepino',e:'🥒'},{en:'garlic',pt:'alho',e:'🧄'},{en:'mushroom',pt:'cogumelo',e:'🍄'}]},
sentimentos:{title:'Sentimentos',d:'Happy, sad, sleepy...',g:'Happy',items:[
 {en:'happy',pt:'feliz',e:'😀'},{en:'sad',pt:'triste',e:'😢'},{en:'angry',pt:'bravo',e:'😠'},{en:'scared',pt:'assustado',e:'😨'},
 {en:'surprised',pt:'surpreso',e:'😮'},{en:'cold',pt:'com frio',e:'🥶'},{en:'hot',pt:'com calor',e:'🥵'},{en:'sick',pt:'doente',e:'🤒'},{en:'in love',pt:'apaixonado',e:'😍'}]},
bichos:{title:'Bichinhos',d:'Bee, ant, frog, snake...',g:'Bee',items:[
 {en:'butterfly',pt:'borboleta',e:'🦋'},{en:'bee',pt:'abelha',e:'🐝'},{en:'ant',pt:'formiga',e:'🐜'},{en:'spider',pt:'aranha',e:'🕷️'},{en:'snail',pt:'caracol',e:'🐌'},
 {en:'ladybug',pt:'joaninha',e:'🐞'},{en:'caterpillar',pt:'lagarta',e:'🐛'},{en:'frog',pt:'sapo',e:'🐸'},{en:'turtle',pt:'tartaruga',e:'🐢'},{en:'snake',pt:'cobra',e:'🐍'}]},
espaco:{title:'Espaço',d:'Planet, rocket, astronaut...',g:'Moon',items:[
 {en:'planet',pt:'planeta',e:'🪐'},{en:'Earth',pt:'Terra',e:'🌍'},{en:'telescope',pt:'telescópio',e:'🔭'},
 {en:'satellite',pt:'satélite',e:'🛰️'},{en:'alien',pt:'alienígena',e:'👽'},{en:'flying saucer',pt:'disco voador',e:'🛸'},{en:'comet',pt:'cometa',e:'☄️'},{en:'galaxy',pt:'galáxia',e:'🌌'}]},
cidade:{title:'Cidade',d:'Hospital, school, bank...',g:'City',items:[
 {en:'hospital',pt:'hospital',e:'🏥'},{en:'museum',pt:'museu',e:'🏛️'},{en:'bank',pt:'banco',e:'🏦'},{en:'store',pt:'loja',e:'🏪'},{en:'church',pt:'igreja',e:'⛪'},
 {en:'bridge',pt:'ponte',e:'🌉'},{en:'traffic light',pt:'semáforo',e:'🚦'},{en:'hotel',pt:'hotel',e:'🏨'},{en:'castle',pt:'castelo',e:'🏰'},{en:'factory',pt:'fábrica',e:'🏭'}]}
});

const MODS={
letras:{title:'Letras e sílabas',sub:'Conheça o alfabeto, junte sílabas e descubra com qual letra cada palavra começa.',glyph:'Aa',
  acts:[{id:'explorar',t:'Conhecer as letras',d:'Toque na letra e escute',g:'A'},{id:'silabas',t:'Montar palavras',d:'Junte as sílabas na ordem',g:'BO'},{id:'inicial',t:'Qual letra começa?',d:'Ouça a palavra e escolha a letra',g:'?'},{id:'achar',t:'Ache a letra',d:'Ouça o nome e toque na letra',g:'Bê'},{id:'silfalta',t:'Qual sílaba falta?',d:'Complete a palavra',g:'BO_'}]},
leitura:{title:'Leitura',sub:'Leia palavras, complete frases e ouça histórias curtas. O botão Ouvir ajuda quando travar.',glyph:'Lê',
  acts:[{id:'palavra',t:'Palavra e figura',d:'Leia a palavra e ache a figura',g:'Ba'},{id:'frase',t:'Complete a frase',d:'Escolha a palavra que falta',g:'__'},{id:'historias',t:'Histórias',d:'Ouça, leia e responda',g:'Li'}]},
contas:{title:'Números',sub:'Somar, subtrair e tabuada. A voz lê cada conta em voz alta.',glyph:'2+3',
  acts:[{id:'n1',t:'Até 10',d:'Somar e subtrair com bolinhas',g:'10'},{id:'n2',t:'Até 20',d:'Contas um pouco maiores',g:'20'},{id:'n3',t:'Tabuada',d:'Vezes 2, 3, 4, 5 e 10',g:'×'},{id:'n4',t:'Problemas',d:'Pequenas histórias com contas',g:'?'}]},
mente:{title:'Mente',sub:'Jogos de atenção, memória e lógica. Observe, lembre e descubra o que vem depois.',glyph:'🧠',
  acts:[{id:'diferente',t:'Ache o diferente',d:'Atenção visual',g:'👀'},{id:'memoria',t:'Memória',d:'Olhe, guarde e lembre',g:'🤔'},{id:'padrao',t:'O que vem depois?',d:'Padrões e sequências',g:'🔁'}]},
puzzle:{title:'Quebra-cabeça',sub:'Troque as peças de lugar até a imagem ficar completa.',glyph:ICON.piece,
  acts:[{id:'p1',t:'Fácil',d:'4 peças',g:'4'},{id:'p2',t:'Médio',d:'6 peças',g:'6'},{id:'p3',t:'Difícil',d:'9 peças',g:'9'},{id:'p4',t:'Muito difícil',d:'16 peças',g:'16',bands:['m2','b1','teen']},{id:'p5',t:'Super difícil',d:'25 peças, sem borda verde',g:'25',bands:['m2','b1','teen']}]},
ingles:{title:'Inglês',sub:'Ouça as palavras em inglês, repita em voz alta e depois jogue.',glyph:'Hi!',
  acts:Object.keys(EN).map(k=>({id:k,t:EN[k].title,d:EN[k].d,g:EN[k].g})).concat([{id:'mix',t:'Desafio misto',d:'Perguntas de todos os temas',g:'?'}])}
};
const MNAME={letras:'Letras',leitura:'Leitura',contas:'Números',mente:'Mente',puzzle:'Quebra-cabeça',ingles:'Inglês'};

/* ========== perguntas (jogos de escolha) ========== */
function qLetraInicial(){
  return pick(LETTERS,6).map(L=>{
    const others=pick(LETTERS.filter(x=>x[0]!==L[0]),2).map(x=>x[0]);
    const letters=shuffle([L[0]].concat(others));
    return {dom:'fon',lab:'Letra inicial de '+L[1],ans:L[0],stem:`<span class="emo xl">${L[2]}</span>`,prompt:'Com qual letra começa o nome da figura?',say:[{t:'Com qual letra começa '+L[1]+'?'}],
      opts:letters.map(x=>({h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:3,after:[{t:L[1]}]};
  });
}
function qPalavraFigura(){
  return pickWords(6).map(it=>{
    const others=pick(allWords().filter(x=>x.w!==it.w&&x.e!==it.e),3);
    return {dom:'ler',lab:'Ler a palavra “'+it.w+'”',ans:it.w,stem:`<span class="bigword w">${it.w}</span>`,prompt:'Leia a palavra e toque na figura certa.',say:[{t:it.w}],noauto:true,
      opts:shuffle([it].concat(others)).map(x=>({lab:x.w,h:`<span class="emo">${x.e}</span>`,ok:x===it})),cols:2,after:[{t:it.w}]};
  });
}
function qFrase(){
  return pick(sentPool(),6).map(it=>{
    const stem=esc(it.t).replace('___','<span class="blank">&nbsp;&nbsp;&nbsp;</span>');
    return {dom:'comp',lab:it.t.replace('___','…'),ans:it.a,stem:`<span class="stemtext">${stem}</span>`,prompt:'Qual palavra completa a frase?',say:[{t:it.t.replace('___',', ... ,')}],noauto:true,
      opts:shuffle(it.o).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===it.a})),cols:1,after:[{t:it.t.replace('___',it.a)}]};
  });
}
function storyQs(i){
  return STORIES[i].q.map(q=>({dom:'comp',lab:q.q,ans:q.a,stem:`<span class="stemtext">${esc(q.q)}</span>`,prompt:'Se precisar, volte e ouça a história de novo.',say:[{t:q.q}],noauto:true,
    opts:shuffle(q.o).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===q.a})),cols:1}));
}
function numOpts(ans,extra){
  const set=new Set([ans]);
  const cand=shuffle((extra||[]).concat([ans-1,ans+1,ans-2,ans+2,ans+3,ans-3,ans+10,ans-10]).filter(x=>x>=0&&x!==ans));
  for(const x of cand){if(set.size>=4)break;set.add(x);}
  return shuffle(Array.from(set)).map(n=>({h:`<span class="num">${n}</span>`,ok:n===ans}));
}
const dots=n=>'<i></i>'.repeat(n);
const objs=n=>hasInt()?Array.from({length:n},()=>'<span class="emo sm">'+INT_EMOJI[S.interest][0]+'</span>').join(''):dots(n);
const gone=n=>hasInt()?Array.from({length:n},()=>'<span class="emo sm gone">'+INT_EMOJI[S.interest][0]+'</span>').join(''):'<i class="gone"></i>'.repeat(n);
function mathQs(level){
  const out=[],seen=new Set();let guard=0;
  const NAMES=S.skin==='algodao'?['Ana','Lia','Bia','Duda','Malu','Alice']:S.skin==='mundo'?['Ana','Pedro','Lia','Davi','Bia','Caio']:['Pedro','Davi','Caio','Théo','Enzo','Lucas'];
  const ITEMS=hasInt()?INT_ITEMS[S.interest]:[{w:'balas',g:'as'},{w:'figurinhas',g:'as'},{w:'carrinhos',g:'os'},{w:'livros',g:'os'},{w:'biscoitos',g:'os'},{w:'bolinhas',g:'as'}];
  while(out.length<8&&guard++<400){
    let a,b,op,ans,key,q;
    if(level===1){
      op=rand(2)?'+':'−';
      if(op==='+'){a=rand(9)+1;b=rand(10-a)+1;ans=a+b;}else{a=rand(9)+2;b=rand(a-1)+1;ans=a-b;}
    }else if(level===2){
      op=rand(2)?'+':'−';
      if(op==='+'){a=rand(15)+3;b=rand(20-a-1)+2;ans=a+b;}else{a=rand(10)+11;b=rand(a-2)+2;ans=a-b;}
    }else if(level===3){
      op='×';a=[2,3,4,5,10][rand(5)];b=rand(10)+1;ans=a*b;
    }else{
      op=rand(2)?'+':'−';
      if(op==='+'){a=rand(12)+3;b=rand(20-a-1)+2;ans=a+b;}else{a=rand(10)+11;b=rand(a-2)+2;ans=a-b;}
    }
    key=a+op+b;if(seen.has(key))continue;seen.add(key);
    if(level===4){
      const nm=NAMES[rand(NAMES.length)],it=ITEMS[rand(ITEMS.length)];
      const text=op==='+'?`${nm} tem ${a} ${it.w}. Ganhou mais ${b}. Quant${it.g} ${it.w} ${nm} tem agora?`:`${nm} tinha ${a} ${it.w}. Deu ${b} para um amigo. Quant${it.g} ${it.w} sobraram?`;
      q={stem:`<span class="stemtext">${esc(text)}</span>`,prompt:'Pense com calma e escolha a resposta.',say:[{t:text}],opts:numOpts(ans),cols:2};
    }else{
      const word=op==='+'?'mais':op==='−'?'menos':'vezes';
      let vis='';
      if(level===1){
        vis=op==='+'?`<div class="dots2"><span class="grp">${objs(a)}</span><span class="plus">+</span><span class="grp g2">${objs(b)}</span></div>`
                    :`<div class="dots2"><span class="grp">${objs(a-b)}${gone(b)}</span></div>`;
      }
      q={stem:`${vis}<span class="eq">${a} ${op} ${b} = ?</span>`,prompt:level===1&&op==='−'?'As bolinhas tracejadas foram tiradas.':'Quanto é?',
         say:[{t:`Quanto é ${a} ${word} ${b}?`}],opts:numOpts(ans,op==='×'?[ans+a,ans-a,ans+b]:[]),cols:2};
    }
    q.dom='calc';q.lvl=level;q.lab=(level===4?'Problema ':'')+a+' '+op+' '+b;q.ans=ans;
    q.after=[{t:`${ans}`}];
    out.push(q);
  }
  return out;
}
function qIngles(p){return qInglesRaw(p).map(q=>{q.dom='ing';q.lab=q.after[0].t;return q;});}
function qInglesRaw(poolIn){
  const seenEn=new Set();
  const seenVis=new Set();
  const pool=poolIn.filter(x=>{const k=x.en.toLowerCase();if(seenEn.has(k))return false;const v=x.e||x.c||(x.n!=null?'n'+x.n:'');if(v&&seenVis.has(v))return false;seenEn.add(k);if(v)seenVis.add(v);return true;});
  const items=pick(pool,Math.min(6,pool.length));
  const types=shuffle(['A','B','C','A','B','C']);
  return items.map((it,idx)=>{
    const t=types[idx%types.length];
    const others=shuffle(pool.filter(x=>x!==it&&x.pt!==it.pt)).slice(0,3);
    const four=shuffle([it].concat(others));
    const after=[{t:it.en,lang:'en-US'},{t:it.pt,lang:'pt-BR'}];
    if(t==='A')return {stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na figura certa.',say:[{t:it.en,lang:'en-US',rate:S.rate*0.9}],
      opts:four.map(x=>({h:enVisual(x),ok:x===it})),cols:2,after};
    if(t==='B')return {stem:enVisual(it),prompt:'Como se diz em inglês?',say:[{t:'Como se diz em inglês?'}],
      opts:four.map(x=>({h:`<span class="otext">${esc(x.en)}</span>`,ok:x===it})),cols:2,after};
    return {stem:`<span class="stemtext">${esc(it.en)}</span>`,prompt:'O que essa palavra quer dizer?',say:[{t:it.en,lang:'en-US',rate:S.rate*0.9}],
      opts:four.map(x=>({h:`<span class="otext">${esc(x.pt)}</span>`,ok:x===it})),cols:2,after};
  });
}

/* ========== navegação ========== */
const app=$('#app');
let view={name:'home'};
const screens={};
const ACTS={};
const actions={};
/* navegação ligada ao histórico: o botão voltar do celular volta uma tela */
let hist=[],hpos=0,HOK=true;
const sameView=(a,b)=>!!a&&!!b&&a.name===b.name&&JSON.stringify(a.arg||null)===JSON.stringify(b.arg||null);
function go(name,arg,opt){
  stopSpeech();
  const ent={name:name,arg:arg};
  view={name:name,arg:arg};
  if(opt&&opt.replace){hist[hpos]=ent;try{history.replaceState({i:hpos},'');}catch(e){}}
  else{hist=hist.slice(0,hpos+1);hist.push(ent);hpos=hist.length-1;try{history.pushState({i:hpos},'');}catch(e){HOK=false;}}
  NAVFOCUS=true;render();try{window.scrollTo(0,0);}catch(e){}
}
function backTo(name,arg){
  if(HOK&&hpos>0&&sameView(hist[hpos-1],{name:name,arg:arg}))history.back();
  else go(name,arg,{replace:true});
}
window.addEventListener('popstate',e=>{
  const i=e.state&&typeof e.state.i==='number'?e.state.i:0;
  stopSpeech();
  const ent=hist[i]||{name:P?'home':'who'};
  hist[i]=ent;hpos=i;
  view={name:ent.name,arg:ent.arg};
  NAVFOCUS=true;render();try{window.scrollTo(0,0);}catch(x){}
});
const dataArg=a=>a===undefined?'':` data-arg="${esc(JSON.stringify(a))}"`;
const backBtn=(name,arg)=>`<button class="back" data-go="${name}"${dataArg(arg)}>‹ Voltar</button>`;

function headerHTML(){
  return `<header class="top"><h1 class="sr">Mundo das Descobertas</h1><button class="brand" data-go="home" aria-label="Início">${S.skin==='mundo'?`<span class="logo" role="img" aria-label="Mundo das Descobertas">${GLOBE}<span class="lg"><i>Mundo das</i><b>Descobertas</b></span></span>`:`<img class="mascot hd" src="${MIMG.head}" alt=""><span>Mundo das <b>Descobertas</b></span>`}</button>
  <div class="tools">${S.reinf!=='stars'?'':`<span class="starpill" aria-label="${S.stars} estrelas">${ICON.star}<b id="starN">${S.stars}</b></span>`}${P&&S.pausebtn?`<button class="iconbtn" data-act="pause" aria-label="Pausa">${ICON_PAUSE}</button>`:''}
  <button class="iconbtn" data-act="sound" aria-pressed="${S.sound}" aria-label="${S.sound?'Desligar o som':'Ligar o som'}">${S.sound?ICON.speaker:ICON.mute}</button>
  ${P?`<button class="chip hdchip" data-go="who">${esc(P.name.split(' ')[0])}</button>`:''}<button class="iconbtn" data-go="parents" aria-label="Área dos adultos e configurações">${ICON_GEAR}</button></div></header>`;
}
function addStars(n){
  if(S.reinf==='none')return;
  S.stars+=n;save();
  const e=$('#starN');
  if(e){e.textContent=S.stars;const p=e.parentNode;p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump');}
}
const NAVS=[['home','Início','M3 11.5L12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],['progress','Progresso','M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z'],['achv','Conquistas','M7 3h10v3h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 16.9V19h3v2H8v-2h3v-2.1A5 5 0 0 1 8.3 13H8a4 4 0 0 1-4-4V6h3zM6 8v1a2 2 0 0 0 1.2 1.8A9 9 0 0 1 7 8zm12 0h-1.2a9 9 0 0 1-.2 2.8A2 2 0 0 0 18 9z'],['who','Perfil','M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z']];
const NAV_ON={home:'home',menu:'home',proj:'home',projv:'home',projs:'home',projfolio:'home',progress:'progress',achv:'achv',armario:'achv',who:'who',pform:'who'};
function navHTML(){
  const show=S.skin==='mundo'&&P&&NAV_ON[view.name];
  document.body.classList.toggle('hasnav',!!show);
  if(!show)return '';
  return '<nav class="bnav" aria-label="Menu principal">'+NAVS.map(n=>'<button data-go="'+n[0]+'"'+(NAV_ON[view.name]===n[0]?' aria-current="page"':'')+'><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="'+n[2]+'"/></svg><span>'+n[1]+'</span></button>').join('')+'</nav>';
}
function focusMain(){
  const mm=$('#main');if(!mm)return;const ae=document.activeElement;
  if(ae&&ae!==document.body&&mm.contains(ae))return;
  mm.setAttribute('tabindex','-1');try{mm.focus({preventScroll:true});}catch(x){}
}
actions.skipmain=()=>{const mm=$('#main');if(mm){mm.setAttribute('tabindex','-1');mm.focus();}};
function render(){
  const bare=S.privOk!==PRIV_V;
  if(bare&&view.name!=='privacy')view={name:'intro'};
  else if(!P&&['who','pform','pin','privacy'].indexOf(view.name)<0)view={name:'who'};
  gateAdult();
  gateLic();
  document.body.dataset.view=view.name;
  {const a=view.arg,w=typeof a==='string'?a:(a&&a.m)||'';if((view.name==='menu'||view.name==='act')&&w)document.body.dataset.world=w;else delete document.body.dataset.world;}
  if(bare)document.body.classList.remove('hasnav');
  app.innerHTML=bare?'<main id="main"></main>':'<button class="skip" data-act="skipmain">Ir para o conteúdo</button>'+(S.skin==='mundo'?'<div class="grass" aria-hidden="true"></div>':'')+headerHTML()+'<main id="main"></main>'+navHTML();
  const f=screens[view.name]||screens.home;
  f($('#main'),view.arg);
  if(NAVFOCUS){NAVFOCUS=false;focusMain();}
}
let NAVFOCUS=false;
app.addEventListener('click',e=>{
  if(S.pin&&ADULT_V.indexOf(view.name)>=0&&!adultOk()){render();return;}
  if(UNLOCK&&ADULT_V.indexOf(view.name)>=0)ULAST=Date.now();
  const cf=e.target.closest('.cfig:not(.sm)');if(cf&&actions.capi&&(cf.closest('.hero2')||cf.closest('.mcap'))&&!cf.closest('.armprev')){actions.capi(cf);return;}
  const g=e.target.closest('[data-go]');
  if(g){
    sfx.tap();
    if(g.dataset.go==='who'&&S.shared&&P&&!g.classList.contains('back')){sharedLogout();return;}
    let arg;try{arg=g.dataset.arg?JSON.parse(g.dataset.arg):undefined;}catch(x){}
    if(g.classList.contains('back'))backTo(g.dataset.go,arg);else go(g.dataset.go,arg);return;
  }
  const a=e.target.closest('[data-act]');
  if(a&&actions[a.dataset.act])actions[a.dataset.act](a,e);
});

/* ========== telas ========== */
screens.home=m=>{
  const d=S.day.d===today()?S.day.m:{};
  const done=worlds().filter(k=>d[k]).length;
  const ri=rankInfo();
  if(S.skin==='mundo')return homeMundo(m,d,done,ri);
  m.innerHTML=`<section class="hero2"><div>${S.masc?mascot('happy'):''}</div><div class="bubble"><h1>${saudacao()}, ${esc(P?P.name.split(' ')[0]:'')}!</h1><p>O que vamos aprender hoje?</p></div></section>
  ${routineHTML()}${progressCompact(ri)}${recHTML()}${challengeHTML()}${avPendHTML()}${projCardHTML()}
  <div class="xp"><div class="rx"><span>Missão de hoje</span><span>${done}/${worlds().length}</span></div>
  <div class="badges">${worlds().map(k=>`<div class="badge${d[k]?' done':''}" style="--c:var(--c-${k})"><span>${d[k]?'✓':BADGE[k][0]}</span>${BADGE[k][1]}</div>`).join('')}</div>${missionBtn(d)}</div>
  <div class="tiles">${worlds().map(k=>{const M=MODS[k],n=roundsOf(k);
    return `<button class="tile" style="--c:var(--c-${k})" data-go="menu"${dataArg(k)}><span class="glyph">${M.glyph}</span><span class="ttl">${TILE[k]||M.title}${lockBadge(k)}</span><span class="dsc">${esc(SHORT[k])}</span><span class="cnt">${n?n+(n===1?' rodada completa':' rodadas completas'):'Comece por aqui'}</span></button>`;}).join('')}</div>`;
  m.insertAdjacentHTML('beforeend','<div class="row"><button class="chip" data-act="skinpick">Trocar tema</button><button class="chip" data-go="who">Trocar aluno</button><button class="chip" data-go="achv">Conquistas</button><button class="chip" data-go="armario">Armário da Lia e do Léo</button></div>');
};

const MT=[['letras','Mundo das Letras','abc','linear-gradient(160deg,#6DB6FF,#3F86F0)','#0F1F66'],['contas','Mundo dos Números','n123','linear-gradient(160deg,#D4F27E,#8ED83F)','#14344A'],
 ['puzzle','Mundo dos Quebra-Cabeças','puz','linear-gradient(160deg,#C98AEB,#A45BD4)','#fff'],['ingles','Mundo do Inglês','flag','linear-gradient(160deg,#FFC37E,#FF9A3C)','#5A2A00'],
 ['leitura','Mundo da Leitura','book','linear-gradient(160deg,#6BE8D0,#2CC5AA)','#0B3B45'],['mente','Mundo da Mente','bulb','linear-gradient(160deg,#E7B6FB,#C98AEB)','#3A1B66']];
function homeMundo(m,d,done,ri){
  m.innerHTML=`<section class="mhero"><div class="mcap">${S.masc?mascot('happy','big'):''}</div>
  <div class="mside"><div class="bubble"><h1>${saudacao()}, ${esc(P?P.name.split(' ')[0]:'')}!</h1><p>O que vamos aprender hoje?</p></div>${progressCompact(ri)}</div></section>
  ${routineHTML()}${recHTML()}${challengeHTML()}${avPendHTML()}
  <div class="xp"><div class="rx"><span>🎯 Minha Missão de Hoje</span><span class="pillc">${done}/${worlds().length}</span></div>
  <div class="badges">${worlds().map(k=>`<div class="badge${d[k]?' done':''}" style="--c:var(--c-${k})"><span>${d[k]?'✓':BADGE[k][0]}</span>${BADGE[k][1]}</div>`).join('')}</div>${missionBtn(d)}</div>
  <div class="mtiles">${worlds().map(k=>MT.find(t=>t[0]===k)).filter(Boolean).map(t=>`<button class="mtile" style="--bg-t:${t[3]};--tc:${t[4]}" data-go="menu"${dataArg(t[0])}><img src="${MIMG[t[2]]}" alt="" aria-hidden="true"><span class="mt">${t[1]}${lockBadge(t[0])}</span><i class="chev" aria-hidden="true">›</i></button>`).join('')}</div>
  ${projCardHTML()}<div class="row"><button class="chip" data-act="skinpick">Trocar tema</button><button class="chip" data-go="armario">👕 Armário da Lia e do Léo</button></div>`;
}
screens.progress=m=>{
  const ri=rankInfo(),d=S.day.d===today()?S.day.m:{},done=worlds().filter(k=>d[k]).length;
  const tot=worlds().reduce((a,k)=>a+roundsOf(k),0),mx=Math.max(1,...worlds().map(k=>roundsOf(k)));
  m.innerHTML=`${S.skin==='mundo'?'':backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Meu Progresso</h2>
  <div class="xp" style="margin-top:12px"><div class="rx"><span>⭐ ${S.stars} ${S.stars===1?'estrela':'estrelas'}</span><span>${esc(ri.name)}</span></div><div class="xpbar"><i style="width:${ri.pct}%"></i></div>
  <div class="rx"><small>${ri.next?'Faltam '+(ri.next[0]-S.stars)+' estrelas para '+esc(ri.next[1]):'Você chegou ao nível mais alto!'}</small></div><div class="rx"><small>${STAR_HOW}</small></div></div>
  <div class="xp"><div class="rx"><span>Hoje</span><span>${done}/${worlds().length} missões</span></div><div class="rx"><span>🔥 Dias seguidos</span><span>${streakNow()} (recorde ${(P.streak&&P.streak.best)||0})</span></div></div>
  <div class="xp"><div class="rx"><span>Rodadas por área</span><span>${tot} no total</span></div>
  ${worlds().map(k=>{const n=roundsOf(k);return `<div class="prow" style="--c:var(--c-${k})"><span>${esc(TILE[k])}</span><div class="pbar2" role="img" aria-label="${n} rodadas"><i style="width:${Math.round(100*n/mx)}%"></i></div><b>${n}</b></div>`;}).join('')}</div>`;
};
screens.achv=m=>{
  const trophies=RANKS.map(r=>{const ok=S.stars>=r[0];return `<div class="trophy${ok?' on':''}"><span aria-hidden="true">${ok?'🏆':'🔒'}</span><b>${esc(r[1])}</b><small>${r[0]} estrelas</small></div>`;}).join('');
  const meds=worlds().map(k=>{const n=roundsOf(k),lv=n>=10?3:n>=5?2:n>=1?1:0;return `<div class="trophy${lv?' on':''}" style="--c:var(--c-${k})"><span aria-hidden="true">${['🔒','🥉','🥈','🥇'][lv]}</span><b>${esc(TILE[k])}</b><small>${lv===3?'Ouro!':lv===2?'Prata · 10 rodadas = ouro':lv===1?'Bronze · 5 rodadas = prata':'1 rodada = bronze'}</small></div>`;}).join('');
  m.innerHTML=`${S.skin==='mundo'?'':backBtn('home')}<h2 class="mtitle" style="--c:var(--c-puzzle)">Conquistas</h2><div class="row" style="margin:6px 0"><button class="chip" data-go="armario">👕 Armário da Lia e do Léo</button></div><div class="xp xpc"><div class="rx"><span>Próximo nível: ${(function(){const r=rankInfo();return r.next?esc(r.next[1]):'você já chegou ao topo!';})()}</span></div>${(function(){const r=rankInfo();return r.next?'<div class="xpbar" role="img" aria-label="Progresso para o próximo nível"><i style="width:'+r.pct+'%"></i></div><div class="rx"><small>Faltam '+(r.next[0]-S.stars)+' estrelas</small></div>':'';})()}<div class="rx"><small>${STAR_HOW}</small></div></div><h3 class="sech">Minhas figurinhas</h3>${stickersHTML()}<h3 class="sech">Níveis</h3><div class="trophies">${trophies}</div><h3 class="sech">Medalhas</h3><div class="trophies">${meds}</div>`;
};
screens.menu=(m,k)=>{
  const M=MODS[k];if(!M)return go('home');
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-${k})">${({contas:'Números',puzzle:'Quebra-cabeças',mente:'Mente'})[k]||M.title}</h2><p class="msub">${esc(M.sub)}</p>
  <div class="acts" style="--c:var(--c-${k})">${actsFor(k).map(a=>`<button class="act" data-go="act"${dataArg({m:k,id:a.id})}><span class="glyph sm">${a.g}</span><span><b>${esc(a.t)}</b><small>${esc(a.d)}</small></span></button>`).join('')}</div>`;
};
screens.act=(m,arg)=>{const f=arg&&ACTS[arg.m+':'+arg.id];if(f)f(m,arg);else go('home');};

/* --- resultado --- */
/* ---- comemoração de conquistas ---- */
function rain(){
  if(!S.conf||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  const box=document.createElement('div');box.className='rain';box.setAttribute('aria-hidden','true');
  const cols=['#FF5C8A','#FFC21A','#3FB950','#2F9BF0','#9B6BFF','#FF8A3D'],em=['⭐','🎉','✨'];
  for(let i=0;i<46;i++){
    const s=document.createElement('i');
    s.style.cssText='left:'+Math.round(Math.random()*100)+'%;background:'+cols[i%cols.length]+';animation-duration:'+(1.8+Math.random()*1.6).toFixed(2)+'s;animation-delay:'+(Math.random()*.9).toFixed(2)+'s;--d:'+Math.round(Math.random()*120-60)+'px';
    if(i%7===0){s.textContent=em[i%3];s.style.background='none';s.style.width='auto';s.style.height='auto';s.style.fontSize='22px';}
    box.appendChild(s);
  }
  document.body.appendChild(box);setTimeout(()=>box.remove(),4200);
}
function fanfare(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i*.13,.26,'triangle',.13));}
const MILESTONES=[3,5,7,10,14,21,30,50,100];
function celebrate(items,done){
  items=items.filter(Boolean);
  if(!items.length){if(done)done();return;}
  const it=items.shift();
  const d=overlay('<div class="party'+(S.anim?'':' still')+'"><div class="glow" aria-hidden="true"></div><div class="pico" aria-hidden="true">'+it.ico+'</div>'
    +'<p class="plabel">Conquista nova!</p><h2>'+esc(it.title)+'</h2>'+(it.sub?'<p class="bigtxt">'+esc(it.sub)+'</p>':'')
    +(S.masc?'<div class="pcap">'+mascot('cheer','big')+'</div>':'')
    +'<button class="btn primary" id="pOk">'+(items.length?'Próxima conquista':'Que legal!')+'</button></div>','partyo');
  fanfare();rain();confetti();say({t:'Parabéns! '+it.title});
  const t=setTimeout(rain,2300);
  const ok=d.querySelector('#pOk');ok.focus();
  ok.onclick=()=>{clearTimeout(t);d.remove();stopSpeech();sfx.tap();celebrate(items,done);};
}
function achievementsFor(o,r,stk,nacc){
  const L=[];
  if(r===1)L.push({ico:'🏆',title:'Rodada perfeita!',sub:'Tudo certo de primeira!'});
  if(o.extra&&/Subiu/.test(o.extra))L.push({ico:'🚀',title:'Subiu de nível!',sub:o.extra.replace(/[!🚀 ]+$/,'').trim()});
  if(o.key==='desafio:dia'&&o.extra&&/bônus|concluído/.test(o.extra))L.push({ico:'🎯',title:'Desafio do dia concluído!',sub:o.extra});
  const n=streakNow(),st=P&&P.streak;
  if(st&&MILESTONES.indexOf(n)>=0&&st.mk!==today()+':'+n){st.mk=today()+':'+n;save();L.push({ico:'🔥',title:n+' dias seguidos!',sub:'Você não desiste. Que orgulho!'});}
  if(stk)L.push({ico:stk,title:'Nova figurinha!',sub:'Ela foi para o seu álbum.'});
  if(nacc)L.push({ico:nacc.ico,title:'A Lia e o Léo ganharam: '+nacc.n,sub:'Vista no Armário da Lia e do Léo.'});
  return L;
}
function result(m,o){
  S.rounds[o.key]=(S.rounds[o.key]||0)+1;markToday(o.module);save();
  sfx.win();if(S.reinf==='stars')confetti();
  const r=o.earned/o.total;
  const dayT=dayAdd(o.earned,o.total);
  const stk=giveSticker();
  const nacc=ACC.find(a=>a.need===roundsAll());
  const msg=r===1?'Perfeito! Tudo certo de primeira!':r>=0.6?'Muito bem! Continue assim!':'Boa tentativa! Vamos jogar de novo?';
  m.innerHTML=`<section class="result" style="--c:var(--c-${o.module})"><div class="medal">${mascot('cheer')}</div><h2>${msg}</h2>
  <p class="score"><b>${o.earned}</b> de ${o.total} de primeira</p>${o.extra?`<p class="score"><b>${esc(o.extra)}</b></p>`:''}<p class="daysum">Hoje: <b>${dayT.ok}</b> de ${dayT.tot} de primeira</p>${stk?`<p class="stkline">Nova figurinha: <span>${stk}</span></p>`:''}${nacc?`<p class="stkline">A Lia e o Léo ganharam: <span>${nacc.ico}</span> ${nacc.n}! <button class="chip" data-go="armario">Ver no armário</button></p>`:''}
  <div class="row"><button class="btn primary" id="again">Jogar de novo</button><button class="btn" id="menuBtn">Voltar ao menu</button></div></section>`;
  $('#again',m).onclick=()=>{sfx.tap();o.again();};
  $('#menuBtn',m).onclick=()=>{sfx.tap();backTo.apply(null,o.back);};
  say({t:msg});
  const A=achievementsFor(o,r,stk,nacc);
  const md=missionDoneNow(dayT);if(md)A.unshift(md);
  if(A.length)setTimeout(()=>{if(m.querySelector('.result'))celebrate(A);},900);
}
function playbar(i,n){
  return `<div class="playbar"><button class="back" id="qb">‹ Sair</button><div class="dots" role="img" aria-label="Pergunta ${i+1} de ${n}">${Array.from({length:n},(_,k)=>`<i class="${k<i?'done':k===i?'now':''}"></i>`).join('')}</div><span class="cntleft">${i+1} de ${n}</span></div>`;
}

/* --- novas perguntas --- */
function qLetraNome(){
  return pick(LETTERS,6).map(L=>{
    const others=pick(LETTERS.filter(x=>x[0]!==L[0]),3).map(x=>x[0]);
    const ls=shuffle([L[0]].concat(others));
    return {dom:'letra',lab:'Achar a letra '+L[0],ans:L[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,
      prompt:'Ouça e toque na letra certa.',say:[{t:'Toque na letra '+L[3]}],
      opts:ls.map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:2,after:[{t:L[0]+', '+L[3]}]};
  });
}
function qSilabaFalta(){
  return pick(sylPool(),6).map(w=>{
    const k=rand(w.s.length),miss=w.s[k];
    const wrong=pick(SYLPOOL.filter(x=>x!==miss),3);
    const shown=w.s.map((s,j)=>j===k?'<span class="blank">&nbsp;&nbsp;&nbsp;</span>':esc(s)).join(' ');
    return {dom:'silc',lab:'Sílaba que falta em '+w.s.join('').toLowerCase(),ans:miss,
      stem:`<span class="emo xl">${w.e}</span><span class="bigword w">${shown}</span>`,prompt:'Qual sílaba completa a palavra?',
      say:[{t:w.s.join('').toLowerCase()}],
      opts:shuffle(wrong.concat([miss])).map(s=>({lab:s,h:`<span class="otext w">${esc(s)}</span>`,ok:s===miss})),cols:2,after:[{t:w.s.join('').toLowerCase()}]};
  });
}
const ATT=[['🐶','🐱'],['🍎','🍅'],['⭐','🌟'],['🔴','🟠'],['🚗','🚕'],['🐟','🐠'],['🌞','🌝'],['🟦','🟪'],['🧡','❤️'],['🐻','🐼']];
function qAtencao(){
  const prs=shuffle(ATT);
  return [4,4,6,6,9,9].map((n,i)=>{
    const pr=prs[i],f=rand(2),a=pr[f],b=pr[1-f],pos=rand(n);
    return {dom:'aten',lab:'Achar o diferente ('+n+' figuras)',ans:b,
      stem:'<span class="stemtext">Qual figura é diferente?</span>',prompt:'Toque na figura que não é igual às outras.',
      say:[{t:'Toque na figura que é diferente das outras.'}],
      opts:Array.from({length:n},(_,k)=>{const e=k===pos?b:a;return {lab:e,h:`<span class="emo">${e}</span>`,ok:k===pos};}),cols:n===4?2:3};
  });
}
const MEMO=['🐶','🐱','🐸','🐟','🍎','🍌','⭐','🚗','⚽','🏠','🌈','🎈','🚀','🦆','🍇','🐢'];
function qMemoria(){
  const specs=[{n:2,t:'any'},{n:2,t:'any'},{n:3,t:'first'},{n:3,t:'last'},{n:4,t:'last'},{n:4,t:'first'}];
  return specs.map(sp=>{
    const MP=hasInt()?INT_EMOJI[S.interest].concat(MEMO.slice(0,6)):MEMO;
    const seq=pick(MP,sp.n),rest=MP.filter(x=>seq.indexOf(x)<0);
    let ans,opts,ask,kind;
    if(sp.t==='any'){ans=seq[rand(seq.length)];opts=[ans].concat(pick(rest,3));ask='Qual figura estava na lista?';kind='reconhecer';}
    else if(sp.t==='first'){ans=seq[0];opts=seq.concat(pick(rest,Math.max(0,4-seq.length)));ask='Qual foi a primeira figura?';kind='primeira';}
    else{ans=seq[seq.length-1];opts=seq.concat(pick(rest,Math.max(0,4-seq.length)));ask='Qual foi a última figura?';kind='última';}
    return {dom:'mem',lab:'Memória de '+sp.n+' figuras ('+kind+')',ans:ans,memo:true,
      stem:`<div class="dots2">${seq.map(x=>`<span class="emo">${x}</span>`).join('')}</div><span class="stemtext">Olhe bem e guarde na memória.</span>`,
      hide:'<span class="emo xl">🤔</span>',prompt:ask,say:[{t:ask}],
      opts:shuffle(opts).map(x=>({lab:x,h:`<span class="emo">${x}</span>`,ok:x===ans})),cols:2};
  });
}
const PAT_E=['🔴','🔵','🟢','🟡','⭐','🌙','🐶','🐱'];
function qPadroes(){
  const E=shuffle(hasInt()?INT_EMOJI[S.interest].concat(['🔴','🔵','🟢']):PAT_E);
  const items=[
    {seq:[E[0],E[1],E[0],E[1],E[0]],ans:E[1],pool:[E[0],E[1],E[2],E[3]],lab:'Padrão AB'},
    {seq:[E[2],E[3],E[2],E[3],E[2]],ans:E[3],pool:[E[2],E[3],E[4],E[5]],lab:'Padrão AB'},
    {seq:[E[4],E[4],E[5],E[4],E[4]],ans:E[5],pool:[E[4],E[5],E[6],E[7]],lab:'Padrão AAB'},
    {seq:[E[0],E[1],E[2],E[0],E[1]],ans:E[2],pool:[E[0],E[1],E[2],E[3]],lab:'Padrão ABC'},
    {seq:[2,4,6,8],ans:10,pool:[9,10,12,7],lab:'Sequência de 2 em 2'},
    {seq:[5,10,15,20],ans:25,pool:[21,25,30,22],lab:'Sequência de 5 em 5'}
  ];
  return items.map(it=>({dom:'log',lab:it.lab+': '+it.seq.join(' ')+' ?',ans:it.ans,
    stem:`<div class="dots2">${it.seq.map(x=>`<span class="${typeof x==='number'?'bignum':'emo'}">${x}</span>`).join('')}<span class="${typeof it.ans==='number'?'bignum':'emo'}">❔</span></div>`,
    prompt:'O que vem depois? Descubra o padrão.',say:[{t:'O que vem depois? Descubra o padrão.'}],
    opts:shuffle(it.pool).map(x=>({lab:String(x),h:typeof x==='number'?`<span class="num">${x}</span>`:`<span class="emo">${x}</span>`,ok:x===it.ans})),cols:2}));
}

function qOpts(q,cfg){
  if(!S.fewOpts||cfg.assess||q.opts.length<=2)return q.opts;
  const ok=q.opts.filter(x=>x.ok).slice(0,1),bad=shuffle(q.opts.filter(x=>!x.ok)).slice(0,1);
  return shuffle(ok.concat(bad));
}
/* --- jogo de escolha (motor único, com registro de cada resposta) --- */
function quiz(m,cfg){
  const myView=view;
  const qs=cfg.make();let i=0,earned=0;
  let tried=false,locked=false,t0=0,tShow=0,tFirst=null,listens=0,wrong=[],memoMs=null,p0=0,lastEntry=null,supL=0;
  function entry(q,ok1,tries,err){
    const right=q.opts.find(x=>x.ok)||{};
    const e=logEntry({mod:cfg.module,act:cfg.key,dom:q.dom||'',lab:q.lab||strip(q.stem).slice(0,80),
      ans:q.ans!=null?String(q.ans):(right.lab||strip(right.h)),ok1:ok1,tries:tries,ms:tFirst,listens:listens,err:err,view:memoMs,sup:S.mediated?supL:undefined},
      cfg.assess&&SESS?SESS.id:null);
    lastEntry=e;
  }
  function show(){
    const q=qs[i];q.shown=qOpts(q,cfg);tried=false;locked=false;listens=0;wrong=[];memoMs=null;tFirst=null;supL=0;lastEntry=null;p0=PAUSED_MS;tShow=Date.now();t0=tShow;
    m.innerHTML=`<section class="play" style="--c:var(--c-${cfg.module})">${playbar(i,qs.length)}
    <div class="qcard" id="qcard" tabindex="-1"><div class="stem" id="qs">${q.stem}</div><p class="prompt" id="qp">${q.memo?'Quando estiver pronto, toque no botão.':(q.prompt||'')}</p>
    ${q.memo?'<button class="btn primary" id="memoBtn">Já memorizei</button>':''}
    <button class="listen" id="ql" aria-label="Ouvir de novo"${q.memo?' hidden':''}>${ICON.speaker}<span>Ouvir</span></button></div>
    <div class="opts c${q.cols||2}" id="qo"${q.memo?' hidden':''}>${q.shown.map((o,k)=>`<button class="opt" data-k="${k}"${o.lab?` aria-label="${esc(o.lab)}"`:''}>${o.h}</button>`).join('')}</div>
    <p class="fb" id="fb" role="status" aria-live="polite"></p>${(S.masc&&!cfg.assess)?capiHTML():''}${S.mediated?supportHTML():''}</section>`;
    if(tokenOn()&&!cfg.assess)$('.playbar',m).insertAdjacentHTML('afterend',tokenBarHTML());
    $$('.supchip',m).forEach(c=>c.onclick=()=>{supL=+c.dataset.l;$$('.supchip',m).forEach(x=>x.classList.toggle('on',x===c));if(lastEntry)lastEntry.sup=supL,save();});
    $('#qb',m).onclick=()=>backTo.apply(null,cfg.back);
    $('#ql',m).onclick=()=>{listens++;say(q.say);};
    $$('.opt',m).forEach(b=>b.onclick=()=>choose(b,q));
    try{$('#qcard',m).focus({preventScroll:true});}catch(x){}
    if(q.memo&&!cfg.assess)capiSet(m,'memo','Guarde na memória!');
    if(q.memo){
      $('#memoBtn',m).onclick=()=>{
        memoMs=Date.now()-tShow-(PAUSED_MS-p0);if(!cfg.assess)capiSet(m,'idle','Qual era?');
        $('#qs',m).innerHTML=q.hide;$('#qp',m).textContent=q.prompt||'';
        $('#memoBtn',m).hidden=true;$('#qo',m).hidden=false;$('#ql',m).hidden=false;try{$('#qo .opt',m).focus({preventScroll:true});}catch(x){}
        t0=Date.now();say(q.say);
      };
    }else if(S.auto==='all'||!q.noauto){
      setTimeout(()=>{if(view===myView)say(q.say);},300);
    }
  }
  function next(){if(view!==myView)return;i++;if(i>=qs.length)finish();else show();}
  function choose(b,q){
    if(locked||b.disabled)return;
    const o=q.shown[+b.dataset.k],fb=$('#fb',m),olab=o.lab||strip(o.h);
    if(tFirst===null)tFirst=Math.max(0,Date.now()-t0-(PAUSED_MS-p0));
    if(cfg.assess){
      locked=true;b.classList.add('picked');$$('.opt',m).forEach(x=>{x.disabled=true;});
      sfx.tap();if(o.ok)earned++;
      entry(q,!!o.ok,1,o.ok?[]:[olab]);
      setTimeout(next,S.mediated?3600:1400);return;
    }
    if(o.ok){
      locked=true;b.classList.add('right');
      $$('.opt',m).forEach(x=>{if(x!==b)x.disabled=true;});
      sfx.ok();
      if(!tried&&S.reinf==='stars')confetti();
      let msg=praise();
      let full=false;
      if(!tried){earned++;addStars(1);if(tokenOn()){full=tokenAdd();refreshTokens(m);}}else msg='Isso! Agora você acertou.';
      entry(q,!tried,wrong.length+1,wrong.slice());
      fb.textContent=msg;fb.className='fb good';if(!cfg.assess)capiSet(m,'happy');
      say((q.after||[]).concat([{t:msg}]));
      if(full)setTimeout(()=>{if(view===myView)showReward();},1000);
      setTimeout(()=>{if(PAUSED){const w=setInterval(()=>{if(!PAUSED){clearInterval(w);next();}},300);}else next();},2100+((q.after||[]).length>1?800:0)+(S.mediated?1500:0));
    }else{
      tried=true;wrong.push(olab);b.classList.add('wrong');b.disabled=true;sfx.bad();
      fb.textContent='Quase! Tente outra vez.';fb.className='fb try';capiSet(m,'try');
      {const nx=$$('.opt',m).find(x=>!x.disabled);if(nx)try{nx.focus({preventScroll:true});}catch(x){}}
      say({t:'Tente outra vez.'});
      if(wrong.length===1&&!cfg.assess){const live=$$('.opt',m).filter(x=>!x.disabled);if(live.length>=3){const bad=live.find(x=>!q.shown[+x.dataset.k].ok);if(bad){bad.disabled=true;bad.style.visibility='hidden';fb.textContent='Tirei uma opção para ajudar. Tente de novo!';}}}
    }
  }
  function finish(){
    if(cfg.onDone){cfg.onDone(earned,qs.length);return;}
    result(m,{module:cfg.module,key:cfg.key,earned:earned,total:qs.length,again:()=>quiz(m,cfg),back:cfg.back});
  }
  show();
}

/* ---- dinâmica: figurinhas, sequência de dias, desafio do dia ---- */
const STICKERS=['🦄','🐉','🦋','🐬','🦊','🐼','🦉','🐙','🦖','🚀','🛸','🏆','🎨','🎸','🍭','🍩','🌈','⚡','🔮','🧸','🎠','🦜','🐢','🦒','🐘','🦁','🐳','🌟','🎯','🪁','🏰','🍀','🌻','🍉','🍕','⛵','🚁','🎪','🧩','🐝'];
function giveSticker(){
  if(!P||S.reinf==='none')return null;
  const have=P.stick||(P.stick=[]),fresh=STICKERS.filter(x=>have.indexOf(x)<0),pool=fresh.length?fresh:STICKERS;
  const s=pool[Math.floor(Math.random()*pool.length)];have.push(s);save();return s;
}
function stickersHTML(){
  const have=(P&&P.stick)||[],cnt={};have.forEach(x=>{cnt[x]=(cnt[x]||0)+1;});
  const got=Object.keys(cnt).length;
  return '<p class="msub">'+got+' de '+STICKERS.length+' figurinhas. Cada rodada completa dá uma nova!</p><div class="album">'+STICKERS.map(s=>cnt[s]?'<span class="stk on" title="'+s+'">'+s+(cnt[s]>1?'<small>×'+cnt[s]+'</small>':'')+'</span>':'<span class="stk" aria-hidden="true">?</span>').join('')+'</div>';
}
/* v77: figurinhas novas e raras (quebra-cabeças muito difícil e super difícil) */
const STK_RARAS=['👑','💎','🏅','🥇','🌋','🪐','🔭','🌠'];
STICKERS.push('🦩','🦔','🐧','🦈','🐊','🦓','🦘','🐫','🦚','🦢','🐞','🦀','🐠','🦑','🐸','🐨','🐯','🚒','🚂','🎡','🎢','🎮','🧁','🍦','🍓','🍒','🥑','🌙','🌍','🎻','🥁','🎺','🎈','🎁','🛹','🧲',...STK_RARAS);
function giveRareSticker(){
  if(!P||S.reinf==='none')return null;
  const have=P.stick||(P.stick=[]),fresh=STK_RARAS.filter(x=>have.indexOf(x)<0),pool=fresh.length?fresh:STK_RARAS;
  const s=pool[Math.floor(Math.random()*pool.length)];have.push(s);save();return s;
}
function bumpStreak(){
  if(!P)return;const st=P.streak||(P.streak={last:'',n:0}),t=today();
  if(st.last===t)return;
  let y;try{y=new Date(Date.now()-864e5).toLocaleDateString('sv-SE');}catch(e){y='';}
  st.n=st.last===y?(st.n||0)+1:1;st.best=Math.max(st.best||0,st.n);st.last=t;save();
}
function streakNow(){
  if(!P||!P.streak||!P.streak.n)return 0;let y;try{y=new Date(Date.now()-864e5).toLocaleDateString('sv-SE');}catch(e){y='';}
  return (P.streak.last===today()||P.streak.last===y)?P.streak.n:0;
}
const CHAL_GENS=[qLetraInicial,qLetraNome,qSilabaFalta,qPalavraFigura,qFrase,()=>mathQs(1),()=>mathQs(2),()=>mathQs(3),qAtencao,qPadroes,
  ()=>qIngles(Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[])),qRima,qOpostos,qOrdemAlfa,qMaiMin,()=>qFalta(1),qMaior,qDobro,qVizinho,qContar,qIntruso];
function mixQs(n){return pick(chalGens(),n+4).map(g=>{const a=g();return a&&a.length?pick(a,1)[0]:null;}).filter(Boolean).slice(0,n);}
function challengeHTML(){
  const done=P&&P.chal===today(),n=streakNow();
  return '<div class="chalrow"><button class="chal" data-go="act"'+dataArg({m:'desafio',id:'dia'})+'><span class="ci" aria-hidden="true">🎯</span><span class="ct"><b>Desafio do dia</b><small>'+(done?'Feito hoje! Jogue de novo sem pressa':'6 perguntas surpresa de todas as áreas')+'</small></span>'
    +'<span class="cb">'+(done?'✓':(S.reinf==='stars'?'+5 ⭐':'Jogar'))+'</span></button>'
    +'<button class="chal sm" data-go="act"'+dataArg({m:'desafio',id:'surpresa'})+' aria-label="Jogo surpresa"><span class="ci" aria-hidden="true">🎲</span><span class="ct"><b>Surpresa</b></span></button></div>'
    +(n?'<p class="streak" role="status">🔥 '+n+(n===1?' dia seguido':' dias seguidos')+'</p>':'');
}
ACTS['desafio:dia']=m=>quiz(m,{key:'desafio:dia',module:'desafio',make:()=>mixQs(6),back:['home'],onDone:(earned,total)=>{
  const first=P.chal!==today();let extra='';
  if(first){P.chal=today();save();if(S.reinf==='stars'){addStars(5);extra='+5 estrelas de bônus do desafio!';}else extra='Desafio do dia concluído!';}
  result(m,{module:'desafio',key:'desafio:dia',earned:earned,total:total,again:()=>ACTS['desafio:surpresa'](m),back:['home'],extra:extra});
}});
ACTS['desafio:surpresa']=m=>quiz(m,{key:'desafio:surpresa',module:'desafio',make:()=>mixQs(6),back:['home']});
/* novas atividades nos menus */
/* ---- nível que se ajusta + recomendação do dia ---- */
const LV_NAMES=['Nível 1','Nível 2','Nível 3'];
const lvGet=k=>{const v=P&&P.lvl?P.lvl[k]:0;return v>=0&&v<=2?v:0;};
function adaptDone(m,cfg,earned,total){
  const r=earned/total,k=cfg.lvKey,old=lvGet(k);let nw=old,extra='';
  if(r>=0.83&&old<2){nw=old+1;extra='Subiu para o '+LV_NAMES[nw].toLowerCase()+'! 🚀';}
  else if(r<=0.34&&old>0){nw=old-1;extra='Vamos treinar um pouco mais fácil: '+LV_NAMES[nw].toLowerCase()+'.';}
  else extra='Você está no '+LV_NAMES[old].toLowerCase()+'.';
  if(P){if(!P.lvl)P.lvl={};P.lvl[k]=nw;save();}
  result(m,{module:cfg.module,key:cfg.key,earned:earned,total:total,again:()=>cfg.restart(m),back:cfg.back,extra:extra});
}
function adaptive(m,module,key,make){
  const cfg={key:key,module:module,lvKey:key,back:['menu',module],restart:mm=>adaptive(mm,module,key,make),make:()=>make(lvGet(key))};
  cfg.onDone=(e,t)=>adaptDone(m,cfg,e,t);
  quiz(m,cfg);
}
function qPalavraNivel(l){
  const all=allWords(),f=w=>l===0?w.length<=4:l===1?(w.length>=5&&w.length<=6):w.length>=7;
  let pool=all.filter(x=>f(x.w));if(pool.length<8)pool=all;
  return pick(pool,6).map(it=>{
    const others=pick(all.filter(x=>x.w!==it.w&&x.e!==it.e),3);
    return {dom:'ler',lab:'Ler a palavra “'+it.w+'”',ans:it.w,stem:`<span class="bigword w">${it.w}</span>`,prompt:'Leia a palavra e toque na figura certa.',say:[{t:it.w}],noauto:true,
      opts:shuffle([it].concat(others)).map(x=>({lab:x.w,h:`<span class="emo">${x.e}</span>`,ok:x===it})),cols:2,after:[{t:it.w}]};
  });
}
const LV_MATH=[1,2,4];
ACTS['contas:meu']=m=>adaptive(m,'contas','contas:meu',l=>mathQs(LV_MATH[l]).slice(0,6));
ACTS['leitura:meu']=m=>adaptive(m,'leitura','leitura:meu',qPalavraNivel);
MODS.contas.acts.unshift({id:'meu',t:'Contas do meu nível',d:'Sobe sozinho quando você vai bem',g:'⬆️'});
MODS.leitura.acts.unshift({id:'meu',t:'Palavras do meu nível',d:'Fica mais difícil quando você vai bem',g:'⬆️'});
/* recomendação do dia: olha as últimas respostas de cada área */
const REC={ler:{t:'Leitura de palavras',m:'leitura',id:'meu',ico:'📖'},fon:{t:'Letras e sons',m:'letras',id:'inicial',ico:'🔤'},letra:{t:'Reconhecer letras',m:'letras',id:'achar',ico:'🔠'},
  silc:{t:'Montar palavras',m:'letras',id:'silabas',ico:'🧩'},comp:{t:'Completar frases',m:'leitura',id:'frase',ico:'✏️'},calc:{t:'Números',m:'contas',id:'meu',ico:'➕'},
  aten:{t:'Atenção',m:'mente',id:'diferente',ico:'👀'},mem:{t:'Memória',m:'mente',id:'memoria',ico:'🤔'},log:{t:'Lógica',m:'mente',id:'padrao',ico:'🔁'},viso:{t:'Quebra-cabeça',m:'puzzle',id:'p1',ico:'🧩'}};
function recommend(){
  if(!P||!P.log.length)return null;
  const by={};
  for(let i=P.log.length-1;i>=0;i--){const e=P.log[i];if(e.sid||!isItem(e)||!REC[e.dom])continue;const a=by[e.dom]||(by[e.dom]={n:0,ok:0});if(a.n<12){a.n++;if(e.ok1)a.ok++;}}
  let best=null;
  Object.keys(by).forEach(d=>{const a=by[d];if(a.n<4)return;const r=a.ok/a.n;if(r<0.8&&(!best||r<best.r))best={d:d,r:r,n:a.n};});
  if(!best)return null;
  let R=REC[best.d];if(best.d==='ling'&&ageBand()==='big')R={t:'Vocabulário',m:'leitura',id:'sinonimos',ico:'🗣️'};return {t:R.t,m:R.m,id:R.id,ico:R.ico,pct:Math.round(best.r*100)};
}
function recHTML(){
  const r=recommend();if(!r)return '';
  return '<button class="chal rec" data-go="act"'+dataArg({m:r.m,id:r.id})+'><span class="ci" aria-hidden="true">'+r.ico+'</span><span class="ct"><b>Para hoje: '+esc(r.t)+'</b><small>Um treino curtinho para ficar mais forte</small></span><span class="cb">Ir</span></button>';
}

MODS.letras.acts.push({id:'ordem',t:'Ordem do alfabeto',d:'Qual letra vem depois?',g:'A→B'},{id:'maiusc',t:'Maiúscula e minúscula',d:'Combine A com a',g:'Aa'});
MODS.leitura.acts.push({id:'rima',t:'Quem rima?',d:'Palavras com o mesmo final',g:'🎵'},{id:'oposto',t:'Palavras opostas',d:'Grande e pequeno',g:'↔'});
MODS.contas.acts.push({id:'n5',t:'Quanto falta?',d:'3 + ? = 8',g:'+?'},{id:'n6',t:'Maior ou menor?',d:'Compare os números',g:'<>'},{id:'n7',t:'Dobro e metade',d:'Dobrar e dividir ao meio',g:'×2'},
  {id:'n8',t:'Antes e depois',d:'Qual número vem antes ou depois?',g:'1·2'},{id:'n9',t:'Contar figuras',d:'Quantos tem?',g:'🔢'});
MODS.mente.acts.push({id:'intruso',t:'Qual não combina?',d:'Ache o intruso do grupo',g:'🧐'});
/* ---- atividades por faixa ---- */
const MQ=(k,mod,mk)=>{ACTS[mod+':'+k]=m=>quiz(m,{key:mod+':'+k,module:mod,make:mk,back:['menu',mod]});};
MQ('vogais','letras',qLetraPre);MQ('figura','leitura',qFigura);MQ('numerais','contas',qNumeral);MQ('contar','contas',qContarPre);MQ('formas','mente',qFormas);
MQ('texto','leitura',qTextoBig);MQ('ortografia','leitura',qOrtografia);MQ('sinonimos','leitura',qSinonimos);
MQ('dig','contas',()=>qCalcBig(0).slice(0,6));MQ('mult','contas',()=>qCalcBig(1).slice(0,6));MQ('rac','contas',qRacBig);
MODS.letras.acts.push({id:'vogais',t:'Achar letras fáceis',d:'Vogais e letras que a criança já vê',g:'Aa',only:'pre'});
MODS.leitura.acts.push({id:'figura',t:'Qual figura?',d:'Ouça a palavra e ache a figura',g:'👂',only:'pre'},
  {id:'texto',t:'Textos e perguntas',d:'Leia um texto e responda',g:'📰',only:'big'},{id:'ortografia',t:'Escreva certo',d:'Qual palavra está certa?',g:'✅',only:'big'},{id:'sinonimos',t:'Palavras parecidas',d:'Sinônimos e vocabulário',g:'≈',only:'big'});
MODS.contas.acts.push({id:'numerais',t:'Qual número?',d:'Ouça e ache o número',g:'7',only:'pre'},{id:'contar',t:'Contar até 10',d:'Quantas figuras tem?',g:'🔢',only:'pre'},
  {id:'dig',t:'Contas maiores',d:'Somar e subtrair com dezenas',g:'48',only:'big'},{id:'mult',t:'Multiplicar e dividir',d:'Tabuada completa e divisão',g:'×÷',only:'big'},{id:'rac',t:'Desafios numéricos',d:'Sequências, números que faltam e problemas',g:'🧮',only:'big'});
MODS.mente.acts.push({id:'formas',t:'Cores e tamanhos',d:'Ouça e toque na cor ou no tamanho',g:'🎨',only:'pre'});
const PRE_OK={letras:['explorar','achar','vogais','inicial','tracar'],leitura:['figura'],contas:['contar','numerais','n9','tracar','n6'],mente:['diferente','memoria','padrao','formas','intruso'],puzzle:['p1','p2'],ingles:null};
const BIG_NO={letras:['explorar','achar','inicial','maiusc','tracar','ordem'],leitura:['meu','palavra'],contas:['n1','n5','n8','n9','tracar'],puzzle:['p1'],mente:[],ingles:[]};
function actsFor(k){
  const b=ageBand(),M=MODS[k];
  return M.acts.filter(a=>{
    if(a.noPre&&b==='pre')return false;
    if(a.only&&a.only!==b)return false;
    if(a.bands&&a.bands.indexOf(band5())<0)return false;
    const custom=!!(P&&Array.isArray(P.worlds)&&P.worlds.length);
    if(b==='pre'&&!a.only&&!a.bands&&!custom){const ok=PRE_OK[k];return ok===null||(ok&&ok.indexOf(a.id)>=0);}
    if(b==='big'&&!a.only&&!a.bands&&!custom){return (BIG_NO[k]||[]).indexOf(a.id)<0;}
    return true;
  });
}
/* adaptativo para 9 a 12: contas grandes */
ACTS['contas:meu']=m=>adaptive(m,'contas','contas:meu',l=>ageBand()==='big'?qCalcBig(l).slice(0,6):mathQs(LV_MATH[l]).slice(0,6));
/* desafio do dia e recomendação por faixa */
const CHAL_PRE=[qLetraPre,qInicialPre,qFigura,qNumeral,qContarPre,qFormas,qAtencao,qPadroes,qIntruso];
const CHAL_BIG=[qOrtografia,qSinonimos,qTextoBig,()=>qCalcBig(0),()=>qCalcBig(1),()=>qCalcBig(2),qRacBig,qAtencao,qPadroes,qIntruso,
  ()=>qIngles(Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[])),qOpostos,qRima];
function chalGens(){const b=ageBand();return b==='pre'?CHAL_PRE:b==='big'?CHAL_BIG:CHAL_MID;}
REC.ling={t:'Vocabulário',m:'leitura',id:'figura',ico:'🗣️'};REC.for={t:'Cores e tamanhos',m:'mente',id:'formas',ico:'🎨'};
REC.ort={t:'Ortografia',m:'leitura',id:'ortografia',ico:'✅'};REC.rac={t:'Desafios numéricos',m:'contas',id:'rac',ico:'🧮'};
/* ========== mundos por idade: relógios, dinheiro, cores e formas ========== */
const ALLW=['letras','leitura','contas','relogio','dinheiro','formas','mente','puzzle','ingles'];
const WNAME={letras:'Letras',leitura:'Leitura',contas:'Números',relogio:'Relógios',dinheiro:'Dinheiro',formas:'Cores e formas',mente:'Mente',puzzle:'Quebra-cabeças',ingles:'Inglês'};
function worldsFor(b){b=engOf(b);return b==='pre'?['letras','contas','formas','mente','puzzle','ingles']:b==='big'?['leitura','contas','dinheiro','relogio','mente','puzzle','ingles']:['letras','leitura','contas','relogio','dinheiro','mente','puzzle','ingles'];}
function worlds(){
  const d=worldsFor(ageBand());
  if(P&&Array.isArray(P.worlds)&&P.worlds.length)return ALLW.filter(k=>P.worlds.indexOf(k)>=0);
  return d;
}
MNAME.relogio='Relógios';MNAME.dinheiro='Dinheiro';MNAME.formas='Cores e formas';
TILE.relogio='Mundo dos Relógios';TILE.dinheiro='Mundo do Dinheiro';TILE.formas='Mundo das Cores e Formas';
SHORT.relogio='Horas, tempo e calendário';SHORT.dinheiro='Moedas, notas e trocos';SHORT.formas='Cores, formas e tamanhos';
BADGE.relogio=['🕒','Relógios'];BADGE.dinheiro=['💰','Dinheiro'];BADGE.formas=['🎨','Formas'];
ROUTINE_STEPS.relogio=['🕒','Relógios'];ROUTINE_STEPS.dinheiro=['💰','Dinheiro'];ROUTINE_STEPS.formas=['🎨','Cores e formas'];
/* ícones desenhados (SVG) para o tema Mundo */
const svgU=s=>'data:image/svg+xml;utf8,'+encodeURIComponent(s);
MIMG.clock=svgU('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="30" cy="16" r="10" fill="#E8A010"/><circle cx="70" cy="16" r="10" fill="#E8A010"/><circle cx="50" cy="56" r="38" fill="#F2B632"/><circle cx="50" cy="56" r="31" fill="#fff"/><g stroke="#27407A" stroke-width="3" stroke-linecap="round"><path d="M50 30v6M50 76v6M24 56h6M70 56h6"/><path d="M50 56V40" stroke-width="5"/><path d="M50 56l13 8" stroke-width="4"/></g><circle cx="50" cy="56" r="4" fill="#E03131"/></svg>');
MIMG.coins=svgU('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><ellipse cx="38" cy="78" rx="26" ry="9" fill="#C98A0B"/><rect x="12" y="62" width="52" height="16" fill="#E8A010"/><ellipse cx="38" cy="62" rx="26" ry="9" fill="#FFD43B"/><ellipse cx="62" cy="52" rx="26" ry="9" fill="#C98A0B"/><rect x="36" y="36" width="52" height="16" fill="#E8A010"/><ellipse cx="62" cy="36" rx="26" ry="9" fill="#FFD43B"/><text x="62" y="41" font-size="14" font-weight="800" text-anchor="middle" fill="#9A6700" font-family="Arial">R$</text></svg>');
MIMG.shapes=svgU('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="30" cy="32" r="22" fill="#FF6B6B"/><rect x="54" y="12" width="36" height="36" rx="5" fill="#4DABF7"/><path d="M30 92 L52 52 L74 92Z" fill="#FFD43B"/><rect x="62" y="58" width="28" height="30" rx="14" fill="#51CF66"/></svg>');
MT.push(['relogio','Mundo dos Relógios','clock','linear-gradient(160deg,#FFE08A,#FFB938)','#4A2A00'],['dinheiro','Mundo do Dinheiro','coins','linear-gradient(160deg,#8DE8B0,#34C77B)','#06361F'],['formas','Mundo das Cores e Formas','shapes','linear-gradient(160deg,#FFA9CB,#F5679F)','#5A0F32']);
/* ---- relógio analógico em SVG ---- */
function clockSVG(h,m,size){
  const ah=((h%12)+m/60)*30,am=m*6,r=(a,l)=>{const t=a*Math.PI/180;return [(50+Math.sin(t)*l).toFixed(1),(50-Math.cos(t)*l).toFixed(1)];};
  const H=r(ah,24),M=r(am,35);
  let n='';for(let i=1;i<=12;i++){const p=r(i*30,38);n+=`<text x="${p[0]}" y="${(+p[1]+3.4).toFixed(1)}" font-size="9.5" font-weight="800" text-anchor="middle" fill="#27407A" font-family="Arial,sans-serif">${i}</text>`;}
  for(let i=0;i<60;i++){if(i%5===0)continue;const a=r(i*6,46),b=r(i*6,48);n+=`<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="#9AA9D6" stroke-width=".8"/>`;}
  return `<svg class="clk" viewBox="0 0 100 100" width="${size||150}" height="${size||150}" role="img" aria-label="Relógio"><circle cx="50" cy="50" r="49" fill="#fff" stroke="#3B5BDB" stroke-width="3.5"/>${n}<path d="M50 50L${H[0]} ${H[1]}" stroke="#27407A" stroke-width="5" stroke-linecap="round"/><path d="M50 50L${M[0]} ${M[1]}" stroke="#E03131" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#27407A"/></svg>`;
}
const p2=n=>(n<10?'0':'')+n;
const tStr=(h,m)=>h+':'+p2(m);
function timeOpts(h,m,level){
  const set=new Set([tStr(h,m)]);
  const cand=shuffle([tStr(m===0?12:Math.round(m/5)||12,h*5%60),tStr(h,(m+30)%60),tStr(h%12+1,m),tStr((h+10)%12+1,m),tStr(h,(m+15)%60),tStr(h,(m+45)%60),tStr((h%12)+1,(m+30)%60)]);
  for(const c of cand){if(set.size>=4)break;set.add(c);}
  let k=1;while(set.size<4){set.add(tStr((h+k)%12+1,m));k++;}
  return shuffle(Array.from(set)).map(x=>({lab:x,h:`<span class="num" style="font-size:34px">${x}</span>`,ok:x===tStr(h,m)}));
}
function rndTime(level){
  const h=rand(12)+1;let m;
  if(level===0)m=rand(2)?0:30;else m=rand(12)*5;
  return [h,m];
}
function qHoras(level){
  const seen=new Set(),out=[];let g=0;
  while(out.length<6&&g++<80){
    const t=rndTime(level),k=t.join(':');if(seen.has(k))continue;seen.add(k);
    out.push({dom:'hora',lab:'Ler o relógio: '+tStr(t[0],t[1]),ans:tStr(t[0],t[1]),stem:clockSVG(t[0],t[1],150),prompt:'Que horas o relógio marca?',say:[{t:'Que horas o relógio marca?'}],opts:timeOpts(t[0],t[1],level),cols:2});
  }
  return out;
}
function qHoraDigital(level){
  const seen=new Set(),out=[];let g=0;
  while(out.length<6&&g++<80){
    const t=rndTime(level),k=t.join(':');if(seen.has(k))continue;seen.add(k);
    const alts=[[t[0],(t[1]+30)%60],[t[0]%12+1,t[1]],[(t[0]+10)%12+1,t[1]],[t[0],(t[1]+15)%60],[t[1]/5||12,t[0]*5%60]].filter(a=>!(a[0]===t[0]&&a[1]===t[1])&&a[1]>=0);
    const uniq=[];alts.forEach(a=>{if(!uniq.some(u=>u[0]===a[0]&&u[1]===a[1]))uniq.push(a);});
    const wrong=shuffle(uniq).slice(0,3);
    out.push({dom:'hora',lab:'Achar o relógio das '+tStr(t[0],t[1]),ans:tStr(t[0],t[1]),stem:`<span class="eq">${tStr(t[0],t[1])}</span>`,prompt:'Qual relógio mostra essa hora?',say:[{t:'Qual relógio mostra '+t[0]+(t[1]?' e '+(t[1]===30?'meia':t[1]):' horas')+'?'}],
      opts:shuffle([[t[0],t[1],true]].concat(wrong.map(a=>[a[0],a[1],false]))).map(a=>({lab:tStr(a[0],a[1]),h:clockSVG(a[0],a[1],84),ok:a[2]})),cols:2});
  }
  return out;
}
function qDuracao(){
  const out=[];
  for(let i=0;i<6;i++){
    const h=rand(9)+7,m=rand(12)*5,d=[15,20,25,30,40,45,50,60,75,90,105,120][rand(12)];
    const tot=h*60+m+d,h2=Math.floor(tot/60),m2=tot%60;
    if(i%2===0){
      out.push({dom:'hora',lab:'Hora final: '+tStr(h,m)+' + '+d+' min',ans:tStr(h2,m2),stem:`<span class="stemtext">São ${tStr(h,m)}. Que horas serão daqui a <b>${d} minutos</b>?</span>`,prompt:'Calcule a nova hora.',say:[{t:'São '+h+' horas e '+m+' minutos. Que horas serão daqui a '+d+' minutos?'}],noauto:true,
        opts:(()=>{const s=new Set([tStr(h2,m2)]);[tStr(h2,(m2+10)%60),tStr(h2+1,m2),tStr(h2,(m2+50)%60),tStr(h2-1,m2),tStr(h,(m+d)%60)].forEach(x=>{if(s.size<4)s.add(x);});return shuffle(Array.from(s)).map(x=>({lab:x,h:`<span class="num" style="font-size:34px">${x}</span>`,ok:x===tStr(h2,m2)}));})(),cols:2});
    }else{
      const fm=x=>x<60?x+' min':(x%60?Math.floor(x/60)+' h '+x%60+' min':Math.floor(x/60)+' h');
      const set=new Set([fm(d)]);[d+10,d-10,d+15,d-5,d+20].forEach(x=>{if(x>0&&set.size<4)set.add(fm(x));});
      out.push({dom:'hora',lab:'Duração de '+tStr(h,m)+' até '+tStr(h2,m2),ans:fm(d),stem:`<span class="stemtext">A aula começou às ${tStr(h,m)} e terminou às ${tStr(h2,m2)}. Quanto tempo durou?</span>`,prompt:'Quanto tempo passou?',say:[{t:'A aula começou às '+h+' horas e '+m+' minutos e terminou às '+h2+' horas e '+m2+' minutos. Quanto tempo durou?'}],noauto:true,
        opts:shuffle(Array.from(set)).map(x=>({lab:x,h:`<span class="otext">${x}</span>`,ok:x===fm(d)})),cols:2});
    }
  }
  return out;
}
const DIAS=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function textOpts(ans,pool){const s=new Set([ans]);shuffle(pool.filter(x=>x!==ans)).forEach(x=>{if(s.size<4)s.add(x);});return shuffle(Array.from(s)).map(x=>({lab:String(x),h:`<span class="otext">${esc(String(x))}</span>`,ok:x===ans}));}
function qCalendario(level){
  const out=[];
  const FACT0=[['Quantos dias tem uma semana?','7',['5','6','8','10']],['Quantos meses tem um ano?','12',['10','11','13','52']],['Qual mês vem depois de dezembro?','janeiro',['fevereiro','novembro','março']],
    ['Qual dia vem antes de domingo?','sábado',['segunda-feira','sexta-feira','quarta-feira']],['Em qual estação as folhas costumam cair?','outono',['verão','primavera','inverno']]];
  const FACT1=[['Quantos dias tem um ano comum?','365',['360','364','366','300']],['Quantos dias tem fevereiro em ano bissexto?','29',['28','30','31','27']],['Quantos minutos tem uma hora?','60',['30','100','120','45']],
    ['Quantos anos tem uma década?','10',['5','100','20','12']],['Quantos meses têm 30 dias?','4',['3','5','6','7']],['Quantos segundos tem um minuto?','60',['30','100','120','50']],['Quantas horas tem um dia?','24',['12','20','48','60']]];
  const FACT=level===0?FACT0:FACT1;
  const pool=shuffle(['a','b','c','d','e','f']);
  for(let i=0;i<6;i++){
    const t=i%3;
    if(t===0){const d=rand(7),a=DIAS[(d+1)%7];out.push({dom:'hora',lab:'Dia depois de '+DIAS[d],ans:a,stem:`<span class="stemtext">Qual dia vem depois de <b>${DIAS[d]}</b>?</span>`,prompt:'Pense na ordem da semana.',say:[{t:'Qual dia vem depois de '+DIAS[d]+'?'}],noauto:true,opts:textOpts(a,DIAS),cols:2});}
    else if(t===1){const mm=rand(12),a=MESES[(mm+(level?2:1))%12];out.push({dom:'hora',lab:'Mês '+(level?'dois meses depois':'depois')+' de '+MESES[mm],ans:a,stem:`<span class="stemtext">${level?'Dois meses depois de':'Qual mês vem depois de'} <b>${MESES[mm]}</b>${level?'?':'?'}</span>`,prompt:'Pense na ordem dos meses.',say:[{t:(level?'Dois meses depois de ':'Qual mês vem depois de ')+MESES[mm]+'?'}],noauto:true,opts:textOpts(a,MESES),cols:2});}
    else{const f=FACT[rand(FACT.length)];out.push({dom:'hora',lab:f[0],ans:f[1],stem:`<span class="stemtext">${f[0]}</span>`,prompt:'Escolha a resposta.',say:[{t:f[0]}],noauto:true,opts:textOpts(f[1],f[2]),cols:2});}
  }
  return out;
}
/* ---- dinheiro ---- */
const BRL=c=>'R$ '+(c/100).toFixed(2).replace('.',',');
const COINS={5:['0,05','#B87333'],10:['0,10','#C98A3B'],25:['0,25','#D8A93B'],50:['0,50','#C0C4CC'],100:['1,00','#F2C230']};
const BILLS={2:['#8FA1B3','#fff'],5:['#8E5BD6','#fff'],10:['#E8505B','#fff'],20:['#F2B632','#4A2A00'],50:['#C98A3B','#fff'],100:['#3FA3E0','#fff']};
const coinH=v=>`<span style="display:inline-grid;place-items:center;width:46px;height:46px;border-radius:50%;background:${COINS[v][1]};border:3px solid rgba(0,0,0,.18);font:800 13px Arial,sans-serif;color:#3a2a00;margin:2px">${COINS[v][0]}</span>`;
const billH=v=>`<span style="display:inline-grid;place-items:center;width:74px;height:40px;border-radius:7px;background:${BILLS[v][0]};border:2px solid rgba(0,0,0,.2);font:800 15px Arial,sans-serif;color:${BILLS[v][1]};margin:2px">R$ ${v}</span>`;
function moneyOpts(ans,extra){
  const s=new Set([ans]);shuffle([ans+50,ans-50,ans+100,ans-100,ans+25,ans-25,ans+10,ans-10,ans*2].concat(extra||[]).filter(x=>x>0&&x!==ans)).forEach(x=>{if(s.size<4)s.add(x);});
  return shuffle(Array.from(s)).map(x=>({lab:BRL(x),h:`<span class="otext">${BRL(x)}</span>`,ok:x===ans}));
}
function qValores(level){
  const out=[];
  for(let i=0;i<6;i++){
    let items=[],sum=0;
    if(level===0){
      const nb=rand(2)+1,nc=rand(3)+1;
      for(let k=0;k<nb;k++){const v=[2,5,10,20][rand(4)];items.push(billH(v));sum+=v*100;}
      for(let k=0;k<nc;k++){const v=[50,100][rand(2)];items.push(coinH(v));sum+=v;}
    }else{
      const nb=rand(2)+1,nc=rand(3)+2;
      for(let k=0;k<nb;k++){const v=[5,10,20,50][rand(4)];items.push(billH(v));sum+=v*100;}
      for(let k=0;k<nc;k++){const v=[5,10,25,50,100][rand(5)];items.push(coinH(v));sum+=v;}
    }
    out.push({dom:'din',lab:'Contar dinheiro: '+BRL(sum),ans:BRL(sum),stem:`<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:2px">${items.join('')}</div>`,prompt:'Quanto dinheiro tem aqui?',say:[{t:'Quanto dinheiro tem aqui?'}],opts:moneyOpts(sum),cols:2});
  }
  return out;
}
function qTroco(level){
  const out=[];
  for(let i=0;i<6;i++){
    let paid,price;
    if(level===0){paid=[1000,500,2000][rand(3)];price=(rand(paid/100-1)+1)*100;}
    else{paid=[2000,5000,10000][rand(3)];price=Math.round((rand(paid/100*8)/10+paid/100*0.12)*2)*50;if(price>=paid)price=paid-250;if(price<=0)price=350;}
    const ch=paid-price,it=['🍫','⚽','📒','🧃','🎈','🚗'][rand(6)];
    out.push({dom:'din',lab:'Troco de '+BRL(paid)+' para '+BRL(price),ans:BRL(ch),stem:`<span class="stemtext">${it} custa <b>${BRL(price)}</b>. Você paga com <b>${BRL(paid)}</b>.</span>`,prompt:'Qual é o troco?',say:[{t:'O item custa '+BRL(price).replace('R$','')+' reais. Você paga com '+BRL(paid).replace('R$','')+' reais. Qual é o troco?'}],noauto:true,opts:moneyOpts(ch),cols:2});
  }
  return out;
}
function qBarato(){
  const E=[['🍎',150],['🍌',90],['🥛',450],['🍫',300],['🧃',250],['🍪',200],['📒',800],['✏️',120],['🎈',50],['🚗',1500],['⚽',3500],['🧸',2500]];
  return Array.from({length:6},()=>{
    const t=pick(E,3),min=t.slice().sort((a,b)=>a[1]-b[1])[0],mx=t.slice().sort((a,b)=>b[1]-a[1])[0],ask=rand(2);
    const a=ask?mx:min;
    return {dom:'din',lab:'Qual é o mais '+(ask?'caro':'barato'),ans:a[0],stem:`<span class="stemtext">Qual é o mais <b>${ask?'caro':'barato'}</b>?</span>`,prompt:'Compare os preços.',say:[{t:'Qual é o mais '+(ask?'caro':'barato')+'?'}],
      opts:t.map(x=>({lab:x[0],h:`<span style="display:grid;gap:2px;justify-items:center"><span class="emo">${x[0]}</span><span style="font:800 18px Arial,sans-serif">${BRL(x[1])}</span></span>`,ok:x===a})),cols:3};
  });
}
function qCompras(level){
  const out=[];
  for(let i=0;i<6;i++){
    const items=pick([['lápis',level?2.5:2],['caderno',level?9:8],['borracha',level?1.5:1],['suco',level?4.5:3],['bala',level?0.5:1],['pão',level?1.5:2]],2);
    const q1=rand(3)+2,q2=rand(2)+1,tot=Math.round((q1*items[0][1]+q2*items[1][1])*100);
    const nm=(q,n)=>q+' '+n+(q>1&&!/[sz]$/.test(n)?'s':'');
    out.push({dom:'din',lab:'Total da compra: '+BRL(tot),ans:BRL(tot),stem:`<span class="stemtext">${nm(q1,items[0][0])} a ${BRL(items[0][1]*100)} cada e ${nm(q2,items[1][0])} a ${BRL(items[1][1]*100)} cada. Quanto você gasta?</span>`,prompt:'Some o total da compra.',say:[{t:'Quanto você gasta no total?'}],noauto:true,opts:moneyOpts(tot),cols:2});
  }
  return out;
}
function qPouparBig(){
  const out=[];
  const goals=[[60,5],[90,10],[120,15],[48,6],[200,25],[75,15],[150,10],[36,4]];
  pick(goals,3).forEach(g=>{
    const w=g[0]/g[1],s=new Set([w]);[w+1,w-1,w+2,w*2].forEach(x=>{if(x>0&&s.size<4)s.add(x);});
    out.push({dom:'din',lab:'Poupar R$ '+g[1]+' por semana para R$ '+g[0],ans:w,stem:`<span class="stemtext">Você quer um jogo de <b>R$ ${g[0]}</b>. Guardando <b>R$ ${g[1]}</b> por semana, em quantas semanas consegue comprar?</span>`,prompt:'Pense em quantas vezes cabe.',say:[{t:'Você quer um jogo de '+g[0]+' reais. Guardando '+g[1]+' reais por semana, em quantas semanas consegue comprar?'}],noauto:true,opts:shuffle(Array.from(s)).map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===w})),cols:2});
  });
  pick([[40,25],[80,50],[60,50],[100,10],[200,25],[80,10],[120,50],[50,20]],3).forEach(g=>{
    const pay=Math.round(g[0]*(100-g[1]))/100*100;
    out.push({dom:'din',lab:g[1]+'% de desconto em R$ '+g[0],ans:BRL(pay),stem:`<span class="stemtext">Uma camiseta custa <b>R$ ${g[0]}</b> e está com <b>${g[1]}% de desconto</b>. Quanto você paga?</span>`,prompt:'Calcule o desconto e subtraia.',say:[{t:'Uma camiseta custa '+g[0]+' reais e está com '+g[1]+' por cento de desconto. Quanto você paga?'}],noauto:true,opts:moneyOpts(pay,[g[0]*100-pay,g[0]*100]),cols:2});
  });
  return shuffle(out);
}
/* ---- cores e formas (4–5 anos) ---- */
const SHP={círculo:'<circle cx="50" cy="50" r="38"/>',quadrado:'<rect x="14" y="14" width="72" height="72" rx="4"/>',triângulo:'<path d="M50 10L92 88H8Z"/>',retângulo:'<rect x="6" y="26" width="88" height="48" rx="4"/>',estrela:'<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z"/>',coração:'<path d="M50 88C10 58 8 28 30 20c10-4 18 2 20 10 2-8 10-14 20-10 22 8 20 38-20 68z"/>'};
const shapeSvg=(n,c,s)=>`<svg viewBox="0 0 100 100" width="${s||64}" height="${s||64}" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="3" role="img" aria-label="${n}">${SHP[n]}</svg>`;
function qShapes(){
  const names=Object.keys(SHP),cols=['#FF6B6B','#4DABF7','#FFD43B','#51CF66','#9775FA','#FF922B'],out=[];
  pick(names,4).forEach(n=>{
    const o=shuffle([n].concat(pick(names.filter(x=>x!==n),2))),c=shuffle(cols);
    out.push({dom:'for',lab:'Achar o '+n,ans:n,stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na forma certa.',say:[{t:'Toque no '+n}],opts:o.map((x,i)=>({lab:x,h:shapeSvg(x,c[i]),ok:x===n})),cols:3});
  });
  [['triângulo',3],['quadrado',4]].forEach(a=>{
    const s=new Set([a[1]]);[3,4,5,0,6].forEach(x=>{if(s.size<3)s.add(x);});
    out.push({dom:'for',lab:'Lados do '+a[0],ans:a[1],stem:`<div style="display:grid;justify-items:center;gap:6px">${shapeSvg(a[0],'#4DABF7',90)}<span class="stemtext">Quantos lados tem?</span></div>`,prompt:'Conte os lados.',say:[{t:'Quantos lados tem essa forma?'}],opts:shuffle(Array.from(s)).map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===a[1]})),cols:3});
  });
  return out;
}
/* ---- mundos novos no menu ---- */
MODS.relogio={title:'Relógios e tempo',sub:'Aprenda a ler as horas, medir o tempo e usar o calendário.',glyph:'🕒',acts:[
  {id:'horas',t:'Que horas são?',d:'Leia o relógio de ponteiros',g:'🕒'},{id:'digital',t:'Achar o relógio',d:'Da hora digital ao relógio de ponteiros',g:'12:30'},
  {id:'calendario',t:'Dias e meses',d:'Semana, meses e calendário',g:'📅'},{id:'duracao',t:'Quanto tempo passou?',d:'Duração e horas depois',g:'⏳',only:'big'}]};
MODS.dinheiro={title:'Dinheiro',sub:'Moedas, notas, troco e escolhas de compra.',glyph:'💰',acts:[
  {id:'valores',t:'Contar dinheiro',d:'Quanto dinheiro tem aqui?',g:'💵'},{id:'troco',t:'Qual é o troco?',d:'Pague e receba o troco',g:'🪙'},
  {id:'barato',t:'Mais barato, mais caro',d:'Compare preços',g:'🏷️',only:'mid'},{id:'compras',t:'Quanto eu gasto?',d:'Some a compra',g:'🛒'},{id:'poupar',t:'Poupar e descontos',d:'Metas de poupança e porcentagem',g:'🐷',only:'big'}]};
MODS.formas={title:'Cores e formas',sub:'Descubra cores, tamanhos e formas.',glyph:'🎨',acts:[{id:'cores',t:'Cores e tamanhos',d:'Ouça e toque na cor ou no tamanho',g:'🎨'},{id:'formas',t:'Formas',d:'Círculo, quadrado, triângulo...',g:'🔺'}]};
const lvOf=()=>{const b=band5();return b==='b1'||b==='teen'?1:0;};
MQ('horas','relogio',()=>qHoras(lvOf()));MQ('digital','relogio',()=>qHoraDigital(lvOf()));MQ('calendario','relogio',()=>qCalendario(lvOf()));MQ('duracao','relogio',qDuracao);
MQ('valores','dinheiro',()=>qValores(lvOf()));MQ('troco','dinheiro',()=>qTroco(lvOf()));MQ('barato','dinheiro',qBarato);MQ('compras','dinheiro',()=>qCompras(lvOf()));MQ('poupar','dinheiro',qPouparBig);
MQ('cores','formas',qFormas);MQ('formas','formas',qShapes);
/* 4–5 anos: figura passa para o Mundo das Letras e a leitura some */
MODS.letras.acts.push({id:'figura',t:'Qual figura?',d:'Ouça a palavra e ache a figura',g:'👂',only:'pre'});MQ('figura','letras',qFigura);
MODS.leitura.acts=MODS.leitura.acts.filter(a=>a.id!=='figura');
MODS.mente.acts=MODS.mente.acts.filter(a=>a.id!=='formas');
REC.for={t:'Cores e formas',m:'formas',id:'cores',ico:'🎨'};REC.hora={t:'Hora e tempo',m:'relogio',id:'horas',ico:'🕒'};REC.din={t:'Dinheiro',m:'dinheiro',id:'valores',ico:'💰'};
Object.assign(PRE_OK,{letras:['explorar','achar','vogais','inicial','tracar','figura'],leitura:[],relogio:null,dinheiro:null,formas:null});
CHAL_BIG.push(()=>qHoras(1),qDuracao,()=>qCalendario(1),()=>qValores(1),()=>qTroco(1),qPouparBig);
const CHAL_MID=CHAL_GENS.concat([()=>qHoras(0),()=>qHoraDigital(0),()=>qCalendario(0),()=>qValores(0),()=>qTroco(0),qBarato]);
/* ========== ciências e natureza (prática livre, 6 a 12 anos) ========== */
const CIEN_MID=[
['Em qual planeta nós vivemos?','Terra',['Marte','Lua','Sol']],['O que as plantas precisam para crescer?','Água e luz do sol',['Só barulho','Só doces','Só frio']],
['Qual destes animais é um mamífero?','Baleia',['Sapo','Tubarão','Águia']],['Quantas estações tem o ano?','4',['2','3','6']],
['De onde vem a luz do dia?','Do Sol',['Da Lua','Das nuvens','Do vento']],['O que o gelo vira quando derrete?','Água',['Fumaça','Areia','Pedra']],
['Qual destes animais bota ovos?','Galinha',['Vaca','Cachorro','Gato']],['Qual parte da planta fica debaixo da terra?','Raiz',['Flor','Folha','Fruto']],
['Com que parte do corpo nós ouvimos?','Orelhas',['Olhos','Nariz','Mãos']],['Qual destes é o maior animal?','Baleia-azul',['Elefante','Girafa','Tubarão']],
['Como os peixes respiram na água?','Com as brânquias',['Com o nariz','Com as asas','Com os dentes']],['O que a abelha produz?','Mel',['Leite','Queijo','Suco']],
['Como se chama o satélite natural da Terra?','Lua',['Sol','Marte','Estrela']],['De onde vem a água da chuva?','Das nuvens',['Do chão','Das árvores','Da Lua']],
['Qual animal não tem pernas?','Cobra',['Sapo','Cachorro','Aranha']],['Qual é a estrela do nosso Sistema Solar?','Sol',['Lua','Terra','Júpiter']],
['Qual órgão bombeia o sangue pelo corpo?','Coração',['Estômago','Pulmão','Cérebro']],['Quando devemos escovar os dentes?','Depois de comer',['Só no aniversário','Nunca','Só de manhã cedo']],
['A lagarta se transforma em quê?','Borboleta',['Abelha','Pássaro','Formiga']],['Qual destes é um inseto?','Formiga',['Cobra','Peixe','Sapo']]];
const CIEN_BIG=[
['Como se chama o processo pelo qual as plantas produzem seu alimento com a luz do sol?','Fotossíntese',['Digestão','Respiração','Evaporação']],['Qual gás do ar nós usamos para respirar?','Oxigênio',['Gás carbônico','Nitrogênio','Hélio']],
['Qual é o planeta mais próximo do Sol?','Mercúrio',['Vênus','Marte','Netuno']],['Qual é o maior planeta do Sistema Solar?','Júpiter',['Saturno','Terra','Netuno']],
['Quais são os três estados físicos da água?','Sólido, líquido e gasoso',['Quente, morno e frio','Mar, rio e lago','Chuva, neve e vento']],['Em uma cadeia alimentar, quem produz o próprio alimento?','As plantas',['Os leões','Os fungos','Os coelhos']],
['Como se chama o animal que come somente plantas?','Herbívoro',['Carnívoro','Onívoro','Decompositor']],['Qual órgão filtra o sangue e produz a urina?','Rins',['Fígado','Pulmões','Coração']],
['Qual gás as plantas absorvem do ar para a fotossíntese?','Gás carbônico',['Oxigênio','Hidrogênio','Hélio']],['Como se chama o conjunto formado pelos seres vivos e o ambiente em que vivem?','Ecossistema',['Fóssil','Galáxia','Vulcão']],
['O movimento da Terra em torno do Sol se chama:','Translação',['Rotação','Evaporação','Erosão']],['O movimento da Terra em torno de si mesma causa:','O dia e a noite',['As estações do ano','As marés apenas','Os eclipses']],
['Ao nível do mar, a água ferve a quantos graus Celsius?','100 °C',['50 °C','0 °C','200 °C']],['Qual osso protege o cérebro?','Crânio',['Fêmur','Costela','Coluna']],
['O morcego é um animal de qual grupo?','Mamífero',['Ave','Réptil','Inseto']],['Qual é a menor unidade que forma os seres vivos?','Célula',['Órgão','Osso','Músculo']],
['Qual planeta é conhecido como planeta vermelho?','Marte',['Vênus','Júpiter','Mercúrio']],['O corpo ajuda a produzir qual vitamina com a luz do sol?','Vitamina D',['Vitamina C','Vitamina K','Vitamina B12']],
['O que acontece com a água que evapora e esfria nas nuvens?','Condensa e pode virar chuva',['Vira areia','Desaparece para sempre','Vira gelo no mar']],['Qual destes é um recurso renovável?','Energia do Sol',['Petróleo','Carvão mineral','Gás natural']]];
const CIEN_PRE=[
['Qual bicho vive na água?',['🐟','peixe'],[['🐶','cachorro'],['🐦','passarinho'],['🐱','gato']]],
['Qual bicho voa?',['🐦','passarinho'],[['🐶','cachorro'],['🐢','tartaruga'],['🐮','vaca']]],
['O que a gente usa para ouvir?',['👂','orelha'],[['👁️','olho'],['👃','nariz'],['👅','língua']]],
['O que a gente usa para ver?',['👁️','olho'],[['👂','orelha'],['👃','nariz'],['🦶','pé']]],
['O que a gente usa para sentir cheiro?',['👃','nariz'],[['👁️','olho'],['👂','orelha'],['🦶','pé']]],
['Qual é bem quente?',['☀️','sol'],[['❄️','neve'],['🧊','gelo'],['⛄','boneco de neve']]],
['Qual é bem gelado?',['🧊','gelo'],[['☀️','sol'],['🔥','fogo'],['🍳','frigideira']]],
['O que a planta precisa para crescer?',['💧','água'],[['🍭','pirulito'],['🧸','ursinho'],['📱','celular']]],
['O que aparece no céu de noite?',['🌙','lua'],[['☀️','sol'],['🌈','arco-íris'],['🚗','carro']]],
['Qual bicho faz mel?',['🐝','abelha'],[['🐶','cachorro'],['🐟','peixe'],['🐢','tartaruga']]],
['De onde nascem as frutas?',['🌳','árvore'],[['🚗','carro'],['🪑','cadeira'],['🧱','tijolo']]],
['Com o que a gente escova os dentes?',['🪥','escova de dentes'],[['🥄','colher'],['🍴','garfo'],['🖍️','giz de cera']]],
['O que a gente faz para ficar limpinho?',['🛁','tomar banho'],[['🎮','jogar'],['🛌','dormir'],['🍭','comer doce']]],
['Qual bicho é bem grande e tem tromba?',['🐘','elefante'],[['🐭','rato'],['🐰','coelho'],['🐱','gato']]],
['Qual bicho pula e vive perto da lagoa?',['🐸','sapo'],[['🐶','cachorro'],['🐮','vaca'],['🐦','passarinho']]],
['O que cai do céu quando chove?',['💧','água'],[['🧱','pedra'],['🍎','maçã'],['🧸','ursinho']]]];
function qCiencia(){
  if(ageBand()==='pre')return pick(CIEN_PRE,6).map(c=>({dom:'',lab:'Ciências: '+c[0],ans:c[1][1],stem:`<span class="stemtext">${esc(c[0])}</span>`,prompt:'Toque na resposta.',say:[{t:c[0]}],
    opts:shuffle([c[1]].concat(c[2])).map(x=>({lab:x[1],h:`<span class="emo">${x[0]}</span>`,ok:x===c[1]})),cols:2,after:[{t:c[1][1]}]}));
  const pool=ageBand()==='big'?CIEN_BIG:CIEN_MID;
  return pick(pool,6).map(c=>({dom:'',lab:'Ciências: '+c[0].slice(0,60),ans:c[1],stem:`<span class="stemtext">${esc(c[0])}</span>`,prompt:'Escolha a resposta certa.',say:[{t:c[0]}],noauto:true,
    opts:shuffle([c[1]].concat(c[2])).map(x=>({lab:x,h:`<span class="otext">${esc(x)}</span>`,ok:x===c[1]})),cols:1}));
}
MODS.mente.acts.push({id:'ciencia',t:'Ciências e natureza',d:'Bichos, plantas, corpo humano e espaço',g:'🔬'});
MQ('ciencia','mente',qCiencia);
CHAL_BIG.push(qCiencia);CHAL_MID.push(qCiencia);CHAL_PRE.push(qCiencia);PRE_OK.mente.push('ciencia');

/* ========== histórias em inglês com interpretação (prática livre) ========== */
const EN_STORIES=[
{t:"Tom's Cat",lv:'Fácil',s:['Tom has a cat.','The cat is black.','The cat likes milk.','Tom loves his cat.'],pt:['Tom tem um gato.','O gato é preto.','O gato gosta de leite.','Tom ama o seu gato.'],
 q:[{q:'What color is the cat?',o:['Black','White','Brown'],a:'Black'},{q:'What does the cat like?',o:['Milk','Juice','Rice'],a:'Milk'},{q:'Who loves the cat?',o:['Tom','Anna','Dad'],a:'Tom'}]},
{t:'A Sunny Day',lv:'Fácil',s:['It is a sunny day.','Mia goes to the park.','She plays with a red ball.','Her dog runs after the ball.'],pt:['É um dia de sol.','Mia vai ao parque.','Ela brinca com uma bola vermelha.','O cachorro dela corre atrás da bola.'],
 q:[{q:'How is the weather?',o:['Sunny','Rainy','Cold'],a:'Sunny'},{q:'Where does Mia go?',o:['To the park','To school','To the beach'],a:'To the park'},{q:'What color is the ball?',o:['Red','Blue','Green'],a:'Red'}]},
{t:'At School',lv:'Fácil',s:['Ben is at school.','He has a blue bag.','In the bag, he has two books and a pencil.','Ben likes to read.'],pt:['Ben está na escola.','Ele tem uma mochila azul.','Na mochila, ele tem dois livros e um lápis.','Ben gosta de ler.'],
 q:[{q:"What color is Ben's bag?",o:['Blue','Red','Yellow'],a:'Blue'},{q:'How many books does Ben have?',o:['Two','One','Three'],a:'Two'},{q:'What does Ben like to do?',o:['Read','Swim','Sleep'],a:'Read'}]},
{t:'My Family',lv:'Fácil',s:['I have a small family.','My mother is a teacher.','My father is a cook.','I have one brother.','We eat dinner together.'],pt:['Eu tenho uma família pequena.','Minha mãe é professora.','Meu pai é cozinheiro.','Eu tenho um irmão.','Nós jantamos juntos.'],
 q:[{q:"What is the mother's job?",o:['A teacher','A doctor','A cook'],a:'A teacher'},{q:'How many brothers does the child have?',o:['One','Two','None'],a:'One'},{q:'Who eats dinner together?',o:['The family','Only the father','Only the brother'],a:'The family'}]},
{t:'The Lost Key',lv:'Médio',s:['Anna cannot find her key.','She looks under the table and behind the sofa.','Then she checks her coat.','The key is in the pocket!','Anna is very happy.'],pt:['Anna não consegue achar a chave.','Ela procura embaixo da mesa e atrás do sofá.','Então ela confere o casaco.','A chave está no bolso!','Anna fica muito feliz.'],
 q:[{q:'What is Anna looking for?',o:['Her key','Her phone','Her shoes'],a:'Her key'},{q:'Where does she find it?',o:['In her coat pocket','Under the table','Behind the sofa'],a:'In her coat pocket'},{q:'How does Anna feel at the end?',o:['Happy','Angry','Tired'],a:'Happy'}]},
{t:'Saturday Plans',lv:'Médio',s:['On Saturday, Leo wakes up early.','He eats breakfast and rides his bike to the beach.','There, he meets his friends and they play volleyball.','In the evening, he goes home tired.'],pt:['No sábado, Leo acorda cedo.','Ele toma café da manhã e vai de bicicleta até a praia.','Lá, ele encontra os amigos e eles jogam vôlei.','À noite, ele volta para casa cansado.'],
 q:[{q:'How does Leo go to the beach?',o:['By bike','By bus','By car'],a:'By bike'},{q:'What do the friends play?',o:['Volleyball','Soccer','Tennis'],a:'Volleyball'},{q:'How is Leo in the evening?',o:['Tired','Hungry','Cold'],a:'Tired'}]},
{t:'The Rainy Picnic',lv:'Médio',s:['Sara planned a picnic, but it started to rain.','She did not cancel it.','She put a blanket in the living room and ate sandwiches with her sister.','It was a fun picnic!'],pt:['Sara planejou um piquenique, mas começou a chover.','Ela não cancelou.','Ela colocou uma manta na sala e comeu sanduíches com a irmã.','Foi um piquenique divertido!'],
 q:[{q:'What happened to the picnic?',o:['It moved inside the house','It was canceled','It was at the park'],a:'It moved inside the house'},{q:'Where did they eat?',o:['In the living room','In the garden','At school'],a:'In the living room'},{q:'Who ate with Sara?',o:['Her sister','Her teacher','Her dog'],a:'Her sister'}]},
{t:'The New Student',lv:'Médio',s:['Carlos is a new student at school.','He is shy, so he sits alone at lunch.','A girl named Julia invites him to sit with her group.','Soon, Carlos has new friends.'],pt:['Carlos é um aluno novo na escola.','Ele é tímido, por isso senta sozinho no almoço.','Uma garota chamada Julia o convida para sentar com o grupo dela.','Logo, Carlos tem novos amigos.'],
 q:[{q:'Why does Carlos sit alone?',o:['He is shy','He is angry','He is sick'],a:'He is shy'},{q:'Who invites Carlos?',o:['Julia','The teacher','His mother'],a:'Julia'},{q:'What happens soon?',o:['He makes new friends','He changes schools','He goes home'],a:'He makes new friends'}]}
];
function enStoryQs(i){
  return EN_STORIES[i].q.map(q=>({dom:'ing',lab:q.q,ans:q.a,stem:`<span class="stemtext">${esc(q.q)}</span>`,prompt:'Escolha a resposta certa. As respostas estão em inglês.',say:[{t:q.q,lang:'en-US',rate:S.rate*0.9}],noauto:true,
    opts:shuffle(q.o).map(o=>({lab:o,h:`<span class="otext">${esc(o)}</span>`,ok:o===q.a})),cols:1,after:[{t:q.a,lang:'en-US',rate:S.rate*0.9}]}));
}
MODS.ingles.acts.push({id:'historias',t:'Histórias em inglês',d:'Leia, ouça e responda perguntas',g:'📖',noPre:true});
MODS.ingles.acts.splice(-1,0,MODS.ingles.acts.pop());
ACTS['ingles:historias']=m=>{
  m.innerHTML=`${backBtn('menu','ingles')}<h2 class="mtitle" style="--c:var(--c-ingles)">Histórias em inglês</h2><p class="msub">Histórias curtas. Ouça em inglês, veja a tradução se precisar e responda às perguntas.</p>
  <div class="acts" style="--c:var(--c-ingles)">${EN_STORIES.map((s,i)=>`<button class="act" data-go="act"${dataArg({m:'ingles',id:'historia',i:i})}><span class="glyph sm">${i+1}</span><span><b>${esc(s.t)}</b><small>${s.lv} · ${s.s.length} frases · ${s.q.length} perguntas</small></span></button>`).join('')}</div>`;
};
ACTS['ingles:historia']=(m,arg)=>{
  const i=arg.i,st=EN_STORIES[i];let showPt=false;
  m.innerHTML=`${backBtn('act',{m:'ingles',id:'historias'})}<h2 class="mtitle" style="--c:var(--c-ingles)">${esc(st.t)}</h2>
  <div class="story">${st.s.map((s,k)=>`<button class="sent" data-k="${k}" lang="en">${esc(s)}<small class="ptr" hidden style="display:block;font-weight:600;opacity:.8;margin-top:4px">${esc(st.pt[k])}</small></button>`).join('')}</div>
  <div class="row" style="--c:var(--c-ingles)"><button class="btn primary" id="sAll">${ICON.speaker}<span>Ouvir a história</span></button><button class="btn" id="sPt" aria-pressed="false">Ver em português</button><button class="btn" id="sQ">Responder as perguntas</button></div>`;
  const sents=$$('.sent',m);
  const mark=k=>sents.forEach((b,j)=>b.classList.toggle('on',j===k));
  const en=t=>({t:t,lang:'en-US',rate:S.rate*0.9});
  sents.forEach((b,k)=>b.onclick=()=>{mark(k);say(en(st.s[k]),()=>mark(-1));});
  $('#sAll',m).onclick=()=>{say(st.s.map(en),()=>mark(-1),mark);};
  $('#sPt',m).onclick=e=>{showPt=!showPt;$$('.ptr',m).forEach(x=>{x.hidden=!showPt;});e.currentTarget.setAttribute('aria-pressed',String(showPt));e.currentTarget.textContent=showPt?'Esconder o português':'Ver em português';};
  $('#sQ',m).onclick=()=>{sfx.tap();quiz(m,{key:'ingles:hist'+i,module:'ingles',make:()=>enStoryQs(i),back:['act',{m:'ingles',id:'historia',i:i}]});};
};

/* ---- v37: histórias em inglês mais longas (9–12 anos) ---- */
EN_STORIES.push(
{t:'The School Garden',lv:'Mais difícil',s:['Last spring, our class decided to build a garden behind the school.','Every student brought something: seeds, small shovels or old buckets.','We planted tomatoes, carrots and sunflowers.','Each morning, two students watered the plants before class.','After two months, the sunflowers were taller than the teacher!','We shared the vegetables with the school kitchen.'],
 pt:['Na primavera passada, nossa turma decidiu construir uma horta atrás da escola.','Cada aluno trouxe algo: sementes, pazinhas ou baldes velhos.','Plantamos tomates, cenouras e girassóis.','Toda manhã, dois alunos molhavam as plantas antes da aula.','Depois de dois meses, os girassóis estavam mais altos que a professora!','Dividimos os legumes com a cozinha da escola.'],
 q:[{q:'Where did the class build the garden?',o:['Behind the school','In a park','At home'],a:'Behind the school'},{q:'What did the students bring?',o:['Seeds, shovels or buckets','Only food','Computers'],a:'Seeds, shovels or buckets'},{q:'When did two students water the plants?',o:['Every morning','Every night','Only on Sundays'],a:'Every morning'},{q:'What happened to the sunflowers after two months?',o:['They were taller than the teacher','They died','They were very small'],a:'They were taller than the teacher'},{q:'What did the class do with the vegetables?',o:['Shared them with the school kitchen','Sold them at a market','Threw them away'],a:'Shared them with the school kitchen'}]},
{t:'The Science Fair',lv:'Mais difícil',s:['Marina was nervous about the science fair.','Her project showed how plants grow toward the light.','For three weeks, she kept a small plant in a box with a hole on one side.','Every few days, she took a photo and measured the stem.','On the day of the fair, the judges asked many questions.','Marina answered calmly, and she won second place.'],
 pt:['Marina estava nervosa com a feira de ciências.','O projeto dela mostrava como as plantas crescem em direção à luz.','Durante três semanas, ela manteve uma plantinha numa caixa com um buraco de um lado.','A cada poucos dias, ela tirava uma foto e media o caule.','No dia da feira, os jurados fizeram muitas perguntas.','Marina respondeu com calma e ganhou o segundo lugar.'],
 q:[{q:'How did Marina feel before the fair?',o:['Nervous','Bored','Angry'],a:'Nervous'},{q:'What did her project show?',o:['Plants grow toward the light','Plants need no water','Plants grow only at night'],a:'Plants grow toward the light'},{q:'How long did she watch the plant?',o:['Three weeks','Three days','Three years'],a:'Three weeks'},{q:'What did she do every few days?',o:['Took a photo and measured the stem','Changed the plant','Watered it with juice'],a:'Took a photo and measured the stem'},{q:'What place did Marina win?',o:['Second place','First place','Third place'],a:'Second place'}]},
{t:'The Lighthouse',lv:'Mais difícil',s:['A long time ago, a man named Henry lived in a lighthouse by the sea.','Every evening, he climbed 120 steps to turn on the big light.','The light helped ships to avoid the dangerous rocks.','One stormy night, a small boat was lost in the fog.','Henry rang a loud bell and kept the light on until morning.','The boat arrived safely, and the sailors thanked him.'],
 pt:['Há muito tempo, um homem chamado Henry morava num farol à beira-mar.','Toda noite, ele subia 120 degraus para acender a luz grande.','A luz ajudava os navios a evitar as pedras perigosas.','Numa noite de tempestade, um barco pequeno se perdeu na neblina.','Henry tocou um sino alto e manteve a luz acesa até de manhã.','O barco chegou em segurança e os marinheiros agradeceram.'],
 q:[{q:'Where did Henry live?',o:['In a lighthouse','On a ship','In a forest'],a:'In a lighthouse'},{q:'How many steps did he climb?',o:['120','12','1,200'],a:'120'},{q:'Why was the light important?',o:['It helped ships avoid the rocks','It warmed the sea','It scared the fish'],a:'It helped ships avoid the rocks'},{q:'What was the problem one stormy night?',o:['A small boat was lost in the fog','The light broke','Henry was sick'],a:'A small boat was lost in the fog'},{q:'How did Henry help the boat?',o:['He rang a bell and kept the light on','He sailed out to it','He called the police'],a:'He rang a bell and kept the light on'}]},
{t:'Learning to Swim',lv:'Mais difícil',s:['Pedro was afraid of deep water, so he never went into the pool.','His cousin Lia offered to teach him.','First, he only sat on the edge and moved his feet.','Next, he practiced floating with a foam board.','It took many weeks, but he did not give up.','Now Pedro swims across the pool and helps other kids who feel scared.'],
 pt:['Pedro tinha medo de água funda, então nunca entrava na piscina.','A prima dele, Lia, ofereceu-se para ensiná-lo.','Primeiro, ele só sentava na borda e mexia os pés.','Depois, ele praticou flutuar com uma prancha de espuma.','Levou muitas semanas, mas ele não desistiu.','Agora Pedro atravessa a piscina e ajuda outras crianças que têm medo.'],
 q:[{q:'Why did Pedro never go into the pool?',o:['He was afraid of deep water','He did not like his cousin','He had no swimsuit'],a:'He was afraid of deep water'},{q:'Who offered to teach him?',o:['His cousin Lia','His teacher','His father'],a:'His cousin Lia'},{q:'What did he do first?',o:['Sat on the edge and moved his feet','Jumped in','Swam across'],a:'Sat on the edge and moved his feet'},{q:'What does "he did not give up" mean?',o:['He kept trying','He stopped','He got angry'],a:'He kept trying'},{q:'What does Pedro do now?',o:['Swims and helps other kids','Never swims','Teaches adults only'],a:'Swims and helps other kids'}]}
);

/* ---- v37: conversas curtas em inglês (prática livre) ---- */
const EN_DLG=[
['Hello! How are you?','I am fine, thank you.',['I am ten years old.','It is on the table.']],
['What is your name?','My name is Ana.',['I like pizza.','It is Monday.']],
['How old are you?','I am nine years old.',['I am from Brazil.','I am fine.']],
['Where are you from?','I am from Brazil.',['I am nine.','Yes, please.']],
['What time is it?','It is three o\'clock.',['It is red.','I like it.']],
['Do you like pizza?','Yes, I do.',['It is Tuesday.','I am happy.']],
['Would you like some water?','Yes, please.',['I am ten.','See you later.']],
['Thank you!','You are welcome.',['Good morning.','I am sorry.']],
['I am sorry.','It is OK.',['You are welcome.','Nice to meet you.']],
['Good morning!','Good morning! How are you?',['Good night!','Goodbye!']],
['Nice to meet you.','Nice to meet you, too.',['See you tomorrow.','I am hungry.']],
['What is your favorite color?','My favorite color is blue.',['I am six years old.','It is a dog.']],
['Can you help me, please?','Sure! What do you need?',['I am a student.','Today is sunny.']],
['What is the weather like today?','It is rainy.',['It is my brother.','I have two cats.']],
['Do you have a pet?','Yes, I have a dog.',['Yes, it is nine o\'clock.','No, I am Tom.']],
['What do you want for lunch?','I want rice and beans.',['I am at school.','It is cold.']],
['Where is the bathroom?','It is down the hall.',['It is my birthday.','I like soccer.']],
['See you tomorrow!','See you! Bye!',['Nice to meet you.','You are welcome.']],
['Happy birthday!','Thank you very much!',['Good night.','I am sorry.']],
['What do you do on weekends?','I play soccer with my friends.',['I am a teacher.','It is a big house.']]
];
function qDialogos(){
  return pick(EN_DLG,6).map(c=>({dom:'ing',lab:c[0],ans:c[1],stem:`<span class="stemtext" lang="en">“${esc(c[0])}”</span>`,prompt:'Escolha a melhor resposta. Ouça a frase e responda em inglês.',say:[{t:c[0],lang:'en-US',rate:S.rate*0.9}],noauto:true,
    opts:shuffle([c[1]].concat(c[2])).map(x=>({lab:x,h:`<span class="otext" lang="en">${esc(x)}</span>`,ok:x===c[1]})),cols:1,after:[{t:c[1],lang:'en-US',rate:S.rate*0.9}]}));
}
MODS.ingles.acts.splice(-1,0,{id:'dialogos',t:'Conversas curtas',d:'Ouça a pergunta e escolha a resposta',g:'💬',noPre:true});
MQ('dialogos','ingles',qDialogos);

/* ========== v37: Ateliê de projetos (7+ anos) — sem "certo/errado": escolher, testar, receber pistas e explicar ========== */
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
function projOk(){
  if(!P||ageBand()==='pre')return false;
  const y=ageYears(P.birth);return y==null||y>=7;
}
const brl=n=>{n=Math.round(n*100)/100;return 'R$ '+(n%1?n.toFixed(2).replace('.',','):String(n));};
const PROJ=[
{id:'zoo',e:'🦁',t:'Meu zoológico',d:'Escolha os bichos, cuide dos espaços e do dinheiro.',steps:[
 {k:'pick',t:'Escolher o tema',q:'Que tipo de zoológico você quer criar?',opts:[['🌍','Savana'],['🌳','Floresta'],['🧊','Polo Norte'],['🌊','Mar']],why:'Por que você escolheu esse tema?'},
 {k:'scn',t:'Cada bicho no seu lugar',intro:'Os bichos chegaram! Teste onde cada um fica melhor. Cada tentativa traz uma pista.',items:[
  {q:'Onde o pinguim vai morar?',o:[['🧊 Área gelada','Combina! O pinguim vive em lugares frios e nada muito bem.',1],['🏜️ Área de deserto','Pista: no deserto faz muito calor e quase não tem água. O pinguim ficaria desconfortável. Que tal testar outro lugar?',0],['🌴 Floresta quente','Pista: lá é quente e úmido, bem diferente do frio de onde o pinguim vem.',0]]},
  {q:'Onde o camelo vai morar?',o:[['🏜️ Área de deserto','Combina! O camelo guarda gordura na corcova e aguenta muito tempo sem beber.',1],['🧊 Área gelada','Pista: o camelo vem de lugares quentes e secos. No gelo ele passaria frio.',0],['🌊 Lago grande','Pista: o camelo não é bom nadador e não precisa de tanta água. Tente outro lugar.',0]]},
  {q:'O que o leão vai comer?',o:[['🥩 Carne','Combina! O leão é carnívoro: precisa de carne para ter energia.',1],['🥬 Só alface','Pista: o leão tem dentes feitos para cortar carne. Só com alface ele ficaria com fome.',0],['🍌 Só frutas','Pista: frutas são ótimas para macacos, mas o leão precisa de outro tipo de comida.',0]]}]},
 {k:'budget',t:'Fazer o orçamento',q:'Você tem R$ 100 para a primeira semana. Escolha no que vai gastar.',budget:100,min:3,items:[['🥩','Comida para os bichos',40],['🛠️','Cercas novas',35],['🌿','Plantas e árvores',20],['🩺','Cuidados do veterinário',30],['🎨','Placas e cartazes',15],['🪑','Bancos para os visitantes',25]]},
 {k:'write',t:'Contar como pensei',q:'Como você decidiu o que escolher? Teve algo que você quis mudar no meio do caminho?',ph:'Escreva do seu jeito...'},
 {k:'write',t:'Dar um nome',q:'Qual é o nome do seu zoológico? Escreva uma frase para convidar as pessoas a visitar.',ph:'Ex.: Zoo Aventura, venha conhecer...'}]},
{id:'limonada',e:'🍋',t:'Minha barraca',d:'Planeje uma barraca: o que vender, quanto gastar e que preço cobrar.',steps:[
 {k:'pick',t:'Escolher o produto',q:'O que você vai vender na sua barraca?',opts:[['🍋','Limonada'],['🍇','Suco de uva'],['🍰','Bolo'],['🍿','Pipoca']],why:'Por que as pessoas vão querer comprar isso?'},
 {k:'budget',t:'Comprar o material',q:'Você tem R$ 40 para comprar o material. Escolha o que vai levar.',budget:40,min:4,items:[['🍋','Limões',12],['🍬','Açúcar',6],['🥤','Copos',8],['🧊','Gelo',5],['🫙','Jarra grande',10],['🪧','Cartaz colorido',4],['🥢','Canudos',7],['🧻','Guardanapos',3]]},
 {k:'scn',t:'Testar preços',intro:'Preço é uma decisão difícil. Teste as opções e leia as pistas.',items:[
  {q:'Você vende cada copo por R$ 0,50. Se vender 20 copos, quanto entra?',o:[['R$ 10','Isso! Dois copos dão R$ 1. Então 20 copos dão 10 reais.',1],['R$ 20','Pista: R$ 0,50 é metade de R$ 1. Então 20 copos dão a metade de 20.',0],['R$ 5','Pista: a cada 2 copos você ganha R$ 1. Quantos reais dão 20 copos?',0]]},
  {q:'E se você cobrar R$ 10 por copo?',o:[['Poucas pessoas vão comprar','Combina! Quando o preço é muito alto, muita gente desiste de comprar.',1],['Vai vender muito mais','Pista: pense em você: compraria um copo de limonada por R$ 10?',0],['Nada muda','Pista: o preço faz diferença para quem compra. Tente outra ideia.',0]]},
  {q:'E se você cobrar R$ 0,10 por copo?',o:[['Vende muito, mas ganha pouco','Combina! Muita gente compra, mas o dinheiro pode não cobrir o que você gastou.',1],['Ganha muito dinheiro','Pista: você gastou R$ 40 no material. Quantos copos precisaria vender a R$ 0,10 para cobrir isso?',0],['Ninguém vai querer','Pista: um preço baixo atrai compradores. O problema pode ser outro.',0]]}]},
 {k:'write',t:'Conversa com o cliente',q:'Um cliente diz: "Está caro!". O que você responde? E se sobrar produto no fim do dia, o que você faz?',ph:'Escreva do seu jeito...'},
 {k:'write',t:'Meu plano final',q:'Escreva seu plano: que preço vai cobrar, quantos copos pretende vender e como vai chamar os clientes.',ph:'Meu plano é...'}]},
{id:'feijao',e:'🌱',t:'Diário do feijão',d:'Plante de verdade e observe durante alguns dias. Volte para registrar.',steps:[
 {k:'do',t:'Plantar o feijão',q:'Pegue um copo, algodão molhado e um grão de feijão. Coloque o grão no algodão e deixe perto da janela. Peça ajuda a um adulto, se precisar.',note:'O que você acha que vai acontecer? Escreva sua previsão.',btn:'Já plantei!'},
 {k:'do',t:'Primeira observação',wait:2,q:'Passaram alguns dias. Olhe o seu feijão com calma. O algodão ainda está úmido? Ele mudou?',note:'O que você viu? Pode descrever ou comparar com o dia em que plantou.',btn:'Já observei!'},
 {k:'do',t:'Segunda observação',wait:2,q:'Observe de novo. Se tiver uma régua, meça o tamanho do broto ou da raiz.',note:'O que mudou desde a última vez? Se mediu, escreva o tamanho.',btn:'Já observei!'},
 {k:'write',t:'O que descobri',wait:1,q:'Sua previsão estava certa? O que a planta precisou para crescer? O que você faria diferente numa próxima vez?',ph:'Descobri que...'}]},
{id:'historia',e:'📖',t:'Minha história',d:'Crie uma história com personagem, problema e final. No fim, ouça ela pronta.',steps:[
 {k:'pick',t:'Escolher o personagem',q:'Quem é o personagem principal da sua história?',opts:[['🦸','Super-herói'],['🐉','Dragão'],['🧑‍🚀','Astronauta'],['🦊','Raposa esperta']],why:'Dê um nome ao personagem e diga uma coisa que ele faz muito bem.'},
 {k:'write',t:'O lugar',q:'Onde a história começa? Descreva o lugar para quem vai ler.',ph:'A história começa em...'},
 {k:'write',t:'O problema',q:'Qual problema aparece? Algo precisa dar errado para a história ficar interessante.',ph:'Um dia, aconteceu que...'},
 {k:'pick',t:'A ajuda',q:'Que ajuda aparece para resolver o problema?',opts:[['🧑‍🤝‍🧑','Um amigo'],['✨','Um objeto mágico'],['💡','Uma ideia inteligente'],['💪','Muita coragem']],why:'Conte como isso resolve o problema.'},
 {k:'write',t:'O final',q:'Como a história termina? O personagem mudou depois dessa aventura?',ph:'No final...'}]}
];
function psteps(id){return (P.proj&&P.proj[id]&&P.proj[id].s)||[];}
function pCount(id){return psteps(id).filter(Boolean).length;}
function pAvail(pr,i){
  const st=psteps(pr.id);
  if(st[i])return {ok:true,done:true};
  for(let k=0;k<i;k++)if(!st[k])return {ok:false,msg:'Termine a etapa anterior'};
  const w=pr.steps[i].wait||0,prev=i>0?st[i-1]:null;
  if(prev&&w>0){const dd=dayDiff(prev.d,today());if(dd<w)return {ok:false,msg:w-dd===1?'Volte amanhã':'Volte em '+(w-dd)+' dias'};}
  if(!w){const n=st.filter(x=>x&&x.d===today()).length;if(n>=2)return {ok:false,msg:'Por hoje chega! Volte amanhã'};}
  return {ok:true};
}
function pCommit(pr,i,ans,bonus){
  if(!P.proj)P.proj={};
  const p=P.proj[pr.id]||(P.proj[pr.id]={s:[]}),first=!p.s[i];
  ans.d=first?today():(p.s[i].d||today());
  p.s[i]=ans;
  let earned=0,fin=false;
  if(first){
    earned=2+(bonus?1:0);
    if(p.s.filter(Boolean).length===pr.steps.length&&!p.fin){p.fin=today();earned+=3;fin=true;}
  }
  save();if(earned)addStars(earned);
  return {earned:earned,fin:fin};
}
function projCardHTML(){
  if(!projOk())return '';
  const cur=PROJ.find(p=>pCount(p.id)>0&&pCount(p.id)<p.steps.length);
  const sub=cur?'Continue: '+cur.t+' ('+pCount(cur.id)+'/'+cur.steps.length+')':'Projetos de vários dias. Aqui você escolhe, testa e explica.';
  return '<div class="chalrow one"><button class="chal rec proj" data-go="proj"><span class="ci" aria-hidden="true">🛠️</span><span class="ct"><b>Ateliê de projetos</b><small>'+esc(sub)+'</small></span><span class="cb">Abrir</span></button></div>';
}
screens.proj=m=>{
  if(!projOk())return go('home',undefined,{replace:true});
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-mente)">Ateliê de projetos</h2>
  <p class="msub">Projetos de vários dias. Aqui não existe resposta certa ou errada: você escolhe, testa, muda de ideia e conta como pensou. As estrelas vêm do seu esforço.</p>
  <div class="acts" style="--c:var(--c-mente)">${PROJ.map(p=>{const n=pCount(p.id),t=p.steps.length;
    return `<button class="act" data-go="projv"${dataArg({id:p.id})}><span class="glyph sm" aria-hidden="true">${p.e}</span><span><b>${esc(p.t)}</b><small>${esc(p.d)} · ${n===t?'Concluído ✓':n?n+' de '+t+' etapas':t+' etapas'}</small></span></button>`;}).join('')}</div>
  <div class="row"><button class="chip" data-go="projfolio">📁 Meu portfólio</button></div>`;
};
screens.projv=(m,arg)=>{
  const pr=PROJ.find(x=>x.id===(arg&&arg.id));if(!pr||!projOk())return go('proj',undefined,{replace:true});
  m.innerHTML=`${backBtn('proj')}<h2 class="mtitle" style="--c:var(--c-mente)">${pr.e} ${esc(pr.t)}</h2><p class="msub">${esc(pr.d)}</p>
  <ol class="psteps">${pr.steps.map((s,i)=>{const a=pAvail(pr,i),cur=a.ok&&!a.done;
    const tag=a.done?'Feita ✓ (ver ou mudar)':cur?'Fazer agora':a.msg;
    return `<li>${a.ok?`<button class="pstep${cur?' cur':''}${a.done?' done':''}" data-go="projs"${dataArg({id:pr.id,i:i})}>`:'<div class="pstep lock">'}<span class="pn" aria-hidden="true">${a.done?'✓':i+1}</span><span class="pt"><b>${esc(s.t)}</b><small>${esc(tag)}</small></span>${a.ok?'</button>':'</div>'}</li>`;}).join('')}</ol>
  <div class="row"><button class="chip" data-go="projfolio">📁 Meu portfólio</button></div>`;
};
function projAnswerLines(pr,i,a){
  const s=pr.steps[i];if(!a)return [];
  if(s.k==='pick')return [(s.opts[a.v]?s.opts[a.v][0]+' '+s.opts[a.v][1]:'')+(a.w?' — '+a.w:'')];
  if(s.k==='scn')return s.items.map((it,j)=>{const o=it.o[a.c&&a.c[j]];return o?it.q+' → '+o[0]:'';}).filter(Boolean);
  if(s.k==='budget')return [(a.sel||[]).map(k=>s.items[k]?s.items[k][0]+' '+s.items[k][1]+' ('+brl(s.items[k][2])+')':'').join(', ')+'. Total: '+brl(a.tot||0)+' de '+brl(s.budget)+'.'];
  return [a.w||''].filter(Boolean);
}
function projStory(){
  const pr=PROJ.find(x=>x.id==='historia'),st=psteps('historia'),out=[];
  const pk=(i)=>{const a=st[i],s=pr.steps[i];return a&&s.opts[a.v]?s.opts[a.v]:null;};
  if(st[0]){const o=pk(0);out.push((o?'O personagem é '+o[1].toLowerCase()+'. ':'')+(st[0].w||''));}
  [1,2].forEach(i=>{if(st[i]&&st[i].w)out.push(st[i].w);});
  if(st[3]){const o=pk(3);out.push((o?'A ajuda foi: '+o[1].toLowerCase()+'. ':'')+(st[3].w||''));}
  if(st[4]&&st[4].w)out.push(st[4].w);
  return out.map(x=>x.trim()).filter(Boolean);
}
screens.projfolio=m=>{
  if(!projOk())return go('home',undefined,{replace:true});
  const any=PROJ.filter(p=>pCount(p.id)>0);
  m.innerHTML=`${backBtn('proj')}<h2 class="mtitle" style="--c:var(--c-mente)">Meu portfólio</h2><p class="msub">Tudo o que você criou e pensou nos projetos fica guardado aqui.</p>
  ${any.length?any.map(p=>`<section class="panel"><h3>${p.e} ${esc(p.t)} <small>${pCount(p.id)}/${p.steps.length}</small></h3>${p.steps.map((s,i)=>{const L=projAnswerLines(p,i,psteps(p.id)[i]);return L.length?`<div class="pf"><b>${esc(s.t)}</b>${L.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:'';}).join('')}
  ${p.id==='historia'&&projStory().length>1?`<div class="pf story2"><b>Minha história completa</b>${projStory().map(x=>`<p>${esc(x)}</p>`).join('')}<button class="btn noprint" id="pfListen">${ICON.speaker}<span>Ouvir minha história</span></button></div>`:''}</section>`).join(''):'<div class="panel"><p>Você ainda não guardou nada. Comece um projeto e volte aqui depois.</p><button class="btn primary" data-go="proj">Ver projetos</button></div>'}
  ${any.length?'<div class="row noprint"><button class="chip" data-act="print">Imprimir meu portfólio</button></div>':''}`;
  const b=$('#pfListen',m);if(b)b.onclick=()=>{sfx.tap();say(projStory().map(t=>({t:t})));};
};
screens.projs=(m,arg)=>{
  const pr=PROJ.find(x=>x.id===(arg&&arg.id)),i=arg&&arg.i,st=pr&&pr.steps[i];
  if(!st||!projOk())return go('proj',undefined,{replace:true});
  if(!pAvail(pr,i).ok)return go('projv',{id:pr.id},{replace:true});
  const old=psteps(pr.id)[i]||null;
  m.innerHTML=`${backBtn('projv',{id:pr.id})}<h2 class="mtitle" style="--c:var(--c-mente)">${pr.e} ${esc(pr.t)}</h2><p class="msub">Etapa ${i+1} de ${pr.steps.length}: ${esc(st.t)}</p><div class="panel" id="pbody"></div>`;
  const body=$('#pbody',m);
  const spk=t=>`<button class="btn noprint" type="button" id="pspk">${ICON.speaker}<span>Ouvir</span></button>`;
  const bindSpk=t=>{const b=$('#pspk',body);if(b)b.onclick=()=>{sfx.tap();say({t:t});};};
  const refocus=sel=>{const f=sel&&$(sel,body);if(f)try{f.focus({preventScroll:true});}catch(e){}};
  const end=(res,msg)=>{
    sfx.ok();if(res.fin)rain();
    const nx=i+1<pr.steps.length?pAvail(pr,i+1):null;
    body.innerHTML=`<div class="pend" role="status"><div class="pbig" aria-hidden="true">${res.fin?'🎉':'🌟'}</div><h3>${res.fin?'Projeto concluído!':'Etapa guardada!'}</h3><p>${esc(msg)}</p>${res.earned&&S.reinf==='stars'?`<p class="pstar">+${res.earned} ⭐ pelo seu esforço</p>`:''}
    <div class="row">${res.fin?'<button class="btn primary" data-go="projfolio">Ver meu portfólio</button>':nx&&nx.ok?`<button class="btn primary" data-go="projs"${dataArg({id:pr.id,i:i+1})}>Próxima etapa</button>`:`<p class="hint">${esc(nx&&nx.msg?nx.msg+' para a próxima etapa.':'')}</p>`}<button class="btn" data-go="projv"${dataArg({id:pr.id})}>Voltar ao projeto</button></div></div>`;
    const h=$('h3',body);if(h){h.setAttribute('tabindex','-1');h.focus();}
  };
  if(st.k==='pick'){
    let sel=old?old.v:-1,why=old&&old.w||'';
    const draw=()=>{
      body.innerHTML=`<h3 id="pq">${esc(st.q)}</h3>${spk()}<div class="popts" role="group" aria-labelledby="pq">${st.opts.map((o,k)=>`<button class="popt" data-k="${k}" aria-pressed="${sel===k}"><span aria-hidden="true">${o[0]}</span><b>${esc(o[1])}</b></button>`).join('')}</div>
      <label class="fl" for="pw">${esc(st.why)} <small>(se quiser)</small></label><textarea id="pw" class="inp" rows="3" maxlength="400">${esc(why)}</textarea>
      <p class="hint" id="pmsg" role="status"></p><button class="btn primary" id="pok">Guardar minha escolha</button>`;
      bindSpk(st.q);
      $$('.popt',body).forEach(b=>b.onclick=()=>{sfx.tap();sel=+b.dataset.k;draw();refocus('.popt[data-k="'+sel+'"]');});
      $('#pw',body).oninput=e=>{why=e.target.value;};
      $('#pok',body).onclick=()=>{if(sel<0){$('#pmsg',body).textContent='Escolha uma das opções primeiro.';return;}end(pCommit(pr,i,{v:sel,w:why.trim()},why.trim().length>=20),'Sua escolha e suas ideias já estão no portfólio. Você pode mudar quando quiser.');};
    };draw();
  }else if(st.k==='scn'){
    let j=0,chosen=old&&old.c?old.c.slice():[],tried=[],last=-1,pend=-1,xs=0;
    const draw=()=>{
      const it=st.items[j];
      body.innerHTML=`<p class="hint">${j===0?esc(st.intro)+' ':''}Situação ${j+1} de ${st.items.length}</p><h3 id="pq">${esc(it.q)}</h3>${spk()}<div class="popts one" role="group" aria-labelledby="pq">${it.o.map((o,k)=>`<button class="popt" data-k="${k}" aria-pressed="${pend===k}"><b>${esc(o[0])}</b></button>`).join('')}</div>
      <div class="clue" id="pclue" role="status" aria-live="polite">${pend>=0?`<span aria-hidden="true">${it.o[pend][2]?'🌟':'💡'}</span> ${esc(it.o[pend][1])}`:'Toque numa opção para testar e ver a pista.'}</div>
      <div class="row"><button class="btn primary" id="pok"${pend<0?' disabled aria-disabled="true"':''}>Escolher esta opção</button></div>`;
      bindSpk(it.q);
      $$('.popt',body).forEach(b=>b.onclick=()=>{sfx.tap();pend=+b.dataset.k;if(tried.indexOf(pend)<0)tried.push(pend);draw();refocus('.popt[data-k="'+pend+'"]');});
      $('#pok',body).onclick=()=>{
        if(pend<0)return;chosen[j]=pend;xs+=tried.length-1;tried=[];pend=-1;
        if(j+1<st.items.length){j++;draw();const h=$('#pq',body);if(h){h.setAttribute('tabindex','-1');h.focus();}}
        else end(pCommit(pr,i,{c:chosen},xs>0),xs>0?'Você testou '+(xs+st.items.length)+' opções antes de decidir. Testar é uma ótima forma de aprender!':'Você fez suas escolhas. Da próxima vez, teste outras opções para ver as pistas.');
      };
    };draw();
  }else if(st.k==='budget'){
    let sel=old&&old.sel?old.sel.slice():[];
    const tot=()=>sel.reduce((a,k)=>a+st.items[k][2],0);
    const draw=()=>{
      const t=tot(),left=st.budget-t;
      body.innerHTML=`<h3 id="pq">${esc(st.q)}</h3>${spk()}<div class="popts one" role="group" aria-labelledby="pq">${st.items.map((o,k)=>`<button class="popt" data-k="${k}" aria-pressed="${sel.indexOf(k)>=0}"><span aria-hidden="true">${o[0]}</span><b>${esc(o[1])}</b><i>${brl(o[2])}</i></button>`).join('')}</div>
      <div class="clue" role="status" aria-live="polite"><span aria-hidden="true">${left<0?'💡':'💰'}</span> Gasto: ${brl(t)} de ${brl(st.budget)}. ${left<0?'Pista: passou '+brl(-left)+'. Tire algum item ou troque por um mais barato.':left===0?'Você usou todo o dinheiro.':'Ainda sobram '+brl(left)+'.'}</div>
      <p class="hint" id="pmsg" role="status"></p><button class="btn primary" id="pok">Guardar meu orçamento</button>`;
      bindSpk(st.q);
      $$('.popt',body).forEach(b=>b.onclick=()=>{sfx.tap();const k=+b.dataset.k,p=sel.indexOf(k);if(p>=0)sel.splice(p,1);else sel.push(k);draw();refocus('.popt[data-k="'+k+'"]');});
      $('#pok',body).onclick=()=>{
        if(tot()>st.budget){$('#pmsg',body).textContent='Ainda passou do dinheiro. Tire ou troque algum item e tente de novo.';return;}
        if(sel.length<st.min){$('#pmsg',body).textContent='Escolha pelo menos '+st.min+' itens para o seu projeto funcionar.';return;}
        const l=st.budget-tot();
        end(pCommit(pr,i,{sel:sel.slice(),tot:tot()},sel.length>=st.min+1),l>0?'Seu orçamento fechou e ainda sobraram '+brl(l)+'. Será que a sobra pode servir para algo?':'Seu orçamento fechou certinho, sem sobrar nada.');
      };
    };draw();
  }else{
    const isDo=st.k==='do';let txt=old&&old.w||'';
    body.innerHTML=`<h3 id="pq">${esc(st.q)}</h3>${spk()}${isDo?`<label class="fl" for="pw">${esc(st.note)} <small>(se quiser)</small></label>`:`<label class="fl" for="pw">Sua resposta</label>`}
    <textarea id="pw" class="inp" rows="${isDo?3:5}" maxlength="600" placeholder="${esc(st.ph||'Escreva do seu jeito...')}">${esc(txt)}</textarea>
    <p class="hint" id="pmsg" role="status"></p><button class="btn primary" id="pok">${esc(isDo?st.btn:'Guardar')}</button>`;
    bindSpk(st.q);
    $('#pw',body).oninput=e=>{txt=e.target.value;};
    $('#pok',body).onclick=()=>{
      const w=txt.trim();
      if(!isDo&&w.length<3){$('#pmsg',body).textContent='Escreva pelo menos uma frase curta.';return;}
      end(pCommit(pr,i,{w:w},w.length>=40),isDo?'Registro guardado. Observar com calma é como cientistas trabalham.':'Suas palavras já estão no portfólio.'+(w.length>=40?' Você explicou com detalhes!':''));
    };
  }
};

CHAL_PRE.push(qShapes);
function collectWorlds(band,birth){
  const b=band==='auto'?bandFromBirth(birth):normBand(band,birth),def=worldsFor(b);
  const arr=ALLW.filter(k=>{const c=document.getElementById('wd-'+k);return c&&c.checked;});
  if(!arr.length||(arr.length===def.length&&arr.every(k=>def.indexOf(k)>=0)))return null;
  return arr;
}
function worldsPanelHTML(d){
  const b=d.band&&d.band!=='auto'?normBand(d.band,d.birth):bandFromBirth(d.birth),sel=Array.isArray(d.worlds)&&d.worlds.length?d.worlds:worldsFor(b);
  return '<details class="panel"><summary><h3>Mundos liberados</h3></summary><p class="hint">O app escolhe os mundos pela idade. Você pode ligar ou desligar qualquer um. Se mudar a idade ou a faixa, a lista volta para o padrão da idade.</p>'
    +ALLW.map(k=>'<label class="chk"><input type="checkbox" id="wd-'+k+'"'+(sel.indexOf(k)>=0?' checked':'')+'><span>'+esc(TILE[k]||('Mundo '+WNAME[k]))+'</span></label>').join('')+'</details>';
}
function bindPform(){
  const pb=()=>{const v=$('#pf-band').value;return v==='auto'?bandFromBirth($('#pf-birth').value):normBand(v,$('#pf-birth').value);};
  const upd=reset=>{
    const b=pb(),y=ageYears($('#pf-birth').value),info=$('#pf-bandinfo');
    if(info)info.textContent='Faixa em uso: '+BAND_NAME[b]+(y!=null?' (idade: '+y+' anos)':'')+'. Mundos: '+worldsFor(b).map(k=>WNAME[k]).join(', ')+'.';
    if(reset)ALLW.forEach(k=>{const c=$('#wd-'+k);if(c)c.checked=worldsFor(b).indexOf(k)>=0;});
  };
  $('#pf-birth').oninput=$('#pf-birth').onchange=()=>upd(true);$('#pf-band').onchange=()=>upd(true);upd(false);
}

ACTS['letras:ordem']=m=>quiz(m,{key:'letras:ordem',module:'letras',make:qOrdemAlfa,back:['menu','letras']});
ACTS['letras:maiusc']=m=>quiz(m,{key:'letras:maiusc',module:'letras',make:qMaiMin,back:['menu','letras']});
ACTS['leitura:rima']=m=>quiz(m,{key:'leitura:rima',module:'leitura',make:qRima,back:['menu','leitura']});
ACTS['leitura:oposto']=m=>quiz(m,{key:'leitura:oposto',module:'leitura',make:qOpostos,back:['menu','leitura']});
ACTS['contas:n5']=m=>quiz(m,{key:'contas:n5',module:'contas',make:()=>qFalta(1).concat(qFalta(2)).slice(0,8),back:['menu','contas']});
ACTS['contas:n6']=m=>quiz(m,{key:'contas:n6',module:'contas',make:qMaior,back:['menu','contas']});
ACTS['contas:n7']=m=>quiz(m,{key:'contas:n7',module:'contas',make:qDobro,back:['menu','contas']});
ACTS['contas:n8']=m=>quiz(m,{key:'contas:n8',module:'contas',make:qVizinho,back:['menu','contas']});
ACTS['contas:n9']=m=>quiz(m,{key:'contas:n9',module:'contas',make:qContar,back:['menu','contas']});
ACTS['mente:intruso']=m=>quiz(m,{key:'mente:intruso',module:'mente',make:qIntruso,back:['menu','mente']});

/* ---- Capi interativa: reações, toque, armário e traçado de letras ---- */
const CAP_PH={happy:['Isso!','Muito bem!','Você é demais!','Mandou bem!','Uhul!','Que esperto!'],try:['Quase! Tente de novo.','Calma, você consegue!','Respire e tente outra vez.'],idle:['Estamos aqui com você!','Pense com calma.','Vamos lá!'],
  memo:['Guarde na memória!'],tap:['Oi! Nós somos a Lia e o Léo!','Vamos aprender juntos?','Você é muito esperto!','Quer um desafio?','Adoramos estudar com você!','A gente adora aprender!']};
const CAP_EMO={happy:['🎉','⭐','👏'],try:['💪'],idle:['💬'],memo:['🤔']};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function capiHTML(){return '<div class="capi" id="capi" data-st="idle">'+mascot('happy','sm')+'<span class="cbub" id="cbub" role="status">'+rnd(CAP_PH.idle)+'</span><span class="cemo" id="cemo" aria-hidden="true">'+rnd(CAP_EMO.idle)+'</span></div>';}
function capiSet(m,st,txt){
  const c=$('#capi',m);if(!c)return;
  c.dataset.st='';void c.offsetWidth;c.dataset.st=st;
  const b=$('#cbub',m),e=$('#cemo',m);if(b)b.textContent=txt||rnd(CAP_PH[st]||CAP_PH.idle);if(e)e.textContent=rnd(CAP_EMO[st]||CAP_EMO.idle);
}
actions.capi=cf=>{
  const box=cf.closest('.hero2,.mcap')||cf.parentNode;
  cf.classList.remove('jump');void cf.offsetWidth;cf.classList.add('jump');
  const old=$('.cbub.float',box);if(old)old.remove();
  const t=rnd(CAP_PH.tap),b=document.createElement('span');b.className='cbub float';b.textContent=t;box.appendChild(b);
  setTimeout(()=>{b.remove();cf.classList.remove('jump');},2600);
  sfx.ok();say({t:t});
};
/* acessórios (desbloqueiam com rodadas completas) */
function roundsAll(){return Object.keys(S.rounds).reduce((a,k)=>a+(S.rounds[k]||0),0);}
function petals(){return [0,72,144,216,288].map(a=>'<circle cx="0" cy="-13" r="9" fill="#ff8fb8" transform="rotate('+a+')"/>').join('');}
/* acessórios desenhados sobre a Lia (x=116) e o Léo (x=296), na mesma escala da imagem (411x460) */
const KIDS=[{x:116,t:212,e:146},{x:296,t:208,e:142}];
const two=f=>KIDS.map(f).join('');
const ACC=[
 {id:'oculos',slot:'eyes',n:'Óculos escuros',ico:'😎',need:2,svg:two(k=>'<g fill="#1b1b2f"><circle cx="'+(k.x-23)+'" cy="'+k.e+'" r="17"/><circle cx="'+(k.x+23)+'" cy="'+k.e+'" r="17"/></g><path d="M'+(k.x-8)+' '+(k.e-4)+'Q'+k.x+' '+(k.e-10)+' '+(k.x+8)+' '+(k.e-4)+'" stroke="#1b1b2f" stroke-width="5" fill="none"/><path d="M'+(k.x-40)+' '+(k.e-4)+'L'+(k.x-58)+' '+(k.e-8)+'M'+(k.x+40)+' '+(k.e-4)+'L'+(k.x+58)+' '+(k.e-8)+'" stroke="#1b1b2f" stroke-width="5" stroke-linecap="round"/><ellipse cx="'+(k.x-28)+'" cy="'+(k.e-6)+'" rx="6" ry="4" fill="#fff" opacity=".45"/><ellipse cx="'+(k.x+18)+'" cy="'+(k.e-6)+'" rx="6" ry="4" fill="#fff" opacity=".45"/>')},
 {id:'gravata',slot:'neck',n:'Gravata-borboleta',ico:'🎀',need:5,svg:two(k=>'<path d="M'+k.x+' '+(k.t+12)+'L'+(k.x-24)+' '+k.t+'L'+(k.x-24)+' '+(k.t+26)+'Z" fill="#E03131"/><path d="M'+k.x+' '+(k.t+12)+'L'+(k.x+24)+' '+k.t+'L'+(k.x+24)+' '+(k.t+26)+'Z" fill="#E03131"/><rect x="'+(k.x-6)+'" y="'+(k.t+4)+'" width="12" height="16" rx="5" fill="#B02525"/><circle cx="'+(k.x-14)+'" cy="'+(k.t+13)+'" r="2.5" fill="#fff"/><circle cx="'+(k.x+14)+'" cy="'+(k.t+13)+'" r="2.5" fill="#fff"/>')},
 {id:'flor',slot:'ear',n:'Flor no cabelo',ico:'🌸',need:9,svg:'<g transform="translate(66 92)">'+petals()+'<circle r="7" fill="#FFD43B"/></g><g transform="translate(352 104) scale(.8)">'+petals()+'<circle r="7" fill="#FFD43B"/></g>'},
 {id:'cachecol',slot:'neck',n:'Cachecol',ico:'🧣',need:14,svg:two(k=>'<path d="M'+(k.x-38)+' '+(k.t-2)+'Q'+k.x+' '+(k.t+24)+' '+(k.x+38)+' '+(k.t-2)+'L'+(k.x+40)+' '+(k.t+14)+'Q'+k.x+' '+(k.t+42)+' '+(k.x-40)+' '+(k.t+14)+'Z" fill="#E64980"/><path d="M'+(k.x+14)+' '+(k.t+20)+'L'+(k.x+34)+' '+(k.t+14)+'L'+(k.x+40)+' '+(k.t+70)+'L'+(k.x+20)+' '+(k.t+72)+'Z" fill="#D6336C"/><path d="M'+(k.x-24)+' '+(k.t+12)+'l6-8M'+(k.x-4)+' '+(k.t+18)+'l6-8M'+(k.x+22)+' '+(k.t+34)+'l14-3M'+(k.x+24)+' '+(k.t+52)+'l14-3" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')},
 {id:'capa',slot:'back',n:'Capa de herói',ico:'🦸',need:20,svg:two(k=>'<path d="M'+(k.x-40)+' '+(k.t+4)+'L'+(k.x+40)+' '+(k.t+4)+'Q'+(k.x+78)+' '+(k.t+110)+' '+(k.x+72)+' '+(k.t+176)+'L'+(k.x-72)+' '+(k.t+176)+'Q'+(k.x-78)+' '+(k.t+110)+' '+(k.x-40)+' '+(k.t+4)+'Z" fill="#E03131"/><path d="M'+(k.x+40)+' '+(k.t+4)+'Q'+(k.x+78)+' '+(k.t+110)+' '+(k.x+72)+' '+(k.t+176)+'" stroke="#B02525" stroke-width="5" fill="none"/>')}];
const accOn=a=>roundsAll()>=a.need;
function accSvg(back){
  const c=(P&&P.cap)||{};
  const s=ACC.filter(a=>(a.slot==='back')===!!back&&c[a.slot]===a.id&&accOn(a)).map(a=>a.svg).join('');
  return s?'<svg class="cacc'+(back?' back':'')+'" viewBox="0 0 411 460" aria-hidden="true">'+s+'</svg>':'';
}
/* traçar letras e números com o dedo */
const TFONT='800 250px "Fredoka","Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif';
function traceGame(m,kind){
  const myView=view;
  const items=(kind==='letras'?pick(LETTERS,6).map(L=>({ch:S.upper?L[0]:L[0].toLowerCase(),say:'Trace a letra '+L[3]+'.',lab:'Traçar a letra '+L[0]})):pick('0123456789'.split(''),6).map(d=>({ch:d,say:'Trace o número '+d+'.',lab:'Traçar o número '+d})));
  let i=0,earned=0;
  function show(){
    const it=items[i];let tries=0,full=false;const t0=Date.now(),p0=PAUSED_MS;
    m.innerHTML='<section class="play" style="--c:var(--c-'+kind+')">'+playbar(i,items.length)+'<div class="qcard"><p class="prompt">Passe o dedo por cima '+(kind==='letras'?'da letra':'do número')+'. Siga a forma.</p>'
      +'<div class="tracebox"><canvas id="tc" width="320" height="320" aria-label="Área para traçar"></canvas></div>'
      +'<div class="row" style="margin:0"><button class="btn" id="tclr">Limpar</button><button class="btn primary" id="tok">Pronto</button><button class="btn" id="tskip" hidden>Pular</button></div></div>'
      +'<p class="fb" id="fb" role="status" aria-live="polite"></p>'+((S.masc)?capiHTML():'')+'</section>';
    if(tokenOn())$('.playbar',m).insertAdjacentHTML('afterend',tokenBarHTML());
    capiSet(m,'idle','Siga a forma com o dedo!');
    const cv=$('#tc',m),ctx=cv.getContext('2d'),W=320;
    const mk=document.createElement('canvas');mk.width=mk.height=W;const mc=mk.getContext('2d');
    const ink=document.createElement('canvas');ink.width=ink.height=W;const ic=ink.getContext('2d');
    function glyph(c){c.font=TFONT;c.textAlign='center';c.textBaseline='middle';c.fillText(it.ch,W/2,W/2+14);}
    mc.fillStyle='#000';glyph(mc);
    const mask=mc.getImageData(0,0,W,W).data;let gTot=0;for(let k=3;k<mask.length;k+=4)if(mask[k]>128)gTot++;
    cv._mask=mask;
    const col=getComputedStyle(m.firstChild).getPropertyValue('--c').trim()||'#2F78E6';
    ic.lineCap='round';ic.lineJoin='round';ic.lineWidth=30;ic.strokeStyle='#000';
    function draw(){
      ctx.clearRect(0,0,W,W);ctx.fillStyle='rgba(120,140,190,.28)';glyph(ctx);
      ctx.save();ctx.globalAlpha=.9;ctx.drawImage(ink,0,0);ctx.restore();
      ctx.globalCompositeOperation='source-atop';ctx.fillStyle=col;ctx.globalAlpha=.85;ctx.fillRect(0,0,W,W);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    }
    /* o desenho é recolorido só onde a criança passou; o guia é redesenhado por baixo */
    function paint(){
      ctx.clearRect(0,0,W,W);ctx.fillStyle='rgba(120,140,190,.30)';glyph(ctx);
      const tmp=document.createElement('canvas');tmp.width=tmp.height=W;const tc=tmp.getContext('2d');tc.drawImage(ink,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle=col;tc.fillRect(0,0,W,W);
      ctx.globalAlpha=.8;ctx.drawImage(tmp,0,0);ctx.globalAlpha=1;
    }
    let down=false,last=null;
    const pt=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*W/r.height};};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();down=true;last=pt(e);try{cv.setPointerCapture(e.pointerId);}catch(x){}ic.beginPath();ic.moveTo(last.x,last.y);ic.lineTo(last.x+.1,last.y+.1);ic.stroke();paint();});
    cv.addEventListener('pointermove',e=>{if(!down)return;e.preventDefault();const p=pt(e);ic.beginPath();ic.moveTo(last.x,last.y);ic.lineTo(p.x,p.y);ic.stroke();last=p;paint();});
    const up=()=>{down=false;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',up);
    paint();
    $('#qb',m).onclick=()=>backTo('menu',kind);
    $('#tclr',m).onclick=()=>{ic.clearRect(0,0,W,W);paint();sfx.tap();};
    const next=()=>{if(view!==myView)return;i++;if(i>=items.length)result(m,{module:kind,key:kind+':tracar',earned:earned,total:items.length,again:()=>traceGame(m,kind),back:['menu',kind]});else show();};
    $('#tskip',m).onclick=()=>{sfx.tap();logEntry({mod:kind,act:kind+':tracar',dom:kind==='letras'?'letra':'calc',lab:it.lab,ans:it.ch,ok1:false,tries:tries,ms:Date.now()-t0-(PAUSED_MS-p0),listens:0,err:['pulou'],cov:null});next();};
    $('#tok',m).onclick=()=>{
      const d=ic.getImageData(0,0,W,W).data;let inG=0,tot=0;
      for(let k=3,px=0;k<d.length;k+=4,px++){if(d[k]>40){tot++;if(mask[k]>128)inG++;}}
      const cov=gTot?inG/gTot:0,prec=tot?inG/tot:0,ok=tot>40&&cov>=0.5&&prec>=0.55;
      tries++;const fb=$('#fb',m);
      if(ok){
        const first=tries===1;if(first){earned++;addStars(1);if(tokenOn()){full=tokenAdd();refreshTokens(m);}}
        sfx.ok();if(first&&S.reinf==='stars')confetti();
        fb.textContent=first?praise():'Isso! Agora ficou bom.';fb.className='fb good';capiSet(m,'happy');say({t:fb.textContent});
        logEntry({mod:kind,act:kind+':tracar',dom:kind==='letras'?'letra':'calc',lab:it.lab,ans:it.ch,ok1:first,tries:tries,ms:Date.now()-t0-(PAUSED_MS-p0),listens:0,err:[],cov:Math.round(cov*100)});
        $('#tok',m).disabled=true;$('#tclr',m).disabled=true;
        if(full)setTimeout(()=>{if(view===myView)showReward();},900);
        setTimeout(()=>{if(PAUSED){const w=setInterval(()=>{if(!PAUSED){clearInterval(w);next();}},300);}else next();},1800);
      }else{
        sfx.bad();fb.textContent=tot<=40?'Passe o dedo por cima da forma.':(prec<0.55?'Tente ficar por cima da forma.':'Quase! Cubra mais um pouquinho.');fb.className='fb try';capiSet(m,'try');say({t:fb.textContent});
        if(tries>=2)$('#tskip',m).hidden=false;
      }
    };
    setTimeout(()=>{if(view===myView)say({t:it.say});},300);
  }
  show();
}
MODS.letras.acts.push({id:'tracar',t:'Traçar letras',d:'Cubra a letra com o dedo',g:'✍️'});
MODS.contas.acts.push({id:'tracar',t:'Traçar números',d:'Cubra o número com o dedo',g:'✍️'});
ACTS['letras:tracar']=m=>traceGame(m,'letras');
ACTS['contas:tracar']=m=>traceGame(m,'contas');
/* armário da Capi */
screens.armario=m=>{
  const c=P.cap||(P.cap={eyes:'',neck:'',ear:'',back:''}),tot=roundsAll();
  m.innerHTML=backBtn('home')+'<h2 class="mtitle" style="--c:var(--c-puzzle)">Armário da Lia e do Léo</h2><p class="msub">Complete rodadas para ganhar acessórios. Toque para a Lia e o Léo vestirem ou tirarem.</p>'
   +'<div class="armprev" id="armprev">'+mascot('happy','big')+'</div><p class="msub" style="text-align:center">'+tot+' '+(tot===1?'rodada completa':'rodadas completas')+'</p>'
   +'<div class="armlist">'+ACC.map(a=>{const on=accOn(a),worn=c[a.slot]===a.id;
     return '<button class="armitem'+(worn?' worn':'')+(on?'':' lock')+'" data-act="arm" data-id="'+a.id+'"'+(on?'':' disabled')+' aria-pressed="'+worn+'"><span class="ai" aria-hidden="true">'+(on?a.ico:'🔒')+'</span><b>'+a.n+'</b><small>'+(on?(worn?'Vestido':'Vestir'):'Faltam '+(a.need-tot)+' rodadas')+'</small></button>';}).join('')+'</div>';
};
actions.arm=b=>{
  const a=ACC.find(x=>x.id===b.dataset.id);if(!a||!accOn(a))return;
  const c=P.cap||(P.cap={eyes:'',neck:'',ear:'',back:''});c[a.slot]=c[a.slot]===a.id?'':a.id;save();sfx.ok();
  screens.armario($('#main'));
};

/* --- letras --- */
ACTS['letras:explorar']=m=>{
  let sel=0;
  m.innerHTML=`${backBtn('menu','letras')}<h2 class="mtitle" style="--c:var(--c-letras)">Conhecer as letras</h2><p class="msub">Toque em uma letra para ver a figura e ouvir como se fala.</p>
  <div class="letterdetail" id="ld"></div>
  <div class="lgrid">${LETTERS.map((L,k)=>`<button class="lbtn" data-k="${k}" aria-label="Letra ${L[0]}">${L[0]}<small>${L[0].toLowerCase()}</small></button>`).join('')}</div>`;
  function paint(speak){
    const L=LETTERS[sel];
    $('#ld',m).innerHTML=`<div class="ldbig">${L[0]}<small>${L[0].toLowerCase()}</small></div><span class="emo xl">${L[2]}</span>
    <div style="display:grid;gap:10px;justify-items:start"><div class="ldtext"><b>${L[0]}</b> de <span class="w">${L[1]}</span></div>
    <button class="listen" id="ldl">${ICON.speaker}<span>Ouvir</span></button></div>`;
    $$('.lbtn',m).forEach((b,k)=>b.classList.toggle('on',k===sel));
    const talk=()=>say([{t:L[3]},{t:L[0]+' de '+L[1]}]);
    $('#ldl',m).onclick=talk;
    if(speak)talk();
  }
  $$('.lbtn',m).forEach(b=>b.onclick=()=>{sel=+b.dataset.k;sfx.tap();paint(true);});
  paint(false);
};
ACTS['letras:silabas']=m=>syllables(m);
ACTS['letras:inicial']=m=>quiz(m,{key:'letras:inicial',module:'letras',make:qLetraInicial,back:['menu','letras']});
ACTS['letras:achar']=m=>quiz(m,{key:'letras:achar',module:'letras',make:qLetraNome,back:['menu','letras']});
ACTS['letras:silfalta']=m=>quiz(m,{key:'letras:silfalta',module:'letras',make:qSilabaFalta,back:['menu','letras']});
ACTS['mente:diferente']=m=>quiz(m,{key:'mente:diferente',module:'mente',make:qAtencao,back:['menu','mente']});
ACTS['mente:memoria']=m=>quiz(m,{key:'mente:memoria',module:'mente',make:qMemoria,back:['menu','mente']});
ACTS['mente:padrao']=m=>quiz(m,{key:'mente:padrao',module:'mente',make:qPadroes,back:['menu','mente']});

function syllables(m){
  const myView=view;const words=pick(sylPool(),6);let i=0,earned=0;
  function show(){
    const w=words[i];let filled=0,mistakes=false,locked=false;
    const word=w.s.join('').toLowerCase();
    const extra=pick(SYLPOOL.filter(x=>w.s.indexOf(x)<0),1);
    const tiles=shuffle(w.s.concat(extra)).map(t=>({t:t,used:false}));
    m.innerHTML=`<section class="play" style="--c:var(--c-letras)">${playbar(i,words.length)}
    <div class="qcard"><div class="stem"><span class="emo xl">${w.e}</span></div><p class="prompt">Toque nas sílabas na ordem certa.</p>
    <div class="slots">${w.s.map(()=>'<span class="slot w"></span>').join('')}</div>
    <button class="listen" id="ql">${ICON.speaker}<span>Ouvir</span></button></div>
    <div class="sylrow">${tiles.map((t,k)=>`<button class="syl w" data-k="${k}">${t.t}</button>`).join('')}</div>
    <p class="fb" id="fb" role="status" aria-live="polite"></p></section>`;
    $('#qb',m).onclick=()=>backTo('menu','letras');
    $('#ql',m).onclick=()=>say({t:word});
    const fb=$('#fb',m);
    $$('.syl',m).forEach(b=>b.onclick=()=>{
      if(locked)return;
      const t=tiles[+b.dataset.k];if(t.used)return;
      if(t.t===w.s[filled]){
        t.used=true;b.disabled=true;b.classList.add('used');
        const sl=$$('.slot',m)[filled];sl.textContent=t.t;sl.classList.add('on');
        filled++;sfx.tap();
        if(filled===w.s.length){
          locked=true;sfx.ok();
          let msg=praise();
          if(!mistakes){earned++;addStars(1);}else msg='Isso! Palavra completa.';
          fb.textContent=msg;fb.className='fb good';
          say([{t:word},{t:msg}]);
          setTimeout(()=>{if(view!==myView)return;i++;if(i<words.length)show();else result(m,{module:'letras',key:'letras:silabas',earned:earned,total:words.length,again:()=>syllables(m),back:['menu','letras']});},2200);
        }
      }else{
        mistakes=true;sfx.bad();
        b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');
        b.addEventListener('animationend',()=>b.classList.remove('wrong'),{once:true});
        fb.textContent='Essa não é a próxima. Tente outra!';fb.className='fb try';
      }
    });
    setTimeout(()=>{if(view===myView)say({t:word});},300);
  }
  show();
}

/* --- leitura --- */
ACTS['leitura:palavra']=m=>quiz(m,{key:'leitura:palavra',module:'leitura',make:qPalavraFigura,back:['menu','leitura']});
ACTS['leitura:frase']=m=>quiz(m,{key:'leitura:frase',module:'leitura',make:qFrase,back:['menu','leitura']});
ACTS['leitura:historias']=m=>{
  m.innerHTML=`${backBtn('menu','leitura')}<h2 class="mtitle" style="--c:var(--c-leitura)">Histórias</h2><p class="msub">Escolha uma história. Toque nas frases para ouvir ou peça para ler tudo.</p>
  <div class="acts" style="--c:var(--c-leitura)">${STORIES.map((s,i)=>`<button class="act" data-go="act"${dataArg({m:'leitura',id:'historia',i:i})}><span class="glyph sm">${i+1}</span><span><b>${esc(s.t)}</b><small>${s.s.length} frases · ${s.q.length} perguntas</small></span></button>`).join('')}</div>`;
};
ACTS['leitura:historia']=(m,arg)=>{
  const i=arg.i,st=STORIES[i];
  m.innerHTML=`${backBtn('act',{m:'leitura',id:'historias'})}<h2 class="mtitle" style="--c:var(--c-leitura)">${esc(st.t)}</h2>
  <div class="story">${st.s.map((s,k)=>`<button class="sent" data-k="${k}">${esc(s)}</button>`).join('')}</div>
  <div class="row" style="--c:var(--c-leitura)"><button class="btn primary" id="sAll">${ICON.speaker}<span>Ouvir a história</span></button><button class="btn" id="sQ">Responder as perguntas</button></div>`;
  const sents=$$('.sent',m);
  const mark=k=>sents.forEach((b,j)=>b.classList.toggle('on',j===k));
  sents.forEach((b,k)=>b.onclick=()=>{mark(k);say({t:st.s[k]},()=>mark(-1));});
  $('#sAll',m).onclick=()=>{say(st.s.map(t=>({t:t})),()=>mark(-1),mark);};
  $('#sQ',m).onclick=()=>{sfx.tap();quiz(m,{key:'leitura:hist'+i,module:'leitura',make:()=>storyQs(i),back:['act',{m:'leitura',id:'historia',i:i}]});};
};

/* --- contas --- */
[1,2,3,4].forEach(n=>{ACTS['contas:n'+n]=m=>quiz(m,{key:'contas:n'+n,module:'contas',make:()=>mathQs(n),back:['menu','contas']});});

/* --- quebra-cabeça --- */
const SCENES=[
{n:'Dia na praia',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#8fd3ff"/><rect width="300" height="130" fill="#c4ebff"/><circle cx="238" cy="62" r="34" fill="#ffd43b"/><ellipse cx="68" cy="60" rx="40" ry="16" fill="#ffffff"/><ellipse cx="96" cy="48" rx="28" ry="14" fill="#ffffff"/><rect y="130" width="300" height="85" fill="#2f8fe0"/><path d="M0 152 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#b9e1ff" stroke-width="5"/><path d="M0 186 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#7bbcf0" stroke-width="5"/><path d="M0 208 Q150 186 300 208 V300 H0 Z" fill="#f6d28b"/><rect x="63" y="168" width="6" height="92" fill="#7a4b21"/><path d="M18 178 Q66 112 114 178 Z" fill="#e8403a"/><path d="M66 134 L42 178 H90 Z" fill="#ffffff"/><path d="M186 252 h82 l-12 24 h-58 z" fill="#d9480f"/><rect x="224" y="196" width="5" height="56" fill="#7a4b21"/><path d="M229 200 L264 248 H229 Z" fill="#ffffff"/><circle cx="140" cy="270" r="11" fill="#ff6b6b"/><circle cx="118" cy="282" r="6" fill="#ffa8a8"/></svg>'},
{n:'Fazenda feliz',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#a5d8ff"/><circle cx="58" cy="56" r="28" fill="#ffe066"/><ellipse cx="190" cy="48" rx="38" ry="14" fill="#ffffff"/><ellipse cx="214" cy="38" rx="24" ry="12" fill="#ffffff"/><path d="M0 190 Q90 126 170 172 T300 158 V300 H0 Z" fill="#69db7c"/><path d="M0 238 Q120 196 300 230 V300 H0 Z" fill="#40c057"/><rect x="176" y="132" width="92" height="82" fill="#e03131"/><path d="M164 138 L222 92 L280 138 Z" fill="#a61e1e"/><rect x="204" y="166" width="36" height="48" fill="#ffffff"/><path d="M204 166 L240 214 M240 166 L204 214" stroke="#e03131" stroke-width="3" fill="none"/><rect x="38" y="166" width="14" height="62" fill="#7a4b21"/><circle cx="45" cy="148" r="34" fill="#2f9e44"/><circle cx="30" cy="160" r="20" fill="#37b24d"/><rect x="20" y="246" width="260" height="8" fill="#ffffff"/><rect x="20" y="268" width="260" height="8" fill="#ffffff"/><rect x="40" y="238" width="8" height="46" fill="#ffffff"/><rect x="120" y="238" width="8" height="46" fill="#ffffff"/><rect x="200" y="238" width="8" height="46" fill="#ffffff"/><circle cx="104" cy="214" r="6" fill="#ff8787"/><circle cx="140" cy="222" r="6" fill="#ffd43b"/></svg>'},
{n:'Viagem ao espaço',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#0b1033"/><circle cx="30" cy="30" r="2.5" fill="#ffffff"/><circle cx="96" cy="60" r="2" fill="#ffffff"/><circle cx="150" cy="22" r="3" fill="#ffffff"/><circle cx="268" cy="30" r="2" fill="#ffffff"/><circle cx="40" cy="120" r="2" fill="#ffffff"/><circle cx="262" cy="170" r="2.5" fill="#ffffff"/><circle cx="20" cy="190" r="2" fill="#ffffff"/><circle cx="110" cy="266" r="2" fill="#ffffff"/><circle cx="200" cy="270" r="3" fill="#ffffff"/><circle cx="230" cy="90" r="40" fill="#ff922b"/><ellipse cx="230" cy="90" rx="62" ry="12" fill="none" stroke="#ffd8a8" stroke-width="6"/><circle cx="62" cy="234" r="42" fill="#dee2e6"/><circle cx="48" cy="222" r="9" fill="#adb5bd"/><circle cx="76" cy="248" r="12" fill="#adb5bd"/><circle cx="72" cy="214" r="5" fill="#adb5bd"/><path d="M150 84 Q182 128 174 192 H126 Q118 128 150 84 Z" fill="#f1f3f5"/><circle cx="150" cy="138" r="13" fill="#4dabf7"/><path d="M126 168 L100 208 L126 196 Z" fill="#e03131"/><path d="M174 168 L200 208 L174 196 Z" fill="#e03131"/><path d="M136 194 Q150 252 164 194 Z" fill="#ffa94d"/></svg>'}
];
SCENES.push(
{n:'Floresta encantada',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#c5f0ff"/><circle cx="240" cy="54" r="30" fill="#ffe066"/><path d="M0 170 Q80 110 160 160 T300 140 V300 H0Z" fill="#8ce99a"/><path d="M0 230 Q150 180 300 225 V300 H0Z" fill="#51cf66"/><rect x="40" y="150" width="16" height="80" fill="#8d5524"/><path d="M48 70 L88 160 H8Z" fill="#2f9e44"/><path d="M48 100 L96 190 H0Z" fill="#37b24d"/><rect x="236" y="160" width="16" height="70" fill="#8d5524"/><circle cx="244" cy="140" r="40" fill="#2b8a3e"/><circle cx="224" cy="156" r="24" fill="#40c057"/><path d="M110 250 q0 -36 36 -36 q36 0 36 36z" fill="#e03131"/><rect x="136" y="250" width="20" height="24" fill="#fff3bf"/><circle cx="130" cy="236" r="5" fill="#fff"/><circle cx="160" cy="232" r="4" fill="#fff"/><ellipse cx="80" cy="268" rx="22" ry="12" fill="#ffa8a8"/></svg>'},
{n:'Cidade colorida',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#a5d8ff"/><circle cx="50" cy="50" r="26" fill="#ffd43b"/><ellipse cx="200" cy="44" rx="36" ry="12" fill="#fff"/><rect x="20" y="120" width="70" height="140" fill="#f783ac"/><rect x="100" y="80" width="60" height="180" fill="#74c0fc"/><rect x="170" y="140" width="50" height="120" fill="#ffd43b"/><rect x="230" y="100" width="55" height="160" fill="#b197fc"/><g fill="#fff"><rect x="32" y="138" width="14" height="14"/><rect x="62" y="138" width="14" height="14"/><rect x="32" y="170" width="14" height="14"/><rect x="62" y="170" width="14" height="14"/><rect x="112" y="100" width="14" height="14"/><rect x="136" y="100" width="14" height="14"/><rect x="112" y="132" width="14" height="14"/><rect x="136" y="132" width="14" height="14"/><rect x="242" y="118" width="14" height="14"/><rect x="264" y="118" width="14" height="14"/><rect x="242" y="150" width="14" height="14"/></g><rect y="250" width="300" height="50" fill="#495057"/><rect x="20" y="272" width="40" height="6" fill="#fff"/><rect x="120" y="272" width="40" height="6" fill="#fff"/><rect x="220" y="272" width="40" height="6" fill="#fff"/><path d="M60 262 h54 l-6 -14 h-42z" fill="#ff6b6b"/><circle cx="74" cy="266" r="6" fill="#212529"/><circle cx="100" cy="266" r="6" fill="#212529"/></svg>'},
{n:'Fundo do mar',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#4dabf7"/><rect y="150" width="300" height="150" fill="#1c7ed6"/><path d="M0 270 Q150 240 300 270 V300 H0Z" fill="#ffe8a3"/><ellipse cx="90" cy="110" rx="34" ry="20" fill="#ff922b"/><path d="M120 110 L146 92 V128Z" fill="#ff922b"/><circle cx="74" cy="104" r="4" fill="#212529"/><ellipse cx="210" cy="170" rx="26" ry="15" fill="#ffd43b"/><path d="M234 170 L254 156 V184Z" fill="#ffd43b"/><circle cx="198" cy="166" r="3" fill="#212529"/><path d="M40 270 q-10 -50 6 -70 q4 30 12 70z" fill="#51cf66"/><path d="M250 270 q10 -60 -6 -80 q-6 40 -12 80z" fill="#40c057"/><circle cx="160" cy="226" r="26" fill="#f783ac"/><path d="M160 226 m-20 6 q20 22 40 0" fill="none" stroke="#fff" stroke-width="4"/><circle cx="130" cy="60" r="6" fill="#d0ebff"/><circle cx="146" cy="44" r="4" fill="#d0ebff"/><circle cx="60" cy="150" r="5" fill="#d0ebff"/><path d="M270 262 l-8 -22 l16 0z" fill="#ff6b6b"/></svg>'});
const SKIN_SCENES={
algodao:{n:'Reino de algodão-doce',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#ffd6ea"/><rect width="300" height="170" fill="#ffe3f0"/><ellipse cx="58" cy="62" rx="40" ry="15" fill="#ffffff"/><ellipse cx="84" cy="52" rx="26" ry="13" fill="#ffffff"/><ellipse cx="244" cy="44" rx="36" ry="14" fill="#ffffff"/><path d="M20 200 A130 130 0 0 1 280 200" fill="none" stroke="#e64980" stroke-width="10"/><path d="M30 200 A120 120 0 0 1 270 200" fill="none" stroke="#f06595" stroke-width="10"/><path d="M40 200 A110 110 0 0 1 260 200" fill="none" stroke="#f783ac" stroke-width="10"/><path d="M50 200 A100 100 0 0 1 250 200" fill="none" stroke="#fcc2d7" stroke-width="10"/><rect x="104" y="140" width="92" height="84" fill="#f783ac"/><rect x="88" y="116" width="32" height="108" fill="#faa2c1"/><rect x="180" y="116" width="32" height="108" fill="#faa2c1"/><path d="M82 116 L104 72 L126 116 Z" fill="#be4bdb"/><path d="M174 116 L196 72 L218 116 Z" fill="#be4bdb"/><path d="M132 224 V198 a18 18 0 0 1 36 0 V224 Z" fill="#ffffff"/><rect x="103" y="62" width="3" height="14" fill="#7a4b21"/><path d="M106 62 L120 67 L106 72 Z" fill="#ff6b6b"/><circle cx="104" cy="150" r="7" fill="#fff0f6"/><circle cx="196" cy="150" r="7" fill="#fff0f6"/><path d="M0 224 Q150 204 300 224 V300 H0 Z" fill="#fcc2d7"/><rect x="30" y="238" width="5" height="52" fill="#ffffff"/><circle cx="32" cy="230" r="17" fill="#ff8787"/><circle cx="32" cy="230" r="8" fill="#ffffff"/><rect x="260" y="244" width="5" height="46" fill="#ffffff"/><circle cx="262" cy="236" r="16" fill="#e64980"/><circle cx="262" cy="236" r="7" fill="#ffffff"/><circle cx="150" cy="262" r="6" fill="#ffd43b"/><circle cx="214" cy="274" r="5" fill="#ffffff"/></svg>'},
aventura:{n:'Terra dos dinossauros',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#ffe8cc"/><rect width="300" height="120" fill="#a5d8ff"/><circle cx="52" cy="54" r="28" fill="#ffd43b"/><ellipse cx="170" cy="40" rx="38" ry="13" fill="#ffffff"/><path d="M170 232 L212 126 H244 L290 232 Z" fill="#7a4b21"/><path d="M212 126 L218 104 L226 124 L234 102 L244 126 Z" fill="#ff6b6b"/><circle cx="230" cy="86" r="12" fill="#ced4da"/><circle cx="244" cy="68" r="16" fill="#adb5bd"/><path d="M0 226 Q150 206 300 230 V300 H0 Z" fill="#69b34c"/><path d="M0 262 Q150 244 300 266 V300 H0 Z" fill="#4c9a32"/><path d="M46 214 Q10 216 8 250" fill="none" stroke="#51cf66" stroke-width="16" stroke-linecap="round"/><ellipse cx="96" cy="214" rx="56" ry="32" fill="#51cf66"/><rect x="62" y="232" width="17" height="38" fill="#37b24d"/><rect x="108" y="232" width="17" height="38" fill="#37b24d"/><path d="M128 200 Q152 152 138 110" fill="none" stroke="#51cf66" stroke-width="22" stroke-linecap="round"/><ellipse cx="140" cy="104" rx="19" ry="12" fill="#51cf66"/><circle cx="146" cy="100" r="3" fill="#212529"/><circle cx="80" cy="206" r="8" fill="#94d82d"/><circle cx="106" cy="220" r="6" fill="#94d82d"/><ellipse cx="204" cy="272" rx="14" ry="18" fill="#fff3bf"/><circle cx="200" cy="268" r="3" fill="#f59f00"/><circle cx="208" cy="278" r="3" fill="#f59f00"/></svg>'}
};
const scenes=()=>[SKIN_SCENES[S.skin==='algodao'?'algodao':'aventura']].concat(SCENES);
let sceneIdx=0;
function puzzle(m,cols,rows,key,opt){
  opt=opt||{};
  const myView=view;
  const list=scenes();
  const sc=opt.scene||list[sceneIdx%list.length];
  const uri='data:image/svg+xml;utf8,'+encodeURIComponent(sc.svg);
  const n=cols*rows;
  const hard=key==='puzzle:p5',vhard=n>=16;
  let peeks=0;
  let order;do{order=shuffle(Array.from({length:n},(_,i)=>i));}while(order.every((v,i)=>v===i));
  let sel=-1,moves=0,done=false;
  const tStart=Date.now(),p0=PAUSED_MS;
  const minSw=(()=>{const seen=new Array(n).fill(false);let cyc=0;for(let s=0;s<n;s++){if(!seen[s]){cyc++;let x=s;while(!seen[x]){seen[x]=true;x=order[x];}}}return n-cyc;})();
  m.innerHTML=`${opt.assess?backBtn('aval'):backBtn('menu','puzzle')}<h2 class="mtitle" style="--c:var(--c-puzzle)">${esc(sc.n)}</h2>
  <p class="msub">${hard?'Sem borda verde: confie na imagem! O botão Espiar mostra a figura por 3 segundos.':'Toque em duas peças para trocar de lugar. Peça no lugar certo ganha borda verde.'}</p>
  <div class="pz"><div class="board" id="board"></div><div class="pzside"><div class="thumb${hard?' hid':''}" id="thumb" role="img" aria-label="Imagem de referência"></div>${hard?'<button type="button" class="btn" id="peek">👀 Espiar</button>':''}<p class="mv" id="mv">Trocas: 0</p><p class="sr" id="pzLive" role="status" aria-live="polite"></p></div></div><div id="pzEnd"></div>`;
  $('#thumb',m).style.backgroundImage='url("'+uri+'")';
  if(hard){const pk=$('#peek',m),th=$('#thumb',m);pk.onclick=()=>{sfx.tap();peeks++;th.classList.remove('hid');pk.disabled=true;setTimeout(()=>{th.classList.add('hid');pk.disabled=false;},3000);};}
  const board=$('#board',m);
  board.style.gridTemplateColumns='repeat('+cols+',1fr)';
  board.style.gridTemplateRows='repeat('+rows+',1fr)';
  const btns=[];
  for(let p=0;p<n;p++){
    const b=document.createElement('button');
    b.type='button';b.className='ptile';b.setAttribute('aria-label','Peça '+(p+1));
    b.style.backgroundImage='url("'+uri+'")';
    b.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%';
    b.onclick=()=>tap(p);
    board.appendChild(b);btns.push(b);
  }
  function paint(){
    btns.forEach((b,p)=>{
      const id=order[p],x=id%cols,y=Math.floor(id/cols);
      b.style.backgroundPosition=(cols>1?x/(cols-1)*100:0)+'% '+(rows>1?y/(rows-1)*100:0)+'%';
      b.classList.toggle('sel',p===sel);
      b.classList.toggle('fit',!hard&&id===p);
      b.setAttribute('aria-pressed',p===sel?'true':'false');
      b.setAttribute('aria-label','Peça '+(id+1)+', posição '+(p+1)+(hard?'':id===p?', no lugar certo':', fora do lugar')+(p===sel?', selecionada':''));
    });
  }
  function tap(p){
    if(done)return;
    sfx.tap();
    if(sel<0){sel=p;}
    else if(sel===p){sel=-1;}
    else{const t=order[sel];order[sel]=order[p];order[p]=t;sel=-1;moves++;$('#mv',m).textContent='Trocas: '+moves;}
    paint();
    {const L=$('#pzLive',m);if(L){const ok=order.filter((v,i)=>v===i).length;L.textContent=sel>=0?'Peça '+(order[sel]+1)+' selecionada. Escolha outra peça para trocar.':'Trocas: '+moves+'.'+(hard?'':' '+ok+' de '+n+' peças no lugar.');}}
    if(order.every((v,i)=>v===i))win();
  }
  function win(){
    done=true;board.classList.add('solved');
    sfx.win();if(!opt.assess&&S.reinf==='stars')confetti();
    logEntry({mod:'puzzle',act:key,dom:'viso',lab:'Quebra-cabeça de '+n+' peças',ans:'',ok1:null,tries:1,ms:Date.now()-tStart-(PAUSED_MS-p0),listens:0,err:[],pieces:n,moves:moves,minMoves:minSw},opt.assess&&SESS?SESS.id:null);
    if(opt.assess){
      $('#pzEnd',m).innerHTML='<div class="endcard"><div class="row"><button class="btn primary" id="pzCont">Continuar</button></div></div>';
      $('#pzCont',m).onclick=()=>{sfx.tap();opt.onDone();};
      return;
    }
    const st=n>=25?(peeks>3?9:12):n>=16?8:n>=9?5:n>=6?3:2;
    addStars(st);S.rounds[key]=(S.rounds[key]||0)+1;markToday('puzzle');save();
    const stk=vhard&&giveRareSticker?giveRareSticker():giveSticker();
    const tkFull=tokenOn()&&(tokenAdd(),P.tokens.n>=S.goalTokens);
    say({t:'Parabéns! Você montou o quebra-cabeça!'});
    if(tkFull)setTimeout(showReward,1200);
    $('#pzEnd',m).innerHTML=`<div class="endcard" style="--c:var(--c-puzzle)"><b>Muito bem!${S.reinf==='stars'?' +'+st+' estrelas':''}${stk?' Figurinha nova: '+stk:''}</b><div class="row"><button class="btn primary" id="pzNext">Outro quebra-cabeça</button><button class="btn" id="pzMenu">Voltar ao menu</button></div></div>`;
    $('#pzNext',m).onclick=()=>{sfx.tap();sceneIdx++;if(view===myView)puzzle(m,cols,rows,key);};
    $('#pzMenu',m).onclick=()=>{sfx.tap();backTo('menu','puzzle');};
  }
  paint();
}
ACTS['puzzle:p1']=m=>puzzle(m,2,2,'puzzle:p1');
ACTS['puzzle:p2']=m=>puzzle(m,2,3,'puzzle:p2');
ACTS['puzzle:p3']=m=>puzzle(m,3,3,'puzzle:p3');
ACTS['puzzle:p4']=m=>puzzle(m,4,4,'puzzle:p4');
ACTS['puzzle:p5']=m=>puzzle(m,5,5,'puzzle:p5');

/* --- inglês --- */
function topicScreen(m,tk){
  const T=EN[tk];
  m.innerHTML=`${backBtn('menu','ingles')}<h2 class="mtitle" style="--c:var(--c-ingles)">${esc(T.title)}</h2>
  <p class="msub">Toque em um cartão para ouvir em inglês e em português. Repita em voz alta!</p>
  <div class="row" style="--c:var(--c-ingles)"><button class="btn primary" id="play">Jogar</button><button class="btn" id="all">${ICON.speaker}<span>Ouvir todos</span></button></div>
  <div class="cards">${T.items.map((it,k)=>`<button class="ecard" data-k="${k}">${enVisual(it)}<b>${esc(it.en)}</b><small>${esc(it.pt)}</small></button>`).join('')}</div>`;
  const cards=$$('.ecard',m);
  const mark=k=>cards.forEach((c,j)=>c.classList.toggle('on',j===k));
  cards.forEach((c,k)=>c.onclick=()=>{const it=T.items[k];mark(k);say([{t:it.en,lang:'en-US',rate:S.rate*0.9},{t:it.pt,lang:'pt-BR'}],()=>mark(-1));});
  $('#all',m).onclick=()=>{
    const parts=[];T.items.forEach(it=>{parts.push({t:it.en,lang:'en-US',rate:S.rate*0.9});parts.push({t:it.pt,lang:'pt-BR'});});
    say(parts,()=>mark(-1),i=>mark(Math.floor(i/2)));
  };
  $('#play',m).onclick=()=>{sfx.tap();quiz(m,{key:'ingles:'+tk,module:'ingles',make:()=>qIngles(T.items),back:['act',{m:'ingles',id:tk}]});};
}
Object.keys(EN).forEach(tk=>{ACTS['ingles:'+tk]=m=>topicScreen(m,tk);});
ACTS['ingles:mix']=m=>{
  const all=Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[]);
  quiz(m,{key:'ingles:mix',module:'ingles',make:()=>qIngles(all),back:['menu','ingles']});
};

/* ========== alunos ========== */
const turmas=()=>Array.from(new Set(S.profiles.map(p=>(p.klass||'').trim()).filter(Boolean))).sort((x,y)=>x.localeCompare(y,'pt-BR'));
let WHOK='';
screens.who=m=>{
  const ts=turmas();if(ts.indexOf(WHOK)<0)WHOK='';
  const list=WHOK?S.profiles.filter(p=>p.klass===WHOK):S.profiles;
  m.innerHTML=`${updBarHTML()}<section class="hero2"><div>${mascot('cheer')}</div><div class="bubble"><h1>Quem vai estudar?</h1><p>${list.length?'Toque no seu nome.':'Cadastre o primeiro aluno para começar.'}</p></div></section>
  ${ts.length>1?`<div class="row" role="group" aria-label="Filtrar por turma"><button class="chip" data-act="whok" data-v="" aria-pressed="${WHOK===''}">Todas as turmas</button>${ts.map(t=>`<button class="chip" data-act="whok" data-v="${esc(t)}" aria-pressed="${WHOK===t}">${esc(t)}</button>`).join('')}</div>`:''}
  <div class="skins">${list.map(p=>`<button class="pcard" data-act="pick" data-id="${esc(p.id)}" style="--pc:${p.skin==='algodao'?'#F06595':p.skin==='mundo'?'#2F9BF0':'#3E7BD6'}"><span class="pav" aria-hidden="true">${p.skin==='algodao'?'🎀':p.skin==='mundo'?'🧒':'🦖'}</span><b>${esc(p.name)}</b><small>${p.klass?esc(p.klass)+' · ':''}${p.stars} ${p.stars===1?'estrela':'estrelas'}</small></button>`).join('')}
  <button class="pcard add" data-go="pform"><span class="pav" aria-hidden="true">+</span><b>Novo aluno</b><small>Cadastrar</small></button></div>
  <div class="row">${S.pin?'':'<label class="chip" for="bkFile" style="cursor:pointer">Restaurar cópia de segurança</label><input type="file" id="bkFile" accept=".json,application/json" hidden>'}<button class="chip" data-go="privacy" data-arg='{"from":"who"}'>Privacidade e termos de uso</button></div><p id="bkMsg" role="status" aria-live="polite"></p><div id="bkPlan"></div>`;
};
actions.whok=b=>{WHOK=b.dataset.v;render();};
actions.pick=b=>{setProfile(b.dataset.id);go('home',undefined,{replace:true});};

screens.pform=(m,arg)=>{
  const ed=arg&&arg.id?S.profiles.find(p=>p.id===arg.id):null;
  const d=ed||{name:'',birth:'',grade:'',notes:'',skin:'mundo',band:'auto',an:{}};
  const an=d.an||{};
  const grades=['','Educação infantil','1º ano','2º ano','3º ano','4º ano','5º ano','6º ano','7º ano','Outro / EJA / não seriado'];
  m.innerHTML=`${backBtn(ed?'parents':'who')}<h2 class="mtitle" style="--c:var(--c-letras)">${ed?'Editar aluno':'Novo aluno'}</h2>
  <div id="pform" data-skin="${d.skin}" data-id="${ed?esc(ed.id):''}">
  <div class="panel">
    <label class="fl" for="pf-name">Nome ou apelido</label>
    <input id="pf-name" class="inp" maxlength="40" value="${esc(d.name)}" autocomplete="off">
    <p class="hint">Use só o primeiro nome ou um apelido. Não coloque sobrenome, CPF, endereço nem telefone.</p>
    <p class="warn" id="pf-err" hidden>Escreva um nome ou apelido para continuar.</p>
    <label class="fl" for="pf-birth">Data de nascimento (opcional)</label>
    <input id="pf-birth" class="inp" type="date" value="${esc(d.birth)}">
    <label class="fl" for="pf-grade">Ano escolar (opcional)</label>
    <select id="pf-grade" class="inp">${grades.map(g=>`<option value="${esc(g)}"${g===d.grade?' selected':''}>${g||'Não informar'}</option>`).join('')}</select>
    <label class="fl" for="pf-klass">Turma (opcional)</label>
    <input id="pf-klass" class="inp" maxlength="30" list="pf-klist" value="${esc(d.klass||'')}" autocomplete="off" placeholder="Ex.: 3º A manhã">
    <datalist id="pf-klist">${turmas().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>
    <label class="fl" for="pf-band">Faixa do conteúdo</label>
    <select id="pf-band" class="inp"><option value="auto"${d.band==='auto'?' selected':''}>Automática pela idade</option><option value="pre"${d.band==='pre'?' selected':''}>4 a 5 anos (mais simples e visual)</option><option value="m1"${d.band==='m1'||d.band==='mid'?' selected':''}>6 a 7 anos</option><option value="m2"${d.band==='m2'?' selected':''}>8 a 9 anos</option><option value="b1"${d.band==='b1'||d.band==='big'?' selected':''}>10 a 11 anos</option><option value="teen"${d.band==='teen'?' selected':''}>12 a 15 anos</option></select>
    <p class="hint">Sem data de nascimento, o app usa 6 a 7 anos. Escolha aqui para mudar as atividades, o desafio do dia e a avaliação guiada.</p>
    <p class="hint" id="pf-bandinfo" role="status"></p>
    <label class="fl" for="pf-notes">Anotações (opcional)</label>
    <textarea id="pf-notes" class="inp" rows="3" maxlength="400">${esc(d.notes)}</textarea>
    <p class="hint">Use para registrar o que ajuda a criança (apoios, laudos, combinados). Fica salvo só neste aparelho e aparece no relatório. Dados de saúde só com autorização da família.</p>
  </div>
  ${worldsPanelHTML(d)}
  <details class="panel"><summary><h3>Ficha do aluno (anamnese, opcional)</h3></summary>
    <p class="hint">Para profissionais. O que for preenchido aparece no relatório impresso. Fica salvo só neste aparelho. Preencha só com autorização da família e o mínimo necessário.</p>
    ${AN_F.map(x=>`<label class="fl" for="an-${x[0]}">${x[1]}</label><textarea id="an-${x[0]}" class="inp" rows="2" maxlength="500">${esc(an[x[0]]||'')}</textarea>`).join('')}
  </details>
  <div class="panel"><h3>Tema</h3><div class="skins">
<button class="skincard" data-act="pskin" data-v="mundo" aria-pressed="${d.skin==='mundo'}" style="background:linear-gradient(160deg,#8EC9FF,#3F86F0);color:#0F1F66"><span class="sk-emo" aria-hidden="true">👧👦🌎</span><b>Mundo das Descobertas</b><small>Céu azul com a Lia e o Léo</small></button>
    <button class="skincard" data-act="pskin" data-v="algodao" aria-pressed="${d.skin==='algodao'}" style="background:linear-gradient(135deg,#FFD3E8,#FF9CC9);color:#5A1F42"><span class="sk-emo" aria-hidden="true">🎀🍭🦄</span><b>Algodão-doce</b><small>Tudo em tons de rosa</small></button>
    <button class="skincard" data-act="pskin" data-v="aventura" aria-pressed="${d.skin==='aventura'}" style="background:linear-gradient(135deg,#1B3A6B,#0B7285);color:#FFFFFF"><span class="sk-emo" aria-hidden="true">🦖🚀⚽</span><b>Aventura</b><small>Azul, verde e laranja</small></button>
  </div></div>
  <div class="row"><button class="btn primary" data-act="psave" style="--c:var(--c-letras)">Salvar</button></div>
  ${ed?`<div class="panel"><h3>Dados deste aluno</h3>
    <p>${ed.log.length} respostas registradas e ${ed.sessions.length} avaliações guiadas.</p>
    <div class="row"><button class="btn" data-act="askClear" id="askClear">Apagar histórico de respostas</button><button class="btn" data-act="askDel" id="askDel">Excluir aluno</button></div>
    <div id="confirmBox" hidden><p class="warn" id="confirmTxt"></p><div class="row"><button class="btn" data-act="confirmYes">Sim, apagar</button><button class="btn" data-act="confirmNo">Cancelar</button></div></div></div>`:''}
  </div>`;
  bindPform();
};
actions.pskin=b=>{const f=$('#pform');f.dataset.skin=b.dataset.v;$$('[data-act="pskin"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};
actions.psave=()=>{
  const f=$('#pform'),name=$('#pf-name').value.trim();
  if(!name){$('#pf-err').hidden=false;$('#pf-name').focus();return;}
  const vals={name:name,birth:$('#pf-birth').value,grade:$('#pf-grade').value,klass:$('#pf-klass').value.trim(),notes:$('#pf-notes').value.trim(),skin:normSkin(f.dataset.skin),band:$('#pf-band').value,worlds:collectWorlds($('#pf-band').value,$('#pf-birth').value),an:AN_F.reduce((o,x)=>{o[x[0]]=$('#an-'+x[0]).value.trim();return o;},{})};
  const id=f.dataset.id;
  if(id){
    const p=S.profiles.find(x=>x.id===id);Object.assign(p,vals);save();
    if(P&&P.id===id)applySkin();
    backTo('parents');
  }else{
    const p=newProfile(vals);if((vals.band==='pre')||(vals.band==='auto'&&bandFromBirth(vals.birth)==='pre')){p.prefs.fewOpts=true;p.prefs.big=true;}S.profiles.push(p);setProfile(p.id);go('home',undefined,{replace:true});
  }
};
let CONFIRM=null;
actions.askClear=()=>{CONFIRM='clear';$('#confirmTxt').textContent='Apagar todas as respostas e avaliações deste aluno? Isso não pode ser desfeito.';$('#confirmBox').hidden=false;};
actions.askDel=()=>{CONFIRM='del';$('#confirmTxt').textContent='Excluir este aluno e todo o histórico dele? Isso não pode ser desfeito.';$('#confirmBox').hidden=false;};
actions.confirmNo=()=>{CONFIRM=null;$('#confirmBox').hidden=true;};
actions.confirmYes=()=>{
  const id=$('#pform').dataset.id,p=S.profiles.find(x=>x.id===id);
  if(!p)return;
  if(CONFIRM==='clear'){p.log=[];p.sessions=[];p.rep={by:'',obs:'',beh:''};save();backTo('parents');}
  else if(CONFIRM==='del'){
    S.profiles=S.profiles.filter(x=>x.id!==id);
    if(P&&P.id===id){P=null;S.cur=null;if(S.profiles.length)setProfile(S.profiles[0].id);}
    save();backTo(S.profiles.length?'parents':'who');
  }
  CONFIRM=null;
};

/* ========== faixas etárias: 4–5, 6–7, 8–9, 10–11, 12–15 ========== */
function ageYears(b){
  if(!b)return null;const d=new Date(b+'T00:00:00');if(isNaN(d))return null;
  const n=new Date();let y=n.getFullYear()-d.getFullYear();
  if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))y--;
  return y;
}
const BANDS=['pre','m1','m2','b1','teen'];
function bandFromBirth(b){const y=ageYears(b);return y==null?'m1':y<=5?'pre':y<=7?'m1':y<=9?'m2':y<=11?'b1':'teen';}
function normBand(v,birth){
  if(BANDS.indexOf(v)>=0)return v;
  const a=bandFromBirth(birth);
  if(v==='mid')return (a==='m1'||a==='m2')?a:'m1';
  if(v==='big')return (a==='b1'||a==='teen')?a:'b1';
  return a;
}
function band5(){return P?normBand(P.band,P.birth):'m1';}
function engOf(b){return b==='pre'?'pre':(b==='b1'||b==='teen'||b==='big')?'big':'mid';}
function ageBand(){return engOf(band5());}
const BAND_NAME={pre:'4 a 5 anos',m1:'6 a 7 anos',m2:'8 a 9 anos',b1:'10 a 11 anos',teen:'12 a 15 anos',mid:'6 a 7 anos',big:'10 a 11 anos'};
/* ---- geradores: 4–5 anos ---- */
const EASY_L=['A','E','I','O','U','B','M','P','S','T','L','V'];
function qLetraPre(){
  const pool=LETTERS.filter(L=>EASY_L.indexOf(L[0])>=0);
  return pick(pool,6).map(L=>{
    const ls=shuffle([L[0]].concat(pick(pool.filter(x=>x[0]!==L[0]),2).map(x=>x[0])));
    return {dom:'letra',lab:'Achar a letra '+L[0],ans:L[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na letra certa.',say:[{t:'Toque na letra '+L[3]}],
      opts:ls.map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:3,after:[{t:L[0]+', '+L[3]}]};
  });
}
function qInicialPre(){
  const pool=LETTERS.filter(L=>EASY_L.indexOf(L[0])>=0);
  return pick(pool,6).map(L=>{
    const ls=shuffle([L[0]].concat(pick(pool.filter(x=>x[0]!==L[0]),2).map(x=>x[0])));
    return {dom:'fon',lab:'Letra inicial de '+L[1],ans:L[0],stem:`<span class="emo xl">${L[2]}</span>`,prompt:'Com qual letra começa o nome da figura?',say:[{t:'Com qual letra começa '+L[1]+'?'}],
      opts:ls.map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:3,after:[{t:L[1]}]};
  });
}
function qFigura(){
  const base=WORDS.filter(w=>w.w.length<=6);
  return pick(base,6).map(it=>{
    const others=pick(base.filter(x=>x.w!==it.w&&x.e!==it.e),2);
    return {dom:'ling',lab:'Achar a figura: '+it.w,ans:it.w,stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na figura certa.',say:[{t:'Toque em: '+it.w}],
      opts:shuffle([it].concat(others)).map(x=>({lab:x.w,h:`<span class="emo">${x.e}</span>`,ok:x===it})),cols:3,after:[{t:it.w}]};
  });
}
function qNumeral(){
  return pick([1,2,3,4,5,6,7,8,9,10],6).map(n=>{
    const o=shuffle([n].concat(pick([1,2,3,4,5,6,7,8,9,10].filter(x=>x!==n),2)));
    return {dom:'calc',lab:'Achar o número '+n,ans:n,stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque no número certo.',say:[{t:'Toque no número '+n}],
      opts:o.map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===n})),cols:3,after:[{t:String(n)}]};
  });
}
function qContarPre(){
  const E=['🍎','⭐','🐶','🎈','🚗','🌸'];
  return Array.from({length:6},(_,i)=>{
    const n=i<3?rand(3)+1:rand(5)+3,e=E[rand(E.length)];
    const o=shuffle([n].concat(pick([1,2,3,4,5,6,7,8].filter(x=>x!==n&&Math.abs(x-n)<=2),2)));
    return {dom:'calc',lab:'Contar '+n+' figuras',ans:n,stem:`<div class="dots2">${Array.from({length:n},()=>`<span class="emo sm">${e}</span>`).join('')}</div>`,
      prompt:'Quantas figuras tem?',say:[{t:'Quantas figuras tem?'}],opts:o.map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===n})),cols:3};
  });
}
const COR=[['vermelho','#E03131'],['azul','#1C7ED6'],['amarelo','#FCC419'],['verde','#2F9E44'],['laranja','#F76707'],['roxo','#7048E8'],['rosa','#F783AC']];
function qFormas(){
  const out=[];
  pick(COR,3).forEach(c=>{
    const o=shuffle([c].concat(pick(COR.filter(x=>x[0]!==c[0]),2)));
    out.push({dom:'for',lab:'Achar a cor '+c[0],ans:c[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na cor certa.',say:[{t:'Toque na cor '+c[0]}],
      opts:o.map(x=>({lab:x[0],h:`<span class="swatch" style="display:block;width:64px;height:64px;border-radius:18px;background:${x[1]};border:2px solid rgba(0,0,0,.15)"></span>`,ok:x[0]===c[0]})),cols:3});
  });
  [['maior',[56,34,20]],['menor',[56,34,20]]].forEach(sp=>{
    const sizes=shuffle(sp[1]),target=sp[0]==='maior'?56:20;
    out.push({dom:'for',lab:'Achar o '+sp[0],ans:sp[0],stem:`<span class="stemtext">Qual é o ${sp[0]}?</span>`,prompt:'Toque no '+sp[0]+'.',say:[{t:'Toque no '+sp[0]+'.'}],
      opts:sizes.map(s=>({lab:String(s),h:`<span style="font-size:${s}px;line-height:1.1">🐻</span>`,ok:s===target})),cols:3});
  });
  return out;
}
/* ---- geradores: 9–12 anos ---- */
const ORT=[['exceção','esseção','excessão'],['excursão','escursão','excurção'],['berinjela','beringela','berinjéla'],['pesquisa','pesquiza','pesqisa'],['analisar','analizar','analissar'],
 ['aterrissar','aterisar','aterrizar'],['cidadão','cidadam','sidadão'],['previsão','previzão','previção'],['hospital','ospital','hospitau'],['exemplo','ezemplo','exenplo'],
 ['homem','omem','homen'],['humor','umor','humôr'],['vizinho','vesinho','vezinho'],['atrás','atraz','atrais'],['girafa','jirafa','girafá'],['coelho','coelio','quoelho'],
 ['açúcar','assucar','açucar'],['chuveiro','xuveiro','chuvero'],['assustado','asustado','assustádo'],['correto','corréto','coreto'],['gente','jente','gentee'],['quilômetro','kilômetro','quilomêtro']];
function qOrtografia(){
  return pick(ORT,6).map(it=>({dom:'ort',lab:'Escrita correta de “'+it[0]+'”',ans:it[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça a palavra e toque na que está escrita certa.',say:[{t:it[0]}],noauto:false,
    opts:shuffle(it.slice()).map(x=>({lab:x,h:`<span class="otext">${esc(x)}</span>`,ok:x===it[0]})),cols:1,after:[{t:it[0]}]}));
}
const OPW={'+':'mais','−':'menos','×':'vezes','÷':'dividido por'};
function bigOpts(ans){
  const set=new Set([ans]),cand=shuffle([ans+1,ans-1,ans+10,ans-10,ans+2,ans-2,ans+100,ans*2,Math.max(1,ans-5),ans+5].filter(x=>x>0&&x!==ans));
  for(const x of cand){if(set.size>=4)break;set.add(x);}
  return shuffle(Array.from(set)).map(n=>({lab:String(n),h:`<span class="num">${n}</span>`,ok:n===ans}));
}
function qCalcBig(level){
  const out=[],seen=new Set();let g=0;
  while(out.length<8&&g++<300){
    let a,b,op,ans;
    if(level===0){
      if(rand(2)){op='+';a=rand(60)+15;b=rand(60)+15;ans=a+b;}else{op='−';a=rand(70)+30;b=rand(a-10)+8;ans=a-b;}
    }else if(level===1){
      const t=rand(3);
      if(t===0){op='×';a=rand(5)+6;b=rand(5)+6;ans=a*b;}
      else if(t===1){op='÷';b=rand(8)+2;ans=rand(9)+2;a=b*ans;}
      else{op='×';a=rand(9)+2;b=rand(10)+2;ans=a*b;}
    }else{
      const t=rand(4);
      if(t===0){op='×';a=rand(20)+12;b=rand(8)+3;ans=a*b;}
      else if(t===1){op='÷';b=rand(9)+3;ans=rand(15)+8;a=b*ans;}
      else if(t===2){op='+';a=rand(500)+120;b=rand(400)+120;ans=a+b;}
      else{op='−';a=rand(600)+300;b=rand(250)+60;ans=a-b;}
    }
    const key=a+op+b;if(seen.has(key))continue;seen.add(key);
    out.push({dom:'calc',lab:a+' '+op+' '+b,ans:ans,stem:`<span class="eq">${a} ${op} ${b} = ?</span>`,prompt:'Quanto é?',say:[{t:a+' '+OPW[op]+' '+b+'?'}],opts:bigOpts(ans),cols:2});
  }
  return out;
}
function qRacBig(){
  const L=[
   {t:'2, 4, 8, 16, ?',a:32,l:'Dobro a cada passo'},{t:'1, 4, 9, 16, ?',a:25,l:'Quadrados'},{t:'100, 90, 80, 70, ?',a:60,l:'Sequência decrescente'},
   {t:'2, 3, 5, 8, 12, ?',a:17,l:'Soma crescente'},{t:'3, 6, 12, 24, ?',a:48,l:'Dobro a cada passo'},{t:'1, 2, 4, 7, 11, ?',a:16,l:'Soma crescente'},
   {t:'? + 18 = 45',a:27,l:'Número que falta'},{t:'6 × ? = 54',a:9,l:'Número que falta'},{t:'? − 14 = 29',a:43,l:'Número que falta'},{t:'72 ÷ ? = 8',a:9,l:'Número que falta'},
   {t:'Se 5 canetas custam 15 reais, quanto custam 8 canetas?',a:24,l:'Problema de proporção'},{t:'Ana tem 36 figurinhas e dá metade para Lia. Com quantas Ana fica?',a:18,l:'Problema de metade'},
   {t:'Um filme começou às 14h e durou 2 horas e meia. Que horas terminou? (em minutos após as 14h)',a:150,l:'Problema de tempo'}];
  return pick(L.filter(x=>x.a!==150),6).map(it=>({dom:'rac',lab:it.l+': '+it.t,ans:it.a,stem:`<span class="stemtext">${esc(it.t)}</span>`,prompt:'Descubra o número certo.',say:[{t:it.t.replace(/\?/g,'qual número').replace('×','vezes').replace('÷','dividido por').replace('−','menos').replace('+','mais')}],noauto:true,
    opts:bigOpts(it.a),cols:2}));
}
const TXT=[
 {p:'Todas as manhãs, Rita leva o cachorro para passear na praça. Hoje, porém, ela esqueceu a guia em casa e teve de voltar correndo. Quando chegou de novo, o cachorro já estava esperando na porta, balançando o rabo.',
  q:[{q:'Por que Rita voltou para casa?',o:['Esqueceu a guia','Perdeu o cachorro','Estava com frio'],a:'Esqueceu a guia'},{q:'Como o cachorro estava quando ela chegou?',o:['Animado, esperando na porta','Dormindo no sofá','Escondido no quintal'],a:'Animado, esperando na porta'}]},
 {p:'O professor levou a turma ao museu de ciências. Lá, os alunos viram o esqueleto de um dinossauro e aprenderam que ele viveu há milhões de anos. Mateus ficou tão curioso que fez dez perguntas ao guia.',
  q:[{q:'O que os alunos viram no museu?',o:['Um esqueleto de dinossauro','Um foguete de verdade','Uma pintura antiga'],a:'Um esqueleto de dinossauro'},{q:'Por que dá para dizer que Mateus ficou curioso?',o:['Fez muitas perguntas','Saiu mais cedo','Ficou calado'],a:'Fez muitas perguntas'}]},
 {p:'A professora pediu que cada aluno plantasse um feijão em um copo com algodão. Depois de uma semana, o feijão de Clara já tinha raiz e um pequeno broto. O de Bruno não nasceu, porque ele esqueceu de molhar o algodão.',
  q:[{q:'Por que o feijão de Bruno não nasceu?',o:['Faltou água','Faltou sol','O copo era grande'],a:'Faltou água'},{q:'O que o feijão de Clara tinha depois de uma semana?',o:['Raiz e broto','Só o algodão','Flores'],a:'Raiz e broto'}]},
 {p:'Lucas queria comprar uma bicicleta nova. Ele juntou as moedas do cofrinho por seis meses e ainda fez pequenos trabalhos, como lavar o carro do avô. No aniversário, finalmente tinha o suficiente.',
  q:[{q:'Como Lucas conseguiu o dinheiro?',o:['Juntou moedas e fez trabalhos','Ganhou na loteria','Vendeu a bicicleta velha'],a:'Juntou moedas e fez trabalhos'},{q:'Quanto tempo ele juntou moedas?',o:['Seis meses','Uma semana','Dois anos'],a:'Seis meses'}]}];
function qTextoBig(){
  const out=[];
  pick(TXT,3).forEach(t=>t.q.forEach(q=>out.push({dom:'comp',lab:q.q,ans:q.a,stem:`<span class="stemtext" style="font-size:.95em;text-align:left;display:block">${esc(t.p)}</span>`,prompt:q.q,say:[{t:t.p},{t:q.q}],noauto:true,
    opts:shuffle(q.o).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===q.a})),cols:1})));
  return out;
}
const SIN=[['feliz','contente',['triste','bravo']],['rápido','veloz',['lento','pesado']],['enorme','gigante',['minúsculo','estreito']],['bonito','belo',['feio','velho']],['começar','iniciar',['terminar','parar']],
 ['pequeno','miúdo',['grande','alto']],['conversar','falar',['calar','ouvir']],['assustado','amedrontado',['corajoso','sonolento']],['esperto','inteligente',['bobo','cansado']],['antigo','velho',['novo','recente']],
 ['fácil','simples',['difícil','complicado']],['silêncio','quietude',['barulho','música']]];
function qSinonimos(){
  return pick(SIN,6).map(it=>({dom:'ling',lab:'Sinônimo de '+it[0],ans:it[1],stem:`<span class="stemtext">Qual palavra tem significado parecido com <b>${esc(it[0])}</b>?</span>`,prompt:'Toque na palavra com sentido parecido.',say:[{t:'Qual palavra tem significado parecido com '+it[0]+'?'}],noauto:true,
    opts:shuffle([it[1]].concat(it[2].concat(pick(SIN.filter(x=>x[0]!==it[0]).map(x=>x[1]),1))).slice(0,4)).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===it[1]})),cols:2}));
}
/* ---- blocos de avaliação por faixa ---- */
const BLOCKS_PRE=[
 {k:'letra',n:5,min:2,mod:'letras',t:'Reconhecimento de letras (vogais e letras fáceis)',intro:'Vamos achar letras!',mk:()=>qLetraPre().slice(0,5)},
 {k:'fon',n:5,min:2,mod:'letras',t:'Consciência fonológica (som inicial)',intro:'Vamos descobrir como as palavras começam!',mk:()=>qInicialPre().slice(0,5)},
 {k:'ling',n:5,min:2,mod:'leitura',t:'Linguagem oral (vocabulário)',intro:'Vamos achar as figuras!',mk:()=>qFigura().slice(0,5)},
 {k:'for',n:5,min:2,mod:'mente',t:'Cores, formas e tamanhos',intro:'Vamos achar cores e tamanhos!',mk:()=>qFormas().slice(0,5)},
 {k:'calc',n:6,min:3,mod:'contas',t:'Numerais e contagem até 10',intro:'Vamos contar!',mk:()=>qNumeral().slice(0,3).concat(qContarPre().slice(0,3))},
 {k:'aten',n:4,min:2,mod:'mente',t:'Atenção visual',intro:'Vamos achar o que é diferente!',mk:()=>qAtencao().slice(0,4)},
 {k:'mem',n:4,min:2,mod:'mente',t:'Memória de trabalho visual',intro:'Vamos treinar a memória!',mk:()=>qMemoria().slice(0,4)},
 {k:'log',n:3,min:2,mod:'mente',t:'Padrões simples',intro:'Vamos descobrir o que vem depois!',mk:()=>qPadroes().slice(0,3)},
 {k:'viso',n:1,min:3,mod:'puzzle',t:'Quebra-cabeça de 4 peças',intro:'Vamos montar um quebra-cabeça!',puzzle:2}
];
const BLOCKS_BIG=[
 {k:'ort',n:6,min:2,mod:'leitura',t:'Ortografia',intro:'Vamos ver como se escreve!',mk:()=>qOrtografia()},
 {k:'ling',n:5,min:2,mod:'leitura',t:'Vocabulário (sinônimos)',intro:'Vamos pensar nas palavras!',mk:()=>qSinonimos().slice(0,5)},
 {k:'comp',n:6,min:4,mod:'leitura',t:'Interpretação de textos',intro:'Vamos ler textos e responder!',mk:()=>qTextoBig()},
 {k:'calc',n:8,min:4,mod:'contas',t:'Cálculo (contas de 2 algarismos, tabuada e divisão)',intro:'Vamos fazer contas!',mk:()=>qCalcBig(0).slice(0,3).concat(qCalcBig(1).slice(0,3),qCalcBig(2).slice(0,2))},
 {k:'rac',n:6,min:4,mod:'contas',t:'Raciocínio lógico-matemático',intro:'Vamos descobrir os números!',mk:()=>qRacBig()},
 {k:'hora',n:5,min:3,mod:'relogio',t:'Hora e tempo',intro:'Vamos falar de horas!',mk:()=>qHoras(1).slice(0,3).concat(qDuracao().slice(0,2))},
 {k:'din',n:6,min:3,mod:'dinheiro',t:'Dinheiro e consumo',intro:'Vamos falar de dinheiro!',mk:()=>qValores(1).slice(0,2).concat(qTroco(1).slice(0,2),qPouparBig().slice(0,2))},
 {k:'aten',n:6,min:3,mod:'mente',t:'Atenção visual',intro:'Vamos achar o que é diferente!',mk:()=>qAtencao()},
 {k:'mem',n:6,min:3,mod:'mente',t:'Memória de trabalho visual',intro:'Vamos treinar a memória!',mk:()=>qMemoria()},
 {k:'log',n:6,min:3,mod:'mente',t:'Padrões e raciocínio lógico',intro:'Vamos descobrir o que vem depois!',mk:()=>qPadroes()},
 {k:'viso',n:1,min:4,mod:'puzzle',t:'Quebra-cabeça de 9 peças',intro:'Vamos montar um quebra-cabeça!',puzzle:3}
];
let BLOCKS_M2=null,BLOCKS_TEEN=null;
function buildBlocks(){
BLOCKS_M2=BLOCKS.map(x=>x).filter(x=>x.k!=='silc'&&x.k!=='letra'&&x.k!=='fon').map(x=>x.k==='viso'?Object.assign({},x,{t:'Quebra-cabeça de 9 peças',puzzle:3}):x);
BLOCKS_M2.splice(0,0,
 {k:'ort',n:6,min:2,mod:'leitura',t:'Ortografia (palavras do dia a dia)',intro:'Vamos ver como se escreve!',mk:()=>qOrtografia()},
 {k:'ling',n:5,min:2,mod:'leitura',t:'Vocabulário (sinônimos)',intro:'Vamos pensar nas palavras!',mk:()=>qSinonimos().slice(0,5)});
BLOCKS_M2.forEach((x,i)=>{if(x.k==='comp'){BLOCKS_M2[i]=Object.assign({},x,{t:'Interpretação de textos curtos',n:4,min:3,mk:()=>qTextoBig().slice(0,4)});}
  if(x.k==='calc'){BLOCKS_M2[i]=Object.assign({},x,{t:'Cálculo (até 20, dezenas e tabuada)',mk:()=>mathQs(2).slice(0,3).concat(qCalcBig(0).slice(0,3),qCalcBig(1).slice(0,2))});}});
BLOCKS_M2.push({k:'hora',n:4,min:2,mod:'relogio',t:'Hora e tempo',intro:'Vamos falar de horas!',mk:()=>qHoras(0).slice(0,4)});
BLOCKS_TEEN=BLOCKS_BIG.map(x=>{
  if(x.k==='calc')return Object.assign({},x,{t:'Cálculo (multiplicação, divisão e números maiores)',mk:()=>qCalcBig(1).slice(0,3).concat(qCalcBig(2).slice(0,5))});
  if(x.k==='viso')return Object.assign({},x,{t:'Quebra-cabeça de 9 peças'});
  return x;
});
}
function blocksFor(b){if(!BLOCKS_M2)buildBlocks();const k=BANDS.indexOf(b)>=0?b:(b==='big'?'b1':b==='pre'?'pre':'m1');return k==='pre'?BLOCKS_PRE:k==='m2'?BLOCKS_M2:k==='b1'?BLOCKS_BIG:k==='teen'?BLOCKS_TEEN:BLOCKS;}

/* ========== avaliação guiada ========== */
const BLOCKS=[
 {k:'letra',n:5,min:2,mod:'letras',t:'Reconhecimento de letras',intro:'Vamos achar letras!',mk:()=>qLetraNome().slice(0,5)},
 {k:'fon',n:5,min:2,mod:'letras',t:'Consciência fonológica (letra inicial)',intro:'Vamos descobrir como as palavras começam!',mk:()=>qLetraInicial().slice(0,5)},
 {k:'silc',n:5,min:2,mod:'letras',t:'Consciência silábica',intro:'Vamos completar palavras!',mk:()=>qSilabaFalta().slice(0,5)},
 {k:'ler',n:5,min:2,mod:'leitura',t:'Leitura de palavras',intro:'Vamos ler palavras!',mk:()=>qPalavraFigura().slice(0,5)},
 {k:'comp',n:5,min:3,mod:'leitura',t:'Compreensão de frases',intro:'Vamos completar frases!',mk:()=>qFrase().slice(0,5)},
 {k:'calc',n:8,min:4,mod:'contas',t:'Cálculo (até 10 e até 20)',intro:'Vamos fazer contas!',mk:()=>mathQs(1).slice(0,4).concat(mathQs(2).slice(0,4))},
 {k:'aten',n:6,min:3,mod:'mente',t:'Atenção visual',intro:'Vamos achar o que é diferente!',mk:()=>qAtencao()},
 {k:'mem',n:6,min:3,mod:'mente',t:'Memória de trabalho visual',intro:'Vamos treinar a memória!',mk:()=>qMemoria()},
 {k:'log',n:6,min:3,mod:'mente',t:'Padrões e raciocínio lógico',intro:'Vamos descobrir o que vem depois!',mk:()=>qPadroes()},
 {k:'viso',n:1,min:3,mod:'puzzle',t:'Quebra-cabeça de 4 peças',intro:'Vamos montar um quebra-cabeça!',puzzle:true}
];
const AV={form:'A',band:'m1'};
function seedFor(k){const bd=SESS&&SESS.band||'m1';return (SESS&&SESS.form==='B'?7000:3000)+({pre:20000,m2:10000,big:40000,b1:40000,teen:50000}[bd]||0)+blocksFor(bd).findIndex(b=>b.k===k)*97;}

/* v39: avaliação interrompida pela metade */
function sessTs(s){let t=s.ts;P.log.forEach(e=>{if(e.sid===s.id&&e.ts>t)t=e.ts;});return t;}
function pendingSess(){
  if(!P)return null;
  const s=P.sessions.slice().reverse().find(x=>!x.done&&!x.abandoned&&x.blocks&&x.blocks.length);
  if(!s)return null;
  const prog=(s.at>0)||P.log.some(e=>e.sid===s.id&&/^aval:/.test(e.act||''));
  if(!prog||Date.now()-sessTs(s)>14*864e5)return null;
  return s;
}
function sessNext(s){
  if(typeof s.at==='number')return Math.min(s.at,s.blocks.length);
  const BL=blocksFor(s.band||'m1');let i=0;
  for(;i<s.blocks.length;i++){const B=BL.find(b=>b.k===s.blocks[i]);const n=P.log.filter(e=>e.sid===s.id&&e.act==='aval:'+s.blocks[i]).length;if(!B||n<B.n)break;}
  return i;
}
const avPendHTML=()=>{const s=pendingSess();return s?`<div class="chalrow one"><button class="chal rec avpend" data-go="avresume"><span class="ci" aria-hidden="true">📋</span><span class="ct"><b>Avaliação em andamento</b><small>Para o adulto: continuar ou começar outra</small></span><span class="cb">Abrir</span></button></div>`:'';};
screens.avresume=m=>{
  const s=pendingSess();if(!s)return go('aval',{fresh:true},{replace:true});
  const BL=blocksFor(s.band||'m1'),i=sessNext(s),B=BL.find(b=>b.k===s.blocks[i]);
  const partial=B&&P.log.some(e=>e.sid===s.id&&e.act==='aval:'+B.k);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Avaliação em andamento</h2>
  <div class="panel" role="group" aria-label="Avaliação interrompida"><p>Há uma avaliação guiada de <b>${esc(P.name)}</b> que ficou pela metade.</p>
  <p><b>${fmtDate(s.ts)}</b> · Forma ${esc(s.form)} · ${esc(BAND_NAME[s.band||'m1'])}<br>${i} de ${s.blocks.length} ${s.blocks.length===1?'parte feita':'partes feitas'}${B?'. Próxima: '+esc(B.t)+'.':'.'}</p>
  ${partial?'<p class="hint">A parte interrompida será refeita desde o início, para os itens contarem por inteiro.</p>':''}
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="avresume">Continuar de onde parou</button><button class="btn" data-act="avnew">Começar uma nova</button></div>
  <p class="hint">Ao começar uma nova, o que já foi feito continua no relatório como avaliação parcial.</p></div>`;
};
actions.avresume=()=>{
  const s=pendingSess();if(!s)return go('aval',{fresh:true});
  const i=sessNext(s),k=s.blocks[i];
  if(k)P.log=P.log.filter(e=>!(e.sid===s.id&&e.act==='aval:'+k));
  s.at=i;SESS=s;save();go('avalrun',{i:i});
};
actions.avnew=()=>{const s=pendingSess();if(s){s.abandoned=true;save();}go('aval',{fresh:true});};
screens.aval=(m,arg)=>{
  if(!P)return go('who');
  if(!(arg&&(arg.fresh||arg.keep))&&pendingSess())return go('avresume',undefined,{replace:true});
  const done=P.sessions.filter(s=>s.done),last=done[done.length-1];
  if(!(arg&&arg.keep)){AV.form=last&&last.form==='A'?'B':'A';AV.band=band5();}
  const BL=blocksFor(AV.band);
  const tot=BL.reduce((a,b)=>a+b.n,0),mins=BL.reduce((a,b)=>a+b.min,0);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Avaliação guiada</h2>
  <p class="msub">Aluno: <b>${esc(P.name)}</b>. Os itens são sempre os mesmos em cada forma, para poder comparar uma aplicação com outra.</p>
  <div class="panel"><h3>Como aplicar</h3><ul class="plist">
    <li>Sente ao lado da criança, em um lugar tranquilo e sem muito barulho.</li>
    <li>Cada item tem uma única tentativa. O aplicativo não mostra se a criança acertou ou errou.</li>
    <li>Evite dar dicas durante o item. Anote o que observar (atenção, frustração, pedidos de ajuda) no campo de observações do relatório.</li>
    <li>A criança pode usar o botão Ouvir. O aplicativo registra quantas vezes ela usou.</li>
    <li>Dá para parar quando a criança cansar. O relatório mostra só as partes feitas.</li>
  </ul></div>
  <div class="panel"><h3>Faixa etária da prova</h3><div class="seg">${BANDS.map(b=>`<button data-act="avband" data-v="${b}" aria-pressed="${AV.band===b}">${BAND_NAME[b]}</button>`).join('')}</div>
  <p>${ageText(P.birth)?'Idade cadastrada: '+ageText(P.birth)+'. ':''}Cada faixa tem itens próprios (4 a 5: mais visual e com 3 opções; 6 a 7: leitura inicial e contas até 20; 8 a 9: ortografia, textos curtos e dezenas; 10 a 11: textos, tabuada, hora e dinheiro; 12 a 15: contas maiores e raciocínio mais exigente). Só compare aplicações da mesma faixa.</p></div>
  <div class="panel"><h3>Forma da prova</h3><div class="seg">
    <button data-act="avform" data-v="A" aria-pressed="${AV.form==='A'}">Forma A</button>
    <button data-act="avform" data-v="B" aria-pressed="${AV.form==='B'}">Forma B</button></div>
    <p>${last?`A última avaliação completa foi a Forma ${last.form}. Alterne as formas ao repetir, para a criança não decorar as respostas.`:'Use a Forma A na primeira aplicação e a Forma B nas seguintes.'}</p></div>
  <div class="panel"><h3>Partes (${tot} itens, cerca de ${mins} a ${mins+8} minutos)</h3>
    ${BL.map(b=>`<label class="chk"><input type="checkbox" id="b-${b.k}" checked><span>${esc(b.t)}<small>${b.n} ${b.n===1?'item':'itens'}</small></span></label>`).join('')}
    <p class="warn" id="avErr" hidden>Marque pelo menos uma parte.</p></div>
  <div class="row"><button class="btn primary" data-act="avstart" style="--c:var(--c-letras)">Começar avaliação</button></div>`;
};
actions.avband=b=>{AV.band=b.dataset.v;screens.aval($('#main'),{keep:true});};
actions.avform=b=>{AV.form=b.dataset.v;$$('[data-act="avform"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};
actions.avstart=()=>{
  const keys=blocksFor(AV.band).filter(b=>{const c=$('#b-'+b.k);return c&&c.checked;}).map(b=>b.k);
  if(!keys.length){$('#avErr').hidden=false;return;}
  const sess={id:'s'+Date.now().toString(36),ts:Date.now(),form:AV.form,band:AV.band,blocks:keys,done:false,note:'',at:0};
  P.sessions.forEach(x=>{if(!x.done)x.abandoned=true;});
  P.sessions.push(sess);save();SESS=sess;go('avalrun',{i:0});
};
screens.avalrun=(m,arg)=>{
  if(!P||!SESS)return go('aval');
  const i=arg&&arg.i||0,keys=SESS.blocks;
  if(i>=keys.length){
    SESS.done=true;save();
    m.innerHTML=`<section class="result" style="--c:var(--c-letras)"><div class="medal">${mascot('cheer')}</div><h2>Terminamos! Muito obrigado!</h2>
    <p class="score">A avaliação foi registrada.</p>
    <div class="noprint" style="width:100%;max-width:420px;text-align:left"><label class="fl" for="sn">Observações desta aplicação (para o adulto)</label><textarea id="sn" class="inp" rows="3" maxlength="600" placeholder="Atenção, cansaço, frustração, apoios, ambiente...">${esc(SESS.note||'')}</textarea></div>
    <div class="row"><button class="btn primary" id="vr">Ver relatório</button><button class="btn" id="vh">Voltar ao início</button></div></section>`;
    $('#sn',m).oninput=e=>{SESS.note=e.target.value;save();};
    $('#vr',m).onclick=()=>go('report',{sel:SESS.id});
    $('#vh',m).onclick=()=>go('home');
    say({t:'Terminamos! Muito obrigado!'});
    return;
  }
  const B=blocksFor(SESS.band||'m1').find(b=>b.k===keys[i]);
  m.innerHTML=`<section class="result" style="--c:var(--c-${B.mod})"><p class="score">Parte ${i+1} de ${keys.length}</p><h2>${esc(B.intro)}</h2>
  <p class="msub" style="text-align:center">${esc(B.t)}</p>
  <div class="row"><button class="btn primary" id="go1">Começar</button><button class="btn" id="stop1">Parar por hoje</button></div></section>`;
  say({t:B.intro});
  $('#stop1',m).onclick=()=>{stopSpeech();go('parents',undefined,{replace:true});};
  $('#go1',m).onclick=()=>{
    sfx.tap();stopSpeech();
    const onDone=()=>{SESS.at=i+1;save();go('avalrun',{i:i+1},{replace:true});};
    if(B.puzzle)puzzle(m,B.puzzle===true?2:B.puzzle,B.puzzle===true?2:B.puzzle,'aval:'+B.k,{assess:true,scene:SCENES[0],onDone:onDone});
    else quiz(m,{key:'aval:'+B.k,module:B.mod,assess:true,make:()=>seeded(seedFor(B.k),B.mk),back:['aval'],onDone:onDone});
  };
};

/* ========== relatório ========== */
const DOMS=[['letra','Reconhecimento de letras'],['fon','Consciência fonológica (letra inicial)'],['silc','Consciência silábica'],['ler','Leitura de palavras'],
  ['comp','Compreensão de frases e histórias'],['calc','Cálculo'],['aten','Atenção visual'],['mem','Memória de trabalho visual'],
  ['log','Padrões e raciocínio lógico'],['viso','Quebra-cabeça (visuoespacial)'],['ling','Linguagem e vocabulário'],['hora','Hora e tempo'],['din','Dinheiro e consumo'],['for','Cores, formas e tamanhos'],['ort','Ortografia'],['rac','Raciocínio lógico-matemático'],['ing','Inglês (vocabulário)']];
const BAND={insuf:'Poucos itens',aut:'Com autonomia',des:'Em desenvolvimento',apo:'Precisa de apoio'};
const band=(n,p)=>n<3?'insuf':p>=80?'aut':p>=50?'des':'apo';
const median=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),h=Math.floor(s.length/2);return s.length%2?s[h]:(s[h-1]+s[h])/2;};
const fmtS=ms=>ms==null?'–':(ms/1000).toFixed(1).replace('.',',')+' s';
const fmtMin=ms=>ms<60000?Math.max(1,Math.round(ms/1000))+' s':Math.round(ms/60000)+' min';
const fmtDate=ts=>new Date(ts).toLocaleDateString('pt-BR');
const isItem=e=>e.ok1!==null&&e.ok1!==undefined;
const domName=k=>(DOMS.find(d=>d[0]===k)||['',k])[1];
function ageText(b){
  if(!b)return '';
  const d=new Date(b+'T00:00:00');if(isNaN(d))return '';
  const n=new Date();let y=n.getFullYear()-d.getFullYear(),mo=n.getMonth()-d.getMonth();
  if(n.getDate()<d.getDate())mo--;
  if(mo<0){y--;mo+=12;}
  if(y<0)return '';
  return y+' anos'+(mo?' e '+mo+(mo===1?' mês':' meses'):'');
}
function stats(E){
  const out=[];
  DOMS.forEach(d=>{
    const it=E.filter(e=>e.dom===d[0]&&isItem(e));
    if(!it.length)return;
    const c=it.filter(e=>e.ok1).length;
    out.push({k:d[0],name:d[1],n:it.length,c:c,p:Math.round(100*c/it.length),
      ms:median(it.map(e=>e.ms).filter(x=>typeof x==='number')),ou:it.filter(e=>e.listens>0).length,
      supN:it.filter(e=>e.sup!=null).length,sup:it.filter(e=>e.sup>0).length,b:band(it.length,100*c/it.length)});
  });
  return out;
}
function observations(E,st){
  const o=[],ok=st.filter(s=>s.n>=3);
  const low=ok.filter(s=>s.p<50).map(s=>s.name+' ('+s.p+'%)');
  const high=ok.filter(s=>s.p>=80).map(s=>s.name+' ('+s.p+'%)');
  if(low.length)o.push('Áreas com mais respostas incorretas na 1ª tentativa: '+low.join('; ')+'.');
  if(high.length)o.push('Áreas realizadas com autonomia: '+high.join('; ')+'.');
  const mAll=median(E.filter(e=>isItem(e)&&typeof e.ms==='number').map(e=>e.ms));
  if(mAll){
    const slow=st.filter(s=>s.n>=3&&s.ms!=null&&s.ms>mAll*1.6).map(s=>s.name+' ('+fmtS(s.ms)+')');
    o.push('Tempo mediano de resposta: '+fmtS(mAll)+(slow.length?'. Mais lento em: '+slow.join('; ')+'.':'.'));
  }
  const it=E.filter(isItem);
  if(it.length)o.push('Usou o botão Ouvir em '+Math.round(100*it.filter(e=>e.listens>0).length/it.length)+'% dos itens.');
  const sN=it.filter(e=>e.sup!=null);
  if(sN.length){
    const s1=sN.filter(e=>e.sup>0).length;
    const more=st.filter(s=>s.supN>=3&&s.sup/s.supN>=0.5).map(s=>s.name);
    o.push('Apoio do adulto registrado em '+sN.length+' itens: '+s1+' com dica ou ajuda ('+Math.round(100*s1/sN.length)+'%).'+(more.length?' Mais apoio em: '+more.join('; ')+'.':''));
  }
  const multi=E.filter(e=>!e.sid&&isItem(e)&&e.tries>1).length;
  if(multi)o.push('Na prática livre, precisou de mais de uma tentativa em '+multi+' itens.');
  const pz=E.filter(e=>e.mod==='pausa');
  if(pz.length)o.push('Pediu pausa '+pz.length+(pz.length===1?' vez':' vezes')+' (tempo total: '+fmtMin(pz.reduce((a,e)=>a+(e.ms||0),0))+').');
  const pairs=[['B','D'],['P','Q'],['M','N'],['F','V'],['T','D'],['C','G'],['S','Z']];
  const conf=E.filter(e=>e.ok1===false&&(e.dom==='letra'||e.dom==='fon')&&e.err&&e.err.length&&pairs.some(p=>(p[0]===e.ans&&p[1]===e.err[0])||(p[1]===e.ans&&p[0]===e.err[0])));
  if(conf.length)o.push('Troca entre letras de grafia ou som parecidos em '+conf.length+' item(ns) (por exemplo b/d, p/q, m/n, f/v). Vale observar com atenção.');
  return o;
}
const selEntries=sel=>sel==='all'?P.log:sel==='free'?P.log.filter(e=>!e.sid):P.log.filter(e=>e.sid===sel);
function repSel(arg){
  if(arg&&arg.sel)return arg.sel;
  const ss=P.sessions.filter(s=>P.log.some(e=>e.sid===s.id));
  return ss.length?ss[ss.length-1].id:'all';
}

/* evolução entre aplicações e metas */
const guidedSessions=()=>P.sessions.filter(s=>P.log.some(e=>e.sid===s.id&&isItem(e)));
function evolution(){
  const cols=guidedSessions().slice(-6).map(s=>({s:s,st:stats(P.log.filter(e=>e.sid===s.id))}));
  const rows=DOMS.map(d=>({name:d[1],v:cols.map(c=>{const x=c.st.find(y=>y.k===d[0]);return x?{p:x.p,n:x.n}:null;})})).filter(r=>r.v.some(Boolean));
  return {cols:cols,rows:rows};
}
function goalSeries(g){
  if(!g.dom)return [];
  return guidedSessions().map(s=>{
    const it=P.log.filter(e=>e.sid===s.id&&e.dom===g.dom&&isItem(e));
    if(!it.length)return null;
    return {ts:s.ts,p:Math.round(100*it.filter(e=>e.ok1&&!(e.sup>0)).length/it.length),n:it.length};
  }).filter(Boolean);
}
function goalStatus(g){
  if(!g.dom)return ({iniciar:'Não iniciada',andamento:'Em andamento',atingida:'Atingida'})[g.status||'iniciar'];
  const s=goalSeries(g);
  if(!s.length)return 'Sem aplicação ainda';
  const l=s[s.length-1];
  return l.n<3?'Poucos itens':l.p>=g.target?'Atingida':'Em andamento';
}

function buildReport(sel){
  const E=selEntries(sel),st=stats(E),ts=E.map(e=>e.ts);
  return {sel:sel,E:E,st:st,sess:P.sessions.find(s=>s.id===sel)||null,
    errs:E.filter(e=>e.ok1===false).map(e=>({dom:domName(e.dom),lab:e.lab,got:(e.err||[]).join(', '),ans:e.ans})),
    puz:E.filter(e=>e.dom==='viso'),obs:observations(E,st),pauses:E.filter(e=>e.mod==='pausa'),
    from:ts.length?Math.min.apply(null,ts):null,to:ts.length?Math.max.apply(null,ts):null,total:E.filter(isItem).length};
}
function modeText(R){
  if(R.sess)return 'Avaliação guiada, Forma '+R.sess.form+' (faixa '+BAND_NAME[R.sess.band||'m1']+'), de '+fmtDate(R.sess.ts)+'. Uma tentativa por item e sem informar acerto ou erro à criança.'+(R.sess.done?'':' Aplicação parcial.');
  if(R.sel==='free')return 'Prática livre. A criança pode tentar de novo até acertar; o relatório considera só a 1ª tentativa.';
  return 'Todos os registros (avaliações guiadas e prática livre). A prática livre permite novas tentativas; o relatório considera só a 1ª tentativa.';
}
function sessionRows(){
  return P.sessions.filter(s=>P.log.some(e=>e.sid===s.id)).map(s=>({
    date:fmtDate(s.ts),form:s.form,band:BAND_NAME[s.band||'m1'],note:s.note||'',parts:s.blocks.map(k=>(blocksFor(s.band||'m1').find(b=>b.k===k)||{t:k}).t).join(', '),
    n:P.log.filter(e=>e.sid===s.id&&isItem(e)).length,done:s.done}));
}
const AN_F=[['queixa','Motivo da avaliação / queixa'],['escola','Escola e situação escolar'],['saude','Saúde, audição, visão e desenvolvimento'],['hist','Histórico familiar e de aprendizagem'],['apoio','Acompanhamentos e apoios (terapias, laudos)'],['obj','Objetivos e expectativas']];
function anamneseHTML(){
  const a=P.an||{},f=AN_F.filter(x=>a[x[0]]&&a[x[0]].trim());
  if(!f.length)return '';
  return '<h3>Dados e histórico do aluno (anamnese resumida)</h3><ul>'+f.map(x=>'<li><b>'+x[1]+':</b> '+esc(a[x[0]])+'</li>').join('')+'</ul>';
}
function sheetHTML(R){
  const age=ageText(P.birth),rows=R.st,hasSup=rows.some(s=>s.supN>0);
  const tbl=rows.length?`<div class="tw"><table><thead><tr><th>Área</th><th>Acertos na 1ª tentativa</th><th>Desempenho</th><th>Tempo mediano</th><th>Usou Ouvir</th>${hasSup?'<th>Com apoio</th>':''}<th>Situação</th></tr></thead><tbody>
    ${rows.map(s=>`<tr><td>${esc(s.name)}</td><td>${s.c} de ${s.n}</td><td><div class="bar" aria-hidden="true"><i style="width:${s.p}%"></i></div>${s.p}%</td><td>${fmtS(s.ms)}</td><td>${Math.round(100*s.ou/s.n)}%</td>${hasSup?`<td>${s.supN?s.sup+' de '+s.supN:'–'}</td>`:''}<td><span class="bd ${s.b}">${BAND[s.b]}</span></td></tr>`).join('')}</tbody></table></div>
    <p class="foot">As situações são só uma ajuda visual: 80% ou mais, com autonomia; de 50% a 79%, em desenvolvimento; abaixo de 50%, precisa de apoio. Com menos de 3 itens na área, aparece “poucos itens”. Não são notas de corte por idade e não indicam diagnóstico.</p>`
    :'<p>Ainda não há respostas registradas para esta seleção.</p>';
  const errs=R.errs.length?`<h3>Itens errados na 1ª tentativa</h3><div class="tw"><table><thead><tr><th>Área</th><th>Item</th><th>Resposta da criança</th><th>Resposta esperada</th></tr></thead><tbody>
    ${R.errs.slice(0,40).map(e=>`<tr><td>${esc(e.dom)}</td><td>${esc(e.lab)}</td><td>${esc(e.got)}</td><td>${esc(e.ans)}</td></tr>`).join('')}</tbody></table></div>${R.errs.length>40?`<p class="foot">Mostrando 40 de ${R.errs.length}. A planilha (CSV) traz todos.</p>`:''}`:'';
  const puz=R.puz.length?`<h3>Quebra-cabeça</h3><div class="tw"><table><thead><tr><th>Data</th><th>Peças</th><th>Trocas feitas</th><th>Trocas mínimas</th><th>Tempo total</th></tr></thead><tbody>
    ${R.puz.map(e=>`<tr><td>${fmtDate(e.ts)}</td><td>${e.pieces||''}</td><td>${e.moves==null?'–':e.moves}</td><td>${e.minMoves==null?'–':e.minMoves}</td><td>${fmtS(e.ms)}</td></tr>`).join('')}</tbody></table></div>`:'';
  const ev=evolution(),evT=ev.cols.length>=2?`<h3>Evolução entre aplicações</h3><p class="foot" style="margin-top:0">Acertos na 1ª tentativa por área. ▲ subiu, ▼ caiu, = igual à aplicação anterior.</p><div class="tw"><table><thead><tr><th>Área</th>${ev.cols.map(c=>`<th>${fmtDate(c.s.ts)}<br>Forma ${c.s.form}</th>`).join('')}</tr></thead><tbody>
    ${ev.rows.map(r=>`<tr><td>${esc(r.name)}</td>${r.v.map((x,i)=>{if(!x)return '<td>–</td>';const pv=i>0?r.v[i-1]:null,ar=pv?(x.p>pv.p?' ▲':x.p<pv.p?' ▼':' ='):'';return `<td>${x.p}%${ar}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`:'';
  const goals=P.goals.length?`<h3>Metas individuais</h3><div class="tw"><table><thead><tr><th>Meta</th><th>Área</th><th>Meta</th><th>Resultados (sozinha/o)</th><th>Situação</th></tr></thead><tbody>
    ${P.goals.map(g=>{const sr=goalSeries(g);return `<tr><td>${esc(g.text)}</td><td>${g.dom?esc(domName(g.dom)):'Acompanhamento manual'}</td><td>${g.dom?g.target+'%':'–'}</td><td>${g.dom?(sr.length?sr.slice(-4).map(x=>fmtDate(x.ts)+': '+x.p+'%').join('<br>'):'–'):'–'}</td><td>${esc(goalStatus(g))}</td></tr>`;}).join('')}</tbody></table></div>`:'';
  const ses=sessionRows(),sesT=ses.length?`<h3>Aplicações guiadas já feitas</h3><div class="tw"><table><thead><tr><th>Data</th><th>Forma</th><th>Faixa</th><th>Partes</th><th>Itens</th><th>Situação</th></tr></thead><tbody>
    ${ses.map(s=>`<tr><td>${s.date}</td><td>${s.form}</td><td>${s.band}</td><td>${esc(s.parts)}</td><td>${s.n}</td><td>${s.done?'Completa':'Parcial'}</td></tr>`).join('')}</tbody></table></div>${ses.some(s=>s.note)?'<p><b>Observações por aplicação:</b></p><ul>'+ses.filter(s=>s.note).map(s=>'<li>'+s.date+' (Forma '+s.form+'): '+esc(s.note)+'</li>').join('')+'</ul>':''}`:'';
  return `<article class="sheet" id="sheet">
  <h2>Relatório de observação pedagógica</h2><p class="foot" style="margin:0">Mundo das Descobertas · registro de apoio à avaliação psicopedagógica</p>
  <div class="meta"><div><span>Aluno(a)</span>${esc(P.name)}</div><div><span>Idade</span>${age||'não informada'}</div><div><span>Ano escolar</span>${esc(P.grade)||'não informado'}</div>
  <div><span>Data do relatório</span>${fmtDate(Date.now())}</div><div><span>Registros</span>${R.from?fmtDate(R.from)+(fmtDate(R.from)!==fmtDate(R.to)?' a '+fmtDate(R.to):''):'sem registros'}</div><div><span>Itens considerados</span>${R.total}</div>
  <div><span>Pausas pedidas</span>${R.pauses.length?R.pauses.length+' ('+fmtMin(R.pauses.reduce((a,e)=>a+(e.ms||0),0))+')':'nenhuma'}</div></div>
  <p><b>Tipo de registro:</b> ${esc(modeText(R))}</p>
  ${P.notes?`<p><b>Anotações sobre o aluno:</b> ${esc(P.notes)}</p>`:''}
  ${anamneseHTML()}
  <h3>Desempenho por área</h3>${tbl}${errs}${puz}${evT}${goals}
  ${R.obs.length?`<h3>Indicativos automáticos</h3><ul>${R.obs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  ${sesT}
  <h3>Observações da profissional</h3>
  <label class="fl2" for="rp-by">Profissional responsável</label>
  <input id="rp-by" class="ln" maxlength="80" value="${esc(P.rep.by)}"><div class="pnote" id="pn-by">${esc(P.rep.by)}</div>
  <label class="fl2" for="rp-beh">Comportamento durante a aplicação (atenção, frustração, pedidos de ajuda, apoios usados)</label>
  <textarea id="rp-beh" rows="4">${esc(P.rep.beh)}</textarea><div class="pnote" id="pn-beh">${esc(P.rep.beh)}</div>
  <label class="fl2" for="rp-obs">Observações e encaminhamentos</label>
  <textarea id="rp-obs" rows="4">${esc(P.rep.obs)}</textarea><div class="pnote" id="pn-obs">${esc(P.rep.obs)}</div>
  <div class="sign keep"><div>Assinatura da profissional</div><div>Data</div></div>
  <p class="foot">Contém dados pessoais de criança (LGPD). Guarde em local protegido e compartilhe apenas com a família e com profissionais envolvidos.</p>
  <p class="foot">Este relatório é um registro de apoio à observação. Ele não substitui a avaliação de um profissional e não fornece diagnóstico. A interpretação deve considerar o contexto da criança, a mediação durante a aplicação e outras fontes de informação.</p>
  </article>`;
}
function reportText(R){
  const L=[],hasSup=R.st.some(s=>s.supN>0);
  L.push('RELATÓRIO DE OBSERVAÇÃO PEDAGÓGICA - Mundo das Descobertas');
  L.push('Aluno(a): '+P.name+(ageText(P.birth)?' | Idade: '+ageText(P.birth):'')+(P.grade?' | Ano: '+P.grade:''));
  L.push('Data do relatório: '+fmtDate(Date.now())+' | Itens considerados: '+R.total);
  L.push('Tipo de registro: '+modeText(R));
  if(P.notes)L.push('Anotações: '+P.notes);
  L.push('');L.push('DESEMPENHO POR ÁREA (1ª tentativa)');
  R.st.forEach(s=>L.push('- '+s.name+': '+s.c+' de '+s.n+' ('+s.p+'%) | tempo mediano '+fmtS(s.ms)+' | usou Ouvir em '+Math.round(100*s.ou/s.n)+'%'+(hasSup&&s.supN?' | com apoio em '+s.sup+' de '+s.supN:'')+' | '+BAND[s.b]));
  if(R.errs.length){L.push('');L.push('ITENS ERRADOS NA 1ª TENTATIVA');R.errs.forEach(e=>L.push('- '+e.dom+' | '+e.lab+' | respondeu: '+e.got+' | esperado: '+e.ans));}
  if(R.puz.length){L.push('');L.push('QUEBRA-CABEÇA');R.puz.forEach(e=>L.push('- '+fmtDate(e.ts)+' | '+e.pieces+' peças | trocas '+e.moves+' (mínimo '+e.minMoves+') | '+fmtS(e.ms)));}
  const ev=evolution();
  if(ev.cols.length>=2){L.push('');L.push('EVOLUÇÃO ENTRE APLICAÇÕES (acertos na 1ª tentativa)');L.push('Aplicações: '+ev.cols.map(c=>fmtDate(c.s.ts)+' (Forma '+c.s.form+')').join(' | '));ev.rows.forEach(r=>L.push('- '+r.name+': '+r.v.map(x=>x?x.p+'%':'–').join(' | ')));}
  if(P.goals.length){L.push('');L.push('METAS INDIVIDUAIS');P.goals.forEach(g=>{const sr=goalSeries(g);L.push('- '+g.text+(g.dom?' ['+domName(g.dom)+', meta '+g.target+'%'+(sr.length?', último: '+sr[sr.length-1].p+'%':'')+']':' [acompanhamento manual]')+' - '+goalStatus(g));});}
  if(R.obs.length){L.push('');L.push('INDICATIVOS AUTOMÁTICOS');R.obs.forEach(x=>L.push('- '+x));}
  if(P.rep.by||P.rep.beh||P.rep.obs){L.push('');L.push('OBSERVAÇÕES DA PROFISSIONAL');if(P.rep.by)L.push('Profissional: '+P.rep.by);if(P.rep.beh)L.push('Comportamento: '+P.rep.beh);if(P.rep.obs)L.push('Observações: '+P.rep.obs);}
  L.push('');L.push('Registro de apoio à observação. Não substitui avaliação profissional nem fornece diagnóstico.');
  L.push('ATENÇÃO: este texto contém dados pessoais de criança (LGPD). Guarde em local protegido e compartilhe apenas com a família e com profissionais envolvidos.');
  return L.join('\n');
}
let RSEL='all';
let TSEL='';
function turmaRows(){
  const ts=turmas();if(TSEL&&ts.indexOf(TSEL)<0)TSEL='';
  const y=(()=>{try{return new Date(Date.now()-864e5).toLocaleDateString('sv-SE');}catch(e){return '';}})();
  return S.profiles.filter(p=>!TSEL||p.klass===TSEL).map(p=>{
    const rounds=Object.keys(p.rounds||{}).reduce((s,k)=>s+(p.rounds[k]||0),0);
    const st=p.streak&&(p.streak.last===today()||p.streak.last===y)?p.streak.n||0:0;
    const lastLog=p.log&&p.log.length?p.log[p.log.length-1].ts:0;
    const done=(p.sessions||[]).filter(s=>s.done);
    const ls=done[done.length-1];
    return {name:p.name,klass:p.klass||'',grade:p.grade||'',stars:p.stars||0,rounds:rounds,streak:st,
      last:lastLog?fmtDate(lastLog):'sem atividade',areas:areaRounds(p),proj:projsDone(p),nsess:done.length,lastSess:ls?fmtDate(ls.ts)+' (Forma '+ls.form+')':'nenhuma'};
  }).sort((x,z)=>x.name.localeCompare(z.name,'pt-BR'));
}
const AREA_KEYS=['letras','leitura','contas','relogio','dinheiro','formas','mente','puzzle','ingles'];
const AREA_NAME={letras:'Letras',leitura:'Leitura',contas:'Números',relogio:'Relógios',dinheiro:'Dinheiro',formas:'Cores e formas',mente:'Mente',puzzle:'Quebra-cabeças',ingles:'Inglês'};
function areaRounds(p){const o={};AREA_KEYS.forEach(k=>{o[k]=0;});Object.keys(p.rounds||{}).forEach(k=>{const a=k.split(':')[0];if(a in o)o[a]+=(+p.rounds[k]||0);});return o;}
function projsDone(p){return Object.keys(p.proj||{}).filter(k=>p.proj[k]&&p.proj[k].fin).length;}
screens.turma=m=>{
  if(!P)return go('who');
  const ts=turmas(),rows=turmaRows();
  const tot=rows.reduce((s,r)=>s+r.rounds,0),ativos=rows.filter(r=>r.last===fmtDate(Date.now())).length;
  m.innerHTML=`<div class="noprint">${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Relatório da turma</h2>
  <div class="panel"><label class="fl" for="tSel">Turma</label><select id="tSel" class="inp"><option value="">Todos os alunos</option>${ts.map(t=>`<option value="${esc(t)}"${t===TSEL?' selected':''}>${esc(t)}</option>`).join('')}</select>
  ${ts.length?'':'<p class="hint">Nenhum aluno tem turma cadastrada. Preencha o campo “Turma” em Editar aluno para separar por turma.</p>'}
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="print">Imprimir</button><button class="btn" data-act="tcsv">Baixar planilha (CSV)</button><button class="btn" data-go="escola">Painel da escola</button></div>
  <p class="hint">Imprimir e baixar funcionam quando o aplicativo está aberto no navegador. O relatório mostra nomes dos alunos: guarde e compartilhe com cuidado.</p></div></div>
  <div class="sheet"><h2>Relatório da turma</h2><p class="foot" style="margin:0">Mundo das Descobertas · ${TSEL?esc(TSEL):'todos os alunos'} · gerado em ${fmtDate(Date.now())}</p>
  <div class="meta"><div><b>Alunos:</b> ${rows.length}</div><div><b>Rodadas completas (total):</b> ${tot}</div><div><b>Com atividade hoje:</b> ${ativos}</div></div>
  <div class="tw"><table><thead><tr><th>Aluno</th><th>Turma</th><th>Ano</th><th>Estrelas</th><th>Rodadas</th><th>Dias seguidos</th><th>Última atividade</th><th>Avaliações guiadas</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.klass)||'—'}</td><td>${esc(r.grade)||'—'}</td><td>${r.stars}</td><td>${r.rounds}</td><td>${r.streak}</td><td>${esc(r.last)}</td><td>${r.nsess?r.nsess+', última em '+esc(r.lastSess):'nenhuma'}</td></tr>`).join('')||'<tr><td colspan="8">Nenhum aluno.</td></tr>'}</tbody></table></div>
  <h3>Rodadas completas por área</h3><div class="tw"><table><thead><tr><th>Aluno</th>${AREA_KEYS.map(k=>`<th>${AREA_NAME[k]}</th>`).join('')}<th>Projetos concluídos</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.name)}</td>${AREA_KEYS.map(k=>`<td>${r.areas[k]}</td>`).join('')}<td>${r.proj}</td></tr>`).join('')||'<tr><td colspan="11">Nenhum aluno.</td></tr>'}</tbody></table></div>
  <p class="foot">Dados registrados neste aparelho. Este quadro mostra uso e participação; não substitui a avaliação individual nem tem valor de diagnóstico.</p></div>`;
  $('#tSel',m).onchange=e=>{TSEL=e.target.value;render();};
};
actions.tcsv=()=>{
  const rows=[['aluno','turma','ano','estrelas','rodadas_completas','dias_seguidos','ultima_atividade','avaliacoes_guiadas','ultima_avaliacao'].concat(AREA_KEYS.map(k=>'rodadas_'+AREA_NAME[k].toLowerCase().replace(/\W+/g,'_')),['projetos_concluidos'])];
  turmaRows().forEach(r=>rows.push([r.name,r.klass,r.grade,r.stars,r.rounds,r.streak,r.last,r.nsess,r.nsess?r.lastSess:''].concat(AREA_KEYS.map(k=>r.areas[k]),[r.proj])));
  const csv='﻿'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\r\n');
  try{const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),x=document.createElement('a');x.href=URL.createObjectURL(b);x.download='turma-'+(TSEL||'todos').replace(/\W+/g,'-')+'.csv';document.body.appendChild(x);x.click();x.remove();}catch(e){}
};
screens.report=(m,arg)=>{
  if(!P)return go('who');
  const sel=repSel(arg);RSEL=sel;
  const R=buildReport(sel);
  const ss=P.sessions.filter(s=>P.log.some(e=>e.sid===s.id)).slice().reverse();
  const opts=ss.map(s=>`<option value="${s.id}"${s.id===sel?' selected':''}>Avaliação guiada de ${fmtDate(s.ts)} (Forma ${s.form})${s.done?'':', parcial'}</option>`).join('')
    +`<option value="free"${sel==='free'?' selected':''}>Só a prática livre</option><option value="all"${sel==='all'?' selected':''}>Todos os registros</option>`;
  m.innerHTML=`<div class="noprint">${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Relatório de ${esc(P.name)}</h2>
  <div class="panel"><label class="fl" for="repSel">Quais registros incluir</label><select id="repSel" class="inp">${opts}</select>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="print">Imprimir</button><button class="btn" data-act="copy">Copiar texto</button><button class="btn" data-act="csv">Baixar planilha (CSV)</button></div>
  <p class="hint">Imprimir e baixar funcionam quando o aplicativo está aberto no navegador. Se algum botão não responder neste aparelho, use “Copiar texto”.</p>
  <textarea id="copyBox" class="inp" rows="8" readonly hidden aria-label="Texto do relatório"></textarea></div></div>${sheetHTML(R)}`;
  $('#repSel',m).onchange=e=>go('report',{sel:e.target.value},{replace:true});
  [['by','rp-by','pn-by'],['beh','rp-beh','pn-beh'],['obs','rp-obs','pn-obs']].forEach(a=>{
    const el=$('#'+a[1],m),pn=$('#'+a[2],m);
    el.oninput=()=>{P.rep[a[0]]=el.value;pn.textContent=el.value;save();};
  });
};
actions.print=()=>{try{window.print();}catch(e){}};
actions.copy=()=>{
  const t=reportText(buildReport(RSEL)),box=$('#copyBox');
  const fb=()=>{box.hidden=false;box.value=t;box.focus();box.select();};
  try{navigator.clipboard.writeText(t).then(()=>{const b=$('[data-act="copy"]');if(b)b.textContent='Copiado!';},fb);}catch(e){fb();}
};
actions.csv=()=>{
  const rows=[['data_hora','aplicacao','forma','modulo','atividade','area','item','resposta_esperada','acertou_1a_tentativa','tentativas','tempo_ms','usos_ouvir','apoio_0sozinha_1dica_2ajuda','respostas_erradas','pecas','trocas','trocas_minimas']];
  selEntries(RSEL).forEach(e=>{
    const s=P.sessions.find(x=>x.id===e.sid);
    rows.push([new Date(e.ts).toLocaleString('pt-BR'),s?fmtDate(s.ts):'pratica livre',s?s.form:'',e.mod,e.act,e.dom,e.lab,e.ans,
      isItem(e)?(e.ok1?'sim':'nao'):'',e.tries,e.ms,e.listens,e.sup==null?'':e.sup,(e.err||[]).join(' | '),e.pieces||'',e.moves==null?'':e.moves,e.minMoves==null?'':e.minMoves]);
  });
  const csv='﻿'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\r\n');
  try{
    const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download='registro-'+P.name.replace(/\W+/g,'-')+'.csv';
    document.body.appendChild(a);a.click();a.remove();
  }catch(e){}
};


/* ========== área dos adultos ========== */
function applyPrefs(){
  const c=document.body.classList;
  c.toggle('upper',!!S.upper);c.toggle('big',!!S.big);c.toggle('legible',!!S.legible);
  c.toggle('no-anim',!S.anim);c.toggle('no-masc',!S.masc);c.toggle('no-dots',!S.dots);
}
const PT=(k,label)=>`<button data-act="pref" data-k="${k}" aria-pressed="${!!S[k]}">${label}</button>`;
const PO=(k,v,label)=>`<button data-act="setpref" data-k="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${JSON.stringify(S[k])===JSON.stringify(v)}">${label}</button>`;
function voiceOpts(lang,k){
  const cur=S[k]||'',lst=voiceList(lang);
  return '<option value="">Automática (a melhor voz do aparelho)</option>'+lst.map(v=>`<option value="${esc(v.name)}"${v.name===cur?' selected':''}>${esc(v.name)} (${esc(v.lang)})${isNeural(v)?' ★':''}</option>`).join('');
}
screens.parents=m=>{
  if(!P)return go('who');
  const pt=voices.filter(v=>/^pt/i.test(v.lang)).length,en=voices.filter(v=>/^en/i.test(v.lang)).length;
  const ns=P.sessions.filter(s=>P.log.some(e=>e.sid===s.id)).length;
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Área dos adultos</h2><p class="msub">Avaliação, relatório e ajustes de ${esc(P.name)}. Cada aluno tem as próprias configurações, salvas neste aparelho.</p>${updBarHTML()}
  <div class="panel"><h3>Avaliação e relatório</h3><p>Para avaliar outra criança, use “Trocar aluno” na tela inicial.</p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-go="aval">Iniciar avaliação guiada${proLock()}</button><button class="btn" data-go="report">Ver e imprimir relatório</button><button class="btn" data-go="metas">Metas</button><button class="btn" data-go="turma">Relatório da turma${proLock()}</button><button class="btn" data-go="painel">Painel de alunos${proLock()}</button><button class="btn" data-go="escola">Painel da escola${proLock()}</button></div>
  <p>${P.log.length} respostas registradas, ${ns} ${ns===1?'avaliação guiada':'avaliações guiadas'}.</p></div>
  ${licPanelHTML()}
  <div class="panel"><h3>Alunos</h3>
  ${S.profiles.map(p=>`<div class="rowline"><span><b>${esc(p.name)}</b>${p.klass?' · '+esc(p.klass):''}${p.id===P.id?' (atual)':''}</span><button class="chip" data-go="pform" data-arg="${esc(JSON.stringify({id:p.id}))}">Editar</button></div>`).join('')}
  <div class="row"><button class="btn" data-go="pform">Cadastrar novo aluno</button></div></div>

  <details class="panel"><summary><h3>Senha dos adultos (PIN)</h3></summary><div id="pinBox"></div></details>

  <details class="panel"><summary><h3>Privacidade e dados</h3></summary>
  <p>Os dados ficam só neste aparelho. Leia como eles são tratados e saiba como apagá-los.</p>
  <div class="row" style="margin-top:0"><button class="btn" data-go="privacy" data-arg='{"from":"parents"}'>Privacidade e termos de uso</button></div>
  <button class="btn" data-act="wipeAsk" id="wipeAsk">Apagar todos os dados deste aparelho</button>
  <div id="wipeBox" hidden><p class="warn">Isso apaga todos os alunos, o progresso, os relatórios, o PIN e o aceite do aviso inicial deste aparelho. Não dá para desfazer. Antes, salve uma cópia de segurança se quiser guardar algo.</p><div class="row"><button class="btn" data-act="wipeYes">Sim, apagar tudo</button><button class="btn" data-act="wipeNo">Cancelar</button></div></div></details>

  <details class="panel"><summary><h3>Cópia de segurança</h3></summary>
  <p>Salve um arquivo com todos os alunos, progresso, relatórios e configurações deste aparelho. O arquivo tem dados pessoais de criança: guarde em local protegido e não compartilhe em grupos. O PIN não entra no arquivo. Para trocar de celular ou recuperar dados, use “Restaurar”.</p>
  <div class="row" style="margin-top:0"><button class="btn primary" data-act="bkExport">Salvar cópia de segurança</button><label class="btn" for="bkFile" style="cursor:pointer">Restaurar de um arquivo</label><input type="file" id="bkFile" accept=".json,application/json" hidden></div>
  <p id="bkLast">${esc(bkLastText())}</p><p id="bkMsg" role="status" aria-live="polite"></p><div id="bkPlan"></div>
  <p>Ao restaurar, aparece uma prévia. Nada é apagado: alunos novos são adicionados e, para quem já existe aqui, fica a versão com atividade mais recente.</p></details>

  <details class="panel" open><summary><h3>Conforto sensorial</h3></summary>
  <p>Escolha o que fica ligado para esta criança. Tudo é opcional.</p>
  <div class="row" style="margin-top:0"><button class="btn" data-act="calmOn">Modo calmo (sem sons, confete, animações e fundo)</button><button class="btn" data-act="defaults">Restaurar padrão</button></div>
  <div class="seg">${PT('fx','Sons de efeito')}${PT('conf','Confete')}${PT('anim','Animações')}${PT('masc','Mascote')}${PT('dots','Fundo com bolinhas')}</div>
  <label class="fl" for="vol">Volume dos sons e da voz</label><input type="range" id="vol" min="0" max="1" step="0.1" value="${S.vol}" aria-label="Volume">
  <label class="fl" for="rate">Velocidade da voz</label><input type="range" id="rate" min="0.6" max="1.1" step="0.05" value="${S.rate}" aria-label="Velocidade da voz"><p id="rateV">Velocidade: ${Number(S.rate).toFixed(2)}x. Mais devagar costuma ajudar a acompanhar.</p>
  <div class="seg">${PT('vrec','Voz gravada')}</div><p class="hint">Ligada: o app usa uma voz gravada (igual em todos os aparelhos) e, quando a frase não está gravada, a voz do aparelho. Desligada: só a voz do aparelho. Escolher uma voz abaixo também usa a voz do aparelho.</p>
  <label class="fl" for="vpt">Voz em português</label><select id="vpt" class="inp" aria-label="Voz em português">${voiceOpts('pt-BR','vPt')}</select>
  <label class="fl" for="ven">Voz em inglês</label><select id="ven" class="inp" aria-label="Voz em inglês">${voiceOpts('en-US','vEn')}</select>
  <div class="row" style="margin-top:0"><button class="btn" data-act="testpt">${ICON.speaker}<span>Testar em português</span></button><button class="btn" data-act="testen">${ICON.speaker}<span>Testar em inglês</span></button></div>
  <p>${hasTTS?`Vozes encontradas neste aparelho: ${pt} em português, ${en} em inglês.${pt===0?' Nenhuma voz em português do Brasil foi encontrada. Instale uma nas configurações de voz do aparelho.':''}`:'Este navegador não tem voz de leitura. Use o Chrome, Edge ou Safari atualizados.'}</p>
  <h3>Leitura e letras</h3><div class="seg">${PO('auto','listen','Voz só nas atividades de ouvir')}${PO('auto','all','Voz em todas as atividades')}</div>
  <div class="seg">${PO('upper',true,'MAIÚSCULAS')}${PO('upper',false,'minúsculas')}${PT('big','Tudo maior')}${PT('legible','Letra de fácil leitura')}</div>
  </details>

  <details class="panel"><summary><h3>Pausa e rotina visual</h3></summary>
  <div class="seg">${PT('pausebtn','Botão de pausa sempre visível')}</div>
  <p>Duração da contagem na tela de pausa. A criança pode voltar quando quiser; a contagem é só uma barra, sem alarme.</p>
  <div class="seg">${PO('pauseSec',0,'Sem contagem')}${PO('pauseSec',60,'1 min')}${PO('pauseSec',120,'2 min')}${PO('pauseSec',300,'5 min')}</div>
  <h3>Rotina de hoje (primeiro, depois)</h3>
  <p>Toque nas etapas na ordem em que devem acontecer. Elas aparecem na tela inicial com “Agora” e “Depois”.</p>
  <div class="seg">${Object.keys(ROUTINE_STEPS).map(k=>{const i=P.routine.indexOf(k);return `<button data-act="rt" data-k="${k}" data-l="${esc(ROUTINE_STEPS[k][1])}" aria-pressed="${i>=0}">${i>=0?(i+1)+'. ':''}${esc(ROUTINE_STEPS[k][1])}</button>`;}).join('')}</div>
  <div class="row" style="margin-top:0"><button class="btn" data-act="rtClear">Limpar rotina</button></div>
  </details>

  <details class="panel"><summary><h3>Interesses e reforço</h3></summary>
  <p>O interesse da criança aparece nas contas, nas palavras para ler, na memória e nos padrões. Na avaliação guiada os itens continuam sempre os mesmos.</p>
  <div class="seg">${INTERESTS.map(i=>PO('interest',i[0],i[2]+' '+i[1])).join('')}</div>
  <h3>Como celebrar os acertos</h3>
  <div class="seg">${PO('reinf','stars','Estrelas e confete')}${PO('reinf','tokens','Quadro de fichas')}${PO('reinf','none','Sem reforço visual')}</div>
  <p>No quadro de fichas, cada acerto de primeira vale uma ficha (a figura do interesse da criança). Ao completar, aparece a recompensa combinada.</p>
  <label class="fl" for="goalT">Fichas para completar o quadro</label>
  <div class="seg" id="goalT">${[3,5,8,10].map(n=>PO('goalTokens',n,String(n))).join('')}</div>
  <label class="fl" for="rw-text">Recompensa combinada</label>
  <input id="rw-text" class="inp" maxlength="60" value="${esc(S.reward)}">
  <div class="row" style="margin-top:0"><button class="btn" data-act="tokReset">Zerar fichas de agora</button></div>
  </details>

  <details class="panel"><summary><h3>Apoio do adulto e atividades</h3></summary>
  <p>No modo mediado aparecem, em cada pergunta, os botões “Sozinha(o)”, “Com dica” e “Com ajuda”. O nível escolhido entra no relatório.</p>
  <div class="seg">${PT('mediated','Modo mediado')}${PT('fewOpts','Menos opções (2 por pergunta)')}</div>
  <p>“Menos opções” vale só para a prática livre. Na avaliação guiada as perguntas não mudam.</p>
  </details>


  <details class="panel"><summary><h3>Tema deste aluno</h3></summary><div class="seg">
  <button data-act="skin" data-v="mundo" aria-pressed="${P.skin==='mundo'}">Mundo das Descobertas</button>
  <button data-act="skin" data-v="algodao" aria-pressed="${P.skin==='algodao'}">Algodão-doce</button>
  <button data-act="skin" data-v="aventura" aria-pressed="${P.skin==='aventura'}">Aventura</button></div></details>

  <details class="panel"><summary><h3>Zerar estrelas</h3></summary><p>Apaga as estrelas e as rodadas de ${esc(P.name)}. O histórico de respostas e os relatórios continuam.</p>
  <button class="btn" data-act="resetAsk" id="resetAsk">Zerar estrelas</button>
  <div id="resetBox" hidden><p class="warn">Tem certeza? Isso apaga todas as estrelas.</p><div class="row"><button class="btn" data-act="resetYes">Sim, zerar</button><button class="btn" data-act="resetNo">Cancelar</button></div></div></details>`;
  if(!(PINMODE==='code'&&RECOV))PINMODE='idle';
  renderPinBox();
  $('#rate',m).oninput=e=>{S.rate=+e.target.value;save();$('#rateV',m).textContent='Velocidade: '+S.rate.toFixed(2)+'x. Mais devagar costuma ajudar a acompanhar.';};
  if($('#vpt',m))$('#vpt',m).onchange=e=>{S.vPt=e.target.value;save();say([{t:'Oi! Nós somos a Lia e o Léo. Vamos estudar juntos?'}]);};
  if($('#ven',m))$('#ven',m).onchange=e=>{S.vEn=e.target.value;save();say([{t:'Hello! Let us learn together.',lang:'en-US'}]);};
  $('#vol',m).oninput=e=>{S.vol=+e.target.value;save();};
  $('#rw-text',m).oninput=e=>{S.reward=e.target.value;save();};
};
function syncAdult(){
  $$('[data-act="pref"]').forEach(b=>b.setAttribute('aria-pressed',String(!!S[b.dataset.k])));
  $$('[data-act="setpref"]').forEach(b=>b.setAttribute('aria-pressed',String(JSON.stringify(S[b.dataset.k])===b.dataset.v)));
  $$('[data-act="rt"]').forEach(b=>{const i=P.routine.indexOf(b.dataset.k);b.setAttribute('aria-pressed',String(i>=0));b.textContent=(i>=0?(i+1)+'. ':'')+b.dataset.l;});
  $$('[data-act="skin"]').forEach(b=>b.setAttribute('aria-pressed',String(P.skin===b.dataset.v)));
  const v=$('#vol');if(v)v.value=S.vol;
}
actions.pref=b=>{const k=b.dataset.k;S[k]=!S[k];save();applyPrefs();syncAdult();};
actions.setpref=b=>{S[b.dataset.k]=JSON.parse(b.dataset.v);save();applyPrefs();syncAdult();};
actions.calmOn=()=>{S.calm=true;save();applyPrefs();syncAdult();};
actions.defaults=()=>{['fx','conf','anim','masc','dots','vol'].forEach(k=>{S[k]=DEFAULT_PREFS[k];});save();applyPrefs();syncAdult();};
actions.rt=b=>{const k=b.dataset.k,i=P.routine.indexOf(k);if(i>=0)P.routine.splice(i,1);else if(P.routine.length<6)P.routine.push(k);save();syncAdult();};
actions.rtClear=()=>{P.routine=[];save();syncAdult();};
actions.tokReset=()=>{P.tokens.n=0;save();};
actions.sound=()=>{S.sound=!S.sound;save();if(!S.sound)stopSpeech();const h=$('.top');if(h)h.outerHTML=headerHTML();};
actions.testpt=()=>say({t:'Olá! Eu sou a voz do aplicativo. Vamos aprender juntos?'});
actions.testen=()=>say({t:'Hello! Let us learn together.',lang:'en-US'});
actions.resetAsk=b=>{b.hidden=true;$('#resetBox').hidden=false;};
actions.resetNo=()=>{$('#resetAsk').hidden=false;$('#resetBox').hidden=true;};
actions.resetYes=()=>{if(P){P.stars=0;P.rounds={};P.day={d:'',m:{}};P.tokens={n:0};save();}go('home',undefined,{replace:true});};
actions.pause=()=>startPause();
actions.step=b=>{
  const k=b.dataset.k;
  if(MODS[k]){go('menu',k);return;}
  if(k==='pausa')startPause(()=>rdone('pausa'));else startBreak(()=>rdone('brincar'));
};

/* ========== metas individuais ========== */
screens.metas=m=>{
  if(!P)return go('who');
  const stat=g=>goalStatus(g);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Metas de ${esc(P.name)}</h2>
  <p class="msub">Metas individuais que entram no relatório (por exemplo, as do PEI ou do plano de acompanhamento). Quando a meta está ligada a uma área do app, o progresso é calculado pelas avaliações guiadas.</p>
  <div class="panel"><h3>Nova meta</h3>
  <label class="fl" for="g-text">Descrição</label><input id="g-text" class="inp" maxlength="120" placeholder="Ex.: Reconhecer todas as letras do alfabeto">
  <label class="fl" for="g-dom">Área do app ligada à meta</label>
  <select id="g-dom" class="inp"><option value="">Sem ligação (acompanho à mão)</option>${DOMS.filter(d=>d[0]!=='ing').map(d=>`<option value="${d[0]}">${esc(d[1])}</option>`).join('')}</select>
  <label class="fl" for="g-tg">Meta de acertos sozinha(o) na 1ª tentativa</label>
  <select id="g-tg" class="inp"><option value="60">60%</option><option value="80" selected>80%</option><option value="100">100%</option></select>
  <p class="warn" id="g-err" hidden>Escreva a descrição da meta.</p>
  <div class="row"><button class="btn primary" data-act="gadd" style="--c:var(--c-letras)">Adicionar meta</button></div></div>
  <div class="panel"><h3>Metas cadastradas</h3>
  ${P.goals.length?P.goals.map(g=>`<div class="goal"><div><b>${esc(g.text)}</b><small>${g.dom?esc(domName(g.dom))+' · meta '+g.target+'%':'Acompanhamento manual'} · ${esc(stat(g))}</small></div>
    ${g.dom?'':`<select class="inp gst" data-id="${esc(g.id)}" aria-label="Situação da meta"><option value="iniciar"${g.status==='iniciar'||!g.status?' selected':''}>Não iniciada</option><option value="andamento"${g.status==='andamento'?' selected':''}>Em andamento</option><option value="atingida"${g.status==='atingida'?' selected':''}>Atingida</option></select>`}
    <button class="chip" data-act="gdel" data-id="${esc(g.id)}">Remover</button></div>`).join(''):'<p>Nenhuma meta cadastrada ainda.</p>'}</div>`;
  $$('.gst',m).forEach(s=>s.onchange=()=>{const g=P.goals.find(x=>x.id===s.dataset.id);if(g){g.status=s.value;save();}});
};
actions.gadd=()=>{
  const t=$('#g-text').value.trim();
  if(!t){$('#g-err').hidden=false;$('#g-text').focus();return;}
  P.goals.push({id:'g'+Date.now().toString(36),text:t,dom:$('#g-dom').value,target:+$('#g-tg').value,status:'iniciar',created:Date.now()});
  save();screens.metas($('#main'));
};
actions.gdel=b=>{P.goals=P.goals.filter(g=>g.id!==b.dataset.id);save();screens.metas($('#main'));};


/* --- tema --- */
function applySkin(){document.documentElement.setAttribute('data-skin',normSkin(S.skin));document.body.classList.toggle('mundo',normSkin(S.skin)==='mundo');}
screens.skin=m=>{
  m.innerHTML=`<section class="hero"><h1>Quem vai estudar?</h1><p>Escolha o tema. Dá para trocar quando quiser.</p></section>
  <div class="skins">
<button class="skincard" data-act="skin" data-v="mundo" style="background:linear-gradient(160deg,#8EC9FF,#3F86F0);color:#0F1F66"><span class="sk-emo" aria-hidden="true">👧👦🌎</span><b>Mundo das Descobertas</b><small>Céu azul com a Lia e o Léo</small></button>
    <button class="skincard" data-act="skin" data-v="algodao" style="background:linear-gradient(135deg,#FFD3E8,#FF9CC9);color:#5A1F42"><span class="sk-emo" aria-hidden="true">🎀🍭🦄</span><b>Algodão-doce</b><small>Tudo em tons de rosa</small></button>
  <button class="skincard" data-act="skin" data-v="aventura" style="background:linear-gradient(135deg,#1B3A6B,#0B7285);color:#FFFFFF"><span class="sk-emo" aria-hidden="true">🦖🚀⚽</span><b>Aventura</b><small>Azul, verde e laranja</small></button>
  </div>`;
};
actions.skin=b=>{S.skin=normSkin(b.dataset.v);save();applySkin();sceneIdx=0;sfx.ok();if(view.name==='parents')syncAdult();else go('home',undefined,{replace:true});};
actions.skinpick=()=>go('skin');

/* ========== privacidade (v22) e PIN dos adultos (v23) ========== */
const SHA_K=[],SHA_H=[];
(function(){
  const pr=[];for(let n=2;pr.length<64;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d===0){ok=false;break;}if(ok)pr.push(n);}
  const fr=x=>Math.floor((x-Math.floor(x))*4294967296);
  pr.forEach(p=>SHA_K.push(fr(Math.pow(p,1/3))|0));
  pr.slice(0,8).forEach(p=>SHA_H.push(fr(Math.sqrt(p))|0));
})();
function utf8Bytes(s){
  const o=[];
  for(let i=0;i<s.length;i++){
    let c=s.charCodeAt(i);
    if(c>=0xd800&&c<0xdc00&&i+1<s.length)c=0x10000+((c-0xd800)<<10)+(s.charCodeAt(++i)-0xdc00);
    if(c<128)o.push(c);else if(c<2048)o.push(192|c>>6,128|c&63);
    else if(c<65536)o.push(224|c>>12,128|c>>6&63,128|c&63);
    else o.push(240|c>>18,128|c>>12&63,128|c>>6&63,128|c&63);
  }
  return o;
}
function sha256(str){
  const m=utf8Bytes(str),l=m.length;
  m.push(0x80);while(m.length%64!==56)m.push(0);
  const hi=Math.floor(l*8/4294967296),lo=(l*8)>>>0;
  m.push(hi>>>24&255,hi>>>16&255,hi>>>8&255,hi&255,lo>>>24&255,lo>>>16&255,lo>>>8&255,lo&255);
  let h=SHA_H.slice();const w=new Array(64);
  for(let o=0;o<m.length;o+=64){
    for(let i=0;i<16;i++)w[i]=(m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3])|0;
    for(let i=16;i<64;i++){
      const a=w[i-15],b=w[i-2];
      const s0=(a>>>7|a<<25)^(a>>>18|a<<14)^(a>>>3),s1=(b>>>17|b<<15)^(b>>>19|b<<13)^(b>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)|0;
    }
    let a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],k=h[7];
    for(let i=0;i<64;i++){
      const e1=(e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7),ch=(e&f)^(~e&g),t1=(k+e1+ch+SHA_K[i]+w[i])|0;
      const a1=(a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10),mj=(a&b)^(a&c)^(b&c),t2=(a1+mj)|0;
      k=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    h=[h[0]+a|0,h[1]+b|0,h[2]+c|0,h[3]+d|0,h[4]+e|0,h[5]+f|0,h[6]+g|0,h[7]+k|0];
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
function randBytes(n){
  const a=new Uint8Array(n);
  try{crypto.getRandomValues(a);}catch(e){for(let i=0;i<n;i++)a[i]=Math.floor(Math.random()*256);}
  return a;
}
const randHex=n=>Array.prototype.map.call(randBytes(n),x=>x.toString(16).padStart(2,'0')).join('');
function hashPin(pin,salt){
  let h=sha256(salt+':'+pin);
  for(let i=0;i<1000;i++)h=sha256(h+salt+pin);
  return h;
}
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function genCode(){
  const b=randBytes(12);let s='';
  for(let i=0;i<12;i++){s+=CODE_CH[b[i]%CODE_CH.length];if(i%4===3&&i<11)s+='-';}
  return s;
}
const normCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const pinOk=v=>/^\d{4,6}$/.test(v);
const checkPin=v=>!!(S.pin&&pinOk(v)&&hashPin(v,S.pin.s)===S.pin.h);
const checkCode=c=>!!(S.pin&&S.pin.rh&&normCode(c).length===12&&hashPin(normCode(c),S.pin.rs)===S.pin.rh);
function setPin(pin){
  const code=genCode(),s=randHex(16),rs=randHex(16);
  S.pin={s:s,h:hashPin(pin,s),rs:rs,rh:hashPin(normCode(code),rs)};
  save();return code;
}
function newCode(){
  const code=genCode(),rs=randHex(16);
  S.pin.rs=rs;S.pin.rh=hashPin(normCode(code),rs);save();return code;
}

/* bloqueio das telas de adultos */
const ADULT_V=['parents','report','metas','aval','avalrun','pform','turma','escola','avresume'];
const NEUTRAL_V=['pin','privacy','intro'];
const PIN_IDLE_MS=10*60*1000,PIN_LOCK_MS=30000,PIN_MAX=5;
let UNLOCK=false,ULAST=0,PIN_DEST=null,PINMODE='idle',PINNOTE='',PIN_TIMER=null;
function adultOk(){return UNLOCK&&(view.name==='avalrun'||Date.now()-ULAST<PIN_IDLE_MS);}
function gateAdult(){
  if(NEUTRAL_V.indexOf(view.name)>=0)return;
  if(ADULT_V.indexOf(view.name)<0){UNLOCK=false;return;}
  if(!S.pin)return;
  if(adultOk()){ULAST=Date.now();return;}
  PIN_DEST={name:view.name,arg:view.arg};
  view={name:'pin'};
}
const pinFail=()=>S.pinFail||(S.pinFail={n:0,until:0});
const lockLeft=()=>Math.max(0,Math.ceil((((S.pinFail&&S.pinFail.until)||0)-Date.now())/1000));
function pinUnlocked(){
  UNLOCK=true;ULAST=Date.now();
  const f=pinFail();f.n=0;f.until=0;save();
  const d=PIN_DEST||{name:'parents'};PIN_DEST=null;
  go(d.name,d.arg,{replace:true});
}
function pinMsg(t,bad){const e=$('#pin-err');if(!e)return;e.textContent=t;e.hidden=!t;e.classList.toggle('warn',!!bad);}
function pinTick(){
  clearTimeout(PIN_TIMER);
  const e=$('#pin-err');if(!e||view.name!=='pin')return;
  const s=lockLeft();
  $$('[data-act="pinGo"],[data-act="pinRecover"]').forEach(b=>{b.disabled=s>0;});
  if(s>0){pinMsg('Muitas tentativas erradas. Espere '+s+' segundo'+(s===1?'':'s')+' para tentar de novo.',true);PIN_TIMER=setTimeout(pinTick,1000);}
  else if(e.dataset.lock){delete e.dataset.lock;pinMsg('');}
}
function pinWrong(what){
  const f=pinFail();f.n++;
  if(f.n>=PIN_MAX){f.n=0;f.until=Date.now()+PIN_LOCK_MS;save();const e=$('#pin-err');if(e)e.dataset.lock='1';pinTick();return;}
  save();pinMsg(what+' incorreto. Restam '+(PIN_MAX-f.n)+' tentativa'+(PIN_MAX-f.n===1?'':'s')+' antes de esperar.',true);
}
screens.pin=m=>{
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Área dos adultos</h2><p class="msub">Digite a senha dos adultos (PIN) para continuar.</p>
  <div class="panel"><label class="fl" for="pin-in">PIN</label>
  <input id="pin-in" class="inp pinin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off">
  <p class="warn" id="pin-err" role="alert" hidden></p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="pinGo">Entrar</button><button class="btn" data-act="pinForgot">Esqueci o PIN</button></div>
  <div id="pin-rec" hidden><p class="hint">Digite o código de recuperação que apareceu quando o PIN foi criado. Ao usar o código, o PIN é removido e você pode criar outro.</p>
  <label class="fl" for="rec-in">Código de recuperação</label><input id="rec-in" class="inp" maxlength="14" autocomplete="off" placeholder="XXXX-XXXX-XXXX" autocapitalize="characters">
  <div class="row"><button class="btn" data-act="pinRecover">Usar código e remover o PIN</button></div></div></div>`;
  $('#pin-in',m).addEventListener('keydown',e=>{if(e.key==='Enter')actions.pinGo();});
  $('#rec-in',m).addEventListener('keydown',e=>{if(e.key==='Enter')actions.pinRecover();});
  pinTick();
};
actions.pinGo=()=>{
  if(lockLeft()>0)return pinTick();
  const v=$('#pin-in').value;
  if(checkPin(v))pinUnlocked();else{$('#pin-in').value='';pinWrong('PIN');}
};
actions.pinForgot=()=>{$('#pin-rec').hidden=false;$('#rec-in').focus();};
actions.pinRecover=()=>{
  if(lockLeft()>0)return pinTick();
  if(checkCode($('#rec-in').value)){S.pin=null;PINNOTE='O PIN foi removido pelo código de recuperação. Crie um novo PIN abaixo.';pinUnlocked();}
  else pinWrong('Código');
};

/* painel do PIN na área dos adultos */
function pinField(id,label){return `<label class="fl" for="${id}">${label}</label><input id="${id}" class="inp pinin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off">`;}
let RECOV='';
function renderPinBox(){
  const b=$('#pinBox');if(!b)return;
  const has=!!S.pin,note=PINNOTE?`<p class="hint" role="status">${esc(PINNOTE)}</p>`:'';PINNOTE='';
  const btns=(ok,okLabel)=>`<div class="row" style="margin-top:0"><button class="btn primary" data-act="pinSubmit" style="--c:var(--c-letras)">${okLabel}</button><button class="btn" data-act="pinMode" data-m="idle">Cancelar</button></div>`;
  let h='';
  if(PINMODE==='code'){
    h=`<p><b>Anote este código de recuperação agora.</b> Ele aparece só desta vez. Se esquecer o PIN, é com ele que você entra de novo.</p>
    <p class="reccode" id="recShown">${esc(RECOV)}</p><p class="hint">Guarde em papel ou em local seguro, longe da criança.</p>
    <div class="row" style="margin-top:0"><button class="btn primary" data-act="pinDone" style="--c:var(--c-letras)">Anotei o código</button></div>`;
  }else if(PINMODE==='create'){
    h=`<p>Escolha de 4 a 6 números. O aplicativo vai pedir o PIN para abrir a área dos adultos.</p>${pinField('pin-a','Novo PIN')}${pinField('pin-b','Repita o PIN')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Criar PIN')}`;
  }else if(PINMODE==='change'){
    h=`${pinField('pin-c','PIN atual')}${pinField('pin-a','Novo PIN (4 a 6 números)')}${pinField('pin-b','Repita o novo PIN')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Alterar PIN')}`;
  }else if(PINMODE==='newcode'){
    h=`<p>Gera um código novo. O código antigo deixa de valer.</p>${pinField('pin-c','PIN atual')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Gerar novo código')}`;
  }else if(PINMODE==='remove'){
    h=`<p>Sem PIN, qualquer pessoa que usar o aparelho abre a área dos adultos.</p>${pinField('pin-c','PIN atual')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Remover o PIN')}`;
  }else{
    h=has?`<p>O PIN está <b>ativo</b>. A área dos adultos, o relatório, as metas, a avaliação guiada e o cadastro de alunos pedem o PIN.</p>
    <div class="row" style="margin-top:0"><button class="btn" data-act="pinMode" data-m="change">Alterar PIN</button><button class="btn" data-act="pinMode" data-m="newcode">Novo código de recuperação</button><button class="btn" data-act="pinMode" data-m="remove">Remover PIN</button></div>`
    :`<p>Ainda não há PIN. Com um PIN de 4 a 6 números, a criança não consegue abrir sozinha a área dos adultos, o relatório e a avaliação.</p>
    <div class="row" style="margin-top:0"><button class="btn primary" data-act="pinMode" data-m="create" style="--c:var(--c-letras)">Criar PIN</button></div>`;
  }
  b.innerHTML=note+h;
}
actions.pinMode=b=>{PINMODE=b.dataset.m;renderPinBox();const f=$('#pin-c')||$('#pin-a');if(f)f.focus();};
actions.pinDone=()=>{RECOV='';PINMODE='idle';renderPinBox();};
function pinBoxErr(t){const e=$('#pinBoxErr');if(e){e.textContent=t;e.hidden=false;}}
actions.pinSubmit=()=>{
  const g=id=>{const e=$('#'+id);return e?e.value:'';};
  const mode=PINMODE;
  if(mode==='create'||mode==='change'){
    if(mode==='change'&&!checkPin(g('pin-c')))return pinBoxErr('O PIN atual não confere.');
    if(!pinOk(g('pin-a')))return pinBoxErr('O novo PIN deve ter de 4 a 6 números, sem letras.');
    if(g('pin-a')!==g('pin-b'))return pinBoxErr('Os dois PINs não são iguais.');
    const code=setPin(g('pin-a'));UNLOCK=true;ULAST=Date.now();RECOV=code;PINMODE='code';renderPinBox();
  }else if(mode==='newcode'){
    if(!checkPin(g('pin-c')))return pinBoxErr('O PIN atual não confere.');
    RECOV=newCode();PINMODE='code';renderPinBox();
  }else if(mode==='remove'){
    if(!checkPin(g('pin-c')))return pinBoxErr('O PIN atual não confere.');
    S.pin=null;save();PINMODE='idle';PINNOTE='O PIN foi removido.';renderPinBox();
  }
};

/* apagar tudo */
let WIPED=false;
actions.wipeAsk=b=>{b.hidden=true;$('#wipeBox').hidden=false;};
actions.wipeNo=()=>{$('#wipeAsk').hidden=false;$('#wipeBox').hidden=true;};
actions.wipeYes=()=>{
  WIPED=true;
  try{localStorage.removeItem(KEY);}catch(e){}
  try{location.reload();}catch(e){}
};

/* aviso inicial e tela de privacidade */
screens.intro=m=>{
  if(S.privOk===PRIV_V)return go(P?'home':'who',undefined,{replace:true});
  m.innerHTML=`<section class="hero2"><div>${mascot('cheer')}</div><div class="bubble"><h1>Antes de começar</h1><p>Este aviso é para um adulto ler.</p></div></section>
  <div class="panel"><h2>O que você precisa saber</h2><ul class="plist">
    <li>O aplicativo é para crianças de 4 a 12 anos e deve ser usado com o conhecimento de um adulto responsável.</li>
    <li>Ele guarda o nome ou apelido da criança, as respostas, o progresso e as configurações. Também pode guardar data de nascimento, ano escolar e anotações, se você preencher.</li>
    <li>Os dados dos alunos ficam <b>somente neste aparelho</b>. Não há conta nem anúncios. Se você ativar a versão completa, só o <b>e-mail da compra</b> é enviado, para conferir o pagamento.</li>
    <li>Quem disponibiliza o aplicativo pode contar as visitas de forma anônima (sem cookies e sem identificar a criança), só para saber quantas pessoas o acessam. Os dados dos alunos não entram nessa contagem.</li>
    <li>Use apelido, sem sobrenome, CPF, endereço ou telefone. Dados de saúde só com autorização da família.</li>
    <li>Você pode apagar tudo quando quiser, na Área dos adultos.</li>
  </ul>
  <p class="hint">Se você não concordar, feche o aplicativo. Nada foi guardado até agora.</p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="privOk">Sou adulto, li e concordo</button><button class="btn" data-go="privacy" data-arg='{"from":"intro"}'>Ler privacidade e termos de uso</button></div></div>`;
};
actions.privOk=()=>{S.privOk=PRIV_V;save();go(P?'home':'who',undefined,{replace:true});};
const PRIV_SECS=[
 ['1. Quais dados o aplicativo guarda',['Nome ou apelido do aluno, respostas e tempos nas atividades, estrelas, figurinhas, avaliações guiadas, metas e configurações.','Se o adulto preencher: data de nascimento, ano escolar, anotações, ficha do aluno (anamnese) e observações do relatório.','O aplicativo não pede sobrenome, CPF, endereço, telefone nem foto do aluno. O único dado do adulto é o e-mail da compra, pedido só para ativar a versão completa. Evite colocar esses dados nas anotações.']],
 ['2. Onde os dados ficam',['Somente neste aparelho, no armazenamento do navegador. O aplicativo não tem conta nem login e não envia os dados dos alunos para a internet. Para a versão completa, o e-mail informado é enviado a um serviço de licença, que guarda esse e-mail, a data da compra e um código do aparelho (sem nome nem dados do aluno) apenas para liberar o acesso e evitar uso indevido.','Ao abrir o endereço do aplicativo, o serviço que o hospeda pode registrar acessos comuns (como o endereço de IP). Isso não inclui os dados dos alunos.','O responsável pelo aplicativo pode usar uma ferramenta de estatística de visitas que não usa cookies e não identifica a pessoa (conta acessos, tipo de aparelho e país). Ela não lê nem recebe nomes, respostas, progresso ou anotações dos alunos.','A voz de leitura usa o recurso do próprio aparelho. Em alguns aparelhos, o sistema de voz pode usar um serviço online do fabricante.']],
 ['3. Quem pode ver',['Quem usa este aparelho e este navegador. O PIN da Área dos adultos protege contra a criança, mas não contra quem tem conhecimento técnico e acesso ao aparelho.','Se outras pessoas usam o aparelho, mantenha cada aluno em um perfil com apelido.']],
 ['4. Consentimento (LGPD, art. 14)',['A Lei Geral de Proteção de Dados (Lei 13.709/2018) exige que dados de crianças sejam tratados no melhor interesse delas e, em geral, com consentimento específico de um dos pais ou do responsável legal.','Ao tocar em “Sou adulto, li e concordo”, você declara que é o responsável pela criança ou que foi autorizado pela família a cadastrá-la.']],
 ['5. Seus direitos',['Você pode corrigir os dados (Área dos adultos > Editar aluno), apagar o histórico de um aluno, excluir um aluno ou apagar todos os dados deste aparelho (Área dos adultos > Privacidade e dados).','Também pode pedir confirmação do que é tratado, acesso e eliminação dos dados, nos termos do art. 18 da LGPD, a quem disponibilizou o aplicativo.']],
 ['6. Relatórios e cópias de segurança',['Relatórios impressos, textos copiados, planilhas e arquivos de cópia de segurança contêm dados pessoais de criança. Guarde em local protegido e compartilhe só com a família e com profissionais envolvidos.','O relatório é um registro de apoio à observação. Não é diagnóstico e não substitui a avaliação de um profissional.']],
 ['7. Uso em escolas',['A escola ou a rede de ensino deve definir quem é responsável pelos dados, qual é a base legal e como as famílias são informadas. Se houver encarregado de dados (DPO), ele deve revisar este texto.','Em aparelhos compartilhados, use um perfil por aluno com apelido, ative o PIN e apague os dados quando o aparelho for devolvido. Dados de saúde ou laudos só com autorização da família e necessidade pedagógica.']],
 ['8. Proteção por PIN',['O PIN (4 a 6 números) bloqueia a Área dos adultos, o relatório, as metas, a avaliação guiada e o cadastro de alunos. Ele é guardado só como um código embaralhado (hash), nunca como número, e não entra na cópia de segurança.','Há um código de recuperação, mostrado uma única vez. Depois de 5 erros, o aplicativo espera 30 segundos para aceitar nova tentativa.']],
 ['9. Atualizações e contato',['Este texto pode mudar. Se a mudança alterar o uso dos dados, o aviso inicial aparece de novo para um novo aceite.','Este texto é um modelo de apoio e não substitui orientação jurídica.']]
];
screens.privacy=(m,arg)=>{
  const from=arg&&arg.from||(S.privOk===PRIV_V?(P?'parents':'who'):'intro'),H=S.privOk===PRIV_V?'h2':'h1';
  m.innerHTML=`${backBtn(from)}<${H} class="mtitle" style="--c:var(--c-letras)">Privacidade e termos de uso</${H}><p class="msub">Em linguagem simples, para adultos.</p>
  ${PRIV_SECS.map(s=>`<div class="panel"><h3>${s[0]}</h3>${s[1].map(t=>`<p>${esc(t)}</p>`).join('')}${s[0].charAt(0)==='9'?`<p>${PRIV_CONTACT?'Contato do responsável pelo aplicativo: '+esc(PRIV_CONTACT)+'.':'Para dúvidas e pedidos sobre dados, fale com quem disponibilizou o aplicativo (a família, a escola ou o responsável pela instalação).'}</p>`:''}</div>`).join('')}`;
};

/* ========== v38: Painel da escola (tudo continua só no aparelho, sem servidor) ========== */
const GRADE_LIST=['Educação infantil','1º ano','2º ano','3º ano','4º ano','5º ano','6º ano','7º ano','Outro / EJA / não seriado'];
function normGrade(s){
  s=String(s||'').trim().toLowerCase();if(!s)return '';
  if(/infantil|pr[eé]/.test(s))return GRADE_LIST[0];
  const m=s.match(/^(\d)\s*(º|°|o|ª|a)?\s*(ano)?$/);
  if(m&&+m[1]>=1&&+m[1]<=7)return GRADE_LIST[+m[1]];
  const hit=GRADE_LIST.find(g=>g.toLowerCase()===s);return hit||'';
}
function normBirth(s){
  s=String(s||'').trim();let y,m,d,x;
  if((x=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))){y=+x[1];m=+x[2];d=+x[3];}
  else if((x=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))){d=+x[1];m=+x[2];y=+x[3];}
  else return '';
  const dt=new Date(y,m-1,d);
  if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==d||y<2000||dt>new Date())return '';
  return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
const cleanTxt=(s,n)=>String(s||'').replace(/[\u0000-\u001f<>"]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
/* lista de turma: uma linha por aluno. Colunas: nome; turma; ano; nascimento (separadas por ; , ou tab) */
function parseRoster(text){
  const lines=String(text||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const sep=lines.some(l=>l.indexOf(';')>=0)?';':lines.some(l=>l.indexOf('\t')>=0)?'\t':',';
  const seen=new Set(S.profiles.map(p=>(p.name||'').trim().toLowerCase()+'|'+(p.klass||'').trim().toLowerCase()));
  const out={rows:[],dup:0,bad:0,cut:0};
  lines.forEach((l,i)=>{
    const c=l.split(sep).map(x=>x.replace(/^"|"$/g,'').trim());
    if(i===0&&/^(nome|aluno|aluna|estudante|nome do aluno)$/i.test(c[0]))return;
    const name=cleanTxt(c[0],40);if(!name){out.bad++;return;}
    const klass=cleanTxt(c[1],30),key=name.toLowerCase()+'|'+klass.toLowerCase();
    if(seen.has(key)){out.dup++;return;}
    if(out.rows.length>=200){out.cut++;return;}
    seen.add(key);out.rows.push({name:name,klass:klass,grade:normGrade(c[2]),birth:normBirth(c[3])});
  });
  return out;
}
/* cópias de segurança */
function profTs(p){
  let t=0;const up=v=>{if(v>t)t=v;};
  (p.log||[]).forEach(e=>up(+e.ts||0));(p.sessions||[]).forEach(s=>up(+s.ts||0));
  [p.streak&&p.streak.last,p.day&&p.day.d,p.chal].forEach(d=>{if(d){const v=Date.parse(d+'T12:00:00');if(!isNaN(v))up(v);}});
  Object.keys(p.proj||{}).forEach(k=>((p.proj[k]&&p.proj[k].s)||[]).forEach(a=>{if(a&&a.d){const v=Date.parse(a.d+'T12:00:00');if(!isNaN(v))up(v);}}));
  return t;
}
const profRounds=p=>Object.keys(p.rounds||{}).reduce((s,k)=>s+(+p.rounds[k]||0),0);
function newerThan(a,b){
  const ta=profTs(a),tb=profTs(b);if(ta!==tb)return ta>tb;
  if((a.stars||0)!==(b.stars||0))return (a.stars||0)>(b.stars||0);
  return profRounds(a)>profRounds(b);
}
function bkPlan(st){
  const local=new Map(S.profiles.map(p=>[p.id,p]));
  const plan={add:[],upd:[],keep:[]};
  st.profiles.forEach(p=>{const l=local.get(p.id);if(!l)plan.add.push(p);else if(newerThan(p,l))plan.upd.push(p);else plan.keep.push(p);});
  return plan;
}
function downloadFile(name,text,type){
  const b=new Blob([text],{type:type}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();
}
function exportBackup(klass){
  const msg=$('#bkMsg');
  try{
    const list=klass?S.profiles.filter(p=>(p.klass||'').trim()===klass):S.profiles;
    if(!list.length){if(msg)msg.textContent='Não há alunos para salvar.';return false;}
    const data=JSON.stringify({app:'mundo-das-descobertas',v:2,when:new Date().toISOString(),klass:klass||'',state:{cur:S.cur,profiles:list}});
    downloadFile('copia-'+(klass?'turma-'+klass.replace(/\W+/g,'-')+'-':'')+'mundo-das-descobertas-'+today()+'.json',data,'application/json');
    S.lastBackup=Date.now();save();
    if(msg)msg.textContent='Arquivo gerado com '+list.length+' aluno(s). Procure em Downloads do aparelho.';
    return true;
  }catch(e){if(msg)msg.textContent='Não foi possível gerar o arquivo neste navegador.';return false;}
}
actions.bkExport=()=>{exportBackup('');const m=$('#bkLast');if(m)m.textContent=bkLastText();};
function bkLastText(){
  if(!S.lastBackup)return S.profiles.length?'Nenhuma cópia de segurança foi salva neste aparelho.':'';
  const d=Math.floor((Date.now()-S.lastBackup)/864e5);
  return 'Última cópia salva em '+fmtDate(S.lastBackup)+(d>=14?' (há '+d+' dias: vale salvar uma nova).':'.');
}
let BKPEND=null;
function bkImport(file){
  const msg=$('#bkMsg'),box=$('#bkPlan');
  const r=new FileReader();
  r.onload=()=>{
    try{
      if(String(r.result).length>30e6)throw 0;
      const j=JSON.parse(r.result),st=j&&j.state?j.state:j;
      if(!st||!Array.isArray(st.profiles)||!st.profiles.length||!st.profiles.every(p=>p&&typeof p.id==='string'&&p.id.length<=64&&typeof p.name==='string'))throw 0;
      const ids=new Set();st.profiles=st.profiles.filter(p=>!ids.has(p.id)&&ids.add(p.id));
      const plan=bkPlan(st);BKPEND={st:st,plan:plan};
      const nm=a=>a.slice(0,8).map(p=>esc(p.name)).join(', ')+(a.length>8?' e mais '+(a.length-8):'');
      if(msg)msg.textContent='';
      if(!box){if(msg)msg.textContent='Arquivo lido.';return;}
      const total=plan.add.length+plan.upd.length;
      box.innerHTML=`<div class="panel" role="group" aria-label="Prévia da importação"><h3>Prévia da importação</h3>
      <p>O arquivo tem ${st.profiles.length} aluno(s)${j.when?' (salvo em '+esc(fmtDate(j.when))+')':''}.</p>
      <p><b>${plan.add.length}</b> novo(s)${plan.add.length?': '+nm(plan.add):''}</p>
      <p><b>${plan.upd.length}</b> com atividade mais recente que a daqui (serão atualizados)${plan.upd.length?': '+nm(plan.upd):''}</p>
      <p><b>${plan.keep.length}</b> iguais ou mais atualizados aqui (serão mantidos)</p>
      <div class="row">${total?'<button class="btn primary" id="bkGo">Importar '+total+' aluno(s)</button>':''}<button class="btn" id="bkNo">${total?'Cancelar':'Fechar'}</button></div>${total?'':'<p>Nada novo para importar.</p>'}</div>`;
      const go2=$('#bkGo',box);
      if(go2)go2.onclick=()=>{
        try{
          const up=new Map(plan.upd.map(p=>[p.id,p]));
          const merged=S.profiles.map(p=>up.get(p.id)||p).concat(plan.add);
          localStorage.setItem(KEY,JSON.stringify(Object.assign(JSON.parse(JSON.stringify(S)),{profiles:merged})));
          box.innerHTML='<p role="status">Importado. Recarregando...</p>';setTimeout(()=>location.reload(),800);
        }catch(e){box.innerHTML='<p class="warn" role="status">Não foi possível salvar. O armazenamento do aparelho pode estar cheio.</p>';}
      };
      $('#bkNo',box).onclick=()=>{box.innerHTML='';BKPEND=null;};
      const f=$('#bkGo',box)||$('#bkNo',box);if(f)f.focus();
    }catch(e){if(msg)msg.textContent='Este arquivo não parece ser uma cópia do aplicativo.';}
  };
  r.onerror=()=>{if(msg)msg.textContent='Não foi possível ler o arquivo.';};
  r.readAsText(file);
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='bkFile'&&e.target.files[0]){bkImport(e.target.files[0]);e.target.value='';}});

/* aviso de nova versão (service worker) */
let NEWVER=false;
const updBarHTML=()=>NEWVER?'<div class="panel updbar" role="status"><p><b>Há uma nova versão do aplicativo.</b> Atualize quando não houver criança no meio de uma atividade.</p><button class="btn primary" data-act="reloadApp">Atualizar agora</button></div>':'';
actions.reloadApp=()=>location.reload();
try{
  if('serviceWorker' in navigator){
    const had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!had)return;NEWVER=true;
      if(['who','parents','escola','turma'].indexOf(view.name)>=0&&!($('textarea:focus,input:focus')))render();
    });
  }
}catch(e){}

/* aparelho compartilhado: volta sozinho para "Quem vai estudar?" */
let LASTACT=Date.now();
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{LASTACT=Date.now();},true));
function sharedLogout(){stopSpeech();UNLOCK=false;setProfile(null);go('who',undefined,{replace:true});}
setInterval(()=>{
  if(!S.shared||!P||['who','intro','privacy','pin','avalrun'].indexOf(view.name)>=0)return;
  if(Date.now()-LASTACT>(S.idleMin||5)*60000)sharedLogout();
},15000);

/* tela */
let ROSTER=null,ENDK='',ENDOK=false;
screens.escola=m=>{
  if(!P)return go('who');
  const ts=turmas();
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Painel da escola</h2>
  <p class="msub">Ferramentas para usar o aplicativo com turmas. Tudo continua só neste aparelho: nada é enviado para a internet.</p>${updBarHTML()}
  <div class="panel"><h3>1. Cadastrar a turma de uma vez</h3>
  <p>Cole a lista ou escolha um arquivo .csv ou .txt. Uma linha por aluno, com colunas separadas por ponto e vírgula, vírgula ou tab: <b>nome; turma; ano; nascimento</b>. Só o nome é obrigatório. Exemplo: <i>Ana Souza; 3º A manhã; 3º ano; 12/05/2017</i>. Use apelido ou primeiro nome, se preferir.</p>
  <label class="fl" for="rosterTxt">Lista de alunos</label><textarea id="rosterTxt" class="inp" rows="6" maxlength="20000" placeholder="Ana Souza; 3º A manhã; 3º ano&#10;Bruno Lima; 3º A manhã; 3º ano"></textarea>
  <div class="row"><label class="btn" for="rosterFile" style="cursor:pointer">Escolher arquivo</label><input type="file" id="rosterFile" accept=".csv,.txt,text/csv,text/plain" hidden><button class="btn primary" id="rosterPrev">Ver prévia</button></div>
  <div id="rosterBox" role="status" aria-live="polite"></div></div>

  <div class="panel"><h3>2. Cópias e troca entre aparelhos</h3>
  <p id="bkLast">${esc(bkLastText())}</p>
  <p>Para os alunos aparecerem em vários tablets: cadastre a turma em um aparelho, salve a cópia da turma e importe nos outros. Ao importar, nada é apagado: alunos novos são adicionados e, para quem já existe, fica a versão com atividade mais recente.</p>
  <div class="row"><button class="btn primary" data-act="bkExport">Salvar cópia de todos</button>${ts.length?`<select id="bkKlass" class="inp" aria-label="Turma para salvar" style="max-width:240px">${ts.map(t=>`<option>${esc(t)}</option>`).join('')}</select><button class="btn" id="bkKlassGo">Salvar só esta turma</button>`:''}<label class="btn" for="bkFile" style="cursor:pointer">Importar de um arquivo</label><input type="file" id="bkFile" accept=".json,application/json" hidden></div>
  <p id="bkMsg" role="status" aria-live="polite"></p><div id="bkPlan"></div></div>

  <div class="panel"><h3>3. Tablet ou computador compartilhado</h3>
  <p>Com esta opção ligada, o aplicativo não continua no aluno anterior: ao abrir, ao tocar em “Trocar aluno” ou depois de um tempo sem uso, volta para “Quem vai estudar?”. Vale para este aparelho.</p>
  <div class="seg"><button data-act="sharedToggle" aria-pressed="${!!S.shared}">Aparelho compartilhado: ${S.shared?'ligado':'desligado'}</button></div>
  ${S.shared?`<label class="fl" for="idleSeg">Voltar à lista depois de</label><div class="seg" id="idleSeg">${[3,5,10].map(n=>`<button data-act="idleSet" data-n="${n}" aria-pressed="${(S.idleMin||5)===n}">${n} min</button>`).join('')}</div>`:''}</div>

  <div class="panel"><h3>4. Armazenamento do aparelho</h3><p id="persistTxt">Verificando...</p>
  <p class="hint">Os dados ficam no navegador. Limpar dados de navegação, trocar de navegador ou usar janela anônima faz o progresso sumir daquele aparelho. Por isso, salve cópias com regularidade.</p></div>

  <div class="panel"><h3>5. Relatório e fim de ano</h3>
  <div class="row"><button class="btn" data-go="turma">Relatório da turma</button></div>
  ${ts.length?`<p>No fim do ano, salve a cópia da turma e depois remova os alunos dela deste aparelho. Isso libera a lista para a próxima turma.</p>
  <label class="fl" for="endK">Turma</label><select id="endK" class="inp"><option value="">Escolha...</option>${ts.map(t=>`<option${t===ENDK?' selected':''}>${esc(t)}</option>`).join('')}</select>
  <div class="row"><button class="btn" id="endSave">1. Salvar cópia desta turma</button><button class="btn" id="endDel" ${ENDOK&&ENDK?'':'disabled aria-disabled="true"'}>2. Remover esta turma deste aparelho</button></div><p id="endMsg" role="status" aria-live="polite" class="hint"></p>`:'<p class="hint">Nenhum aluno tem turma cadastrada.</p>'}</div>`;
  /* lista */
  const ta=$('#rosterTxt',m),box=$('#rosterBox',m);
  $('#rosterFile',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{ta.value=String(r.result).slice(0,20000);box.textContent='Arquivo lido. Toque em “Ver prévia”.';};r.readAsText(f);e.target.value='';};
  $('#rosterPrev',m).onclick=()=>{
    ROSTER=parseRoster(ta.value);const R=ROSTER;
    if(!R.rows.length){box.innerHTML='<p>Nenhum aluno novo para cadastrar.'+(R.dup?' '+R.dup+' já existe(m) neste aparelho.':'')+'</p>';return;}
    box.innerHTML=`<p><b>${R.rows.length}</b> aluno(s) novo(s)${R.dup?'; '+R.dup+' já existe(m) e será(ão) ignorado(s)':''}${R.bad?'; '+R.bad+' linha(s) sem nome ignorada(s)':''}${R.cut?'; '+R.cut+' acima do limite de 200 por vez':''}.</p>
    <div class="tw"><table><thead><tr><th>Nome</th><th>Turma</th><th>Ano</th><th>Nascimento</th></tr></thead><tbody>${R.rows.slice(0,12).map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.klass)||'—'}</td><td>${esc(r.grade)||'—'}</td><td>${r.birth?esc(r.birth.split('-').reverse().join('/')):'—'}</td></tr>`).join('')}</tbody></table></div>${R.rows.length>12?'<p class="hint">Mostrando os 12 primeiros.</p>':''}
    <div class="row"><button class="btn primary" id="rosterGo">Cadastrar ${R.rows.length} aluno(s)</button></div>`;
    $('#rosterGo',box).onclick=()=>{
      ROSTER.rows.forEach(r=>S.profiles.push(newProfile({name:r.name,klass:r.klass,grade:r.grade,birth:r.birth})));
      save();const n=ROSTER.rows.length;ROSTER=null;ta.value='';
      render();
      const nb=$('#rosterBox');if(nb)nb.innerHTML='<p role="status"><b>'+n+' aluno(s) cadastrado(s).</b> Lembre de salvar uma cópia de segurança.</p>';
    };
  };
  /* cópia por turma */
  const kg=$('#bkKlassGo',m);if(kg)kg.onclick=()=>{exportBackup($('#bkKlass',m).value);$('#bkLast',m).textContent=bkLastText();};
  /* armazenamento */
  try{
    const pt=$('#persistTxt',m),est=navigator.storage&&navigator.storage.estimate?navigator.storage.estimate():Promise.resolve(null);
    const per=navigator.storage&&navigator.storage.persisted?navigator.storage.persisted():Promise.resolve(null);
    Promise.all([per,est]).then(r=>{if(!pt.isConnected)return;pt.textContent='Proteção contra limpeza automática: '+(r[0]===true?'ativada.':r[0]===false?'não ativada (o navegador pode apagar os dados se faltar espaço).':'não informada pelo navegador.')+(r[1]&&r[1].usage!=null?' Espaço usado pelo aplicativo: '+Math.max(1,Math.round(r[1].usage/1024))+' KB.':'');}).catch(()=>{pt.textContent='Não foi possível consultar o armazenamento.';});
  }catch(e){$('#persistTxt',m).textContent='Este navegador não informa o armazenamento.';}
  /* fim de ano */
  const ek=$('#endK',m);
  if(ek){
    ek.onchange=()=>{ENDK=ek.value;ENDOK=false;render();};
    $('#endSave',m).onclick=()=>{if(!ek.value){$('#endMsg',m).textContent='Escolha a turma primeiro.';return;}if(exportBackup(ek.value)){ENDK=ek.value;ENDOK=true;render();const s=$('#endMsg');if(s)s.textContent='Cópia gerada. Confirme que o arquivo foi salvo e então remova a turma.';}};
    const del=$('#endDel',m);
    del.onclick=()=>{
      if(!ENDOK||!ENDK)return;
      if(del.dataset.sure!=='1'){del.dataset.sure='1';del.textContent='Tem certeza? Toque de novo para remover';$('#endMsg',m).textContent='Serão removidos '+S.profiles.filter(p=>(p.klass||'').trim()===ENDK).length+' aluno(s) da turma '+ENDK+' deste aparelho. Não dá para desfazer, só restaurando a cópia.';return;}
      const gone=S.profiles.filter(p=>(p.klass||'').trim()===ENDK);
      S.profiles=S.profiles.filter(p=>(p.klass||'').trim()!==ENDK);
      if(!P||gone.indexOf(P)>=0){P=null;S.cur=S.profiles[0]?S.profiles[0].id:null;}
      save();ENDK='';ENDOK=false;
      if(S.profiles.length){setProfile(S.cur);go('escola',undefined,{replace:true});}else{setProfile(null);go('who',undefined,{replace:true});}
    };
  }
};
actions.sharedToggle=()=>{S.shared=!S.shared;if(!S.idleMin)S.idleMin=5;save();render();};
actions.idleSet=b=>{S.idleMin=+b.dataset.n;save();render();};
/* ========== versão completa (licença por e-mail da compra) ==========
   Grátis: Mundo das Letras, Leitura e Números, 1 aluno.  Completa: todos os mundos, avaliação guiada, projetos e painel da escola.
   Com LIC_URL vazio (02-estado.js) o app funciona 100% liberado, como antes. */
const FREE_W=['letras','leitura','contas'];
const PAID_V=['aval','avalrun','avresume','turma','escola','proj','projv','projfolio','projs'];
/* só nos planos Profissional e Escola (família: apenas atividades, relatório do aluno, metas e projetos) */
const PRO_V=['aval','avalrun','avresume','turma','escola','painel'];
const PRO_PLANOS=['pro','escola'];
const proOk=()=>!licOn()||(licensed()&&(!S.lic||!S.lic.plano||PRO_PLANOS.indexOf(S.lic.plano)>=0));
const proLock=()=>licOn()&&!proOk()?' 🔒':'';
const licOn=()=>!!LIC_URL;
const licensed=()=>!licOn()||!!(S.lic&&S.lic.ok&&(!S.lic.exp||S.lic.exp>Date.now()));
const FREE_PERFIS=1;
const PLANO_NOME={familia1:'Família (1 criança)',familia2:'Família (até 2 crianças)',pro:'Profissional',escola:'Escola'};
function perfisMax(){if(!licOn())return 0;if(licensed())return +(S.lic&&S.lic.perfis)||0;return FREE_PERFIS;}
const perfisBlocked=()=>{const n=perfisMax();return n>0&&S.profiles.length>=n;};
const worldLocked=k=>licOn()&&!licensed()&&FREE_W.indexOf(k)<0;
function paidView(v){
  if(!v)return false;
  if(PAID_V.indexOf(v.name)>=0)return true;
  if(v.name==='menu')return FREE_W.indexOf(v.arg)<0&&!!MODS[v.arg];
  if(v.name==='act')return !!(v.arg&&FREE_W.indexOf(v.arg.m)<0);
  return false;
}
function gateLic(){
  if(!licOn())return;
  if(view.name==='pform'&&!(view.arg&&view.arg.id)&&perfisBlocked()){view={name:'premium',arg:{why:'perfis',from:{name:'who'}}};return;}
  if(licOn()&&licensed()&&!proOk()&&PRO_V.indexOf(view.name)>=0){view={name:'premium',arg:{why:'plano',from:{name:'parents'}}};return;}
  if(!licensed()&&paidView(view))view={name:'premium',arg:{from:{name:view.name,arg:view.arg}}};
}
const lockBadge=k=>worldLocked(k)?'<span class="lockb" aria-hidden="true">🔒</span><span class="sr"> (versão completa)</span>':'';
function devId(){
  if(!S.dev){S.dev='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);save();}
  return S.dev;
}
async function licCall(path,email,extra){
  const ctl=typeof AbortController!=='undefined'?new AbortController():null,tm=setTimeout(()=>{try{ctl&&ctl.abort();}catch(e){}},12000);
  try{
    const r=await fetch(LIC_URL.replace(/\/+$/,'')+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({email:email,dev:devId()},extra||{})),signal:ctl?ctl.signal:undefined});
    return await r.json();
  }finally{clearTimeout(tm);}
}
const maskMail=e=>{const p=String(e||'').split('@');return p.length<2?'':p[0].slice(0,2)+'***@'+p[1];};
const buyKiwify=(only)=>BUY_KIWIFY.filter(x=>!only||only.includes(x.k)).map(x=>`<a class="btn primary" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nome)} · ${esc(x.preco)}</a>`).join('');
/* acesso completo que terminou (cupom vencido, assinatura cancelada, atrasada ou reembolsada) */
const licFim=()=>{if(!licOn()||licensed())return null;if(S.licFim)return S.licFim;if(S.lic&&S.lic.exp&&S.lic.exp<=Date.now())return{tipo:'cupom',em:S.lic.exp};return null;};
function fimHTML(){
  const f=licFim();if(!f)return '';
  const d=f.em?new Date(f.em).toLocaleDateString('pt-BR'):'';
  return `<div class="panel"><h3>Seu acesso completo terminou</h3>
  <p>${f.tipo==='cupom'?'O seu cupom venceu'+(d?' em '+esc(d):'')+'.':'A sua assinatura não está ativa (pode ter sido cancelada, estar com pagamento em atraso ou ter sido reembolsada).'}</p>
  <p>Os dados dos alunos continuam salvos neste aparelho. Para voltar a usar tudo, ${f.tipo==='cupom'?'escolha um plano abaixo ou peça um cupom novo':'regularize o pagamento ou escolha um plano abaixo'}.</p></div>`;
}
const supHTML=()=>`<p><small>Precisa de ajuda? Fale com o suporte pelo <a href="https://wa.me/${SUP_WA}" target="_blank" rel="noopener">WhatsApp</a> ou escreva para ${esc(SUP_MAIL)}.</small></p>`;
screens.premium=(m,arg)=>{
  const why=arg&&arg.why;
  if(why==='plano'){
    m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Plano Profissional ou Escola</h2>
    <div class="panel"><h3>Este recurso não está no seu plano</h3>
    <p>A <b>avaliação guiada</b>, o <b>relatório da turma</b> e o <b>painel da escola</b> fazem parte dos planos <b>Profissional</b> e <b>Escola</b>. O seu plano${S.lic&&PLANO_NOME[S.lic.plano]?' ('+esc(PLANO_NOME[S.lic.plano])+')':''} inclui todos os mundos de atividades, o relatório do aluno, as metas e os projetos.</p>
    <p>Para usar a avaliação guiada, adquira o plano Profissional ou o plano Escola${PRIV_CONTACT?' ou fale com o suporte: '+esc(PRIV_CONTACT):''}.</p>
    <div class="row">${BUY_HOTMART?`<a class="btn primary" href="${esc(BUY_HOTMART)}" target="_blank" rel="noopener">Ver planos no Hotmart</a>`:''}${buyKiwify(['pro','escola'])}</div></div>`;
    return;
  }
  if(licensed()&&!why)return go('home',undefined,{replace:true});
  if(why==='perfis'){
    const n=perfisMax();
    m.innerHTML=`${backBtn('who')}<h2 class="mtitle" style="--c:var(--c-letras)">Limite de alunos</h2>
    <div class="panel"><h3>${licensed()?'O seu plano chegou ao limite':'A versão gratuita tem 1 aluno'}</h3>
    <p>${licensed()?`O plano ${esc(PLANO_NOME[S.lic.plano]||'atual')} permite ${n} aluno${n===1?'':'s'}. Para cadastrar mais, escolha um plano maior (${S.lic.plano==='familia1'?'Família até 2 crianças, ':''}Profissional ou Escola) ou fale com o suporte${PRIV_CONTACT?': '+esc(PRIV_CONTACT):''}.`:'Para cadastrar mais alunos, escolha um plano da versão completa. Os alunos que já estão cadastrados continuam aparecendo.'}</p>
    ${licensed()?'':'<div class="row"><button class="btn primary" data-go="premium">Ver a versão completa</button></div>'}</div>`;
    return;
  }
  const buy=(BUY_HOTMART?`<a class="btn primary" href="${esc(BUY_HOTMART)}" target="_blank" rel="noopener">Comprar pelo Hotmart</a>`:'')+buyKiwify();
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Versão completa</h2>
  ${fimHTML()}<div class="panel"><h3>Para continuar, peça a um adulto</h3>
  <p>A versão gratuita tem os mundos das Letras, da Leitura e dos Números. A versão completa libera:</p>
  <p>• <b>todos os mundos</b> (Relógios, Dinheiro, Cores e formas, Mente, Quebra-cabeças e Inglês com histórias)<br>• relatório do aluno, metas e projetos<br>• nos planos <b>Profissional</b> e <b>Escola</b>: avaliação guiada, relatório da turma e painel da escola</p>
  <p><b>Assinatura mensal</b>, cancele quando quiser. Há planos para 1 criança (2 aparelhos), até 2 crianças (3 aparelhos), Profissional (alunos ilimitados, 2 aparelhos) e Escola (alunos ilimitados, 20 aparelhos).</p>
  ${buy?`<div class="row">${buy}</div>`:''}</div>
  <div class="panel"><h3>Já comprei</h3>
  <p>Digite o <b>mesmo e-mail usado na compra</b> para liberar neste aparelho.</p>
  <label class="fl" for="lic-email">E-mail da compra</label>
  <input id="lic-email" class="inp" type="email" inputmode="email" autocomplete="email" maxlength="120" value="${esc(S.licMail||'')}">
  <div class="row"><button class="btn primary" data-act="licGo">Liberar versão completa</button></div>
  <p id="licMsg" role="status" aria-live="polite"></p>
  <p><small>O e-mail é enviado apenas para conferir a compra. Os dados dos alunos continuam somente neste aparelho.</small></p>${supHTML()}</div>
  <div class="panel"><h3>Tenho um cupom</h3>
  <p>Se você recebeu um código de cupom, digite o código e o seu e-mail para liberar a versão completa até a data de validade do cupom.</p>
  <label class="fl" for="cup-code">Código do cupom</label>
  <input id="cup-code" class="inp" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="20" placeholder="MUNDO-XXXXXX">
  <label class="fl" for="cup-email">Seu e-mail</label>
  <input id="cup-email" class="inp" type="email" inputmode="email" autocomplete="email" maxlength="120" value="${esc(S.licMail||'')}">
  <div class="row"><button class="btn primary" data-act="licCupom">Usar cupom</button></div>
  <p id="cupMsg" role="status" aria-live="polite"></p></div>`;
  S.licBack=arg&&arg.from||null;
};
actions.licGo=async b=>{
  const inp=$('#lic-email'),msg=$('#licMsg'),email=(inp?inp.value:'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){if(msg)msg.textContent='Digite um e-mail válido.';return;}
  if(b)b.disabled=true;if(msg)msg.textContent='Conferindo a compra…';
  let j=null;
  try{j=await licCall('/ativar',email);}catch(e){j=null;}
  if(b)b.disabled=false;
  if(!j){if(msg)msg.textContent='Não consegui conferir agora. Veja se há internet e tente de novo.';return;}
  if(!j.ok){if(msg)msg.textContent=j.msg||'Não encontramos uma compra aprovada com esse e-mail.';return;}
  S.lic={ok:1,email:email,at:Date.now(),chk:Date.now(),plano:j.plano||'',perfis:+j.perfis||0,exp:+j.exp||0};S.licMail=email;delete S.licFim;save();
  const from=S.licBack;S.licBack=null;
  go(from&&from.name!=='premium'?from.name:'home',from&&from.name!=='premium'?from.arg:undefined,{replace:true});
};
actions.licCupom=async b=>{
  const ci=$('#cup-code'),ei=$('#cup-email'),msg=$('#cupMsg'),cod=(ci?ci.value:'').trim(),email=(ei?ei.value:'').trim().toLowerCase();
  if(cod.replace(/[^A-Za-z0-9]/g,'').length<6){if(msg)msg.textContent='Digite o código do cupom.';return;}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){if(msg)msg.textContent='Digite um e-mail válido.';return;}
  if(b)b.disabled=true;if(msg)msg.textContent='Conferindo o cupom…';
  let j=null;
  try{j=await licCall('/cupom',email,{codigo:cod});}catch(e){j=null;}
  if(b)b.disabled=false;
  if(!j){if(msg)msg.textContent='Não consegui conferir agora. Veja se há internet e tente de novo.';return;}
  if(!j.ok){if(msg)msg.textContent=j.msg||'Cupom inválido.';return;}
  S.lic={ok:1,email:email,at:Date.now(),chk:Date.now(),plano:j.plano||'',perfis:+j.perfis||0,exp:+j.exp||0};S.licMail=email;delete S.licFim;save();
  const from=S.licBack;S.licBack=null;
  go(from&&from.name!=='premium'?from.name:'home',from&&from.name!=='premium'?from.arg:undefined,{replace:true});
};
actions.licOff=()=>{delete S.lic;save();render();};
function licPanelHTML(){
  if(!licOn())return '';
  return licensed()
   ?`<div class="panel"><h3>Versão completa</h3><p>✅ Ativa neste aparelho${S.lic&&S.lic.email?' ('+esc(maskMail(S.lic.email))+')':''}.${S.lic&&PLANO_NOME[S.lic.plano]?' Plano: '+esc(PLANO_NOME[S.lic.plano])+'.':''}${S.lic&&S.lic.exp?' Cupom válido até '+esc(new Date(S.lic.exp).toLocaleDateString('pt-BR'))+'.'+(S.lic.exp-Date.now()<3*864e5?' ⚠️ Está perto de vencer.':''):''}</p><div class="row"><button class="chip" data-act="licOff">Desativar neste aparelho</button></div>${supHTML()}</div>`
   :`${fimHTML()}<div class="panel"><h3>Versão completa</h3><p>Você está na versão gratuita (Letras, Leitura e Números, 1 aluno).</p><div class="row"><button class="btn primary" data-go="premium">Ver a versão completa</button></div></div>`;
}
/* confere a cada 3 dias se a assinatura continua ativa (cancelamento, atraso ou reembolso travam de novo). Sem internet, nada muda. */
async function licBoot(){
  if(!licOn()||!S.lic||!S.lic.ok||!S.lic.email)return;
  if(S.lic.exp&&S.lic.exp<=Date.now()){S.licFim={tipo:'cupom',em:S.lic.exp};delete S.lic;save();render();return;}
  if(Date.now()-(S.lic.chk||0)<3*864e5)return;
  try{
    const j=await licCall('/checar',S.lic.email);
    if(j&&j.ok){S.lic.chk=Date.now();if(j.plano){S.lic.plano=j.plano;S.lic.perfis=+j.perfis||0;}S.lic.exp=+j.exp||0;save();}
    else if(j&&j.revoked){S.licFim={tipo:S.lic.exp?'cupom':'assinatura',em:S.lic.exp||0};delete S.lic;save();render();}
  }catch(e){}
}
/* ========== convite para instalar o app (tela inicial do celular) ==========
   Android/Chrome/Edge: usa o aviso nativo do navegador (beforeinstallprompt).
   iPhone/iPad (Safari): não existe aviso nativo, então mostra o passo a passo (Compartilhar > Adicionar à Tela de Início).
   Não aparece se o app já está instalado. Se a pessoa toca em "Agora não", só volta a aparecer depois de 14 dias. */
(function(){
  const KEY='mundo-instalar-ate';
  let evt=null,bar=null;
  const standalone=()=>{try{return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;}catch(e){return false;}};
  const snoozed=()=>{try{return +(localStorage.getItem(KEY)||0)>Date.now();}catch(e){return false;}};
  const snooze=()=>{try{localStorage.setItem(KEY,String(Date.now()+14*864e5));}catch(e){}};
  const ua=navigator.userAgent||'';
  const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  function close(){if(bar){bar.remove();bar=null;}document.documentElement.classList.remove('hasinst');}
  function show(kind){
    if(bar||standalone()||snoozed())return;
    bar=document.createElement('div');bar.className='instbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Instalar o aplicativo');
    const txt=document.createElement('div');txt.className='instt';
    const b=document.createElement('b');b.textContent='Instale o Mundo das Descobertas';txt.appendChild(b);
    const sm=document.createElement('span');
    sm.textContent=kind==='ios'?'Toque em Compartilhar (quadrado com seta) e depois em “Adicionar à Tela de Início”.':'Abre direto da tela inicial do celular, em tela cheia.';
    txt.appendChild(sm);bar.appendChild(txt);
    const row=document.createElement('div');row.className='insta';
    if(kind!=='ios'){
      const ok=document.createElement('button');ok.className='btn primary';ok.type='button';ok.textContent='Instalar';
      ok.onclick=async()=>{try{if(evt){evt.prompt();await evt.userChoice;}}catch(e){}evt=null;close();};row.appendChild(ok);
    }
    const no=document.createElement('button');no.className='chip';no.type='button';no.textContent=kind==='ios'?'Entendi':'Agora não';
    no.onclick=()=>{snooze();close();};row.appendChild(no);
    bar.appendChild(row);document.body.appendChild(bar);document.documentElement.classList.add('hasinst');
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;setTimeout(()=>show('nativo'),1500);});
  window.addEventListener('appinstalled',()=>{evt=null;close();});
  if(ios&&!standalone())setTimeout(()=>show('ios'),2500);
})();
/* ========== atividades novas por faixa: 8–9, 10–11 e 12–15 anos ========== */
function txtOpts(ans,arr){return shuffle(Array.from(new Set([ans].concat(arr)))).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===ans}));}
function numQ(dom,lab,text,ans,say){return {dom:dom,lab:lab,ans:ans,stem:`<span class="stemtext">${esc(text)}</span>`,prompt:'Qual é a resposta?',say:[{t:say||text}],noauto:true,opts:bigOpts(ans),cols:2};}
function uniq(gen,n){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<200){const q=gen();if(seen.has(q.lab))continue;seen.add(q.lab);out.push(q);}return out;}
const NOMES=['Ana','Pedro','Lia','Davi','Bia','Caio','Rita','Theo'];
/* ---- 8–9 anos ---- */
function qProblemas(){
  return uniq(()=>{
    const t=rand(5),n=pick(NOMES,1)[0];let a,b,x,txt;
    if(t===0){a=rand(60)+20;b=rand(30)+10;x=a+b;txt=n+' tinha '+a+' figurinhas e ganhou mais '+b+'. Com quantas ficou?';}
    else if(t===1){a=rand(6)+4;b=rand(7)+3;x=a*b;txt='Cada pacote tem '+a+' biscoitos. Quantos biscoitos há em '+b+' pacotes?';}
    else if(t===2){a=rand(50)+40;b=rand(30)+10;x=a-b;txt=n+' tinha '+a+' reais e gastou '+b+'. Quanto sobrou?';}
    else if(t===3){b=rand(5)+3;x=rand(7)+3;a=b*x;txt='Foram repartidas '+a+' balas igualmente entre '+b+' crianças. Quantas balas cada uma recebeu?';}
    else{a=rand(120)+100;b=rand(60)+30;x=a-b;txt='Um livro tem '+a+' páginas e '+n+' já leu '+b+'. Quantas páginas faltam?';}
    return numQ('rac','Problema: '+txt,txt,x);
  },6);
}
function qFracoes(){
  return uniq(()=>{
    const t=rand(4);let n,x,txt;
    if(t===0){x=rand(9)+3;n=x*2;txt='Quanto é a metade de '+n+'?';}
    else if(t===1){x=rand(8)+2;n=x*4;txt='Quanto é um quarto de '+n+'?';}
    else if(t===2){x=rand(8)+2;n=x*3;txt='Quanto é um terço de '+n+'?';}
    else{n=rand(12)+4;x=n*3;txt='Quanto é o triplo de '+n+'?';}
    return numQ('calc','Fração: '+txt,txt,x);
  },6);
}
const PLU=[['pão','pães',['pãos','pões']],['papel','papéis',['papeis','papels']],['animal','animais',['animales','animals']],['lápis','lápis',['lápises','lápi']],['mão','mãos',['mães','mões']],['cidadão','cidadãos',['cidadães','cidadões']],['jovem','jovens',['jovems','jóvens']],['avião','aviões',['aviães','aviãos']],['nariz','narizes',['narizs','narises']],['luz','luzes',['luzs','lúzes']],['canal','canais',['canales','canals']],['limão','limões',['limãos','limães']]];
function qPlural(){
  return pick(PLU,6).map(it=>({dom:'ling',lab:'Plural de '+it[0],ans:it[1],stem:`<span class="stemtext">Qual é o plural de <b>${esc(it[0])}</b>?</span>`,prompt:'Toque no plural certo.',say:[{t:'Qual é o plural de '+it[0]+'?'}],noauto:true,opts:txtOpts(it[1],it[2]),cols:1}));
}
const ANT=[['alto','baixo',['largo','forte']],['quente','frio',['morno','seco']],['cheio','vazio',['pesado','cansado']],['rápido','lento',['veloz','curto']],['claro','escuro',['limpo','leve']],['começo','fim',['meio','início']],['sempre','nunca',['muito','quase']],['gostar','detestar',['amar','querer']],['subir','descer',['pular','correr']],['perto','longe',['junto','ao lado']],['abrir','fechar',['mexer','soltar']],['dia','noite',['tarde','manhã']]];
function qAntonimos(){
  return pick(ANT,6).map(it=>({dom:'ling',lab:'Contrário de '+it[0],ans:it[1],stem:`<span class="stemtext">Qual palavra tem o sentido <b>contrário</b> de <b>${esc(it[0])}</b>?</span>`,prompt:'Toque no contrário.',say:[{t:'Qual palavra tem o sentido contrário de '+it[0]+'?'}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
/* ---- 10–11 anos ---- */
const FD=[['1/2','0,5',['0,2','1,2']],['1/4','0,25',['0,4','0,14']],['3/4','0,75',['0,34','0,7']],['1/10','0,1',['0,01','1,10']],['1/5','0,2',['0,5','0,15']],['3/10','0,3',['0,03','3,10']],['2/5','0,4',['0,25','0,2']],['1/100','0,01',['0,1','1,00']]];
function qFracDec(){
  return pick(FD,6).map(it=>({dom:'calc',lab:'Fração '+it[0]+' em decimal',ans:it[1],stem:`<span class="eq">${it[0]} = ?</span>`,prompt:'Qual número decimal é igual à fração?',say:[{t:'Qual número decimal é igual a '+it[0].replace('/',' sobre ')+'?'}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
function qPerimArea(){
  return uniq(()=>{
    const a=rand(9)+3,b=rand(8)+2,per=rand(2)===0;
    const txt='Um retângulo tem '+a+' cm de comprimento e '+b+' cm de largura. '+(per?'Qual é o perímetro (soma de todos os lados), em cm?':'Qual é a área, em cm²?');
    return numQ('rac',(per?'Perímetro ':'Área ')+a+'×'+b,txt,per?2*(a+b):a*b);
  },6);
}
/* ---- 12–15 anos ---- */
function qPorcent(){
  return uniq(()=>{
    const t=rand(3);let txt,x;
    if(t===0){const p=pick([10,20,25,50],1)[0],n=(100/p)*(rand(8)+2);x=n*p/100;txt='Quanto é '+p+'% de '+n+'?';}
    else if(t===1){const p=pick([10,20,25,50],1)[0],pr=(100/p)*(rand(6)+2)*2;x=pr-pr*p/100;txt='Uma camiseta custa R$ '+pr+' e está com '+p+'% de desconto. Quanto ela custa agora, em reais?';}
    else{const n=pick([20,25,50,100],1)[0],k=rand(Math.floor(n/4))+1;x=k*100/n;txt=k+' de '+n+' alunos faltaram. Isso é quantos por cento?';}
    return numQ('calc','Porcentagem: '+txt,txt,x);
  },6);
}
function qEquacao(){
  return uniq(()=>{
    const t=rand(4),x=rand(11)+2;let txt;
    if(t===0){const a=rand(15)+3;txt='x + '+a+' = '+(x+a);}
    else if(t===1){const a=rand(7)+2;txt=a+'x = '+(a*x);}
    else if(t===2){const a=rand(12)+2;txt='x − '+a+' = '+x;return numQ('rac','Equação '+txt,'Descubra o valor de x:  '+txt,x+a,'Descubra o valor de x.');}
    else{const a=rand(7)+2,b=rand(10)+1;txt='2x + '+b+' = '+(2*x+b);}
    return numQ('rac','Equação '+txt,'Descubra o valor de x:  '+txt,x,'Descubra o valor de x.');
  },6);
}
const POTR=[['3²',9],['2⁵',32],['10³',1000],['√49',7],['√144',12],['5²',25],['4³',64],['√81',9],['2⁶',64],['√100',10],['6²',36],['√225',15]];
function qPotencias(){
  return pick(POTR,6).map(it=>({dom:'calc',lab:'Calcular '+it[0],ans:it[1],stem:`<span class="eq">${it[0]} = ?</span>`,prompt:'Quanto é?',say:[{t:it[0].replace('√','raiz quadrada de ').replace('²',' ao quadrado').replace('³',' ao cubo').replace('⁵',' elevado a cinco').replace('⁶',' elevado a seis')}],noauto:true,opts:bigOpts(it[1]),cols:2}));
}
const FIG=[['Ele é rápido como um raio.','Comparação'],['O tempo é um rio que não para.','Metáfora'],['Já pedi mil vezes para você chegar cedo!','Exagero (hipérbole)'],['O vento sussurrava segredos pela janela.','Personificação'],['Seus olhos são duas estrelas.','Metáfora'],['Estou morrendo de fome.','Exagero (hipérbole)'],['A cidade dorme tranquila.','Personificação'],['Forte como um touro.','Comparação']];
function qFiguras(){
  const O=['Comparação','Metáfora','Exagero (hipérbole)','Personificação'];
  return pick(FIG,6).map(it=>({dom:'ling',lab:'Figura de linguagem: '+it[0],ans:it[1],stem:`<span class="stemtext">“${esc(it[0])}”</span>`,prompt:'Que recurso a frase usa?',say:[{t:it[0]}],noauto:true,opts:txtOpts(it[1],O),cols:1}));
}
const USOS=[['Não fui à festa ___ estava doente.','porque',['por que','porquê']],['___ você não veio ontem?','Por que',['Porque','Porquê']],['Eu quero ir, ___ não posso.','mas',['mais','más']],['Preciso de ___ tempo para estudar.','mais',['mas','más']],['Moro neste bairro ___ dois anos.','há',['a','à']],['Daqui ___ pouco eu chego.','a',['há','à']],['Ontem fui ___ escola de ônibus.','à',['a','há']],['Ele não disse o ___ não foi.','porquê',['por que','porque']],['Vou ___ a mala antes de viajar.','fazer',['fazê','fasser']],['Eles ___ uma casa nova.','têm',['tem','teem']]];
function qUsos(){
  return pick(USOS,6).map(it=>({dom:'ling',lab:'Complete: '+it[0],ans:it[1],stem:`<span class="stemtext">${esc(it[0])}</span>`,prompt:'Escolha a palavra certa.',say:[{t:it[0].replace('___','pausa')}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
/* ---- 4–5 anos ---- */
const EMO_Q=['🍎','⭐','🐶','🎈','🚗','🌸','🐟','🍌'];
function qMaisMenos(){
  return uniq(()=>{
    const e=pick(EMO_Q,1)[0],a=rand(7)+1;let b=rand(7)+1;if(b===a)b=a%7+1;
    const more=rand(2)===0,ans=more?(a>b?'A':'B'):(a<b?'A':'B');
    const box=(n)=>`<span class="dots2">${Array.from({length:n},()=>`<span class="emo sm">${e}</span>`).join('')}</span>`;
    return {dom:'calc',lab:(more?'Onde tem mais: ':'Onde tem menos: ')+a+' ou '+b,ans:ans,stem:`<span class="stemtext">${more?'Onde tem <b>mais</b>?':'Onde tem <b>menos</b>?'}</span>`,
      prompt:more?'Toque no grupo que tem mais.':'Toque no grupo que tem menos.',say:[{t:more?'Onde tem mais?':'Onde tem menos?'}],
      opts:[{h:box(a),ok:ans==='A'},{h:box(b),ok:ans==='B'}],cols:2};
  },6);
}
function qIgualPre(){
  return pick(EMO_Q.concat(['🐱','🌞','🍓','🚌']),6).map(e=>{
    const o=shuffle([e].concat(pick(EMO_Q.concat(['🐱','🌞','🍓','🚌']).filter(x=>x!==e),2)));
    return {dom:'aten',lab:'Achar a figura igual '+e,ans:e,stem:`<span class="emo xl">${e}</span>`,prompt:'Qual figura é igual a esta?',say:[{t:'Qual figura é igual a esta?'}],
      opts:o.map(x=>({h:`<span class="emo">${x}</span>`,ok:x===e})),cols:3};
  });
}
const SOM=[['🐱','gato','miau'],['🐶','cachorro','au au'],['🐮','vaca','muu'],['🐷','porco','oinc'],['🐔','galinha','có có có'],['🐸','sapo','croac'],['🐑','ovelha','mé'],['🦆','pato','quá quá'],['🐴','cavalo','relincho'],['🦁','leão','roar']];
function qSomAnimal(){
  return pick(SOM,6).map(it=>{
    const o=shuffle([it].concat(pick(SOM.filter(x=>x[1]!==it[1]),2)));
    return {dom:'ling',lab:'Quem faz “'+it[2]+'”? '+it[1],ans:it[1],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque no animal que faz esse som.',say:[{t:'Qual animal faz '+it[2]+'?'}],
      opts:o.map(x=>({lab:x[1],h:`<span class="emo">${x[0]}</span>`,ok:x===it})),cols:3,after:[{t:it[1]}]};
  });
}
/* ---- 6–7 anos ---- */
const RIMAS_X=[['gato','pato',['mesa','bola']],['pão','mão',['dedo','sapo']],['bola','cola',['casa','faca']],['chão','feijão',['chuva','chave']],['rato','prato',['gelo','vaso']],['faca','vaca',['fogo','fita']],['luva','uva',['lua','lápis']],['dado','prado',['dente','duas']],['sapato','retrato',['sapo','sala']],['balão','botão',['barco','bolo']],['casa','asa',['cama','copo']],['mala','sala',['mapa','mola?']]];
function qRimas(){
  return pick(RIMAS_X.filter(x=>x[2].every(y=>y.indexOf('?')<0)),6).map(it=>({dom:'ling',lab:'Rima com '+it[0],ans:it[1],stem:`<span class="stemtext">Qual palavra rima com <b>${esc(it[0])}</b>?</span>`,prompt:'Toque na palavra que termina com o mesmo som.',say:[{t:'Qual palavra rima com '+it[0]+'?'}],noauto:true,
    opts:txtOpts(it[1],it[2]),cols:1}));
}
function qNumSilabas(){
  const pool=SYL_X.concat(typeof SYL!=='undefined'?SYL:[]);
  return pick(pool,6).map(w=>{
    const n=w.s.length,pal=w.s.join('').toLowerCase();
    return {dom:'silc',lab:'Quantas sílabas tem '+pal,ans:n,stem:`<span class="emo xl">${w.e}</span><span class="bigword w">${esc(w.s.join('-'))}</span>`,prompt:'Quantas sílabas (pedacinhos) tem a palavra?',say:[{t:pal}],noauto:true,
      opts:[1,2,3,4].map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===n})),cols:4,after:[{t:pal}]};
  });
}
function qAntesDepois(){
  return uniq(()=>{
    const n=rand(88)+5,t=rand(3),txt=t===0?'Qual número vem logo depois do '+n+'?':t===1?'Qual número vem logo antes do '+n+'?':'Qual número vem entre '+(n-1)+' e '+(n+1)+'?';
    const ans=t===0?n+1:t===1?n-1:n;
    return numQ('calc','Antes e depois: '+txt,txt,ans,txt);
  },6);
}
function qParImpar(){
  return uniq(()=>{
    const n=rand(40)+2,par=n%2===0;
    return {dom:'rac',lab:'O número '+n+' é par ou ímpar?',ans:par?'par':'ímpar',stem:`<span class="eq">${n}</span>`,prompt:'Esse número é par ou ímpar?',say:[{t:'O número '+n+' é par ou ímpar?'}],noauto:true,
      opts:[{h:'<span class="otext">Par</span>',ok:par},{h:'<span class="otext">Ímpar</span>',ok:!par}],cols:2};
  },6);
}
/* ---- registro ---- */
const NEW_ACTS=[
 ['problemas','contas','Problemas do dia a dia','Compras, repartir e comparar',"🧾",qProblemas,['m2']],
 ['fracoes','contas','Metade, quarto e terça parte','Frações no dia a dia','½',qFracoes,['m2']],
 ['plural','leitura','Singular e plural','Qual é o plural certo?','📚',qPlural,['m2']],
 ['antonimos','leitura','Palavras contrárias','Antônimos','↔️',qAntonimos,['m2']],
 ['fracdec','contas','Frações e decimais','Fração, número decimal e metade','0,5',qFracDec,['b1']],
 ['perimarea','contas','Perímetro e área','Medir figuras e resolver problemas','📐',qPerimArea,['b1','teen']],
 ['porcent','contas','Porcentagem','Descontos e partes de um total','%',qPorcent,['teen']],
 ['equacao','contas','Equações simples','Descubra o valor de x','x=',qEquacao,['teen']],
 ['potencias','contas','Potências e raízes','Quadrado, cubo e raiz quadrada','x²',qPotencias,['teen']],
 ['figuras','leitura','Figuras de linguagem','Metáfora, comparação e exagero','🎭',qFiguras,['teen']],
 ['maismenos','contas','Onde tem mais?','Compare grupos de figuras','⚖️',qMaisMenos,['pre']],
 ['igual','mente','Qual é igual?','Ache a figura igualzinha','👀',qIgualPre,['pre']],
 ['somanimal','mente','Quem faz esse som?','Ouça e ache o animal','🔊',qSomAnimal,['pre']],
 ['rimas','leitura','Palavras que rimam','Qual palavra rima?','🎵',qRimas,['m1']],
 ['numsil','letras','Quantas sílabas?','Conte os pedacinhos da palavra','👏',qNumSilabas,['m1']],
 ['antesdepois','contas','Antes e depois','Qual número vem antes ou depois?','↔️',qAntesDepois,['m1']],
 ['parimpar','contas','Par ou ímpar?','Descubra o tipo do número','2️⃣',qParImpar,['m1']],
 ['usos','leitura','Escreva sem confusão','Por que, porque, mas, mais, há, a…','✍️',qUsos,['b1','teen']]
];
NEW_ACTS.forEach(a=>{MQ(a[0],a[1],a[5]);MODS[a[1]].acts.push({id:a[0],t:a[2],d:a[3],g:a[4],bands:a[6]});});
/* ========== boas-vindas da Capi: bom dia / boa tarde / boa noite, uma vez por dia por aluno ========== */
function saudacao(){const h=new Date().getHours();return h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite';}
function welcomeText(){
  const nome=P?P.name.split(' ')[0]:'',s=saudacao(),first=!P.gd,n=(typeof streakNow==='function')?streakNow():0,b=band5();
  if(first)return {h:'Oi, '+nome+'! Nós somos a Lia e o Léo',p:s+'! Vamos estudar com você e aprender coisas novas. Vamos começar?',say:s+'! Nós somos a Lia e o Léo. Vamos estudar com você e aprender coisas novas. Vamos começar?'};
  const conv=b==='teen'?'Pronto para o desafio de hoje?':b==='b1'?'Vamos fazer a missão de hoje?':'Vamos aprender alguma coisa hoje?';
  const extra=n>=2?'Você está estudando todos os dias! Continue assim.':'Que bom ver você de novo!';
  return {h:s+', '+nome+'!',p:(n>=2?'Você já estudou '+n+' dias seguidos! Continue assim.':extra)+' '+conv,say:s+'! '+extra+' '+conv};
}
let WELCOME_OPEN=false;
function welcomeShow(){
  if(!P||WELCOME_OPEN||PAUSED||view.name!=='home'||document.querySelector('.ovl'))return;
  const today_=today();if(P.gd===today_)return;
  const w=welcomeText();WELCOME_OPEN=true;
  const d=overlay('<div class="wcap" aria-hidden="true">'+mascot('happy','big')+'</div><h2>'+esc(w.h)+'</h2><p>'+esc(w.p)+'</p><button class="btn primary" id="wcGo" style="--c:var(--c-letras)">Vamos começar!</button><button class="chip" id="wcHear" type="button">🔊 Ouvir</button>','welcome');
  P.gd=today_;save();
  const close=()=>{stopSpeech();d.remove();WELCOME_OPEN=false;};
  d.querySelector('#wcGo').onclick=close;
  d.querySelector('#wcHear').onclick=()=>say([{t:w.say}]);
  setTimeout(()=>{try{d.querySelector('#wcGo').focus();}catch(e){}},50);
  say([{t:w.say}]);
}
(function(){const orig=screens.home;screens.home=m=>{orig(m);setTimeout(welcomeShow,60);};})();
/* ========== resumo da semana para os pais (compartilhar por WhatsApp ou copiar) ========== */
function weekSummary(){
  const lim=Date.now()-7*864e5,L=(P?P.log:[]).filter(e=>e.ts>=lim&&!e.sid&&e.mod!=='pausa'&&e.act!=='pausa');
  const dias=new Set(L.map(e=>{try{return new Date(e.ts).toLocaleDateString('sv-SE');}catch(x){return '';}}));
  const ar={};L.forEach(e=>{const k=e.mod||'';if(!WNAME[k])return;const o=ar[k]||(ar[k]={n:0,ok:0});o.n++;if(e.ok1)o.ok++;});
  const ks=Object.keys(ar),n=L.length,ok=L.filter(e=>e.ok1).length;
  const top=ks.sort((a,b)=>ar[b].n-ar[a].n)[0]||null;
  const fraca=ks.filter(k=>ar[k].n>=5).sort((a,b)=>ar[a].ok/ar[a].n-ar[b].ok/ar[b].n)[0]||null;
  return {n:n,dias:dias.size,pct:n?Math.round(100*ok/n):0,top:top,fraca:fraca&&ar[fraca].ok/ar[fraca].n<0.8?fraca:null,forte:ks.filter(k=>ar[k].n>=5).sort((a,b)=>ar[b].ok/ar[b].n-ar[a].ok/ar[a].n)[0]||null,ar:ar,streak:streakNow(),stars:S.stars};
}
function weekText(){
  const w=weekSummary(),nome=P.name.split(' ')[0];
  if(!w.n)return '📚 '+nome+' ainda não estudou nesta semana no Mundo das Descobertas. Que tal uma missãozinha hoje?';
  let t='📚 Resumo da semana de '+nome+' no Mundo das Descobertas\n\n'
   +'📅 Estudou em '+w.dias+(w.dias===1?' dia':' dias')+' dos últimos 7\n'
   +'✅ '+w.n+' respostas, '+w.pct+'% certas de primeira\n';
  if(w.streak>=2)t+='🔥 '+w.streak+' dias seguidos\n';
  t+='⭐ '+w.stars+' estrelas no total\n';
  if(w.top)t+='🎯 Mais praticou: '+WNAME[w.top]+'\n';
  if(w.forte&&w.forte!==w.fraca&&w.ar[w.forte].ok/w.ar[w.forte].n>=0.8)t+='👏 Foi muito bem em: '+WNAME[w.forte]+'\n';
  if(w.fraca)t+='🌱 Vale reforçar: '+WNAME[w.fraca]+' (com carinho e sem pressa)\n';
  return t+'\nFeito com o Mundo das Descobertas';
}
function weekHTML(){
  const w=weekSummary();
  return `<div class="panel"><h3>Resumo da semana</h3>
  <p>${w.n?`Últimos 7 dias: <b>${w.dias}</b> ${w.dias===1?'dia':'dias'} de estudo, <b>${w.n}</b> respostas, <b>${w.pct}%</b> certas de primeira.${w.top?' Mais praticou: '+esc(WNAME[w.top])+'.':''}${w.fraca?' Vale reforçar: '+esc(WNAME[w.fraca])+'.':''}`:'Ainda não há respostas nos últimos 7 dias.'}</p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="weekWa">Enviar pelo WhatsApp</button><button class="btn" data-act="weekCopy">Copiar resumo</button></div>
  <textarea id="weekBox" class="inp" hidden rows="7" aria-label="Resumo para copiar"></textarea></div>`;
}
actions.weekWa=()=>{const u='https://wa.me/?text='+encodeURIComponent(weekText());try{window.open(u,'_blank','noopener');}catch(e){location.href=u;}};
actions.weekCopy=()=>{
  const t=weekText(),box=$('#weekBox'),fb=()=>{if(box){box.hidden=false;box.value=t;box.focus();box.select();}};
  try{navigator.clipboard.writeText(t).then(()=>{const b=$('[data-act="weekCopy"]');if(b)b.textContent='Copiado!';},fb);}catch(e){fb();}
};
(function(){const orig=screens.parents;screens.parents=m=>{orig(m);const p=m.querySelector('.panel');if(p&&P)p.insertAdjacentHTML('beforebegin',weekHTML());};})();
/* ========== área profissional: marca, relatório com gráficos e painel de alunos ========== */
/* ---- marca do profissional / escola (aparece no cabeçalho do relatório) ---- */
const brand=()=>S.brand||{};
function brandHeadHTML(){
  const b=brand();if(!b.nome&&!b.logo)return '';
  const info=[b.reg,b.contato,b.cidade].filter(Boolean).map(esc).join(' · ');
  return `<div class="brandhead">${b.logo?`<img src="${b.logo}" alt="Logo de ${esc(b.nome||'profissional')}">`:''}<div><b>${esc(b.nome||'')}</b>${info?`<span>${info}</span>`:''}</div></div>`;
}
function brandFootHTML(){
  const b=brand();if(!b.nome&&!b.contato)return '';
  return `<p class="foot brandfoot">${[b.nome,b.reg,b.contato,b.cidade].filter(Boolean).map(esc).join(' · ')}</p>`;
}
function brandPanelHTML(){
  const b=brand();
  return `<div class="panel" id="brandPanel"><h3>Minha marca nos relatórios${proLock()}</h3>
  <p>Nome, registro profissional e contato aparecem no cabeçalho do relatório impresso. Ficam só neste aparelho.</p>
  <label class="fl" for="br-nome">Nome do profissional ou da escola</label><input id="br-nome" class="inp" maxlength="80" value="${esc(b.nome||'')}" autocomplete="off">
  <label class="fl" for="br-reg">Registro profissional (opcional, ex.: CRP, CRPPSP ou RM)</label><input id="br-reg" class="inp" maxlength="40" value="${esc(b.reg||'')}" autocomplete="off">
  <label class="fl" for="br-contato">Contato (telefone ou e-mail)</label><input id="br-contato" class="inp" maxlength="80" value="${esc(b.contato||'')}" autocomplete="off">
  <label class="fl" for="br-cidade">Cidade (opcional)</label><input id="br-cidade" class="inp" maxlength="50" value="${esc(b.cidade||'')}" autocomplete="off">
  <div class="brandlogo" id="brLogoBox">${b.logo?`<img src="${b.logo}" alt="Logo atual">`:'<span class="hint">Sem logo</span>'}</div>
  <div class="row"><label class="btn" for="br-logo" style="cursor:pointer">${b.logo?'Trocar logo':'Escolher logo'}</label><input id="br-logo" type="file" accept="image/png,image/jpeg,image/webp" hidden>${b.logo?'<button class="btn" data-act="brandLogoOff">Tirar logo</button>':''}</div>
  <p class="hint" id="brandMsg" role="status"></p></div>`;
}
function brandSave(){
  const g=id=>{const e=document.getElementById(id);return e?e.value.trim():'';};
  S.brand=Object.assign({},S.brand||{},{nome:g('br-nome'),reg:g('br-reg'),contato:g('br-contato'),cidade:g('br-cidade')});save();
  const m=$('#brandMsg');if(m)m.textContent='Salvo.';
}
function brandLogoFile(f){
  const m=$('#brandMsg');if(!f)return;
  if(f.size>6e6){if(m)m.textContent='Imagem muito grande. Use uma de até 6 MB.';return;}
  const rd=new FileReader();
  rd.onload=()=>{const im=new Image();im.onload=()=>{
    try{
      const W=360,H=140,k=Math.min(1,W/im.width,H/im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
      const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
      S.brand=Object.assign({},S.brand||{},{logo:c.toDataURL('image/png')});save();
      const box=$('#brLogoBox');if(box)box.innerHTML='<img src="'+S.brand.logo+'" alt="Logo atual">';
      if(m)m.textContent='Logo salva.';
    }catch(e){if(m)m.textContent='Não consegui usar essa imagem.';}
  };im.onerror=()=>{if(m)m.textContent='Não consegui abrir essa imagem.';};im.src=rd.result;};
  rd.onerror=()=>{if(m)m.textContent='Não consegui ler o arquivo.';};rd.readAsDataURL(f);
}
actions.brandLogoOff=()=>{if(S.brand){delete S.brand.logo;save();}render();};
(function(){const orig=screens.parents;screens.parents=m=>{orig(m);
  const lp=m.querySelector('.panel');if(!lp)return;
  const pans=m.querySelectorAll('.panel');let anchor=pans[0];
  anchor.insertAdjacentHTML('afterend',brandPanelHTML());
  ['br-nome','br-reg','br-contato','br-cidade'].forEach(id=>{const e=document.getElementById(id);if(e)e.onchange=brandSave;if(e)e.oninput=()=>{clearTimeout(brandSave.t);brandSave.t=setTimeout(brandSave,500);};});
  const lg=document.getElementById('br-logo');if(lg)lg.onchange=()=>brandLogoFile(lg.files&&lg.files[0]);
};})();

/* ---- relatório: resumo, gráfico por área e evolução ---- */
const BCOL={aut:'#2f8f4e',des:'#d28a00',apo:'#c2410c',insuf:'#8a8a8a'};
function summaryHTML(R){
  const st=R.st;if(!st.length)return '';
  const n=st.reduce((a,s)=>a+s.n,0),c=st.reduce((a,s)=>a+s.c,0),p=n?Math.round(100*c/n):0;
  const fortes=st.filter(s=>s.n>=3&&s.p>=80).sort((a,b)=>b.p-a.p).slice(0,3).map(s=>s.name);
  const atencao=st.filter(s=>s.n>=3&&s.p<50).sort((a,b)=>a.p-b.p).slice(0,3).map(s=>s.name);
  const li=a=>a.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="foot" style="margin:2px 0">nenhuma área nessa faixa</p>';
  return `<div class="kpis"><div class="kpi"><b>${p}%</b><span>acertos na 1ª tentativa</span></div><div class="kpi"><b>${n}</b><span>itens respondidos</span></div><div class="kpi"><b>${st.length}</b><span>áreas observadas</span></div></div>
  <div class="two"><div><h3 class="sm">Pontos fortes</h3>${li(fortes)}</div><div><h3 class="sm">Pontos de atenção</h3>${li(atencao)}</div></div>`;
}
function areaChart(st){
  if(!st.length)return '';
  return `<div class="achart" role="img" aria-label="Gráfico de desempenho por área">${st.map(s=>`<div class="arow"><span class="an">${esc(s.name)}</span><span class="ab"><i style="width:${Math.max(2,s.p)}%;background:${BCOL[s.b]||BCOL.insuf}"></i></span><span class="av">${s.p}%<small> (${s.c}/${s.n})</small></span></div>`).join('')}
  <div class="alegend"><span><i style="background:${BCOL.aut}"></i>80% ou mais</span><span><i style="background:${BCOL.des}"></i>50% a 79%</span><span><i style="background:${BCOL.apo}"></i>abaixo de 50%</span><span><i style="background:${BCOL.insuf}"></i>poucos itens</span></div></div>`;
}
const LCOL=['#1f5fbf','#c2410c','#2f8f4e','#7c3aed','#b8860b','#0e7490','#be185d','#4b5563','#65a30d','#9a3412'];
function evolChart(){
  const ev=evolution();if(ev.cols.length<2||!ev.rows.length)return '';
  const W=700,H=250,L=44,R=190,T=14,B=44,n=ev.cols.length,x=i=>L+(W-L-R)*(i/(n-1)),y=p=>T+(H-T-B)*(1-p/100);
  let g='';[0,25,50,75,100].forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#d9d9d9" stroke-width="1"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#555">${v}%</text>`;});
  ev.cols.forEach((c,i)=>{g+=`<text x="${x(i)}" y="${H-B+18}" text-anchor="middle" font-size="11" fill="#555">${esc(fmtDate(c.s.ts).slice(0,5))}</text>`;});
  let lines='',lab='';
  ev.rows.forEach((r,k)=>{
    const col=LCOL[k%LCOL.length],pts=r.v.map((v,i)=>v?[x(i),y(v.p)]:null);
    let d='';pts.forEach(p=>{if(p)d+=(d?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);});
    lines+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2"/>`+pts.map(p=>p?`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="${col}"/>`:'').join('');
  });
  const ends=ev.rows.map((r,k)=>{let li=-1;r.v.forEach((v,i)=>{if(v)li=i;});return {k:k,name:r.name,yy:li>=0?y(r.v[li].p):0};}).sort((a,b)=>a.yy-b.yy);
  let last=-99;ends.forEach(e=>{let yy=Math.max(e.yy,last+13);last=yy;lab+=`<text x="${W-R+8}" y="${yy+4}" font-size="11" fill="${LCOL[e.k%LCOL.length]}" font-weight="700">${esc(e.name.length>28?e.name.slice(0,27)+'…':e.name)}</text>`;});
  return `<div class="evchart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do desempenho por área entre as aplicações" xmlns="http://www.w3.org/2000/svg">${g}${lines}${lab}</svg></div>`;
}
/* encaixa as novas partes no relatório existente */
(function(){
  const sh=sheetHTML;
  sheetHTML=function(R){
    let h=sh(R);
    h=h.replace('<h2>Relatório de observação pedagógica</h2>',brandHeadHTML()+'<h2>Relatório de observação pedagógica</h2>');
    h=h.replace('<h3>Desempenho por área</h3>','<h3>Resumo</h3>'+summaryHTML(R)+'<h3>Desempenho por área</h3>'+areaChart(R.st));
    h=h.replace('<h3>Evolução entre aplicações</h3>','<h3>Evolução entre aplicações</h3>'+evolChart());
    h=h.replace('<p class="foot">Contém dados pessoais',brandFootHTML()+'<p class="foot">Contém dados pessoais');
    return h;
  };
  const rt=reportText;
  reportText=function(R){const b=brand(),t=rt(R);return (b.nome?[b.nome,b.reg,b.contato,b.cidade].filter(Boolean).join(' | ')+'\n':'')+t;};
  const rp=screens.report;
  screens.report=function(m,arg){if(P&&P.rep&&!P.rep.by&&brand().nome)P.rep.by=brand().nome+(brand().reg?' ('+brand().reg+')':'');rp(m,arg);};
})();

/* ---- painel de alunos: busca, filtros, status e atalhos ---- */
let PQ='',PTUR='',PST='',PSORT='nome';
const DAY=864e5;
function painelRows(){
  const t0=new Date();t0.setHours(0,0,0,0);const hoje=t0.getTime();
  return S.profiles.map(p=>{
    const lg=p.log&&p.log.length?p.log[p.log.length-1].ts:0,dias=lg?Math.floor((hoje-new Date(lg).setHours(0,0,0,0))/DAY):null;
    const st=!lg?'nunca':dias<=0?'hoje':dias<=7?'semana':'parado';
    const done=(p.sessions||[]).filter(s=>s.done),ls=done.length?done[done.length-1].ts:0;
    const rounds=Object.keys(p.rounds||{}).reduce((s,k)=>s+(+p.rounds[k]||0),0);
    return {id:p.id,name:p.name||'',klass:p.klass||'',grade:p.grade||'',lg:lg,dias:dias,st:st,ls:ls,nsess:done.length,rounds:rounds,stars:p.stars||0,streak:(p.streak&&p.streak.last&&(dias!=null&&dias<=1))?(p.streak.n||0):0};
  });
}
const PST_LAB={hoje:'Ativo hoje',semana:'Ativo na semana',parado:'Parado',nunca:'Sem atividade'};
function painelList(){
  let r=painelRows();
  const q=PQ.trim().toLowerCase();
  if(q)r=r.filter(x=>(x.name+' '+x.klass+' '+x.grade).toLowerCase().indexOf(q)>=0);
  if(PTUR)r=r.filter(x=>x.klass===PTUR);
  if(PST)r=r.filter(x=>PST==='ativos'?(x.st==='hoje'||x.st==='semana'):x.st===PST);
  r.sort((a,b)=>PSORT==='ultima'?(b.lg-a.lg):PSORT==='rodadas'?(b.rounds-a.rounds):PSORT==='parados'?((b.dias==null?9999:b.dias)-(a.dias==null?9999:a.dias)):a.name.localeCompare(b.name,'pt-BR'));
  return r;
}
function painelCards(){
  const r=painelList();
  if(!r.length)return '<p class="hint">Nenhum aluno encontrado com esses filtros.</p>';
  return r.map(x=>`<article class="pcard st-${x.st}"><div class="pc-h"><b>${esc(x.name)}</b><span class="pst ${x.st}">${PST_LAB[x.st]}</span></div>
  <p class="pc-s">${[x.klass,x.grade].filter(Boolean).map(esc).join(' · ')||'sem turma'}</p>
  <p class="pc-m">${x.lg?'Última atividade: '+fmtDate(x.lg)+(x.dias>0?' ('+x.dias+(x.dias===1?' dia':' dias')+' atrás)':' (hoje)'):'Ainda não usou o app'}<br>${x.rounds} ${x.rounds===1?'rodada':'rodadas'} · ${x.streak?x.streak+' dias seguidos · ':''}${x.nsess?x.nsess+(x.nsess===1?' avaliação guiada':' avaliações guiadas')+' (última '+fmtDate(x.ls)+')':'sem avaliação guiada'}</p>
  <div class="row"><button class="btn primary" data-act="pRep" data-id="${esc(x.id)}">Relatório</button><button class="btn" data-act="pAv" data-id="${esc(x.id)}">Avaliar</button></div></article>`).join('');
}
screens.painel=m=>{
  if(!P)return go('who');
  const all=painelRows(),ts=turmas();
  const ativos=all.filter(x=>x.st==='hoje'||x.st==='semana').length,parados=all.filter(x=>x.st==='parado').length,nunca=all.filter(x=>x.st==='nunca').length;
  const mes=Date.now()-30*DAY,aval=S.profiles.reduce((a,p)=>a+(p.sessions||[]).filter(s=>s.done&&s.ts>=mes).length,0);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Painel de alunos</h2>
  <p class="msub">Veja quem está estudando, quem parou e vá direto ao relatório ou à avaliação de cada aluno.</p>
  <div class="kpis pk"><div class="kpi"><b>${all.length}</b><span>alunos</span></div><div class="kpi"><b>${ativos}</b><span>ativos nos últimos 7 dias</span></div><div class="kpi${parados?' warn':''}"><b>${parados}</b><span>parados há mais de 7 dias</span></div><div class="kpi"><b>${aval}</b><span>avaliações nos últimos 30 dias</span></div></div>
  ${parados+nunca?`<div class="panel palert" role="status"><p><b>${parados?parados+(parados===1?' aluno está':' alunos estão')+' sem atividade há mais de 7 dias.':''}${nunca?' '+nunca+(nunca===1?' aluno ainda não usou':' alunos ainda não usaram')+' o app.':''}</b></p><div class="row"><button class="btn" data-act="pFiltro" data-v="parado">Ver parados</button>${nunca?'<button class="btn" data-act="pFiltro" data-v="nunca">Ver sem atividade</button>':''}</div></div>`:''}
  <div class="panel"><label class="fl" for="pq">Buscar aluno</label><input id="pq" class="inp" type="search" placeholder="Nome, turma ou ano" value="${esc(PQ)}" autocomplete="off">
  <div class="pfil"><div><label class="fl" for="pt">Turma</label><select id="pt" class="inp"><option value="">Todas</option>${ts.map(t=>`<option value="${esc(t)}"${t===PTUR?' selected':''}>${esc(t)}</option>`).join('')}</select></div>
  <div><label class="fl" for="ps">Situação</label><select id="ps" class="inp">${[['','Todas'],['ativos','Ativos (7 dias)'],['hoje','Ativos hoje'],['parado','Parados'],['nunca','Sem atividade']].map(o=>`<option value="${o[0]}"${o[0]===PST?' selected':''}>${o[1]}</option>`).join('')}</select></div>
  <div><label class="fl" for="po">Ordenar por</label><select id="po" class="inp">${[['nome','Nome'],['ultima','Atividade mais recente'],['parados','Parados há mais tempo'],['rodadas','Mais rodadas']].map(o=>`<option value="${o[0]}"${o[0]===PSORT?' selected':''}>${o[1]}</option>`).join('')}</select></div></div></div>
  <div class="pgrid" id="plist">${painelCards()}</div>
  <div class="row"><button class="btn" data-go="turma">Relatório da turma</button><button class="btn" data-go="escola">Painel da escola</button></div>`;
  const redraw=()=>{const l=$('#plist',m);if(l)l.innerHTML=painelCards();};
  $('#pq',m).oninput=e=>{PQ=e.target.value;redraw();};
  $('#pt',m).onchange=e=>{PTUR=e.target.value;redraw();};
  $('#ps',m).onchange=e=>{PST=e.target.value;redraw();};
  $('#po',m).onchange=e=>{PSORT=e.target.value;redraw();};
};
actions.pFiltro=b=>{PST=b.dataset.v;render();};
actions.pRep=b=>{setProfile(b.dataset.id);go('report');};
actions.pAv=b=>{setProfile(b.dataset.id);go('aval');};
/* ===== v61: Capi reage no jogo, resumo do dia e celebração da missão ===== */
function dayAdd(ok,tot){
  if(!P)return {ok:ok,tot:tot};
  if(!P.dsum||P.dsum.d!==today())P.dsum={d:today(),ok:0,tot:0};
  P.dsum.ok+=ok;P.dsum.tot+=tot;save();
  return P.dsum;
}
function missionDoneNow(t){
  if(!P)return null;
  const d=S.day.d===today()?S.day.m:{};
  if(!worlds().every(k=>d[k]))return null;
  if(P.mdone===today())return null;
  P.mdone=today();save();
  const pct=t.tot?Math.round(100*t.ok/t.tot):0;
  return {ico:'🏅',title:'Missão de hoje cumprida!',sub:'Hoje você acertou '+t.ok+' de '+t.tot+' de primeira ('+pct+'%). Volte amanhã para mais!'};
}
/* Capi: sequência de acertos + estrelinha voando */
const _capiSet0=capiSet;
capiSet=function(m,st,txt){
  const c=$('#capi',m);
  if(c){
    if(st==='happy'){c.dataset.sk=(+c.dataset.sk||0)+1;}
    else if(st==='try'){c.dataset.sk=0;}
    const n=+c.dataset.sk||0;
    if(st==='happy'&&n>=3&&!txt)txt='Sequência de '+n+' acertos! 🔥';
  }
  _capiSet0(m,st,txt);
  if(c&&st==='happy'&&S.anim!==false){
    const f=document.createElement('span');f.className='plus1';f.textContent='+1 ⭐';f.setAttribute('aria-hidden','true');
    c.appendChild(f);setTimeout(()=>f.remove(),1100);
  }
};
/* ===== v63: anéis no Meu Progresso, tela vazia com Capi, área dos adultos sóbria ===== */
function ringSVG(pct,color,big,small){
  const R=38,C=2*Math.PI*R,p=Math.max(0,Math.min(100,pct));
  return '<svg viewBox="0 0 100 100" class="ring" role="img" aria-label="'+esc(big)+' '+esc(small)+'"><circle cx="50" cy="50" r="'+R+'" fill="none" stroke="rgba(120,140,200,.22)" stroke-width="11"/><circle cx="50" cy="50" r="'+R+'" fill="none" stroke="'+color+'" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(C*p/100).toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 50 50)"/><text x="50" y="54" text-anchor="middle" class="rbig">'+esc(big)+'</text></svg>';
}
(function(){
  const orig=screens.progress;
  screens.progress=m=>{
    orig(m);
    const ri=rankInfo(),d=S.day.d===today()?S.day.m:{},W=worlds(),done=W.filter(k=>d[k]).length;
    const tot=W.reduce((a,k)=>a+roundsOf(k),0);
    const rings='<div class="rings">'
      +'<div class="rg">'+ringSVG(100*done/W.length,'#19A974',done+'/'+W.length,'missões hoje')+'<small>Missões de hoje</small></div>'
      +'<div class="rg">'+ringSVG(ri.pct,'#2F78E6',ri.pct+'%','nível')+'<small>Rumo a '+esc(ri.next?ri.next[1]:ri.name)+'</small></div>'
      +'<div class="rg">'+ringSVG(Math.min(100,100*streakNow()/7),'#FF7A3D','🔥'+streakNow(),'dias seguidos')+'<small>Dias seguidos</small></div></div>';
    const h=m.querySelector('.mtitle');
    if(h)h.insertAdjacentHTML('afterend',rings+worldBars());
    if(!tot){
      const last=m.querySelector('.xp:last-of-type');
      if(last)last.insertAdjacentHTML('beforebegin','<div class="empty"><div class="capi" data-st="idle">'+mascot('happy','sm')+'</div><p><b>Vamos começar?</b><br>Faça a primeira rodada e o seu progresso aparece aqui.</p><button class="btn primary" data-go="home">Ir para a missão</button></div>');
    }
  };
})();

/* Desempenho por mundo (todas as respostas já registradas) */
function worldBars(){
  const ar={};(P&&P.log?P.log:[]).filter(e=>!e.sid&&WNAME[e.mod||'']).forEach(e=>{const o=ar[e.mod]||(ar[e.mod]={n:0,ok:0});o.n++;if(e.ok1)o.ok++;});
  const ks=worlds().filter(k=>WNAME[k]);
  if(!ks.length)return '';
  const rows=ks.map(k=>{const o=ar[k],pc=o&&o.n?Math.round(100*o.ok/o.n):null;
    return '<div class="wb" style="--c:var(--c-'+k+')"><span class="wbn">'+esc(WNAME[k])+'</span><span class="wbt" role="img" aria-label="'+(pc===null?'ainda sem respostas':pc+'% de acerto')+'"><i style="width:'+(pc===null?0:pc)+'%"></i></span><b>'+(pc===null?'—':pc+'%')+'</b></div>';}).join('');
  return '<div class="panel wbox"><h3>Desempenho por mundo</h3><p class="wbs">Respostas certas de primeira.</p>'+rows+'</div>';
}
/* ===== v64: modo noite, apresentação inicial e abertura ===== */
function noiteOn(){return false;} /* modo noite removido: o app fica sempre no visual de dia */
const _applyPrefs0=applyPrefs;
applyPrefs=function(){
  _applyPrefs0();
  const r=document.documentElement;
  if(noiteOn())r.setAttribute('data-theme','dark');else r.removeAttribute('data-theme');
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',noiteOn()?'#11173A':'#3B5BDB');
};
/* apresentação: 3 telas curtas, só na primeira vez de cada aluno */
const ONB=[
  {i:'🎒',h:'Sua missão do dia',p:'Todo dia tem uma missão com várias áreas: letras, números, leitura e mais. É só tocar no botão grande.',say:'Todo dia tem uma missão com várias áreas. É só tocar no botão grande.'},
  {i:'⭐',h:'Ganhe estrelas',p:'Cada resposta certa vale estrela. Com estrelas você sobe de nível e ganha figurinhas e roupas para a Lia e o Léo.',say:'Cada resposta certa vale estrela. Com estrelas você sobe de nível e ganha figurinhas.'},
  {i:'🔊',h:'Eu leio para você',p:'Toque nos botões de som quando quiser ouvir de novo. Pode errar à vontade: eu ajudo você a tentar outra vez!',say:'Toque nos botões de som quando quiser ouvir de novo. Pode errar à vontade, eu ajudo você.'}
];
let ONB_OPEN=false;
const _welcomeShow0=welcomeShow;
welcomeShow=function(){
  if(P&&!P.onb&&!ONB_OPEN&&!PAUSED&&view.name==='home'&&!document.querySelector('.ovl'))return onbShow(0);
  _welcomeShow0();
};
function onbShow(i){
  ONB_OPEN=true;
  const o=ONB[i],last=i===ONB.length-1;
  document.querySelectorAll('.ovl.onb').forEach(x=>x.remove());
  const d=overlay('<div class="onbi" aria-hidden="true">'+o.i+'</div><h2>'+esc(o.h)+'</h2><p>'+esc(o.p)+'</p><div class="onbd" aria-hidden="true">'+ONB.map((_,j)=>'<i'+(j===i?' class="on"':'')+'></i>').join('')+'</div><button class="btn primary" id="onbGo" style="--c:var(--c-letras)">'+(last?'Entendi!':'Próximo')+'</button><button class="chip" id="onbHear" type="button">🔊 Ouvir</button>'+(last?'':'<button class="chip" id="onbSkip" type="button">Pular</button>'),'onb');
  const fin=()=>{stopSpeech();d.remove();ONB_OPEN=false;P.onb=1;save();setTimeout(_welcomeShow0,60);};
  d.querySelector('#onbGo').onclick=()=>{stopSpeech();if(last)fin();else onbShow(i+1);};
  d.querySelector('#onbHear').onclick=()=>say([{t:o.say}]);
  const sk=d.querySelector('#onbSkip');if(sk)sk.onclick=fin;
  setTimeout(()=>{try{d.querySelector('#onbGo').focus();}catch(e){}},50);
  if(i===0)say([{t:o.say}]);
}
/* abertura com a Capi (some quando o app carrega) */
(function(){
  try{
    const a=document.getElementById('app');if(!a||document.getElementById('splash'))return;
    const s=document.createElement('div');s.id='splash';s.setAttribute('aria-hidden','true');
    s.innerHTML='<div class="spc">'+mascot('happy','big')+'</div><div class="spt">Mundo das <b>Descobertas</b></div>';
    try{const lg=new Image();lg.onload=()=>{const t=s.querySelector('.spt');if(t)t.innerHTML='<img src="a-logo.png" alt="" style="width:min(70vw,320px);height:auto">';};lg.src='a-logo.png';const cp=new Image();cp.onload=()=>{const m=s.querySelector('img.mascot');if(m)m.src='a-capi-oi.png';};cp.src='a-capi-oi.png';}catch(e){}
    document.body.appendChild(s);
    setTimeout(()=>{s.classList.add('out');setTimeout(()=>s.remove(),500);},900);
  }catch(e){}
})();
/* ===== v66: céu pela hora, Capi viva, cartão de resumo para compartilhar ===== */
function todSet(){
  const t='manha'; /* céu fixo de dia */
  if(document.documentElement.dataset.tod!==t)document.documentElement.dataset.tod=t;
}
todSet();
/* cartão de resumo semanal como imagem */
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function weekCard(){
  return new Promise(res=>{
    const w=weekSummary(),nome=P.name.split(' ')[0],W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const c=cv.getContext('2d'),F='Fredoka,"Trebuchet MS",system-ui,sans-serif';
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6DB8FF');g.addColorStop(.55,'#CFE8FF');g.addColorStop(1,'#B7E48B');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.35)';[[160,180,90],[900,140,60],[820,300,110]].forEach(a=>{c.beginPath();c.arc(a[0],a[1],a[2],0,7);c.fill();});
    c.fillStyle='#14246B';c.textAlign='center';c.font='700 46px '+F;c.fillText('Resumo da semana',W/2,120);
    c.font='800 96px '+F;c.fillText(nome,W/2,230);
    const card=(x,y,ww,hh,big,small,col)=>{c.save();c.shadowColor='rgba(30,60,140,.3)';c.shadowBlur=30;c.shadowOffsetY=12;c.fillStyle='#fff';rrect(c,x,y,ww,hh,44);c.fill();c.restore();c.fillStyle=col;c.font='800 100px '+F;c.fillText(big,x+ww/2,y+hh/2+14);c.fillStyle='#4A5B94';c.font='700 34px '+F;c.fillText(small,x+ww/2,y+hh-34);};
    card(70,290,300,250,w.dias+'/7','dias estudados','#2160CC');
    card(390,290,300,250,w.pct+'%','de acerto','#3E9A22');
    card(710,290,300,250,String(w.n),'respostas','#E06F0B');
    c.fillStyle='#14246B';c.font='700 42px '+F;
    const L=[];if(w.streak>=2)L.push('🔥 '+w.streak+' dias seguidos');L.push('⭐ '+w.stars+' estrelas');if(w.top)L.push('🎯 Mais praticou: '+WNAME[w.top]);
    if(w.forte&&w.ar[w.forte].ok/w.ar[w.forte].n>=.8)L.push('👏 Foi muito bem em '+WNAME[w.forte]);
    L.slice(0,4).forEach((t,i)=>{c.save();c.fillStyle='rgba(255,255,255,.9)';rrect(c,90,590+i*100,900,80,40);c.fill();c.restore();c.fillStyle='#14246B';c.textAlign='left';c.fillText(t,130,646+i*100);});
    c.textAlign='center';
    const fim=()=>{
      const b=(S.brand&&S.brand.nome)||'Mundo das Descobertas';
      c.fillStyle='#14246B';c.font='800 44px '+F;c.fillText(b,W/2,H-70);
      cv.toBlob(res,'image/png');
    };
    const im=new Image();im.onload=()=>{const s=360;const hh=s*im.height/im.width;c.drawImage(im,W-s-40,H-hh-150,s,hh);fim();};im.onerror=fim;im.src=MIMG.capy;
  });
}
actions.weekImg=async()=>{
  const btn=$('[data-act="weekImg"]');if(btn)btn.textContent='Criando…';
  try{
    const blob=await weekCard(),file=new File([blob],'resumo-semana.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:'Resumo da semana no Mundo das Descobertas'});}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='resumo-semana.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}
  }catch(e){}
  if(btn)btn.textContent='Compartilhar cartão (imagem)';
};
(function(){const o=weekHTML;weekHTML=function(){return o().replace('<button class="btn" data-act="weekCopy">','<button class="btn" data-act="weekImg">Compartilhar cartão (imagem)</button><button class="btn" data-act="weekCopy">');};})();
/* ===== v67: toque (ripple), vibração, estrelas que pulam, cabeçalho em vidro ===== */
(function(){
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ripple */
  if(!reduce)document.addEventListener('pointerdown',e=>{
    const b=e.target.closest&&e.target.closest('.btn,.opt,.mtile,.act,.chip,.chal');
    if(!b||b.disabled)return;
    const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height)*1.4,s=document.createElement('span');
    s.className='rpl';s.style.cssText='width:'+d+'px;height:'+d+'px;left:'+(e.clientX-r.left-d/2)+'px;top:'+(e.clientY-r.top-d/2)+'px';
    if(getComputedStyle(b).position==='static')b.style.position='relative';
    b.style.overflow=b.style.overflow||'hidden';
    b.appendChild(s);setTimeout(()=>s.remove(),620);
  },{passive:true});
  /* estrelas pulam quando aumentam */
  let last=null;
  new MutationObserver(()=>{
    const n=document.getElementById('starN');if(!n)return;
    const v=+n.textContent;
    if(last!==null&&v>last){const sp=n.closest('.starpill');if(sp&&!reduce){sp.classList.remove('bump');void sp.offsetWidth;sp.classList.add('bump');}}
    last=v;
  }).observe(document.body,{subtree:true,childList:true,characterData:true});
  /* cabeçalho ganha vidro ao rolar */
  const onScroll=()=>document.body.classList.toggle('scrolled',(window.scrollY||0)>8);
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
})();
/* vibração leve ao acertar/errar (celulares que suportam) */
(function(){
  const o=capiSet;
  capiSet=function(m,st,txt){
    try{if(navigator.vibrate&&S.sound!==false){if(st==='happy')navigator.vibrate(18);else if(st==='try')navigator.vibrate([12,40,12]);}}catch(e){}
    return o(m,st,txt);
  };
})();
/* ===== v68: cenário ilustrado atrás do app ===== */
(function(){
  if(document.getElementById('scene'))return;
  const d=document.createElement('div');d.id='scene';d.setAttribute('aria-hidden','true');
  d.innerHTML='<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">'
  +'<g class="cl c1"><ellipse cx="70" cy="150" rx="46" ry="16"/><ellipse cx="102" cy="140" rx="34" ry="18"/><ellipse cx="46" cy="144" rx="28" ry="13"/></g>'
  +'<g class="cl c2"><ellipse cx="310" cy="230" rx="52" ry="17"/><ellipse cx="338" cy="218" rx="34" ry="18"/><ellipse cx="282" cy="224" rx="30" ry="13"/></g>'
  +'<g class="cl c3"><ellipse cx="190" cy="80" rx="40" ry="13"/><ellipse cx="214" cy="72" rx="28" ry="14"/></g>'
  +'<path class="h0" d="M0 610 Q90 560 190 600 T400 585 V800 H0Z"/>'
  +'<g class="castle"><rect x="300" y="520" width="14" height="46"/><rect x="322" y="505" width="16" height="62"/><rect x="346" y="528" width="14" height="38"/><path class="rf" d="M297 520 l10-18 l10 18Z M319 505 l11-22 l11 22Z M343 528 l10-16 l10 16Z"/></g>'
  +'<path class="h1" d="M0 650 Q110 596 220 640 T400 626 V800 H0Z"/>'
  +'<path class="h2" d="M0 700 Q120 660 240 696 T400 680 V800 H0Z"/>'
  +'<g class="tr"><rect x="28" y="640" width="8" height="40"/><circle cx="32" cy="628" r="26"/><circle cx="52" cy="644" r="18"/><rect x="356" y="650" width="8" height="40"/><circle cx="360" cy="636" r="28"/><circle cx="338" cy="654" r="17"/></g>'
  +'<path class="h3" d="M0 740 Q130 710 260 738 T400 726 V800 H0Z"/></svg>';
  document.body.insertBefore(d,document.body.firstChild);
})();
/* ===== v69: artes opcionais (logo, cenários, poses da Capi) — se o arquivo existir, o app usa; senão mantém o visual atual ===== */
const ARTE={};
(function(){
  const L={logo:'a-logo.png',cenDia:'a-cenario-dia.jpg',cenNoite:'a-cenario-noite.jpg',capi:'a-capi-oi.png',festa:'a-capi-festa.png',pensando:'a-capi-pensando.png',leitura:'a-capi-leitura.png',medalha:'a-medalha.png'};
  const root=document.documentElement;
  Object.keys(L).forEach(k=>{
    const im=new Image();
    im.onload=()=>{ARTE[k]=L[k];root.classList.add('art-'+k);root.style.setProperty('--art-'+k,'url('+L[k]+')');if(k==='capi'){try{MIMG.capy=L[k];document.querySelectorAll('img.mascot').forEach(x=>{if(x.getAttribute('src')!==L[k])x.setAttribute('src',L[k]);});}catch(e){}}};
    im.src=L[k];
  });
})();
function arteSwap(root,key){
  if(!ARTE[key])return;
  const im=root&&root.querySelector&&root.querySelector('img.mascot');
  if(!im)return;
  if(!im.dataset.orig)im.dataset.orig=im.getAttribute('src');
  if(im.getAttribute('src')!==ARTE[key])im.setAttribute('src',ARTE[key]);
}
(function(){
  const o=capiSet;
  capiSet=function(m,st,txt){
    o(m,st,txt);
    const c=$('#capi',m);if(!c)return;
    if(st==='happy'&&ARTE.festa)arteSwap(c,'festa');
    else if(st==='try'&&ARTE.pensando)arteSwap(c,'pensando');
    else{const im=c.querySelector('img.mascot');if(im&&im.dataset.orig&&im.getAttribute('src')!==im.dataset.orig)im.setAttribute('src',im.dataset.orig);}
  };
  const h=screens.home;
  screens.home=function(m){
    h.apply(this,arguments);
    const noite=document.documentElement.dataset.tod==='noite'||document.documentElement.getAttribute('data-theme')==='dark';
    if(noite&&ARTE.leitura)arteSwap(m.querySelector('.mcap'),'leitura');
  };
})();
/* ===== v70: baú diário (+3 estrelas por dia), abertura e apresentação com a arte nova ===== */
function bauPronto(){return !!P&&S.reinf==='stars'&&P.chest!==today();}
(function(){
  const o=headerHTML;
  headerHTML=function(){
    let h=o();
    if(bauPronto())h=h.replace('<div class="tools">','<div class="tools"><button class="iconbtn chest" data-act="bau" aria-label="Abrir o baú do dia: ganhe 3 estrelas">🎁</button>');
    return h;
  };
})();
actions.bau=()=>{
  if(!bauPronto())return;
  P.chest=today();save();addStars(3);confetti();
  const d=overlay('<div class="bauico" aria-hidden="true">🎁</div><h2>Baú aberto!</h2><p>Você ganhou <b>3 ⭐</b> de presente.<br>Volte amanhã para abrir outro!</p><button class="btn primary" id="bauOk" style="--c:var(--c-ingles)">Que legal!</button>','bau');
  const fecha=()=>{stopSpeech();d.remove();const h=$('.top');if(h)h.outerHTML=headerHTML();};
  d.querySelector('#bauOk').onclick=fecha;
  setTimeout(()=>{try{d.querySelector('#bauOk').focus();}catch(e){}},50);
  say([{t:'Baú aberto! Você ganhou três estrelas de presente.'}]);
};
/* ========== v71: faíscas de estrela quando acerta ========== */
(function(){
  if(typeof MutationObserver==='undefined')return;
  const root=document.getElementById('app');if(!root)return;
  const mo=new MutationObserver(ms=>{
    for(const m of ms){
      if(m.type!=='attributes'||m.attributeName!=='class')continue;
      const t=m.target;
      if(!t.classList||!t.classList.contains('right')||!t.classList.contains('opt')||t.__sp)continue;
      t.__sp=1;
      if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
      const r=t.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
      for(let i=0;i<9;i++){
        const s=document.createElement('span');s.className='spark';s.textContent=i%3?'⭐':'✨';
        const a=Math.PI*2*i/9,d=50+Math.random()*40;
        s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');
        document.body.appendChild(s);setTimeout(()=>s.remove(),850);
      }
    }
  });
  mo.observe(root,{attributes:true,subtree:true,attributeFilter:['class']});
})();
/* ========== v72: cada Mundo mostra barrinha de exploração e selo de "feito hoje" ========== */
(function(){
  const orig=screens.home;
  screens.home=function(m,a){
    orig(m,a);
    try{
      if(!P||S.skin!=='mundo')return;
      const cnt={};(P.log||[]).forEach(e=>{if(!e.sid&&e.mod)cnt[e.mod]=(cnt[e.mod]||0)+1;});
      const d=S.day&&S.day.d===today()?S.day.m||{}:{};
      m.querySelectorAll('.mtile[data-arg]').forEach(b=>{
        let k;try{k=JSON.parse(b.dataset.arg);}catch(x){return;}
        if(typeof k!=='string'||b.querySelector('.mbar'))return;
        const pc=Math.min(100,Math.round((cnt[k]||0)*2));
        b.insertAdjacentHTML('beforeend','<span class="mbar" aria-hidden="true"><i style="width:'+pc+'%"></i></span>'+(d[k]?'<span class="mdone" title="Feito hoje" aria-label="Feito hoje">✓</span>':''));
      });
    }catch(e){}
  };
})();
/* ========== v73: conteúdo próprio para 12 a 15 anos ==========
   - esconde atividades infantis dessa faixa
   - 19 atividades novas (números, leitura, mente, dinheiro e inglês) */
const TEEN_NO={leitura:['rima','oposto','frase'],contas:['n2','n3','n4','n6','n7'],ingles:null};
const TEEN_ING_OK=['historias','dialogos','ibe','itrad','ipast','ivocab'];
(function(){
  const prevActs=actsFor;
  actsFor=function(k){
    const l=prevActs(k);
    if(band5()!=='teen'||(P&&Array.isArray(P.worlds)&&P.worlds.length&&false))return l;
    if(k==='ingles')return l.filter(a=>TEEN_ING_OK.indexOf(a.id)>=0);
    const no=TEEN_NO[k]||[];
    return l.filter(a=>no.indexOf(a.id)<0);
  };
})();
const mfmt=n=>n<0?'−'+(-n):String(n);
function numOptsT(ans,suf,neg){
  suf=suf||'';
  const c=shuffle([ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,-ans,ans*2,ans+5,ans-5,ans+3,ans-3].filter(x=>x!==ans&&(neg||x>=0)));
  const set=[ans];for(const x of c){if(set.length>=4)break;if(set.indexOf(x)<0)set.push(x);}
  return shuffle(set).map(n=>({lab:String(n),h:`<span class="num">${esc(mfmt(n)+suf)}</span>`,ok:n===ans}));
}
const spk=s=>s.replace(/×/g,' vezes ').replace(/÷/g,' dividido por ').replace(/−/g,' menos ').replace(/\+/g,' mais ').replace(/\(/g,' abre parênteses ').replace(/\)/g,' fecha parênteses ').replace(/²/g,' ao quadrado ');
function nq(dom,lab,text,ans,say,o){
  o=o||{};
  return {dom:dom,lab:lab,ans:ans,stem:`<span class="${o.eq?'eq':'stemtext'}">${esc(text)}</span>`,prompt:o.prompt||'Qual é a resposta?',say:[{t:say||text}],noauto:true,opts:numOptsT(ans,o.suf,o.neg),cols:2};
}
function tq(dom,lab,stemHTML,prompt,say,ans,wrongs,cols){
  return {dom:dom,lab:lab,ans:ans,stem:`<span class="stemtext">${stemHTML}</span>`,prompt:prompt,say:Array.isArray(say)?say:[{t:say}],noauto:true,opts:txtOpts(ans,wrongs),cols:cols||1};
}
const R2=(a,b)=>a+rand(b-a+1);
/* ---------- números ---------- */
function qExpr(){
  return uniq(()=>{
    const a=R2(2,9),b=R2(2,6),c=R2(2,6),t=rand(5);let e,x;
    if(t===0){e=a+' + '+b+' × '+c;x=a+b*c;}
    else if(t===1){e='('+a+' + '+b+') × '+c;x=(a+b)*c;}
    else if(t===2){e=(a*b)+' ÷ '+b+' + '+c;x=a+c;}
    else if(t===3){e=(a+10)+' − '+b+' × '+c;x=a+10-b*c;}
    else{const d=R2(1,5);e=c+' × ('+(a+d)+' − '+d+')';x=c*a;}
    return nq('rac','Expressão: '+e,e,x,'Resolva: '+spk(e),{eq:true,neg:true,prompt:'Lembre: primeiro parênteses, depois × e ÷, por último + e −.'});
  },6);
}
function qNeg(){
  return uniq(()=>{
    const a=R2(2,12),b=R2(2,12),t=rand(6);let e,x;
    if(t===0){e='−'+a+' + '+b;x=-a+b;}
    else if(t===1){e=a+' − '+(a+b);x=-b;}
    else if(t===2){e='−'+a+' − '+b;x=-a-b;}
    else if(t===3){e='(−'+R2(2,9)+') × '+R2(2,9);const m=e.match(/\d+/g);x=-(m[0]*m[1]);}
    else if(t===4){const p=R2(2,9),q=R2(2,9);e='(−'+p+') × (−'+q+')';x=p*q;}
    else{const T=R2(1,8),U=R2(T+1,T+12);return nq('rac','Temperatura: −'+T+' e subiu '+U,'A temperatura era −'+T+' °C e subiu '+U+' graus. Quantos graus marca agora?',U-T,'A temperatura era menos '+T+' graus e subiu '+U+' graus. Quantos graus marca agora?',{neg:true,suf:' °C',prompt:'Escolha a temperatura final.'});}
    return nq('rac','Números negativos: '+e,e,x,'Quanto é '+spk(e)+'?',{eq:true,neg:true});
  },6);
}
function qFrac2(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){
      const d=pick([5,7,8,9,10,11,12],1)[0],a=R2(1,Math.floor(d/2)-0||1),b=R2(1,d-a-1||1),ans=(a+b)+'/'+d;
      return tq('calc','Soma de frações: '+a+'/'+d+' + '+b+'/'+d,`<span class="eq">${a}/${d} + ${b}/${d}</span>`,'Quanto é a soma?','Quanto é '+a+' sobre '+d+' mais '+b+' sobre '+d+'?',ans,[(a+b)+'/'+(2*d),(a*b)+'/'+d,(a+b+1)+'/'+d,(a+b)+'/'+(d+1)].filter(w=>w!==ans).slice(0,3),2);
    }
    if(t===1){
      const S=[[6,8,'3/4'],[4,10,'2/5'],[9,12,'3/4'],[10,15,'2/3'],[12,16,'3/4'],[8,20,'2/5'],[15,25,'3/5'],[14,21,'2/3'],[6,9,'2/3'],[18,24,'3/4']],it=pick(S,1)[0];
      const pool=['1/2','2/3','3/4','2/5','3/5','4/5','1/4','5/6'].filter(x=>x!==it[2]);
      return tq('calc','Simplifique '+it[0]+'/'+it[1],`<span class="eq">${it[0]}/${it[1]}</span>`,'Qual é a fração simplificada?','Simplifique a fração '+it[0]+' sobre '+it[1]+'.',it[2],pick(pool,3),2);
    }
    const d=pick([3,4,5,6,8],1)[0],a=R2(1,d-1),k=R2(2,6),n=d*k,x=a*k;
    return nq('calc','Fração de um número: '+a+'/'+d+' de '+n,'Quanto é '+a+'/'+d+' de '+n+'?',x,'Quanto é '+a+' sobre '+d+' de '+n+'?');
  },6);
}
function qProp(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){const a=R2(2,6),p=R2(3,9);let b=R2(a+1,a+6);return nq('rac','Regra de três: '+a+' cadernos, '+b,a+' cadernos custam R$ '+(a*p)+'. Quanto custam '+b+' cadernos?',b*p,a+' cadernos custam '+(a*p)+' reais. Quanto custam '+b+' cadernos?',{prompt:'Valor em reais.',suf:''});}
    if(t===1){const a=R2(2,5),k=R2(4,9)*10;let b=R2(a+1,a+5);return nq('rac','Velocidade constante: '+a+'h, '+b+'h','Um carro anda '+(k*a)+' km em '+a+' horas, sempre na mesma velocidade. Quantos km ele anda em '+b+' horas?',k*b,'Um carro anda '+(k*a)+' quilômetros em '+a+' horas, sempre na mesma velocidade. Quantos quilômetros ele anda em '+b+' horas?',{suf:' km'});}
    const a=R2(2,5),r=R2(2,4),b=R2(a+1,a+4);return nq('rac','Receita: '+a+' ovos, '+(b*r)+' porções',a+' ovos rendem '+(a*r)+' porções de um bolo. Quantos ovos são necessários para '+(b*r)+' porções?',b,a+' ovos rendem '+(a*r)+' porções. Quantos ovos são necessários para '+(b*r)+' porções?',{prompt:'Quantos ovos?'});
  },6);
}
const MMCS=[[4,6,12],[6,8,24],[3,5,15],[8,12,24],[9,6,18],[10,15,30],[4,10,20],[12,18,36]],MDCS=[[12,18,6],[20,30,10],[24,36,12],[15,25,5],[18,27,9],[16,24,8],[30,45,15],[14,21,7]],PRIM=[11,13,17,19,23,29,31,37],COMP=[15,21,25,27,33,35,39,49,51,55,57,63];
function qMmc(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){const it=pick(MMCS,1)[0];return nq('rac','MMC de '+it[0]+' e '+it[1],'Qual é o MMC (mínimo múltiplo comum) de '+it[0]+' e '+it[1]+'?',it[2],'Qual é o mínimo múltiplo comum de '+it[0]+' e '+it[1]+'?');}
    if(t===1){const it=pick(MDCS,1)[0];return nq('rac','MDC de '+it[0]+' e '+it[1],'Qual é o MDC (máximo divisor comum) de '+it[0]+' e '+it[1]+'?',it[2],'Qual é o máximo divisor comum de '+it[0]+' e '+it[1]+'?');}
    const p=pick(PRIM,1)[0],o=shuffle([p].concat(pick(COMP,3)));
    return {dom:'rac',lab:'Qual é primo: '+o.join(', '),ans:p,stem:'<span class="stemtext">Qual destes números é <b>primo</b>?</span>',prompt:'Primo tem só dois divisores: 1 e ele mesmo.',say:[{t:'Qual destes números é primo?'}],noauto:true,opts:o.map(n=>({lab:String(n),h:`<span class="num">${n}</span>`,ok:n===p})),cols:2};
  },6);
}
function qAng(){
  return uniq(()=>{
    const t=rand(4);
    if(t===0){const a=R2(30,80),b=R2(30,70);return nq('rac','Triângulo: '+a+'° e '+b+'°','Dois ângulos de um triângulo medem '+a+'° e '+b+'°. Quanto mede o terceiro?',180-a-b,'Dois ângulos de um triângulo medem '+a+' graus e '+b+' graus. Quanto mede o terceiro? Lembre que a soma é 180 graus.',{suf:'°',prompt:'A soma dos ângulos de um triângulo é 180°.'});}
    if(t===1){const a=R2(15,75);return nq('rac','Complementares: '+a+'°','Dois ângulos são complementares (somam 90°). Um mede '+a+'°. Quanto mede o outro?',90-a,'Dois ângulos são complementares, somam 90 graus. Um mede '+a+' graus. Quanto mede o outro?',{suf:'°'});}
    if(t===2){const a=R2(40,140);return nq('rac','Suplementares: '+a+'°','Dois ângulos são suplementares (somam 180°). Um mede '+a+'°. Quanto mede o outro?',180-a,'Dois ângulos são suplementares, somam 180 graus. Um mede '+a+' graus. Quanto mede o outro?',{suf:'°'});}
    const a=R2(70,110),b=R2(70,110),c=R2(70,110);return nq('rac','Quadrilátero: '+a+'°, '+b+'°, '+c+'°','A soma dos ângulos de um quadrilátero é 360°. Três ângulos medem '+a+'°, '+b+'° e '+c+'°. Quanto mede o quarto?',360-a-b-c,'Três ângulos de um quadrilátero medem '+a+', '+b+' e '+c+' graus. Quanto mede o quarto? A soma é 360 graus.',{suf:'°'});
  },6);
}
function qMedia(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){const m=R2(6,12),d1=R2(1,4),d2=R2(1,4),v=shuffle([m+d1,m-d1,m+d2,m-d2]);return nq('calc','Média de '+v.join(', '),'Qual é a média de '+v.join(', ')+'?',m,'Qual é a média destes números: '+v.join(', ')+'?');}
    if(t===1){const m=R2(2,9);let o;do{o=R2(2,9);}while(o===m);let q;do{q=R2(2,9);}while(q===m||q===o);const v=shuffle([m,m,m,o,q]);return nq('calc','Moda de '+v.join(', '),'Qual é a moda (o valor que mais se repete) de '+v.join(', ')+'?',m,'Qual é a moda destes números: '+v.join(', ')+'?');}
    const s=pick([2,3,4,5,6,7,8,9,10,11,12,13,14,15],5).sort((x,y)=>x-y),v=shuffle(s);return nq('calc','Mediana de '+v.join(', '),'Qual é a mediana (o valor do meio, em ordem crescente) de '+v.join(', ')+'?',s[2],'Qual é a mediana destes números: '+v.join(', ')+'?');
  },6);
}
/* ---------- dinheiro ---------- */
const money=n=>'R$ '+String(n).replace('.',',');
const wrM=(x,c)=>{const u=Array.from(new Set(c.concat([x+10,x+20,x*2,Math.max(5,x-10),x+5]).filter(v=>v>0&&v!==x))).map(money);return pick(u,3);};
function qJuros(){
  return uniq(()=>{
    const t=rand(4);
    if(t===0){const p=pick([40,60,80,100,120,150,200],1)[0],d=pick([10,20,25,30,50],1)[0],x=p*(100-d)/100;if(!Number.isInteger(x))return qJuros()[0];return tq('din','Desconto: '+money(p)+' com '+d+'%',`Um produto de <b>${money(p)}</b> está com <b>${d}% de desconto</b>.`,'Qual é o preço final?','Um produto de '+p+' reais está com '+d+' por cento de desconto. Qual é o preço final?',money(x),wrM(x,[p-d,p*d/100,p+x/2]),2);}
    if(t===1){const p=pick([50,80,100,200,300,400],1)[0],d=pick([10,20,50],1)[0],x=p*(100+d)/100;return tq('din','Aumento: '+money(p)+' com '+d+'%',`Um produto de <b>${money(p)}</b> teve <b>aumento de ${d}%</b>.`,'Qual é o novo preço?','Um produto de '+p+' reais teve aumento de '+d+' por cento. Qual é o novo preço?',money(x),wrM(x,[p+d,p*d/100,x+d]),2);}
    if(t===2){const C=pick([100,200,300,500,1000],1)[0],i=pick([1,2,3,5],1)[0],n=R2(2,6),x=C*i/100*n;return tq('din','Juros simples: '+money(C)+' a '+i+'% por '+n+' meses',`Você aplicou <b>${money(C)}</b> a <b>${i}% ao mês</b>, em juros simples, por <b>${n} meses</b>.`,'Quanto rendeu de juros?','Você aplicou '+C+' reais a '+i+' por cento ao mês, em juros simples, por '+n+' meses. Quanto rendeu de juros?',money(x),wrM(x,[x*2,C*i/100,x+C]),2);}
    const par=R2(3,9)*10,n=pick([3,4,5,6,10],1)[0];return tq('din','Parcelas: '+money(par*n)+' em '+n+'x',`Uma compra de <b>${money(par*n)}</b> foi parcelada em <b>${n}x sem juros</b>.`,'Qual é o valor de cada parcela?','Uma compra de '+(par*n)+' reais foi parcelada em '+n+' vezes sem juros. Qual é o valor de cada parcela?',money(par),wrM(par,[par+10,par*2,par-10]),2);
  },6);
}
/* ---------- leitura ---------- */
const CLASSES=[['O menino correu rapidamente.','rapidamente','Advérbio'],['A casa velha foi vendida.','velha','Adjetivo'],['Os alunos estudam muito.','estudam','Verbo'],['Maria comprou um livro novo.','Maria','Substantivo'],['Ela chegou cedo.','Ela','Pronome'],['O dia estava lindo.','lindo','Adjetivo'],['Nós moramos perto da escola.','perto','Advérbio'],['A professora explicou a lição.','professora','Substantivo'],['Eles brincam no parque.','brincam','Verbo'],['Meu irmão é muito alto.','alto','Adjetivo'],['Ele fala baixo.','baixo','Advérbio'],['Ninguém viu o acidente.','Ninguém','Pronome']];
function qClasses(){
  const O=['Substantivo','Adjetivo','Verbo','Advérbio','Pronome'];
  return pick(CLASSES,6).map(it=>{const h=esc(it[0]).replace(esc(it[1]),'<b>'+esc(it[1])+'</b>');return tq('ling','Classe de palavra: '+it[1]+' em '+it[0],'“'+h+'”','Que classe de palavra é a palavra em destaque?',[{t:it[0]}],it[2],pick(O.filter(x=>x!==it[2]),3),2);});
}
const CONC=[['Os alunos ___ cedo para a prova.','chegaram',['chegou','chegamos']],['Ontem ___ muitas pessoas na fila.','havia',['haviam','houveram']],['Já ___ dois anos que moro aqui.','faz',['fazem','fazemos']],['As meninas estavam ___.','cansadas',['cansado','cansada']],['Eu e você ___ amigos.','somos',['são','é']],['Nós ___ ao cinema ontem.','fomos',['foram','foi']],['Os livros que comprei ___ ótimos.','são',['é','foi']],['Ela e eu ___ juntos.','estudamos',['estudam','estuda']],['Maria e Ana ___ amigas.','são',['é','sou']],['Ela ficou ___ preocupada.','meio',['meia','meias']]];
function qConcord(){
  return pick(CONC,6).map(it=>tq('ling','Concordância: '+it[0],esc(it[0]),'Escolha a forma certa.',[{t:it[0].replace('___','pausa')}],it[1],it[2],2));
}
const CRASE=[['Vou ___ praia no domingo.','à',['a']],['Ele chegou ___ pé.','a',['à']],['Entreguei o livro ___ professora.','à',['a']],['Estamos ___ dez minutos da escola.','a',['à']],['Fomos ___ cidade ontem.','à',['a']],['Ela começou ___ estudar.','a',['à']],['Refiro-me ___ aluna nova.','à',['a']],['Vamos ___ casa da vovó.','à',['a']]];
function qCrase(){
  return pick(CRASE,6).map(it=>tq('ort','Crase: '+it[0],esc(it[0]),'Use “a” ou “à”?',[{t:it[0].replace('___','pausa')}],it[1],it[2],2));
}
const VIRG=[['Maria, venha aqui agora.',['Maria venha, aqui agora.','Maria venha aqui, agora.']],['Comprei pão, leite e queijo.',['Comprei, pão leite e queijo.','Comprei pão leite, e queijo.']],['Quando chegou, todos já tinham saído.',['Quando chegou todos, já tinham saído.','Quando, chegou todos já tinham saído.']],['Meu amigo, o Pedro, mora aqui.',['Meu amigo o Pedro, mora aqui.','Meu amigo, o Pedro mora, aqui.']],['Estudei muito, mas não passei.',['Estudei, muito mas não passei.','Estudei muito mas, não passei.']],['Se chover, não iremos.',['Se, chover não iremos.','Se chover não, iremos.']]];
function qVirgula(){
  return pick(VIRG,6).map(it=>tq('ort','Vírgula: '+it[0],'Qual frase está com a vírgula no lugar certo?','Escolha a frase bem pontuada.',[{t:'Qual frase está com a vírgula no lugar certo?'}],it[0],it[1],1));
}
const VOCAB=[['efêmero','que dura pouco tempo'],['cautela','cuidado para evitar erros'],['escasso','que existe em pouca quantidade'],['ampliar','tornar maior'],['hostil','agressivo, inimigo'],['obsoleto','antigo, fora de uso'],['prudente','que age com cuidado'],['sincero','que diz a verdade'],['persistente','que não desiste'],['inevitável','que não pode ser evitado'],['conciso','curto e direto'],['meticuloso','que faz tudo com muito cuidado'],['ambíguo','que pode ter mais de um sentido'],['generoso','que gosta de dar e ajudar']];
function qVocab(){
  return pick(VOCAB,6).map(it=>tq('ling','Vocabulário: '+it[0],'O que significa <b>'+esc(it[0])+'</b>?','Escolha o significado.',[{t:'O que significa '+it[0]+'?'}],it[1],pick(VOCAB.filter(x=>x[0]!==it[0]).map(x=>x[1]),2),1));
}
const TEXTOS=[
 {t:'Lia acorda às 6h, toma café e vai de bicicleta para a escola, que fica a dois quilômetros de casa. No caminho, sempre encontra o vizinho, que passeia com o cachorro.',q:[['Como Lia vai para a escola?','De bicicleta',['A pé','De ônibus']],['A que horas Lia acorda?','Às 6h',['Às 7h','Às 5h']]]},
 {t:'O rio Amazonas é o maior rio do mundo em volume de água. Ele nasce nos Andes, no Peru, e deságua no Oceano Atlântico, no Brasil.',q:[['Onde o rio Amazonas deságua?','No Oceano Atlântico',['No Oceano Pacífico','No Peru']],['Onde o Amazonas nasce?','Nos Andes, no Peru',['No Brasil','No Oceano Atlântico']]]},
 {t:'Pedro queria comprar um tênis de R$ 200. Guardou R$ 20 por semana. Depois de 6 semanas, percebeu que ainda faltavam R$ 80.',q:[['Quanto Pedro já tinha guardado?','R$ 120',['R$ 80','R$ 200']],['O que Pedro percebeu depois de 6 semanas?','Que ainda faltava dinheiro',['Que já podia comprar o tênis','Que o tênis ficou mais barato']]]},
 {t:'As abelhas são essenciais para a natureza. Ao visitar as flores em busca de néctar, elas carregam o pólen de uma flor para outra e ajudam as plantas a se reproduzirem.',q:[['Por que as abelhas são importantes?','Ajudam as plantas a se reproduzirem',['Produzem todo o alimento do mundo','Cuidam dos animais da floresta']],['O que as abelhas buscam nas flores?','Néctar',['Água','Folhas']]]},
 {t:'No sábado, a turma organizou uma campanha de doação de agasalhos. Foram arrecadadas 150 peças, e metade delas foi entregue a um abrigo no mesmo dia.',q:[['Quantas peças foram entregues no mesmo dia?','75',['150','50']],['O que a turma organizou?','Uma campanha de doação de agasalhos',['Uma festa de aniversário','Um campeonato de futebol']]]},
 {t:'Apesar de chover forte, o jogo não foi cancelado. Os dois times jogaram na lama, e a partida terminou empatada em 2 a 2.',q:[['Qual foi o resultado do jogo?','Empate',['Vitória de um time por 2 a 0','O jogo foi cancelado']],['O que o texto diz sobre a chuva?','Não impediu o jogo',['Cancelou o jogo','Fez o jogo ser adiado']]]},
 {t:'Marina adora ler. Todo dia, antes de dormir, lê pelo menos dez páginas. Neste mês, terminou três livros e já começou o quarto.',q:[['Quantos livros Marina terminou neste mês?','Três',['Quatro','Dez']],['Quando Marina costuma ler?','Antes de dormir',['Ao acordar','No recreio']]]},
 {t:'A reciclagem reduz o lixo nos aterros e economiza recursos naturais. Para reciclar corretamente, é preciso separar papel, plástico, vidro e metal.',q:[['O que é preciso fazer para reciclar corretamente?','Separar papel, plástico, vidro e metal',['Misturar todo o lixo','Queimar o lixo']],['Qual é uma vantagem da reciclagem?','Reduz o lixo nos aterros',['Aumenta o lixo nas ruas','Gasta mais recursos naturais']]]}
];
function qInterpreta(){
  const out=[];
  pick(TEXTOS,3).forEach(x=>x.q.forEach(q=>out.push({dom:'comp',lab:'Interpretação: '+q[0]+' ('+x.t.slice(0,24)+')',ans:q[1],stem:`<span class="stemtext" style="display:block;text-align:left;font-size:.92em;line-height:1.4">${esc(x.t)}</span><span class="stemtext" style="display:block;margin-top:8px"><b>${esc(q[0])}</b></span>`,prompt:'Leia o texto e escolha a resposta certa.',say:[{t:x.t},{t:q[0]}],noauto:true,opts:txtOpts(q[1],q[2]),cols:1})));
  return out;
}
/* ---------- mente ---------- */
const ANAL=[['Pé','sapato','mão','luva',['chapéu','meia']],['Dia','noite','claro','escuro',['sol','lua']],['Médico','hospital','professor','escola',['aluno','livro']],['Peixe','água','pássaro','ar',['ninho','árvore']],['Mês','ano','dia','semana',['hora','século']],['Cachorro','latir','gato','miar',['rosnar','uivar']],['Frio','casaco','chuva','guarda-chuva',['sol','nuvem']],['Pintor','pincel','escritor','caneta',['tela','editora']],['Dedo','mão','folha','árvore',['raiz','jardim']],['Quente','frio','alto','baixo',['grande','forte']],['Olho','ver','ouvido','ouvir',['falar','cheirar']],['Ovo','galinha','semente','planta',['terra','fruta']]];
function qAnalogia(){
  return pick(ANAL,6).map(it=>tq('log','Analogia: '+it[0]+' – '+it[1]+', '+it[2],`<b>${esc(it[0])}</b> está para <b>${esc(it[1])}</b> assim como <b>${esc(it[2])}</b> está para…`,'Qual palavra completa a relação?',[{t:it[0]+' está para '+it[1]+' assim como '+it[2]+' está para quê?'}],it[3],it[4],2));
}
function qSeqAv(){
  return uniq(()=>{
    const t=rand(5);let s,x;
    if(t===0){const a=R2(2,15),d=R2(3,9);s=[a,a+d,a+2*d,a+3*d];x=a+4*d;}
    else if(t===1){const a=R2(1,4),m=R2(2,3);s=[a,a*m,a*m*m,a*m*m*m];x=a*m*m*m*m;}
    else if(t===2){const a=R2(1,6);s=[a*a,(a+1)*(a+1),(a+2)*(a+2),(a+3)*(a+3)];x=(a+4)*(a+4);}
    else if(t===3){const a=R2(1,4),b=R2(2,5);s=[a,b,a+b,a+2*b];x=2*a+3*b;}
    else{const a=R2(20,50),d=R2(3,7);s=[a+3*d,a+2*d,a+d,a];x=a-d;if(x<0)return qSeqAv()[0];}
    return {dom:'log',lab:'Sequência: '+s.join(', '),ans:x,stem:`<span class="eq">${s.join(', ')}, ?</span>`,prompt:'Descubra a regra e escolha o próximo número.',say:[{t:'Qual número vem depois?'}],noauto:true,opts:bigOpts(x),cols:2};
  },6);
}
/* ---------- inglês ---------- */
const E_BE=[['She ___ my best friend.','is',['are','am']],['They ___ at school now.','are',['is','am']],['I ___ thirteen years old.','am',['is','are']],['He ___ football every Sunday.','plays',['play','playing']],['We ___ English on Mondays.','study',['studies','studying']],['My sister ___ a blue backpack.','has',['have','having']],['Do you ___ a pet?','have',['has','having']],["She doesn't ___ coffee.",'like',['likes','liking']],['What time ___ the movie start?','does',['do','is']],['There ___ three books on the table.','are',['is','am']],['___ you like pizza?','Do',['Does','Is']]];
function qIbe(){
  return pick(E_BE,6).map(it=>({dom:'ing',lab:'Complete: '+it[0],ans:it[1],stem:`<span class="stemtext">${esc(it[0])}</span>`,prompt:'Complete a frase em inglês.',say:[{t:it[0].replace('___','blank'),lang:'en-US',rate:S.rate*0.9}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
const E_TR=[['Onde você mora?','Where do you live?',['What do you live?','Where you live?']],['Ela está cansada.','She is tired.',['She has tired.','She are tired.']],['Eu tenho dois irmãos.','I have two brothers.',['I am two brothers.','I has two brothers.']],['Que horas são?','What time is it?',['What hour is it?','Which time are you?']],['Eles moram em São Paulo.','They live in São Paulo.',['They lives in São Paulo.','They are live in São Paulo.']],['Eu não sei.',"I don't know.",['I no know.',"I doesn't know."]],['Como você se chama?','What is your name?',['How are you name?','Who is your name?']],['Você pode me ajudar?','Can you help me?',['Can you helps me?','You can help me?']],['Estou com fome.','I am hungry.',['I have hungry.','I am hunger.']],['Ela gosta de ler livros.','She likes reading books.',['She like reading books.','She is like read books.']],['Quanto custa isto?','How much is this?',['How many is this?','What much is this?']]];
function qItrad(){
  return pick(E_TR,6).map(it=>({dom:'ing',lab:'Traduza: '+it[0],ans:it[1],stem:`<span class="stemtext">“${esc(it[0])}”</span>`,prompt:'Como se diz em inglês?',say:[{t:it[0]}],noauto:true,opts:txtOpts(it[1],it[2]),cols:1}));
}
const E_PAST=[['Yesterday I ___ to the park.','went',['go','goed']],['She ___ a new bike last week.','bought',['buyed','buys']],['We ___ a great movie on Saturday.','watched',['watch','watching']],['He ___ his homework before dinner.','did',['do','done']],['They ___ pizza for lunch.','ate',['eated','eaten']],['I ___ my keys this morning.','lost',['losed','lose']],['She ___ me a letter.','wrote',['writed','written']],['Last year we ___ Rio.','visited',['visit','visits']],['He ___ very tired yesterday.','was',['is','were']],['They ___ at home last night.','were',['was','are']]];
function qIpast(){
  return pick(E_PAST,6).map(it=>({dom:'ing',lab:'Passado: '+it[0],ans:it[1],stem:`<span class="stemtext">${esc(it[0])}</span>`,prompt:'Escolha o verbo no passado.',say:[{t:it[0].replace('___','blank'),lang:'en-US',rate:S.rate*0.9}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
const E_VOC=[['borrow','pedir emprestado'],['lend','emprestar'],['however','porém'],['although','embora'],['through','através de'],['enough','suficiente'],['usually','geralmente'],['sometimes','às vezes'],['together','juntos'],['already','já'],['maybe','talvez'],['between','entre'],['early','cedo'],['around','em volta de']];
function qIvocab(){
  return pick(E_VOC,6).map(it=>({dom:'ing',lab:'Significado de '+it[0],ans:it[1],stem:`<span class="stemtext">O que significa <b>${esc(it[0])}</b>?</span>`,prompt:'Escolha o significado em português.',say:[{t:it[0],lang:'en-US',rate:S.rate*0.8}],noauto:true,opts:txtOpts(it[1],pick(E_VOC.filter(x=>x[0]!==it[0]).map(x=>x[1]),3)),cols:2}));
}
/* ---------- registro ---------- */
[
 ['expr','contas','Ordem das operações','Parênteses, × e ÷ antes de + e −','( )',qExpr],
 ['neg','contas','Números negativos','Somar, subtrair e multiplicar com sinais','−',qNeg],
 ['frac2','contas','Frações','Somar, simplificar e achar parte de um número','⅗',qFrac2],
 ['prop','contas','Proporção e regra de três','Compras, velocidade e receitas','⚖️',qProp],
 ['mmc','contas','Múltiplos e divisores','MMC, MDC e números primos','🔢',qMmc],
 ['ang','contas','Ângulos e triângulos','Soma dos ângulos, complementares e suplementares','∠',qAng],
 ['media','contas','Média, moda e mediana','Estatística básica','📊',qMedia],
 ['juros','dinheiro','Juros e descontos','Desconto, aumento, juros simples e parcelas','📈',qJuros],
 ['classes','leitura','Classes de palavras','Substantivo, adjetivo, verbo, advérbio e pronome','🏷️',qClasses],
 ['concord','leitura','Concordância','Verbo e substantivo combinando','🤝',qConcord],
 ['crase','leitura','Uso da crase','Quando usar “à”','à',qCrase],
 ['virgula','leitura','Vírgula','Qual frase está bem pontuada?',',',qVirgula],
 ['vocab','leitura','Vocabulário','Palavras mais difíceis e seus significados','📖',qVocab],
 ['interp','leitura','Interpretação de texto','Leia textos curtos e responda','🔎',qInterpreta],
 ['analogia','mente','Analogias','A está para B assim como C está para…','🔗',qAnalogia],
 ['seqav','mente','Sequências avançadas','Descubra a regra e o próximo número','🧠',qSeqAv],
 ['ibe','ingles','Gramática: complete a frase','Verbo to be, presente e perguntas','Is',qIbe],
 ['itrad','ingles','Traduza a frase','Escolha a tradução certa em inglês','🔁',qItrad],
 ['ipast','ingles','Passado simples','Verbos regulares e irregulares','⏪',qIpast],
 ['ivocab','ingles','Vocabulário do dia a dia','However, although, already…','🔤',qIvocab]
].forEach(a=>{MQ(a[0],a[1],a[5]);MODS[a[1]].acts.push({id:a[0],t:a[2],d:a[3],g:a[4],bands:['teen']});});
/* ========== início ========== */
applyPrefs();
recInit();
if(S.cur&&!S.shared)setProfile(S.cur);
if(!P&&S.profiles.length===1&&!S.shared)setProfile(S.profiles[0].id);
if(S.shared&&S.cur){S.cur=null;save();}
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();}catch(e){}
if(!P)view={name:'who'};
else if(S.privOk&&pendingSess()&&(!licOn()||(licensed()&&proOk())))view={name:'avresume'};
hist=[{name:view.name,arg:view.arg}];hpos=0;
try{history.replaceState({i:0},'');}catch(e){}
applySkin();
render();
licBoot();
})();
