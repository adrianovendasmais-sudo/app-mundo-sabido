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
  pv:2,swipe:true,pausebtn:true,pauseSec:120,reinf:'stars',goalTokens:5,reward:'Hora de brincar!',interest:'',vPt:'',vEn:'',vrec:true,noite:'off'};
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

