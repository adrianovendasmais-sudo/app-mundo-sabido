/* ========== módulos ========== */
/* ---- mais conteúdo (só prática livre; a avaliação usa apenas o conteúdo base) ---- */
SYL_X.push({s:['JA','CA','RÉ'],e:'🐊'},{s:['PE','TE','CA'],e:'🥎'},{s:['CA','MI','SA'],e:'👕'},{s:['SA','PO','TE'],e:'🧦'},{s:['TE','LE','FO','NE'],e:'📞'},
 {s:['MA','CA','CO'],e:'🐒'},{s:['PI','PO','CA'],e:'🍿'},{s:['BA','NA','NA'],e:'🍌'},{s:['TO','MA','TE'],e:'🍅'},{s:['CE','NOU','RA'],e:'🥕'},
 {s:['FO','GUE','TE'],e:'🚀'},{s:['A','BE','LHA'],e:'🐝'},{s:['TA','TU'],e:'🦔'},{s:['CA','VA','LO'],e:'🐴'},{s:['PA','TO'],e:'🦆'});
(()=>{const have=new Set(WORDS.concat(WORDS_X).map(x=>x.w));const haveE=new Set(WORDS.concat(WORDS_X).map(x=>x.e));
  [['foguete','🚀'],['abelha','🐝'],['cavalo','🐴'],['pato','🦆'],['banana','🍌'],['tomate','🍅'],['cenoura','🥕'],['macaco','🐒'],['jacaré','🐊'],['camisa','👕'],
   ['pipoca','🍿'],['coruja','🦉'],['sapo','🐸'],['peixe','🐟'],['coelho','🐰'],['nuvem','☁️'],['estrela','⭐'],['vulcão','🌋'],['tesoura','✂️'],['guitarra','🎸']]
   .forEach(a=>{if(!have.has(a[0])&&!haveE.has(a[1])){have.add(a[0]);haveE.add(a[1]);WORDS_X.push({w:a[0],e:a[1]});}});})();
SENT_X.push(
{t:'A abelha faz ___.',o:['mel','sopa','gelo'],a:'mel'},{t:'A lua aparece à ___.',o:['noite','manhã','tarde'],a:'noite'},
{t:'O peixe vive na ___.',o:['água','areia seca','árvore'],a:'água'},{t:'A vaca dá ___.',o:['leite','suco','chá'],a:'leite'},
{t:'Eu escovo os ___ depois de comer.',o:['dentes','sapatos','livros'],a:'dentes'},{t:'O sol é muito ___.',o:['quente','frio','gelado'],a:'quente'},
{t:'A bicicleta tem duas ___.',o:['rodas','asas','portas'],a:'rodas'},{t:'Eu guardo os brinquedos na ___.',o:['caixa','panela','pia'],a:'caixa'},
{t:'O passarinho faz o ninho na ___.',o:['árvore','geladeira','mesa'],a:'árvore'},{t:'Quando chove, eu abro o ___.',o:['guarda-chuva','garfo','livro'],a:'guarda-chuva'},
{t:'A tartaruga anda muito ___.',o:['devagar','rápido','alto'],a:'devagar'},{t:'Eu bebo água no ___.',o:['copo','sapato','chapéu'],a:'copo'});
STORIES.push(
{t:'A abelha Zuzu',s:['Zuzu é uma abelha trabalhadeira.','Toda manhã ela voa até o jardim.','Ela pousa nas flores amarelas e colhe o néctar.','À tarde, volta para a colmeia e faz mel com as amigas.'],
 q:[{q:'O que a Zuzu faz com o néctar?',o:['Mel','Suco','Bolo'],a:'Mel'},{q:'Quando ela voa até o jardim?',o:['De manhã','De noite','Na hora do jantar'],a:'De manhã'},{q:'De que cor são as flores?',o:['Amarelas','Roxas','Brancas'],a:'Amarelas'}]},
{t:'O piquenique',s:['No sábado, a família foi ao parque.','Eles estenderam uma toalha na grama.','Lia levou sanduíches e Davi levou suco de uva.','Depois de comer, todos jogaram bola até o sol se pôr.'],
 q:[{q:'Para onde a família foi?',o:['Ao parque','À praia','À escola'],a:'Ao parque'},{q:'Quem levou o suco?',o:['Davi','Lia','A mãe'],a:'Davi'},{q:'O que fizeram depois de comer?',o:['Jogaram bola','Dormiram','Pintaram'],a:'Jogaram bola'}]},
{t:'O robô Zeca',s:['Zeca é um robô pequeno e prateado.','Ele ajuda a arrumar o quarto de Bia.','Zeca guarda os livros na estante e os carrinhos na caixa.','Bia agradece e dá um abraço no amigo de lata.'],
 q:[{q:'Como é o Zeca?',o:['Um robô pequeno','Um gato grande','Um pássaro'],a:'Um robô pequeno'},{q:'Onde ele guarda os livros?',o:['Na estante','Na pia','No jardim'],a:'Na estante'},{q:'O que Bia faz no final?',o:['Dá um abraço','Chora','Vai embora'],a:'Dá um abraço'}]});
