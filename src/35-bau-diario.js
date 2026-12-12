/* ===== v70: baú diário (+3 estrelas por dia), abertura e apresentação com a arte nova ===== */
function bauPronto(){return !!P&&S.reinf==='stars'&&P.chest!==today();}
(function(){
  const o=headerHTML;
  headerHTML=function(){
    let h=o();
    if(bauPronto())h=h.replace('<div class="tools">','<div class="tools"><button class="iconbtn chest" data-act="bau" aria-label="Abrir o baú do dia: ganhe 3 estrelas">🎁</button>');
    return h;
  };
})();
actions.bau=()=>{
  if(!bauPronto())return;
  P.chest=today();save();addStars(3);confetti();
  const d=overlay('<div class="bauico" aria-hidden="true">🎁</div><h2>Baú aberto!</h2><p>Você ganhou <b>3 ⭐</b> de presente.<br>Volte amanhã para abrir outro!</p><button class="btn primary" id="bauOk" style="--c:var(--c-ingles)">Que legal!</button>','bau');
  const fecha=()=>{stopSpeech();d.remove();const h=$('.top');if(h)h.outerHTML=headerHTML();};
  d.querySelector('#bauOk').onclick=fecha;
  setTimeout(()=>{try{d.querySelector('#bauOk').focus();}catch(e){}},50);
  say([{t:'Baú aberto! Você ganhou três estrelas de presente.'}]);
};
