/* ========== privacidade (v22) e PIN dos adultos (v23) ========== */
const SHA_K=[],SHA_H=[];
(function(){
  const pr=[];for(let n=2;pr.length<64;n++){let ok=true;for(let d=2;d*d<=n;d++)if(n%d===0){ok=false;break;}if(ok)pr.push(n);}
  const fr=x=>Math.floor((x-Math.floor(x))*4294967296);
  pr.forEach(p=>SHA_K.push(fr(Math.pow(p,1/3))|0));
  pr.slice(0,8).forEach(p=>SHA_H.push(fr(Math.sqrt(p))|0));
})();
function utf8Bytes(s){
  const o=[];
  for(let i=0;i<s.length;i++){
    let c=s.charCodeAt(i);
    if(c>=0xd800&&c<0xdc00&&i+1<s.length)c=0x10000+((c-0xd800)<<10)+(s.charCodeAt(++i)-0xdc00);
    if(c<128)o.push(c);else if(c<2048)o.push(192|c>>6,128|c&63);
    else if(c<65536)o.push(224|c>>12,128|c>>6&63,128|c&63);
    else o.push(240|c>>18,128|c>>12&63,128|c>>6&63,128|c&63);
  }
  return o;
}
function sha256(str){
  const m=utf8Bytes(str),l=m.length;
  m.push(0x80);while(m.length%64!==56)m.push(0);
  const hi=Math.floor(l*8/4294967296),lo=(l*8)>>>0;
  m.push(hi>>>24&255,hi>>>16&255,hi>>>8&255,hi&255,lo>>>24&255,lo>>>16&255,lo>>>8&255,lo&255);
  let h=SHA_H.slice();const w=new Array(64);
  for(let o=0;o<m.length;o+=64){
    for(let i=0;i<16;i++)w[i]=(m[o+4*i]<<24|m[o+4*i+1]<<16|m[o+4*i+2]<<8|m[o+4*i+3])|0;
    for(let i=16;i<64;i++){
      const a=w[i-15],b=w[i-2];
      const s0=(a>>>7|a<<25)^(a>>>18|a<<14)^(a>>>3),s1=(b>>>17|b<<15)^(b>>>19|b<<13)^(b>>>10);
      w[i]=(w[i-16]+s0+w[i-7]+s1)|0;
    }
    let a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],k=h[7];
    for(let i=0;i<64;i++){
      const e1=(e>>>6|e<<26)^(e>>>11|e<<21)^(e>>>25|e<<7),ch=(e&f)^(~e&g),t1=(k+e1+ch+SHA_K[i]+w[i])|0;
      const a1=(a>>>2|a<<30)^(a>>>13|a<<19)^(a>>>22|a<<10),mj=(a&b)^(a&c)^(b&c),t2=(a1+mj)|0;
      k=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0;
    }
    h=[h[0]+a|0,h[1]+b|0,h[2]+c|0,h[3]+d|0,h[4]+e|0,h[5]+f|0,h[6]+g|0,h[7]+k|0];
  }
  return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('');
}
function randBytes(n){
  const a=new Uint8Array(n);
  try{crypto.getRandomValues(a);}catch(e){for(let i=0;i<n;i++)a[i]=Math.floor(Math.random()*256);}
  return a;
}
const randHex=n=>Array.prototype.map.call(randBytes(n),x=>x.toString(16).padStart(2,'0')).join('');
function hashPin(pin,salt){
  let h=sha256(salt+':'+pin);
  for(let i=0;i<1000;i++)h=sha256(h+salt+pin);
  return h;
}
const CODE_CH='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function genCode(){
  const b=randBytes(12);let s='';
  for(let i=0;i<12;i++){s+=CODE_CH[b[i]%CODE_CH.length];if(i%4===3&&i<11)s+='-';}
  return s;
}
const normCode=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const pinOk=v=>/^\d{4,6}$/.test(v);
const checkPin=v=>!!(S.pin&&pinOk(v)&&hashPin(v,S.pin.s)===S.pin.h);
const checkCode=c=>!!(S.pin&&S.pin.rh&&normCode(c).length===12&&hashPin(normCode(c),S.pin.rs)===S.pin.rh);
function setPin(pin){
  const code=genCode(),s=randHex(16),rs=randHex(16);
  S.pin={s:s,h:hashPin(pin,s),rs:rs,rh:hashPin(normCode(code),rs)};
  save();return code;
}
function newCode(){
  const code=genCode(),rs=randHex(16);
  S.pin.rs=rs;S.pin.rh=hashPin(normCode(code),rs);save();return code;
}

