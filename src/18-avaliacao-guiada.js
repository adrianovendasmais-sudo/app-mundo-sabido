/* ========== avaliação guiada ========== */
const BLOCKS=[
 {k:'letra',n:5,min:2,mod:'letras',t:'Reconhecimento de letras',intro:'Vamos achar letras!',mk:()=>qLetraNome().slice(0,5)},
 {k:'fon',n:5,min:2,mod:'letras',t:'Consciência fonológica (letra inicial)',intro:'Vamos descobrir como as palavras começam!',mk:()=>qLetraInicial().slice(0,5)},
 {k:'silc',n:5,min:2,mod:'letras',t:'Consciência silábica',intro:'Vamos completar palavras!',mk:()=>qSilabaFalta().slice(0,5)},
 {k:'ler',n:5,min:2,mod:'leitura',t:'Leitura de palavras',intro:'Vamos ler palavras!',mk:()=>qPalavraFigura().slice(0,5)},
 {k:'comp',n:5,min:3,mod:'leitura',t:'Compreensão de frases',intro:'Vamos completar frases!',mk:()=>qFrase().slice(0,5)},
 {k:'calc',n:8,min:4,mod:'contas',t:'Cálculo (até 10 e até 20)',intro:'Vamos fazer contas!',mk:()=>mathQs(1).slice(0,4).concat(mathQs(2).slice(0,4))},
 {k:'aten',n:6,min:3,mod:'mente',t:'Atenção visual',intro:'Vamos achar o que é diferente!',mk:()=>qAtencao()},
 {k:'mem',n:6,min:3,mod:'mente',t:'Memória de trabalho visual',intro:'Vamos treinar a memória!',mk:()=>qMemoria()},
 {k:'log',n:6,min:3,mod:'mente',t:'Padrões e raciocínio lógico',intro:'Vamos descobrir o que vem depois!',mk:()=>qPadroes()},
 {k:'viso',n:1,min:3,mod:'puzzle',t:'Quebra-cabeça de 4 peças',intro:'Vamos montar um quebra-cabeça!',puzzle:true}
];
const AV={form:'A',band:'m1'};
function seedFor(k){const bd=SESS&&SESS.band||'m1';return (SESS&&SESS.form==='B'?7000:3000)+({pre:20000,m2:10000,big:40000,b1:40000,teen:50000}[bd]||0)+blocksFor(bd).findIndex(b=>b.k===k)*97;}

