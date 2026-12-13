/* ===== v80: barra em pílula com destaque que desliza, ícones animados, deslizar entre abas e voltar deslizando =====
   Pensado para crianças de 4 a 12 anos: alvos grandes, animação curta, nada se mexe com "Animações" desligado
   ou com "reduzir movimento" do aparelho. Os gestos podem ser desligados em Adultos > Conforto sensorial. */
const TAB_ROOTS=['home','progress','achv','who'];
const NO_SWIPE_V=['intro','privacy','pin','pform','aval','avalrun','avresume','premium'];
const motionOk=()=>S.anim!==false&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let NAV_HOP=false,SWIPE_DIR=0;

/* a barra ganha um destaque (pílula azul) que desliza até a aba escolhida */
(function(){
  const origNav=navHTML;
  navHTML=function(){const h=origNav();return h?h.replace('<nav class="bnav"','<nav class="bnav pill"').replace('</nav>','<i class="bglide" aria-hidden="true"></i></nav>'):h;};
  const origRender=render;
  render=function(){
    const old=document.querySelector('.bnav button[aria-current="page"]');
    const from=old?{l:old.offsetLeft,t:old.offsetTop,w:old.offsetWidth,h:old.offsetHeight,go:old.dataset.go}:null;
    origRender.apply(this,arguments);
    placeGlide(from);
    const mm=$('#main');
    if(SWIPE_DIR&&mm&&motionOk()){mm.classList.add(SWIPE_DIR>0?'swin-l':'swin-r');}
    SWIPE_DIR=0;
  };
  function placeGlide(from){
    const nav=document.querySelector('.bnav.pill');if(!nav){NAV_HOP=false;return;}
    const g=nav.querySelector('.bglide'),b=nav.querySelector('button[aria-current="page"]');
    if(!g||!b){if(g)g.style.opacity='0';NAV_HOP=false;return;}
    const to={l:b.offsetLeft,t:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight};
    const set=r=>{g.style.width=r.w+'px';g.style.height=r.h+'px';g.style.transform='translate('+r.l+'px,'+r.t+'px)';};
    const changed=from&&from.go!==b.dataset.go;
    if(changed&&motionOk()){
      g.style.transition='none';set(from);void g.offsetWidth;
      g.style.transition='';set(to);
    }else set(to);
    if((changed||NAV_HOP)&&motionOk()){
      const s=b.querySelector('svg');
      if(s){s.classList.remove('hop');void s.getBoundingClientRect();s.classList.add('hop');}
    }
    NAV_HOP=false;
  }
  /* tocar na aba (mesmo a que já está aberta) faz o ícone pular */
  app.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.bnav button')){NAV_HOP=true;setTimeout(()=>{NAV_HOP=false;},1200);}},{passive:true});
  /* a barra acompanha mudanças de tamanho da tela (girar o celular, janela do computador) */
  window.addEventListener('resize',()=>{
    const nav=document.querySelector('.bnav.pill'),g=nav&&nav.querySelector('.bglide'),b=nav&&nav.querySelector('button[aria-current="page"]');
    if(!g||!b)return;g.style.transition='none';
    g.style.width=b.offsetWidth+'px';g.style.height=b.offsetHeight+'px';g.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)';
  },{passive:true});
})();

