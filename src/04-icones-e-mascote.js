/* ========== ícones ========== */
const ICON={
  speaker:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  mute:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  star:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="#FFC21A" stroke="#E69500" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  piece:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h6.2a2.3 2.3 0 1 1 4.6 0H20v6.2a2.3 2.3 0 1 0 0 4.6V20h-6.2a2.3 2.3 0 1 0-4.6 0H4v-5.2a2.3 2.3 0 1 1 0-4.6V4z" fill="currentColor"/></svg>'
};

/* ========== mascote, confete e nível ========== */
function mascot(mood,cls){
  return '<span class="cfig'+(cls?' '+cls:'')+'">'+accSvg(true)+'<img class="mascot" src="'+MIMG.capy+'" alt="Capi, a capivara do aplicativo" onload="capiFit(this)" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{className:\'mascot capifb\',textContent:\'🦫\'}))">'+accSvg(false)+'</span>';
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