/* v39: avaliação interrompida pela metade */
function sessTs(s){let t=s.ts;P.log.forEach(e=>{if(e.sid===s.id&&e.ts>t)t=e.ts;});return t;}
function pendingSess(){
  if(!P)return null;
  const s=P.sessions.slice().reverse().find(x=>!x.done&&!x.abandoned&&x.blocks&&x.blocks.length);
  if(!s)return null;
  const prog=(s.at>0)||P.log.some(e=>e.sid===s.id&&/^aval:/.test(e.act||''));
  if(!prog||Date.now()-sessTs(s)>14*864e5)return null;
  return s;
}
function sessNext(s){
  if(typeof s.at==='number')return Math.min(s.at,s.blocks.length);
  const BL=blocksFor(s.band||'m1');let i=0;
  for(;i<s.blocks.length;i++){const B=BL.find(b=>b.k===s.blocks[i]);const n=P.log.filter(e=>e.sid===s.id&&e.act==='aval:'+s.blocks[i]).length;if(!B||n<B.n)break;}
  return i;
}
const avPendHTML=()=>{const s=pendingSess();return s?`<div class="chalrow one"><button class="chal rec avpend" data-go="avresume"><span class="ci" aria-hidden="true">📋</span><span class="ct"><b>Avaliação em andamento</b><small>Para o adulto: continuar ou começar outra</small></span><span class="cb">Abrir</span></button></div>`:'';};
screens.avresume=m=>{
  const s=pendingSess();if(!s)return go('aval',{fresh:true},{replace:true});
  const BL=blocksFor(s.band||'m1'),i=sessNext(s),B=BL.find(b=>b.k===s.blocks[i]);
  const partial=B&&P.log.some(e=>e.sid===s.id&&e.act==='aval:'+B.k);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Avaliação em andamento</h2>
  <div class="panel" role="group" aria-label="Avaliação interrompida"><p>Há uma avaliação guiada de <b>${esc(P.name)}</b> que ficou pela metade.</p>
  <p><b>${fmtDate(s.ts)}</b> · Forma ${esc(s.form)} · ${esc(BAND_NAME[s.band||'m1'])}<br>${i} de ${s.blocks.length} ${s.blocks.length===1?'parte feita':'partes feitas'}${B?'. Próxima: '+esc(B.t)+'.':'.'}</p>
  ${partial?'<p class="hint">A parte interrompida será refeita desde o início, para os itens contarem por inteiro.</p>':''}
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="avresume">Continuar de onde parou</button><button class="btn" data-act="avnew">Começar uma nova</button></div>
  <p class="hint">Ao começar uma nova, o que já foi feito continua no relatório como avaliação parcial.</p></div>`;
};
actions.avresume=()=>{
  const s=pendingSess();if(!s)return go('aval',{fresh:true});
  const i=sessNext(s),k=s.blocks[i];
  if(k)P.log=P.log.filter(e=>!(e.sid===s.id&&e.act==='aval:'+k));
  s.at=i;SESS=s;save();go('avalrun',{i:i});
};
actions.avnew=()=>{const s=pendingSess();if(s){s.abandoned=true;save();}go('aval',{fresh:true});};
screens.aval=(m,arg)=>{
  if(!P)return go('who');
  if(!(arg&&(arg.fresh||arg.keep))&&pendingSess())return go('avresume',undefined,{replace:true});
  const done=P.sessions.filter(s=>s.done),last=done[done.length-1];
  if(!(arg&&arg.keep)){AV.form=last&&last.form==='A'?'B':'A';AV.band=band5();}
  const BL=blocksFor(AV.band);
  const tot=BL.reduce((a,b)=>a+b.n,0),mins=BL.reduce((a,b)=>a+b.min,0);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Avaliação guiada</h2>
  <p class="msub">Aluno: <b>${esc(P.name)}</b>. Os itens são sempre os mesmos em cada forma, para poder comparar uma aplicação com outra.</p>
  <div class="panel"><h3>Como aplicar</h3><ul class="plist">
    <li>Sente ao lado da criança, em um lugar tranquilo e sem muito barulho.</li>
    <li>Cada item tem uma única tentativa. O aplicativo não mostra se a criança acertou ou errou.</li>
    <li>Evite dar dicas durante o item. Anote o que observar (atenção, frustração, pedidos de ajuda) no campo de observações do relatório.</li>
    <li>A criança pode usar o botão Ouvir. O aplicativo registra quantas vezes ela usou.</li>
    <li>Dá para parar quando a criança cansar. O relatório mostra só as partes feitas.</li>
  </ul></div>
  <div class="panel"><h3>Faixa etária da prova</h3><div class="seg">${BANDS.map(b=>`<button data-act="avband" data-v="${b}" aria-pressed="${AV.band===b}">${BAND_NAME[b]}</button>`).join('')}</div>
  <p>${ageText(P.birth)?'Idade cadastrada: '+ageText(P.birth)+'. ':''}Cada faixa tem itens próprios (4 a 5: mais visual e com 3 opções; 6 a 7: leitura inicial e contas até 20; 8 a 9: ortografia, textos curtos e dezenas; 10 a 11: textos, tabuada, hora e dinheiro; 12 a 15: contas maiores e raciocínio mais exigente). Só compare aplicações da mesma faixa.</p></div>
  <div class="panel"><h3>Forma da prova</h3><div class="seg">
    <button data-act="avform" data-v="A" aria-pressed="${AV.form==='A'}">Forma A</button>
    <button data-act="avform" data-v="B" aria-pressed="${AV.form==='B'}">Forma B</button></div>
    <p>${last?`A última avaliação completa foi a Forma ${last.form}. Alterne as formas ao repetir, para a criança não decorar as respostas.`:'Use a Forma A na primeira aplicação e a Forma B nas seguintes.'}</p></div>
  <div class="panel"><h3>Partes (${tot} itens, cerca de ${mins} a ${mins+8} minutos)</h3>
    ${BL.map(b=>`<label class="chk"><input type="checkbox" id="b-${b.k}" checked><span>${esc(b.t)}<small>${b.n} ${b.n===1?'item':'itens'}</small></span></label>`).join('')}
    <p class="warn" id="avErr" hidden>Marque pelo menos uma parte.</p></div>
  <div class="row"><button class="btn primary" data-act="avstart" style="--c:var(--c-letras)">Começar avaliação</button></div>`;
};
actions.avband=b=>{AV.band=b.dataset.v;screens.aval($('#main'),{keep:true});};
actions.avform=b=>{AV.form=b.dataset.v;$$('[data-act="avform"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};
actions.avstart=()=>{
  const keys=blocksFor(AV.band).filter(b=>{const c=$('#b-'+b.k);return c&&c.checked;}).map(b=>b.k);
  if(!keys.length){$('#avErr').hidden=false;return;}
  const sess={id:'s'+Date.now().toString(36),ts:Date.now(),form:AV.form,band:AV.band,blocks:keys,done:false,note:'',at:0};
  P.sessions.forEach(x=>{if(!x.done)x.abandoned=true;});
  P.sessions.push(sess);save();SESS=sess;go('avalrun',{i:0});
};
screens.avalrun=(m,arg)=>{
  if(!P||!SESS)return go('aval');
  const i=arg&&arg.i||0,keys=SESS.blocks;
  if(i>=keys.length){
    SESS.done=true;save();
    m.innerHTML=`<section class="result" style="--c:var(--c-letras)"><div class="medal">${mascot('cheer')}</div><h2>Terminamos! Muito obrigado!</h2>
    <p class="score">A avaliação foi registrada.</p>
    <div class="noprint" style="width:100%;max-width:420px;text-align:left"><label class="fl" for="sn">Observações desta aplicação (para o adulto)</label><textarea id="sn" class="inp" rows="3" maxlength="600" placeholder="Atenção, cansaço, frustração, apoios, ambiente...">${esc(SESS.note||'')}</textarea></div>
    <div class="row"><button class="btn primary" id="vr">Ver relatório</button><button class="btn" id="vh">Voltar ao início</button></div></section>`;
    $('#sn',m).oninput=e=>{SESS.note=e.target.value;save();};
    $('#vr',m).onclick=()=>go('report',{sel:SESS.id});
    $('#vh',m).onclick=()=>go('home');
    say({t:'Terminamos! Muito obrigado!'});
    return;
  }
  const B=blocksFor(SESS.band||'m1').find(b=>b.k===keys[i]);
  m.innerHTML=`<section class="result" style="--c:var(--c-${B.mod})"><p class="score">Parte ${i+1} de ${keys.length}</p><h2>${esc(B.intro)}</h2>
  <p class="msub" style="text-align:center">${esc(B.t)}</p>
  <div class="row"><button class="btn primary" id="go1">Começar</button><button class="btn" id="stop1">Parar por hoje</button></div></section>`;
  say({t:B.intro});
  $('#stop1',m).onclick=()=>{stopSpeech();go('parents',undefined,{replace:true});};
  $('#go1',m).onclick=()=>{
    sfx.tap();stopSpeech();
    const onDone=()=>{SESS.at=i+1;save();go('avalrun',{i:i+1},{replace:true});};
    if(B.puzzle)puzzle(m,B.puzzle===true?2:B.puzzle,B.puzzle===true?2:B.puzzle,'aval:'+B.k,{assess:true,scene:SCENES[0],onDone:onDone});
    else quiz(m,{key:'aval:'+B.k,module:B.mod,assess:true,make:()=>seeded(seedFor(B.k),B.mk),back:['aval'],onDone:onDone});
  };
};