/* gestos: deslizar para o lado troca de aba (nas 4 telas do menu) e, nas outras telas, deslizar para a direita volta */
(function(){
  let st=null,hint=null;
  const EDGE=18;
  const thr=()=>Math.min(110,window.innerWidth*0.28);
  function tabTarget(dir){
    if(TAB_ROOTS.indexOf(view.name)<0||!document.querySelector('.bnav'))return null;
    const i=TAB_ROOTS.indexOf(view.name)+dir;
    return i>=0&&i<TAB_ROOTS.length?TAB_ROOTS[i]:false;
  }
  function backTarget(){
    const b=$('#main .back');
    if(b&&b.offsetParent!==null)return b;
    return hpos>0?'hist':null;
  }
  function blocked(t){
    if(S.swipe===false||NO_SWIPE_V.indexOf(view.name)>=0)return true;
    if(document.querySelector('.ovl'))return true;
    if(!t||!t.closest)return false;
    if(t.closest('input,textarea,select,canvas,[contenteditable="true"],.steps,.tw,.bnav,[data-noswipe]'))return true;
    for(let n=t;n&&n!==document.body;n=n.parentElement){
      if(n.scrollWidth>n.clientWidth+4){const ox=getComputedStyle(n).overflowX;if(ox==='auto'||ox==='scroll')return true;}
    }
    return false;
  }
  function ensureHint(){
    if(hint&&hint.isConnected)return hint;
    hint=document.createElement('div');hint.className='swhint';hint.setAttribute('aria-hidden','true');
    hint.innerHTML='<span class="swic"></span>';document.body.appendChild(hint);return hint;
  }
  function iconFor(name){
    const n=NAVS.find(x=>x[0]===name);
    return n?'<svg viewBox="0 0 24 24" width="30" height="30"><path fill="currentColor" d="'+n[2]+'"/></svg>':'';
  }
  const BACK_IC='<svg viewBox="0 0 24 24" width="30" height="30"><path fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M14.5 5.5L8 12l6.5 6.5"/></svg>';
  function showHint(dx,kind,target){
    const h=ensureHint(),side=dx>0?'l':'r',p=Math.min(1,Math.abs(dx)/thr());
    h.className='swhint on '+side+(p>=1?' ready':'')+(target===false?' end':'');
    const ic=kind==='back'?BACK_IC:(target?iconFor(target):(dx>0?BACK_IC:BACK_IC.replace('M14.5 5.5L8 12l6.5 6.5','M9.5 5.5L16 12l-6.5 6.5')));
    const sp=h.firstChild;if(sp.dataset.k!==kind+String(target)+side){sp.innerHTML=ic;sp.dataset.k=kind+String(target)+side;}
    const move=Math.round(Math.min(1,p)*58)-48;
    h.style.transform='translateY(-50%) translateX('+(side==='l'?move:-move)+'px) scale('+(0.7+0.3*p)+')';
    h.style.opacity=String(Math.min(1,0.25+p));
  }
  function hideHint(){if(hint){hint.className='swhint';hint.style.opacity='0';}}
  function slide(dx){
    const mm=$('#main');if(!mm)return;
    if(!motionOk()){mm.style.transform='';return;}
    mm.style.transition='none';mm.style.transform=dx?'translateX('+Math.round(dx*0.22)+'px)':'';
  }
  function reset(){
    const mm=$('#main');
    if(mm&&mm.style.transform){mm.style.transition='transform .2s ease';mm.style.transform='';setTimeout(()=>{if(mm)mm.style.transition='';},220);}
    hideHint();st=null;
  }
  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){if(st)reset();return;}
    const t=e.touches[0];
    if(t.clientX<EDGE||t.clientX>window.innerWidth-EDGE||blocked(e.target)){st=null;return;}
    st={x:t.clientX,y:t.clientY,t:Date.now(),lock:0,dx:0};
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!st||e.touches.length!==1)return;
    const t=e.touches[0],dx=t.clientX-st.x,dy=t.clientY-st.y;
    if(!st.lock){
      if(Math.abs(dx)<12&&Math.abs(dy)<12)return;
      st.lock=Math.abs(dx)>Math.abs(dy)*1.6?1:-1;
      if(st.lock<0){st=null;return;}
      const sel=window.getSelection&&window.getSelection();if(sel&&String(sel).length){st=null;return;}
    }
    st.dx=dx;
    const tab=tabTarget(dx<0?1:-1);
    if(tab!==null){showHint(dx,'tab',tab);slide(tab===false?dx*0.35:dx);}
    else if(dx>0&&backTarget()){showHint(dx,'back');slide(dx);}
    else{hideHint();slide(0);}
  },{passive:true});
  function end(){
    if(!st||st.lock!==1){if(st)reset();st=null;return;}
    const dx=st.dx,dt=Math.max(1,Date.now()-st.t);
    const go2=Math.abs(dx)>=thr()||(Math.abs(dx)>=60&&Math.abs(dx)/dt>0.6);
    const tab=tabTarget(dx<0?1:-1);
    reset();
    if(!go2)return;
    if(tab){
      const b=document.querySelector('.bnav button[data-go="'+tab+'"]');
      if(b){SWIPE_DIR=dx<0?-1:1;NAV_HOP=true;b.click();}
      return;
    }
    if(tab===null&&dx>0){
      const bt=backTarget();if(!bt)return;
      SWIPE_DIR=1;
      if(bt==='hist')history.back();else bt.click();
      setTimeout(()=>{SWIPE_DIR=0;},400);
    }
  }
  document.addEventListener('touchend',end,{passive:true});
  document.addEventListener('touchcancel',()=>{if(st)reset();},{passive:true});
})();
