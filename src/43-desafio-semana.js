/* ===== v85: desafio da semana =====
   Um tema novo toda segunda-feira, escolhido pela data do próprio aparelho (sem servidor).
   A semana tem 3 etapas (no máximo 1 por dia). Cada etapa dá estrelas e, com as 3, a criança ganha o selo da semana.
   As estrelas passam pelo addStars, então também levam aos certificados de fase. */
const SEM_BASE=Date.UTC(2026,11,7); /* segunda-feira, 7 de dezembro de 2026 = semana 0 da lista */
const SEM_ETAPAS=3,SEM_EST=3,SEM_BONUS=10,SEM_N=6;
const ENI=k=>()=>qIngles(EN[k].items);
const ENALL=()=>qIngles(Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[]));
/* cada tema: id, título, ícone, cor (módulo), fala da Capi e os jogos de cada faixa (pre 4-5, m1 6-7, m2 8-9, b1 10-11, teen 12-15) */
const SEMANAS=[
 {id:'natureza',t:'Semana da Natureza',ico:'🌱',c:'puzzle',cor:'#2B8A3E',capi:'Esta semana a gente descobre bichos, plantas e o mundo lá fora!',
  pre:[qCiencia,qSomAnimal,ENI('animais')],m1:[qCiencia,ENI('animais'),qPalavraFigura],m2:[qCiencia,ENI('animais'),qIntruso],
  b1:[qCiencia,qTextoBig,qSinonimos],teen:[qCiencia,qInterpreta,qVocab]},
 {id:'letras',t:'Semana das Letras',ico:'🔤',c:'letras',capi:'Letras, sílabas e palavras. Vamos caçar todas!',
  pre:[qLetraPre,qInicialPre,qFigura],m1:[qLetraInicial,qSilabaFalta,qNumSilabas,qOrdemAlfa],m2:[qSilabaFalta,qOrdemAlfa,qPlural,qFrase],
  b1:[qOrtografia,qUsos,qSinonimos],teen:[qOrtografia,qCrase,qConcord,qVirgula]},
 {id:'numeros',t:'Semana dos Números',ico:'🔢',c:'contas',capi:'Contar, somar e descobrir números. Bora fazer as contas!',
  pre:[qContarPre,qNumeral,qMaisMenos],m1:[()=>mathQs(1),qVizinho,qParImpar,qContar],m2:[()=>mathQs(3),qProblemas,qDobro,()=>qFalta(2)],
  b1:[()=>qCalcBig(1),qRacBig,qFracDec],teen:[qExpr,qEquacao,qPotencias,qNeg]},
 {id:'ingles',t:'Semana do Inglês',ico:'🌎',c:'ingles',capi:'Hello! Esta semana a gente aprende palavras em inglês!',
  pre:[ENI('animais'),ENI('cores'),ENI('frutas')],m1:[ENI('animais'),ENI('cores'),ENI('numeros'),ENI('frutas')],m2:[ENI('familia'),ENI('frases'),ENI('numeros'),ENALL],
  b1:[ENALL,qDialogos],teen:[qIbe,qItrad,qIvocab,qIpast]},
 {id:'mente',t:'Semana da Mente',ico:'🧠',c:'mente',capi:'Atenção total! Padrões, diferenças e muita esperteza.',
  pre:[qIgualPre,qFormas,qAtencao],m1:[qAtencao,qPadroes,qIntruso],m2:[qPadroes,qIntruso,qAtencao,qMemoria],
  b1:[qPadroes,qIntruso,qRacBig],teen:[qAnalogia,qSeqAv,qIntruso]},
 {id:'leitura',t:'Semana da Leitura',ico:'📖',c:'leitura',capi:'Vamos ler juntos? Palavras, frases e historinhas!',
  pre:[qFigura,qInicialPre,qSomAnimal],m1:[qPalavraFigura,qFrase,qRimas],m2:[qFrase,qOpostos,()=>qPalavraNivel(1)],
  b1:[qTextoBig,qSinonimos,qUsos],teen:[qInterpreta,qVocab,qFiguras]},
 {id:'dinheiro',t:'Semana do Dinheiro',ico:'💰',c:'contas',capi:'Moedas, notas e troco. Quem sabe contar dinheiro?',
  pre:[qContarPre,qMaisMenos,qNumeral],m1:[()=>qValores(0),()=>qTroco(0),qBarato],m2:[()=>qValores(1),()=>qTroco(1),qBarato,()=>qCompras(1)],
  b1:[()=>qTroco(1),()=>qCompras(1),qPouparBig],teen:[qPorcent,qJuros,qPouparBig]},
 {id:'tempo',t:'Semana do Tempo',ico:'⏰',c:'leitura',capi:'Tic-tac! Horas, dias da semana e meses do ano.',
  pre:[qPadroes,qNumeral,qContarPre],m1:[()=>qHoras(0),()=>qHoraDigital(0),()=>qCalendario(0)],m2:[()=>qHoras(1),()=>qCalendario(1),qDuracao],
  b1:[()=>qHoras(1),qDuracao,()=>qCalendario(1)],teen:[qDuracao,()=>qCalendario(1),qMedia]},
 {id:'palavras',t:'Semana das Palavras',ico:'🎵',c:'leitura',capi:'Rimas, opostos e palavras parecidas. Que divertido!',
  pre:[qSomAnimal,qFigura,qIgualPre],m1:[qRimas,qRima,qOpostos],m2:[qRima,qOpostos,qPlural],
  b1:[qSinonimos,qOpostos,qUsos],teen:[qAnalogia,qVocab,qFiguras]},
 {id:'formas',t:'Semana das Formas',ico:'🔷',c:'mente',capi:'Círculo, quadrado, triângulo… vamos achar as formas!',
  pre:[qFormas,qIgualPre,qMaisMenos],m1:[qShapes,qPadroes,qFormas],m2:[qShapes,qPadroes,qIntruso],
  b1:[qPerimArea,qShapes,qPadroes],teen:[qAng,qPerimArea,qMedia]},
 {id:'memoria',t:'Semana da Memória',ico:'🧩',c:'mente',capi:'Olhe bem e guarde na cabeça. Sua memória é poderosa!',
  pre:[qIgualPre,qAtencao,qFormas],m1:[qMemoria,qAtencao,qPadroes],m2:[qMemoria,qAtencao,qIntruso],
  b1:[qMemoria,qPadroes,qRacBig],teen:[qMemoria,qSeqAv,qAnalogia]},
 {id:'misto',t:'Grande Desafio Misto',ico:'🏆',c:'desafio',capi:'Um pouquinho de tudo. Mostre tudo o que você aprendeu!',
  mix:true}
];
/* segunda-feira da semana de uma data (horário do aparelho), no formato AAAA-MM-DD */
function semSeg(dt){
  const d=dt?new Date(dt):new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
}
let SEM_DESLOC=0; /* só para testes */
function semAtual(){
  const w=semSeg(),p=w.split('-').map(Number);
  let k=Math.round((Date.UTC(p[0],p[1]-1,p[2])-SEM_BASE)/(7*864e5))+SEM_DESLOC;
  const n=SEMANAS.length,T=SEMANAS[((k%n)+n)%n];
  return {w:SEM_DESLOC?w+'+'+SEM_DESLOC:w,k:k,t:T};
}
function semDiasAte(){const d=new Date();return 7-((d.getDay()+6)%7);}
/* progresso da semana atual do perfil */
function semProg(){
  const a=semAtual();
  if(!P)return {a:a,dias:[],selo:false,hoje:false};
  let s=P.sem;
  if(!s||s.w!==a.w){s=P.sem={w:a.w,id:a.t.id,dias:[]};}
  if(!Array.isArray(s.dias))s.dias=[];
  const falta=SEM_ETAPAS-s.dias.length,fez=s.dias.indexOf(today())>=0;
  /* 1 etapa por dia; no fim da semana, se não der mais tempo, libera a próxima etapa no mesmo dia */
  const corre=falta>0&&falta>semDiasAte()-1;
  return {a:a,s:s,dias:s.dias,selo:falta<=0,hoje:fez&&!corre,corre:falta>semDiasAte()-(fez?1:0)};
}
function semSelos(){if(!P)return [];if(!Array.isArray(P.selos))P.selos=[];return P.selos;}
function semGens(T){
  if(T.mix)return chalGens();
  const b=band5();
  return T[b]||T[engOf(b)==='pre'?'pre':engOf(b)==='big'?'b1':'m1']||chalGens();
}
/* 6 perguntas tiradas dos jogos do tema, misturadas */
function semPerguntas(T){
  const gens=semGens(T),out=[],seen=new Set();let g=0;
  const fila=shuffle(gens.slice());
  while(out.length<SEM_N&&g++<40){
    const fn=fila[g%fila.length];let arr=null;
    try{arr=fn();}catch(e){arr=null;}
    if(!arr||!arr.length)continue;
    const q=arr[rand(arr.length)];
    const key=(q.lab||'')+'|'+(q.ans!=null?q.ans:'');
    if(!q||!q.opts||seen.has(key))continue;
    seen.add(key);out.push(q);
  }
  return out.length?out:mixQs(SEM_N);
}
function semFaltaCert(){
  const ri=rankIdx(S.stars),nx=RANKS[ri+1];if(!nx)return null;
  const a=RANKS[ri][0];
  return {n:nx[0]-S.stars,fase:nx[1],pct:Math.max(4,Math.min(100,Math.round(100*(S.stars-a)/Math.max(1,nx[0]-a))))};
}
const semCor=T=>T.cor||'var(--c-'+T.c+')';
function semEtapasHTML(n){
  return '<span class="sdots" role="img" aria-label="'+n+' de '+SEM_ETAPAS+' etapas">'+Array.from({length:SEM_ETAPAS},(_,i)=>'<i class="'+(i<n?'on':'')+'">'+(i<n?'✓':(i+1))+'</i>').join('')+'</span>';
}
/* cartão na tela inicial */
function semanaHTML(){
  if(!P)return '';
  const g=semProg(),T=g.a.t,n=Math.min(g.dias.length,SEM_ETAPAS),est=S.reinf==='stars';
  const dd=semDiasAte();
  const sub=g.selo?'Selo da semana conquistado! 🎉':g.hoje?'Etapa de hoje feita. Volte amanhã!':'Etapa '+(n+1)+' de '+SEM_ETAPAS+(dd===1?' · último dia!':' · faltam '+dd+' dias');
  const cb=g.selo?'🏅':g.hoje?'✓':(est?'+'+SEM_EST+' ⭐':'Jogar');
  return '<button class="semana" data-go="semana" style="--c:'+semCor(T)+'"><span class="sico" aria-hidden="true">'+T.ico+'</span>'
    +'<span class="st"><small class="slab">Desafio da semana</small><b>'+esc(T.t)+'</b><span class="ssub">'+esc(sub)+'</span></span>'
    +'<span class="sright">'+semEtapasHTML(n)+'<span class="cb">'+cb+'</span></span></button>';
}
/* tela do desafio da semana */
screens.semana=m=>{
  if(!P){go('who');return;}
  const g=semProg(),T=g.a.t,n=Math.min(g.dias.length,SEM_ETAPAS),est=S.reinf==='stars',fc=est?semFaltaCert():null,dd=semDiasAte();
  const selos=semSelos();
  const btn=g.hoje||g.selo?'<button class="btn" data-go="act"'+dataArg({m:'semana',id:'jogar'})+'>Treinar de novo (sem etapa)</button>'
    :'<button class="btn primary sgo" data-go="act"'+dataArg({m:'semana',id:'jogar'})+'>Começar etapa '+(n+1)+(est?' · +'+SEM_EST+' ⭐':'')+'</button>';
  const msg=g.selo?'Você completou as 3 etapas e ganhou o selo '+T.ico+'! Na segunda chega um desafio novo.'
    :g.hoje?'Etapa de hoje feita! A próxima libera amanhã.'
    :g.corre?'A semana está acabando, então hoje dá para fazer mais de uma etapa. Com as 3, você ganha o selo'+(est?' e +'+SEM_BONUS+' ⭐ de bônus':'')+'.'
    :'Faça 1 etapa por dia. Com 3 etapas até domingo, você ganha o selo da semana'+(est?' e +'+SEM_BONUS+' ⭐ de bônus':'')+'.';
  m.innerHTML=backBtn('home')+'<section class="semtela" style="--c:'+semCor(T)+'">'
    +'<div class="semtop"><div class="semcapi">'+(S.masc?mascot('happy'):'')+'</div><div class="bubble"><p class="slab">Desafio da semana</p><h2>'+T.ico+' '+esc(T.t)+'</h2><p>'+esc(T.capi)+'</p></div></div>'
    +'<div class="xp semprog"><div class="rx"><span>Minhas etapas</span><span class="pillc">'+n+'/'+SEM_ETAPAS+'</span></div>'
    +'<div class="setapas">'+Array.from({length:SEM_ETAPAS},(_,i)=>'<div class="setapa'+(i<n?' on':i===n&&!g.hoje&&!g.selo?' now':'')+'"><span>'+(i<n?'✓':i+1)+'</span><small>Etapa '+(i+1)+(est?'<br>+'+SEM_EST+' ⭐':'')+'</small></div>').join('')
    +'<div class="setapa selo'+(g.selo?' on':'')+'"><span>'+(g.selo?T.ico:'🏅')+'</span><small>Selo'+(est?'<br>+'+SEM_BONUS+' ⭐':'')+'</small></div></div>'
    +'<p class="smsg">'+esc(msg)+'</p>'+btn
    +'<p class="sfim">'+(dd===1?'Hoje é o último dia deste desafio.':'Novo desafio em '+dd+' dias, na segunda-feira.')+'</p></div>'
    +(fc?'<div class="xp semcert"><div class="rx"><span>📜 Próximo certificado</span><span>'+esc(fc.fase)+'</span></div><div class="xpbar"><i style="width:'+fc.pct+'%"></i></div><div class="rx"><small>Faltam '+fc.n+' ⭐. Cada etapa do desafio ajuda!</small></div></div>':'')
    +'<div class="xp semselos"><div class="rx"><span>Meus selos</span><span>'+selos.length+'</span></div>'
    +(selos.length?'<div class="selos">'+selos.slice(-12).reverse().map(x=>{const t=SEMANAS.find(y=>y.id===x.id)||{ico:'🏅',t:'Desafio'};return '<span class="selo1" title="'+esc(t.t)+'"><b aria-hidden="true">'+t.ico+'</b><small>'+esc(t.t.replace(/^Semana d[aoe]s? /,'').replace(/^Grande /,''))+'</small></span>';}).join('')+'</div>'
      :'<p class="smsg">Complete um desafio da semana para ganhar o primeiro selo.</p>')+'</div>'
    +'</section>';
  if(!g.hoje&&!g.selo)say([{t:T.t+'! '+T.capi}]);
};
NAV_ON.semana='home';
/* jogar uma etapa */
let SEM_ULT=null;
ACTS['semana:jogar']=m=>{
  const T=semAtual().t;
  quiz(m,{key:'semana:'+T.id,module:'desafio',make:()=>semPerguntas(T),back:['semana'],onDone:(earned,total)=>{
    const g=semProg();let extra='';SEM_ULT=null;
    if(!g.hoje&&!g.selo&&g.s){
      g.s.dias.push(today());
      const n=g.s.dias.length,est=S.reinf==='stars';
      if(est)addStars(SEM_EST);
      if(n>=SEM_ETAPAS){
        const sl=semSelos();if(!sl.some(x=>x.w===g.s.w))sl.push({w:g.s.w,id:T.id,d:today()});
        if(est)addStars(SEM_BONUS);
        extra='Selo da semana conquistado!'+(est?' +'+(SEM_EST+SEM_BONUS)+' estrelas!':'');
        SEM_ULT={selo:true,T:T};
      }else{
        extra='Etapa '+n+' de '+SEM_ETAPAS+' do desafio da semana!'+(est?' +'+SEM_EST+' estrelas.':'');
        SEM_ULT={etapa:n,T:T};
      }
      save();
    }
    result(m,{module:'desafio',key:'semana:'+T.id,earned:earned,total:total,again:()=>ACTS['semana:jogar'](m),back:['semana'],extra:extra});
  }});
};
/* conquista no fim da rodada */
(function(){
  const o=achievementsFor;
  achievementsFor=function(){
    const L=o.apply(this,arguments);
    if(SEM_ULT){
      const u=SEM_ULT;SEM_ULT=null;
      if(u.selo)L.unshift({ico:u.T.ico,title:'Selo conquistado: '+u.T.t+'!',sub:'Você completou as 3 etapas do desafio da semana.'});
      else if(u.etapa===1)L.push({ico:'🗓️',title:'Desafio da semana começou!',sub:'Volte amanhã para a etapa 2.'});
    }
    return L;
  };
})();
/* coloca o cartão na tela inicial, logo acima do desafio do dia */
(function(){
  const o=challengeHTML;
  challengeHTML=function(){return semanaHTML()+o.apply(this,arguments);};
})();
/* em Conquistas: os selos das semanas */
(function(){
  const o=screens.achv;
  screens.achv=function(m){
    o.apply(this,arguments);
    try{
      if(!P)return;
      const have={};semSelos().forEach(x=>{have[x.id]=(have[x.id]||0)+1;});
      const h='<h3 class="semh">🗓️ Selos dos desafios da semana</h3><div class="trophies semtro">'+SEMANAS.map(t=>{const k=have[t.id]||0;
        return '<div class="trophy'+(k?' on':'')+'"><span aria-hidden="true">'+(k?t.ico:'🔒')+'</span><b>'+esc(t.t)+'</b><small>'+(k?(k>1?k+' selos':'Conquistado!'):'3 etapas na semana')+'</small></div>';}).join('')+'</div>';
      const box=m.querySelector('.trophies');
      if(box)box.insertAdjacentHTML('afterend',h);else m.insertAdjacentHTML('beforeend',h);
    }catch(e){}
  };
})();
