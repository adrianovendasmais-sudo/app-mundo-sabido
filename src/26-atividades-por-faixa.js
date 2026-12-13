/* ========== atividades novas por faixa: 8–9, 10–11 e 12–15 anos ========== */
function txtOpts(ans,arr){return shuffle(Array.from(new Set([ans].concat(arr)))).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===ans}));}
function numQ(dom,lab,text,ans,say){return {dom:dom,lab:lab,ans:ans,stem:`<span class="stemtext">${esc(text)}</span>`,prompt:'Qual é a resposta?',say:[{t:say||text}],noauto:true,opts:bigOpts(ans),cols:2};}
function uniq(gen,n){const out=[],seen=new Set();let g=0;while(out.length<n&&g++<200){const q=gen();if(seen.has(q.lab))continue;seen.add(q.lab);out.push(q);}return out;}
const NOMES=['Ana','Pedro','Lia','Davi','Bia','Caio','Rita','Theo'];
/* ---- 8–9 anos ---- */
function qProblemas(){
  return uniq(()=>{
    const t=rand(5),n=pick(NOMES,1)[0];let a,b,x,txt;
    if(t===0){a=rand(60)+20;b=rand(30)+10;x=a+b;txt=n+' tinha '+a+' figurinhas e ganhou mais '+b+'. Com quantas ficou?';}
    else if(t===1){a=rand(6)+4;b=rand(7)+3;x=a*b;txt='Cada pacote tem '+a+' biscoitos. Quantos biscoitos há em '+b+' pacotes?';}
    else if(t===2){a=rand(50)+40;b=rand(30)+10;x=a-b;txt=n+' tinha '+a+' reais e gastou '+b+'. Quanto sobrou?';}
    else if(t===3){b=rand(5)+3;x=rand(7)+3;a=b*x;txt='Foram repartidas '+a+' balas igualmente entre '+b+' crianças. Quantas balas cada uma recebeu?';}
    else{a=rand(120)+100;b=rand(60)+30;x=a-b;txt='Um livro tem '+a+' páginas e '+n+' já leu '+b+'. Quantas páginas faltam?';}
    return numQ('rac','Problema: '+txt,txt,x);
  },6);
}
function qFracoes(){
  return uniq(()=>{
    const t=rand(4);let n,x,txt;
    if(t===0){x=rand(9)+3;n=x*2;txt='Quanto é a metade de '+n+'?';}
    else if(t===1){x=rand(8)+2;n=x*4;txt='Quanto é um quarto de '+n+'?';}
    else if(t===2){x=rand(8)+2;n=x*3;txt='Quanto é um terço de '+n+'?';}
    else{n=rand(12)+4;x=n*3;txt='Quanto é o triplo de '+n+'?';}
    return numQ('calc','Fração: '+txt,txt,x);
  },6);
}
const PLU=[['pão','pães',['pãos','pões']],['papel','papéis',['papeis','papels']],['animal','animais',['animales','animals']],['lápis','lápis',['lápises','lápi']],['mão','mãos',['mães','mões']],['cidadão','cidadãos',['cidadães','cidadões']],['jovem','jovens',['jovems','jóvens']],['avião','aviões',['aviães','aviãos']],['nariz','narizes',['narizs','narises']],['luz','luzes',['luzs','lúzes']],['canal','canais',['canales','canals']],['limão','limões',['limãos','limães']]];
function qPlural(){
  return pick(PLU,6).map(it=>({dom:'ling',lab:'Plural de '+it[0],ans:it[1],stem:`<span class="stemtext">Qual é o plural de <b>${esc(it[0])}</b>?</span>`,prompt:'Toque no plural certo.',say:[{t:'Qual é o plural de '+it[0]+'?'}],noauto:true,opts:txtOpts(it[1],it[2]),cols:1}));
}
const ANT=[['alto','baixo',['largo','forte']],['quente','frio',['morno','seco']],['cheio','vazio',['pesado','cansado']],['rápido','lento',['veloz','curto']],['claro','escuro',['limpo','leve']],['começo','fim',['meio','início']],['sempre','nunca',['muito','quase']],['gostar','detestar',['amar','querer']],['subir','descer',['pular','correr']],['perto','longe',['junto','ao lado']],['abrir','fechar',['mexer','soltar']],['dia','noite',['tarde','manhã']]];
function qAntonimos(){
  return pick(ANT,6).map(it=>({dom:'ling',lab:'Contrário de '+it[0],ans:it[1],stem:`<span class="stemtext">Qual palavra tem o sentido <b>contrário</b> de <b>${esc(it[0])}</b>?</span>`,prompt:'Toque no contrário.',say:[{t:'Qual palavra tem o sentido contrário de '+it[0]+'?'}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
/* ---- 10–11 anos ---- */
const FD=[['1/2','0,5',['0,2','1,2']],['1/4','0,25',['0,4','0,14']],['3/4','0,75',['0,34','0,7']],['1/10','0,1',['0,01','1,10']],['1/5','0,2',['0,5','0,15']],['3/10','0,3',['0,03','3,10']],['2/5','0,4',['0,25','0,2']],['1/100','0,01',['0,1','1,00']]];
function qFracDec(){
  return pick(FD,6).map(it=>({dom:'calc',lab:'Fração '+it[0]+' em decimal',ans:it[1],stem:`<span class="eq">${it[0]} = ?</span>`,prompt:'Qual número decimal é igual à fração?',say:[{t:'Qual número decimal é igual a '+it[0].replace('/',' sobre ')+'?'}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
function qPerimArea(){
  return uniq(()=>{
    const a=rand(9)+3,b=rand(8)+2,per=rand(2)===0;
    const txt='Um retângulo tem '+a+' cm de comprimento e '+b+' cm de largura. '+(per?'Qual é o perímetro (soma de todos os lados), em cm?':'Qual é a área, em cm²?');
    return numQ('rac',(per?'Perímetro ':'Área ')+a+'×'+b,txt,per?2*(a+b):a*b);
  },6);
}
/* ---- 12–15 anos ---- */
function qPorcent(){
  return uniq(()=>{
    const t=rand(3);let txt,x;
    if(t===0){const p=pick([10,20,25,50],1)[0],n=(100/p)*(rand(8)+2);x=n*p/100;txt='Quanto é '+p+'% de '+n+'?';}
    else if(t===1){const p=pick([10,20,25,50],1)[0],pr=(100/p)*(rand(6)+2)*2;x=pr-pr*p/100;txt='Uma camiseta custa R$ '+pr+' e está com '+p+'% de desconto. Quanto ela custa agora, em reais?';}
    else{const n=pick([20,25,50,100],1)[0],k=rand(Math.floor(n/4))+1;x=k*100/n;txt=k+' de '+n+' alunos faltaram. Isso é quantos por cento?';}
    return numQ('calc','Porcentagem: '+txt,txt,x);
  },6);
}
function qEquacao(){
  return uniq(()=>{
    const t=rand(4),x=rand(11)+2;let txt;
    if(t===0){const a=rand(15)+3;txt='x + '+a+' = '+(x+a);}
    else if(t===1){const a=rand(7)+2;txt=a+'x = '+(a*x);}
    else if(t===2){const a=rand(12)+2;txt='x − '+a+' = '+x;return numQ('rac','Equação '+txt,'Descubra o valor de x:  '+txt,x+a,'Descubra o valor de x.');}
    else{const a=rand(7)+2,b=rand(10)+1;txt='2x + '+b+' = '+(2*x+b);}
    return numQ('rac','Equação '+txt,'Descubra o valor de x:  '+txt,x,'Descubra o valor de x.');
  },6);
}
const POTR=[['3²',9],['2⁵',32],['10³',1000],['√49',7],['√144',12],['5²',25],['4³',64],['√81',9],['2⁶',64],['√100',10],['6²',36],['√225',15]];
function qPotencias(){
  return pick(POTR,6).map(it=>({dom:'calc',lab:'Calcular '+it[0],ans:it[1],stem:`<span class="eq">${it[0]} = ?</span>`,prompt:'Quanto é?',say:[{t:it[0].replace('√','raiz quadrada de ').replace('²',' ao quadrado').replace('³',' ao cubo').replace('⁵',' elevado a cinco').replace('⁶',' elevado a seis')}],noauto:true,opts:bigOpts(it[1]),cols:2}));
}
const FIG=[['Ele é rápido como um raio.','Comparação'],['O tempo é um rio que não para.','Metáfora'],['Já pedi mil vezes para você chegar cedo!','Exagero (hipérbole)'],['O vento sussurrava segredos pela janela.','Personificação'],['Seus olhos são duas estrelas.','Metáfora'],['Estou morrendo de fome.','Exagero (hipérbole)'],['A cidade dorme tranquila.','Personificação'],['Forte como um touro.','Comparação']];
function qFiguras(){
  const O=['Comparação','Metáfora','Exagero (hipérbole)','Personificação'];
  return pick(FIG,6).map(it=>({dom:'ling',lab:'Figura de linguagem: '+it[0],ans:it[1],stem:`<span class="stemtext">“${esc(it[0])}”</span>`,prompt:'Que recurso a frase usa?',say:[{t:it[0]}],noauto:true,opts:txtOpts(it[1],O),cols:1}));
}
const USOS=[['Não fui à festa ___ estava doente.','porque',['por que','porquê']],['___ você não veio ontem?','Por que',['Porque','Porquê']],['Eu quero ir, ___ não posso.','mas',['mais','más']],['Preciso de ___ tempo para estudar.','mais',['mas','más']],['Moro neste bairro ___ dois anos.','há',['a','à']],['Daqui ___ pouco eu chego.','a',['há','à']],['Ontem fui ___ escola de ônibus.','à',['a','há']],['Ele não disse o ___ não foi.','porquê',['por que','porque']],['Vou ___ a mala antes de viajar.','fazer',['fazê','fasser']],['Eles ___ uma casa nova.','têm',['tem','teem']]];
function qUsos(){
  return pick(USOS,6).map(it=>({dom:'ling',lab:'Complete: '+it[0],ans:it[1],stem:`<span class="stemtext">${esc(it[0])}</span>`,prompt:'Escolha a palavra certa.',say:[{t:it[0].replace('___','pausa')}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
/* ---- 4–5 anos ---- */
const EMO_Q=['🍎','⭐','🐶','🎈','🚗','🌸','🐟','🍌'];
function qMaisMenos(){
  return uniq(()=>{
    const e=pick(EMO_Q,1)[0],a=rand(7)+1;let b=rand(7)+1;if(b===a)b=a%7+1;
    const more=rand(2)===0,ans=more?(a>b?'A':'B'):(a<b?'A':'B');
    const box=(n)=>`<span class="dots2">${Array.from({length:n},()=>`<span class="emo sm">${e}</span>`).join('')}</span>`;
    return {dom:'calc',lab:(more?'Onde tem mais: ':'Onde tem menos: ')+a+' ou '+b,ans:ans,stem:`<span class="stemtext">${more?'Onde tem <b>mais</b>?':'Onde tem <b>menos</b>?'}</span>`,
      prompt:more?'Toque no grupo que tem mais.':'Toque no grupo que tem menos.',say:[{t:more?'Onde tem mais?':'Onde tem menos?'}],
      opts:[{h:box(a),ok:ans==='A'},{h:box(b),ok:ans==='B'}],cols:2};
  },6);
}
function qIgualPre(){
  return pick(EMO_Q.concat(['🐱','🌞','🍓','🚌']),6).map(e=>{
    const o=shuffle([e].concat(pick(EMO_Q.concat(['🐱','🌞','🍓','🚌']).filter(x=>x!==e),2)));
    return {dom:'aten',lab:'Achar a figura igual '+e,ans:e,stem:`<span class="emo xl">${e}</span>`,prompt:'Qual figura é igual a esta?',say:[{t:'Qual figura é igual a esta?'}],
      opts:o.map(x=>({h:`<span class="emo">${x}</span>`,ok:x===e})),cols:3};
  });
}
const SOM=[['🐱','gato','miau'],['🐶','cachorro','au au'],['🐮','vaca','muu'],['🐷','porco','oinc'],['🐔','galinha','có có có'],['🐸','sapo','croac'],['🐑','ovelha','mé'],['🦆','pato','quá quá'],['🐴','cavalo','relincho'],['🦁','leão','roar']];
function qSomAnimal(){
  return pick(SOM,6).map(it=>{
    const o=shuffle([it].concat(pick(SOM.filter(x=>x[1]!==it[1]),2)));
    return {dom:'ling',lab:'Quem faz “'+it[2]+'”? '+it[1],ans:it[1],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque no animal que faz esse som.',say:[{t:'Qual animal faz '+it[2]+'?'}],
      opts:o.map(x=>({lab:x[1],h:`<span class="emo">${x[0]}</span>`,ok:x===it})),cols:3,after:[{t:it[1]}]};
  });
}
/* ---- 6–7 anos ---- */
const RIMAS_X=[['gato','pato',['mesa','bola']],['pão','mão',['dedo','sapo']],['bola','cola',['casa','faca']],['chão','feijão',['chuva','chave']],['rato','prato',['gelo','vaso']],['faca','vaca',['fogo','fita']],['luva','uva',['lua','lápis']],['dado','prado',['dente','duas']],['sapato','retrato',['sapo','sala']],['balão','botão',['barco','bolo']],['casa','asa',['cama','copo']],['mala','sala',['mapa','mola?']]];
function qRimas(){
  return pick(RIMAS_X.filter(x=>x[2].every(y=>y.indexOf('?')<0)),6).map(it=>({dom:'ling',lab:'Rima com '+it[0],ans:it[1],stem:`<span class="stemtext">Qual palavra rima com <b>${esc(it[0])}</b>?</span>`,prompt:'Toque na palavra que termina com o mesmo som.',say:[{t:'Qual palavra rima com '+it[0]+'?'}],noauto:true,
    opts:txtOpts(it[1],it[2]),cols:1}));
}
function qNumSilabas(){
  const pool=SYL_X.concat(typeof SYL!=='undefined'?SYL:[]);
  return pick(pool,6).map(w=>{
    const n=w.s.length,pal=w.s.join('').toLowerCase();
    return {dom:'silc',lab:'Quantas sílabas tem '+pal,ans:n,stem:`<span class="emo xl">${w.e}</span><span class="bigword w">${esc(w.s.join('-'))}</span>`,prompt:'Quantas sílabas (pedacinhos) tem a palavra?',say:[{t:pal}],noauto:true,
      opts:[1,2,3,4].map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===n})),cols:4,after:[{t:pal}]};
  });
}
function qAntesDepois(){
  return uniq(()=>{
    const n=rand(88)+5,t=rand(3),txt=t===0?'Qual número vem logo depois do '+n+'?':t===1?'Qual número vem logo antes do '+n+'?':'Qual número vem entre '+(n-1)+' e '+(n+1)+'?';
    const ans=t===0?n+1:t===1?n-1:n;
    return numQ('calc','Antes e depois: '+txt,txt,ans,txt);
  },6);
}
function qParImpar(){
  return uniq(()=>{
    const n=rand(40)+2,par=n%2===0;
    return {dom:'rac',lab:'O número '+n+' é par ou ímpar?',ans:par?'par':'ímpar',stem:`<span class="eq">${n}</span>`,prompt:'Esse número é par ou ímpar?',say:[{t:'O número '+n+' é par ou ímpar?'}],noauto:true,
      opts:[{h:'<span class="otext">Par</span>',ok:par},{h:'<span class="otext">Ímpar</span>',ok:!par}],cols:2};
  },6);
}
/* ---- registro ---- */
const NEW_ACTS=[
 ['problemas','contas','Problemas do dia a dia','Compras, repartir e comparar',"🧾",qProblemas,['m2']],
 ['fracoes','contas','Metade, quarto e terça parte','Frações no dia a dia','½',qFracoes,['m2']],
 ['plural','leitura','Singular e plural','Qual é o plural certo?','📚',qPlural,['m2']],
 ['antonimos','leitura','Palavras contrárias','Antônimos','↔️',qAntonimos,['m2']],
 ['fracdec','contas','Frações e decimais','Fração, número decimal e metade','0,5',qFracDec,['b1']],
 ['perimarea','contas','Perímetro e área','Medir figuras e resolver problemas','📐',qPerimArea,['b1','teen']],
 ['porcent','contas','Porcentagem','Descontos e partes de um total','%',qPorcent,['teen']],
 ['equacao','contas','Equações simples','Descubra o valor de x','x=',qEquacao,['teen']],
 ['potencias','contas','Potências e raízes','Quadrado, cubo e raiz quadrada','x²',qPotencias,['teen']],
 ['figuras','leitura','Figuras de linguagem','Metáfora, comparação e exagero','🎭',qFiguras,['teen']],
 ['maismenos','contas','Onde tem mais?','Compare grupos de figuras','⚖️',qMaisMenos,['pre']],
 ['igual','mente','Qual é igual?','Ache a figura igualzinha','👀',qIgualPre,['pre']],
 ['somanimal','mente','Quem faz esse som?','Ouça e ache o animal','🔊',qSomAnimal,['pre']],
 ['rimas','leitura','Rimas fáceis','Escolha entre 3 palavras','🔔',qRimas,['m1']], /* v81: nome e ícone diferentes do "Quem rima?" para não parecer repetido */
 ['numsil','letras','Quantas sílabas?','Conte os pedacinhos da palavra','👏',qNumSilabas,['m1']],
 ['antesdepois','contas','Antes e depois','Qual número vem antes ou depois?','↔️',qAntesDepois,['m1']],
 ['parimpar','contas','Par ou ímpar?','Descubra o tipo do número','2️⃣',qParImpar,['m1']],
 ['usos','leitura','Escreva sem confusão','Por que, porque, mas, mais, há, a…','✍️',qUsos,['b1','teen']]
];
NEW_ACTS.forEach(a=>{MQ(a[0],a[1],a[5]);MODS[a[1]].acts.push({id:a[0],t:a[2],d:a[3],g:a[4],bands:a[6]});});
