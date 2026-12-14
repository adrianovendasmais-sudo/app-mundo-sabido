/* ===== v70: baú diário (+3 estrelas por dia), abertura e apresentação com a arte nova ===== */
/* ===== v91: o baú também traz uma surpresa: peça nova para a Capi ou figurinha especial do baú ===== */
function bauPronto(){return !!P&&S.reinf==='stars'&&P.chest!==today();}
/* figurinhas que só saem no baú (entram no álbum, mas não nas rodadas) */
const STK_BAU=['🦕','🧚','🐲','🦭','🦥','🦦','🎉','🛼','🪀','🎲','🍿','🌮'];
STICKERS.push(...STK_BAU);
(function(){
  /* as rodadas continuam dando só as figurinhas de sempre */
  giveSticker=function(){
    if(!P||S.reinf==='none')return null;
    const have=P.stick||(P.stick=[]),base=STICKERS.filter(x=>STK_BAU.indexOf(x)<0),fresh=base.filter(x=>have.indexOf(x)<0),pool=fresh.length?fresh:base;
    const s=pool[Math.floor(Math.random()*pool.length)];have.push(s);save();return s;
  };
  const h=stickersHTML;
  stickersHTML=function(){
    return h().replace(/<span class="stk on" title="([^"]+)">/g,(all,e)=>STK_BAU.indexOf(e)>=0?'<span class="stk on bau" title="'+e+' (figurinha do baú)">':all);
  };
})();
/* sorteio da surpresa: na 1ª abertura e depois a cada 3 vem uma peça para a Capi, enquanto houver;
   nas outras, uma figurinha do baú que a criança ainda não tem; se já tiver todas, uma figurinha comum nova;
   com o álbum completo, uma peça que falte ou 2 estrelas a mais. */
function bauSorteia(){
  const n=P.bauN||0,acc=ACC.filter(a=>a.bau&&!accOn(a));
  const peca=()=>{const a=acc[Math.floor(Math.random()*acc.length)];(P.bauAcc||(P.bauAcc=[])).push(a.id);return {tipo:'acc',a:a};};
  P.bauN=n+1;
  if(acc.length&&n%3===0)return peca();
  const have=P.stick||(P.stick=[]),freshB=STK_BAU.filter(x=>have.indexOf(x)<0);
  if(freshB.length){const s=freshB[Math.floor(Math.random()*freshB.length)];have.push(s);return {tipo:'stk',s:s,bau:true};}
  const freshN=STICKERS.filter(x=>have.indexOf(x)<0);
  if(freshN.length){const s=freshN[Math.floor(Math.random()*freshN.length)];have.push(s);return {tipo:'stk',s:s};}
  if(acc.length)return peca();
  return {tipo:'est'};
}
(function(){
  const o=headerHTML;
  headerHTML=function(){
    let h=o();
    if(bauPronto())h=h.replace('<div class="tools">','<div class="tools"><button class="iconbtn chest" data-act="bau" aria-label="Abrir o baú do dia: ganhe 3 estrelas e uma surpresa">🎁</button>');
    return h;
  };
})();
actions.bau=()=>{
  if(!bauPronto())return;
  P.chest=today();
  const pr=bauSorteia();
  save();addStars(pr.tipo==='est'?5:3);confetti();
  let corpo,fala,botoes;
  if(pr.tipo==='acc'){
    const cap=Object.assign({},P.cap||{});cap[pr.a.slot]=pr.a.id;
    corpo='<div class="bauprize acc"><span class="cfig">'+accSvg(true,cap)+'<img class="mascot" src="'+MIMG.capy+'" alt="" onload="capiFit(this)">'+accSvg(false,cap)+'</span></div>'
      +'<p class="bauwin">Surpresa para a Capi: <b>'+pr.a.ico+' '+esc(pr.a.n)+'</b>!</p>';
    fala='E tem surpresa: '+pr.a.n+' para a Capi!';
    botoes='<button class="btn primary" id="bauVestir" style="--c:var(--c-ingles)">Vestir agora</button><button class="btn" id="bauOk">Depois</button>';
  }else if(pr.tipo==='stk'){
    corpo='<div class="bauprize stk"><span>'+pr.s+'</span></div><p class="bauwin">'+(pr.bau?'Figurinha especial do baú!':'Figurinha nova para o álbum!')+'</p>';
    fala=pr.bau?'E tem surpresa: uma figurinha especial do baú!':'E tem surpresa: uma figurinha nova para o álbum!';
    botoes='<button class="btn primary" id="bauOk" style="--c:var(--c-ingles)">Que legal!</button><button class="btn" id="bauAlb">Ver no álbum</button>';
  }else{
    corpo='<p class="bauwin">Seu álbum está completo! Ganhou <b>2 ⭐</b> a mais.</p>';
    fala='E mais duas estrelas, porque o seu álbum está completo!';
    botoes='<button class="btn primary" id="bauOk" style="--c:var(--c-ingles)">Que legal!</button>';
  }
  const d=overlay('<div class="bauico" aria-hidden="true">🎁</div><h2>Baú aberto!</h2><p>Você ganhou <b>3 ⭐</b> de presente.</p><div class="baurev">'+corpo+'</div><p class="bauvolta">Volte amanhã para abrir outro!</p><div class="row baubtns">'+botoes+'</div>','bau');
  const fecha=()=>{stopSpeech();d.remove();const h=$('.top');if(h)h.outerHTML=headerHTML();};
  d.querySelector('#bauOk').onclick=fecha;
  const v=d.querySelector('#bauVestir');
  if(v)v.onclick=()=>{const c=P.cap||(P.cap={eyes:'',neck:'',ear:'',back:''});c[pr.a.slot]=pr.a.id;save();sfx.ok();fecha();go('armario');};
  const al=d.querySelector('#bauAlb');
  if(al)al.onclick=()=>{fecha();go('achv');};
  setTimeout(()=>{try{(v||d.querySelector('#bauOk')).focus();}catch(e){}},50);
  say([{t:'Baú aberto! Você ganhou três estrelas de presente.'},{t:fala}]);
};
