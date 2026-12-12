/* ========== versão completa (licença por e-mail da compra) ==========
   Grátis: Mundo das Letras, Leitura e Números, 1 aluno.  Completa: todos os mundos, avaliação guiada, projetos e painel da escola.
   Com LIC_URL vazio (02-estado.js) o app funciona 100% liberado, como antes. */
const FREE_W=['letras','leitura','contas'];
const PAID_V=['aval','avalrun','avresume','turma','escola','proj','projv','projfolio','projs'];
/* só nos planos Profissional e Escola (família: apenas atividades, relatório do aluno, metas e projetos) */
const PRO_V=['aval','avalrun','avresume','turma','escola','painel'];
const PRO_PLANOS=['pro','escola'];
const proOk=()=>!licOn()||(licensed()&&(!S.lic||!S.lic.plano||PRO_PLANOS.indexOf(S.lic.plano)>=0));
const proLock=()=>licOn()&&!proOk()?' 🔒':'';
const licOn=()=>!!LIC_URL;
const licensed=()=>!licOn()||!!(S.lic&&S.lic.ok&&(!S.lic.exp||S.lic.exp>Date.now()));
const FREE_PERFIS=1;
const PLANO_NOME={familia1:'Família (1 criança)',familia2:'Família (até 2 crianças)',pro:'Profissional',escola:'Escola'};
function perfisMax(){if(!licOn())return 0;if(licensed())return +(S.lic&&S.lic.perfis)||0;return FREE_PERFIS;}
const perfisBlocked=()=>{const n=perfisMax();return n>0&&S.profiles.length>=n;};
const worldLocked=k=>licOn()&&!licensed()&&FREE_W.indexOf(k)<0;
function paidView(v){
  if(!v)return false;
  if(PAID_V.indexOf(v.name)>=0)return true;
  if(v.name==='menu')return FREE_W.indexOf(v.arg)<0&&!!MODS[v.arg];
  if(v.name==='act')return !!(v.arg&&FREE_W.indexOf(v.arg.m)<0);
  return false;
}
function gateLic(){
  if(!licOn())return;
  if(view.name==='pform'&&!(view.arg&&view.arg.id)&&perfisBlocked()){view={name:'premium',arg:{why:'perfis',from:{name:'who'}}};return;}
  if(licOn()&&licensed()&&!proOk()&&PRO_V.indexOf(view.name)>=0){view={name:'premium',arg:{why:'plano',from:{name:'parents'}}};return;}
  if(!licensed()&&paidView(view))view={name:'premium',arg:{from:{name:view.name,arg:view.arg}}};
}
const lockBadge=k=>worldLocked(k)?'<span class="lockb" aria-hidden="true">🔒</span><span class="sr"> (versão completa)</span>':'';
function devId(){
  if(!S.dev){S.dev='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);save();}
  return S.dev;
}
async function licCall(path,email,extra){
  const ctl=typeof AbortController!=='undefined'?new AbortController():null,tm=setTimeout(()=>{try{ctl&&ctl.abort();}catch(e){}},12000);
  try{
    const r=await fetch(LIC_URL.replace(/\/+$/,'')+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({email:email,dev:devId()},extra||{})),signal:ctl?ctl.signal:undefined});
    return await r.json();
  }finally{clearTimeout(tm);}
}
const maskMail=e=>{const p=String(e||'').split('@');return p.length<2?'':p[0].slice(0,2)+'***@'+p[1];};
const buyKiwify=(only)=>BUY_KIWIFY.filter(x=>!only||only.includes(x.k)).map(x=>`<a class="btn primary" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.nome)} · ${esc(x.preco)}</a>`).join('');
/* acesso completo que terminou (cupom vencido, assinatura cancelada, atrasada ou reembolsada) */
const licFim=()=>{if(!licOn()||licensed())return null;if(S.licFim)return S.licFim;if(S.lic&&S.lic.exp&&S.lic.exp<=Date.now())return{tipo:'cupom',em:S.lic.exp};return null;};
function fimHTML(){
  const f=licFim();if(!f)return '';
  const d=f.em?new Date(f.em).toLocaleDateString('pt-BR'):'';
  return `<div class="panel"><h3>Seu acesso completo terminou</h3>
  <p>${f.tipo==='cupom'?'O seu cupom venceu'+(d?' em '+esc(d):'')+'.':'A sua assinatura não está ativa (pode ter sido cancelada, estar com pagamento em atraso ou ter sido reembolsada).'}</p>
  <p>Os dados dos alunos continuam salvos neste aparelho. Para voltar a usar tudo, ${f.tipo==='cupom'?'escolha um plano abaixo ou peça um cupom novo':'regularize o pagamento ou escolha um plano abaixo'}.</p></div>`;
}
const supHTML=()=>`<p><small>Precisa de ajuda? Fale com o suporte pelo <a href="https://wa.me/${SUP_WA}" target="_blank" rel="noopener">WhatsApp</a> ou escreva para ${esc(SUP_MAIL)}.</small></p>`;
screens.premium=(m,arg)=>{
  const why=arg&&arg.why;
  if(why==='plano'){
    m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Plano Profissional ou Escola</h2>
    <div class="panel"><h3>Este recurso não está no seu plano</h3>
    <p>A <b>avaliação guiada</b>, o <b>relatório da turma</b> e o <b>painel da escola</b> fazem parte dos planos <b>Profissional</b> e <b>Escola</b>. O seu plano${S.lic&&PLANO_NOME[S.lic.plano]?' ('+esc(PLANO_NOME[S.lic.plano])+')':''} inclui todos os mundos de atividades, o relatório do aluno, as metas e os projetos.</p>
    <p>Para usar a avaliação guiada, adquira o plano Profissional ou o plano Escola${PRIV_CONTACT?' ou fale com o suporte: '+esc(PRIV_CONTACT):''}.</p>
    <div class="row">${BUY_HOTMART?`<a class="btn primary" href="${esc(BUY_HOTMART)}" target="_blank" rel="noopener">Ver planos no Hotmart</a>`:''}${buyKiwify(['pro','escola'])}</div></div>`;
    return;
  }
  if(licensed()&&!why)return go('home',undefined,{replace:true});
  if(why==='perfis'){
    const n=perfisMax();
    m.innerHTML=`${backBtn('who')}<h2 class="mtitle" style="--c:var(--c-letras)">Limite de alunos</h2>
    <div class="panel"><h3>${licensed()?'O seu plano chegou ao limite':'A versão gratuita tem 1 aluno'}</h3>
    <p>${licensed()?`O plano ${esc(PLANO_NOME[S.lic.plano]||'atual')} permite ${n} aluno${n===1?'':'s'}. Para cadastrar mais, escolha um plano maior (${S.lic.plano==='familia1'?'Família até 2 crianças, ':''}Profissional ou Escola) ou fale com o suporte${PRIV_CONTACT?': '+esc(PRIV_CONTACT):''}.`:'Para cadastrar mais alunos, escolha um plano da versão completa. Os alunos que já estão cadastrados continuam aparecendo.'}</p>
    ${licensed()?'':'<div class="row"><button class="btn primary" data-go="premium">Ver a versão completa</button></div>'}</div>`;
    return;
  }
  const buy=(BUY_HOTMART?`<a class="btn primary" href="${esc(BUY_HOTMART)}" target="_blank" rel="noopener">Comprar pelo Hotmart</a>`:'')+buyKiwify();
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-letras)">Versão completa</h2>
  ${fimHTML()}<div class="panel"><h3>Para continuar, peça a um adulto</h3>
  <p>A versão gratuita tem os mundos das Letras, da Leitura e dos Números. A versão completa libera:</p>
  <p>• <b>todos os mundos</b> (Relógios, Dinheiro, Cores e formas, Mente, Quebra-cabeças e Inglês com histórias)<br>• relatório do aluno, metas e projetos<br>• nos planos <b>Profissional</b> e <b>Escola</b>: avaliação guiada, relatório da turma e painel da escola</p>
  <p><b>Assinatura mensal</b>, cancele quando quiser. Há planos para 1 criança (2 aparelhos), até 2 crianças (3 aparelhos), Profissional (alunos ilimitados, 2 aparelhos) e Escola (alunos ilimitados, 20 aparelhos).</p>
  ${buy?`<div class="row">${buy}</div>`:''}</div>
  <div class="panel"><h3>Já comprei</h3>
  <p>Digite o <b>mesmo e-mail usado na compra</b> para liberar neste aparelho.</p>
  <label class="fl" for="lic-email">E-mail da compra</label>
  <input id="lic-email" class="inp" type="email" inputmode="email" autocomplete="email" maxlength="120" value="${esc(S.licMail||'')}">
  <div class="row"><button class="btn primary" data-act="licGo">Liberar versão completa</button></div>
  <p id="licMsg" role="status" aria-live="polite"></p>
  <p><small>O e-mail é enviado apenas para conferir a compra. Os dados dos alunos continuam somente neste aparelho.</small></p>${supHTML()}</div>
  <div class="panel"><h3>Tenho um cupom</h3>
  <p>Se você recebeu um código de cupom, digite o código e o seu e-mail para liberar a versão completa até a data de validade do cupom.</p>
  <label class="fl" for="cup-code">Código do cupom</label>
  <input id="cup-code" class="inp" type="text" autocapitalize="characters" autocomplete="off" spellcheck="false" maxlength="20" placeholder="MUNDO-XXXXXX">
  <label class="fl" for="cup-email">Seu e-mail</label>
  <input id="cup-email" class="inp" type="email" inputmode="email" autocomplete="email" maxlength="120" value="${esc(S.licMail||'')}">
  <div class="row"><button class="btn primary" data-act="licCupom">Usar cupom</button></div>
  <p id="cupMsg" role="status" aria-live="polite"></p></div>`;
  S.licBack=arg&&arg.from||null;
};
actions.licGo=async b=>{
  const inp=$('#lic-email'),msg=$('#licMsg'),email=(inp?inp.value:'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){if(msg)msg.textContent='Digite um e-mail válido.';return;}
  if(b)b.disabled=true;if(msg)msg.textContent='Conferindo a compra…';
  let j=null;
  try{j=await licCall('/ativar',email);}catch(e){j=null;}
  if(b)b.disabled=false;
  if(!j){if(msg)msg.textContent='Não consegui conferir agora. Veja se há internet e tente de novo.';return;}
  if(!j.ok){if(msg)msg.textContent=j.msg||'Não encontramos uma compra aprovada com esse e-mail.';return;}
  S.lic={ok:1,email:email,at:Date.now(),chk:Date.now(),plano:j.plano||'',perfis:+j.perfis||0,exp:+j.exp||0};S.licMail=email;delete S.licFim;save();
  const from=S.licBack;S.licBack=null;
  go(from&&from.name!=='premium'?from.name:'home',from&&from.name!=='premium'?from.arg:undefined,{replace:true});
};
actions.licCupom=async b=>{
  const ci=$('#cup-code'),ei=$('#cup-email'),msg=$('#cupMsg'),cod=(ci?ci.value:'').trim(),email=(ei?ei.value:'').trim().toLowerCase();
  if(cod.replace(/[^A-Za-z0-9]/g,'').length<6){if(msg)msg.textContent='Digite o código do cupom.';return;}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){if(msg)msg.textContent='Digite um e-mail válido.';return;}
  if(b)b.disabled=true;if(msg)msg.textContent='Conferindo o cupom…';
  let j=null;
  try{j=await licCall('/cupom',email,{codigo:cod});}catch(e){j=null;}
  if(b)b.disabled=false;
  if(!j){if(msg)msg.textContent='Não consegui conferir agora. Veja se há internet e tente de novo.';return;}
  if(!j.ok){if(msg)msg.textContent=j.msg||'Cupom inválido.';return;}
  S.lic={ok:1,email:email,at:Date.now(),chk:Date.now(),plano:j.plano||'',perfis:+j.perfis||0,exp:+j.exp||0};S.licMail=email;delete S.licFim;save();
  const from=S.licBack;S.licBack=null;
  go(from&&from.name!=='premium'?from.name:'home',from&&from.name!=='premium'?from.arg:undefined,{replace:true});
};
actions.licOff=()=>{delete S.lic;save();render();};
function licPanelHTML(){
  if(!licOn())return '';
  return licensed()
   ?`<div class="panel"><h3>Versão completa</h3><p>✅ Ativa neste aparelho${S.lic&&S.lic.email?' ('+esc(maskMail(S.lic.email))+')':''}.${S.lic&&PLANO_NOME[S.lic.plano]?' Plano: '+esc(PLANO_NOME[S.lic.plano])+'.':''}${S.lic&&S.lic.exp?' Cupom válido até '+esc(new Date(S.lic.exp).toLocaleDateString('pt-BR'))+'.'+(S.lic.exp-Date.now()<3*864e5?' ⚠️ Está perto de vencer.':''):''}</p><div class="row"><button class="chip" data-act="licOff">Desativar neste aparelho</button></div>${supHTML()}</div>`
   :`${fimHTML()}<div class="panel"><h3>Versão completa</h3><p>Você está na versão gratuita (Letras, Leitura e Números, 1 aluno).</p><div class="row"><button class="btn primary" data-go="premium">Ver a versão completa</button></div></div>`;
}
/* confere a cada 3 dias se a assinatura continua ativa (cancelamento, atraso ou reembolso travam de novo). Sem internet, nada muda. */
async function licBoot(){
  if(!licOn()||!S.lic||!S.lic.ok||!S.lic.email)return;
  if(S.lic.exp&&S.lic.exp<=Date.now()){S.licFim={tipo:'cupom',em:S.lic.exp};delete S.lic;save();render();return;}
  if(Date.now()-(S.lic.chk||0)<3*864e5)return;
  try{
    const j=await licCall('/checar',S.lic.email);
    if(j&&j.ok){S.lic.chk=Date.now();if(j.plano){S.lic.plano=j.plano;S.lic.perfis=+j.perfis||0;}S.lic.exp=+j.exp||0;save();}
    else if(j&&j.revoked){S.licFim={tipo:S.lic.exp?'cupom':'assinatura',em:S.lic.exp||0};delete S.lic;save();render();}
  }catch(e){}
}
