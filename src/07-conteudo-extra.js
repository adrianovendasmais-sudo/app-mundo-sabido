/* ========== mais conteúdo (só para as atividades livres; a avaliação guiada continua usando os bancos originais) ========== */
const SYL_X=[{s:['BO','LO'],e:'🎂'},{s:['SO','PA'],e:'🍲'},{s:['CO','BRA'],e:'🐍'},{s:['UR','SO'],e:'🐻'},{s:['TI','GRE'],e:'🐯'},{s:['SI','NO'],e:'🔔'},
{s:['LU','VA'],e:'🧤'},{s:['ME','IA'],e:'🧦'},{s:['BA','LÃO'],e:'🎈'},{s:['RO','BÔ'],e:'🤖'},{s:['CHA','PÉU'],e:'🎩'},{s:['GI','RA','FA'],e:'🦒'},
{s:['SOR','VE','TE'],e:'🍦'},{s:['VI','O','LÃO'],e:'🎸'},{s:['PRE','SEN','TE'],e:'🎁'},{s:['RE','LÓ','GIO'],e:'⏰'},{s:['GA','LI','NHA'],e:'🐔'},
{s:['LA','RAN','JA'],e:'🍊'},{s:['ME','LAN','CI','A'],e:'🍉'},{s:['CO','RA','ÇÃO'],e:'❤️'},{s:['ES','CO','LA'],e:'🏫'}];
const WORDS_X=((l)=>{const s={};return l.filter(x=>{if(s[x.w]||s['e'+x.e])return false;s[x.w]=s['e'+x.e]=1;return true;});})(SYL_X.map(x=>({w:x.s.join('').toLowerCase(),e:x.e})).concat([['bolo','🎂'],['pizza','🍕'],['avião','✈️'],['trem','🚂'],['barco','⛵'],['nuvem','☁️'],['chuva','🌧️'],
 ['árvore','🌳'],['urso','🐻'],['pão','🍞'],['leite','🥛'],['suco','🧃'],['lápis','✏️'],['chave','🔑'],['mão','✋'],['olho','👁️'],['bicicleta','🚲'],['telefone','📞'],['tambor','🥁'],['carro','🚗'],['moto','🏍️'],['bruxa','🧙'],['vela','🕯️']].map(x=>({w:x[0],e:x[1]}))));
