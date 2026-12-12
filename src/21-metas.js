/* ========== metas individuais ========== */
screens.metas=m=>{
  if(!P)return go('who');
  const stat=g=>goalStatus(g);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Metas de ${esc(P.name)}</h2>
  <p class="msub">Metas individuais que entram no relatório (por exemplo, as do PEI ou do plano de acompanhamento). Quando a meta está ligada a uma área do app, o progresso é calculado pelas avaliações guiadas.</p>
  <div class="panel"><h3>Nova meta</h3>
  <label class="fl" for="g-text">Descrição</label><input id="g-text" class="inp" maxlength="120" placeholder="Ex.: Reconhecer todas as letras do alfabeto">
  <label class="fl" for="g-dom">Área do app ligada à meta</label>
  <select id="g-dom" class="inp"><option value="">Sem ligação (acompanho à mão)</option>${DOMS.filter(d=>d[0]!=='ing').map(d=>`<option value="${d[0]}">${esc(d[1])}</option>`).join('')}</select>
  <label class="fl" for="g-tg">Meta de acertos sozinha(o) na 1ª tentativa</label>
  <select id="g-tg" class="inp"><option value="60">60%</option><option value="80" selected>80%</option><option value="100">100%</option></select>
  <p class="warn" id="g-err" hidden>Escreva a descrição da meta.</p>
  <div class="row"><button class="btn primary" data-act="gadd" style="--c:var(--c-letras)">Adicionar meta</button></div></div>
  <div class="panel"><h3>Metas cadastradas</h3>
  ${P.goals.length?P.goals.map(g=>`<div class="goal"><div><b>${esc(g.text)}</b><small>${g.dom?esc(domName(g.dom))+' · meta '+g.target+'%':'Acompanhamento manual'} · ${esc(stat(g))}</small></div>
    ${g.dom?'':`<select class="inp gst" data-id="${esc(g.id)}" aria-label="Situação da meta"><option value="iniciar"${g.status==='iniciar'||!g.status?' selected':''}>Não iniciada</option><option value="andamento"${g.status==='andamento'?' selected':''}>Em andamento</option><option value="atingida"${g.status==='atingida'?' selected':''}>Atingida</option></select>`}
    <button class="chip" data-act="gdel" data-id="${esc(g.id)}">Remover</button></div>`).join(''):'<p>Nenhuma meta cadastrada ainda.</p>'}</div>`;
  $$('.gst',m).forEach(s=>s.onchange=()=>{const g=P.goals.find(x=>x.id===s.dataset.id);if(g){g.status=s.value;save();}});
};
actions.gadd=()=>{
  const t=$('#g-text').value.trim();
  if(!t){$('#g-err').hidden=false;$('#g-text').focus();return;}
  P.goals.push({id:'g'+Date.now().toString(36),text:t,dom:$('#g-dom').value,target:+$('#g-tg').value,status:'iniciar',created:Date.now()});
  save();screens.metas($('#main'));
};
actions.gdel=b=>{P.goals=P.goals.filter(g=>g.id!==b.dataset.id);save();screens.metas($('#main'));};


/* --- tema --- */
function applySkin(){document.documentElement.setAttribute('data-skin',normSkin(S.skin));document.body.classList.toggle('mundo',normSkin(S.skin)==='mundo');}
screens.skin=m=>{
  m.innerHTML=`<section class="hero"><h1>Quem vai estudar?</h1><p>Escolha o tema. Dá para trocar quando quiser.</p></section>
  <div class="skins">
<button class="skincard" data-act="skin" data-v="mundo" style="background:linear-gradient(160deg,#8EC9FF,#3F86F0);color:#0F1F66"><span class="sk-emo" aria-hidden="true">🦫🌎⭐</span><b>Mundo das Descobertas</b><small>Céu azul e a capivara Capi</small></button>
    <button class="skincard" data-act="skin" data-v="algodao" style="background:linear-gradient(135deg,#FFD3E8,#FF9CC9);color:#5A1F42"><span class="sk-emo" aria-hidden="true">🎀🍭🦄</span><b>Algodão-doce</b><small>Tudo em tons de rosa</small></button>
  <button class="skincard" data-act="skin" data-v="aventura" style="background:linear-gradient(135deg,#1B3A6B,#0B7285);color:#FFFFFF"><span class="sk-emo" aria-hidden="true">🦖🚀⚽</span><b>Aventura</b><small>Azul, verde e laranja</small></button>
  </div>`;
};
actions.skin=b=>{S.skin=normSkin(b.dataset.v);save();applySkin();sceneIdx=0;sfx.ok();if(view.name==='parents')syncAdult();else go('home',undefined,{replace:true});};
actions.skinpick=()=>go('skin');

