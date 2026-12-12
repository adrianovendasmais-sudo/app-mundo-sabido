/* ========== v73: conteúdo próprio para 12 a 15 anos ==========
   - esconde atividades infantis dessa faixa
   - 19 atividades novas (números, leitura, mente, dinheiro e inglês) */
const TEEN_NO={leitura:['rima','oposto','frase'],contas:['n2','n3','n4','n6','n7'],ingles:null};
const TEEN_ING_OK=['historias','dialogos','ibe','itrad','ipast','ivocab'];
(function(){
  const prevActs=actsFor;
  actsFor=function(k){
    const l=prevActs(k);
    if(band5()!=='teen'||(P&&Array.isArray(P.worlds)&&P.worlds.length&&false))return l;
    if(k==='ingles')return l.filter(a=>TEEN_ING_OK.indexOf(a.id)>=0);
    const no=TEEN_NO[k]||[];
    return l.filter(a=>no.indexOf(a.id)<0);
  };
})();
const mfmt=n=>n<0?'−'+(-n):String(n);
function numOptsT(ans,suf,neg){
  suf=suf||'';
  const c=shuffle([ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,-ans,ans*2,ans+5,ans-5,ans+3,ans-3].filter(x=>x!==ans&&(neg||x>=0)));
  const set=[ans];for(const x of c){if(set.length>=4)break;if(set.indexOf(x)<0)set.push(x);}
  return shuffle(set).map(n=>({lab:String(n),h:`<span class="num">${esc(mfmt(n)+suf)}</span>`,ok:n===ans}));
}
const spk=s=>s.replace(/×/g,' vezes ').replace(/÷/g,' dividido por ').replace(/−/g,' menos ').replace(/\+/g,' mais ').replace(/\(/g,' abre parênteses ').replace(/\)/g,' fecha parênteses ').replace(/²/g,' ao quadrado ');
function nq(dom,lab,text,ans,say,o){
  o=o||{};
  return {dom:dom,lab:lab,ans:ans,stem:`<span class="${o.eq?'eq':'stemtext'}">${esc(text)}</span>`,prompt:o.prompt||'Qual é a resposta?',say:[{t:say||text}],noauto:true,opts:numOptsT(ans,o.suf,o.neg),cols:2};
}
function tq(dom,lab,stemHTML,prompt,say,ans,wrongs,cols){
  return {dom:dom,lab:lab,ans:ans,stem:`<span class="stemtext">${stemHTML}</span>`,prompt:prompt,say:Array.isArray(say)?say:[{t:say}],noauto:true,opts:txtOpts(ans,wrongs),cols:cols||1};
}
const R2=(a,b)=>a+rand(b-a+1);
/* ---------- números ---------- */
function qExpr(){
  return uniq(()=>{
    const a=R2(2,9),b=R2(2,6),c=R2(2,6),t=rand(5);let e,x;
    if(t===0){e=a+' + '+b+' × '+c;x=a+b*c;}
    else if(t===1){e='('+a+' + '+b+') × '+c;x=(a+b)*c;}
    else if(t===2){e=(a*b)+' ÷ '+b+' + '+c;x=a+c;}
    else if(t===3){e=(a+10)+' − '+b+' × '+c;x=a+10-b*c;}
    else{const d=R2(1,5);e=c+' × ('+(a+d)+' − '+d+')';x=c*a;}
    return nq('rac','Expressão: '+e,e,x,'Resolva: '+spk(e),{eq:true,neg:true,prompt:'Lembre: primeiro parênteses, depois × e ÷, por último + e −.'});
  },6);
}
function qNeg(){
  return uniq(()=>{
    const a=R2(2,12),b=R2(2,12),t=rand(6);let e,x;
    if(t===0){e='−'+a+' + '+b;x=-a+b;}
    else if(t===1){e=a+' − '+(a+b);x=-b;}
    else if(t===2){e='−'+a+' − '+b;x=-a-b;}
    else if(t===3){e='(−'+R2(2,9)+') × '+R2(2,9);const m=e.match(/\d+/g);x=-(m[0]*m[1]);}
    else if(t===4){const p=R2(2,9),q=R2(2,9);e='(−'+p+') × (−'+q+')';x=p*q;}
    else{const T=R2(1,8),U=R2(T+1,T+12);return nq('rac','Temperatura: −'+T+' e subiu '+U,'A temperatura era −'+T+' °C e subiu '+U+' graus. Quantos graus marca agora?',U-T,'A temperatura era menos '+T+' graus e subiu '+U+' graus. Quantos graus marca agora?',{neg:true,suf:' °C',prompt:'Escolha a temperatura final.'});}
    return nq('rac','Números negativos: '+e,e,x,'Quanto é '+spk(e)+'?',{eq:true,neg:true});
  },6);
}
function qFrac2(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){
      const d=pick([5,7,8,9,10,11,12],1)[0],a=R2(1,Math.floor(d/2)-0||1),b=R2(1,d-a-1||1),ans=(a+b)+'/'+d;
      return tq('calc','Soma de frações: '+a+'/'+d+' + '+b+'/'+d,`<span class="eq">${a}/${d} + ${b}/${d}</span>`,'Quanto é a soma?','Quanto é '+a+' sobre '+d+' mais '+b+' sobre '+d+'?',ans,[(a+b)+'/'+(2*d),(a*b)+'/'+d,(a+b+1)+'/'+d,(a+b)+'/'+(d+1)].filter(w=>w!==ans).slice(0,3),2);
    }
    if(t===1){
      const S=[[6,8,'3/4'],[4,10,'2/5'],[9,12,'3/4'],[10,15,'2/3'],[12,16,'3/4'],[8,20,'2/5'],[15,25,'3/5'],[14,21,'2/3'],[6,9,'2/3'],[18,24,'3/4']],it=pick(S,1)[0];
      const pool=['1/2','2/3','3/4','2/5','3/5','4/5','1/4','5/6'].filter(x=>x!==it[2]);
      return tq('calc','Simplifique '+it[0]+'/'+it[1],`<span class="eq">${it[0]}/${it[1]}</span>`,'Qual é a fração simplificada?','Simplifique a fração '+it[0]+' sobre '+it[1]+'.',it[2],pick(pool,3),2);
    }
    const d=pick([3,4,5,6,8],1)[0],a=R2(1,d-1),k=R2(2,6),n=d*k,x=a*k;
    return nq('calc','Fração de um número: '+a+'/'+d+' de '+n,'Quanto é '+a+'/'+d+' de '+n+'?',x,'Quanto é '+a+' sobre '+d+' de '+n+'?');
  },6);
}
function qProp(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){const a=R2(2,6),p=R2(3,9);let b=R2(a+1,a+6);return nq('rac','Regra de três: '+a+' cadernos, '+b,a+' cadernos custam R$ '+(a*p)+'. Quanto custam '+b+' cadernos?',b*p,a+' cadernos custam '+(a*p)+' reais. Quanto custam '+b+' cadernos?',{prompt:'Valor em reais.',suf:''});}
    if(t===1){const a=R2(2,5),k=R2(4,9)*10;let b=R2(a+1,a+5);return nq('rac','Velocidade constante: '+a+'h, '+b+'h','Um carro anda '+(k*a)+' km em '+a+' horas, sempre na mesma velocidade. Quantos km ele anda em '+b+' horas?',k*b,'Um carro anda '+(k*a)+' quilômetros em '+a+' horas, sempre na mesma velocidade. Quantos quilômetros ele anda em '+b+' horas?',{suf:' km'});}
    const a=R2(2,5),r=R2(2,4),b=R2(a+1,a+4);return nq('rac','Receita: '+a+' ovos, '+(b*r)+' porções',a+' ovos rendem '+(a*r)+' porções de um bolo. Quantos ovos são necessários para '+(b*r)+' porções?',b,a+' ovos rendem '+(a*r)+' porções. Quantos ovos são necessários para '+(b*r)+' porções?',{prompt:'Quantos ovos?'});
  },6);
}
const MMCS=[[4,6,12],[6,8,24],[3,5,15],[8,12,24],[9,6,18],[10,15,30],[4,10,20],[12,18,36]],MDCS=[[12,18,6],[20,30,10],[24,36,12],[15,25,5],[18,27,9],[16,24,8],[30,45,15],[14,21,7]],PRIM=[11,13,17,19,23,29,31,37],COMP=[15,21,25,27,33,35,39,49,51,55,57,63];
function qMmc(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){const it=pick(MMCS,1)[0];return nq('rac','MMC de '+it[0]+' e '+it[1],'Qual é o MMC (mínimo múltiplo comum) de '+it[0]+' e '+it[1]+'?',it[2],'Qual é o mínimo múltiplo comum de '+it[0]+' e '+it[1]+'?');}
    if(t===1){const it=pick(MDCS,1)[0];return nq('rac','MDC de '+it[0]+' e '+it[1],'Qual é o MDC (máximo divisor comum) de '+it[0]+' e '+it[1]+'?',it[2],'Qual é o máximo divisor comum de '+it[0]+' e '+it[1]+'?');}
    const p=pick(PRIM,1)[0],o=shuffle([p].concat(pick(COMP,3)));
    return {dom:'rac',lab:'Qual é primo: '+o.join(', '),ans:p,stem:'<span class="stemtext">Qual destes números é <b>primo</b>?</span>',prompt:'Primo tem só dois divisores: 1 e ele mesmo.',say:[{t:'Qual destes números é primo?'}],noauto:true,opts:o.map(n=>({lab:String(n),h:`<span class="num">${n}</span>`,ok:n===p})),cols:2};
  },6);
}
function qAng(){
  return uniq(()=>{
    const t=rand(4);
    if(t===0){const a=R2(30,80),b=R2(30,70);return nq('rac','Triângulo: '+a+'° e '+b+'°','Dois ângulos de um triângulo medem '+a+'° e '+b+'°. Quanto mede o terceiro?',180-a-b,'Dois ângulos de um triângulo medem '+a+' graus e '+b+' graus. Quanto mede o terceiro? Lembre que a soma é 180 graus.',{suf:'°',prompt:'A soma dos ângulos de um triângulo é 180°.'});}
    if(t===1){const a=R2(15,75);return nq('rac','Complementares: '+a+'°','Dois ângulos são complementares (somam 90°). Um mede '+a+'°. Quanto mede o outro?',90-a,'Dois ângulos são complementares, somam 90 graus. Um mede '+a+' graus. Quanto mede o outro?',{suf:'°'});}
    if(t===2){const a=R2(40,140);return nq('rac','Suplementares: '+a+'°','Dois ângulos são suplementares (somam 180°). Um mede '+a+'°. Quanto mede o outro?',180-a,'Dois ângulos são suplementares, somam 180 graus. Um mede '+a+' graus. Quanto mede o outro?',{suf:'°'});}
    const a=R2(70,110),b=R2(70,110),c=R2(70,110);return nq('rac','Quadrilátero: '+a+'°, '+b+'°, '+c+'°','A soma dos ângulos de um quadrilátero é 360°. Três ângulos medem '+a+'°, '+b+'° e '+c+'°. Quanto mede o quarto?',360-a-b-c,'Três ângulos de um quadrilátero medem '+a+', '+b+' e '+c+' graus. Quanto mede o quarto? A soma é 360 graus.',{suf:'°'});
  },6);
}
function qMedia(){
  return uniq(()=>{
    const t=rand(3);
    if(t===0){const m=R2(6,12),d1=R2(1,4),d2=R2(1,4),v=shuffle([m+d1,m-d1,m+d2,m-d2]);return nq('calc','Média de '+v.join(', '),'Qual é a média de '+v.join(', ')+'?',m,'Qual é a média destes números: '+v.join(', ')+'?');}
    if(t===1){const m=R2(2,9);let o;do{o=R2(2,9);}while(o===m);let q;do{q=R2(2,9);}while(q===m||q===o);const v=shuffle([m,m,m,o,q]);return nq('calc','Moda de '+v.join(', '),'Qual é a moda (o valor que mais se repete) de '+v.join(', ')+'?',m,'Qual é a moda destes números: '+v.join(', ')+'?');}
    const s=pick([2,3,4,5,6,7,8,9,10,11,12,13,14,15],5).sort((x,y)=>x-y),v=shuffle(s);return nq('calc','Mediana de '+v.join(', '),'Qual é a mediana (o valor do meio, em ordem crescente) de '+v.join(', ')+'?',s[2],'Qual é a mediana destes números: '+v.join(', ')+'?');
  },6);
}
/* ---------- dinheiro ---------- */
const money=n=>'R$ '+String(n).replace('.',',');
const wrM=(x,c)=>{const u=Array.from(new Set(c.concat([x+10,x+20,x*2,Math.max(5,x-10),x+5]).filter(v=>v>0&&v!==x))).map(money);return pick(u,3);};
function qJuros(){
  return uniq(()=>{
    const t=rand(4);
    if(t===0){const p=pick([40,60,80,100,120,150,200],1)[0],d=pick([10,20,25,30,50],1)[0],x=p*(100-d)/100;if(!Number.isInteger(x))return qJuros()[0];return tq('din','Desconto: '+money(p)+' com '+d+'%',`Um produto de <b>${money(p)}</b> está com <b>${d}% de desconto</b>.`,'Qual é o preço final?','Um produto de '+p+' reais está com '+d+' por cento de desconto. Qual é o preço final?',money(x),wrM(x,[p-d,p*d/100,p+x/2]),2);}
    if(t===1){const p=pick([50,80,100,200,300,400],1)[0],d=pick([10,20,50],1)[0],x=p*(100+d)/100;return tq('din','Aumento: '+money(p)+' com '+d+'%',`Um produto de <b>${money(p)}</b> teve <b>aumento de ${d}%</b>.`,'Qual é o novo preço?','Um produto de '+p+' reais teve aumento de '+d+' por cento. Qual é o novo preço?',money(x),wrM(x,[p+d,p*d/100,x+d]),2);}
    if(t===2){const C=pick([100,200,300,500,1000],1)[0],i=pick([1,2,3,5],1)[0],n=R2(2,6),x=C*i/100*n;return tq('din','Juros simples: '+money(C)+' a '+i+'% por '+n+' meses',`Você aplicou <b>${money(C)}</b> a <b>${i}% ao mês</b>, em juros simples, por <b>${n} meses</b>.`,'Quanto rendeu de juros?','Você aplicou '+C+' reais a '+i+' por cento ao mês, em juros simples, por '+n+' meses. Quanto rendeu de juros?',money(x),wrM(x,[x*2,C*i/100,x+C]),2);}
    const par=R2(3,9)*10,n=pick([3,4,5,6,10],1)[0];return tq('din','Parcelas: '+money(par*n)+' em '+n+'x',`Uma compra de <b>${money(par*n)}</b> foi parcelada em <b>${n}x sem juros</b>.`,'Qual é o valor de cada parcela?','Uma compra de '+(par*n)+' reais foi parcelada em '+n+' vezes sem juros. Qual é o valor de cada parcela?',money(par),wrM(par,[par+10,par*2,par-10]),2);
  },6);
}
/* ---------- leitura ---------- */
const CLASSES=[['O menino correu rapidamente.','rapidamente','Advérbio'],['A casa velha foi vendida.','velha','Adjetivo'],['Os alunos estudam muito.','estudam','Verbo'],['Maria comprou um livro novo.','Maria','Substantivo'],['Ela chegou cedo.','Ela','Pronome'],['O dia estava lindo.','lindo','Adjetivo'],['Nós moramos perto da escola.','perto','Advérbio'],['A professora explicou a lição.','professora','Substantivo'],['Eles brincam no parque.','brincam','Verbo'],['Meu irmão é muito alto.','alto','Adjetivo'],['Ele fala baixo.','baixo','Advérbio'],['Ninguém viu o acidente.','Ninguém','Pronome']];
function qClasses(){
  const O=['Substantivo','Adjetivo','Verbo','Advérbio','Pronome'];
  return pick(CLASSES,6).map(it=>{const h=esc(it[0]).replace(esc(it[1]),'<b>'+esc(it[1])+'</b>');return tq('ling','Classe de palavra: '+it[1]+' em '+it[0],'“'+h+'”','Que classe de palavra é a palavra em destaque?',[{t:it[0]}],it[2],pick(O.filter(x=>x!==it[2]),3),2);});
}
const CONC=[['Os alunos ___ cedo para a prova.','chegaram',['chegou','chegamos']],['Ontem ___ muitas pessoas na fila.','havia',['haviam','houveram']],['Já ___ dois anos que moro aqui.','faz',['fazem','fazemos']],['As meninas estavam ___.','cansadas',['cansado','cansada']],['Eu e você ___ amigos.','somos',['são','é']],['Nós ___ ao cinema ontem.','fomos',['foram','foi']],['Os livros que comprei ___ ótimos.','são',['é','foi']],['Ela e eu ___ juntos.','estudamos',['estudam','estuda']],['Maria e Ana ___ amigas.','são',['é','sou']],['Ela ficou ___ preocupada.','meio',['meia','meias']]];
function qConcord(){
  return pick(CONC,6).map(it=>tq('ling','Concordância: '+it[0],esc(it[0]),'Escolha a forma certa.',[{t:it[0].replace('___','pausa')}],it[1],it[2],2));
}
const CRASE=[['Vou ___ praia no domingo.','à',['a']],['Ele chegou ___ pé.','a',['à']],['Entreguei o livro ___ professora.','à',['a']],['Estamos ___ dez minutos da escola.','a',['à']],['Fomos ___ cidade ontem.','à',['a']],['Ela começou ___ estudar.','a',['à']],['Refiro-me ___ aluna nova.','à',['a']],['Vamos ___ casa da vovó.','à',['a']]];
function qCrase(){
  return pick(CRASE,6).map(it=>tq('ort','Crase: '+it[0],esc(it[0]),'Use “a” ou “à”?',[{t:it[0].replace('___','pausa')}],it[1],it[2],2));
}
const VIRG=[['Maria, venha aqui agora.',['Maria venha, aqui agora.','Maria venha aqui, agora.']],['Comprei pão, leite e queijo.',['Comprei, pão leite e queijo.','Comprei pão leite, e queijo.']],['Quando chegou, todos já tinham saído.',['Quando chegou todos, já tinham saído.','Quando, chegou todos já tinham saído.']],['Meu amigo, o Pedro, mora aqui.',['Meu amigo o Pedro, mora aqui.','Meu amigo, o Pedro mora, aqui.']],['Estudei muito, mas não passei.',['Estudei, muito mas não passei.','Estudei muito mas, não passei.']],['Se chover, não iremos.',['Se, chover não iremos.','Se chover não, iremos.']]];
function qVirgula(){
  return pick(VIRG,6).map(it=>tq('ort','Vírgula: '+it[0],'Qual frase está com a vírgula no lugar certo?','Escolha a frase bem pontuada.',[{t:'Qual frase está com a vírgula no lugar certo?'}],it[0],it[1],1));
}
const VOCAB=[['efêmero','que dura pouco tempo'],['cautela','cuidado para evitar erros'],['escasso','que existe em pouca quantidade'],['ampliar','tornar maior'],['hostil','agressivo, inimigo'],['obsoleto','antigo, fora de uso'],['prudente','que age com cuidado'],['sincero','que diz a verdade'],['persistente','que não desiste'],['inevitável','que não pode ser evitado'],['conciso','curto e direto'],['meticuloso','que faz tudo com muito cuidado'],['ambíguo','que pode ter mais de um sentido'],['generoso','que gosta de dar e ajudar']];
function qVocab(){
  return pick(VOCAB,6).map(it=>tq('ling','Vocabulário: '+it[0],'O que significa <b>'+esc(it[0])+'</b>?','Escolha o significado.',[{t:'O que significa '+it[0]+'?'}],it[1],pick(VOCAB.filter(x=>x[0]!==it[0]).map(x=>x[1]),2),1));
}
const TEXTOS=[
 {t:'Lia acorda às 6h, toma café e vai de bicicleta para a escola, que fica a dois quilômetros de casa. No caminho, sempre encontra o vizinho, que passeia com o cachorro.',q:[['Como Lia vai para a escola?','De bicicleta',['A pé','De ônibus']],['A que horas Lia acorda?','Às 6h',['Às 7h','Às 5h']]]},
 {t:'O rio Amazonas é o maior rio do mundo em volume de água. Ele nasce nos Andes, no Peru, e deságua no Oceano Atlântico, no Brasil.',q:[['Onde o rio Amazonas deságua?','No Oceano Atlântico',['No Oceano Pacífico','No Peru']],['Onde o Amazonas nasce?','Nos Andes, no Peru',['No Brasil','No Oceano Atlântico']]]},
 {t:'Pedro queria comprar um tênis de R$ 200. Guardou R$ 20 por semana. Depois de 6 semanas, percebeu que ainda faltavam R$ 80.',q:[['Quanto Pedro já tinha guardado?','R$ 120',['R$ 80','R$ 200']],['O que Pedro percebeu depois de 6 semanas?','Que ainda faltava dinheiro',['Que já podia comprar o tênis','Que o tênis ficou mais barato']]]},
 {t:'As abelhas são essenciais para a natureza. Ao visitar as flores em busca de néctar, elas carregam o pólen de uma flor para outra e ajudam as plantas a se reproduzirem.',q:[['Por que as abelhas são importantes?','Ajudam as plantas a se reproduzirem',['Produzem todo o alimento do mundo','Cuidam dos animais da floresta']],['O que as abelhas buscam nas flores?','Néctar',['Água','Folhas']]]},
 {t:'No sábado, a turma organizou uma campanha de doação de agasalhos. Foram arrecadadas 150 peças, e metade delas foi entregue a um abrigo no mesmo dia.',q:[['Quantas peças foram entregues no mesmo dia?','75',['150','50']],['O que a turma organizou?','Uma campanha de doação de agasalhos',['Uma festa de aniversário','Um campeonato de futebol']]]},
 {t:'Apesar de chover forte, o jogo não foi cancelado. Os dois times jogaram na lama, e a partida terminou empatada em 2 a 2.',q:[['Qual foi o resultado do jogo?','Empate',['Vitória de um time por 2 a 0','O jogo foi cancelado']],['O que o texto diz sobre a chuva?','Não impediu o jogo',['Cancelou o jogo','Fez o jogo ser adiado']]]},
 {t:'Marina adora ler. Todo dia, antes de dormir, lê pelo menos dez páginas. Neste mês, terminou três livros e já começou o quarto.',q:[['Quantos livros Marina terminou neste mês?','Três',['Quatro','Dez']],['Quando Marina costuma ler?','Antes de dormir',['Ao acordar','No recreio']]]},
 {t:'A reciclagem reduz o lixo nos aterros e economiza recursos naturais. Para reciclar corretamente, é preciso separar papel, plástico, vidro e metal.',q:[['O que é preciso fazer para reciclar corretamente?','Separar papel, plástico, vidro e metal',['Misturar todo o lixo','Queimar o lixo']],['Qual é uma vantagem da reciclagem?','Reduz o lixo nos aterros',['Aumenta o lixo nas ruas','Gasta mais recursos naturais']]]}
];
function qInterpreta(){
  const out=[];
  pick(TEXTOS,3).forEach(x=>x.q.forEach(q=>out.push({dom:'comp',lab:'Interpretação: '+q[0]+' ('+x.t.slice(0,24)+')',ans:q[1],stem:`<span class="stemtext" style="display:block;text-align:left;font-size:.92em;line-height:1.4">${esc(x.t)}</span><span class="stemtext" style="display:block;margin-top:8px"><b>${esc(q[0])}</b></span>`,prompt:'Leia o texto e escolha a resposta certa.',say:[{t:x.t},{t:q[0]}],noauto:true,opts:txtOpts(q[1],q[2]),cols:1})));
  return out;
}
/* ---------- mente ---------- */
const ANAL=[['Pé','sapato','mão','luva',['chapéu','meia']],['Dia','noite','claro','escuro',['sol','lua']],['Médico','hospital','professor','escola',['aluno','livro']],['Peixe','água','pássaro','ar',['ninho','árvore']],['Mês','ano','dia','semana',['hora','século']],['Cachorro','latir','gato','miar',['rosnar','uivar']],['Frio','casaco','chuva','guarda-chuva',['sol','nuvem']],['Pintor','pincel','escritor','caneta',['tela','editora']],['Dedo','mão','folha','árvore',['raiz','jardim']],['Quente','frio','alto','baixo',['grande','forte']],['Olho','ver','ouvido','ouvir',['falar','cheirar']],['Ovo','galinha','semente','planta',['terra','fruta']]];
function qAnalogia(){
  return pick(ANAL,6).map(it=>tq('log','Analogia: '+it[0]+' – '+it[1]+', '+it[2],`<b>${esc(it[0])}</b> está para <b>${esc(it[1])}</b> assim como <b>${esc(it[2])}</b> está para…`,'Qual palavra completa a relação?',[{t:it[0]+' está para '+it[1]+' assim como '+it[2]+' está para quê?'}],it[3],it[4],2));
}
function qSeqAv(){
  return uniq(()=>{
    const t=rand(5);let s,x;
    if(t===0){const a=R2(2,15),d=R2(3,9);s=[a,a+d,a+2*d,a+3*d];x=a+4*d;}
    else if(t===1){const a=R2(1,4),m=R2(2,3);s=[a,a*m,a*m*m,a*m*m*m];x=a*m*m*m*m;}
    else if(t===2){const a=R2(1,6);s=[a*a,(a+1)*(a+1),(a+2)*(a+2),(a+3)*(a+3)];x=(a+4)*(a+4);}
    else if(t===3){const a=R2(1,4),b=R2(2,5);s=[a,b,a+b,a+2*b];x=2*a+3*b;}
    else{const a=R2(20,50),d=R2(3,7);s=[a+3*d,a+2*d,a+d,a];x=a-d;if(x<0)return qSeqAv()[0];}
    return {dom:'log',lab:'Sequência: '+s.join(', '),ans:x,stem:`<span class="eq">${s.join(', ')}, ?</span>`,prompt:'Descubra a regra e escolha o próximo número.',say:[{t:'Qual número vem depois?'}],noauto:true,opts:bigOpts(x),cols:2};
  },6);
}
/* ---------- inglês ---------- */
const E_BE=[['She ___ my best friend.','is',['are','am']],['They ___ at school now.','are',['is','am']],['I ___ thirteen years old.','am',['is','are']],['He ___ football every Sunday.','plays',['play','playing']],['We ___ English on Mondays.','study',['studies','studying']],['My sister ___ a blue backpack.','has',['have','having']],['Do you ___ a pet?','have',['has','having']],["She doesn't ___ coffee.",'like',['likes','liking']],['What time ___ the movie start?','does',['do','is']],['There ___ three books on the table.','are',['is','am']],['___ you like pizza?','Do',['Does','Is']]];
function qIbe(){
  return pick(E_BE,6).map(it=>({dom:'ing',lab:'Complete: '+it[0],ans:it[1],stem:`<span class="stemtext">${esc(it[0])}</span>`,prompt:'Complete a frase em inglês.',say:[{t:it[0].replace('___','blank'),lang:'en-US',rate:S.rate*0.9}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
const E_TR=[['Onde você mora?','Where do you live?',['What do you live?','Where you live?']],['Ela está cansada.','She is tired.',['She has tired.','She are tired.']],['Eu tenho dois irmãos.','I have two brothers.',['I am two brothers.','I has two brothers.']],['Que horas são?','What time is it?',['What hour is it?','Which time are you?']],['Eles moram em São Paulo.','They live in São Paulo.',['They lives in São Paulo.','They are live in São Paulo.']],['Eu não sei.',"I don't know.",['I no know.',"I doesn't know."]],['Como você se chama?','What is your name?',['How are you name?','Who is your name?']],['Você pode me ajudar?','Can you help me?',['Can you helps me?','You can help me?']],['Estou com fome.','I am hungry.',['I have hungry.','I am hunger.']],['Ela gosta de ler livros.','She likes reading books.',['She like reading books.','She is like read books.']],['Quanto custa isto?','How much is this?',['How many is this?','What much is this?']]];
function qItrad(){
  return pick(E_TR,6).map(it=>({dom:'ing',lab:'Traduza: '+it[0],ans:it[1],stem:`<span class="stemtext">“${esc(it[0])}”</span>`,prompt:'Como se diz em inglês?',say:[{t:it[0]}],noauto:true,opts:txtOpts(it[1],it[2]),cols:1}));
}
const E_PAST=[['Yesterday I ___ to the park.','went',['go','goed']],['She ___ a new bike last week.','bought',['buyed','buys']],['We ___ a great movie on Saturday.','watched',['watch','watching']],['He ___ his homework before dinner.','did',['do','done']],['They ___ pizza for lunch.','ate',['eated','eaten']],['I ___ my keys this morning.','lost',['losed','lose']],['She ___ me a letter.','wrote',['writed','written']],['Last year we ___ Rio.','visited',['visit','visits']],['He ___ very tired yesterday.','was',['is','were']],['They ___ at home last night.','were',['was','are']]];
function qIpast(){
  return pick(E_PAST,6).map(it=>({dom:'ing',lab:'Passado: '+it[0],ans:it[1],stem:`<span class="stemtext">${esc(it[0])}</span>`,prompt:'Escolha o verbo no passado.',say:[{t:it[0].replace('___','blank'),lang:'en-US',rate:S.rate*0.9}],noauto:true,opts:txtOpts(it[1],it[2]),cols:2}));
}
const E_VOC=[['borrow','pedir emprestado'],['lend','emprestar'],['however','porém'],['although','embora'],['through','através de'],['enough','suficiente'],['usually','geralmente'],['sometimes','às vezes'],['together','juntos'],['already','já'],['maybe','talvez'],['between','entre'],['early','cedo'],['around','em volta de']];
function qIvocab(){
  return pick(E_VOC,6).map(it=>({dom:'ing',lab:'Significado de '+it[0],ans:it[1],stem:`<span class="stemtext">O que significa <b>${esc(it[0])}</b>?</span>`,prompt:'Escolha o significado em português.',say:[{t:it[0],lang:'en-US',rate:S.rate*0.8}],noauto:true,opts:txtOpts(it[1],pick(E_VOC.filter(x=>x[0]!==it[0]).map(x=>x[1]),3)),cols:2}));
}
/* ---------- registro ---------- */
[
 ['expr','contas','Ordem das operações','Parênteses, × e ÷ antes de + e −','( )',qExpr],
 ['neg','contas','Números negativos','Somar, subtrair e multiplicar com sinais','−',qNeg],
 ['frac2','contas','Frações','Somar, simplificar e achar parte de um número','⅗',qFrac2],
 ['prop','contas','Proporção e regra de três','Compras, velocidade e receitas','⚖️',qProp],
 ['mmc','contas','Múltiplos e divisores','MMC, MDC e números primos','🔢',qMmc],
 ['ang','contas','Ângulos e triângulos','Soma dos ângulos, complementares e suplementares','∠',qAng],
 ['media','contas','Média, moda e mediana','Estatística básica','📊',qMedia],
 ['juros','dinheiro','Juros e descontos','Desconto, aumento, juros simples e parcelas','📈',qJuros],
 ['classes','leitura','Classes de palavras','Substantivo, adjetivo, verbo, advérbio e pronome','🏷️',qClasses],
 ['concord','leitura','Concordância','Verbo e substantivo combinando','🤝',qConcord],
 ['crase','leitura','Uso da crase','Quando usar “à”','à',qCrase],
 ['virgula','leitura','Vírgula','Qual frase está bem pontuada?',',',qVirgula],
 ['vocab','leitura','Vocabulário','Palavras mais difíceis e seus significados','📖',qVocab],
 ['interp','leitura','Interpretação de texto','Leia textos curtos e responda','🔎',qInterpreta],
 ['analogia','mente','Analogias','A está para B assim como C está para…','🔗',qAnalogia],
 ['seqav','mente','Sequências avançadas','Descubra a regra e o próximo número','🧠',qSeqAv],
 ['ibe','ingles','Gramática: complete a frase','Verbo to be, presente e perguntas','Is',qIbe],
 ['itrad','ingles','Traduza a frase','Escolha a tradução certa em inglês','🔁',qItrad],
 ['ipast','ingles','Passado simples','Verbos regulares e irregulares','⏪',qIpast],
 ['ivocab','ingles','Vocabulário do dia a dia','However, although, already…','🔤',qIvocab]
].forEach(a=>{MQ(a[0],a[1],a[5]);MODS[a[1]].acts.push({id:a[0],t:a[2],d:a[3],g:a[4],bands:['teen']});});
