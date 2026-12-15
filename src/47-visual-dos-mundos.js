/* ========== v94: novo visual dos mundos ==========
   1) Cada mundo tem céu, morros e cenário próprios (tema Mundo) e a Capi entra no tema:
      a medalha do peito ganha o símbolo do mundo e ela segura uma bandeirinha
      (só quando a mão está livre; o que a criança escolheu no Armário vem primeiro).
   2) Ao acertar: estrelas voam do botão até o contador de estrelas, a Capi dá um pulo maior e toca um brilho curto
      (o "+1" e o confete que já existiam continuam).
      Quem prefere menos movimento (no aparelho ou em Adultos > Conforto) não vê o voo nem o pulo.
   3) Histórias de dormir com modo noite: cores escuras e suaves na leitura. Liga sozinho;
      o botão "Modo dia" volta ao normal e a escolha fica guardada no aluno (P.histo.noite). */
const WT={
  letras:  {nome:'Mundo das Letras',      g:'Aa',  i:'🔤',f:'Vamos brincar com as letras!'},
  leitura: {nome:'Mundo da Leitura',      g:'📖',  i:'📚',f:'Hoje tem palavra e história!'},
  contas:  {nome:'Mundo dos Números',     g:'123', i:'🔢',f:'Vamos contar juntos!'},
  relogio: {nome:'Mundo dos Relógios',    g:'🕒',  i:'⏰',f:'Que horas são? Vamos descobrir!'},
  dinheiro:{nome:'Mundo do Dinheiro',     g:'R$',  i:'💰',f:'Moedas e notas: vamos às compras!'},
  formas:  {nome:'Mundo das Cores e Formas',g:'▲', i:'🎨',f:'Quantas cores e formas!'},
  mente:   {nome:'Mundo da Mente',        g:'💡',  i:'🧠',f:'Hora de pensar bem esperto!'},
  puzzle:  {nome:'Mundo dos Quebra-Cabeças',g:'🧩',i:'🧩',f:'Cada peça no seu lugar!'},
  ingles:  {nome:'Mundo do Inglês',       g:'Hi',  i:'🌎',f:"Let's go! Vamos falar inglês!"}
};
/* mundo da tela atual (só nas telas de dentro de um mundo) */
function wAtual(){
  const w=document.body.dataset.world;
  return w&&WT[w]&&(view.name==='menu'||view.name==='act')?w:'';
}
const WPROPS={};
const wSemMov=()=>!S.anim||document.body.classList.contains('no-anim')||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---- 1a) cenário de cada mundo (dentro do desenho de fundo #scene, 400 x 800) ---- */
(function(){
  const sc=document.querySelector('#scene svg');if(!sc)return;
  const T=(x,y,s,t,c,w)=>'<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="'+(w||800)+'" text-anchor="middle" fill="'+(c||'#fff')+'" font-family="Fredoka,Nunito,Arial,sans-serif">'+t+'</text>';
  const piece='M4 4h6.2a2.3 2.3 0 1 1 4.6 0H20v6.2a2.3 2.3 0 1 0 0 4.6V20h-6.2a2.3 2.3 0 1 0-4.6 0H4v-5.2a2.3 2.3 0 1 1 0-4.6V4z';
  const P_={
    letras:'<g class="wfl"><rect x="292" y="528" width="34" height="34" rx="6" fill="#FF6B6B"/>'+T(309,553,24,'A')
      +'<rect x="328" y="528" width="34" height="34" rx="6" fill="#4DABF7"/>'+T(345,553,24,'B')
      +'<rect x="310" y="494" width="34" height="34" rx="6" fill="#FFC21A"/>'+T(327,519,24,'C','#7A4B00')+'</g>'
      +'<g class="wsk"><path d="M56 268l10-56h14l10 56z" fill="#FFD43B"/><path d="M56 268l17 26 17-26z" fill="#F4C9A0"/><path d="M68 288l5 7 5-7z" fill="#343A40"/><rect x="66" y="202" width="14" height="12" rx="3" fill="#F783AC"/></g>',
    contas:'<g class="wsk"><path d="M60 262q-6 40 6 70M96 252q4 44-4 78M132 266q-4 38 8 64" stroke="#7B8BB8" stroke-width="1.6" fill="none"/>'
      +'<ellipse cx="60" cy="240" rx="20" ry="24" fill="#FF6B6B"/>'+T(60,250,26,'1')
      +'<ellipse cx="96" cy="228" rx="20" ry="24" fill="#4DABF7"/>'+T(96,238,26,'2')
      +'<ellipse cx="132" cy="244" rx="20" ry="24" fill="#51CF66"/>'+T(132,254,26,'3')+'</g>'
      +'<g class="wfl"><rect x="292" y="506" width="74" height="58" rx="8" fill="none" stroke="#9C5B26" stroke-width="7"/>'
      +[518,534,550].map((y,j)=>'<path d="M296 '+y+'H362" stroke="#9C5B26" stroke-width="2.5"/>'+[0,1,2,3].map(k=>'<circle cx="'+(306+k*11+(j%2)*14)+'" cy="'+y+'" r="5.5" fill="'+['#FF6B6B','#FFC21A','#4DABF7'][j]+'"/>').join('')).join('')+'</g>',
    puzzle:'<g class="wfl"><path d="'+piece+'" transform="translate(292 498) scale(2.6)" fill="#B87CF0"/><path d="'+piece+'" transform="translate(334 516) rotate(14) scale(2.2)" fill="#FFC21A"/></g>'
      +'<g class="wsk"><path d="'+piece+'" transform="translate(48 210) rotate(-16) scale(2)" fill="#FF8FB8"/><path d="'+piece+'" transform="translate(300 120) rotate(20) scale(1.5)" fill="#74C0FC"/></g>',
    ingles:'<g class="wsk"><path d="M72 196a34 38 0 1 1 68 0q0 22-22 42h-24q-22-20-22-42z" fill="#FF8A3D"/><path d="M106 158q-14 30-6 80M106 158q14 30 6 80" stroke="#fff" stroke-width="5" fill="none"/>'
      +'<path d="M96 238l-4 14M116 238l4 14" stroke="#8B5A2B" stroke-width="2"/><rect x="92" y="250" width="28" height="18" rx="3" fill="#9C5B26"/></g>'
      +'<g class="wfl"><rect x="286" y="518" width="80" height="44" rx="8" fill="#E03131"/><rect x="286" y="538" width="80" height="4" fill="#FFC21A"/>'
      +[0,1,2,3].map(k=>'<rect x="'+(292+k*18)+'" y="523" width="13" height="11" rx="2" fill="#D0EBFF"/><rect x="'+(292+k*18)+'" y="545" width="13" height="10" rx="2" fill="#D0EBFF"/>').join('')
      +'<circle cx="304" cy="564" r="7" fill="#343A40"/><circle cx="350" cy="564" r="7" fill="#343A40"/>'
      +'<path d="M318 470h46a10 10 0 0 1 10 10v16a10 10 0 0 1-10 10h-26l-12 10 2-10h-10a10 10 0 0 1-10-10v-16a10 10 0 0 1 10-10z" fill="#fff"/>'+T(341,497,20,'Hi!','#E06F0B')+'</g>',
    leitura:'<g class="wfl"><rect x="294" y="546" width="76" height="16" rx="4" fill="#4DABF7"/><rect x="300" y="530" width="66" height="16" rx="4" fill="#FF6B6B"/><rect x="292" y="514" width="70" height="16" rx="4" fill="#51CF66"/><rect x="302" y="498" width="60" height="16" rx="4" fill="#FFC21A"/>'
      +'<path d="M300 554h60M306 538h52M298 522h56M308 506h46" stroke="#fff" stroke-width="2" opacity=".7"/></g>'
      +'<g class="wsk"><path d="M60 230q22-18 44 0q22-18 44 0v8q-22-14-44 4q-22-18-44-4z" fill="#fff"/><path d="M104 230v12" stroke="#12998A" stroke-width="2"/><path d="M60 230q22-18 44 0q22-18 44 0" stroke="#12998A" stroke-width="2.5" fill="none"/></g>',
    mente:'<g class="wfl"><circle cx="330" cy="508" r="30" fill="#FFE066"/><circle cx="330" cy="508" r="42" fill="#FFE066" opacity=".28"/><path d="M318 530h24v18h-24z" fill="#ADB5BD"/><path d="M318 536h24M318 542h24" stroke="#868E96" stroke-width="2"/>'
      +'<path d="M322 512q8-12 16 0" stroke="#F59F00" stroke-width="3" fill="none"/></g>'
      +'<g class="wsk"><g transform="translate(70 230)"><circle r="20" fill="none" stroke="#C77DFF" stroke-width="9" stroke-dasharray="7 5"/><circle r="9" fill="#C77DFF"/></g>'
      +'<g transform="translate(104 206)"><circle r="13" fill="none" stroke="#FF8FB8" stroke-width="7" stroke-dasharray="5 4"/><circle r="6" fill="#FF8FB8"/></g></g>',
    relogio:'<g class="wfl"><rect x="312" y="478" width="40" height="88" fill="#F2B632"/><path d="M306 480l26-30 26 30z" fill="#E8590C"/><circle cx="332" cy="504" r="15" fill="#fff" stroke="#9C5B26" stroke-width="3"/>'
      +'<path d="M332 504v-9M332 504l7 4" stroke="#343A40" stroke-width="2.5" stroke-linecap="round"/><rect x="324" y="540" width="16" height="26" rx="8" fill="#9C5B26"/></g>'
      +'<g class="wsk"><circle cx="88" cy="232" r="28" fill="#FFF3BF" stroke="#F2B632" stroke-width="5"/><path d="M88 232v-16M88 232l11 7" stroke="#E8590C" stroke-width="3.5" stroke-linecap="round"/></g>',
    dinheiro:'<g class="wfl"><ellipse cx="330" cy="540" rx="34" ry="24" fill="#FF99C8"/><circle cx="360" cy="534" r="10" fill="#FF99C8"/><circle cx="364" cy="534" r="2" fill="#C2255C"/><circle cx="366" cy="537" r="1.8" fill="#C2255C"/><circle cx="347" cy="530" r="2.6" fill="#343A40"/>'
      +'<path d="M346 520l6-10 4 12z" fill="#F783AC"/><rect x="312" y="558" width="8" height="10" rx="2" fill="#F783AC"/><rect x="336" y="558" width="8" height="10" rx="2" fill="#F783AC"/><rect x="320" y="514" width="18" height="4" rx="2" fill="#C2255C"/></g>'
      +'<g class="wsk">'+[[64,224],[100,250],[134,218]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="17" fill="#FFD43B" stroke="#E8A010" stroke-width="4"/>'+T(p[0],p[1]+6,15,'R$','#B8860B')).join('')+'</g>',
    formas:'<g class="wfl"><path d="M282 566l34-62 34 62z" fill="#FF6B6B"/><circle cx="356" cy="538" r="24" fill="#4DABF7"/><rect x="316" y="532" width="30" height="30" rx="4" fill="#51CF66"/></g>'
      +'<g class="wsk"><path d="M76 200l8 18 20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2z" fill="#FFC21A"/><path d="M118 244a14 14 0 1 0 0.1 0z" fill="#F783AC"/><rect x="46" y="250" width="22" height="22" rx="4" fill="#9775FA" transform="rotate(18 57 261)"/></g>'
  };
  Object.keys(P_).forEach(k=>{const m=/<g class="wfl">[\s\S]*?<\/g>(?=<g class="wsk">|$)/.exec(P_[k]);WPROPS[k]=m?m[0]:'';});
  let s='<g class="wprops">';Object.keys(P_).forEach(k=>{s+='<g class="wp wp-'+k+'">'+P_[k]+'</g>';});s+='</g>';
  /* fica atrás dos morros da frente, junto do castelo */
  const h1=sc.querySelector('.h1');
  const tmp=document.createElementNS('http://www.w3.org/2000/svg','g');tmp.innerHTML=s;
  const g=tmp.firstChild;if(h1)sc.insertBefore(g,h1);else sc.appendChild(g);
})();

/* ---- 1b) Capi no tema: medalha do mundo e bandeirinha ---- */
(function(){
  const _acc=accSvg;
  accSvg=function(back,cap){
    const s0=_acc(back,cap);
    if(back||cap)return s0;
    const w=wAtual();if(!w)return s0;
    const t=WT[w],c='style="fill:var(--c-'+w+')"',gl=t.g.length>2?34:t.g.length>1?44:50;
    const pc=(P&&P.cap)||{};
    const mao=ACC.some(a=>a.slot==='hand'&&pc.hand===a.id&&accOn(a));
    let x='<g class="wmed"><circle cx="423" cy="622" r="60" '+c+'/><circle cx="423" cy="622" r="45" fill="#fff"/>'
      +'<text x="423" y="'+(622+gl*.36)+'" font-size="'+gl+'" font-weight="800" text-anchor="middle" '+c+' font-family="Fredoka,Nunito,Arial,sans-serif">'+t.g+'</text></g>';
    if(!mao)x+='<g class="wflag"><path d="M646 474L634 180" stroke="#8B5A2B" stroke-width="11" stroke-linecap="round"/><circle cx="634" cy="176" r="12" fill="#FFC21A"/>'
      +'<path d="M632 188L522 224L632 260Z" '+c+'/><text x="596" y="'+(t.g.length>2?233:236)+'" font-size="'+(t.g.length>2?24:t.g.length>1?30:34)+'" font-weight="800" text-anchor="middle" fill="#fff" font-family="Fredoka,Nunito,Arial,sans-serif">'+t.g+'</text></g>';
    if(!s0)return '<svg class="cacc" viewBox="0 0 702 980" aria-hidden="true">'+x+'</svg>';
    return s0.replace('aria-hidden="true">','aria-hidden="true">'+x);
  };
  /* faixa de boas-vindas com a Capi no topo de cada mundo */
  const _menu=screens.menu;
  screens.menu=(m,k)=>{
    _menu(m,k);
    const t=WT[k];if(!t||view.name!=='menu')return;
    const sub=m.querySelector('.msub');
    const b='<div class="wban" style="--c:var(--c-'+k+')"><div class="wbcap">'+(S.masc?mascot('happy'):'<span class="wbico" aria-hidden="true">'+t.i+'</span>')+'</div>'
      +'<div class="wbtxt"><small>'+esc(t.nome)+'</small><b>'+esc(t.f)+'</b></div>'
      +'<svg class="wbhill" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30Q100 2 200 22T400 16V60H0Z" style="fill:var(--whill)"/><path d="M0 46Q120 26 240 42T400 36V60H0Z" style="fill:var(--whill2)"/></svg>'
      +(WPROPS[k]?'<svg class="wbland" viewBox="278 446 100 128" aria-hidden="true">'+WPROPS[k]+'</svg>':'')+'</div>';
    if(sub)sub.insertAdjacentHTML('afterend',b);
  };
})();

/* ---- 2) animação de acerto ---- */
let W_ESTR=null;
function sfxBrilho(){[1318,1568,2093].forEach((f,i)=>tone(f,.16+i*.07,.16,'triangle',.07));}
function voaEstrelas(m,n){
  const alvo=document.querySelector('#starN'),btn=m&&(m.querySelector('.opt.right')||m.querySelector('.right')),cap=m&&m.querySelector('#capi');
  const de=(btn||cap);if(!de)return;
  const r0=de.getBoundingClientRect(),x0=r0.left+r0.width/2,y0=r0.top+r0.height/2;
  /* estrelas que voam até o contador */
  if(n>0&&alvo){
    const r1=alvo.getBoundingClientRect(),x1=r1.left+r1.width/2,y1=r1.top+r1.height/2;
    for(let i=0;i<Math.min(3,n+2);i++){
      const s=document.createElement('i');s.className='wvoa';s.setAttribute('aria-hidden','true');s.textContent='⭐';
      s.style.cssText='left:'+x0+'px;top:'+y0+'px;--tx:'+Math.round(x1-x0)+'px;--ty:'+Math.round(y1-y0)+'px;--mx:'+Math.round((x1-x0)/2+(i-1)*40)+'px;--my:'+Math.round((y1-y0)/2-60)+'px;animation-delay:'+(i*.09).toFixed(2)+'s';
      document.body.appendChild(s);setTimeout(()=>s.remove(),1300);
    }
  }
}
(function(){
  const _cs=capiSet;
  capiSet=function(m,st,txt){
    const r=_cs(m,st,txt);
    try{
      if(st==='happy'){
        const ganhou=W_ESTR!==null&&S.stars>W_ESTR?S.stars-W_ESTR:0;
        sfxBrilho();
        if(!wSemMov()){
          voaEstrelas(m,ganhou);
          const c=m&&m.querySelector('#capi');if(c){c.classList.remove('wyay');void c.offsetWidth;c.classList.add('wyay');setTimeout(()=>c.classList.remove('wyay'),900);}
        }
      }
    }catch(e){}
    W_ESTR=S.stars;
    return r;
  };
})();

/* ---- 3) modo noite nas histórias ---- */
const hNoiteOn=()=>{const h=P&&P.histo;return !(h&&h.noite===false);};
function hNoiteAplica(){
  const on=view.name==='hler'&&hNoiteOn();
  document.body.classList.toggle('hnoite',on);
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',on?'#0E1433':'#3B5BDB');
  const b=document.getElementById('hNoiteBtn');
  if(b){b.textContent=on?'☀️ Modo dia':'🌙 Modo noite';b.setAttribute('aria-pressed',String(on));}
}
(function(){
  const _r=render;
  render=function(){
    W_ESTR=null;
    const out=_r.apply(this,arguments);
    try{
      W_ESTR=S.stars;
      if(view.name==='hler'){
        const t=document.querySelector('#main .hler .htit');
        if(t&&!document.getElementById('hNoiteBtn'))t.insertAdjacentHTML('afterend','<div class="row hnoiterow"><button class="chip" id="hNoiteBtn" data-act="hNoite" aria-pressed="false"></button></div>');
      }
      hNoiteAplica();
    }catch(e){}
    return out;
  };
})();
actions.hNoite=()=>{if(!P)return;sfx.tap();const h=hStore();h.noite=!hNoiteOn();save();hNoiteAplica();};
