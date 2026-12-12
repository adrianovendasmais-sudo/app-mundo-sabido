/* ========== alunos ========== */
const turmas=()=>Array.from(new Set(S.profiles.map(p=>(p.klass||'').trim()).filter(Boolean))).sort((x,y)=>x.localeCompare(y,'pt-BR'));
let WHOK='';
screens.who=m=>{
  const ts=turmas();if(ts.indexOf(WHOK)<0)WHOK='';
  const list=WHOK?S.profiles.filter(p=>p.klass===WHOK):S.profiles;
  m.innerHTML=`${updBarHTML()}<section class="hero2"><div>${mascot('cheer')}</div><div class="bubble"><h1>Quem vai estudar?</h1><p>${list.length?'Toque no seu nome.':'Cadastre o primeiro aluno para começar.'}</p></div></section>
  ${ts.length>1?`<div class="row" role="group" aria-label="Filtrar por turma"><button class="chip" data-act="whok" data-v="" aria-pressed="${WHOK===''}">Todas as turmas</button>${ts.map(t=>`<button class="chip" data-act="whok" data-v="${esc(t)}" aria-pressed="${WHOK===t}">${esc(t)}</button>`).join('')}</div>`:''}
  <div class="skins">${list.map(p=>`<button class="pcard" data-act="pick" data-id="${esc(p.id)}" style="--pc:${p.skin==='algodao'?'#F06595':p.skin==='mundo'?'#2F9BF0':'#3E7BD6'}"><span class="pav" aria-hidden="true">${p.skin==='algodao'?'🎀':p.skin==='mundo'?'🦫':'🦖'}</span><b>${esc(p.name)}</b><small>${p.klass?esc(p.klass)+' · ':''}${p.stars} ${p.stars===1?'estrela':'estrelas'}</small></button>`).join('')}
  <button class="pcard add" data-go="pform"><span class="pav" aria-hidden="true">+</span><b>Novo aluno</b><small>Cadastrar</small></button></div>
  <div class="row">${S.pin?'':'<label class="chip" for="bkFile" style="cursor:pointer">Restaurar cópia de segurança</label><input type="file" id="bkFile" accept=".json,application/json" hidden>'}<button class="chip" data-go="privacy" data-arg='{"from":"who"}'>Privacidade e termos de uso</button></div><p id="bkMsg" role="status" aria-live="polite"></p><div id="bkPlan"></div>`;
};
actions.whok=b=>{WHOK=b.dataset.v;render();};
actions.pick=b=>{setProfile(b.dataset.id);go('home',undefined,{replace:true});};

