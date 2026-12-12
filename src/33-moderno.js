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
