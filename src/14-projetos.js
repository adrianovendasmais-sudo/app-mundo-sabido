/* ========== v37: Ateliê de projetos (7+ anos) — sem "certo/errado": escolher, testar, receber pistas e explicar ========== */
const dayDiff=(a,b)=>Math.round((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/864e5);
function projOk(){
  if(!P||ageBand()==='pre')return false;
  const y=ageYears(P.birth);return y==null||y>=7;
}
const brl=n=>{n=Math.round(n*100)/100;return 'R$ '+(n%1?n.toFixed(2).replace('.',','):String(n));};
const PROJ=[
{id:'zoo',e:'🦁',t:'Meu zoológico',d:'Escolha os bichos, cuide dos espaços e do dinheiro.',steps:[
 {k:'pick',t:'Escolher o tema',q:'Que tipo de zoológico você quer criar?',opts:[['🌍','Savana'],['🌳','Floresta'],['🧊','Polo Norte'],['🌊','Mar']],why:'Por que você escolheu esse tema?'},
 {k:'scn',t:'Cada bicho no seu lugar',intro:'Os bichos chegaram! Teste onde cada um fica melhor. Cada tentativa traz uma pista.',items:[
  {q:'Onde o pinguim vai morar?',o:[['🧊 Área gelada','Combina! O pinguim vive em lugares frios e nada muito bem.',1],['🏜️ Área de deserto','Pista: no deserto faz muito calor e quase não tem água. O pinguim ficaria desconfortável. Que tal testar outro lugar?',0],['🌴 Floresta quente','Pista: lá é quente e úmido, bem diferente do frio de onde o pinguim vem.',0]]},
  {q:'Onde o camelo vai morar?',o:[['🏜️ Área de deserto','Combina! O camelo guarda gordura na corcova e aguenta muito tempo sem beber.',1],['🧊 Área gelada','Pista: o camelo vem de lugares quentes e secos. No gelo ele passaria frio.',0],['🌊 Lago grande','Pista: o camelo não é bom nadador e não precisa de tanta água. Tente outro lugar.',0]]},
  {q:'O que o leão vai comer?',o:[['🥩 Carne','Combina! O leão é carnívoro: precisa de carne para ter energia.',1],['🥬 Só alface','Pista: o leão tem dentes feitos para cortar carne. Só com alface ele ficaria com fome.',0],['🍌 Só frutas','Pista: frutas são ótimas para macacos, mas o leão precisa de outro tipo de comida.',0]]}]},
 {k:'budget',t:'Fazer o orçamento',q:'Você tem R$ 100 para a primeira semana. Escolha no que vai gastar.',budget:100,min:3,items:[['🥩','Comida para os bichos',40],['🛠️','Cercas novas',35],['🌿','Plantas e árvores',20],['🩺','Cuidados do veterinário',30],['🎨','Placas e cartazes',15],['🪑','Bancos para os visitantes',25]]},
 {k:'write',t:'Contar como pensei',q:'Como você decidiu o que escolher? Teve algo que você quis mudar no meio do caminho?',ph:'Escreva do seu jeito...'},
 {k:'write',t:'Dar um nome',q:'Qual é o nome do seu zoológico? Escreva uma frase para convidar as pessoas a visitar.',ph:'Ex.: Zoo Aventura, venha conhecer...'}]},
{id:'limonada',e:'🍋',t:'Minha barraca',d:'Planeje uma barraca: o que vender, quanto gastar e que preço cobrar.',steps:[
 {k:'pick',t:'Escolher o produto',q:'O que você vai vender na sua barraca?',opts:[['🍋','Limonada'],['🍇','Suco de uva'],['🍰','Bolo'],['🍿','Pipoca']],why:'Por que as pessoas vão querer comprar isso?'},
 {k:'budget',t:'Comprar o material',q:'Você tem R$ 40 para comprar o material. Escolha o que vai levar.',budget:40,min:4,items:[['🍋','Limões',12],['🍬','Açúcar',6],['🥤','Copos',8],['🧊','Gelo',5],['🫙','Jarra grande',10],['🪧','Cartaz colorido',4],['🥢','Canudos',7],['🧻','Guardanapos',3]]},
 {k:'scn',t:'Testar preços',intro:'Preço é uma decisão difícil. Teste as opções e leia as pistas.',items:[
  {q:'Você vende cada copo por R$ 0,50. Se vender 20 copos, quanto entra?',o:[['R$ 10','Isso! Dois copos dão R$ 1. Então 20 copos dão 10 reais.',1],['R$ 20','Pista: R$ 0,50 é metade de R$ 1. Então 20 copos dão a metade de 20.',0],['R$ 5','Pista: a cada 2 copos você ganha R$ 1. Quantos reais dão 20 copos?',0]]},
  {q:'E se você cobrar R$ 10 por copo?',o:[['Poucas pessoas vão comprar','Combina! Quando o preço é muito alto, muita gente desiste de comprar.',1],['Vai vender muito mais','Pista: pense em você: compraria um copo de limonada por R$ 10?',0],['Nada muda','Pista: o preço faz diferença para quem compra. Tente outra ideia.',0]]},
  {q:'E se você cobrar R$ 0,10 por copo?',o:[['Vende muito, mas ganha pouco','Combina! Muita gente compra, mas o dinheiro pode não cobrir o que você gastou.',1],['Ganha muito dinheiro','Pista: você gastou R$ 40 no material. Quantos copos precisaria vender a R$ 0,10 para cobrir isso?',0],['Ninguém vai querer','Pista: um preço baixo atrai compradores. O problema pode ser outro.',0]]}]},
 {k:'write',t:'Conversa com o cliente',q:'Um cliente diz: "Está caro!". O que você responde? E se sobrar produto no fim do dia, o que você faz?',ph:'Escreva do seu jeito...'},
 {k:'write',t:'Meu plano final',q:'Escreva seu plano: que preço vai cobrar, quantos copos pretende vender e como vai chamar os clientes.',ph:'Meu plano é...'}]},
{id:'feijao',e:'🌱',t:'Diário do feijão',d:'Plante de verdade e observe durante alguns dias. Volte para registrar.',steps:[
 {k:'do',t:'Plantar o feijão',q:'Pegue um copo, algodão molhado e um grão de feijão. Coloque o grão no algodão e deixe perto da janela. Peça ajuda a um adulto, se precisar.',note:'O que você acha que vai acontecer? Escreva sua previsão.',btn:'Já plantei!'},
 {k:'do',t:'Primeira observação',wait:2,q:'Passaram alguns dias. Olhe o seu feijão com calma. O algodão ainda está úmido? Ele mudou?',note:'O que você viu? Pode descrever ou comparar com o dia em que plantou.',btn:'Já observei!'},
 {k:'do',t:'Segunda observação',wait:2,q:'Observe de novo. Se tiver uma régua, meça o tamanho do broto ou da raiz.',note:'O que mudou desde a última vez? Se mediu, escreva o tamanho.',btn:'Já observei!'},
 {k:'write',t:'O que descobri',wait:1,q:'Sua previsão estava certa? O que a planta precisou para crescer? O que você faria diferente numa próxima vez?',ph:'Descobri que...'}]},
{id:'historia',e:'📖',t:'Minha história',d:'Crie uma história com personagem, problema e final. No fim, ouça ela pronta.',steps:[
 {k:'pick',t:'Escolher o personagem',q:'Quem é o personagem principal da sua história?',opts:[['🦸','Super-herói'],['🐉','Dragão'],['🧑‍🚀','Astronauta'],['🦊','Raposa esperta']],why:'Dê um nome ao personagem e diga uma coisa que ele faz muito bem.'},
 {k:'write',t:'O lugar',q:'Onde a história começa? Descreva o lugar para quem vai ler.',ph:'A história começa em...'},
 {k:'write',t:'O problema',q:'Qual problema aparece? Algo precisa dar errado para a história ficar interessante.',ph:'Um dia, aconteceu que...'},
 {k:'pick',t:'A ajuda',q:'Que ajuda aparece para resolver o problema?',opts:[['🧑‍🤝‍🧑','Um amigo'],['✨','Um objeto mágico'],['💡','Uma ideia inteligente'],['💪','Muita coragem']],why:'Conte como isso resolve o problema.'},
 {k:'write',t:'O final',q:'Como a história termina? O personagem mudou depois dessa aventura?',ph:'No final...'}]}
];
function psteps(id){return (P.proj&&P.proj[id]&&P.proj[id].s)||[];}
function pCount(id){return psteps(id).filter(Boolean).length;}
function pAvail(pr,i){
  const st=psteps(pr.id);
  if(st[i])return {ok:true,done:true};
  for(let k=0;k<i;k++)if(!st[k])return {ok:false,msg:'Termine a etapa anterior'};
  const w=pr.steps[i].wait||0,prev=i>0?st[i-1]:null;
  if(prev&&w>0){const dd=dayDiff(prev.d,today());if(dd<w)return {ok:false,msg:w-dd===1?'Volte amanhã':'Volte em '+(w-dd)+' dias'};}
  if(!w){const n=st.filter(x=>x&&x.d===today()).length;if(n>=2)return {ok:false,msg:'Por hoje chega! Volte amanhã'};}
  return {ok:true};
}
function pCommit(pr,i,ans,bonus){
  if(!P.proj)P.proj={};
  const p=P.proj[pr.id]||(P.proj[pr.id]={s:[]}),first=!p.s[i];
  ans.d=first?today():(p.s[i].d||today());
  p.s[i]=ans;
  let earned=0,fin=false;
  if(first){
    earned=2+(bonus?1:0);
    if(p.s.filter(Boolean).length===pr.steps.length&&!p.fin){p.fin=today();earned+=3;fin=true;}
  }
  save();if(earned)addStars(earned);
  return {earned:earned,fin:fin};
}
function projCardHTML(){
  if(!projOk())return '';
  const cur=PROJ.find(p=>pCount(p.id)>0&&pCount(p.id)<p.steps.length);
  const sub=cur?'Continue: '+cur.t+' ('+pCount(cur.id)+'/'+cur.steps.length+')':'Projetos de vários dias. Aqui você escolhe, testa e explica.';
  return '<div class="chalrow one"><button class="chal rec proj" data-go="proj"><span class="ci" aria-hidden="true">🛠️</span><span class="ct"><b>Ateliê de projetos</b><small>'+esc(sub)+'</small></span><span class="cb">Abrir</span></button></div>';
}
screens.proj=m=>{
  if(!projOk())return go('home',undefined,{replace:true});
  m.innerHTML=`${backBtn('home')}<h2 class="mtitle" style="--c:var(--c-mente)">Ateliê de projetos</h2>
  <p class="msub">Projetos de vários dias. Aqui não existe resposta certa ou errada: você escolhe, testa, muda de ideia e conta como pensou. As estrelas vêm do seu esforço.</p>
  <div class="acts" style="--c:var(--c-mente)">${PROJ.map(p=>{const n=pCount(p.id),t=p.steps.length;
    return `<button class="act" data-go="projv"${dataArg({id:p.id})}><span class="glyph sm" aria-hidden="true">${p.e}</span><span><b>${esc(p.t)}</b><small>${esc(p.d)} · ${n===t?'Concluído ✓':n?n+' de '+t+' etapas':t+' etapas'}</small></span></button>`;}).join('')}</div>
  <div class="row"><button class="chip" data-go="projfolio">📁 Meu portfólio</button></div>`;
};
screens.projv=(m,arg)=>{
  const pr=PROJ.find(x=>x.id===(arg&&arg.id));if(!pr||!projOk())return go('proj',undefined,{replace:true});
  m.innerHTML=`${backBtn('proj')}<h2 class="mtitle" style="--c:var(--c-mente)">${pr.e} ${esc(pr.t)}</h2><p class="msub">${esc(pr.d)}</p>
  <ol class="psteps">${pr.steps.map((s,i)=>{const a=pAvail(pr,i),cur=a.ok&&!a.done;
    const tag=a.done?'Feita ✓ (ver ou mudar)':cur?'Fazer agora':a.msg;
    return `<li>${a.ok?`<button class="pstep${cur?' cur':''}${a.done?' done':''}" data-go="projs"${dataArg({id:pr.id,i:i})}>`:'<div class="pstep lock">'}<span class="pn" aria-hidden="true">${a.done?'✓':i+1}</span><span class="pt"><b>${esc(s.t)}</b><small>${esc(tag)}</small></span>${a.ok?'</button>':'</div>'}</li>`;}).join('')}</ol>
  <div class="row"><button class="chip" data-go="projfolio">📁 Meu portfólio</button></div>`;
};
function projAnswerLines(pr,i,a){
  const s=pr.steps[i];if(!a)return [];
  if(s.k==='pick')return [(s.opts[a.v]?s.opts[a.v][0]+' '+s.opts[a.v][1]:'')+(a.w?' — '+a.w:'')];
  if(s.k==='scn')return s.items.map((it,j)=>{const o=it.o[a.c&&a.c[j]];return o?it.q+' → '+o[0]:'';}).filter(Boolean);
  if(s.k==='budget')return [(a.sel||[]).map(k=>s.items[k]?s.items[k][0]+' '+s.items[k][1]+' ('+brl(s.items[k][2])+')':'').join(', ')+'. Total: '+brl(a.tot||0)+' de '+brl(s.budget)+'.'];
  return [a.w||''].filter(Boolean);
}
function projStory(){
  const pr=PROJ.find(x=>x.id==='historia'),st=psteps('historia'),out=[];
  const pk=(i)=>{const a=st[i],s=pr.steps[i];return a&&s.opts[a.v]?s.opts[a.v]:null;};
  if(st[0]){const o=pk(0);out.push((o?'O personagem é '+o[1].toLowerCase()+'. ':'')+(st[0].w||''));}
  [1,2].forEach(i=>{if(st[i]&&st[i].w)out.push(st[i].w);});
  if(st[3]){const o=pk(3);out.push((o?'A ajuda foi: '+o[1].toLowerCase()+'. ':'')+(st[3].w||''));}
  if(st[4]&&st[4].w)out.push(st[4].w);
  return out.map(x=>x.trim()).filter(Boolean);
}
screens.projfolio=m=>{
  if(!projOk())return go('home',undefined,{replace:true});
  const any=PROJ.filter(p=>pCount(p.id)>0);
  m.innerHTML=`${backBtn('proj')}<h2 class="mtitle" style="--c:var(--c-mente)">Meu portfólio</h2><p class="msub">Tudo o que você criou e pensou nos projetos fica guardado aqui.</p>
  ${any.length?any.map(p=>`<section class="panel"><h3>${p.e} ${esc(p.t)} <small>${pCount(p.id)}/${p.steps.length}</small></h3>${p.steps.map((s,i)=>{const L=projAnswerLines(p,i,psteps(p.id)[i]);return L.length?`<div class="pf"><b>${esc(s.t)}</b>${L.map(x=>`<p>${esc(x)}</p>`).join('')}</div>`:'';}).join('')}
  ${p.id==='historia'&&projStory().length>1?`<div class="pf story2"><b>Minha história completa</b>${projStory().map(x=>`<p>${esc(x)}</p>`).join('')}<button class="btn noprint" id="pfListen">${ICON.speaker}<span>Ouvir minha história</span></button></div>`:''}</section>`).join(''):'<div class="panel"><p>Você ainda não guardou nada. Comece um projeto e volte aqui depois.</p><button class="btn primary" data-go="proj">Ver projetos</button></div>'}
  ${any.length?'<div class="row noprint"><button class="chip" data-act="print">Imprimir meu portfólio</button></div>':''}`;
  const b=$('#pfListen',m);if(b)b.onclick=()=>{sfx.tap();say(projStory().map(t=>({t:t})));};
};
screens.projs=(m,arg)=>{
  const pr=PROJ.find(x=>x.id===(arg&&arg.id)),i=arg&&arg.i,st=pr&&pr.steps[i];
  if(!st||!projOk())return go('proj',undefined,{replace:true});
  if(!pAvail(pr,i).ok)return go('projv',{id:pr.id},{replace:true});
  const old=psteps(pr.id)[i]||null;
  m.innerHTML=`${backBtn('projv',{id:pr.id})}<h2 class="mtitle" style="--c:var(--c-mente)">${pr.e} ${esc(pr.t)}</h2><p class="msub">Etapa ${i+1} de ${pr.steps.length}: ${esc(st.t)}</p><div class="panel" id="pbody"></div>`;
  const body=$('#pbody',m);
  const spk=t=>`<button class="btn noprint" type="button" id="pspk">${ICON.speaker}<span>Ouvir</span></button>`;
  const bindSpk=t=>{const b=$('#pspk',body);if(b)b.onclick=()=>{sfx.tap();say({t:t});};};
  const refocus=sel=>{const f=sel&&$(sel,body);if(f)try{f.focus({preventScroll:true});}catch(e){}};
  const end=(res,msg)=>{
    sfx.ok();if(res.fin)rain();
    const nx=i+1<pr.steps.length?pAvail(pr,i+1):null;
    body.innerHTML=`<div class="pend" role="status"><div class="pbig" aria-hidden="true">${res.fin?'🎉':'🌟'}</div><h3>${res.fin?'Projeto concluído!':'Etapa guardada!'}</h3><p>${esc(msg)}</p>${res.earned&&S.reinf==='stars'?`<p class="pstar">+${res.earned} ⭐ pelo seu esforço</p>`:''}
    <div class="row">${res.fin?'<button class="btn primary" data-go="projfolio">Ver meu portfólio</button>':nx&&nx.ok?`<button class="btn primary" data-go="projs"${dataArg({id:pr.id,i:i+1})}>Próxima etapa</button>`:`<p class="hint">${esc(nx&&nx.msg?nx.msg+' para a próxima etapa.':'')}</p>`}<button class="btn" data-go="projv"${dataArg({id:pr.id})}>Voltar ao projeto</button></div></div>`;
    const h=$('h3',body);if(h){h.setAttribute('tabindex','-1');h.focus();}
  };
  if(st.k==='pick'){
    let sel=old?old.v:-1,why=old&&old.w||'';
    const draw=()=>{
      body.innerHTML=`<h3 id="pq">${esc(st.q)}</h3>${spk()}<div class="popts" role="group" aria-labelledby="pq">${st.opts.map((o,k)=>`<button class="popt" data-k="${k}" aria-pressed="${sel===k}"><span aria-hidden="true">${o[0]}</span><b>${esc(o[1])}</b></button>`).join('')}</div>
      <label class="fl" for="pw">${esc(st.why)} <small>(se quiser)</small></label><textarea id="pw" class="inp" rows="3" maxlength="400">${esc(why)}</textarea>
      <p class="hint" id="pmsg" role="status"></p><button class="btn primary" id="pok">Guardar minha escolha</button>`;
      bindSpk(st.q);
      $$('.popt',body).forEach(b=>b.onclick=()=>{sfx.tap();sel=+b.dataset.k;draw();refocus('.popt[data-k="'+sel+'"]');});
      $('#pw',body).oninput=e=>{why=e.target.value;};
      $('#pok',body).onclick=()=>{if(sel<0){$('#pmsg',body).textContent='Escolha uma das opções primeiro.';return;}end(pCommit(pr,i,{v:sel,w:why.trim()},why.trim().length>=20),'Sua escolha e suas ideias já estão no portfólio. Você pode mudar quando quiser.');};
    };draw();
  }else if(st.k==='scn'){
    let j=0,chosen=old&&old.c?old.c.slice():[],tried=[],last=-1,pend=-1,xs=0;
    const draw=()=>{
      const it=st.items[j];
      body.innerHTML=`<p class="hint">${j===0?esc(st.intro)+' ':''}Situação ${j+1} de ${st.items.length}</p><h3 id="pq">${esc(it.q)}</h3>${spk()}<div class="popts one" role="group" aria-labelledby="pq">${it.o.map((o,k)=>`<button class="popt" data-k="${k}" aria-pressed="${pend===k}"><b>${esc(o[0])}</b></button>`).join('')}</div>
      <div class="clue" id="pclue" role="status" aria-live="polite">${pend>=0?`<span aria-hidden="true">${it.o[pend][2]?'🌟':'💡'}</span> ${esc(it.o[pend][1])}`:'Toque numa opção para testar e ver a pista.'}</div>
      <div class="row"><button class="btn primary" id="pok"${pend<0?' disabled aria-disabled="true"':''}>Escolher esta opção</button></div>`;
      bindSpk(it.q);
      $$('.popt',body).forEach(b=>b.onclick=()=>{sfx.tap();pend=+b.dataset.k;if(tried.indexOf(pend)<0)tried.push(pend);draw();refocus('.popt[data-k="'+pend+'"]');});
      $('#pok',body).onclick=()=>{
        if(pend<0)return;chosen[j]=pend;xs+=tried.length-1;tried=[];pend=-1;
        if(j+1<st.items.length){j++;draw();const h=$('#pq',body);if(h){h.setAttribute('tabindex','-1');h.focus();}}
        else end(pCommit(pr,i,{c:chosen},xs>0),xs>0?'Você testou '+(xs+st.items.length)+' opções antes de decidir. Testar é uma ótima forma de aprender!':'Você fez suas escolhas. Da próxima vez, teste outras opções para ver as pistas.');
      };
    };draw();
  }else if(st.k==='budget'){
    let sel=old&&old.sel?old.sel.slice():[];
    const tot=()=>sel.reduce((a,k)=>a+st.items[k][2],0);
    const draw=()=>{
      const t=tot(),left=st.budget-t;
      body.innerHTML=`<h3 id="pq">${esc(st.q)}</h3>${spk()}<div class="popts one" role="group" aria-labelledby="pq">${st.items.map((o,k)=>`<button class="popt" data-k="${k}" aria-pressed="${sel.indexOf(k)>=0}"><span aria-hidden="true">${o[0]}</span><b>${esc(o[1])}</b><i>${brl(o[2])}</i></button>`).join('')}</div>
      <div class="clue" role="status" aria-live="polite"><span aria-hidden="true">${left<0?'💡':'💰'}</span> Gasto: ${brl(t)} de ${brl(st.budget)}. ${left<0?'Pista: passou '+brl(-left)+'. Tire algum item ou troque por um mais barato.':left===0?'Você usou todo o dinheiro.':'Ainda sobram '+brl(left)+'.'}</div>
      <p class="hint" id="pmsg" role="status"></p><button class="btn primary" id="pok">Guardar meu orçamento</button>`;
      bindSpk(st.q);
      $$('.popt',body).forEach(b=>b.onclick=()=>{sfx.tap();const k=+b.dataset.k,p=sel.indexOf(k);if(p>=0)sel.splice(p,1);else sel.push(k);draw();refocus('.popt[data-k="'+k+'"]');});
      $('#pok',body).onclick=()=>{
        if(tot()>st.budget){$('#pmsg',body).textContent='Ainda passou do dinheiro. Tire ou troque algum item e tente de novo.';return;}
        if(sel.length<st.min){$('#pmsg',body).textContent='Escolha pelo menos '+st.min+' itens para o seu projeto funcionar.';return;}
        const l=st.budget-tot();
        end(pCommit(pr,i,{sel:sel.slice(),tot:tot()},sel.length>=st.min+1),l>0?'Seu orçamento fechou e ainda sobraram '+brl(l)+'. Será que a sobra pode servir para algo?':'Seu orçamento fechou certinho, sem sobrar nada.');
      };
    };draw();
  }else{
    const isDo=st.k==='do';let txt=old&&old.w||'';
    body.innerHTML=`<h3 id="pq">${esc(st.q)}</h3>${spk()}${isDo?`<label class="fl" for="pw">${esc(st.note)} <small>(se quiser)</small></label>`:`<label class="fl" for="pw">Sua resposta</label>`}
    <textarea id="pw" class="inp" rows="${isDo?3:5}" maxlength="600" placeholder="${esc(st.ph||'Escreva do seu jeito...')}">${esc(txt)}</textarea>
    <p class="hint" id="pmsg" role="status"></p><button class="btn primary" id="pok">${esc(isDo?st.btn:'Guardar')}</button>`;
    bindSpk(st.q);
    $('#pw',body).oninput=e=>{txt=e.target.value;};
    $('#pok',body).onclick=()=>{
      const w=txt.trim();
      if(!isDo&&w.length<3){$('#pmsg',body).textContent='Escreva pelo menos uma frase curta.';return;}
      end(pCommit(pr,i,{w:w},w.length>=40),isDo?'Registro guardado. Observar com calma é como cientistas trabalham.':'Suas palavras já estão no portfólio.'+(w.length>=40?' Você explicou com detalhes!':''));
    };
  }
};

