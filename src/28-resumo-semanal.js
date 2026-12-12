/* ========== resumo da semana para os pais (compartilhar por WhatsApp ou copiar) ========== */
function weekSummary(){
  const lim=Date.now()-7*864e5,L=(P?P.log:[]).filter(e=>e.ts>=lim&&!e.sid&&e.mod!=='pausa'&&e.act!=='pausa');
  const dias=new Set(L.map(e=>{try{return new Date(e.ts).toLocaleDateString('sv-SE');}catch(x){return '';}}));
  const ar={};L.forEach(e=>{const k=e.mod||'';if(!WNAME[k])return;const o=ar[k]||(ar[k]={n:0,ok:0});o.n++;if(e.ok1)o.ok++;});
  const ks=Object.keys(ar),n=L.length,ok=L.filter(e=>e.ok1).length;
  const top=ks.sort((a,b)=>ar[b].n-ar[a].n)[0]||null;
  const fraca=ks.filter(k=>ar[k].n>=5).sort((a,b)=>ar[a].ok/ar[a].n-ar[b].ok/ar[b].n)[0]||null;
  return {n:n,dias:dias.size,pct:n?Math.round(100*ok/n):0,top:top,fraca:fraca&&ar[fraca].ok/ar[fraca].n<0.8?fraca:null,forte:ks.filter(k=>ar[k].n>=5).sort((a,b)=>ar[b].ok/ar[b].n-ar[a].ok/ar[a].n)[0]||null,ar:ar,streak:streakNow(),stars:S.stars};
}
function weekText(){
  const w=weekSummary(),nome=P.name.split(' ')[0];
  if(!w.n)return '📚 '+nome+' ainda não estudou nesta semana no Mundo das Descobertas. Que tal uma missãozinha hoje?';
  let t='📚 Resumo da semana de '+nome+' no Mundo das Descobertas\n\n'
   +'📅 Estudou em '+w.dias+(w.dias===1?' dia':' dias')+' dos últimos 7\n'
   +'✅ '+w.n+' respostas, '+w.pct+'% certas de primeira\n';
  if(w.streak>=2)t+='🔥 '+w.streak+' dias seguidos\n';
  t+='⭐ '+w.stars+' estrelas no total\n';
  if(w.top)t+='🎯 Mais praticou: '+WNAME[w.top]+'\n';
  if(w.forte&&w.forte!==w.fraca&&w.ar[w.forte].ok/w.ar[w.forte].n>=0.8)t+='👏 Foi muito bem em: '+WNAME[w.forte]+'\n';
  if(w.fraca)t+='🌱 Vale reforçar: '+WNAME[w.fraca]+' (com carinho e sem pressa)\n';
  return t+'\nFeito com o Mundo das Descobertas';
}
function weekHTML(){
  const w=weekSummary();
  return `<div class="panel"><h3>Resumo da semana</h3>
  <p>${w.n?`Últimos 7 dias: <b>${w.dias}</b> ${w.dias===1?'dia':'dias'} de estudo, <b>${w.n}</b> respostas, <b>${w.pct}%</b> certas de primeira.${w.top?' Mais praticou: '+esc(WNAME[w.top])+'.':''}${w.fraca?' Vale reforçar: '+esc(WNAME[w.fraca])+'.':''}`:'Ainda não há respostas nos últimos 7 dias.'}</p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="weekWa">Enviar pelo WhatsApp</button><button class="btn" data-act="weekCopy">Copiar resumo</button></div>
  <textarea id="weekBox" class="inp" hidden rows="7" aria-label="Resumo para copiar"></textarea></div>`;
}
actions.weekWa=()=>{const u='https://wa.me/?text='+encodeURIComponent(weekText());try{window.open(u,'_blank','noopener');}catch(e){location.href=u;}};
actions.weekCopy=()=>{
  const t=weekText(),box=$('#weekBox'),fb=()=>{if(box){box.hidden=false;box.value=t;box.focus();box.select();}};
  try{navigator.clipboard.writeText(t).then(()=>{const b=$('[data-act="weekCopy"]');if(b)b.textContent='Copiado!';},fb);}catch(e){fb();}
};
(function(){const orig=screens.parents;screens.parents=m=>{orig(m);const p=m.querySelector('.panel');if(p&&P)p.insertAdjacentHTML('beforebegin',weekHTML());};})();