Object.assign(EN,{
brinquedos:{title:'Brinquedos',d:'Ball, doll, kite...',g:'Toy',items:[
 {en:'ball',pt:'bola',e:'⚽'},{en:'kite',pt:'pipa',e:'🪁'},{en:'doll',pt:'boneca',e:'🪆'},{en:'teddy bear',pt:'ursinho de pelúcia',e:'🧸'},{en:'robot',pt:'robô',e:'🤖'},
 {en:'puzzle',pt:'quebra-cabeça',e:'🧩'},{en:'balloon',pt:'balão',e:'🎈'},{en:'drum',pt:'tambor',e:'🥁'},{en:'car',pt:'carrinho',e:'🚗'},{en:'train',pt:'trem',e:'🚂'}]},
profissoes:{title:'Profissões',d:'Doctor, teacher, chef...',g:'Job',items:[
 {en:'doctor',pt:'médico',e:'🧑‍⚕️'},{en:'teacher',pt:'professor',e:'🧑‍🏫'},{en:'chef',pt:'cozinheiro',e:'🧑‍🍳'},{en:'farmer',pt:'agricultor',e:'🧑‍🌾'},{en:'firefighter',pt:'bombeiro',e:'🧑‍🚒'},
 {en:'astronaut',pt:'astronauta',e:'🧑‍🚀'},{en:'artist',pt:'artista',e:'🧑‍🎨'},{en:'pilot',pt:'piloto',e:'🧑‍✈️'},{en:'police officer',pt:'policial',e:'👮'},{en:'singer',pt:'cantor',e:'🧑‍🎤'}]},
natureza:{title:'Natureza',d:'Tree, flower, moon...',g:'Sun',items:[
 {en:'tree',pt:'árvore',e:'🌳'},{en:'flower',pt:'flor',e:'🌸'},{en:'sun',pt:'sol',e:'☀️'},{en:'moon',pt:'lua',e:'🌙'},{en:'star',pt:'estrela',e:'⭐'},
 {en:'mountain',pt:'montanha',e:'⛰️'},{en:'sea',pt:'mar',e:'🌊'},{en:'cloud',pt:'nuvem',e:'☁️'},{en:'rainbow',pt:'arco-íris',e:'🌈'},{en:'leaf',pt:'folha',e:'🍃'}]}
});

