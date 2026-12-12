/* ===== v61: Capi reage no jogo, resumo do dia e celebração da missão ===== */
function dayAdd(ok,tot){
  if(!P)return {ok:ok,tot:tot};
  if(!P.dsum||P.dsum.d!==today())P.dsum={d:today(),ok:0,tot:0};
  P.dsum.ok+=ok;P.dsum.tot+=tot;save();
  return P.dsum;
}
function missionDoneNow(t){
  if(!P)return null;
  const d=S.day.d===today()?S.day.m:{};
  if(!worlds().every(k=>d[k]))return null;
  if(P.mdone===today())return null;
  P.mdone=today();save();
  const pct=t.tot?Math.round(100*t.ok/t.tot):0;
  return {ico:'🏅',title:'Missão de hoje cumprida!',sub:'Hoje você acertou '+t.ok+' de '+t.tot+' de primeira ('+pct+'%). Volte amanhã para mais!'};
}
/* Capi: sequência de acertos + estrelinha voando */
const _capiSet0=capiSet;
capiSet=function(m,st,txt){
  const c=$('#capi',m);
  if(c){
    if(st==='happy'){c.dataset.sk=(+c.dataset.sk||0)+1;}
    else if(st==='try'){c.dataset.sk=0;}
    const n=+c.dataset.sk||0;
    if(st==='happy'&&n>=3&&!txt)txt='Sequência de '+n+' acertos! 🔥';
  }
  _capiSet0(m,st,txt);
  if(c&&st==='happy'&&S.anim!==false){
    const f=document.createElement('span');f.className='plus1';f.textContent='+1 ⭐';f.setAttribute('aria-hidden','true');
    c.appendChild(f);setTimeout(()=>f.remove(),1100);
  }
};
