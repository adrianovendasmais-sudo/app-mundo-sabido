/* ========== v72: cada Mundo mostra barrinha de exploração e selo de "feito hoje" ========== */
(function(){
  const orig=screens.home;
  screens.home=function(m,a){
    orig(m,a);
    try{
      if(!P||S.skin!=='mundo')return;
      const cnt={};(P.log||[]).forEach(e=>{if(!e.sid&&e.mod)cnt[e.mod]=(cnt[e.mod]||0)+1;});
      const d=S.day&&S.day.d===today()?S.day.m||{}:{};
      m.querySelectorAll('.mtile[data-arg]').forEach(b=>{
        let k;try{k=JSON.parse(b.dataset.arg);}catch(x){return;}
        if(typeof k!=='string'||b.querySelector('.mbar'))return;
        const pc=Math.min(100,Math.round((cnt[k]||0)*2));
        b.insertAdjacentHTML('beforeend','<span class="mbar" aria-hidden="true"><i style="width:'+pc+'%"></i></span>'+(d[k]?'<span class="mdone" title="Feito hoje" aria-label="Feito hoje">✓</span>':''));
      });
    }catch(e){}
  };
})();
