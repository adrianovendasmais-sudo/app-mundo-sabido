/* ========== área profissional: marca, relatório com gráficos e painel de alunos ========== */
/* ---- marca do profissional / escola (aparece no cabeçalho do relatório) ---- */
const brand=()=>S.brand||{};
function brandHeadHTML(){
  const b=brand();if(!b.nome&&!b.logo)return '';
  const info=[b.reg,b.contato,b.cidade].filter(Boolean).map(esc).join(' · ');
  return `<div class="brandhead">${b.logo?`<img src="${b.logo}" alt="Logo de ${esc(b.nome||'profissional')}">`:''}<div><b>${esc(b.nome||'')}</b>${info?`<span>${info}</span>`:''}</div></div>`;
}
function brandFootHTML(){
  const b=brand();if(!b.nome&&!b.contato)return '';
  return `<p class="foot brandfoot">${[b.nome,b.reg,b.contato,b.cidade].filter(Boolean).map(esc).join(' · ')}</p>`;
}
function brandPanelHTML(){
  const b=brand();
  return `<div class="panel" id="brandPanel"><h3>Minha marca nos relatórios${proLock()}</h3>
  <p>Nome, registro profissional e contato aparecem no cabeçalho do relatório impresso. Ficam só neste aparelho.</p>
  <label class="fl" for="br-nome">Nome do profissional ou da escola</label><input id="br-nome" class="inp" maxlength="80" value="${esc(b.nome||'')}" autocomplete="off">
  <label class="fl" for="br-reg">Registro profissional (opcional, ex.: CRP, CRPPSP ou RM)</label><input id="br-reg" class="inp" maxlength="40" value="${esc(b.reg||'')}" autocomplete="off">
  <label class="fl" for="br-contato">Contato (telefone ou e-mail)</label><input id="br-contato" class="inp" maxlength="80" value="${esc(b.contato||'')}" autocomplete="off">
  <label class="fl" for="br-cidade">Cidade (opcional)</label><input id="br-cidade" class="inp" maxlength="50" value="${esc(b.cidade||'')}" autocomplete="off">
  <div class="brandlogo" id="brLogoBox">${b.logo?`<img src="${b.logo}" alt="Logo atual">`:'<span class="hint">Sem logo</span>'}</div>
  <div class="row"><label class="btn" for="br-logo" style="cursor:pointer">${b.logo?'Trocar logo':'Escolher logo'}</label><input id="br-logo" type="file" accept="image/png,image/jpeg,image/webp" hidden>${b.logo?'<button class="btn" data-act="brandLogoOff">Tirar logo</button>':''}</div>
  <p class="hint" id="brandMsg" role="status"></p></div>`;
}
function brandSave(){
  const g=id=>{const e=document.getElementById(id);return e?e.value.trim():'';};
  S.brand=Object.assign({},S.brand||{},{nome:g('br-nome'),reg:g('br-reg'),contato:g('br-contato'),cidade:g('br-cidade')});save();
  const m=$('#brandMsg');if(m)m.textContent='Salvo.';
}
function brandLogoFile(f){
  const m=$('#brandMsg');if(!f)return;
  if(f.size>6e6){if(m)m.textContent='Imagem muito grande. Use uma de até 6 MB.';return;}
  const rd=new FileReader();
  rd.onload=()=>{const im=new Image();im.onload=()=>{
    try{
      const W=360,H=140,k=Math.min(1,W/im.width,H/im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));
      const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);
      S.brand=Object.assign({},S.brand||{},{logo:c.toDataURL('image/png')});save();
      const box=$('#brLogoBox');if(box)box.innerHTML='<img src="'+S.brand.logo+'" alt="Logo atual">';
      if(m)m.textContent='Logo salva.';
    }catch(e){if(m)m.textContent='Não consegui usar essa imagem.';}
  };im.onerror=()=>{if(m)m.textContent='Não consegui abrir essa imagem.';};im.src=rd.result;};
  rd.onerror=()=>{if(m)m.textContent='Não consegui ler o arquivo.';};rd.readAsDataURL(f);
}
actions.brandLogoOff=()=>{if(S.brand){delete S.brand.logo;save();}render();};
(function(){const orig=screens.parents;screens.parents=m=>{orig(m);
  const lp=m.querySelector('.panel');if(!lp)return;
  const pans=m.querySelectorAll('.panel');let anchor=pans[0];
  anchor.insertAdjacentHTML('afterend',brandPanelHTML());
  ['br-nome','br-reg','br-contato','br-cidade'].forEach(id=>{const e=document.getElementById(id);if(e)e.onchange=brandSave;if(e)e.oninput=()=>{clearTimeout(brandSave.t);brandSave.t=setTimeout(brandSave,500);};});
  const lg=document.getElementById('br-logo');if(lg)lg.onchange=()=>brandLogoFile(lg.files&&lg.files[0]);
};})();