const SENT_X=[
{t:'O cachorro abana o ___.',o:['rabo','prato','livro'],a:'rabo'},{t:'Eu uso o ___ para escrever.',o:['lápis','garfo','travesseiro'],a:'lápis'},
{t:'No verão faz muito ___.',o:['calor','gelo','frio'],a:'calor'},{t:'A galinha bota ___.',o:['ovos','leite','pão'],a:'ovos'},
{t:'À noite eu durmo na ___.',o:['cama','pia','rua'],a:'cama'},{t:'O barco navega no ___.',o:['mar','sofá','ar'],a:'mar'},
{t:'O avião voa no ___.',o:['céu','mar','chão'],a:'céu'},{t:'Eu lavo as mãos com água e ___.',o:['sabão','areia','tinta'],a:'sabão'},
{t:'O carro tem quatro ___.',o:['rodas','asas','patas'],a:'rodas'},{t:'O pão é feito com ___.',o:['farinha','pedra','papel'],a:'farinha'},
{t:'A girafa tem o pescoço bem ___.',o:['comprido','curto','azul'],a:'comprido'},{t:'A professora ensina as crianças na ___.',o:['escola','praia','padaria'],a:'escola'},
{t:'Para ver as horas, olhamos o ___.',o:['relógio','sapato','pente'],a:'relógio'},{t:'O sorvete é bem ___.',o:['gelado','quente','duro'],a:'gelado'},
{t:'Antes de atravessar a rua, olho para os dois ___.',o:['lados','pés','pratos'],a:'lados'},{t:'O sapo pula na ___.',o:['lagoa','nuvem','cama'],a:'lagoa'},
{t:'Eu uso óculos para ___ melhor.',o:['ver','pular','comer'],a:'ver'},{t:'A formiga é muito ___.',o:['pequena','gigante','barulhenta'],a:'pequena'}];
STORIES.push(
{t:'O foguete de Théo',s:['Théo construiu um foguete com caixas de papelão.','Ele pintou de vermelho e colou uma estrela dourada.','O cachorro Max entrou como astronauta.','Eles contaram juntos: três, dois, um, decolar!','Na imaginação deles, o foguete chegou até a lua.'],
 q:[{q:'Com o que Théo fez o foguete?',o:['Caixas de papelão','Madeira','Areia'],a:'Caixas de papelão'},{q:'Quem foi o astronauta?',o:['Max','A lua','Théo'],a:'Max'},{q:'Até onde o foguete chegou?',o:['Até a lua','Até o mar','Até a escola'],a:'Até a lua'}]},
{t:'A festa da Malu',s:['Hoje é aniversário da Malu.','Ela está fazendo sete anos.','Os amigos trouxeram presentes e balões.','Todos cantaram parabéns e comeram bolo de morango.','Malu soprou as velas e fez um pedido.'],
 q:[{q:'Quantos anos a Malu faz?',o:['Sete','Dez','Três'],a:'Sete'},{q:'De que era o bolo?',o:['Morango','Chocolate','Cenoura'],a:'Morango'},{q:'O que a Malu fez com as velas?',o:['Soprou','Guardou','Comeu'],a:'Soprou'}]},
{t:'O jardim da vovó',s:['A vovó tem um jardim cheio de flores.','Tem rosas vermelhas, margaridas brancas e girassóis amarelos.','Toda manhã, ela rega as plantas com um regador azul.','As abelhas visitam as flores e a vovó sorri.'],
 q:[{q:'Quem cuida do jardim?',o:['A vovó','O vovô','O gato'],a:'A vovó'},{q:'De que cor são os girassóis?',o:['Amarelos','Brancos','Vermelhos'],a:'Amarelos'},{q:'Quem visita as flores?',o:['As abelhas','Os peixes','Os leões'],a:'As abelhas'}]});
