/* ========== interesses, fichas, pausa e rotina ========== */
const MIMG={"capy": "images/criancas.png", "head": "images/head.png", "abc": "images/abc.png", "n123": "images/n123.png", "puz": "images/puz.png", "flag": "images/flag.png", "book": "images/book.png", "bulb": "images/bulb.png"};
const GLOBE='<svg class="globe" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="gg" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6FD0FF"/><stop offset="1" stop-color="#1668D8"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="#fff"/><circle cx="24" cy="24" r="19.5" fill="url(#gg)"/><path d="M12 14c4-4 9-4 10 0s-3 5-2 9-6 3-8-1-3-5 0-8zM28 24c4-2 9 0 8 5s-5 8-8 6-3-9 0-11zM30 10c3-1 6 1 5 3s-4 3-6 2-1-4 1-5z" fill="#5BC236"/><path d="M14 10c3-3 6-4 9-3" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/></svg>';
const ICON_GEAR='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6a.5.5 0 0 0 .1-.6l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.4 1a7.4 7.4 0 0 0-1.7-1l-.4-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1a.5.5 0 0 0-.6.2L2.5 8.8a.5.5 0 0 0 .1.6l2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6a.5.5 0 0 0-.1.6l1.9 3.3c.1.2.4.3.6.2l2.4-1c.5.4 1.1.7 1.7 1l.4 2.5c0 .2.3.4.5.4h3.8c.2 0 .5-.2.5-.4l.4-2.5c.6-.3 1.2-.6 1.7-1l2.4 1c.2.1.5 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.6l-2-1.6zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>';
const ICON_PAUSE='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor"/></svg>';
const INTERESTS=[['','Nenhum','✨'],['trens','Trens','🚂'],['dino','Dinossauros','🦖'],['carros','Carros','🚗'],['espaco','Espaço','🚀'],['animais','Animais','🐶'],['futebol','Futebol','⚽'],['princesas','Princesas','👑']];
const INT_EMOJI={trens:['🚂','🚃','🚉','🛤️','🚄'],dino:['🦖','🦕','🥚','🦴','🌋'],carros:['🚗','🚕','🚙','🏍️','🚌'],espaco:['🚀','🪐','🌙','⭐','🛸'],
  animais:['🐶','🐱','🐰','🦁','🐘'],futebol:['⚽','🥅','🏆','👟','🎽'],princesas:['👑','🏰','🧚','🪄','🦄']};
const TOKEN_EMOJI={trens:'🚂',dino:'🦖',carros:'🚗',espaco:'🚀',animais:'🐶',futebol:'⚽',princesas:'👑'};
const INT_ITEMS={trens:[{w:'vagões',g:'os'},{w:'trens',g:'os'}],dino:[{w:'dinossauros',g:'os'},{w:'ovos de dinossauro',g:'os'}],carros:[{w:'carrinhos',g:'os'}],
  espaco:[{w:'foguetes',g:'os'},{w:'estrelas',g:'as'}],animais:[{w:'bichinhos',g:'os'},{w:'gatinhos',g:'os'}],futebol:[{w:'bolas',g:'as'},{w:'gols',g:'os'}],princesas:[{w:'coroas',g:'as'},{w:'fadas',g:'as'}]};
const INT_WORDS={trens:[['trem','🚂'],['trilho','🛤️'],['vagão','🚃'],['estação','🚉']],dino:[['dino','🦖'],['ovo','🥚'],['osso','🦴'],['vulcão','🌋']],
  carros:[['carro','🚗'],['roda','🛞'],['moto','🏍️'],['ônibus','🚌']],espaco:[['lua','🌙'],['foguete','🚀'],['planeta','🪐'],['estrela','⭐']],
  animais:[['gato','🐱'],['cão','🐶'],['peixe','🐟'],['leão','🦁']],futebol:[['bola','⚽'],['gol','🥅'],['taça','🏆'],['chuteira','👟']],
  princesas:[['coroa','👑'],['castelo','🏰'],['fada','🧚'],['varinha','🪄']]};
const hasInt=()=>!!(S.interest&&INT_EMOJI[S.interest]&&!FIXED);
const tokenEmoji=()=>TOKEN_EMOJI[S.interest]||'⭐';
const wordsBase=()=>FIXED?WORDS:WORDS.concat(WORDS_X);
function allWords(){return wordsBase().concat(hasInt()?INT_WORDS[S.interest].map(x=>({w:x[0],e:x[1]})):[]);}
function pickWords(n){
  if(!hasInt())return pick(wordsBase(),n);
  const iw=INT_WORDS[S.interest].map(x=>({w:x[0],e:x[1]})),a=pick(iw,Math.min(3,iw.length));
  return shuffle(a.concat(pick(wordsBase().filter(x=>!a.some(y=>y.e===x.e)),n-a.length)));
}

