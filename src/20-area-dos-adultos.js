/* ========== área dos adultos ========== */
function applyPrefs(){
  const c=document.body.classList;
  c.toggle('upper',!!S.upper);c.toggle('big',!!S.big);c.toggle('legible',!!S.legible);
  c.toggle('no-anim',!S.anim);c.toggle('no-masc',!S.masc);c.toggle('no-dots',!S.dots);
}
const PT=(k,label)=>`<button data-act="pref" data-k="${k}" aria-pressed="${!!S[k]}">${label}</button>`;
const PO=(k,v,label)=>`<button data-act="setpref" data-k="${k}" data-v='${JSON.stringify(v)}' aria-pressed="${JSON.stringify(S[k])===JSON.stringify(v)}">${label}</button>`;
function voiceOpts(lang,k){
  const cur=S[k]||'',lst=voiceList(lang);
  return '<option value="">Automática (a melhor voz do aparelho)</option>'+lst.map(v=>`<option value="${esc(v.name)}"${v.name===cur?' selected':''}>${esc(v.name)} (${esc(v.lang)})${isNeural(v)?' ★':''}</option>`).join('');
}
screens.parents=m=>{
  if(!P)return go('who');
  const pt=voices.filter(v=>/^pt/i.test(v.lang)).length,en=voices.filter(v=>/^en/i.test(v.lang)).length;
  const ns=P.sessions.filter(s=>P.log.some(e=>e.sid===s.id)).length;
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Área dos adultos</h2><p class="msub">Avaliação, relatório e ajustes de ${esc(P.name)}. Cada aluno tem as próprias configurações, salvas neste aparelho.</p>${updBarHTML()}
  <div class="panel"><h3>Avaliação e relatório</h3><p>Para avaliar outra criança, use “Trocar aluno” na tela inicial.</p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-go="aval">Iniciar avaliação guiada${proLock()}</button><button class="btn" data-go="report">Ver e imprimir relatório</button><button class="btn" data-go="metas">Metas</button><button class="btn" data-go="turma">Relatório da turma${proLock()}</button><button class="btn" data-go="painel">Painel de alunos${proLock()}</button><button class="btn" data-go="escola">Painel da escola${proLock()}</button></div>
  <p>${P.log.length} respostas registradas, ${ns} ${ns===1?'avaliação guiada':'avaliações guiadas'}.</p></div>
  ${licPanelHTML()}
  <div class="panel"><h3>Alunos</h3>
  ${S.profiles.map(p=>`<div class="rowline"><span><b>${esc(p.name)}</b>${p.klass?' · '+esc(p.klass):''}${p.id===P.id?' (atual)':''}</span><button class="chip" data-go="pform" data-arg="${esc(JSON.stringify({id:p.id}))}">Editar</button></div>`).join('')}
  <div class="row"><button class="btn" data-go="pform">Cadastrar novo aluno</button></div></div>

  <details class="panel"><summary><h3>Senha dos adultos (PIN)</h3></summary><div id="pinBox"></div></details>

  <details class="panel"><summary><h3>Privacidade e dados</h3></summary>
  <p>Os dados ficam só neste aparelho. Leia como eles são tratados e saiba como apagá-los.</p>
  <div class="row" style="margin-top:0"><button class="btn" data-go="privacy" data-arg='{"from":"parents"}'>Privacidade e termos de uso</button></div>
  <button class="btn" data-act="wipeAsk" id="wipeAsk">Apagar todos os dados deste aparelho</button>
  <div id="wipeBox" hidden><p class="warn">Isso apaga todos os alunos, o progresso, os relatórios, o PIN e o aceite do aviso inicial deste aparelho. Não dá para desfazer. Antes, salve uma cópia de segurança se quiser guardar algo.</p><div class="row"><button class="btn" data-act="wipeYes">Sim, apagar tudo</button><button class="btn" data-act="wipeNo">Cancelar</button></div></div></details>

  <details class="panel"><summary><h3>Cópia de segurança</h3></summary>
  <p>Salve um arquivo com todos os alunos, progresso, relatórios e configurações deste aparelho. O arquivo tem dados pessoais de criança: guarde em local protegido e não compartilhe em grupos. O PIN não entra no arquivo. Para trocar de celular ou recuperar dados, use “Restaurar”.</p>
  <div class="row" style="margin-top:0"><button class="btn primary" data-act="bkExport">Salvar cópia de segurança</button><label class="btn" for="bkFile" style="cursor:pointer">Restaurar de um arquivo</label><input type="file" id="bkFile" accept=".json,application/json" hidden></div>
  <p id="bkLast">${esc(bkLastText())}</p><p id="bkMsg" role="status" aria-live="polite"></p><div id="bkPlan"></div>
  <p>Ao restaurar, aparece uma prévia. Nada é apagado: alunos novos são adicionados e, para quem já existe aqui, fica a versão com atividade mais recente.</p></details>

  <details class="panel" open><summary><h3>Conforto sensorial</h3></summary>
  <p>Escolha o que fica ligado para esta criança. Tudo é opcional.</p>
  <div class="row" style="margin-top:0"><button class="btn" data-act="calmOn">Modo calmo (sem sons, confete, animações e fundo)</button><button class="btn" data-act="defaults">Restaurar padrão</button></div>
  <div class="seg">${PT('fx','Sons de efeito')}${PT('conf','Confete')}${PT('anim','Animações')}${PT('masc','Mascote')}${PT('dots','Fundo com bolinhas')}${PT('swipe','Gestos de deslizar')}</div>
  <label class="fl" for="vol">Volume dos sons e da voz</label><input type="range" id="vol" min="0" max="1" step="0.1" value="${S.vol}" aria-label="Volume">
  <label class="fl" for="rate">Velocidade da voz</label><input type="range" id="rate" min="0.6" max="1.1" step="0.05" value="${S.rate}" aria-label="Velocidade da voz"><p id="rateV">Velocidade: ${Number(S.rate).toFixed(2)}x. Mais devagar costuma ajudar a acompanhar.</p>
  <div class="seg">${PT('vrec','Voz gravada da Capi')}</div><p class="hint">Ligada: a Capi usa uma voz gravada (igual em todos os aparelhos) e, quando a frase não está gravada, a voz do aparelho. Desligada: só a voz do aparelho. Escolher uma voz abaixo também usa a voz do aparelho.</p>
  <label class="fl" for="vpt">Voz em português</label><select id="vpt" class="inp" aria-label="Voz em português">${voiceOpts('pt-BR','vPt')}</select>
  <label class="fl" for="ven">Voz em inglês</label><select id="ven" class="inp" aria-label="Voz em inglês">${voiceOpts('en-US','vEn')}</select>
  <div class="row" style="margin-top:0"><button class="btn" data-act="testpt">${ICON.speaker}<span>Testar em português</span></button><button class="btn" data-act="testen">${ICON.speaker}<span>Testar em inglês</span></button></div>
  <p>${hasTTS?`Vozes encontradas neste aparelho: ${pt} em português, ${en} em inglês.${pt===0?' Nenhuma voz em português do Brasil foi encontrada. Instale uma nas configurações de voz do aparelho.':''}`:'Este navegador não tem voz de leitura. Use o Chrome, Edge ou Safari atualizados.'}</p>
  <h3>Leitura e letras</h3><div class="seg">${PO('auto','listen','Voz só nas atividades de ouvir')}${PO('auto','all','Voz em todas as atividades')}</div>
  <div class="seg">${PO('upper',true,'MAIÚSCULAS')}${PO('upper',false,'minúsculas')}${PT('big','Tudo maior')}${PT('legible','Letra de fácil leitura')}</div>
  </details>

  <details class="panel"><summary><h3>Pausa e rotina visual</h3></summary>
  <div class="seg">${PT('pausebtn','Botão de pausa sempre visível')}</div>
  <p>Duração da contagem na tela de pausa. A criança pode voltar quando quiser; a contagem é só uma barra, sem alarme.</p>
  <div class="seg">${PO('pauseSec',0,'Sem contagem')}${PO('pauseSec',60,'1 min')}${PO('pauseSec',120,'2 min')}${PO('pauseSec',300,'5 min')}</div>
  <h3>Rotina de hoje (primeiro, depois)</h3>
  <p>Toque nas etapas na ordem em que devem acontecer. Elas aparecem na tela inicial com “Agora” e “Depois”.</p>
  <div class="seg">${Object.keys(ROUTINE_STEPS).map(k=>{const i=P.routine.indexOf(k);return `<button data-act="rt" data-k="${k}" data-l="${esc(ROUTINE_STEPS[k][1])}" aria-pressed="${i>=0}">${i>=0?(i+1)+'. ':''}${esc(ROUTINE_STEPS[k][1])}</button>`;}).join('')}</div>
  <div class="row" style="margin-top:0"><button class="btn" data-act="rtClear">Limpar rotina</button></div>
  </details>

  <details class="panel"><summary><h3>Interesses e reforço</h3></summary>
  <p>O interesse da criança aparece nas contas, nas palavras para ler, na memória e nos padrões. Na avaliação guiada os itens continuam sempre os mesmos.</p>
  <div class="seg">${INTERESTS.map(i=>PO('interest',i[0],i[2]+' '+i[1])).join('')}</div>
  <h3>Como celebrar os acertos</h3>
  <div class="seg">${PO('reinf','stars','Estrelas e confete')}${PO('reinf','tokens','Quadro de fichas')}${PO('reinf','none','Sem reforço visual')}</div>
  <p>No quadro de fichas, cada acerto de primeira vale uma ficha (a figura do interesse da criança). Ao completar, aparece a recompensa combinada.</p>
  <label class="fl" for="goalT">Fichas para completar o quadro</label>
  <div class="seg" id="goalT">${[3,5,8,10].map(n=>PO('goalTokens',n,String(n))).join('')}</div>
  <label class="fl" for="rw-text">Recompensa combinada</label>
  <input id="rw-text" class="inp" maxlength="60" value="${esc(S.reward)}">
  <div class="row" style="margin-top:0"><button class="btn" data-act="tokReset">Zerar fichas de agora</button></div>
  </details>

  <details class="panel"><summary><h3>Apoio do adulto e atividades</h3></summary>
  <p>No modo mediado aparecem, em cada pergunta, os botões “Sozinha(o)”, “Com dica” e “Com ajuda”. O nível escolhido entra no relatório.</p>
  <div class="seg">${PT('mediated','Modo mediado')}${PT('fewOpts','Menos opções (2 por pergunta)')}</div>
  <p>“Menos opções” vale só para a prática livre. Na avaliação guiada as perguntas não mudam.</p>
  </details>


  <details class="panel"><summary><h3>Tema deste aluno</h3></summary><div class="seg">
  <button data-act="skin" data-v="mundo" aria-pressed="${P.skin==='mundo'}">Mundo das Descobertas</button>
  <button data-act="skin" data-v="algodao" aria-pressed="${P.skin==='algodao'}">Algodão-doce</button>
  <button data-act="skin" data-v="aventura" aria-pressed="${P.skin==='aventura'}">Aventura</button></div></details>

  <details class="panel"><summary><h3>Zerar estrelas</h3></summary><p>Apaga as estrelas e as rodadas de ${esc(P.name)}. O histórico de respostas e os relatórios continuam.</p>
  <button class="btn" data-act="resetAsk" id="resetAsk">Zerar estrelas</button>
  <div id="resetBox" hidden><p class="warn">Tem certeza? Isso apaga todas as estrelas.</p><div class="row"><button class="btn" data-act="resetYes">Sim, zerar</button><button class="btn" data-act="resetNo">Cancelar</button></div></div></details>`;
  if(!(PINMODE==='code'&&RECOV))PINMODE='idle';
  renderPinBox();
  $('#rate',m).oninput=e=>{S.rate=+e.target.value;save();$('#rateV',m).textContent='Velocidade: '+S.rate.toFixed(2)+'x. Mais devagar costuma ajudar a acompanhar.';};
  if($('#vpt',m))$('#vpt',m).onchange=e=>{S.vPt=e.target.value;save();say([{t:'Oi! Eu sou a Capi. Vamos estudar juntos?'}]);};
  if($('#ven',m))$('#ven',m).onchange=e=>{S.vEn=e.target.value;save();say([{t:'Hello! Let us learn together.',lang:'en-US'}]);};
  $('#vol',m).oninput=e=>{S.vol=+e.target.value;save();};
  $('#rw-text',m).oninput=e=>{S.reward=e.target.value;save();};
};
function syncAdult(){
  $$('[data-act="pref"]').forEach(b=>b.setAttribute('aria-pressed',String(!!S[b.dataset.k])));
  $$('[data-act="setpref"]').forEach(b=>b.setAttribute('aria-pressed',String(JSON.stringify(S[b.dataset.k])===b.dataset.v)));
  $$('[data-act="rt"]').forEach(b=>{const i=P.routine.indexOf(b.dataset.k);b.setAttribute('aria-pressed',String(i>=0));b.textContent=(i>=0?(i+1)+'. ':'')+b.dataset.l;});
  $$('[data-act="skin"]').forEach(b=>b.setAttribute('aria-pressed',String(P.skin===b.dataset.v)));
  const v=$('#vol');if(v)v.value=S.vol;
}
actions.pref=b=>{const k=b.dataset.k;S[k]=!S[k];save();applyPrefs();syncAdult();};
actions.setpref=b=>{S[b.dataset.k]=JSON.parse(b.dataset.v);save();applyPrefs();syncAdult();};
actions.calmOn=()=>{S.calm=true;save();applyPrefs();syncAdult();};
actions.defaults=()=>{['fx','conf','anim','masc','dots','vol','swipe'].forEach(k=>{S[k]=DEFAULT_PREFS[k];});save();applyPrefs();syncAdult();};
actions.rt=b=>{const k=b.dataset.k,i=P.routine.indexOf(k);if(i>=0)P.routine.splice(i,1);else if(P.routine.length<6)P.routine.push(k);save();syncAdult();};
actions.rtClear=()=>{P.routine=[];save();syncAdult();};
actions.tokReset=()=>{P.tokens.n=0;save();};
actions.sound=()=>{S.sound=!S.sound;save();if(!S.sound)stopSpeech();const h=$('.top');if(h)h.outerHTML=headerHTML();};
actions.testpt=()=>say({t:'Olá! Eu sou a voz do aplicativo. Vamos aprender juntos?'});
actions.testen=()=>say({t:'Hello! Let us learn together.',lang:'en-US'});
actions.resetAsk=b=>{b.hidden=true;$('#resetBox').hidden=false;};
actions.resetNo=()=>{$('#resetAsk').hidden=false;$('#resetBox').hidden=true;};
actions.resetYes=()=>{if(P){P.stars=0;P.rounds={};P.day={d:'',m:{}};P.tokens={n:0};save();}go('home',undefined,{replace:true});};
actions.pause=()=>startPause();
actions.step=b=>{
  const k=b.dataset.k;
  if(MODS[k]){go('menu',k);return;}
  if(k==='pausa')startPause(()=>rdone('pausa'));else startBreak(()=>rdone('brincar'));
};