Object.assign(EN,{
corpo:{title:'Corpo',d:'Eye, ear, nose...',g:'Eye',items:[{en:'eye',pt:'olho',e:'👁️'},{en:'ear',pt:'orelha',e:'👂'},{en:'nose',pt:'nariz',e:'👃'},{en:'mouth',pt:'boca',e:'👄'},{en:'hand',pt:'mão',e:'✋'},{en:'foot',pt:'pé',e:'🦶'},{en:'tooth',pt:'dente',e:'🦷'},{en:'arm',pt:'braço',e:'💪'}]},
escola:{title:'Escola',d:'Book, pencil, bag...',g:'Book',items:[{en:'book',pt:'livro',e:'📖'},{en:'pencil',pt:'lápis',e:'✏️'},{en:'bag',pt:'mochila',e:'🎒'},{en:'ruler',pt:'régua',e:'📏'},{en:'scissors',pt:'tesoura',e:'✂️'},{en:'school',pt:'escola',e:'🏫'},{en:'clock',pt:'relógio',e:'⏰'},{en:'paint',pt:'tinta',e:'🎨'}]},
comidas:{title:'Comidas',d:'Bread, milk, cake...',g:'Milk',items:[{en:'bread',pt:'pão',e:'🍞'},{en:'milk',pt:'leite',e:'🥛'},{en:'egg',pt:'ovo',e:'🥚'},{en:'cheese',pt:'queijo',e:'🧀'},{en:'rice',pt:'arroz',e:'🍚'},{en:'cake',pt:'bolo',e:'🎂'},{en:'pizza',pt:'pizza',e:'🍕'},{en:'juice',pt:'suco',e:'🧃'},{en:'ice cream',pt:'sorvete',e:'🍦'}]},
clima:{title:'Tempo',d:'Sun, rain, cloud...',g:'Sun',items:[{en:'sun',pt:'sol',e:'☀️'},{en:'rain',pt:'chuva',e:'🌧️'},{en:'cloud',pt:'nuvem',e:'☁️'},{en:'snow',pt:'neve',e:'❄️'},{en:'wind',pt:'vento',e:'💨'},{en:'rainbow',pt:'arco-íris',e:'🌈'},{en:'moon',pt:'lua',e:'🌙'},{en:'star',pt:'estrela',e:'⭐'}]},
roupas:{title:'Roupas',d:'Shirt, shoes, hat...',g:'Hat',items:[{en:'shirt',pt:'camiseta',e:'👕'},{en:'pants',pt:'calça',e:'👖'},{en:'shoes',pt:'sapatos',e:'👟'},{en:'hat',pt:'boné',e:'🧢'},{en:'dress',pt:'vestido',e:'👗'},{en:'socks',pt:'meias',e:'🧦'},{en:'gloves',pt:'luvas',e:'🧤'},{en:'glasses',pt:'óculos',e:'👓'}]},
transporte:{title:'Transportes',d:'Car, bus, plane...',g:'Car',items:[{en:'car',pt:'carro',e:'🚗'},{en:'bus',pt:'ônibus',e:'🚌'},{en:'bike',pt:'bicicleta',e:'🚲'},{en:'train',pt:'trem',e:'🚂'},{en:'plane',pt:'avião',e:'✈️'},{en:'boat',pt:'barco',e:'⛵'},{en:'truck',pt:'caminhão',e:'🚚'},{en:'rocket',pt:'foguete',e:'🚀'}]},
casa:{title:'Casa',d:'House, bed, door...',g:'Bed',items:[{en:'house',pt:'casa',e:'🏠'},{en:'bed',pt:'cama',e:'🛏️'},{en:'door',pt:'porta',e:'🚪'},{en:'key',pt:'chave',e:'🔑'},{en:'phone',pt:'telefone',e:'📞'},{en:'TV',pt:'televisão',e:'📺'},{en:'lamp',pt:'lâmpada',e:'💡'}]},
acoes:{title:'Ações',d:'Run, eat, sleep...',g:'Run',items:[{en:'run',pt:'correr',e:'🏃'},{en:'eat',pt:'comer',e:'🍽️'},{en:'sleep',pt:'dormir',e:'😴'},{en:'read',pt:'ler',e:'📖'},{en:'swim',pt:'nadar',e:'🏊'},{en:'sing',pt:'cantar',e:'🎤'},{en:'dance',pt:'dançar',e:'💃'},{en:'draw',pt:'desenhar',e:'🎨'}]}
});
const sylPool=()=>FIXED?SYL:SYL.concat(SYL_X);
const sentPool=()=>FIXED?SENT:SENT.concat(SENT_X);

/* ---- novos jogos ---- */
const RIMAS=[['gato','pato','rato','prato'],['bola','cola','sola','escola'],['pão','mão','chão','balão'],['casa','asa','brasa'],['dedo','medo','cedo'],['pente','dente','gente'],
 ['luz','cruz','capuz'],['leão','limão','feijão','coração'],['mala','bala','sala','fala'],['fada','nada','espada','estrada'],['festa','floresta','testa'],['anel','papel','pincel','cascavel'],
 ['sol','farol','lençol','anzol'],['rei','lei','grei'],['faca','vaca','placa','macaca']];
