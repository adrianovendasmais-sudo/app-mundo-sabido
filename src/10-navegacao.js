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