/* ---- relatório: resumo, gráfico por área e evolução ---- */
const BCOL={aut:'#2f8f4e',des:'#d28a00',apo:'#c2410c',insuf:'#8a8a8a'};
function summaryHTML(R){
  const st=R.st;if(!st.length)return '';
  const n=st.reduce((a,s)=>a+s.n,0),c=st.reduce((a,s)=>a+s.c,0),p=n?Math.round(100*c/n):0;
  const fortes=st.filter(s=>s.n>=3&&s.p>=80).sort((a,b)=>b.p-a.p).slice(0,3).map(s=>s.name);
  const atencao=st.filter(s=>s.n>=3&&s.p<50).sort((a,b)=>a.p-b.p).slice(0,3).map(s=>s.name);
  const li=a=>a.length?'<ul>'+a.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<p class="foot" style="margin:2px 0">nenhuma área nessa faixa</p>';
  return `<div class="kpis"><div class="kpi"><b>${p}%</b><span>acertos na 1ª tentativa</span></div><div class="kpi"><b>${n}</b><span>itens respondidos</span></div><div class="kpi"><b>${st.length}</b><span>áreas observadas</span></div></div>
  <div class="two"><div><h3 class="sm">Pontos fortes</h3>${li(fortes)}</div><div><h3 class="sm">Pontos de atenção</h3>${li(atencao)}</div></div>`;
}
function areaChart(st){
  if(!st.length)return '';
  return `<div class="achart" role="img" aria-label="Gráfico de desempenho por área">${st.map(s=>`<div class="arow"><span class="an">${esc(s.name)}</span><span class="ab"><i style="width:${Math.max(2,s.p)}%;background:${BCOL[s.b]||BCOL.insuf}"></i></span><span class="av">${s.p}%<small> (${s.c}/${s.n})</small></span></div>`).join('')}
  <div class="alegend"><span><i style="background:${BCOL.aut}"></i>80% ou mais</span><span><i style="background:${BCOL.des}"></i>50% a 79%</span><span><i style="background:${BCOL.apo}"></i>abaixo de 50%</span><span><i style="background:${BCOL.insuf}"></i>poucos itens</span></div></div>`;
}
const LCOL=['#1f5fbf','#c2410c','#2f8f4e','#7c3aed','#b8860b','#0e7490','#be185d','#4b5563','#65a30d','#9a3412'];
function evolChart(){
  const ev=evolution();if(ev.cols.length<2||!ev.rows.length)return '';
  const W=700,H=250,L=44,R=190,T=14,B=44,n=ev.cols.length,x=i=>L+(W-L-R)*(i/(n-1)),y=p=>T+(H-T-B)*(1-p/100);
  let g='';[0,25,50,75,100].forEach(v=>{g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#d9d9d9" stroke-width="1"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="#555">${v}%</text>`;});
  ev.cols.forEach((c,i)=>{g+=`<text x="${x(i)}" y="${H-B+18}" text-anchor="middle" font-size="11" fill="#555">${esc(fmtDate(c.s.ts).slice(0,5))}</text>`;});
  let lines='',lab='';
  ev.rows.forEach((r,k)=>{
    const col=LCOL[k%LCOL.length],pts=r.v.map((v,i)=>v?[x(i),y(v.p)]:null);
    let d='';pts.forEach(p=>{if(p)d+=(d?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1);});
    lines+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2"/>`+pts.map(p=>p?`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="${col}"/>`:'').join('');
  });
  const ends=ev.rows.map((r,k)=>{let li=-1;r.v.forEach((v,i)=>{if(v)li=i;});return {k:k,name:r.name,yy:li>=0?y(r.v[li].p):0};}).sort((a,b)=>a.yy-b.yy);
  let last=-99;ends.forEach(e=>{let yy=Math.max(e.yy,last+13);last=yy;lab+=`<text x="${W-R+8}" y="${yy+4}" font-size="11" fill="${LCOL[e.k%LCOL.length]}" font-weight="700">${esc(e.name.length>28?e.name.slice(0,27)+'…':e.name)}</text>`;});
  return `<div class="evchart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do desempenho por área entre as aplicações" xmlns="http://www.w3.org/2000/svg">${g}${lines}${lab}</svg></div>`;
}
/* encaixa as novas partes no relatório existente */
(function(){
  const sh=sheetHTML;
  sheetHTML=function(R){
    let h=sh(R);
    h=h.replace('<h2>Relatório de observação pedagógica</h2>',brandHeadHTML()+'<h2>Relatório de observação pedagógica</h2>');
    h=h.replace('<h3>Desempenho por área</h3>','<h3>Resumo</h3>'+summaryHTML(R)+'<h3>Desempenho por área</h3>'+areaChart(R.st));
    h=h.replace('<h3>Evolução entre aplicações</h3>','<h3>Evolução entre aplicações</h3>'+evolChart());
    h=h.replace('<p class="foot">Contém dados pessoais',brandFootHTML()+'<p class="foot">Contém dados pessoais');
    return h;
  };
  const rt=reportText;
  reportText=function(R){const b=brand(),t=rt(R);return (b.nome?[b.nome,b.reg,b.contato,b.cidade].filter(Boolean).join(' | ')+'\n':'')+t;};
  const rp=screens.report;
  screens.report=function(m,arg){if(P&&P.rep&&!P.rep.by&&brand().nome)P.rep.by=brand().nome+(brand().reg?' ('+brand().reg+')':'');rp(m,arg);};
})();

/* ---- painel de alunos: busca, filtros, status e atalhos ---- */
let PQ='',PTUR='',PST='',PSORT='nome';
const DAY=864e5;
function painelRows(){
  const t0=new Date();t0.setHours(0,0,0,0);const hoje=t0.getTime();
  return S.profiles.map(p=>{
    const lg=p.log&&p.log.length?p.log[p.log.length-1].ts:0,dias=lg?Math.floor((hoje-new Date(lg).setHours(0,0,0,0))/DAY):null;
    const st=!lg?'nunca':dias<=0?'hoje':dias<=7?'semana':'parado';
    const done=(p.sessions||[]).filter(s=>s.done),ls=done.length?done[done.length-1].ts:0;
    const rounds=Object.keys(p.rounds||{}).reduce((s,k)=>s+(+p.rounds[k]||0),0);
    return {id:p.id,name:p.name||'',klass:p.klass||'',grade:p.grade||'',lg:lg,dias:dias,st:st,ls:ls,nsess:done.length,rounds:rounds,stars:p.stars||0,streak:(p.streak&&p.streak.last&&(dias!=null&&dias<=1))?(p.streak.n||0):0};
  });
}
const PST_LAB={hoje:'Ativo hoje',semana:'Ativo na semana',parado:'Parado',nunca:'Sem atividade'};
function painelList(){
  let r=painelRows();
  const q=PQ.trim().toLowerCase();
  if(q)r=r.filter(x=>(x.name+' '+x.klass+' '+x.grade).toLowerCase().indexOf(q)>=0);
  if(PTUR)r=r.filter(x=>x.klass===PTUR);
  if(PST)r=r.filter(x=>PST==='ativos'?(x.st==='hoje'||x.st==='semana'):x.st===PST);
  r.sort((a,b)=>PSORT==='ultima'?(b.lg-a.lg):PSORT==='rodadas'?(b.rounds-a.rounds):PSORT==='parados'?((b.dias==null?9999:b.dias)-(a.dias==null?9999:a.dias)):a.name.localeCompare(b.name,'pt-BR'));
  return r;
}
function painelCards(){
  const r=painelList();
  if(!r.length)return '<p class="hint">Nenhum aluno encontrado com esses filtros.</p>';
  return r.map(x=>`<article class="pcard st-${x.st}"><div class="pc-h"><b>${esc(x.name)}</b><span class="pst ${x.st}">${PST_LAB[x.st]}</span></div>
  <p class="pc-s">${[x.klass,x.grade].filter(Boolean).map(esc).join(' · ')||'sem turma'}</p>
  <p class="pc-m">${x.lg?'Última atividade: '+fmtDate(x.lg)+(x.dias>0?' ('+x.dias+(x.dias===1?' dia':' dias')+' atrás)':' (hoje)'):'Ainda não usou o app'}<br>${x.rounds} ${x.rounds===1?'rodada':'rodadas'} · ${x.streak?x.streak+' dias seguidos · ':''}${x.nsess?x.nsess+(x.nsess===1?' avaliação guiada':' avaliações guiadas')+' (última '+fmtDate(x.ls)+')':'sem avaliação guiada'}</p>
  <div class="row"><button class="btn primary" data-act="pRep" data-id="${esc(x.id)}">Relatório</button><button class="btn" data-act="pAv" data-id="${esc(x.id)}">Avaliar</button></div></article>`).join('');
}
screens.painel=m=>{
  if(!P)return go('who');
  const all=painelRows(),ts=turmas();
  const ativos=all.filter(x=>x.st==='hoje'||x.st==='semana').length,parados=all.filter(x=>x.st==='parado').length,nunca=all.filter(x=>x.st==='nunca').length;
  const mes=Date.now()-30*DAY,aval=S.profiles.reduce((a,p)=>a+(p.sessions||[]).filter(s=>s.done&&s.ts>=mes).length,0);
  m.innerHTML=`${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Painel de alunos</h2>
  <p class="msub">Veja quem está estudando, quem parou e vá direto ao relatório ou à avaliação de cada aluno.</p>
  <div class="kpis pk"><div class="kpi"><b>${all.length}</b><span>alunos</span></div><div class="kpi"><b>${ativos}</b><span>ativos nos últimos 7 dias</span></div><div class="kpi${parados?' warn':''}"><b>${parados}</b><span>parados há mais de 7 dias</span></div><div class="kpi"><b>${aval}</b><span>avaliações nos últimos 30 dias</span></div></div>
  ${parados+nunca?`<div class="panel palert" role="status"><p><b>${parados?parados+(parados===1?' aluno está':' alunos estão')+' sem atividade há mais de 7 dias.':''}${nunca?' '+nunca+(nunca===1?' aluno ainda não usou':' alunos ainda não usaram')+' o app.':''}</b></p><div class="row"><button class="btn" data-act="pFiltro" data-v="parado">Ver parados</button>${nunca?'<button class="btn" data-act="pFiltro" data-v="nunca">Ver sem atividade</button>':''}</div></div>`:''}
  <div class="panel"><label class="fl" for="pq">Buscar aluno</label><input id="pq" class="inp" type="search" placeholder="Nome, turma ou ano" value="${esc(PQ)}" autocomplete="off">
  <div class="pfil"><div><label class="fl" for="pt">Turma</label><select id="pt" class="inp"><option value="">Todas</option>${ts.map(t=>`<option value="${esc(t)}"${t===PTUR?' selected':''}>${esc(t)}</option>`).join('')}</select></div>
  <div><label class="fl" for="ps">Situação</label><select id="ps" class="inp">${[['','Todas'],['ativos','Ativos (7 dias)'],['hoje','Ativos hoje'],['parado','Parados'],['nunca','Sem atividade']].map(o=>`<option value="${o[0]}"${o[0]===PST?' selected':''}>${o[1]}</option>`).join('')}</select></div>
  <div><label class="fl" for="po">Ordenar por</label><select id="po" class="inp">${[['nome','Nome'],['ultima','Atividade mais recente'],['parados','Parados há mais tempo'],['rodadas','Mais rodadas']].map(o=>`<option value="${o[0]}"${o[0]===PSORT?' selected':''}>${o[1]}</option>`).join('')}</select></div></div></div>
  <div class="pgrid" id="plist">${painelCards()}</div>
  <div class="row"><button class="btn" data-go="turma">Relatório da turma</button><button class="btn" data-go="escola">Painel da escola</button></div>`;
  const redraw=()=>{const l=$('#plist',m);if(l)l.innerHTML=painelCards();};
  $('#pq',m).oninput=e=>{PQ=e.target.value;redraw();};
  $('#pt',m).onchange=e=>{PTUR=e.target.value;redraw();};
  $('#ps',m).onchange=e=>{PST=e.target.value;redraw();};
  $('#po',m).onchange=e=>{PSORT=e.target.value;redraw();};
};
actions.pFiltro=b=>{PST=b.dataset.v;render();};
actions.pRep=b=>{setProfile(b.dataset.id);go('report');};
actions.pAv=b=>{setProfile(b.dataset.id);go('aval');};