STORIES.push(
{t:'O dia de chuva',s:['Pedro olhou pela janela e viu a chuva cair.','A mãe fez um bolo de milho para o lanche.','Depois, Pedro vestiu a capa amarela e pulou nas poças.','À noite, ele tomou chocolate quente e dormiu feliz.'],
 q:[{q:'De que cor era a capa do Pedro?',o:['Amarela','Azul','Vermelha'],a:'Amarela'},{q:'O que a mãe fez?',o:['Um bolo de milho','Uma sopa','Um suco'],a:'Um bolo de milho'},{q:'Onde o Pedro pulou?',o:['Nas poças','No sofá','Na cama'],a:'Nas poças'}]},
{t:'A pipa da Duda',s:['Duda ganhou uma pipa vermelha.','No sábado, ela foi até a praça.','O vento estava forte, e a pipa subiu bem alto.','Duda segurou a linha com as duas mãos e sorriu.'],
 q:[{q:'De que cor era a pipa?',o:['Vermelha','Verde','Rosa'],a:'Vermelha'},{q:'Aonde a Duda foi?',o:['À praça','À escola','Ao mercado'],a:'À praça'},{q:'Como estava o vento?',o:['Forte','Parado','Gelado'],a:'Forte'}]},
{t:'O jardim da vovó',s:['A vovó Rosa tem um jardim cheio de flores.','Todas as manhãs, ela rega as plantas.','Uma abelha vem visitar as flores amarelas.','Quando as flores crescem, a vovó faz um buquê para a neta.'],
 q:[{q:'Qual é o nome da vovó?',o:['Rosa','Lia','Ana'],a:'Rosa'},{q:'O que a vovó faz de manhã?',o:['Rega as plantas','Faz bolo','Vai à praia'],a:'Rega as plantas'},{q:'Quem visita as flores amarelas?',o:['Uma abelha','Um gato','Um cavalo'],a:'Uma abelha'}]},
{t:'O cachorro Tobi',s:['Tobi é um cachorro cor de caramelo.','Ele adora passear no parque.','Um dia, Tobi achou um osso grande debaixo da árvore.','Então ele escondeu o osso no quintal.'],
 q:[{q:'Qual é a cor do Tobi?',o:['Caramelo','Preto','Branco'],a:'Caramelo'},{q:'Onde o Tobi gosta de passear?',o:['No parque','Na escola','No mar'],a:'No parque'},{q:'Onde ele escondeu o osso?',o:['No quintal','No sofá','Na cozinha'],a:'No quintal'}]}
);
Object.assign(EN,{
esportes:{title:'Esportes',d:'Soccer, swim, dance...',g:'Run',items:[
 {en:'basketball',pt:'basquete',e:'🏀'},{en:'volleyball',pt:'vôlei',e:'🏐'},{en:'tennis',pt:'tênis',e:'🎾'},{en:'surf',pt:'surfar',e:'🏄'},
 {en:'skate',pt:'skate',e:'🛹'},{en:'golf',pt:'golfe',e:'⛳'},{en:'karate',pt:'caratê',e:'🥋'},{en:'fishing',pt:'pescar',e:'🎣'},{en:'medal',pt:'medalha',e:'🏅'},{en:'trophy',pt:'troféu',e:'🏆'}]},
verduras:{title:'Legumes e verduras',d:'Carrot, tomato, corn...',g:'Corn',items:[
 {en:'carrot',pt:'cenoura',e:'🥕'},{en:'tomato',pt:'tomate',e:'🍅'},{en:'potato',pt:'batata',e:'🥔'},{en:'corn',pt:'milho',e:'🌽'},{en:'onion',pt:'cebola',e:'🧅'},
 {en:'lettuce',pt:'alface',e:'🥬'},{en:'broccoli',pt:'brócolis',e:'🥦'},{en:'cucumber',pt:'pepino',e:'🥒'},{en:'garlic',pt:'alho',e:'🧄'},{en:'mushroom',pt:'cogumelo',e:'🍄'}]},
sentimentos:{title:'Sentimentos',d:'Happy, sad, sleepy...',g:'Happy',items:[
 {en:'happy',pt:'feliz',e:'😀'},{en:'sad',pt:'triste',e:'😢'},{en:'angry',pt:'bravo',e:'😠'},{en:'scared',pt:'assustado',e:'😨'},
 {en:'surprised',pt:'surpreso',e:'😮'},{en:'cold',pt:'com frio',e:'🥶'},{en:'hot',pt:'com calor',e:'🥵'},{en:'sick',pt:'doente',e:'🤒'},{en:'in love',pt:'apaixonado',e:'😍'}]},
bichos:{title:'Bichinhos',d:'Bee, ant, frog, snake...',g:'Bee',items:[
 {en:'butterfly',pt:'borboleta',e:'🦋'},{en:'bee',pt:'abelha',e:'🐝'},{en:'ant',pt:'formiga',e:'🐜'},{en:'spider',pt:'aranha',e:'🕷️'},{en:'snail',pt:'caracol',e:'🐌'},
 {en:'ladybug',pt:'joaninha',e:'🐞'},{en:'caterpillar',pt:'lagarta',e:'🐛'},{en:'frog',pt:'sapo',e:'🐸'},{en:'turtle',pt:'tartaruga',e:'🐢'},{en:'snake',pt:'cobra',e:'🐍'}]},
espaco:{title:'Espaço',d:'Planet, rocket, astronaut...',g:'Moon',items:[
 {en:'planet',pt:'planeta',e:'🪐'},{en:'Earth',pt:'Terra',e:'🌍'},{en:'telescope',pt:'telescópio',e:'🔭'},
 {en:'satellite',pt:'satélite',e:'🛰️'},{en:'alien',pt:'alienígena',e:'👽'},{en:'flying saucer',pt:'disco voador',e:'🛸'},{en:'comet',pt:'cometa',e:'☄️'},{en:'galaxy',pt:'galáxia',e:'🌌'}]},
cidade:{title:'Cidade',d:'Hospital, school, bank...',g:'City',items:[
 {en:'hospital',pt:'hospital',e:'🏥'},{en:'museum',pt:'museu',e:'🏛️'},{en:'bank',pt:'banco',e:'🏦'},{en:'store',pt:'loja',e:'🏪'},{en:'church',pt:'igreja',e:'⛪'},
 {en:'bridge',pt:'ponte',e:'🌉'},{en:'traffic light',pt:'semáforo',e:'🚦'},{en:'hotel',pt:'hotel',e:'🏨'},{en:'castle',pt:'castelo',e:'🏰'},{en:'factory',pt:'fábrica',e:'🏭'}]}
});

