/* ========== v38: Painel da escola (tudo continua só no aparelho, sem servidor) ========== */
const GRADE_LIST=['Educação infantil','1º ano','2º ano','3º ano','4º ano','5º ano','6º ano','7º ano','Outro / EJA / não seriado'];
function normGrade(s){
  s=String(s||'').trim().toLowerCase();if(!s)return '';
  if(/infantil|pr[eé]/.test(s))return GRADE_LIST[0];
  const m=s.match(/^(\d)\s*(º|°|o|ª|a)?\s*(ano)?$/);
  if(m&&+m[1]>=1&&+m[1]<=7)return GRADE_LIST[+m[1]];
  const hit=GRADE_LIST.find(g=>g.toLowerCase()===s);return hit||'';
}
function normBirth(s){
  s=String(s||'').trim();let y,m,d,x;
  if((x=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))){y=+x[1];m=+x[2];d=+x[3];}
  else if((x=s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))){d=+x[1];m=+x[2];y=+x[3];}
  else return '';
  const dt=new Date(y,m-1,d);
  if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==d||y<2000||dt>new Date())return '';
  return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
}
const cleanTxt=(s,n)=>String(s||'').replace(/[\u0000-\u001f<>"]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
/* lista de turma: uma linha por aluno. Colunas: nome; turma; ano; nascimento (separadas por ; , ou tab) */
function parseRoster(text){
  const lines=String(text||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
  const sep=lines.some(l=>l.indexOf(';')>=0)?';':lines.some(l=>l.indexOf('\t')>=0)?'\t':',';
  const seen=new Set(S.profiles.map(p=>(p.name||'').trim().toLowerCase()+'|'+(p.klass||'').trim().toLowerCase()));
  const out={rows:[],dup:0,bad:0,cut:0};
  lines.forEach((l,i)=>{
    const c=l.split(sep).map(x=>x.replace(/^"|"$/g,'').trim());
    if(i===0&&/^(nome|aluno|aluna|estudante|nome do aluno)$/i.test(c[0]))return;
    const name=cleanTxt(c[0],40);if(!name){out.bad++;return;}
    const klass=cleanTxt(c[1],30),key=name.toLowerCase()+'|'+klass.toLowerCase();
    if(seen.has(key)){out.dup++;return;}
    if(out.rows.length>=200){out.cut++;return;}
    seen.add(key);out.rows.push({name:name,klass:klass,grade:normGrade(c[2]),birth:normBirth(c[3])});
  });
  return out;
}
/* cópias de segurança */
function profTs(p){
  let t=0;const up=v=>{if(v>t)t=v;};
  (p.log||[]).forEach(e=>up(+e.ts||0));(p.sessions||[]).forEach(s=>up(+s.ts||0));
  [p.streak&&p.streak.last,p.day&&p.day.d,p.chal].forEach(d=>{if(d){const v=Date.parse(d+'T12:00:00');if(!isNaN(v))up(v);}});
  Object.keys(p.proj||{}).forEach(k=>((p.proj[k]&&p.proj[k].s)||[]).forEach(a=>{if(a&&a.d){const v=Date.parse(a.d+'T12:00:00');if(!isNaN(v))up(v);}}));
  return t;
}
const profRounds=p=>Object.keys(p.rounds||{}).reduce((s,k)=>s+(+p.rounds[k]||0),0);
function newerThan(a,b){
  const ta=profTs(a),tb=profTs(b);if(ta!==tb)return ta>tb;
  if((a.stars||0)!==(b.stars||0))return (a.stars||0)>(b.stars||0);
  return profRounds(a)>profRounds(b);
}
function bkPlan(st){
  const local=new Map(S.profiles.map(p=>[p.id,p]));
  const plan={add:[],upd:[],keep:[]};
  st.profiles.forEach(p=>{const l=local.get(p.id);if(!l)plan.add.push(p);else if(newerThan(p,l))plan.upd.push(p);else plan.keep.push(p);});
  return plan;
}
function downloadFile(name,text,type){
  const b=new Blob([text],{type:type}),a=document.createElement('a');
  a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();
}
function exportBackup(klass){
  const msg=$('#bkMsg');
  try{
    const list=klass?S.profiles.filter(p=>(p.klass||'').trim()===klass):S.profiles;
    if(!list.length){if(msg)msg.textContent='Não há alunos para salvar.';return false;}
    const data=JSON.stringify({app:'mundo-das-descobertas',v:2,when:new Date().toISOString(),klass:klass||'',state:{cur:S.cur,profiles:list}});
    downloadFile('copia-'+(klass?'turma-'+klass.replace(/\W+/g,'-')+'-':'')+'mundo-das-descobertas-'+today()+'.json',data,'application/json');
    S.lastBackup=Date.now();save();
    if(msg)msg.textContent='Arquivo gerado com '+list.length+' aluno(s). Procure em Downloads do aparelho.';
    return true;
  }catch(e){if(msg)msg.textContent='Não foi possível gerar o arquivo neste navegador.';return false;}
}
actions.bkExport=()=>{exportBackup('');const m=$('#bkLast');if(m)m.textContent=bkLastText();};
function bkLastText(){
  if(!S.lastBackup)return S.profiles.length?'Nenhuma cópia de segurança foi salva neste aparelho.':'';
  const d=Math.floor((Date.now()-S.lastBackup)/864e5);
  return 'Última cópia salva em '+fmtDate(S.lastBackup)+(d>=14?' (há '+d+' dias: vale salvar uma nova).':'.');
}
let BKPEND=null;
function bkImport(file){
  const msg=$('#bkMsg'),box=$('#bkPlan');
  const r=new FileReader();
  r.onload=()=>{
    try{
      if(String(r.result).length>30e6)throw 0;
      const j=JSON.parse(r.result),st=j&&j.state?j.state:j;
      if(!st||!Array.isArray(st.profiles)||!st.profiles.length||!st.profiles.every(p=>p&&typeof p.id==='string'&&p.id.length<=64&&typeof p.name==='string'))throw 0;
      const ids=new Set();st.profiles=st.profiles.filter(p=>!ids.has(p.id)&&ids.add(p.id));
      const plan=bkPlan(st);BKPEND={st:st,plan:plan};
      const nm=a=>a.slice(0,8).map(p=>esc(p.name)).join(', ')+(a.length>8?' e mais '+(a.length-8):'');
      if(msg)msg.textContent='';
      if(!box){if(msg)msg.textContent='Arquivo lido.';return;}
      const total=plan.add.length+plan.upd.length;
      box.innerHTML=`<div class="panel" role="group" aria-label="Prévia da importação"><h3>Prévia da importação</h3>
      <p>O arquivo tem ${st.profiles.length} aluno(s)${j.when?' (salvo em '+esc(fmtDate(j.when))+')':''}.</p>
      <p><b>${plan.add.length}</b> novo(s)${plan.add.length?': '+nm(plan.add):''}</p>
      <p><b>${plan.upd.length}</b> com atividade mais recente que a daqui (serão atualizados)${plan.upd.length?': '+nm(plan.upd):''}</p>
      <p><b>${plan.keep.length}</b> iguais ou mais atualizados aqui (serão mantidos)</p>
      <div class="row">${total?'<button class="btn primary" id="bkGo">Importar '+total+' aluno(s)</button>':''}<button class="btn" id="bkNo">${total?'Cancelar':'Fechar'}</button></div>${total?'':'<p>Nada novo para importar.</p>'}</div>`;
      const go2=$('#bkGo',box);
      if(go2)go2.onclick=()=>{
        try{
          const up=new Map(plan.upd.map(p=>[p.id,p]));
          const merged=S.profiles.map(p=>up.get(p.id)||p).concat(plan.add);
          localStorage.setItem(KEY,JSON.stringify(Object.assign(JSON.parse(JSON.stringify(S)),{profiles:merged})));
          box.innerHTML='<p role="status">Importado. Recarregando...</p>';setTimeout(()=>location.reload(),800);
        }catch(e){box.innerHTML='<p class="warn" role="status">Não foi possível salvar. O armazenamento do aparelho pode estar cheio.</p>';}
      };
      $('#bkNo',box).onclick=()=>{box.innerHTML='';BKPEND=null;};
      const f=$('#bkGo',box)||$('#bkNo',box);if(f)f.focus();
    }catch(e){if(msg)msg.textContent='Este arquivo não parece ser uma cópia do aplicativo.';}
  };
  r.onerror=()=>{if(msg)msg.textContent='Não foi possível ler o arquivo.';};
  r.readAsText(file);
}
document.addEventListener('change',e=>{if(e.target&&e.target.id==='bkFile'&&e.target.files[0]){bkImport(e.target.files[0]);e.target.value='';}});

/* aviso de nova versão (service worker) */
let NEWVER=false;
const updBarHTML=()=>NEWVER?'<div class="panel updbar" role="status"><p><b>Há uma nova versão do aplicativo.</b> Atualize quando não houver criança no meio de uma atividade.</p><button class="btn primary" data-act="reloadApp">Atualizar agora</button></div>':'';
actions.reloadApp=()=>location.reload();
try{
  if('serviceWorker' in navigator){
    const had=!!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!had)return;NEWVER=true;
      if(['who','parents','escola','turma'].indexOf(view.name)>=0&&!($('textarea:focus,input:focus')))render();
    });
  }
}catch(e){}

