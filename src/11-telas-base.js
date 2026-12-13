/* ========== telas ========== */
screens.home=m=>{
  const d=S.day.d===today()?S.day.m:{};
  const done=worlds().filter(k=>d[k]).length;
  const ri=rankInfo();
  if(S.skin==='mundo')return homeMundo(m,d,done,ri);
  m.innerHTML=`<section class="hero2"><div>${S.masc?mascot('happy'):''}</div><div class="bubble"><h1>${saudacao()}, ${esc(P?P.name.split(' ')[0]:'')}!</h1><p>O que vamos aprender hoje?</p></div></section>
  ${routineHTML()}${progressCompact(ri)}${recHTML()}${challengeHTML()}${avPendHTML()}${projCardHTML()}
  <div class="xp"><div class="rx"><span>Missão de hoje</span><span>${done}/${worlds().length}</span></div>
  <div class="badges">${worlds().map(k=>`<div class="badge${d[k]?' done':''}" style="--c:var(--c-${k})"><span>${d[k]?'✓':BADGE[k][0]}</span>${BADGE[k][1]}</div>`).join('')}</div>${missionBtn(d)}</div>
  <div class="tiles">${worlds().map(k=>{const M=MODS[k],n=roundsOf(k);
    return `<button class="tile" style="--c:var(--c-${k})" data-go="menu"${dataArg(k)}><span class="glyph">${M.glyph}</span><span class="ttl">${TILE[k]||M.title}${lockBadge(k)}</span><span class="dsc">${esc(SHORT[k])}</span><span class="cnt">${n?n+(n===1?' rodada completa':' rodadas completas'):'Comece por aqui'}</span></button>`;}).join('')}</div>`;
  m.insertAdjacentHTML('beforeend','<div class="row"><button class="chip" data-act="skinpick">Trocar tema</button><button class="chip" data-go="who">Trocar aluno</button><button class="chip" data-go="achv">Conquistas</button><button class="chip" data-go="armario">Armário da Lia e do Léo</button></div>');
};

const MT=[['letras','Mundo das Letras','abc','linear-gradient(160deg,#6DB6FF,#3F86F0)','#0F1F66'],['contas','Mundo dos Números','n123','linear-gradient(160deg,#D4F27E,#8ED83F)','#14344A'],
 ['puzzle','Mundo dos Quebra-Cabeças','puz','linear-gradient(160deg,#C98AEB,#A45BD4)','#fff'],['ingles','Mundo do Inglês','flag','linear-gradient(160deg,#FFC37E,#FF9A3C)','#5A2A00'],
 ['leitura','Mundo da Leitura','book','linear-gradient(160deg,#6BE8D0,#2CC5AA)','#0B3B45'],['mente','Mundo da Mente','bulb','linear-gradient(160deg,#E7B6FB,#C98AEB)','#3A1B66']];
