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