/* bloqueio das telas de adultos */
const ADULT_V=['parents','report','metas','aval','avalrun','pform','turma','escola','avresume'];
const NEUTRAL_V=['pin','privacy','intro'];
const PIN_IDLE_MS=10*60*1000,PIN_LOCK_MS=30000,PIN_MAX=5;
let UNLOCK=false,ULAST=0,PIN_DEST=null,PINMODE='idle',PINNOTE='',PIN_TIMER=null;
function adultOk(){return UNLOCK&&(view.name==='avalrun'||Date.now()-ULAST<PIN_IDLE_MS);}
function gateAdult(){
  if(NEUTRAL_V.indexOf(view.name)>=0)return;
  if(ADULT_V.indexOf(view.name)<0){UNLOCK=false;return;}
  if(!S.pin)return;
  if(adultOk()){ULAST=Date.now();return;}
  PIN_DEST={name:view.name,arg:view.arg};
  view={name:'pin'};
}
const pinFail=()=>S.pinFail||(S.pinFail={n:0,until:0});
const lockLeft=()=>Math.max(0,Math.ceil((((S.pinFail&&S.pinFail.until)||0)-Date.now())/1000));
function pinUnlocked(){
  UNLOCK=true;ULAST=Date.now();
  const f=pinFail();f.n=0;f.until=0;save();
  const d=PIN_DEST||{name:'parents'};PIN_DEST=null;
  go(d.name,d.arg,{replace:true});
}
function pinMsg(t,bad){const e=$('#pin-err');if(!e)return;e.textContent=t;e.hidden=!t;e.classList.toggle('warn',!!bad);}
function pinTick(){
  clearTimeout(PIN_TIMER);
  const e=$('#pin-err');if(!e||view.name!=='pin')return;
  const s=lockLeft();
  $$('[data-act="pinGo"],[data-act="pinRecover"]').forEach(b=>{b.disabled=s>0;});
  if(s>0){pinMsg('Muitas tentativas erradas. Espere '+s+' segundo'+(s===1?'':'s')+' para tentar de novo.',true);PIN_TIMER=setTimeout(pinTick,1000);}
  else if(e.dataset.lock){delete e.dataset.lock;pinMsg('');}
}
function pinWrong(what){
  const f=pinFail();f.n++;
  if(f.n>=PIN_MAX){f.n=0;f.until=Date.now()+PIN_LOCK_MS;save();const e=$('#pin-err');if(e)e.dataset.lock='1';pinTick();return;}
  save();pinMsg(what+' incorreto. Restam '+(PIN_MAX-f.n)+' tentativa'+(PIN_MAX-f.n===1?'':'s')+' antes de esperar.',true);
}
screens.pin=m=>{
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Área dos adultos</h2><p class="msub">Digite a senha dos adultos (PIN) para continuar.</p>
  <div class="panel"><label class="fl" for="pin-in">PIN</label>
  <input id="pin-in" class="inp pinin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off">
  <p class="warn" id="pin-err" role="alert" hidden></p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="pinGo">Entrar</button><button class="btn" data-act="pinForgot">Esqueci o PIN</button></div>
  <div id="pin-rec" hidden><p class="hint">Digite o código de recuperação que apareceu quando o PIN foi criado. Ao usar o código, o PIN é removido e você pode criar outro.</p>
  <label class="fl" for="rec-in">Código de recuperação</label><input id="rec-in" class="inp" maxlength="14" autocomplete="off" placeholder="XXXX-XXXX-XXXX" autocapitalize="characters">
  <div class="row"><button class="btn" data-act="pinRecover">Usar código e remover o PIN</button></div></div></div>`;
  $('#pin-in',m).addEventListener('keydown',e=>{if(e.key==='Enter')actions.pinGo();});
  $('#rec-in',m).addEventListener('keydown',e=>{if(e.key==='Enter')actions.pinRecover();});
  pinTick();
};
actions.pinGo=()=>{
  if(lockLeft()>0)return pinTick();
  const v=$('#pin-in').value;
  if(checkPin(v))pinUnlocked();else{$('#pin-in').value='';pinWrong('PIN');}
};
actions.pinForgot=()=>{$('#pin-rec').hidden=false;$('#rec-in').focus();};
actions.pinRecover=()=>{
  if(lockLeft()>0)return pinTick();
  if(checkCode($('#rec-in').value)){S.pin=null;PINNOTE='O PIN foi removido pelo código de recuperação. Crie um novo PIN abaixo.';pinUnlocked();}
  else pinWrong('Código');
};

/* painel do PIN na área dos adultos */
function pinField(id,label){return `<label class="fl" for="${id}">${label}</label><input id="${id}" class="inp pinin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off">`;}
let RECOV='';
function renderPinBox(){
  const b=$('#pinBox');if(!b)return;
  const has=!!S.pin,note=PINNOTE?`<p class="hint" role="status">${esc(PINNOTE)}</p>`:'';PINNOTE='';
  const btns=(ok,okLabel)=>`<div class="row" style="margin-top:0"><button class="btn primary" data-act="pinSubmit" style="--c:var(--c-letras)">${okLabel}</button><button class="btn" data-act="pinMode" data-m="idle">Cancelar</button></div>`;
  let h='';
  if(PINMODE==='code'){
    h=`<p><b>Anote este código de recuperação agora.</b> Ele aparece só desta vez. Se esquecer o PIN, é com ele que você entra de novo.</p>
    <p class="reccode" id="recShown">${esc(RECOV)}</p><p class="hint">Guarde em papel ou em local seguro, longe da criança.</p>
    <div class="row" style="margin-top:0"><button class="btn primary" data-act="pinDone" style="--c:var(--c-letras)">Anotei o código</button></div>`;
  }else if(PINMODE==='create'){
    h=`<p>Escolha de 4 a 6 números. O aplicativo vai pedir o PIN para abrir a área dos adultos.</p>${pinField('pin-a','Novo PIN')}${pinField('pin-b','Repita o PIN')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Criar PIN')}`;
  }else if(PINMODE==='change'){
    h=`${pinField('pin-c','PIN atual')}${pinField('pin-a','Novo PIN (4 a 6 números)')}${pinField('pin-b','Repita o novo PIN')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Alterar PIN')}`;
  }else if(PINMODE==='newcode'){
    h=`<p>Gera um código novo. O código antigo deixa de valer.</p>${pinField('pin-c','PIN atual')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Gerar novo código')}`;
  }else if(PINMODE==='remove'){
    h=`<p>Sem PIN, qualquer pessoa que usar o aparelho abre a área dos adultos.</p>${pinField('pin-c','PIN atual')}<p class="warn" id="pinBoxErr" role="alert" hidden></p>${btns(0,'Remover o PIN')}`;
  }else{
    h=has?`<p>O PIN está <b>ativo</b>. A área dos adultos, o relatório, as metas, a avaliação guiada e o cadastro de alunos pedem o PIN.</p>
    <div class="row" style="margin-top:0"><button class="btn" data-act="pinMode" data-m="change">Alterar PIN</button><button class="btn" data-act="pinMode" data-m="newcode">Novo código de recuperação</button><button class="btn" data-act="pinMode" data-m="remove">Remover PIN</button></div>`
    :`<p>Ainda não há PIN. Com um PIN de 4 a 6 números, a criança não consegue abrir sozinha a área dos adultos, o relatório e a avaliação.</p>
    <div class="row" style="margin-top:0"><button class="btn primary" data-act="pinMode" data-m="create" style="--c:var(--c-letras)">Criar PIN</button></div>`;
  }
  b.innerHTML=note+h;
}
actions.pinMode=b=>{PINMODE=b.dataset.m;renderPinBox();const f=$('#pin-c')||$('#pin-a');if(f)f.focus();};
actions.pinDone=()=>{RECOV='';PINMODE='idle';renderPinBox();};
function pinBoxErr(t){const e=$('#pinBoxErr');if(e){e.textContent=t;e.hidden=false;}}
actions.pinSubmit=()=>{
  const g=id=>{const e=$('#'+id);return e?e.value:'';};
  const mode=PINMODE;
  if(mode==='create'||mode==='change'){
    if(mode==='change'&&!checkPin(g('pin-c')))return pinBoxErr('O PIN atual não confere.');
    if(!pinOk(g('pin-a')))return pinBoxErr('O novo PIN deve ter de 4 a 6 números, sem letras.');
    if(g('pin-a')!==g('pin-b'))return pinBoxErr('Os dois PINs não são iguais.');
    const code=setPin(g('pin-a'));UNLOCK=true;ULAST=Date.now();RECOV=code;PINMODE='code';renderPinBox();
  }else if(mode==='newcode'){
    if(!checkPin(g('pin-c')))return pinBoxErr('O PIN atual não confere.');
    RECOV=newCode();PINMODE='code';renderPinBox();
  }else if(mode==='remove'){
    if(!checkPin(g('pin-c')))return pinBoxErr('O PIN atual não confere.');
    S.pin=null;save();PINMODE='idle';PINNOTE='O PIN foi removido.';renderPinBox();
  }
};