let PAUSED=false,PAUSED_MS=0;
function overlay(html,cls){
  const d=document.createElement('div');d.className='ovl '+(cls||'');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
  d.innerHTML=html;document.body.appendChild(d);return d;
}
function startPause(onEnd){
  if(PAUSED)return;
  PAUSED=true;stopSpeech();
  const t0=Date.now(),secs=S.pauseSec|0;
  const d=overlay(`<div class="pcircle" aria-hidden="true"></div><h2>Pausa</h2><p>Respire com calma. Volte quando quiser.</p>
    ${secs?'<div class="pbar" aria-hidden="true"><i id="pfill"></i></div><p id="pleft"></p>':''}
    <button class="btn primary" id="pback" style="--c:var(--c-puzzle)">Voltar às atividades</button>`,'pause');
  let iv=null;
  if(secs){
    const upd=()=>{const el=Math.floor((Date.now()-t0)/1000),f=d.querySelector('#pfill'),l=d.querySelector('#pleft');
      if(f)f.style.width=Math.min(100,100*el/secs)+'%';
      if(l)l.textContent=el>=secs?'Quando estiver pronto, toque no botão.':'';};
    upd();iv=setInterval(upd,1000);
  }
  d.querySelector('#pback').onclick=()=>{
    if(iv)clearInterval(iv);
    d.remove();PAUSED=false;
    const ms=Date.now()-t0;PAUSED_MS+=ms;
    logEntry({mod:'pausa',act:'pausa',dom:'',lab:'Pausa',ans:'',ms:ms},SESS&&view.name==='avalrun'?SESS.id:null);
    if(onEnd)onEnd();
  };
  d.querySelector('#pback').focus();
}
function startBreak(onEnd){
  const d=overlay('<span class="emo xl" aria-hidden="true">🎈</span><h2>Hora de brincar!</h2><p>Quando terminar, toque no botão.</p><button class="btn primary" id="bkOk" style="--c:var(--c-ingles)">Terminei</button>','pause');
  d.querySelector('#bkOk').onclick=()=>{d.remove();if(onEnd)onEnd();};
  d.querySelector('#bkOk').focus();
}
const tokenOn=()=>!!P&&S.reinf==='tokens';
function tokenAdd(){if(!tokenOn())return false;P.tokens.n=(P.tokens.n||0)+1;save();return P.tokens.n>=S.goalTokens;}
function tokenBarHTML(){
  const g=S.goalTokens,n=Math.min(P.tokens.n||0,g),e=tokenEmoji();
  return '<div class="tokbar" role="img" aria-label="Fichas: '+n+' de '+g+'">'+Array.from({length:g},(_,i)=>'<span class="tk'+(i<n?' on':'')+'">'+e+'</span>').join('')+'</div>';
}
function refreshTokens(m){const el=$('.tokbar',m);if(el)el.outerHTML=tokenBarHTML();}
function showReward(){
  if(PAUSED)return;
  PAUSED=true;stopSpeech();sfx.win();fanfare();rain();
  const t0=Date.now(),e=tokenEmoji();
  const d=overlay('<div class="rwd" aria-hidden="true">'+Array.from({length:S.goalTokens},()=>'<span>'+e+'</span>').join('')+'</div><h2>Quadro completo!</h2><p class="bigtxt">'+esc(S.reward||'Hora de brincar!')+'</p><button class="btn primary" id="rwOk" style="--c:var(--c-contas)">Combinado!</button>','reward');
  d.querySelector('#rwOk').onclick=()=>{d.remove();PAUSED=false;PAUSED_MS+=Date.now()-t0;P.tokens.n=0;save();if(view.name==='home')screens.home($('#main'));};
  d.querySelector('#rwOk').focus();
}
function progressHTML(ri){
  if(S.reinf==='none')return '';
  if(S.reinf==='tokens')return '<div class="xp"><div class="rx"><span>Meu quadro de fichas</span><span>'+Math.min(P.tokens.n||0,S.goalTokens)+'/'+S.goalTokens+'</span></div>'+tokenBarHTML()+'<div class="rx"><small>Complete para: '+esc(S.reward||'Hora de brincar!')+'</small></div></div>';
  return '<div class="xp"><div class="rx"><span>'+ICON.star.replace('<svg','<svg width="26" height="26" style="vertical-align:-5px"')+' '+S.stars+' '+(S.stars===1?'estrela':'estrelas')+'</span><span>'+esc(ri.name)+'</span></div>'
    +'<div class="xpbar" role="img" aria-label="Progresso para o próximo nível"><i style="width:'+ri.pct+'%"></i></div>'
    +'<div class="rx"><small>'+(ri.next?'Faltam '+(ri.next[0]-S.stars)+' estrelas para '+esc(ri.next[1]):'Você chegou ao nível mais alto!')+'</small></div></div>';
}