/* aparelho compartilhado: volta sozinho para "Quem vai estudar?" */
let LASTACT=Date.now();
['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,()=>{LASTACT=Date.now();},true));
function sharedLogout(){stopSpeech();UNLOCK=false;setProfile(null);go('who',undefined,{replace:true});}
setInterval(()=>{
  if(!S.shared||!P||['who','intro','privacy','pin','avalrun'].indexOf(view.name)>=0)return;
  if(Date.now()-LASTACT>(S.idleMin||5)*60000)sharedLogout();
},15000);

/* tela */
let ROSTER=null,ENDK='',ENDOK=false;
screens.escola=m=>{
  if(!P)return go('who');
  const ts=turmas();
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Painel da escola</h2>
  <p class="msub">Ferramentas para usar o aplicativo com turmas. Tudo continua só neste aparelho: nada é enviado para a internet.</p>${updBarHTML()}
  <div class="panel"><h3>1. Cadastrar a turma de uma vez</h3>
  <p>Cole a lista ou escolha um arquivo .csv ou .txt. Uma linha por aluno, com colunas separadas por ponto e vírgula, vírgula ou tab: <b>nome; turma; ano; nascimento</b>. Só o nome é obrigatório. Exemplo: <i>Ana Souza; 3º A manhã; 3º ano; 12/05/2017</i>. Use apelido ou primeiro nome, se preferir.</p>
  <label class="fl" for="rosterTxt">Lista de alunos</label><textarea id="rosterTxt" class="inp" rows="6" maxlength="20000" placeholder="Ana Souza; 3º A manhã; 3º ano&#10;Bruno Lima; 3º A manhã; 3º ano"></textarea>
  <div class="row"><label class="btn" for="rosterFile" style="cursor:pointer">Escolher arquivo</label><input type="file" id="rosterFile" accept=".csv,.txt,text/csv,text/plain" hidden><button class="btn primary" id="rosterPrev">Ver prévia</button></div>
  <div id="rosterBox" role="status" aria-live="polite"></div></div>

  <div class="panel"><h3>2. Cópias e troca entre aparelhos</h3>
  <p id="bkLast">${esc(bkLastText())}</p>
  <p>Para os alunos aparecerem em vários tablets: cadastre a turma em um aparelho, salve a cópia da turma e importe nos outros. Ao importar, nada é apagado: alunos novos são adicionados e, para quem já existe, fica a versão com atividade mais recente.</p>
  <div class="row"><button class="btn primary" data-act="bkExport">Salvar cópia de todos</button>${ts.length?`<select id="bkKlass" class="inp" aria-label="Turma para salvar" style="max-width:240px">${ts.map(t=>`<option>${esc(t)}</option>`).join('')}</select><button class="btn" id="bkKlassGo">Salvar só esta turma</button>`:''}<label class="btn" for="bkFile" style="cursor:pointer">Importar de um arquivo</label><input type="file" id="bkFile" accept=".json,application/json" hidden></div>
  <p id="bkMsg" role="status" aria-live="polite"></p><div id="bkPlan"></div></div>

  <div class="panel"><h3>3. Tablet ou computador compartilhado</h3>
  <p>Com esta opção ligada, o aplicativo não continua no aluno anterior: ao abrir, ao tocar em “Trocar aluno” ou depois de um tempo sem uso, volta para “Quem vai estudar?”. Vale para este aparelho.</p>
  <div class="seg"><button data-act="sharedToggle" aria-pressed="${!!S.shared}">Aparelho compartilhado: ${S.shared?'ligado':'desligado'}</button></div>
  ${S.shared?`<label class="fl" for="idleSeg">Voltar à lista depois de</label><div class="seg" id="idleSeg">${[3,5,10].map(n=>`<button data-act="idleSet" data-n="${n}" aria-pressed="${(S.idleMin||5)===n}">${n} min</button>`).join('')}</div>`:''}</div>

  <div class="panel"><h3>4. Armazenamento do aparelho</h3><p id="persistTxt">Verificando...</p>
  <p class="hint">Os dados ficam no navegador. Limpar dados de navegação, trocar de navegador ou usar janela anônima faz o progresso sumir daquele aparelho. Por isso, salve cópias com regularidade.</p></div>

  <div class="panel"><h3>5. Relatório e fim de ano</h3>
  <div class="row"><button class="btn" data-go="turma">Relatório da turma</button></div>
  ${ts.length?`<p>No fim do ano, salve a cópia da turma e depois remova os alunos dela deste aparelho. Isso libera a lista para a próxima turma.</p>
  <label class="fl" for="endK">Turma</label><select id="endK" class="inp"><option value="">Escolha...</option>${ts.map(t=>`<option${t===ENDK?' selected':''}>${esc(t)}</option>`).join('')}</select>
  <div class="row"><button class="btn" id="endSave">1. Salvar cópia desta turma</button><button class="btn" id="endDel" ${ENDOK&&ENDK?'':'disabled aria-disabled="true"'}>2. Remover esta turma deste aparelho</button></div><p id="endMsg" role="status" aria-live="polite" class="hint"></p>`:'<p class="hint">Nenhum aluno tem turma cadastrada.</p>'}</div>`;
  /* lista */
  const ta=$('#rosterTxt',m),box=$('#rosterBox',m);
  $('#rosterFile',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{ta.value=String(r.result).slice(0,20000);box.textContent='Arquivo lido. Toque em “Ver prévia”.';};r.readAsText(f);e.target.value='';};
  $('#rosterPrev',m).onclick=()=>{
    ROSTER=parseRoster(ta.value);const R=ROSTER;
    if(!R.rows.length){box.innerHTML='<p>Nenhum aluno novo para cadastrar.'+(R.dup?' '+R.dup+' já existe(m) neste aparelho.':'')+'</p>';return;}
    box.innerHTML=`<p><b>${R.rows.length}</b> aluno(s) novo(s)${R.dup?'; '+R.dup+' já existe(m) e será(ão) ignorado(s)':''}${R.bad?'; '+R.bad+' linha(s) sem nome ignorada(s)':''}${R.cut?'; '+R.cut+' acima do limite de 200 por vez':''}.</p>
    <div class="tw"><table><thead><tr><th>Nome</th><th>Turma</th><th>Ano</th><th>Nascimento</th></tr></thead><tbody>${R.rows.slice(0,12).map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.klass)||'—'}</td><td>${esc(r.grade)||'—'}</td><td>${r.birth?esc(r.birth.split('-').reverse().join('/')):'—'}</td></tr>`).join('')}</tbody></table></div>${R.rows.length>12?'<p class="hint">Mostrando os 12 primeiros.</p>':''}
    <div class="row"><button class="btn primary" id="rosterGo">Cadastrar ${R.rows.length} aluno(s)</button></div>`;
    $('#rosterGo',box).onclick=()=>{
      ROSTER.rows.forEach(r=>S.profiles.push(newProfile({name:r.name,klass:r.klass,grade:r.grade,birth:r.birth})));
      save();const n=ROSTER.rows.length;ROSTER=null;ta.value='';
      render();
      const nb=$('#rosterBox');if(nb)nb.innerHTML='<p role="status"><b>'+n+' aluno(s) cadastrado(s).</b> Lembre de salvar uma cópia de segurança.</p>';
    };
  };
  /* cópia por turma */
  const kg=$('#bkKlassGo',m);if(kg)kg.onclick=()=>{exportBackup($('#bkKlass',m).value);$('#bkLast',m).textContent=bkLastText();};
  /* armazenamento */
  try{
    const pt=$('#persistTxt',m),est=navigator.storage&&navigator.storage.estimate?navigator.storage.estimate():Promise.resolve(null);
    const per=navigator.storage&&navigator.storage.persisted?navigator.storage.persisted():Promise.resolve(null);
    Promise.all([per,est]).then(r=>{if(!pt.isConnected)return;pt.textContent='Proteção contra limpeza automática: '+(r[0]===true?'ativada.':r[0]===false?'não ativada (o navegador pode apagar os dados se faltar espaço).':'não informada pelo navegador.')+(r[1]&&r[1].usage!=null?' Espaço usado pelo aplicativo: '+Math.max(1,Math.round(r[1].usage/1024))+' KB.':'');}).catch(()=>{pt.textContent='Não foi possível consultar o armazenamento.';});
  }catch(e){$('#persistTxt',m).textContent='Este navegador não informa o armazenamento.';}
  /* fim de ano */
  const ek=$('#endK',m);
  if(ek){
    ek.onchange=()=>{ENDK=ek.value;ENDOK=false;render();};
    $('#endSave',m).onclick=()=>{if(!ek.value){$('#endMsg',m).textContent='Escolha a turma primeiro.';return;}if(exportBackup(ek.value)){ENDK=ek.value;ENDOK=true;render();const s=$('#endMsg');if(s)s.textContent='Cópia gerada. Confirme que o arquivo foi salvo e então remova a turma.';}};
    const del=$('#endDel',m);
    del.onclick=()=>{
      if(!ENDOK||!ENDK)return;
      if(del.dataset.sure!=='1'){del.dataset.sure='1';del.textContent='Tem certeza? Toque de novo para remover';$('#endMsg',m).textContent='Serão removidos '+S.profiles.filter(p=>(p.klass||'').trim()===ENDK).length+' aluno(s) da turma '+ENDK+' deste aparelho. Não dá para desfazer, só restaurando a cópia.';return;}
      const gone=S.profiles.filter(p=>(p.klass||'').trim()===ENDK);
      S.profiles=S.profiles.filter(p=>(p.klass||'').trim()!==ENDK);
      if(!P||gone.indexOf(P)>=0){P=null;S.cur=S.profiles[0]?S.profiles[0].id:null;}
      save();ENDK='';ENDOK=false;
      if(S.profiles.length){setProfile(S.cur);go('escola',undefined,{replace:true});}else{setProfile(null);go('who',undefined,{replace:true});}
    };
  }
};
actions.sharedToggle=()=>{S.shared=!S.shared;if(!S.idleMin)S.idleMin=5;save();render();};
actions.idleSet=b=>{S.idleMin=+b.dataset.n;save();render();};
