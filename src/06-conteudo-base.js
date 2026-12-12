/* ========== conteúdo: letras e sílabas ========== */
const LETTERS=[
['A','abelha','🐝','á'],['B','bola','⚽','bê'],['C','casa','🏠','cê'],['D','dado','🎲','dê'],['E','elefante','🐘','é'],
['F','flor','🌸','éfe'],['G','gato','🐱','gê'],['H','helicóptero','🚁','agá'],['I','igreja','⛪','i'],['J','jacaré','🐊','jota'],
['K','kiwi','🥝','cá'],['L','leão','🦁','éle'],['M','maçã','🍎','ême'],['N','navio','🚢','êne'],['O','ovo','🥚','ó'],
['P','pato','🦆','pê'],['Q','queijo','🧀','quê'],['R','rato','🐭','érre'],['S','sol','☀️','ésse'],['T','tartaruga','🐢','tê'],
['U','uva','🍇','u'],['V','vaca','🐮','vê'],['W','waffle','🧇','dáblio'],['X','xícara','☕','xis'],['Y','yakisoba','🍜','ípsilon'],['Z','zebra','🦓','zê']
];
const SYL=[
{s:['BO','LA'],e:'⚽'},{s:['GA','TO'],e:'🐱'},{s:['CA','SA'],e:'🏠'},{s:['PA','TO'],e:'🦆'},{s:['SA','PO'],e:'🐸'},
{s:['FA','DA'],e:'🧚'},{s:['VA','CA'],e:'🐮'},{s:['U','VA'],e:'🍇'},{s:['LU','A'],e:'🌙'},{s:['LI','VRO'],e:'📖'},
{s:['PEI','XE'],e:'🐟'},{s:['BO','NÉ'],e:'🧢'},{s:['MA','CA','CO'],e:'🐒'},{s:['BA','NA','NA'],e:'🍌'},{s:['SA','PA','TO'],e:'👟'},
{s:['TO','MA','TE'],e:'🍅'},{s:['PI','PO','CA'],e:'🍿'},{s:['A','BE','LHA'],e:'🐝'},{s:['FO','GUE','TE'],e:'🚀'},{s:['CO','E','LHO'],e:'🐰'},
{s:['ES','TRE','LA'],e:'⭐'},{s:['CA','VA','LO'],e:'🐴'},{s:['JA','CA','RÉ'],e:'🐊'}
];
const SYLPOOL=Array.from(new Set(SYL.reduce((a,x)=>a.concat(x.s),[])));
const WORDS=(()=>{
  const m={};
  LETTERS.forEach(l=>{if(['kiwi','waffle','yakisoba'].indexOf(l[1])<0)m[l[1]]=l[2];});
  SYL.forEach(x=>{m[x.s.join('').toLowerCase()]=x.e;});
  return Object.keys(m).map(w=>({w:w,e:m[w]}));
})();

/* ========== conteúdo: leitura ========== */
const SENT=[
{t:'O sol brilha no ___.',o:['céu','chão','mar'],a:'céu'},
{t:'A abelha faz ___.',o:['mel','pão','sopa'],a:'mel'},
{t:'O peixe vive na ___.',o:['água','terra','nuvem'],a:'água'},
{t:'Eu escovo os ___ todos os dias.',o:['dentes','livros','pratos'],a:'dentes'},
{t:'O passarinho canta na ___.',o:['árvore','panela','água'],a:'árvore'},
{t:'Eu leio um ___ antes de dormir.',o:['livro','sapato','copo'],a:'livro'},
{t:'Quando chove, eu uso o ___.',o:['guarda-chuva','chinelo','ventilador'],a:'guarda-chuva'},
{t:'O bolo é feito no ___.',o:['forno','sofá','jardim'],a:'forno'},
{t:'Na escola, a professora escreve na ___.',o:['lousa','cama','geladeira'],a:'lousa'},
{t:'O leão é o rei da ___.',o:['selva','cozinha','escola'],a:'selva'},
{t:'De noite, a ___ ilumina o céu.',o:['lua','mesa','bola'],a:'lua'},
{t:'A vaca dá ___.',o:['leite','suco','café'],a:'leite'}
];
const STORIES=[
{t:'O gato Bino',s:['Bino é um gato pequeno.','Ele gosta de brincar com uma bola azul.','Um dia, a bola rolou para debaixo do sofá.','Bino miou bem alto.','A Ana ouviu e pegou a bola para ele.'],
 q:[{q:'Qual é o nome do gato?',o:['Bino','Ana','Bola'],a:'Bino'},{q:'De que cor era a bola?',o:['Azul','Vermelha','Verde'],a:'Azul'},{q:'Onde a bola foi parar?',o:['Debaixo do sofá','Na cozinha','No jardim'],a:'Debaixo do sofá'}]},
{t:'A tartaruga Lia',s:['Lia é uma tartaruga muito lenta.','Todo dia ela caminha até o lago.','No caminho, ela encontra uma borboleta amarela.','As duas ficam amigas e passam a tarde ao sol.'],
 q:[{q:'Como é a Lia?',o:['Lenta','Rápida','Barulhenta'],a:'Lenta'},{q:'Quem a Lia encontra no caminho?',o:['Uma borboleta amarela','Um sapo verde','Um peixe'],a:'Uma borboleta amarela'}]},
{t:'Dia de chuva',s:['Hoje o céu está cinza.','A chuva começou a cair.','Pedro veste a capa e calça as botas.','Ele pula nas poças e ri muito.','Depois, toma um chocolate quente com a mãe.'],
 q:[{q:'O que Pedro veste?',o:['Uma capa','Um short','Uma fantasia'],a:'Uma capa'},{q:'Com quem ele toma chocolate quente?',o:['Com a mãe','Com o pai','Com a vovó'],a:'Com a mãe'},{q:'Como está o céu?',o:['Cinza','Azul','Rosa'],a:'Cinza'}]}
];

