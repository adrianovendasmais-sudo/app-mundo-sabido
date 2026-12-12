/* ========== relatório ========== */
const DOMS=[['letra','Reconhecimento de letras'],['fon','Consciência fonológica (letra inicial)'],['silc','Consciência silábica'],['ler','Leitura de palavras'],
  ['comp','Compreensão de frases e histórias'],['calc','Cálculo'],['aten','Atenção visual'],['mem','Memória de trabalho visual'],
  ['log','Padrões e raciocínio lógico'],['viso','Quebra-cabeça (visuoespacial)'],['ling','Linguagem e vocabulário'],['hora','Hora e tempo'],['din','Dinheiro e consumo'],['for','Cores, formas e tamanhos'],['ort','Ortografia'],['rac','Raciocínio lógico-matemático'],['ing','Inglês (vocabulário)']];
const BAND={insuf:'Poucos itens',aut:'Com autonomia',des:'Em desenvolvimento',apo:'Precisa de apoio'};
const band=(n,p)=>n<3?'insuf':p>=80?'aut':p>=50?'des':'apo';
const median=a=>{if(!a.length)return null;const s=a.slice().sort((x,y)=>x-y),h=Math.floor(s.length/2);return s.length%2?s[h]:(s[h-1]+s[h])/2;};
const fmtS=ms=>ms==null?'–':(ms/1000).toFixed(1).replace('.',',')+' s';
const fmtMin=ms=>ms<60000?Math.max(1,Math.round(ms/1000))+' s':Math.round(ms/60000)+' min';
const fmtDate=ts=>new Date(ts).toLocaleDateString('pt-BR');
const isItem=e=>e.ok1!==null&&e.ok1!==undefined;
const domName=k=>(DOMS.find(d=>d[0]===k)||['',k])[1];
function ageText(b){
  if(!b)return '';
  const d=new Date(b+'T00:00:00');if(isNaN(d))return '';
  const n=new Date();let y=n.getFullYear()-d.getFullYear(),mo=n.getMonth()-d.getMonth();
  if(n.getDate()<d.getDate())mo--;
  if(mo<0){y--;mo+=12;}
  if(y<0)return '';
  return y+' anos'+(mo?' e '+mo+(mo===1?' mês':' meses'):'');
}
function stats(E){
  const out=[];
  DOMS.forEach(d=>{
    const it=E.filter(e=>e.dom===d[0]&&isItem(e));
    if(!it.length)return;
    const c=it.filter(e=>e.ok1).length;
    out.push({k:d[0],name:d[1],n:it.length,c:c,p:Math.round(100*c/it.length),
      ms:median(it.map(e=>e.ms).filter(x=>typeof x==='number')),ou:it.filter(e=>e.listens>0).length,
      supN:it.filter(e=>e.sup!=null).length,sup:it.filter(e=>e.sup>0).length,b:band(it.length,100*c/it.length)});
  });
  return out;
}
function observations(E,st){
  const o=[],ok=st.filter(s=>s.n>=3);
  const low=ok.filter(s=>s.p<50).map(s=>s.name+' ('+s.p+'%)');
  const high=ok.filter(s=>s.p>=80).map(s=>s.name+' ('+s.p+'%)');
  if(low.length)o.push('Áreas com mais respostas incorretas na 1ª tentativa: '+low.join('; ')+'.');
  if(high.length)o.push('Áreas realizadas com autonomia: '+high.join('; ')+'.');
  const mAll=median(E.filter(e=>isItem(e)&&typeof e.ms==='number').map(e=>e.ms));
  if(mAll){
    const slow=st.filter(s=>s.n>=3&&s.ms!=null&&s.ms>mAll*1.6).map(s=>s.name+' ('+fmtS(s.ms)+')');
    o.push('Tempo mediano de resposta: '+fmtS(mAll)+(slow.length?'. Mais lento em: '+slow.join('; ')+'.':'.'));
  }
  const it=E.filter(isItem);
  if(it.length)o.push('Usou o botão Ouvir em '+Math.round(100*it.filter(e=>e.listens>0).length/it.length)+'% dos itens.');
  const sN=it.filter(e=>e.sup!=null);
  if(sN.length){
    const s1=sN.filter(e=>e.sup>0).length;
    const more=st.filter(s=>s.supN>=3&&s.sup/s.supN>=0.5).map(s=>s.name);
    o.push('Apoio do adulto registrado em '+sN.length+' itens: '+s1+' com dica ou ajuda ('+Math.round(100*s1/sN.length)+'%).'+(more.length?' Mais apoio em: '+more.join('; ')+'.':''));
  }
  const multi=E.filter(e=>!e.sid&&isItem(e)&&e.tries>1).length;
  if(multi)o.push('Na prática livre, precisou de mais de uma tentativa em '+multi+' itens.');
  const pz=E.filter(e=>e.mod==='pausa');
  if(pz.length)o.push('Pediu pausa '+pz.length+(pz.length===1?' vez':' vezes')+' (tempo total: '+fmtMin(pz.reduce((a,e)=>a+(e.ms||0),0))+').');
  const pairs=[['B','D'],['P','Q'],['M','N'],['F','V'],['T','D'],['C','G'],['S','Z']];
  const conf=E.filter(e=>e.ok1===false&&(e.dom==='letra'||e.dom==='fon')&&e.err&&e.err.length&&pairs.some(p=>(p[0]===e.ans&&p[1]===e.err[0])||(p[1]===e.ans&&p[0]===e.err[0])));
  if(conf.length)o.push('Troca entre letras de grafia ou som parecidos em '+conf.length+' item(ns) (por exemplo b/d, p/q, m/n, f/v). Vale observar com atenção.');
  return o;
}
const selEntries=sel=>sel==='all'?P.log:sel==='free'?P.log.filter(e=>!e.sid):P.log.filter(e=>e.sid===sel);
function repSel(arg){
  if(arg&&arg.sel)return arg.sel;
  const ss=P.sessions.filter(s=>P.log.some(e=>e.sid===s.id));
  return ss.length?ss[ss.length-1].id:'all';
}