const MODS={
letras:{title:'Letras e sílabas',sub:'Conheça o alfabeto, junte sílabas e descubra com qual letra cada palavra começa.',glyph:'Aa',
  acts:[{id:'explorar',t:'Conhecer as letras',d:'Toque na letra e escute',g:'A'},{id:'silabas',t:'Montar palavras',d:'Junte as sílabas na ordem',g:'BO'},{id:'inicial',t:'Qual letra começa?',d:'Ouça a palavra e escolha a letra',g:'?'},{id:'achar',t:'Ache a letra',d:'Ouça o nome e toque na letra',g:'Bê'},{id:'silfalta',t:'Qual sílaba falta?',d:'Complete a palavra',g:'BO_'}]},
leitura:{title:'Leitura',sub:'Leia palavras, complete frases e ouça histórias curtas. O botão Ouvir ajuda quando travar.',glyph:'Lê',
  acts:[{id:'palavra',t:'Palavra e figura',d:'Leia a palavra e ache a figura',g:'Ba'},{id:'frase',t:'Complete a frase',d:'Escolha a palavra que falta',g:'__'},{id:'historias',t:'Histórias',d:'Ouça, leia e responda',g:'Li'}]},
contas:{title:'Números',sub:'Somar, subtrair e tabuada. A voz lê cada conta em voz alta.',glyph:'2+3',
  acts:[{id:'n1',t:'Até 10',d:'Somar e subtrair com bolinhas',g:'10'},{id:'n2',t:'Até 20',d:'Contas um pouco maiores',g:'20'},{id:'n3',t:'Tabuada',d:'Vezes 2, 3, 4, 5 e 10',g:'×'},{id:'n4',t:'Problemas',d:'Pequenas histórias com contas',g:'?'}]},
mente:{title:'Mente',sub:'Jogos de atenção, memória e lógica. Observe, lembre e descubra o que vem depois.',glyph:'🧠',
  acts:[{id:'diferente',t:'Ache o diferente',d:'Atenção visual',g:'👀'},{id:'memoria',t:'Memória',d:'Olhe, guarde e lembre',g:'🤔'},{id:'padrao',t:'O que vem depois?',d:'Padrões e sequências',g:'🔁'}]},
puzzle:{title:'Quebra-cabeça',sub:'Troque as peças de lugar até a imagem ficar completa.',glyph:ICON.piece,
  acts:[{id:'p1',t:'Fácil',d:'4 peças',g:'4'},{id:'p2',t:'Médio',d:'6 peças',g:'6'},{id:'p3',t:'Difícil',d:'9 peças',g:'9'},{id:'p4',t:'Muito difícil',d:'16 peças',g:'16',bands:['m2','b1','teen']},{id:'p5',t:'Super difícil',d:'25 peças, sem borda verde',g:'25',bands:['m2','b1','teen']}]},
ingles:{title:'Inglês',sub:'Ouça as palavras em inglês, repita em voz alta e depois jogue.',glyph:'Hi!',
  acts:Object.keys(EN).map(k=>({id:k,t:EN[k].title,d:EN[k].d,g:EN[k].g})).concat([{id:'mix',t:'Desafio misto',d:'Perguntas de todos os temas',g:'?'}])}
};
const MNAME={letras:'Letras',leitura:'Leitura',contas:'Números',mente:'Mente',puzzle:'Quebra-cabeça',ingles:'Inglês'};

