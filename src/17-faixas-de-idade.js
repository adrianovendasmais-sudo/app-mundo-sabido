/* ========== faixas etárias: 4–5, 6–7, 8–9, 10–11, 12–15 ========== */
function ageYears(b){
  if(!b)return null;const d=new Date(b+'T00:00:00');if(isNaN(d))return null;
  const n=new Date();let y=n.getFullYear()-d.getFullYear();
  if(n.getMonth()<d.getMonth()||(n.getMonth()===d.getMonth()&&n.getDate()<d.getDate()))y--;
  return y;
}
const BANDS=['pre','m1','m2','b1','teen'];
function bandFromBirth(b){const y=ageYears(b);return y==null?'m1':y<=5?'pre':y<=7?'m1':y<=9?'m2':y<=11?'b1':'teen';}
function normBand(v,birth){
  if(BANDS.indexOf(v)>=0)return v;
  const a=bandFromBirth(birth);
  if(v==='mid')return (a==='m1'||a==='m2')?a:'m1';
  if(v==='big')return (a==='b1'||a==='teen')?a:'b1';
  return a;
}
function band5(){return P?normBand(P.band,P.birth):'m1';}
function engOf(b){return b==='pre'?'pre':(b==='b1'||b==='teen'||b==='big')?'big':'mid';}
function ageBand(){return engOf(band5());}
const BAND_NAME={pre:'4 a 5 anos',m1:'6 a 7 anos',m2:'8 a 9 anos',b1:'10 a 11 anos',teen:'12 a 15 anos',mid:'6 a 7 anos',big:'10 a 11 anos'};
/* ---- geradores: 4–5 anos ---- */
const EASY_L=['A','E','I','O','U','B','M','P','S','T','L','V'];
function qLetraPre(){
  const pool=LETTERS.filter(L=>EASY_L.indexOf(L[0])>=0);
  return pick(pool,6).map(L=>{
    const ls=shuffle([L[0]].concat(pick(pool.filter(x=>x[0]!==L[0]),2).map(x=>x[0])));
    return {dom:'letra',lab:'Achar a letra '+L[0],ans:L[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na letra certa.',say:[{t:'Toque na letra '+L[3]}],
      opts:ls.map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:3,after:[{t:L[0]+', '+L[3]}]};
  });
}
function qInicialPre(){
  const pool=LETTERS.filter(L=>EASY_L.indexOf(L[0])>=0);
  return pick(pool,6).map(L=>{
    const ls=shuffle([L[0]].concat(pick(pool.filter(x=>x[0]!==L[0]),2).map(x=>x[0])));
    return {dom:'fon',lab:'Letra inicial de '+L[1],ans:L[0],stem:`<span class="emo xl">${L[2]}</span>`,prompt:'Com qual letra começa o nome da figura?',say:[{t:'Com qual letra começa '+L[1]+'?'}],
      opts:ls.map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:3,after:[{t:L[1]}]};
  });
}
function qFigura(){
  const base=WORDS.filter(w=>w.w.length<=6);
  return pick(base,6).map(it=>{
    const others=pick(base.filter(x=>x.w!==it.w&&x.e!==it.e),2);
    return {dom:'ling',lab:'Achar a figura: '+it.w,ans:it.w,stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na figura certa.',say:[{t:'Toque em: '+it.w}],
      opts:shuffle([it].concat(others)).map(x=>({lab:x.w,h:`<span class="emo">${x.e}</span>`,ok:x===it})),cols:3,after:[{t:it.w}]};
  });
}
function qNumeral(){
  return pick([1,2,3,4,5,6,7,8,9,10],6).map(n=>{
    const o=shuffle([n].concat(pick([1,2,3,4,5,6,7,8,9,10].filter(x=>x!==n),2)));
    return {dom:'calc',lab:'Achar o número '+n,ans:n,stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque no número certo.',say:[{t:'Toque no número '+n}],
      opts:o.map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===n})),cols:3,after:[{t:String(n)}]};
  });
}
function qContarPre(){
  const E=['🍎','⭐','🐶','🎈','🚗','🌸'];
  return Array.from({length:6},(_,i)=>{
    const n=i<3?rand(3)+1:rand(5)+3,e=E[rand(E.length)];
    const o=shuffle([n].concat(pick([1,2,3,4,5,6,7,8].filter(x=>x!==n&&Math.abs(x-n)<=2),2)));
    return {dom:'calc',lab:'Contar '+n+' figuras',ans:n,stem:`<div class="dots2">${Array.from({length:n},()=>`<span class="emo sm">${e}</span>`).join('')}</div>`,
      prompt:'Quantas figuras tem?',say:[{t:'Quantas figuras tem?'}],opts:o.map(x=>({lab:String(x),h:`<span class="num">${x}</span>`,ok:x===n})),cols:3};
  });
}
const COR=[['vermelho','#E03131'],['azul','#1C7ED6'],['amarelo','#FCC419'],['verde','#2F9E44'],['laranja','#F76707'],['roxo','#7048E8'],['rosa','#F783AC']];
function qFormas(){
  const out=[];
  pick(COR,3).forEach(c=>{
    const o=shuffle([c].concat(pick(COR.filter(x=>x[0]!==c[0]),2)));
    out.push({dom:'for',lab:'Achar a cor '+c[0],ans:c[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na cor certa.',say:[{t:'Toque na cor '+c[0]}],
      opts:o.map(x=>({lab:x[0],h:`<span class="swatch" style="display:block;width:64px;height:64px;border-radius:18px;background:${x[1]};border:2px solid rgba(0,0,0,.15)"></span>`,ok:x[0]===c[0]})),cols:3});
  });
  [['maior',[56,34,20]],['menor',[56,34,20]]].forEach(sp=>{
    const sizes=shuffle(sp[1]),target=sp[0]==='maior'?56:20;
    out.push({dom:'for',lab:'Achar o '+sp[0],ans:sp[0],stem:`<span class="stemtext">Qual é o ${sp[0]}?</span>`,prompt:'Toque no '+sp[0]+'.',say:[{t:'Toque no '+sp[0]+'.'}],
      opts:sizes.map(s=>({lab:String(s),h:`<span style="font-size:${s}px;line-height:1.1">🐻</span>`,ok:s===target})),cols:3});
  });
  return out;
}
/* ---- geradores: 9–12 anos ---- */
const ORT=[['exceção','esseção','excessão'],['excursão','escursão','excurção'],['berinjela','beringela','berinjéla'],['pesquisa','pesquiza','pesqisa'],['analisar','analizar','analissar'],
 ['aterrissar','aterisar','aterrizar'],['cidadão','cidadam','sidadão'],['previsão','previzão','previção'],['hospital','ospital','hospitau'],['exemplo','ezemplo','exenplo'],
 ['homem','omem','homen'],['humor','umor','humôr'],['vizinho','vesinho','vezinho'],['atrás','atraz','atrais'],['girafa','jirafa','girafá'],['coelho','coelio','quoelho'],
 ['açúcar','assucar','açucar'],['chuveiro','xuveiro','chuvero'],['assustado','asustado','assustádo'],['correto','corréto','coreto'],['gente','jente','gentee'],['quilômetro','kilômetro','quilomêtro']];
function qOrtografia(){
  return pick(ORT,6).map(it=>({dom:'ort',lab:'Escrita correta de “'+it[0]+'”',ans:it[0],stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça a palavra e toque na que está escrita certa.',say:[{t:it[0]}],noauto:false,
    opts:shuffle(it.slice()).map(x=>({lab:x,h:`<span class="otext">${esc(x)}</span>`,ok:x===it[0]})),cols:1,after:[{t:it[0]}]}));
}
const OPW={'+':'mais','−':'menos','×':'vezes','÷':'dividido por'};
function bigOpts(ans){
  const set=new Set([ans]),cand=shuffle([ans+1,ans-1,ans+10,ans-10,ans+2,ans-2,ans+100,ans*2,Math.max(1,ans-5),ans+5].filter(x=>x>0&&x!==ans));
  for(const x of cand){if(set.size>=4)break;set.add(x);}
  return shuffle(Array.from(set)).map(n=>({lab:String(n),h:`<span class="num">${n}</span>`,ok:n===ans}));
}
function qCalcBig(level){
  const out=[],seen=new Set();let g=0;
  while(out.length<8&&g++<300){
    let a,b,op,ans;
    if(level===0){
      if(rand(2)){op='+';a=rand(60)+15;b=rand(60)+15;ans=a+b;}else{op='−';a=rand(70)+30;b=rand(a-10)+8;ans=a-b;}
    }else if(level===1){
      const t=rand(3);
      if(t===0){op='×';a=rand(5)+6;b=rand(5)+6;ans=a*b;}
      else if(t===1){op='÷';b=rand(8)+2;ans=rand(9)+2;a=b*ans;}
      else{op='×';a=rand(9)+2;b=rand(10)+2;ans=a*b;}
    }else{
      const t=rand(4);
      if(t===0){op='×';a=rand(20)+12;b=rand(8)+3;ans=a*b;}
      else if(t===1){op='÷';b=rand(9)+3;ans=rand(15)+8;a=b*ans;}
      else if(t===2){op='+';a=rand(500)+120;b=rand(400)+120;ans=a+b;}
      else{op='−';a=rand(600)+300;b=rand(250)+60;ans=a-b;}
    }
    const key=a+op+b;if(seen.has(key))continue;seen.add(key);
    out.push({dom:'calc',lab:a+' '+op+' '+b,ans:ans,stem:`<span class="eq">${a} ${op} ${b} = ?</span>`,prompt:'Quanto é?',say:[{t:a+' '+OPW[op]+' '+b+'?'}],opts:bigOpts(ans),cols:2});
  }
  return out;
}
function qRacBig(){
  const L=[
   {t:'2, 4, 8, 16, ?',a:32,l:'Dobro a cada passo'},{t:'1, 4, 9, 16, ?',a:25,l:'Quadrados'},{t:'100, 90, 80, 70, ?',a:60,l:'Sequência decrescente'},
   {t:'2, 3, 5, 8, 12, ?',a:17,l:'Soma crescente'},{t:'3, 6, 12, 24, ?',a:48,l:'Dobro a cada passo'},{t:'1, 2, 4, 7, 11, ?',a:16,l:'Soma crescente'},
   {t:'? + 18 = 45',a:27,l:'Número que falta'},{t:'6 × ? = 54',a:9,l:'Número que falta'},{t:'? − 14 = 29',a:43,l:'Número que falta'},{t:'72 ÷ ? = 8',a:9,l:'Número que falta'},
   {t:'Se 5 canetas custam 15 reais, quanto custam 8 canetas?',a:24,l:'Problema de proporção'},{t:'Ana tem 36 figurinhas e dá metade para Lia. Com quantas Ana fica?',a:18,l:'Problema de metade'},
   {t:'Um filme começou às 14h e durou 2 horas e meia. Que horas terminou? (em minutos após as 14h)',a:150,l:'Problema de tempo'}];
  return pick(L.filter(x=>x.a!==150),6).map(it=>({dom:'rac',lab:it.l+': '+it.t,ans:it.a,stem:`<span class="stemtext">${esc(it.t)}</span>`,prompt:'Descubra o número certo.',say:[{t:it.t.replace(/\?/g,'qual número').replace('×','vezes').replace('÷','dividido por').replace('−','menos').replace('+','mais')}],noauto:true,
    opts:bigOpts(it.a),cols:2}));
}
const TXT=[
 {p:'Todas as manhãs, Rita leva o cachorro para passear na praça. Hoje, porém, ela esqueceu a guia em casa e teve de voltar correndo. Quando chegou de novo, o cachorro já estava esperando na porta, balançando o rabo.',
  q:[{q:'Por que Rita voltou para casa?',o:['Esqueceu a guia','Perdeu o cachorro','Estava com frio'],a:'Esqueceu a guia'},{q:'Como o cachorro estava quando ela chegou?',o:['Animado, esperando na porta','Dormindo no sofá','Escondido no quintal'],a:'Animado, esperando na porta'}]},
 {p:'O professor levou a turma ao museu de ciências. Lá, os alunos viram o esqueleto de um dinossauro e aprenderam que ele viveu há milhões de anos. Mateus ficou tão curioso que fez dez perguntas ao guia.',
  q:[{q:'O que os alunos viram no museu?',o:['Um esqueleto de dinossauro','Um foguete de verdade','Uma pintura antiga'],a:'Um esqueleto de dinossauro'},{q:'Por que dá para dizer que Mateus ficou curioso?',o:['Fez muitas perguntas','Saiu mais cedo','Ficou calado'],a:'Fez muitas perguntas'}]},
 {p:'A professora pediu que cada aluno plantasse um feijão em um copo com algodão. Depois de uma semana, o feijão de Clara já tinha raiz e um pequeno broto. O de Bruno não nasceu, porque ele esqueceu de molhar o algodão.',
  q:[{q:'Por que o feijão de Bruno não nasceu?',o:['Faltou água','Faltou sol','O copo era grande'],a:'Faltou água'},{q:'O que o feijão de Clara tinha depois de uma semana?',o:['Raiz e broto','Só o algodão','Flores'],a:'Raiz e broto'}]},
 {p:'Lucas queria comprar uma bicicleta nova. Ele juntou as moedas do cofrinho por seis meses e ainda fez pequenos trabalhos, como lavar o carro do avô. No aniversário, finalmente tinha o suficiente.',
  q:[{q:'Como Lucas conseguiu o dinheiro?',o:['Juntou moedas e fez trabalhos','Ganhou na loteria','Vendeu a bicicleta velha'],a:'Juntou moedas e fez trabalhos'},{q:'Quanto tempo ele juntou moedas?',o:['Seis meses','Uma semana','Dois anos'],a:'Seis meses'}]}];
function qTextoBig(){
  const out=[];
  pick(TXT,3).forEach(t=>t.q.forEach(q=>out.push({dom:'comp',lab:q.q,ans:q.a,stem:`<span class="stemtext" style="font-size:.95em;text-align:left;display:block">${esc(t.p)}</span>`,prompt:q.q,say:[{t:t.p},{t:q.q}],noauto:true,
    opts:shuffle(q.o).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===q.a})),cols:1})));
  return out;
}
const SIN=[['feliz','contente',['triste','bravo']],['rápido','veloz',['lento','pesado']],['enorme','gigante',['minúsculo','estreito']],['bonito','belo',['feio','velho']],['começar','iniciar',['terminar','parar']],
 ['pequeno','miúdo',['grande','alto']],['conversar','falar',['calar','ouvir']],['assustado','amedrontado',['corajoso','sonolento']],['esperto','inteligente',['bobo','cansado']],['antigo','velho',['novo','recente']],
 ['fácil','simples',['difícil','complicado']],['silêncio','quietude',['barulho','música']]];
