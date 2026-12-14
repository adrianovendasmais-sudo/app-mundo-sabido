/* ===== v69: artes opcionais (logo, cenários, poses da Capi) — se o arquivo existir, o app usa; senão mantém o visual atual ===== */
const ARTE={};
(function(){
  /* v81: só artes que existem e mostram a Capi inteira. A pose de festa (a-capi-festa.png) é cortada no braço e na barriga e deixava a Capi pela metade nos jogos; cenários e a pose pensando não existem. */
  const L={logo:'a-logo.png',capi:'a-capi-oi.png'};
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
    /* v91: com acessório vestido, fica a pose normal (os acessórios são desenhados para ela) */
    if(noite&&ARTE.leitura&&!capVestida())arteSwap(m.querySelector('.mcap'),'leitura');
  };
})();