function qRima(){
  return pick(RIMAS,6).map(g=>{
    const w=pick(g,2),base=w[0],ans=w[1];
    const others=pick([].concat.apply([],RIMAS.filter(x=>x!==g)).filter(x=>g.indexOf(x)<0),3);
    return {dom:'ler',lab:'Rima com “'+base+'”',ans:ans,stem:`<span class="bigword w">${base}</span>`,prompt:'Qual palavra termina com o mesmo som?',say:[{t:'Qual palavra rima com '+base+'?'}],noauto:false,
      opts:shuffle([ans].concat(others)).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===ans})),cols:2,after:[{t:base+' rima com '+ans}]};
  });
}
const OPOS=[['grande','pequeno'],['alto','baixo'],['dia','noite'],['quente','frio'],['cheio','vazio'],['feliz','triste'],['rápido','devagar'],['aberto','fechado'],['claro','escuro'],['novo','velho'],['perto','longe'],['forte','fraco'],['molhado','seco'],['entrar','sair'],['subir','descer'],['liso','áspero']];
function qOpostos(){
  return pick(OPOS,6).map(pr=>{
    const f=rand(2),w=pr[f],ans=pr[1-f];
    const others=pick([].concat.apply([],OPOS.filter(x=>x!==pr)),3);
    return {dom:'comp',lab:'Oposto de “'+w+'”',ans:ans,stem:`<span class="bigword w">${w}</span>`,prompt:'Qual é o oposto?',say:[{t:'Qual é o oposto de '+w+'?'}],
      opts:shuffle([ans].concat(others)).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===ans})),cols:2,after:[{t:w+' é o contrário de '+ans}]};
  });
}
function qOrdemAlfa(){
  return pick(Array.from({length:24},(_,i)=>i+1),6).map(i=>{
    const after=rand(2)===1,base=LETTERS[i],ans=LETTERS[after?i+1:i-1];
    const others=pick(LETTERS.filter(x=>x[0]!==ans[0]&&x[0]!==base[0]),3);
    return {dom:'letra',lab:'Letra '+(after?'depois':'antes')+' de '+base[0],ans:ans[0],stem:`<span class="bigword w">${base[0]}</span>`,prompt:'Qual letra vem '+(after?'depois':'antes')+' desta no alfabeto?',
      say:[{t:'Qual letra vem '+(after?'depois':'antes')+' do '+base[3]+'?'}],opts:shuffle([ans].concat(others)).map(x=>({lab:x[0],h:`<span class="w">${x[0]}</span>`,ok:x===ans})),cols:2,after:[{t:ans[0]+', '+ans[3]}]};
  });
}
function qMaiMin(){
  return pick(LETTERS,6).map(L=>{
    const low=rand(2)===1,ans=low?L[0].toLowerCase():L[0];
    const others=pick(LETTERS.filter(x=>x[0]!==L[0]),3).map(x=>low?x[0].toLowerCase():x[0]);
    return {dom:'letra',lab:(low?'Minúscula':'Maiúscula')+' de '+L[0],ans:ans,stem:`<span class="bigword w">${low?L[0]:L[0].toLowerCase()}</span>`,prompt:low?'Toque na letra minúscula (pequena) que combina.':'Toque na letra maiúscula (grande) que combina.',
      say:[{t:low?'Qual é a letra minúscula do '+L[3]+'?':'Qual é a letra maiúscula do '+L[3]+'?'}],opts:shuffle([ans].concat(others)).map(x=>({lab:x,h:`<span class="w">${x}</span>`,ok:x===ans})),cols:2,after:[{t:L[3]}]};
  });
}
function qFalta(level){
  const out=[],seen=new Set();let g=0;
  while(out.length<8&&g++<200){
    const max=level===2?20:10,c=rand(max-2)+3,a=rand(c-1)+1,b=c-a,key=a+'_'+c;if(seen.has(key))continue;seen.add(key);
    out.push({dom:'calc',lab:a+' + ? = '+c,ans:b,stem:`<span class="eq">${a} + ❔ = ${c}</span>`,prompt:'Quanto falta para completar?',say:[{t:'Quanto falta para '+a+' chegar a '+c+'?'}],opts:numOpts(b),cols:2,after:[{t:a+' mais '+b+' é '+c}]});
  }
  return out;
}
function qMaior(){
  return Array.from({length:8},()=>{
    const a=rand(40)+1;let b=rand(40)+1;if(b===a)b=a+3;const big=rand(2)===0,ans=big?Math.max(a,b):Math.min(a,b);
    return {dom:'calc',lab:(big?'Maior':'Menor')+': '+a+' ou '+b,ans:ans,stem:`<div class="dots2"><span class="bignum">${a}</span><span class="plus">ou</span><span class="bignum">${b}</span></div>`,prompt:big?'Qual número é o MAIOR?':'Qual número é o MENOR?',
      say:[{t:big?'Qual número é o maior?':'Qual número é o menor?'}],opts:shuffle([a,b]).map(n=>({lab:String(n),h:`<span class="num">${n}</span>`,ok:n===ans})),cols:2,after:[{t:String(ans)}]};
  });
}
function qDobro(){
  return Array.from({length:8},(_,i)=>{
    const half=i%2===1,n=half?(rand(9)+1)*2:rand(10)+1,ans=half?n/2:n*2;
    return {dom:'calc',lab:(half?'Metade de ':'Dobro de ')+n,ans:ans,stem:`<span class="eq">${half?'Metade':'Dobro'} de ${n}</span>`,prompt:half?'Divida em duas partes iguais.':'É o mesmo número duas vezes.',
      say:[{t:'Qual é '+(half?'a metade':'o dobro')+' de '+n+'?'}],opts:numOpts(ans,[n]),cols:2,after:[{t:String(ans)}]};
  });
}
function qVizinho(){
  return Array.from({length:8},()=>{
    const n=rand(88)+6,after=rand(2)===1,ans=after?n+1:n-1;
    return {dom:'calc',lab:'Número '+(after?'depois':'antes')+' de '+n,ans:ans,stem:`<span class="eq">${n}</span>`,prompt:'Qual número vem '+(after?'logo depois':'logo antes')+'?',
      say:[{t:'Qual número vem '+(after?'depois':'antes')+' do '+n+'?'}],opts:numOpts(ans,[n]),cols:2,after:[{t:String(ans)}]};
  });
}
const CONT_E=['⭐','🍎','🐟','🎈','🍪','🚗','🌸','⚽','🐞','🍓'];
function qContar(){
  return Array.from({length:8},(_,i)=>{
    const n=i<3?rand(5)+2:rand(9)+4,e=CONT_E[rand(CONT_E.length)];
    return {dom:'calc',lab:'Contar '+n+' figuras',ans:n,stem:`<div class="dots2">${Array.from({length:n},()=>`<span class="emo sm">${e}</span>`).join('')}</div>`,prompt:'Quantas figuras tem?',say:[{t:'Quantas figuras tem?'}],opts:numOpts(n),cols:2,after:[{t:String(n)}]};
  });
}
const GRUPOS=[['🐶','🐱','🐰','🐻','🐯','🦁'],['🍎','🍌','🍇','🍓','🍉','🍊'],['🚗','🚌','🚲','✈️','🚂','⛵'],['⚽','🏀','🎾','🏐','🏈'],['👕','👖','🧦','🧢','🧤','👗'],['☀️','🌧️','⛈️','❄️','🌈','☁️'],['📖','✏️','🎒','📏','✂️']];
function qIntruso(){
  return Array.from({length:6},()=>{
    const gs=pick(GRUPOS,2),mine=pick(gs[0],3),odd=pick(gs[1],1)[0];
    return {dom:'aten',lab:'Qual não combina',ans:odd,stem:'<span class="stemtext">Qual não combina com os outros?</span>',prompt:'Três são do mesmo grupo. Ache o que não é.',say:[{t:'Qual figura não combina com as outras?'}],
      opts:shuffle(mine.concat([odd])).map(x=>({lab:x,h:`<span class="emo">${x}</span>`,ok:x===odd})),cols:2};
  });
}