/* ========== conteúdo: inglês ========== */
const EN={
animais:{title:'Animais',d:'Dog, cat, bird...',g:'Dog',items:[
 {en:'dog',pt:'cachorro',e:'🐶'},{en:'cat',pt:'gato',e:'🐱'},{en:'bird',pt:'pássaro',e:'🐦'},{en:'fish',pt:'peixe',e:'🐟'},{en:'cow',pt:'vaca',e:'🐮'},
 {en:'horse',pt:'cavalo',e:'🐴'},{en:'rabbit',pt:'coelho',e:'🐰'},{en:'duck',pt:'pato',e:'🦆'},{en:'pig',pt:'porco',e:'🐷'},{en:'sheep',pt:'ovelha',e:'🐑'}]},
cores:{title:'Cores',d:'Red, blue, green...',g:'Red',items:[
 {en:'red',pt:'vermelho',c:'#E03131'},{en:'blue',pt:'azul',c:'#1C7ED6'},{en:'yellow',pt:'amarelo',c:'#FCC419'},{en:'green',pt:'verde',c:'#2F9E44'},{en:'orange',pt:'laranja',c:'#F76707'},
 {en:'purple',pt:'roxo',c:'#7048E8'},{en:'pink',pt:'rosa',c:'#F783AC'},{en:'black',pt:'preto',c:'#212529'},{en:'white',pt:'branco',c:'#FFFFFF'},{en:'brown',pt:'marrom',c:'#8D5524'}]},
numeros:{title:'Números',d:'One, two, three...',g:'1 2',items:[
 {en:'one',pt:'um',n:1},{en:'two',pt:'dois',n:2},{en:'three',pt:'três',n:3},{en:'four',pt:'quatro',n:4},{en:'five',pt:'cinco',n:5},
 {en:'six',pt:'seis',n:6},{en:'seven',pt:'sete',n:7},{en:'eight',pt:'oito',n:8},{en:'nine',pt:'nove',n:9},{en:'ten',pt:'dez',n:10}]},
frutas:{title:'Frutas',d:'Apple, banana, grape...',g:'Apple',items:[
 {en:'apple',pt:'maçã',e:'🍎'},{en:'banana',pt:'banana',e:'🍌'},{en:'grape',pt:'uva',e:'🍇'},{en:'orange',pt:'laranja',e:'🍊'},{en:'strawberry',pt:'morango',e:'🍓'},
 {en:'watermelon',pt:'melancia',e:'🍉'},{en:'pineapple',pt:'abacaxi',e:'🍍'},{en:'pear',pt:'pera',e:'🍐'},{en:'lemon',pt:'limão',e:'🍋'},{en:'cherry',pt:'cereja',e:'🍒'}]},
familia:{title:'Família',d:'Mother, father, baby...',g:'Mom',items:[
 {en:'mother',pt:'mãe',e:'👩'},{en:'father',pt:'pai',e:'👨'},{en:'sister',pt:'irmã',e:'👧'},{en:'brother',pt:'irmão',e:'👦'},
 {en:'baby',pt:'bebê',e:'👶'},{en:'grandma',pt:'vovó',e:'👵'},{en:'grandpa',pt:'vovô',e:'👴'}]},
frases:{title:'Palavrinhas úteis',d:'Hello, thank you...',g:'Hi!',items:[
 {en:'Hello',pt:'olá',e:'👋'},{en:'Good morning',pt:'bom dia',e:'🌅'},{en:'Good night',pt:'boa noite',e:'🌙'},
 {en:'Thank you',pt:'obrigado',e:'🙏'},{en:'Please',pt:'por favor',e:'🤲'},{en:'Goodbye',pt:'tchau',e:'🚶'}]}
};
const enVisual=it=>it.c?`<span class="swatch" style="background:${it.c}"></span>`:(it.n?`<span class="bignum">${it.n}</span>`:`<span class="emo">${it.e}</span>`);

