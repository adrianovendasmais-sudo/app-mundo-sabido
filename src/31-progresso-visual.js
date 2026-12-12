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