/* apagar tudo */
let WIPED=false;
actions.wipeAsk=b=>{b.hidden=true;$('#wipeBox').hidden=false;};
actions.wipeNo=()=>{$('#wipeAsk').hidden=false;$('#wipeBox').hidden=true;};
actions.wipeYes=()=>{
  WIPED=true;
  try{localStorage.removeItem(KEY);}catch(e){}
  try{location.reload();}catch(e){}
};

/* aviso inicial e tela de privacidade */
screens.intro=m=>{
  if(S.privOk===PRIV_V)return go(P?'home':'who',undefined,{replace:true});
  m.innerHTML=`<section class="hero2"><div>${mascot('cheer')}</div><div class="bubble"><h1>Antes de começar</h1><p>Este aviso é para um adulto ler.</p></div></section>
  <div class="panel"><h2>O que você precisa saber</h2><ul class="plist">
    <li>O aplicativo é para crianças de 4 a 12 anos e deve ser usado com o conhecimento de um adulto responsável.</li>
    <li>Ele guarda o nome ou apelido da criança, as respostas, o progresso e as configurações. Também pode guardar data de nascimento, ano escolar, anotações e uma foto, se você preencher.</li>
    <li>Os dados dos alunos ficam <b>somente neste aparelho</b>. Não há conta nem anúncios. Se você ativar a versão completa, só o <b>e-mail da compra</b> é enviado, para conferir o pagamento.</li>
    <li>Quem disponibiliza o aplicativo pode contar as visitas de forma anônima (sem cookies e sem identificar a criança), só para saber quantas pessoas o acessam. Os dados dos alunos não entram nessa contagem.</li>
    <li>Use apelido, sem sobrenome, CPF, endereço ou telefone. Dados de saúde só com autorização da família.</li>
    <li>Você pode apagar tudo quando quiser, na Área dos adultos.</li>
  </ul>
  <p class="hint">Se você não concordar, feche o aplicativo. Nada foi guardado até agora.</p>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="privOk">Sou adulto, li e concordo</button><button class="btn" data-go="privacy" data-arg='{"from":"intro"}'>Ler privacidade e termos de uso</button></div></div>`;
};
actions.privOk=()=>{S.privOk=PRIV_V;save();go(P?'home':'who',undefined,{replace:true});};
const PRIV_SECS=[
 ['1. Quais dados o aplicativo guarda',['Nome ou apelido do aluno, respostas e tempos nas atividades, estrelas, figurinhas, avaliações guiadas, metas e configurações.','Se o adulto preencher: data de nascimento, ano escolar, anotações, ficha do aluno (anamnese) e observações do relatório.','Foto do aluno, só se um adulto escolher colocar uma no cadastro. Ela fica guardada só neste aparelho, separada dos outros dados, e não entra na cópia de segurança, no relatório, no certificado, nas histórias nem em nada que o aplicativo compartilha. Dá para tirar a foto a qualquer momento no cadastro do aluno.','O aplicativo não pede sobrenome, CPF, endereço nem telefone do aluno. O único dado do adulto é o e-mail da compra, pedido só para ativar a versão completa. Evite colocar esses dados nas anotações.']],
 ['2. Onde os dados ficam',['Somente neste aparelho, no armazenamento do navegador. O aplicativo não tem conta nem login e não envia os dados dos alunos para a internet. Para a versão completa, o e-mail informado é enviado a um serviço de licença, que guarda esse e-mail, a data da compra e um código do aparelho (sem nome nem dados do aluno) apenas para liberar o acesso e evitar uso indevido.','Ao abrir o endereço do aplicativo, o serviço que o hospeda pode registrar acessos comuns (como o endereço de IP). Isso não inclui os dados dos alunos.','O responsável pelo aplicativo pode usar uma ferramenta de estatística de visitas que não usa cookies e não identifica a pessoa (conta acessos, tipo de aparelho e país). Ela não lê nem recebe nomes, respostas, progresso ou anotações dos alunos.','A voz de leitura usa o recurso do próprio aparelho. Em alguns aparelhos, o sistema de voz pode usar um serviço online do fabricante.']],
 ['3. Quem pode ver',['Quem usa este aparelho e este navegador. O PIN da Área dos adultos protege contra a criança, mas não contra quem tem conhecimento técnico e acesso ao aparelho.','Se outras pessoas usam o aparelho, mantenha cada aluno em um perfil com apelido.']],
 ['4. Consentimento (LGPD, art. 14)',['A Lei Geral de Proteção de Dados (Lei 13.709/2018) exige que dados de crianças sejam tratados no melhor interesse delas e, em geral, com consentimento específico de um dos pais ou do responsável legal.','Ao tocar em “Sou adulto, li e concordo”, você declara que é o responsável pela criança ou que foi autorizado pela família a cadastrá-la.']],
 ['5. Seus direitos',['Você pode corrigir os dados (Área dos adultos > Editar aluno), apagar o histórico de um aluno, excluir um aluno ou apagar todos os dados deste aparelho (Área dos adultos > Privacidade e dados).','Também pode pedir confirmação do que é tratado, acesso e eliminação dos dados, nos termos do art. 18 da LGPD, a quem disponibilizou o aplicativo.']],
 ['6. Relatórios e cópias de segurança',['Relatórios impressos, textos copiados, planilhas e arquivos de cópia de segurança contêm dados pessoais de criança. Guarde em local protegido e compartilhe só com a família e com profissionais envolvidos.','O relatório é um registro de apoio à observação. Não é diagnóstico e não substitui a avaliação de um profissional.']],
 ['7. Uso em escolas',['A escola ou a rede de ensino deve definir quem é responsável pelos dados, qual é a base legal e como as famílias são informadas. Se houver encarregado de dados (DPO), ele deve revisar este texto.','Em aparelhos compartilhados, use um perfil por aluno com apelido, ative o PIN e apague os dados quando o aparelho for devolvido. Dados de saúde ou laudos só com autorização da família e necessidade pedagógica.']],
 ['8. Proteção por PIN',['O PIN (4 a 6 números) bloqueia a Área dos adultos, o relatório, as metas, a avaliação guiada e o cadastro de alunos. Ele é guardado só como um código embaralhado (hash), nunca como número, e não entra na cópia de segurança.','Há um código de recuperação, mostrado uma única vez. Depois de 5 erros, o aplicativo espera 30 segundos para aceitar nova tentativa.']],
 ['9. Atualizações e contato',['Este texto pode mudar. Se a mudança alterar o uso dos dados, o aviso inicial aparece de novo para um novo aceite.','Este texto é um modelo de apoio e não substitui orientação jurídica.']]
];
screens.privacy=(m,arg)=>{
  const from=arg&&arg.from||(S.privOk===PRIV_V?(P?'parents':'who'):'intro'),H=S.privOk===PRIV_V?'h2':'h1';
  m.innerHTML=`${backBtn(from)}<${H} class="mtitle" style="--c:var(--c-letras)">Privacidade e termos de uso</${H}><p class="msub">Em linguagem simples, para adultos.</p>
  ${PRIV_SECS.map(s=>`<div class="panel"><h3>${s[0]}</h3>${s[1].map(t=>`<p>${esc(t)}</p>`).join('')}${s[0].charAt(0)==='9'?`<p>${PRIV_CONTACT?'Contato do responsável pelo aplicativo: '+esc(PRIV_CONTACT)+'.':'Para dúvidas e pedidos sobre dados, fale com quem disponibilizou o aplicativo (a família, a escola ou o responsável pela instalação).'}</p>`:''}</div>`).join('')}`;
};