function homeMundo(m,d,done,ri){
  m.innerHTML=`<section class="mhero"><div class="mcap">${S.masc?mascot('happy','big'):''}</div>
  <div class="mside"><div class="bubble"><h1>${saudacao()}, ${esc(P?P.name.split(' ')[0]:'')}!</h1><p>O que vamos aprender hoje?</p></div>${progressCompact(ri)}</div></section>
  ${routineHTML()}${recHTML()}${challengeHTML()}${avPendHTML()}
  <div class="xp"><div class="rx"><span>🎯 Minha Missão de Hoje</span><span class="pillc">${done}/${worlds().length}</span></div>
  <div class="badges">${worlds().map(k=>`<div class="badge${d[k]?' done':''}" style="--c:var(--c-${k})"><span>${d[k]?'✓':BADGE[k][0]}</span>${BADGE[k][1]}</div>`).join('')}</div>${missionBtn(d)}</div>
  <div class="mtiles">${worlds().map(k=>MT.find(t=>t[0]===k)).filter(Boolean).map(t=>`<button class="mtile" style="--bg-t:${t[3]};--tc:${t[4]}" data-go="menu"${dataArg(t[0])}><img src="${MIMG[t[2]]}" alt="" aria-hidden="true"><span class="mt">${t[1]}${lockBadge(t[0])}</span><i class="chev" aria-hidden="true">›</i></button>`).join('')}</div>
  ${projCardHTML()}<div class="row"><button class="chip" data-act="skinpick">Trocar tema</button><button class="chip" data-go="armario">👕 Armário da Lia e do Léo</button></div>`;
}
screens.progress=m=>{
  const ri=rankInfo(),d=S.day.d===today()?S.day.m:{},done=worlds().filter(k=>d[k]).length;
  const tot=worlds().reduce((a,k)=>a+roundsOf(k),0),mx=Math.max(1,...worlds().map(k=>roundsOf(k)));
  m.innerHTML=`${S.skin==='mundo'?'':backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Meu Progresso</h2>
  <div class="xp" style="margin-top:12px"><div class="rx"><span>⭐ ${S.stars} ${S.stars===1?'estrela':'estrelas'}</span><span>${esc(ri.name)}</span></div><div class="xpbar"><i style="width:${ri.pct}%"></i></div>
  <div class="rx"><small>${ri.next?'Faltam '+(ri.next[0]-S.stars)+' estrelas para '+esc(ri.next[1]):'Você chegou ao nível mais alto!'}</small></div><div class="rx"><small>${STAR_HOW}</small></div></div>
  <div class="xp"><div class="rx"><span>Hoje</span><span>${done}/${worlds().length} missões</span></div><div class="rx"><span>🔥 Dias seguidos</span><span>${streakNow()} (recorde ${(P.streak&&P.streak.best)||0})</span></div></div>
  <div class="xp"><div class="rx"><span>Rodadas por área</span><span>${tot} no total</span></div>
  ${worlds().map(k=>{const n=roundsOf(k);return `<div class="prow" style="--c:var(--c-${k})"><span>${esc(TILE[k])}</span><div class="pbar2" role="img" aria-label="${n} rodadas"><i style="width:${Math.round(100*n/mx)}%"></i></div><b>${n}</b></div>`;}).join('')}</div>`;
};
screens.achv=m=>{
  const trophies=RANKS.map(r=>{const ok=S.stars>=r[0];return `<div class="trophy${ok?' on':''}"><span aria-hidden="true">${ok?'🏆':'🔒'}</span><b>${esc(r[1])}</b><small>${r[0]} estrelas</small></div>`;}).join('');
  const meds=worlds().map(k=>{const n=roundsOf(k),lv=n>=10?3:n>=5?2:n>=1?1:0;return `<div class="trophy${lv?' on':''}" style="--c:var(--c-${k})"><span aria-hidden="true">${['🔒','🥉','🥈','🥇'][lv]}</span><b>${esc(TILE[k])}</b><small>${lv===3?'Ouro!':lv===2?'Prata · 10 rodadas = ouro':lv===1?'Bronze · 5 rodadas = prata':'1 rodada = bronze'}</small></div>`;}).join('');
  m.innerHTML=`${S.skin==='mundo'?'':backBtn('home')}<h2 class="mtitle" style="--c:var(--c-puzzle)">Conquistas</h2><div class="row" style="margin:6px 0"><button class="chip" data-go="armario">👕 Armário da Lia e do Léo</button></div><div class="xp xpc"><div class="rx"><span>Próximo nível: ${(function(){const r=rankInfo();return r.next?esc(r.next[1]):'você já chegou ao topo!';})()}</span></div>${(function(){const r=rankInfo();return r.next?'<div class="xpbar" role="img" aria-label="Progresso para o próximo nível"><i style="width:'+r.pct+'%"></i></div><div class="rx"><small>Faltam '+(r.next[0]-S.stars)+' estrelas</small></div>':'';})()}<div class="rx"><small>${STAR_HOW}</small></div></div><h3 class="sech">Minhas figurinhas</h3>${stickersHTML()}<h3 class="sech">Níveis</h3><div class="trophies">${trophies}</div><h3 class="sech">Medalhas</h3><div class="trophies">${meds}</div>`;
};
screens.menu=(m,k)=>{
  const M=MODS[k];if(!M)return go('home');
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-${k})">${({contas:'Números',puzzle:'Quebra-cabeças',mente:'Mente'})[k]||M.title}</h2><p class="msub">${esc(M.sub)}</p>
  <div class="acts" style="--c:var(--c-${k})">${actsFor(k).map(a=>`<button class="act" data-go="act"${dataArg({m:k,id:a.id})}><span class="glyph sm">${a.g}</span><span><b>${esc(a.t)}</b><small>${esc(a.d)}</small></span></button>`).join('')}</div>`;
};
screens.act=(m,arg)=>{const f=arg&&ACTS[arg.m+':'+arg.id];if(f)f(m,arg);else go('home');};

/* --- resultado --- */
/* ---- comemoração de conquistas ---- */
function rain(){
  if(!S.conf||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
  const box=document.createElement('div');box.className='rain';box.setAttribute('aria-hidden','true');
  const cols=['#FF5C8A','#FFC21A','#3FB950','#2F9BF0','#9B6BFF','#FF8A3D'],em=['⭐','🎉','✨'];
  for(let i=0;i<46;i++){
    const s=document.createElement('i');
    s.style.cssText='left:'+Math.round(Math.random()*100)+'%;background:'+cols[i%cols.length]+';animation-duration:'+(1.8+Math.random()*1.6).toFixed(2)+'s;animation-delay:'+(Math.random()*.9).toFixed(2)+'s;--d:'+Math.round(Math.random()*120-60)+'px';
    if(i%7===0){s.textContent=em[i%3];s.style.background='none';s.style.width='auto';s.style.height='auto';s.style.fontSize='22px';}
    box.appendChild(s);
  }
  document.body.appendChild(box);setTimeout(()=>box.remove(),4200);
}
function fanfare(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,i*.13,.26,'triangle',.13));}
const MILESTONES=[3,5,7,10,14,21,30,50,100];
function celebrate(items,done){
  items=items.filter(Boolean);
  if(!items.length){if(done)done();return;}
  const it=items.shift();
  const d=overlay('<div class="party'+(S.anim?'':' still')+'"><div class="glow" aria-hidden="true"></div><div class="pico" aria-hidden="true">'+it.ico+'</div>'
    +'<p class="plabel">Conquista nova!</p><h2>'+esc(it.title)+'</h2>'+(it.sub?'<p class="bigtxt">'+esc(it.sub)+'</p>':'')
    +(S.masc?'<div class="pcap">'+mascot('cheer','big')+'</div>':'')
    +'<button class="btn primary" id="pOk">'+(items.length?'Próxima conquista':'Que legal!')+'</button></div>','partyo');
  fanfare();rain();confetti();say({t:'Parabéns! '+it.title});
  const t=setTimeout(rain,2300);
  const ok=d.querySelector('#pOk');ok.focus();
  ok.onclick=()=>{clearTimeout(t);d.remove();stopSpeech();sfx.tap();celebrate(items,done);};
}
function achievementsFor(o,r,stk,nacc){
  const L=[];
  if(r===1)L.push({ico:'🏆',title:'Rodada perfeita!',sub:'Tudo certo de primeira!'});
  if(o.extra&&/Subiu/.test(o.extra))L.push({ico:'🚀',title:'Subiu de nível!',sub:o.extra.replace(/[!🚀 ]+$/,'').trim()});
  if(o.key==='desafio:dia'&&o.extra&&/bônus|concluído/.test(o.extra))L.push({ico:'🎯',title:'Desafio do dia concluído!',sub:o.extra});
  const n=streakNow(),st=P&&P.streak;
  if(st&&MILESTONES.indexOf(n)>=0&&st.mk!==today()+':'+n){st.mk=today()+':'+n;save();L.push({ico:'🔥',title:n+' dias seguidos!',sub:'Você não desiste. Que orgulho!'});}
  if(stk)L.push({ico:stk,title:'Nova figurinha!',sub:'Ela foi para o seu álbum.'});
  if(nacc)L.push({ico:nacc.ico,title:'A Lia e o Léo ganharam: '+nacc.n,sub:'Vista no Armário da Lia e do Léo.'});
  return L;
}
function result(m,o){
  S.rounds[o.key]=(S.rounds[o.key]||0)+1;markToday(o.module);save();
  sfx.win();if(S.reinf==='stars')confetti();
  const r=o.earned/o.total;
  const dayT=dayAdd(o.earned,o.total);
  const stk=giveSticker();
  const nacc=ACC.find(a=>a.need===roundsAll());
  const msg=r===1?'Perfeito! Tudo certo de primeira!':r>=0.6?'Muito bem! Continue assim!':'Boa tentativa! Vamos jogar de novo?';
  m.innerHTML=`<section class="result" style="--c:var(--c-${o.module})"><div class="medal">${mascot('cheer')}</div><h2>${msg}</h2>
  <p class="score"><b>${o.earned}</b> de ${o.total} de primeira</p>${o.extra?`<p class="score"><b>${esc(o.extra)}</b></p>`:''}<p class="daysum">Hoje: <b>${dayT.ok}</b> de ${dayT.tot} de primeira</p>${stk?`<p class="stkline">Nova figurinha: <span>${stk}</span></p>`:''}${nacc?`<p class="stkline">A Lia e o Léo ganharam: <span>${nacc.ico}</span> ${nacc.n}! <button class="chip" data-go="armario">Ver no armário</button></p>`:''}
  <div class="row"><button class="btn primary" id="again">Jogar de novo</button><button class="btn" id="menuBtn">Voltar ao menu</button></div></section>`;
  $('#again',m).onclick=()=>{sfx.tap();o.again();};
  $('#menuBtn',m).onclick=()=>{sfx.tap();backTo.apply(null,o.back);};
  say({t:msg});
  const A=achievementsFor(o,r,stk,nacc);
  const md=missionDoneNow(dayT);if(md)A.unshift(md);
  if(A.length)setTimeout(()=>{if(m.querySelector('.result'))celebrate(A);},900);
}
function playbar(i,n){
  return `<div class="playbar"><button class="back" id="qb">‹ Sair</button><div class="dots" role="img" aria-label="Pergunta ${i+1} de ${n}">${Array.from({length:n},(_,k)=>`<i class="${k<i?'done':k===i?'now':''}"></i>`).join('')}</div><span class="cntleft">${i+1} de ${n}</span></div>`;
}

/* --- novas perguntas --- */
function qLetraNome(){
  return pick(LETTERS,6).map(L=>{
    const others=pick(LETTERS.filter(x=>x[0]!==L[0]),3).map(x=>x[0]);
    const ls=shuffle([L[0]].concat(others));
    return {dom:'letra',lab:'Achar a letra '+L[0],ans:L[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,
      prompt:'Ouça e toque na letra certa.',say:[{t:'Toque na letra '+L[3]}],
      opts:ls.map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:2,after:[{t:L[0]+', '+L[3]}]};
  });
}
function qSilabaFalta(){
  return pick(sylPool(),6).map(w=>{
    const k=rand(w.s.length),miss=w.s[k];
    const wrong=pick(SYLPOOL.filter(x=>x!==miss),3);
    const shown=w.s.map((s,j)=>j===k?'<span class="blank">&nbsp;&nbsp;&nbsp;</span>':esc(s)).join(' ');
    return {dom:'silc',lab:'Sílaba que falta em '+w.s.join('').toLowerCase(),ans:miss,
      stem:`<span class="emo xl">${w.e}</span><span class="bigword w">${shown}</span>`,prompt:'Qual sílaba completa a palavra?',
      say:[{t:w.s.join('').toLowerCase()}],
      opts:shuffle(wrong.concat([miss])).map(s=>({lab:s,h:`<span class="otext w">${esc(s)}</span>`,ok:s===miss})),cols:2,after:[{t:w.s.join('').toLowerCase()}]};
  });
}
const ATT=[['🐶','🐱'],['🍎','🍅'],['⭐','🌟'],['🔴','🟠'],['🚗','🚕'],['🐟','🐠'],['🌞','🌝'],['🟦','🟪'],['🧡','❤️'],['🐻','🐼']];
function qAtencao(){
  const prs=shuffle(ATT);
  return [4,4,6,6,9,9].map((n,i)=>{
    const pr=prs[i],f=rand(2),a=pr[f],b=pr[1-f],pos=rand(n);
    return {dom:'aten',lab:'Achar o diferente ('+n+' figuras)',ans:b,
      stem:'<span class="stemtext">Qual figura é diferente?</span>',prompt:'Toque na figura que não é igual às outras.',
      say:[{t:'Toque na figura que é diferente das outras.'}],
      opts:Array.from({length:n},(_,k)=>{const e=k===pos?b:a;return {lab:e,h:`<span class="emo">${e}</span>`,ok:k===pos};}),cols:n===4?2:3};
  });
}
const MEMO=['🐶','🐱','🐸','🐟','🍎','🍌','⭐','🚗','⚽','🏠','🌈','🎈','🚀','🦆','🍇','🐢'];
function qMemoria(){
  const specs=[{n:2,t:'any'},{n:2,t:'any'},{n:3,t:'first'},{n:3,t:'last'},{n:4,t:'last'},{n:4,t:'first'}];
  return specs.map(sp=>{
    const MP=hasInt()?INT_EMOJI[S.interest].concat(MEMO.slice(0,6)):MEMO;
    const seq=pick(MP,sp.n),rest=MP.filter(x=>seq.indexOf(x)<0);
    let ans,opts,ask,kind;
    if(sp.t==='any'){ans=seq[rand(seq.length)];opts=[ans].concat(pick(rest,3));ask='Qual figura estava na lista?';kind='reconhecer';}
    else if(sp.t==='first'){ans=seq[0];opts=seq.concat(pick(rest,Math.max(0,4-seq.length)));ask='Qual foi a primeira figura?';kind='primeira';}
    else{ans=seq[seq.length-1];opts=seq.concat(pick(rest,Math.max(0,4-seq.length)));ask='Qual foi a última figura?';kind='última';}
    return {dom:'mem',lab:'Memória de '+sp.n+' figuras ('+kind+')',ans:ans,memo:true,
      stem:`<div class="dots2">${seq.map(x=>`<span class="emo">${x}</span>`).join('')}</div><span class="stemtext">Olhe bem e guarde na memória.</span>`,
      hide:'<span class="emo xl">🤔</span>',prompt:ask,say:[{t:ask}],
      opts:shuffle(opts).map(x=>({lab:x,h:`<span class="emo">${x}</span>`,ok:x===ans})),cols:2};
  });
}
const PAT_E=['🔴','🔵','🟢','🟡','⭐','🌙','🐶','🐱'];
function qPadroes(){
  const E=shuffle(hasInt()?INT_EMOJI[S.interest].concat(['🔴','🔵','🟢']):PAT_E);
  const items=[
    {seq:[E[0],E[1],E[0],E[1],E[0]],ans:E[1],pool:[E[0],E[1],E[2],E[3]],lab:'Padrão AB'},
    {seq:[E[2],E[3],E[2],E[3],E[2]],ans:E[3],pool:[E[2],E[3],E[4],E[5]],lab:'Padrão AB'},
    {seq:[E[4],E[4],E[5],E[4],E[4]],ans:E[5],pool:[E[4],E[5],E[6],E[7]],lab:'Padrão AAB'},
    {seq:[E[0],E[1],E[2],E[0],E[1]],ans:E[2],pool:[E[0],E[1],E[2],E[3]],lab:'Padrão ABC'},
    {seq:[2,4,6,8],ans:10,pool:[9,10,12,7],lab:'Sequência de 2 em 2'},
    {seq:[5,10,15,20],ans:25,pool:[21,25,30,22],lab:'Sequência de 5 em 5'}
  ];
  return items.map(it=>({dom:'log',lab:it.lab+': '+it.seq.join(' ')+' ?',ans:it.ans,
    stem:`<div class="dots2">${it.seq.map(x=>`<span class="${typeof x==='number'?'bignum':'emo'}">${x}</span>`).join('')}<span class="${typeof it.ans==='number'?'bignum':'emo'}">❔</span></div>`,
    prompt:'O que vem depois? Descubra o padrão.',say:[{t:'O que vem depois? Descubra o padrão.'}],
    opts:shuffle(it.pool).map(x=>({lab:String(x),h:typeof x==='number'?`<span class="num">${x}</span>`:`<span class="emo">${x}</span>`,ok:x===it.ans})),cols:2}));
}

function qOpts(q,cfg){
  if(!S.fewOpts||cfg.assess||q.opts.length<=2)return q.opts;
  const ok=q.opts.filter(x=>x.ok).slice(0,1),bad=shuffle(q.opts.filter(x=>!x.ok)).slice(0,1);
  return shuffle(ok.concat(bad));
}
/* --- jogo de escolha (motor único, com registro de cada resposta) --- */
function quiz(m,cfg){
  const myView=view;
  const qs=cfg.make();let i=0,earned=0;
  let tried=false,locked=false,t0=0,tShow=0,tFirst=null,listens=0,wrong=[],memoMs=null,p0=0,lastEntry=null,supL=0;
  function entry(q,ok1,tries,err){
    const right=q.opts.find(x=>x.ok)||{};
    const e=logEntry({mod:cfg.module,act:cfg.key,dom:q.dom||'',lab:q.lab||strip(q.stem).slice(0,80),
      ans:q.ans!=null?String(q.ans):(right.lab||strip(right.h)),ok1:ok1,tries:tries,ms:tFirst,listens:listens,err:err,view:memoMs,sup:S.mediated?supL:undefined},
      cfg.assess&&SESS?SESS.id:null);
    lastEntry=e;
  }
  function show(){
    const q=qs[i];q.shown=qOpts(q,cfg);tried=false;locked=false;listens=0;wrong=[];memoMs=null;tFirst=null;supL=0;lastEntry=null;p0=PAUSED_MS;tShow=Date.now();t0=tShow;
    m.innerHTML=`<section class="play" style="--c:var(--c-${cfg.module})">${playbar(i,qs.length)}
    <div class="qcard" id="qcard" tabindex="-1"><div class="stem" id="qs">${q.stem}</div><p class="prompt" id="qp">${q.memo?'Quando estiver pronto, toque no botão.':(q.prompt||'')}</p>
    ${q.memo?'<button class="btn primary" id="memoBtn">Já memorizei</button>':''}
    <button class="listen" id="ql" aria-label="Ouvir de novo"${q.memo?' hidden':''}>${ICON.speaker}<span>Ouvir</span></button></div>
    <div class="opts c${q.cols||2}" id="qo"${q.memo?' hidden':''}>${q.shown.map((o,k)=>`<button class="opt" data-k="${k}"${o.lab?` aria-label="${esc(o.lab)}"`:''}>${o.h}</button>`).join('')}</div>
    <p class="fb" id="fb" role="status" aria-live="polite"></p>${(S.masc&&!cfg.assess)?capiHTML():''}${S.mediated?supportHTML():''}</section>`;
    if(tokenOn()&&!cfg.assess)$('.playbar',m).insertAdjacentHTML('afterend',tokenBarHTML());
    $$('.supchip',m).forEach(c=>c.onclick=()=>{supL=+c.dataset.l;$$('.supchip',m).forEach(x=>x.classList.toggle('on',x===c));if(lastEntry)lastEntry.sup=supL,save();});
    $('#qb',m).onclick=()=>backTo.apply(null,cfg.back);
    $('#ql',m).onclick=()=>{listens++;say(q.say);};
    $$('.opt',m).forEach(b=>b.onclick=()=>choose(b,q));
    try{$('#qcard',m).focus({preventScroll:true});}catch(x){}
    if(q.memo&&!cfg.assess)capiSet(m,'memo','Guarde na memória!');
    if(q.memo){
      $('#memoBtn',m).onclick=()=>{
        memoMs=Date.now()-tShow-(PAUSED_MS-p0);if(!cfg.assess)capiSet(m,'idle','Qual era?');
        $('#qs',m).innerHTML=q.hide;$('#qp',m).textContent=q.prompt||'';
        $('#memoBtn',m).hidden=true;$('#qo',m).hidden=false;$('#ql',m).hidden=false;try{$('#qo .opt',m).focus({preventScroll:true});}catch(x){}
        t0=Date.now();say(q.say);
      };
    }else if(S.auto==='all'||!q.noauto){
      setTimeout(()=>{if(view===myView)say(q.say);},300);
    }
  }
  function next(){if(view!==myView)return;i++;if(i>=qs.length)finish();else show();}
  function choose(b,q){
    if(locked||b.disabled)return;
    const o=q.shown[+b.dataset.k],fb=$('#fb',m),olab=o.lab||strip(o.h);
    if(tFirst===null)tFirst=Math.max(0,Date.now()-t0-(PAUSED_MS-p0));
    if(cfg.assess){
      locked=true;b.classList.add('picked');$$('.opt',m).forEach(x=>{x.disabled=true;});
      sfx.tap();if(o.ok)earned++;
      entry(q,!!o.ok,1,o.ok?[]:[olab]);
      setTimeout(next,S.mediated?3600:1400);return;
    }
    if(o.ok){
      locked=true;b.classList.add('right');
      $$('.opt',m).forEach(x=>{if(x!==b)x.disabled=true;});
      sfx.ok();
      if(!tried&&S.reinf==='stars')confetti();
      let msg=praise();
      let full=false;
      if(!tried){earned++;addStars(1);if(tokenOn()){full=tokenAdd();refreshTokens(m);}}else msg='Isso! Agora você acertou.';
      entry(q,!tried,wrong.length+1,wrong.slice());
      fb.textContent=msg;fb.className='fb good';if(!cfg.assess)capiSet(m,'happy');
      say((q.after||[]).concat([{t:msg}]));
      if(full)setTimeout(()=>{if(view===myView)showReward();},1000);
      setTimeout(()=>{if(PAUSED){const w=setInterval(()=>{if(!PAUSED){clearInterval(w);next();}},300);}else next();},2100+((q.after||[]).length>1?800:0)+(S.mediated?1500:0));
    }else{
      tried=true;wrong.push(olab);b.classList.add('wrong');b.disabled=true;sfx.bad();
      fb.textContent='Quase! Tente outra vez.';fb.className='fb try';capiSet(m,'try');
      {const nx=$$('.opt',m).find(x=>!x.disabled);if(nx)try{nx.focus({preventScroll:true});}catch(x){}}
      say({t:'Tente outra vez.'});
      if(wrong.length===1&&!cfg.assess){const live=$$('.opt',m).filter(x=>!x.disabled);if(live.length>=3){const bad=live.find(x=>!q.shown[+x.dataset.k].ok);if(bad){bad.disabled=true;bad.style.visibility='hidden';fb.textContent='Tirei uma opção para ajudar. Tente de novo!';}}}
    }
  }
  function finish(){
    if(cfg.onDone){cfg.onDone(earned,qs.length);return;}
    result(m,{module:cfg.module,key:cfg.key,earned:earned,total:qs.length,again:()=>quiz(m,cfg),back:cfg.back});
  }
  show();
}

/* ---- dinâmica: figurinhas, sequência de dias, desafio do dia ---- */
const STICKERS=['🦄','🐉','🦋','🐬','🦊','🐼','🦉','🐙','🦖','🚀','🛸','🏆','🎨','🎸','🍭','🍩','🌈','⚡','🔮','🧸','🎠','🦜','🐢','🦒','🐘','🦁','🐳','🌟','🎯','🪁','🏰','🍀','🌻','🍉','🍕','⛵','🚁','🎪','🧩','🐝'];
function giveSticker(){
  if(!P||S.reinf==='none')return null;
  const have=P.stick||(P.stick=[]),fresh=STICKERS.filter(x=>have.indexOf(x)<0),pool=fresh.length?fresh:STICKERS;
  const s=pool[Math.floor(Math.random()*pool.length)];have.push(s);save();return s;
}
function stickersHTML(){
  const have=(P&&P.stick)||[],cnt={};have.forEach(x=>{cnt[x]=(cnt[x]||0)+1;});
  const got=Object.keys(cnt).length;
  return '<p class="msub">'+got+' de '+STICKERS.length+' figurinhas. Cada rodada completa dá uma nova!</p><div class="album">'+STICKERS.map(s=>cnt[s]?'<span class="stk on" title="'+s+'">'+s+(cnt[s]>1?'<small>×'+cnt[s]+'</small>':'')+'</span>':'<span class="stk" aria-hidden="true">?</span>').join('')+'</div>';
}
/* v77: figurinhas novas e raras (quebra-cabeças muito difícil e super difícil) */
const STK_RARAS=['👑','💎','🏅','🥇','🌋','🪐','🔭','🌠'];
STICKERS.push('🦩','🦔','🐧','🦈','🐊','🦓','🦘','🐫','🦚','🦢','🐞','🦀','🐠','🦑','🐸','🐨','🐯','🚒','🚂','🎡','🎢','🎮','🧁','🍦','🍓','🍒','🥑','🌙','🌍','🎻','🥁','🎺','🎈','🎁','🛹','🧲',...STK_RARAS);
function giveRareSticker(){
  if(!P||S.reinf==='none')return null;
  const have=P.stick||(P.stick=[]),fresh=STK_RARAS.filter(x=>have.indexOf(x)<0),pool=fresh.length?fresh:STK_RARAS;
  const s=pool[Math.floor(Math.random()*pool.length)];have.push(s);save();return s;
}
function bumpStreak(){
  if(!P)return;const st=P.streak||(P.streak={last:'',n:0}),t=today();
  if(st.last===t)return;
  let y;try{y=new Date(Date.now()-864e5).toLocaleDateString('sv-SE');}catch(e){y='';}
  st.n=st.last===y?(st.n||0)+1:1;st.best=Math.max(st.best||0,st.n);st.last=t;save();
}
function streakNow(){
  if(!P||!P.streak||!P.streak.n)return 0;let y;try{y=new Date(Date.now()-864e5).toLocaleDateString('sv-SE');}catch(e){y='';}
  return (P.streak.last===today()||P.streak.last===y)?P.streak.n:0;
}
const CHAL_GENS=[qLetraInicial,qLetraNome,qSilabaFalta,qPalavraFigura,qFrase,()=>mathQs(1),()=>mathQs(2),()=>mathQs(3),qAtencao,qPadroes,
  ()=>qIngles(Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[])),qRima,qOpostos,qOrdemAlfa,qMaiMin,()=>qFalta(1),qMaior,qDobro,qVizinho,qContar,qIntruso];
function mixQs(n){return pick(chalGens(),n+4).map(g=>{const a=g();return a&&a.length?pick(a,1)[0]:null;}).filter(Boolean).slice(0,n);}
function challengeHTML(){
  const done=P&&P.chal===today(),n=streakNow();
  return '<div class="chalrow"><button class="chal" data-go="act"'+dataArg({m:'desafio',id:'dia'})+'><span class="ci" aria-hidden="true">🎯</span><span class="ct"><b>Desafio do dia</b><small>'+(done?'Feito hoje! Jogue de novo sem pressa':'6 perguntas surpresa de todas as áreas')+'</small></span>'
    +'<span class="cb">'+(done?'✓':(S.reinf==='stars'?'+5 ⭐':'Jogar'))+'</span></button>'
    +'<button class="chal sm" data-go="act"'+dataArg({m:'desafio',id:'surpresa'})+' aria-label="Jogo surpresa"><span class="ci" aria-hidden="true">🎲</span><span class="ct"><b>Surpresa</b></span></button></div>'
    +(n?'<p class="streak" role="status">🔥 '+n+(n===1?' dia seguido':' dias seguidos')+'</p>':'');
}
ACTS['desafio:dia']=m=>quiz(m,{key:'desafio:dia',module:'desafio',make:()=>mixQs(6),back:['home'],onDone:(earned,total)=>{
  const first=P.chal!==today();let extra='';
  if(first){P.chal=today();save();if(S.reinf==='stars'){addStars(5);extra='+5 estrelas de bônus do desafio!';}else extra='Desafio do dia concluído!';}
  result(m,{module:'desafio',key:'desafio:dia',earned:earned,total:total,again:()=>ACTS['desafio:surpresa'](m),back:['home'],extra:extra});
}});
ACTS['desafio:surpresa']=m=>quiz(m,{key:'desafio:surpresa',module:'desafio',make:()=>mixQs(6),back:['home']});
/* novas atividades nos menus */
/* ---- nível que se ajusta + recomendação do dia ---- */
const LV_NAMES=['Nível 1','Nível 2','Nível 3'];
const lvGet=k=>{const v=P&&P.lvl?P.lvl[k]:0;return v>=0&&v<=2?v:0;};
function adaptDone(m,cfg,earned,total){
  const r=earned/total,k=cfg.lvKey,old=lvGet(k);let nw=old,extra='';
  if(r>=0.83&&old<2){nw=old+1;extra='Subiu para o '+LV_NAMES[nw].toLowerCase()+'! 🚀';}
  else if(r<=0.34&&old>0){nw=old-1;extra='Vamos treinar um pouco mais fácil: '+LV_NAMES[nw].toLowerCase()+'.';}
  else extra='Você está no '+LV_NAMES[old].toLowerCase()+'.';
  if(P){if(!P.lvl)P.lvl={};P.lvl[k]=nw;save();}
  result(m,{module:cfg.module,key:cfg.key,earned:earned,total:total,again:()=>cfg.restart(m),back:cfg.back,extra:extra});
}
function adaptive(m,module,key,make){
  const cfg={key:key,module:module,lvKey:key,back:['menu',module],restart:mm=>adaptive(mm,module,key,make),make:()=>make(lvGet(key))};
  cfg.onDone=(e,t)=>adaptDone(m,cfg,e,t);
  quiz(m,cfg);
}
function qPalavraNivel(l){
  const all=allWords(),f=w=>l===0?w.length<=4:l===1?(w.length>=5&&w.length<=6):w.length>=7;
  let pool=all.filter(x=>f(x.w));if(pool.length<8)pool=all;
  return pick(pool,6).map(it=>{
    const others=pick(all.filter(x=>x.w!==it.w&&x.e!==it.e),3);
    return {dom:'ler',lab:'Ler a palavra “'+it.w+'”',ans:it.w,stem:`<span class="bigword w">${it.w}</span>`,prompt:'Leia a palavra e toque na figura certa.',say:[{t:it.w}],noauto:true,
      opts:shuffle([it].concat(others)).map(x=>({lab:x.w,h:`<span class="emo">${x.e}</span>`,ok:x===it})),cols:2,after:[{t:it.w}]};
  });
}
const LV_MATH=[1,2,4];
ACTS['contas:meu']=m=>adaptive(m,'contas','contas:meu',l=>mathQs(LV_MATH[l]).slice(0,6));
ACTS['leitura:meu']=m=>adaptive(m,'leitura','leitura:meu',qPalavraNivel);
MODS.contas.acts.unshift({id:'meu',t:'Contas do meu nível',d:'Sobe sozinho quando você vai bem',g:'⬆️'});
MODS.leitura.acts.unshift({id:'meu',t:'Palavras do meu nível',d:'Fica mais difícil quando você vai bem',g:'⬆️'});
/* recomendação do dia: olha as últimas respostas de cada área */
const REC={ler:{t:'Leitura de palavras',m:'leitura',id:'meu',ico:'📖'},fon:{t:'Letras e sons',m:'letras',id:'inicial',ico:'🔤'},letra:{t:'Reconhecer letras',m:'letras',id:'achar',ico:'🔠'},
  silc:{t:'Montar palavras',m:'letras',id:'silabas',ico:'🧩'},comp:{t:'Completar frases',m:'leitura',id:'frase',ico:'✏️'},calc:{t:'Números',m:'contas',id:'meu',ico:'➕'},
  aten:{t:'Atenção',m:'mente',id:'diferente',ico:'👀'},mem:{t:'Memória',m:'mente',id:'memoria',ico:'🤔'},log:{t:'Lógica',m:'mente',id:'padrao',ico:'🔁'},viso:{t:'Quebra-cabeça',m:'puzzle',id:'p1',ico:'🧩'}};
function recommend(){
  if(!P||!P.log.length)return null;
  const by={};
  for(let i=P.log.length-1;i>=0;i--){const e=P.log[i];if(e.sid||!isItem(e)||!REC[e.dom])continue;const a=by[e.dom]||(by[e.dom]={n:0,ok:0});if(a.n<12){a.n++;if(e.ok1)a.ok++;}}
  let best=null;
  Object.keys(by).forEach(d=>{const a=by[d];if(a.n<4)return;const r=a.ok/a.n;if(r<0.8&&(!best||r<best.r))best={d:d,r:r,n:a.n};});
  if(!best)return null;
  let R=REC[best.d];if(best.d==='ling'&&ageBand()==='big')R={t:'Vocabulário',m:'leitura',id:'sinonimos',ico:'🗣️'};return {t:R.t,m:R.m,id:R.id,ico:R.ico,pct:Math.round(best.r*100)};
}
function recHTML(){
  const r=recommend();if(!r)return '';
  return '<button class="chal rec" data-go="act"'+dataArg({m:r.m,id:r.id})+'><span class="ci" aria-hidden="true">'+r.ico+'</span><span class="ct"><b>Para hoje: '+esc(r.t)+'</b><small>Um treino curtinho para ficar mais forte</small></span><span class="cb">Ir</span></button>';
}

MODS.letras.acts.push({id:'ordem',t:'Ordem do alfabeto',d:'Qual letra vem depois?',g:'A→B'},{id:'maiusc',t:'Maiúscula e minúscula',d:'Combine A com a',g:'Aa'});
MODS.leitura.acts.push({id:'rima',t:'Quem rima?',d:'Palavras com o mesmo final',g:'🎵'},{id:'oposto',t:'Palavras opostas',d:'Grande e pequeno',g:'↔'});
MODS.contas.acts.push({id:'n5',t:'Quanto falta?',d:'3 + ? = 8',g:'+?'},{id:'n6',t:'Maior ou menor?',d:'Compare os números',g:'<>'},{id:'n7',t:'Dobro e metade',d:'Dobrar e dividir ao meio',g:'×2'},
  {id:'n8',t:'Antes e depois',d:'Qual número vem antes ou depois?',g:'1·2'},{id:'n9',t:'Contar figuras',d:'Quantos tem?',g:'🔢'});
MODS.mente.acts.push({id:'intruso',t:'Qual não combina?',d:'Ache o intruso do grupo',g:'🧐'});
/* ---- atividades por faixa ---- */
const MQ=(k,mod,mk)=>{ACTS[mod+':'+k]=m=>quiz(m,{key:mod+':'+k,module:mod,make:mk,back:['menu',mod]});};
MQ('vogais','letras',qLetraPre);MQ('figura','leitura',qFigura);MQ('numerais','contas',qNumeral);MQ('contar','contas',qContarPre);MQ('formas','mente',qFormas);
MQ('texto','leitura',qTextoBig);MQ('ortografia','leitura',qOrtografia);MQ('sinonimos','leitura',qSinonimos);
MQ('dig','contas',()=>qCalcBig(0).slice(0,6));MQ('mult','contas',()=>qCalcBig(1).slice(0,6));MQ('rac','contas',qRacBig);
MODS.letras.acts.push({id:'vogais',t:'Achar letras fáceis',d:'Vogais e letras que a criança já vê',g:'Aa',only:'pre'});
MODS.leitura.acts.push({id:'figura',t:'Qual figura?',d:'Ouça a palavra e ache a figura',g:'👂',only:'pre'},
  {id:'texto',t:'Textos e perguntas',d:'Leia um texto e responda',g:'📰',only:'big'},{id:'ortografia',t:'Escreva certo',d:'Qual palavra está certa?',g:'✅',only:'big'},{id:'sinonimos',t:'Palavras parecidas',d:'Sinônimos e vocabulário',g:'≈',only:'big'});
MODS.contas.acts.push({id:'numerais',t:'Qual número?',d:'Ouça e ache o número',g:'7',only:'pre'},{id:'contar',t:'Contar até 10',d:'Quantas figuras tem?',g:'🔢',only:'pre'},
  {id:'dig',t:'Contas maiores',d:'Somar e subtrair com dezenas',g:'48',only:'big'},{id:'mult',t:'Multiplicar e dividir',d:'Tabuada completa e divisão',g:'×÷',only:'big'},{id:'rac',t:'Desafios numéricos',d:'Sequências, números que faltam e problemas',g:'🧮',only:'big'});
MODS.mente.acts.push({id:'formas',t:'Cores e tamanhos',d:'Ouça e toque na cor ou no tamanho',g:'🎨',only:'pre'});
const PRE_OK={letras:['explorar','achar','vogais','inicial','tracar'],leitura:['figura'],contas:['contar','numerais','n9','tracar','n6'],mente:['diferente','memoria','padrao','formas','intruso'],puzzle:['p1','p2'],ingles:null};
const BIG_NO={letras:['explorar','achar','inicial','maiusc','tracar','ordem'],leitura:['meu','palavra'],contas:['n1','n5','n8','n9','tracar'],puzzle:['p1'],mente:[],ingles:[]};
function actsFor(k){
  const b=ageBand(),M=MODS[k];
  return M.acts.filter(a=>{
    if(a.noPre&&b==='pre')return false;
    if(a.only&&a.only!==b)return false;
    if(a.bands&&a.bands.indexOf(band5())<0)return false;
    const custom=!!(P&&Array.isArray(P.worlds)&&P.worlds.length);
    if(b==='pre'&&!a.only&&!a.bands&&!custom){const ok=PRE_OK[k];return ok===null||(ok&&ok.indexOf(a.id)>=0);}
    if(b==='big'&&!a.only&&!a.bands&&!custom){return (BIG_NO[k]||[]).indexOf(a.id)<0;}
    return true;
  });
}
/* adaptativo para 9 a 12: contas grandes */
ACTS['contas:meu']=m=>adaptive(m,'contas','contas:meu',l=>ageBand()==='big'?qCalcBig(l).slice(0,6):mathQs(LV_MATH[l]).slice(0,6));
/* desafio do dia e recomendação por faixa */
const CHAL_PRE=[qLetraPre,qInicialPre,qFigura,qNumeral,qContarPre,qFormas,qAtencao,qPadroes,qIntruso];
const CHAL_BIG=[qOrtografia,qSinonimos,qTextoBig,()=>qCalcBig(0),()=>qCalcBig(1),()=>qCalcBig(2),qRacBig,qAtencao,qPadroes,qIntruso,
  ()=>qIngles(Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[])),qOpostos,qRima];
function chalGens(){const b=ageBand();return b==='pre'?CHAL_PRE:b==='big'?CHAL_BIG:CHAL_MID;}
REC.ling={t:'Vocabulário',m:'leitura',id:'figura',ico:'🗣️'};REC.for={t:'Cores e tamanhos',m:'mente',id:'formas',ico:'🎨'};
REC.ort={t:'Ortografia',m:'leitura',id:'ortografia',ico:'✅'};REC.rac={t:'Desafios numéricos',m:'contas',id:'rac',ico:'🧮'};
