/* ===== v64: modo noite, apresentação inicial e abertura ===== */
function noiteOn(){return false;} /* modo noite removido: o app fica sempre no visual de dia */
const _applyPrefs0=applyPrefs;
applyPrefs=function(){
  _applyPrefs0();
  const r=document.documentElement;
  r.setAttribute('data-theme',noiteOn()?'dark':'light'); /* v81: com o celular em modo escuro, as cores do modo escuro deixavam letras claras sobre fundo claro */
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.setAttribute('content',noiteOn()?'#11173A':'#3B5BDB');
};
/* apresentação: 3 telas curtas, só na primeira vez de cada aluno */
const ONB=[
  {i:'🎒',h:'Sua missão do dia',p:'Todo dia tem uma missão com várias áreas: letras, números, leitura e mais. É só tocar no botão grande.',say:'Todo dia tem uma missão com várias áreas. É só tocar no botão grande.'},
  {i:'⭐',h:'Ganhe estrelas',p:'Cada resposta certa vale estrela. Com estrelas você sobe de nível e ganha figurinhas e roupas para a Capi.',say:'Cada resposta certa vale estrela. Com estrelas você sobe de nível e ganha figurinhas.'},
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