const ROUTINE_STEPS={letras:['Aa','Letras'],leitura:['📖','Leitura'],contas:['➕','Números'],mente:['🧠','Mente'],puzzle:['🧩','Quebra-cabeças'],ingles:['🌎','Inglês'],pausa:['🌿','Pausa'],brincar:['🎈','Brincar']};
function routineDone(k){
  if(ROUTINE_STEPS[k]&&MODS[k])return !!(P.day.m&&P.day.m[k]);
  return !!(P.rday&&P.rday.d===today()&&P.rday.done[k]);
}
function progressCompact(ri){
  if(S.reinf!=='stars')return progressHTML(ri);
  return '<div class="xp xpc"><div class="rx"><span>Nível: '+esc(ri.name)+'</span></div>'
    +'<div class="xpbar" role="img" aria-label="Progresso para o próximo nível"><i style="width:'+ri.pct+'%"></i></div>'
    +'<div class="rx"><small>'+(ri.next?'Faltam '+(ri.next[0]-S.stars)+' '+((ri.next[0]-S.stars)===1?'estrela':'estrelas')+' para '+esc(ri.next[1]):'Você chegou ao nível mais alto!')+'</small></div></div>';
}
const STAR_HOW='Você ganha 1 estrela a cada resposta certa de primeira, 2 a 5 estrelas ao montar um quebra-cabeça e 5 estrelas ao concluir o desafio do dia.';
function missionBtn(d){
  const w=worlds(),left=w.filter(k=>!d[k]);
  if(!left.length)return '<p class="missiondone">Missão de hoje cumprida! Você pode jogar mais quando quiser.</p>';
  const k=left[0],cont=left.length<w.length;
  const bd=BADGE[k]||['★',''];
  return '<button class="btn primary mission" style="--c:var(--c-'+k+');--p:'+Math.round(100*(w.length-left.length)/w.length)+'%" data-go="menu"'+dataArg(k)+' aria-label="'+(cont?'Continuar':'Começar')+' minha missão: '+esc(TILE[k]||MODS[k].title)+'"><span class="mico" aria-hidden="true">'+bd[0]+'</span><span class="mtx"><b>'+(cont?'Continuar minha missão':'Começar minha missão')+'</b><small>Próximo: '+esc(TILE[k]||MODS[k].title)+'</small></span><span aria-hidden="true" class="mgo">›</span></button>';
}
function routineHTML(){
  const R=P.routine||[];
  if(!R.length)return '';
  const cur=R.findIndex(k=>!routineDone(k));
  return '<div class="xp routine"><div class="rx"><span>Minha rotina de hoje</span><span>'+R.filter(routineDone).length+'/'+R.length+'</span></div><div class="steps">'
    +R.map((k,i)=>{const done=routineDone(k),st=ROUTINE_STEPS[k],tag=done?'Feito':i===cur?'Agora':(cur>=0&&i===cur+1)?'Depois':'';
      return '<button class="step'+(done?' done':'')+(i===cur?' now':'')+'" data-act="step" data-k="'+k+'" aria-label="'+st[1]+(tag?', '+tag:'')+'"><span class="si">'+(done?'✓':st[0])+'</span><b>'+st[1]+'</b><small>'+tag+'</small></button>';}).join('')
    +'</div></div>';
}
function rdone(k){
  if(!P.rday||P.rday.d!==today())P.rday={d:today(),done:{}};
  P.rday.done[k]=true;save();
  if(view.name==='home')screens.home($('#main'));
}

/* apoio do adulto (modo mediado) */
const SUP=[['Sozinha(o)',0],['Com dica',1],['Com ajuda',2]];
const supportHTML=()=>'<div class="sup" role="group" aria-label="Nível de apoio dado pelo adulto"><span>Apoio:</span>'+SUP.map((s,i)=>'<button type="button" class="supchip'+(i===0?' on':'')+'" data-l="'+s[1]+'">'+s[0]+'</button>').join('')+'</div>';