/* evolução entre aplicações e metas */
const guidedSessions=()=>P.sessions.filter(s=>P.log.some(e=>e.sid===s.id&&isItem(e)));
function evolution(){
  const cols=guidedSessions().slice(-6).map(s=>({s:s,st:stats(P.log.filter(e=>e.sid===s.id))}));
  const rows=DOMS.map(d=>({name:d[1],v:cols.map(c=>{const x=c.st.find(y=>y.k===d[0]);return x?{p:x.p,n:x.n}:null;})})).filter(r=>r.v.some(Boolean));
  return {cols:cols,rows:rows};
}
function goalSeries(g){
  if(!g.dom)return [];
  return guidedSessions().map(s=>{
    const it=P.log.filter(e=>e.sid===s.id&&e.dom===g.dom&&isItem(e));
    if(!it.length)return null;
    return {ts:s.ts,p:Math.round(100*it.filter(e=>e.ok1&&!(e.sup>0)).length/it.length),n:it.length};
  }).filter(Boolean);
}
function goalStatus(g){
  if(!g.dom)return ({iniciar:'Não iniciada',andamento:'Em andamento',atingida:'Atingida'})[g.status||'iniciar'];
  const s=goalSeries(g);
  if(!s.length)return 'Sem aplicação ainda';
  const l=s[s.length-1];
  return l.n<3?'Poucos itens':l.p>=g.target?'Atingida':'Em andamento';
}