screens.pform=(m,arg)=>{
  const ed=arg&&arg.id?S.profiles.find(p=>p.id===arg.id):null;
  const d=ed||{name:'',birth:'',grade:'',notes:'',skin:'mundo',band:'auto',an:{}};
  const an=d.an||{};
  const grades=['','Educação infantil','1º ano','2º ano','3º ano','4º ano','5º ano','6º ano','7º ano','Outro / EJA / não seriado'];
  m.innerHTML=`${backBtn(ed?'parents':'who')}<h2 class="mtitle" style="--c:var(--c-letras)">${ed?'Editar aluno':'Novo aluno'}</h2>
  <div id="pform" data-skin="${d.skin}" data-id="${ed?esc(ed.id):''}">
  <div class="panel">
    <label class="fl" for="pf-name">Nome ou apelido</label>
    <input id="pf-name" class="inp" maxlength="40" value="${esc(d.name)}" autocomplete="off">
    <p class="hint">Use só o primeiro nome ou um apelido. Não coloque sobrenome, CPF, endereço nem telefone.</p>
    <p class="warn" id="pf-err" hidden>Escreva um nome ou apelido para continuar.</p>
    <label class="fl" for="pf-birth">Data de nascimento (opcional)</label>
    <input id="pf-birth" class="inp" type="date" value="${esc(d.birth)}">
    <label class="fl" for="pf-grade">Ano escolar (opcional)</label>
    <select id="pf-grade" class="inp">${grades.map(g=>`<option value="${esc(g)}"${g===d.grade?' selected':''}>${g||'Não informar'}</option>`).join('')}</select>
    <label class="fl" for="pf-klass">Turma (opcional)</label>
    <input id="pf-klass" class="inp" maxlength="30" list="pf-klist" value="${esc(d.klass||'')}" autocomplete="off" placeholder="Ex.: 3º A manhã">
    <datalist id="pf-klist">${turmas().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>
    <label class="fl" for="pf-band">Faixa do conteúdo</label>
    <select id="pf-band" class="inp"><option value="auto"${d.band==='auto'?' selected':''}>Automática pela idade</option><option value="pre"${d.band==='pre'?' selected':''}>4 a 5 anos (mais simples e visual)</option><option value="m1"${d.band==='m1'||d.band==='mid'?' selected':''}>6 a 7 anos</option><option value="m2"${d.band==='m2'?' selected':''}>8 a 9 anos</option><option value="b1"${d.band==='b1'||d.band==='big'?' selected':''}>10 a 11 anos</option><option value="teen"${d.band==='teen'?' selected':''}>12 a 15 anos</option></select>
    <p class="hint">Sem data de nascimento, o app usa 6 a 7 anos. Escolha aqui para mudar as atividades, o desafio do dia e a avaliação guiada.</p>
    <p class="hint" id="pf-bandinfo" role="status"></p>
    <label class="fl" for="pf-notes">Anotações (opcional)</label>
    <textarea id="pf-notes" class="inp" rows="3" maxlength="400">${esc(d.notes)}</textarea>
    <p class="hint">Use para registrar o que ajuda a criança (apoios, laudos, combinados). Fica salvo só neste aparelho e aparece no relatório. Dados de saúde só com autorização da família.</p>
  </div>
  ${worldsPanelHTML(d)}
  <details class="panel"><summary><h3>Ficha do aluno (anamnese, opcional)</h3></summary>
    <p class="hint">Para profissionais. O que for preenchido aparece no relatório impresso. Fica salvo só neste aparelho. Preencha só com autorização da família e o mínimo necessário.</p>
    ${AN_F.map(x=>`<label class="fl" for="an-${x[0]}">${x[1]}</label><textarea id="an-${x[0]}" class="inp" rows="2" maxlength="500">${esc(an[x[0]]||'')}</textarea>`).join('')}
  </details>
  <div class="panel"><h3>Tema</h3><div class="skins">
<button class="skincard" data-act="pskin" data-v="mundo" aria-pressed="${d.skin==='mundo'}" style="background:linear-gradient(160deg,#8EC9FF,#3F86F0);color:#0F1F66"><span class="sk-emo" aria-hidden="true">🦫🌎⭐</span><b>Mundo das Descobertas</b><small>Céu azul e a capivara Capi</small></button>
    <button class="skincard" data-act="pskin" data-v="algodao" aria-pressed="${d.skin==='algodao'}" style="background:linear-gradient(135deg,#FFD3E8,#FF9CC9);color:#5A1F42"><span class="sk-emo" aria-hidden="true">🎀🍭🦄</span><b>Algodão-doce</b><small>Tudo em tons de rosa</small></button>
    <button class="skincard" data-act="pskin" data-v="aventura" aria-pressed="${d.skin==='aventura'}" style="background:linear-gradient(135deg,#1B3A6B,#0B7285);color:#FFFFFF"><span class="sk-emo" aria-hidden="true">🦖🚀⚽</span><b>Aventura</b><small>Azul, verde e laranja</small></button>
  </div></div>
  <div class="row"><button class="btn primary" data-act="psave" style="--c:var(--c-letras)">Salvar</button></div>
  ${ed?`<div class="panel"><h3>Dados deste aluno</h3>
    <p>${ed.log.length} respostas registradas e ${ed.sessions.length} avaliações guiadas.</p>
    <div class="row"><button class="btn" data-act="askClear" id="askClear">Apagar histórico de respostas</button><button class="btn" data-act="askDel" id="askDel">Excluir aluno</button></div>
    <div id="confirmBox" hidden><p class="warn" id="confirmTxt"></p><div class="row"><button class="btn" data-act="confirmYes">Sim, apagar</button><button class="btn" data-act="confirmNo">Cancelar</button></div></div></div>`:''}
  </div>`;
  bindPform();
};
actions.pskin=b=>{const f=$('#pform');f.dataset.skin=b.dataset.v;$$('[data-act="pskin"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};
actions.psave=()=>{
  const f=$('#pform'),name=$('#pf-name').value.trim();
  if(!name){$('#pf-err').hidden=false;$('#pf-name').focus();return;}
  const vals={name:name,birth:$('#pf-birth').value,grade:$('#pf-grade').value,klass:$('#pf-klass').value.trim(),notes:$('#pf-notes').value.trim(),skin:normSkin(f.dataset.skin),band:$('#pf-band').value,worlds:collectWorlds($('#pf-band').value,$('#pf-birth').value),an:AN_F.reduce((o,x)=>{o[x[0]]=$('#an-'+x[0]).value.trim();return o;},{})};
  const id=f.dataset.id;
  if(id){
    const p=S.profiles.find(x=>x.id===id);Object.assign(p,vals);save();
    if(P&&P.id===id)applySkin();
    backTo('parents');
  }else{
    const p=newProfile(vals);if((vals.band==='pre')||(vals.band==='auto'&&bandFromBirth(vals.birth)==='pre')){p.prefs.fewOpts=true;p.prefs.big=true;}S.profiles.push(p);setProfile(p.id);go('home',undefined,{replace:true});
  }
};
let CONFIRM=null;
actions.askClear=()=>{CONFIRM='clear';$('#confirmTxt').textContent='Apagar todas as respostas e avaliações deste aluno? Isso não pode ser desfeito.';$('#confirmBox').hidden=false;};
actions.askDel=()=>{CONFIRM='del';$('#confirmTxt').textContent='Excluir este aluno e todo o histórico dele? Isso não pode ser desfeito.';$('#confirmBox').hidden=false;};
actions.confirmNo=()=>{CONFIRM=null;$('#confirmBox').hidden=true;};
actions.confirmYes=()=>{
  const id=$('#pform').dataset.id,p=S.profiles.find(x=>x.id===id);
  if(!p)return;
  if(CONFIRM==='clear'){p.log=[];p.sessions=[];p.rep={by:'',obs:'',beh:''};save();backTo('parents');}
  else if(CONFIRM==='del'){
    S.profiles=S.profiles.filter(x=>x.id!==id);
    if(P&&P.id===id){P=null;S.cur=null;if(S.profiles.length)setProfile(S.profiles[0].id);}
    save();backTo(S.profiles.length?'parents':'who');
  }
  CONFIRM=null;
};