function qSinonimos(){
  return pick(SIN,6).map(it=>({dom:'ling',lab:'Sinônimo de '+it[0],ans:it[1],stem:`<span class="stemtext">Qual palavra tem significado parecido com <b>${esc(it[0])}</b>?</span>`,prompt:'Toque na palavra com sentido parecido.',say:[{t:'Qual palavra tem significado parecido com '+it[0]+'?'}],noauto:true,
    opts:shuffle([it[1]].concat(it[2].concat(pick(SIN.filter(x=>x[0]!==it[0]).map(x=>x[1]),1))).slice(0,4)).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===it[1]})),cols:2}));
}
/* ---- blocos de avaliação por faixa ---- */
const BLOCKS_PRE=[
 {k:'letra',n:5,min:2,mod:'letras',t:'Reconhecimento de letras (vogais e letras fáceis)',intro:'Vamos achar letras!',mk:()=>qLetraPre().slice(0,5)},
 {k:'fon',n:5,min:2,mod:'letras',t:'Consciência fonológica (som inicial)',intro:'Vamos descobrir como as palavras começam!',mk:()=>qInicialPre().slice(0,5)},
 {k:'ling',n:5,min:2,mod:'leitura',t:'Linguagem oral (vocabulário)',intro:'Vamos achar as figuras!',mk:()=>qFigura().slice(0,5)},
 {k:'for',n:5,min:2,mod:'mente',t:'Cores, formas e tamanhos',intro:'Vamos achar cores e tamanhos!',mk:()=>qFormas().slice(0,5)},
 {k:'calc',n:6,min:3,mod:'contas',t:'Numerais e contagem até 10',intro:'Vamos contar!',mk:()=>qNumeral().slice(0,3).concat(qContarPre().slice(0,3))},
 {k:'aten',n:4,min:2,mod:'mente',t:'Atenção visual',intro:'Vamos achar o que é diferente!',mk:()=>qAtencao().slice(0,4)},
 {k:'mem',n:4,min:2,mod:'mente',t:'Memória de trabalho visual',intro:'Vamos treinar a memória!',mk:()=>qMemoria().slice(0,4)},
 {k:'log',n:3,min:2,mod:'mente',t:'Padrões simples',intro:'Vamos descobrir o que vem depois!',mk:()=>qPadroes().slice(0,3)},
 {k:'viso',n:1,min:3,mod:'puzzle',t:'Quebra-cabeça de 4 peças',intro:'Vamos montar um quebra-cabeça!',puzzle:2}
];
const BLOCKS_BIG=[
 {k:'ort',n:6,min:2,mod:'leitura',t:'Ortografia',intro:'Vamos ver como se escreve!',mk:()=>qOrtografia()},
 {k:'ling',n:5,min:2,mod:'leitura',t:'Vocabulário (sinônimos)',intro:'Vamos pensar nas palavras!',mk:()=>qSinonimos().slice(0,5)},
 {k:'comp',n:6,min:4,mod:'leitura',t:'Interpretação de textos',intro:'Vamos ler textos e responder!',mk:()=>qTextoBig()},
 {k:'calc',n:8,min:4,mod:'contas',t:'Cálculo (contas de 2 algarismos, tabuada e divisão)',intro:'Vamos fazer contas!',mk:()=>qCalcBig(0).slice(0,3).concat(qCalcBig(1).slice(0,3),qCalcBig(2).slice(0,2))},
 {k:'rac',n:6,min:4,mod:'contas',t:'Raciocínio lógico-matemático',intro:'Vamos descobrir os números!',mk:()=>qRacBig()},
 {k:'hora',n:5,min:3,mod:'relogio',t:'Hora e tempo',intro:'Vamos falar de horas!',mk:()=>qHoras(1).slice(0,3).concat(qDuracao().slice(0,2))},
 {k:'din',n:6,min:3,mod:'dinheiro',t:'Dinheiro e consumo',intro:'Vamos falar de dinheiro!',mk:()=>qValores(1).slice(0,2).concat(qTroco(1).slice(0,2),qPouparBig().slice(0,2))},
 {k:'aten',n:6,min:3,mod:'mente',t:'Atenção visual',intro:'Vamos achar o que é diferente!',mk:()=>qAtencao()},
 {k:'mem',n:6,min:3,mod:'mente',t:'Memória de trabalho visual',intro:'Vamos treinar a memória!',mk:()=>qMemoria()},
 {k:'log',n:6,min:3,mod:'mente',t:'Padrões e raciocínio lógico',intro:'Vamos descobrir o que vem depois!',mk:()=>qPadroes()},
 {k:'viso',n:1,min:4,mod:'puzzle',t:'Quebra-cabeça de 9 peças',intro:'Vamos montar um quebra-cabeça!',puzzle:3}
];
let BLOCKS_M2=null,BLOCKS_TEEN=null;
function buildBlocks(){
BLOCKS_M2=BLOCKS.map(x=>x).filter(x=>x.k!=='silc'&&x.k!=='letra'&&x.k!=='fon').map(x=>x.k==='viso'?Object.assign({},x,{t:'Quebra-cabeça de 9 peças',puzzle:3}):x);
BLOCKS_M2.splice(0,0,
 {k:'ort',n:6,min:2,mod:'leitura',t:'Ortografia (palavras do dia a dia)',intro:'Vamos ver como se escreve!',mk:()=>qOrtografia()},
 {k:'ling',n:5,min:2,mod:'leitura',t:'Vocabulário (sinônimos)',intro:'Vamos pensar nas palavras!',mk:()=>qSinonimos().slice(0,5)});
BLOCKS_M2.forEach((x,i)=>{if(x.k==='comp'){BLOCKS_M2[i]=Object.assign({},x,{t:'Interpretação de textos curtos',n:4,min:3,mk:()=>qTextoBig().slice(0,4)});}
  if(x.k==='calc'){BLOCKS_M2[i]=Object.assign({},x,{t:'Cálculo (até 20, dezenas e tabuada)',mk:()=>mathQs(2).slice(0,3).concat(qCalcBig(0).slice(0,3),qCalcBig(1).slice(0,2))});}});
BLOCKS_M2.push({k:'hora',n:4,min:2,mod:'relogio',t:'Hora e tempo',intro:'Vamos falar de horas!',mk:()=>qHoras(0).slice(0,4)});
BLOCKS_TEEN=BLOCKS_BIG.map(x=>{
  if(x.k==='calc')return Object.assign({},x,{t:'Cálculo (multiplicação, divisão e números maiores)',mk:()=>qCalcBig(1).slice(0,3).concat(qCalcBig(2).slice(0,5))});
  if(x.k==='viso')return Object.assign({},x,{t:'Quebra-cabeça de 9 peças'});
  return x;
});
}
function blocksFor(b){if(!BLOCKS_M2)buildBlocks();const k=BANDS.indexOf(b)>=0?b:(b==='big'?'b1':b==='pre'?'pre':'m1');return k==='pre'?BLOCKS_PRE:k==='m2'?BLOCKS_M2:k==='b1'?BLOCKS_BIG:k==='teen'?BLOCKS_TEEN:BLOCKS;}