function buildReport(sel){
  const E=selEntries(sel),st=stats(E),ts=E.map(e=>e.ts);
  return {sel:sel,E:E,st:st,sess:P.sessions.find(s=>s.id===sel)||null,
    errs:E.filter(e=>e.ok1===false).map(e=>({dom:domName(e.dom),lab:e.lab,got:(e.err||[]).join(', '),ans:e.ans})),
    puz:E.filter(e=>e.dom==='viso'),obs:observations(E,st),pauses:E.filter(e=>e.mod==='pausa'),
    from:ts.length?Math.min.apply(null,ts):null,to:ts.length?Math.max.apply(null,ts):null,total:E.filter(isItem).length};
}
function modeText(R){
  if(R.sess)return 'Avaliação guiada, Forma '+R.sess.form+' (faixa '+BAND_NAME[R.sess.band||'m1']+'), de '+fmtDate(R.sess.ts)+'. Uma tentativa por item e sem informar acerto ou erro à criança.'+(R.sess.done?'':' Aplicação parcial.');
  if(R.sel==='free')return 'Prática livre. A criança pode tentar de novo até acertar; o relatório considera só a 1ª tentativa.';
  return 'Todos os registros (avaliações guiadas e prática livre). A prática livre permite novas tentativas; o relatório considera só a 1ª tentativa.';
}
function sessionRows(){
  return P.sessions.filter(s=>P.log.some(e=>e.sid===s.id)).map(s=>({
    date:fmtDate(s.ts),form:s.form,band:BAND_NAME[s.band||'m1'],note:s.note||'',parts:s.blocks.map(k=>(blocksFor(s.band||'m1').find(b=>b.k===k)||{t:k}).t).join(', '),
    n:P.log.filter(e=>e.sid===s.id&&isItem(e)).length,done:s.done}));
}
const AN_F=[['queixa','Motivo da avaliação / queixa'],['escola','Escola e situação escolar'],['saude','Saúde, audição, visão e desenvolvimento'],['hist','Histórico familiar e de aprendizagem'],['apoio','Acompanhamentos e apoios (terapias, laudos)'],['obj','Objetivos e expectativas']];
function anamneseHTML(){
  const a=P.an||{},f=AN_F.filter(x=>a[x[0]]&&a[x[0]].trim());
  if(!f.length)return '';
  return '<h3>Dados e histórico do aluno (anamnese resumida)</h3><ul>'+f.map(x=>'<li><b>'+x[1]+':</b> '+esc(a[x[0]])+'</li>').join('')+'</ul>';
}
function sheetHTML(R){
  const age=ageText(P.birth),rows=R.st,hasSup=rows.some(s=>s.supN>0);
  const tbl=rows.length?`<div class="tw"><table><thead><tr><th>Área</th><th>Acertos na 1ª tentativa</th><th>Desempenho</th><th>Tempo mediano</th><th>Usou Ouvir</th>${hasSup?'<th>Com apoio</th>':''}<th>Situação</th></tr></thead><tbody>
    ${rows.map(s=>`<tr><td>${esc(s.name)}</td><td>${s.c} de ${s.n}</td><td><div class="bar" aria-hidden="true"><i style="width:${s.p}%"></i></div>${s.p}%</td><td>${fmtS(s.ms)}</td><td>${Math.round(100*s.ou/s.n)}%</td>${hasSup?`<td>${s.supN?s.sup+' de '+s.supN:'–'}</td>`:''}<td><span class="bd ${s.b}">${BAND[s.b]}</span></td></tr>`).join('')}</tbody></table></div>
    <p class="foot">As situações são só uma ajuda visual: 80% ou mais, com autonomia; de 50% a 79%, em desenvolvimento; abaixo de 50%, precisa de apoio. Com menos de 3 itens na área, aparece “poucos itens”. Não são notas de corte por idade e não indicam diagnóstico.</p>`
    :'<p>Ainda não há respostas registradas para esta seleção.</p>';
  const errs=R.errs.length?`<h3>Itens errados na 1ª tentativa</h3><div class="tw"><table><thead><tr><th>Área</th><th>Item</th><th>Resposta da criança</th><th>Resposta esperada</th></tr></thead><tbody>
    ${R.errs.slice(0,40).map(e=>`<tr><td>${esc(e.dom)}</td><td>${esc(e.lab)}</td><td>${esc(e.got)}</td><td>${esc(e.ans)}</td></tr>`).join('')}</tbody></table></div>${R.errs.length>40?`<p class="foot">Mostrando 40 de ${R.errs.length}. A planilha (CSV) traz todos.</p>`:''}`:'';
  const puz=R.puz.length?`<h3>Quebra-cabeça</h3><div class="tw"><table><thead><tr><th>Data</th><th>Peças</th><th>Trocas feitas</th><th>Trocas mínimas</th><th>Tempo total</th></tr></thead><tbody>
    ${R.puz.map(e=>`<tr><td>${fmtDate(e.ts)}</td><td>${e.pieces||''}</td><td>${e.moves==null?'–':e.moves}</td><td>${e.minMoves==null?'–':e.minMoves}</td><td>${fmtS(e.ms)}</td></tr>`).join('')}</tbody></table></div>`:'';
  const ev=evolution(),evT=ev.cols.length>=2?`<h3>Evolução entre aplicações</h3><p class="foot" style="margin-top:0">Acertos na 1ª tentativa por área. ▲ subiu, ▼ caiu, = igual à aplicação anterior.</p><div class="tw"><table><thead><tr><th>Área</th>${ev.cols.map(c=>`<th>${fmtDate(c.s.ts)}<br>Forma ${c.s.form}</th>`).join('')}</tr></thead><tbody>
    ${ev.rows.map(r=>`<tr><td>${esc(r.name)}</td>${r.v.map((x,i)=>{if(!x)return '<td>–</td>';const pv=i>0?r.v[i-1]:null,ar=pv?(x.p>pv.p?' ▲':x.p<pv.p?' ▼':' ='):'';return `<td>${x.p}%${ar}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`:'';
  const goals=P.goals.length?`<h3>Metas individuais</h3><div class="tw"><table><thead><tr><th>Meta</th><th>Área</th><th>Meta</th><th>Resultados (sozinha/o)</th><th>Situação</th></tr></thead><tbody>
    ${P.goals.map(g=>{const sr=goalSeries(g);return `<tr><td>${esc(g.text)}</td><td>${g.dom?esc(domName(g.dom)):'Acompanhamento manual'}</td><td>${g.dom?g.target+'%':'–'}</td><td>${g.dom?(sr.length?sr.slice(-4).map(x=>fmtDate(x.ts)+': '+x.p+'%').join('<br>'):'–'):'–'}</td><td>${esc(goalStatus(g))}</td></tr>`;}).join('')}</tbody></table></div>`:'';
  const ses=sessionRows(),sesT=ses.length?`<h3>Aplicações guiadas já feitas</h3><div class="tw"><table><thead><tr><th>Data</th><th>Forma</th><th>Faixa</th><th>Partes</th><th>Itens</th><th>Situação</th></tr></thead><tbody>
    ${ses.map(s=>`<tr><td>${s.date}</td><td>${s.form}</td><td>${s.band}</td><td>${esc(s.parts)}</td><td>${s.n}</td><td>${s.done?'Completa':'Parcial'}</td></tr>`).join('')}</tbody></table></div>${ses.some(s=>s.note)?'<p><b>Observações por aplicação:</b></p><ul>'+ses.filter(s=>s.note).map(s=>'<li>'+s.date+' (Forma '+s.form+'): '+esc(s.note)+'</li>').join('')+'</ul>':''}`:'';
  return `<article class="sheet" id="sheet">
  <h2>Relatório de observação pedagógica</h2><p class="foot" style="margin:0">Mundo das Descobertas · registro de apoio à avaliação psicopedagógica</p>
  <div class="meta"><div><span>Aluno(a)</span>${esc(P.name)}</div><div><span>Idade</span>${age||'não informada'}</div><div><span>Ano escolar</span>${esc(P.grade)||'não informado'}</div>
  <div><span>Data do relatório</span>${fmtDate(Date.now())}</div><div><span>Registros</span>${R.from?fmtDate(R.from)+(fmtDate(R.from)!==fmtDate(R.to)?' a '+fmtDate(R.to):''):'sem registros'}</div><div><span>Itens considerados</span>${R.total}</div>
  <div><span>Pausas pedidas</span>${R.pauses.length?R.pauses.length+' ('+fmtMin(R.pauses.reduce((a,e)=>a+(e.ms||0),0))+')':'nenhuma'}</div></div>
  <p><b>Tipo de registro:</b> ${esc(modeText(R))}</p>
  ${P.notes?`<p><b>Anotações sobre o aluno:</b> ${esc(P.notes)}</p>`:''}
  ${anamneseHTML()}
  <h3>Desempenho por área</h3>${tbl}${errs}${puz}${evT}${goals}
  ${R.obs.length?`<h3>Indicativos automáticos</h3><ul>${R.obs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
  ${sesT}
  <h3>Observações da profissional</h3>
  <label class="fl2" for="rp-by">Profissional responsável</label>
  <input id="rp-by" class="ln" maxlength="80" value="${esc(P.rep.by)}"><div class="pnote" id="pn-by">${esc(P.rep.by)}</div>
  <label class="fl2" for="rp-beh">Comportamento durante a aplicação (atenção, frustração, pedidos de ajuda, apoios usados)</label>
  <textarea id="rp-beh" rows="4">${esc(P.rep.beh)}</textarea><div class="pnote" id="pn-beh">${esc(P.rep.beh)}</div>
  <label class="fl2" for="rp-obs">Observações e encaminhamentos</label>
  <textarea id="rp-obs" rows="4">${esc(P.rep.obs)}</textarea><div class="pnote" id="pn-obs">${esc(P.rep.obs)}</div>
  <div class="sign keep"><div>Assinatura da profissional</div><div>Data</div></div>
  <p class="foot">Contém dados pessoais de criança (LGPD). Guarde em local protegido e compartilhe apenas com a família e com profissionais envolvidos.</p>
  <p class="foot">Este relatório é um registro de apoio à observação. Ele não substitui a avaliação de um profissional e não fornece diagnóstico. A interpretação deve considerar o contexto da criança, a mediação durante a aplicação e outras fontes de informação.</p>
  </article>`;
}
function reportText(R){
  const L=[],hasSup=R.st.some(s=>s.supN>0);
  L.push('RELATÓRIO DE OBSERVAÇÃO PEDAGÓGICA - Mundo das Descobertas');
  L.push('Aluno(a): '+P.name+(ageText(P.birth)?' | Idade: '+ageText(P.birth):'')+(P.grade?' | Ano: '+P.grade:''));
  L.push('Data do relatório: '+fmtDate(Date.now())+' | Itens considerados: '+R.total);
  L.push('Tipo de registro: '+modeText(R));
  if(P.notes)L.push('Anotações: '+P.notes);
  L.push('');L.push('DESEMPENHO POR ÁREA (1ª tentativa)');
  R.st.forEach(s=>L.push('- '+s.name+': '+s.c+' de '+s.n+' ('+s.p+'%) | tempo mediano '+fmtS(s.ms)+' | usou Ouvir em '+Math.round(100*s.ou/s.n)+'%'+(hasSup&&s.supN?' | com apoio em '+s.sup+' de '+s.supN:'')+' | '+BAND[s.b]));
  if(R.errs.length){L.push('');L.push('ITENS ERRADOS NA 1ª TENTATIVA');R.errs.forEach(e=>L.push('- '+e.dom+' | '+e.lab+' | respondeu: '+e.got+' | esperado: '+e.ans));}
  if(R.puz.length){L.push('');L.push('QUEBRA-CABEÇA');R.puz.forEach(e=>L.push('- '+fmtDate(e.ts)+' | '+e.pieces+' peças | trocas '+e.moves+' (mínimo '+e.minMoves+') | '+fmtS(e.ms)));}
  const ev=evolution();
  if(ev.cols.length>=2){L.push('');L.push('EVOLUÇÃO ENTRE APLICAÇÕES (acertos na 1ª tentativa)');L.push('Aplicações: '+ev.cols.map(c=>fmtDate(c.s.ts)+' (Forma '+c.s.form+')').join(' | '));ev.rows.forEach(r=>L.push('- '+r.name+': '+r.v.map(x=>x?x.p+'%':'–').join(' | ')));}
  if(P.goals.length){L.push('');L.push('METAS INDIVIDUAIS');P.goals.forEach(g=>{const sr=goalSeries(g);L.push('- '+g.text+(g.dom?' ['+domName(g.dom)+', meta '+g.target+'%'+(sr.length?', último: '+sr[sr.length-1].p+'%':'')+']':' [acompanhamento manual]')+' - '+goalStatus(g));});}
  if(R.obs.length){L.push('');L.push('INDICATIVOS AUTOMÁTICOS');R.obs.forEach(x=>L.push('- '+x));}
  if(P.rep.by||P.rep.beh||P.rep.obs){L.push('');L.push('OBSERVAÇÕES DA PROFISSIONAL');if(P.rep.by)L.push('Profissional: '+P.rep.by);if(P.rep.beh)L.push('Comportamento: '+P.rep.beh);if(P.rep.obs)L.push('Observações: '+P.rep.obs);}
  L.push('');L.push('Registro de apoio à observação. Não substitui avaliação profissional nem fornece diagnóstico.');
  L.push('ATENÇÃO: este texto contém dados pessoais de criança (LGPD). Guarde em local protegido e compartilhe apenas com a família e com profissionais envolvidos.');
  return L.join('\n');
}
let RSEL='all';
let TSEL='';
function turmaRows(){
  const ts=turmas();if(TSEL&&ts.indexOf(TSEL)<0)TSEL='';
  const y=(()=>{try{return new Date(Date.now()-864e5).toLocaleDateString('sv-SE');}catch(e){return '';}})();
  return S.profiles.filter(p=>!TSEL||p.klass===TSEL).map(p=>{
    const rounds=Object.keys(p.rounds||{}).reduce((s,k)=>s+(p.rounds[k]||0),0);
    const st=p.streak&&(p.streak.last===today()||p.streak.last===y)?p.streak.n||0:0;
    const lastLog=p.log&&p.log.length?p.log[p.log.length-1].ts:0;
    const done=(p.sessions||[]).filter(s=>s.done);
    const ls=done[done.length-1];
    return {name:p.name,klass:p.klass||'',grade:p.grade||'',stars:p.stars||0,rounds:rounds,streak:st,
      last:lastLog?fmtDate(lastLog):'sem atividade',areas:areaRounds(p),proj:projsDone(p),nsess:done.length,lastSess:ls?fmtDate(ls.ts)+' (Forma '+ls.form+')':'nenhuma'};
  }).sort((x,z)=>x.name.localeCompare(z.name,'pt-BR'));
}
const AREA_KEYS=['letras','leitura','contas','relogio','dinheiro','formas','mente','puzzle','ingles'];
const AREA_NAME={letras:'Letras',leitura:'Leitura',contas:'Números',relogio:'Relógios',dinheiro:'Dinheiro',formas:'Cores e formas',mente:'Mente',puzzle:'Quebra-cabeças',ingles:'Inglês'};
function areaRounds(p){const o={};AREA_KEYS.forEach(k=>{o[k]=0;});Object.keys(p.rounds||{}).forEach(k=>{const a=k.split(':')[0];if(a in o)o[a]+=(+p.rounds[k]||0);});return o;}
function projsDone(p){return Object.keys(p.proj||{}).filter(k=>p.proj[k]&&p.proj[k].fin).length;}
screens.turma=m=>{
  if(!P)return go('who');
  const ts=turmas(),rows=turmaRows();
  const tot=rows.reduce((s,r)=>s+r.rounds,0),ativos=rows.filter(r=>r.last===fmtDate(Date.now())).length;
  m.innerHTML=`<div class="noprint">${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Relatório da turma</h2>
  <div class="panel"><label class="fl" for="tSel">Turma</label><select id="tSel" class="inp"><option value="">Todos os alunos</option>${ts.map(t=>`<option value="${esc(t)}"${t===TSEL?' selected':''}>${esc(t)}</option>`).join('')}</select>
  ${ts.length?'':'<p class="hint">Nenhum aluno tem turma cadastrada. Preencha o campo “Turma” em Editar aluno para separar por turma.</p>'}
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="print">Imprimir</button><button class="btn" data-act="tcsv">Baixar planilha (CSV)</button><button class="btn" data-go="escola">Painel da escola</button></div>
  <p class="hint">Imprimir e baixar funcionam quando o aplicativo está aberto no navegador. O relatório mostra nomes dos alunos: guarde e compartilhe com cuidado.</p></div></div>
  <div class="sheet"><h2>Relatório da turma</h2><p class="foot" style="margin:0">Mundo das Descobertas · ${TSEL?esc(TSEL):'todos os alunos'} · gerado em ${fmtDate(Date.now())}</p>
  <div class="meta"><div><b>Alunos:</b> ${rows.length}</div><div><b>Rodadas completas (total):</b> ${tot}</div><div><b>Com atividade hoje:</b> ${ativos}</div></div>
  <div class="tw"><table><thead><tr><th>Aluno</th><th>Turma</th><th>Ano</th><th>Estrelas</th><th>Rodadas</th><th>Dias seguidos</th><th>Última atividade</th><th>Avaliações guiadas</th></tr></thead><tbody>
  ${rows.map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.klass)||'—'}</td><td>${esc(r.grade)||'—'}</td><td>${r.stars}</td><td>${r.rounds}</td><td>${r.streak}</td><td>${esc(r.last)}</td><td>${r.nsess?r.nsess+', última em '+esc(r.lastSess):'nenhuma'}</td></tr>`).join('')||'<tr><td colspan="8">Nenhum aluno.</td></tr>'}</tbody></table></div>
  <h3>Rodadas completas por área</h3><div class="tw"><table><thead><tr><th>Aluno</th>${AREA_KEYS.map(k=>`<th>${AREA_NAME[k]}</th>`).join('')}<th>Projetos concluídos</th></tr></thead><tbody>${rows.map(r=>`<tr><td>${esc(r.name)}</td>${AREA_KEYS.map(k=>`<td>${r.areas[k]}</td>`).join('')}<td>${r.proj}</td></tr>`).join('')||'<tr><td colspan="11">Nenhum aluno.</td></tr>'}</tbody></table></div>
  <p class="foot">Dados registrados neste aparelho. Este quadro mostra uso e participação; não substitui a avaliação individual nem tem valor de diagnóstico.</p></div>`;
  $('#tSel',m).onchange=e=>{TSEL=e.target.value;render();};
};
actions.tcsv=()=>{
  const rows=[['aluno','turma','ano','estrelas','rodadas_completas','dias_seguidos','ultima_atividade','avaliacoes_guiadas','ultima_avaliacao'].concat(AREA_KEYS.map(k=>'rodadas_'+AREA_NAME[k].toLowerCase().replace(/\W+/g,'_')),['projetos_concluidos'])];
  turmaRows().forEach(r=>rows.push([r.name,r.klass,r.grade,r.stars,r.rounds,r.streak,r.last,r.nsess,r.nsess?r.lastSess:''].concat(AREA_KEYS.map(k=>r.areas[k]),[r.proj])));
  const csv='﻿'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\r\n');
  try{const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),x=document.createElement('a');x.href=URL.createObjectURL(b);x.download='turma-'+(TSEL||'todos').replace(/\W+/g,'-')+'.csv';document.body.appendChild(x);x.click();x.remove();}catch(e){}
};
screens.report=(m,arg)=>{
  if(!P)return go('who');
  const sel=repSel(arg);RSEL=sel;
  const R=buildReport(sel);
  const ss=P.sessions.filter(s=>P.log.some(e=>e.sid===s.id)).slice().reverse();
  const opts=ss.map(s=>`<option value="${s.id}"${s.id===sel?' selected':''}>Avaliação guiada de ${fmtDate(s.ts)} (Forma ${s.form})${s.done?'':', parcial'}</option>`).join('')
    +`<option value="free"${sel==='free'?' selected':''}>Só a prática livre</option><option value="all"${sel==='all'?' selected':''}>Todos os registros</option>`;
  m.innerHTML=`<div class="noprint">${backBtn('parents')}<h2 class="mtitle" style="--c:var(--c-letras)">Relatório de ${esc(P.name)}</h2>
  <div class="panel"><label class="fl" for="repSel">Quais registros incluir</label><select id="repSel" class="inp">${opts}</select>
  <div class="row" style="--c:var(--c-letras)"><button class="btn primary" data-act="print">Imprimir</button><button class="btn" data-act="copy">Copiar texto</button><button class="btn" data-act="csv">Baixar planilha (CSV)</button></div>
  <p class="hint">Imprimir e baixar funcionam quando o aplicativo está aberto no navegador. Se algum botão não responder neste aparelho, use “Copiar texto”.</p>
  <textarea id="copyBox" class="inp" rows="8" readonly hidden aria-label="Texto do relatório"></textarea></div></div>${sheetHTML(R)}`;
  $('#repSel',m).onchange=e=>go('report',{sel:e.target.value},{replace:true});
  [['by','rp-by','pn-by'],['beh','rp-beh','pn-beh'],['obs','rp-obs','pn-obs']].forEach(a=>{
    const el=$('#'+a[1],m),pn=$('#'+a[2],m);
    el.oninput=()=>{P.rep[a[0]]=el.value;pn.textContent=el.value;save();};
  });
};
actions.print=()=>{try{window.print();}catch(e){}};
actions.copy=()=>{
  const t=reportText(buildReport(RSEL)),box=$('#copyBox');
  const fb=()=>{box.hidden=false;box.value=t;box.focus();box.select();};
  try{navigator.clipboard.writeText(t).then(()=>{const b=$('[data-act="copy"]');if(b)b.textContent='Copiado!';},fb);}catch(e){fb();}
};
actions.csv=()=>{
  const rows=[['data_hora','aplicacao','forma','modulo','atividade','area','item','resposta_esperada','acertou_1a_tentativa','tentativas','tempo_ms','usos_ouvir','apoio_0sozinha_1dica_2ajuda','respostas_erradas','pecas','trocas','trocas_minimas']];
  selEntries(RSEL).forEach(e=>{
    const s=P.sessions.find(x=>x.id===e.sid);
    rows.push([new Date(e.ts).toLocaleString('pt-BR'),s?fmtDate(s.ts):'pratica livre',s?s.form:'',e.mod,e.act,e.dom,e.lab,e.ans,
      isItem(e)?(e.ok1?'sim':'nao'):'',e.tries,e.ms,e.listens,e.sup==null?'':e.sup,(e.err||[]).join(' | '),e.pieces||'',e.moves==null?'':e.moves,e.minMoves==null?'':e.minMoves]);
  });
  const csv='﻿'+rows.map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/"/g,'""')+'"').join(';')).join('\r\n');
  try{
    const b=new Blob([csv],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download='registro-'+P.name.replace(/\W+/g,'-')+'.csv';
    document.body.appendChild(a);a.click();a.remove();
  }catch(e){}
};


