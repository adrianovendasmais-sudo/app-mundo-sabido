/* ========== ciências e natureza (prática livre, 6 a 12 anos) ========== */
const CIEN_MID=[
['Em qual planeta nós vivemos?','Terra',['Marte','Lua','Sol']],['O que as plantas precisam para crescer?','Água e luz do sol',['Só barulho','Só doces','Só frio']],
['Qual destes animais é um mamífero?','Baleia',['Sapo','Tubarão','Águia']],['Quantas estações tem o ano?','4',['2','3','6']],
['De onde vem a luz do dia?','Do Sol',['Da Lua','Das nuvens','Do vento']],['O que o gelo vira quando derrete?','Água',['Fumaça','Areia','Pedra']],
['Qual destes animais bota ovos?','Galinha',['Vaca','Cachorro','Gato']],['Qual parte da planta fica debaixo da terra?','Raiz',['Flor','Folha','Fruto']],
['Com que parte do corpo nós ouvimos?','Orelhas',['Olhos','Nariz','Mãos']],['Qual destes é o maior animal?','Baleia-azul',['Elefante','Girafa','Tubarão']],
['Como os peixes respiram na água?','Com as brânquias',['Com o nariz','Com as asas','Com os dentes']],['O que a abelha produz?','Mel',['Leite','Queijo','Suco']],
['Como se chama o satélite natural da Terra?','Lua',['Sol','Marte','Estrela']],['De onde vem a água da chuva?','Das nuvens',['Do chão','Das árvores','Da Lua']],
['Qual animal não tem pernas?','Cobra',['Sapo','Cachorro','Aranha']],['Qual é a estrela do nosso Sistema Solar?','Sol',['Lua','Terra','Júpiter']],
['Qual órgão bombeia o sangue pelo corpo?','Coração',['Estômago','Pulmão','Cérebro']],['Quando devemos escovar os dentes?','Depois de comer',['Só no aniversário','Nunca','Só de manhã cedo']],
['A lagarta se transforma em quê?','Borboleta',['Abelha','Pássaro','Formiga']],['Qual destes é um inseto?','Formiga',['Cobra','Peixe','Sapo']]];
const CIEN_BIG=[
['Como se chama o processo pelo qual as plantas produzem seu alimento com a luz do sol?','Fotossíntese',['Digestão','Respiração','Evaporação']],['Qual gás do ar nós usamos para respirar?','Oxigênio',['Gás carbônico','Nitrogênio','Hélio']],
['Qual é o planeta mais próximo do Sol?','Mercúrio',['Vênus','Marte','Netuno']],['Qual é o maior planeta do Sistema Solar?','Júpiter',['Saturno','Terra','Netuno']],
['Quais são os três estados físicos da água?','Sólido, líquido e gasoso',['Quente, morno e frio','Mar, rio e lago','Chuva, neve e vento']],['Em uma cadeia alimentar, quem produz o próprio alimento?','As plantas',['Os leões','Os fungos','Os coelhos']],
['Como se chama o animal que come somente plantas?','Herbívoro',['Carnívoro','Onívoro','Decompositor']],['Qual órgão filtra o sangue e produz a urina?','Rins',['Fígado','Pulmões','Coração']],
['Qual gás as plantas absorvem do ar para a fotossíntese?','Gás carbônico',['Oxigênio','Hidrogênio','Hélio']],['Como se chama o conjunto formado pelos seres vivos e o ambiente em que vivem?','Ecossistema',['Fóssil','Galáxia','Vulcão']],
['O movimento da Terra em torno do Sol se chama:','Translação',['Rotação','Evaporação','Erosão']],['O movimento da Terra em torno de si mesma causa:','O dia e a noite',['As estações do ano','As marés apenas','Os eclipses']],
['Ao nível do mar, a água ferve a quantos graus Celsius?','100 °C',['50 °C','0 °C','200 °C']],['Qual osso protege o cérebro?','Crânio',['Fêmur','Costela','Coluna']],
['O morcego é um animal de qual grupo?','Mamífero',['Ave','Réptil','Inseto']],['Qual é a menor unidade que forma os seres vivos?','Célula',['Órgão','Osso','Músculo']],
['Qual planeta é conhecido como planeta vermelho?','Marte',['Vênus','Júpiter','Mercúrio']],['O corpo ajuda a produzir qual vitamina com a luz do sol?','Vitamina D',['Vitamina C','Vitamina K','Vitamina B12']],
['O que acontece com a água que evapora e esfria nas nuvens?','Condensa e pode virar chuva',['Vira areia','Desaparece para sempre','Vira gelo no mar']],['Qual destes é um recurso renovável?','Energia do Sol',['Petróleo','Carvão mineral','Gás natural']]];
const CIEN_PRE=[
['Qual bicho vive na água?',['🐟','peixe'],[['🐶','cachorro'],['🐦','passarinho'],['🐱','gato']]],
['Qual bicho voa?',['🐦','passarinho'],[['🐶','cachorro'],['🐢','tartaruga'],['🐮','vaca']]],
['O que a gente usa para ouvir?',['👂','orelha'],[['👁️','olho'],['👃','nariz'],['👅','língua']]],
['O que a gente usa para ver?',['👁️','olho'],[['👂','orelha'],['👃','nariz'],['🦶','pé']]],
['O que a gente usa para sentir cheiro?',['👃','nariz'],[['👁️','olho'],['👂','orelha'],['🦶','pé']]],
['Qual é bem quente?',['☀️','sol'],[['❄️','neve'],['🧊','gelo'],['⛄','boneco de neve']]],
['Qual é bem gelado?',['🧊','gelo'],[['☀️','sol'],['🔥','fogo'],['🍳','frigideira']]],
['O que a planta precisa para crescer?',['💧','água'],[['🍭','pirulito'],['🧸','ursinho'],['📱','celular']]],
['O que aparece no céu de noite?',['🌙','lua'],[['☀️','sol'],['🌈','arco-íris'],['🚗','carro']]],
['Qual bicho faz mel?',['🐝','abelha'],[['🐶','cachorro'],['🐟','peixe'],['🐢','tartaruga']]],
['De onde nascem as frutas?',['🌳','árvore'],[['🚗','carro'],['🪑','cadeira'],['🧱','tijolo']]],
['Com o que a gente escova os dentes?',['🪥','escova de dentes'],[['🥄','colher'],['🍴','garfo'],['🖍️','giz de cera']]],
['O que a gente faz para ficar limpinho?',['🛁','tomar banho'],[['🎮','jogar'],['🛌','dormir'],['🍭','comer doce']]],
['Qual bicho é bem grande e tem tromba?',['🐘','elefante'],[['🐭','rato'],['🐰','coelho'],['🐱','gato']]],
['Qual bicho pula e vive perto da lagoa?',['🐸','sapo'],[['🐶','cachorro'],['🐮','vaca'],['🐦','passarinho']]],
['O que cai do céu quando chove?',['💧','água'],[['🧱','pedra'],['🍎','maçã'],['🧸','ursinho']]]];
function qCiencia(){
  if(ageBand()==='pre')return pick(CIEN_PRE,6).map(c=>({dom:'',lab:'Ciências: '+c[0],ans:c[1][1],stem:`<span class="stemtext">${esc(c[0])}</span>`,prompt:'Toque na resposta.',say:[{t:c[0]}],
    opts:shuffle([c[1]].concat(c[2])).map(x=>({lab:x[1],h:`<span class="emo">${x[0]}</span>`,ok:x===c[1]})),cols:2,after:[{t:c[1][1]}]}));
  const pool=ageBand()==='big'?CIEN_BIG:CIEN_MID;
  return pick(pool,6).map(c=>({dom:'',lab:'Ciências: '+c[0].slice(0,60),ans:c[1],stem:`<span class="stemtext">${esc(c[0])}</span>`,prompt:'Escolha a resposta certa.',say:[{t:c[0]}],noauto:true,
    opts:shuffle([c[1]].concat(c[2])).map(x=>({lab:x,h:`<span class="otext">${esc(x)}</span>`,ok:x===c[1]})),cols:1}));
}
MODS.mente.acts.push({id:'ciencia',t:'Ciências e natureza',d:'Bichos, plantas, corpo humano e espaço',g:'🔬'});
MQ('ciencia','mente',qCiencia);
CHAL_BIG.push(qCiencia);CHAL_MID.push(qCiencia);CHAL_PRE.push(qCiencia);PRE_OK.mente.push('ciencia');

/* ========== histórias em inglês com interpretação (prática livre) ========== */
const EN_STORIES=[
{t:"Tom's Cat",lv:'Fácil',s:['Tom has a cat.','The cat is black.','The cat likes milk.','Tom loves his cat.'],pt:['Tom tem um gato.','O gato é preto.','O gato gosta de leite.','Tom ama o seu gato.'],
 q:[{q:'What color is the cat?',o:['Black','White','Brown'],a:'Black'},{q:'What does the cat like?',o:['Milk','Juice','Rice'],a:'Milk'},{q:'Who loves the cat?',o:['Tom','Anna','Dad'],a:'Tom'}]},
{t:'A Sunny Day',lv:'Fácil',s:['It is a sunny day.','Mia goes to the park.','She plays with a red ball.','Her dog runs after the ball.'],pt:['É um dia de sol.','Mia vai ao parque.','Ela brinca com uma bola vermelha.','O cachorro dela corre atrás da bola.'],
 q:[{q:'How is the weather?',o:['Sunny','Rainy','Cold'],a:'Sunny'},{q:'Where does Mia go?',o:['To the park','To school','To the beach'],a:'To the park'},{q:'What color is the ball?',o:['Red','Blue','Green'],a:'Red'}]},
{t:'At School',lv:'Fácil',s:['Ben is at school.','He has a blue bag.','In the bag, he has two books and a pencil.','Ben likes to read.'],pt:['Ben está na escola.','Ele tem uma mochila azul.','Na mochila, ele tem dois livros e um lápis.','Ben gosta de ler.'],
 q:[{q:"What color is Ben's bag?",o:['Blue','Red','Yellow'],a:'Blue'},{q:'How many books does Ben have?',o:['Two','One','Three'],a:'Two'},{q:'What does Ben like to do?',o:['Read','Swim','Sleep'],a:'Read'}]},
{t:'My Family',lv:'Fácil',s:['I have a small family.','My mother is a teacher.','My father is a cook.','I have one brother.','We eat dinner together.'],pt:['Eu tenho uma família pequena.','Minha mãe é professora.','Meu pai é cozinheiro.','Eu tenho um irmão.','Nós jantamos juntos.'],
 q:[{q:"What is the mother's job?",o:['A teacher','A doctor','A cook'],a:'A teacher'},{q:'How many brothers does the child have?',o:['One','Two','None'],a:'One'},{q:'Who eats dinner together?',o:['The family','Only the father','Only the brother'],a:'The family'}]},
{t:'The Lost Key',lv:'Médio',s:['Anna cannot find her key.','She looks under the table and behind the sofa.','Then she checks her coat.','The key is in the pocket!','Anna is very happy.'],pt:['Anna não consegue achar a chave.','Ela procura embaixo da mesa e atrás do sofá.','Então ela confere o casaco.','A chave está no bolso!','Anna fica muito feliz.'],
 q:[{q:'What is Anna looking for?',o:['Her key','Her phone','Her shoes'],a:'Her key'},{q:'Where does she find it?',o:['In her coat pocket','Under the table','Behind the sofa'],a:'In her coat pocket'},{q:'How does Anna feel at the end?',o:['Happy','Angry','Tired'],a:'Happy'}]},
{t:'Saturday Plans',lv:'Médio',s:['On Saturday, Leo wakes up early.','He eats breakfast and rides his bike to the beach.','There, he meets his friends and they play volleyball.','In the evening, he goes home tired.'],pt:['No sábado, Leo acorda cedo.','Ele toma café da manhã e vai de bicicleta até a praia.','Lá, ele encontra os amigos e eles jogam vôlei.','À noite, ele volta para casa cansado.'],
 q:[{q:'How does Leo go to the beach?',o:['By bike','By bus','By car'],a:'By bike'},{q:'What do the friends play?',o:['Volleyball','Soccer','Tennis'],a:'Volleyball'},{q:'How is Leo in the evening?',o:['Tired','Hungry','Cold'],a:'Tired'}]},
{t:'The Rainy Picnic',lv:'Médio',s:['Sara planned a picnic, but it started to rain.','She did not cancel it.','She put a blanket in the living room and ate sandwiches with her sister.','It was a fun picnic!'],pt:['Sara planejou um piquenique, mas começou a chover.','Ela não cancelou.','Ela colocou uma manta na sala e comeu sanduíches com a irmã.','Foi um piquenique divertido!'],
 q:[{q:'What happened to the picnic?',o:['It moved inside the house','It was canceled','It was at the park'],a:'It moved inside the house'},{q:'Where did they eat?',o:['In the living room','In the garden','At school'],a:'In the living room'},{q:'Who ate with Sara?',o:['Her sister','Her teacher','Her dog'],a:'Her sister'}]},
{t:'The New Student',lv:'Médio',s:['Carlos is a new student at school.','He is shy, so he sits alone at lunch.','A girl named Julia invites him to sit with her group.','Soon, Carlos has new friends.'],pt:['Carlos é um aluno novo na escola.','Ele é tímido, por isso senta sozinho no almoço.','Uma garota chamada Julia o convida para sentar com o grupo dela.','Logo, Carlos tem novos amigos.'],
 q:[{q:'Why does Carlos sit alone?',o:['He is shy','He is angry','He is sick'],a:'He is shy'},{q:'Who invites Carlos?',o:['Julia','The teacher','His mother'],a:'Julia'},{q:'What happens soon?',o:['He makes new friends','He changes schools','He goes home'],a:'He makes new friends'}]}
];
function enStoryQs(i){
  return EN_STORIES[i].q.map(q=>({dom:'ing',lab:q.q,ans:q.a,stem:`<span class="stemtext">${esc(q.q)}</span>`,prompt:'Escolha a resposta certa. As respostas estão em inglês.',say:[{t:q.q,lang:'en-US',rate:S.rate*0.9}],noauto:true,
    opts:shuffle(q.o).map(o=>({lab:o,h:`<span class="otext">${esc(o)}</span>`,ok:o===q.a})),cols:1,after:[{t:q.a,lang:'en-US',rate:S.rate*0.9}]}));
}
MODS.ingles.acts.push({id:'historias',t:'Histórias em inglês',d:'Leia, ouça e responda perguntas',g:'📖',noPre:true});
MODS.ingles.acts.splice(-1,0,MODS.ingles.acts.pop());
ACTS['ingles:historias']=m=>{
  m.innerHTML=`${backBtn('menu','ingles')}<h2 class="mtitle" style="--c:var(--c-ingles)">Histórias em inglês</h2><p class="msub">Histórias curtas. Ouça em inglês, veja a tradução se precisar e responda às perguntas.</p>
  <div class="acts" style="--c:var(--c-ingles)">${EN_STORIES.map((s,i)=>`<button class="act" data-go="act"${dataArg({m:'ingles',id:'historia',i:i})}><span class="glyph sm">${i+1}</span><span><b>${esc(s.t)}</b><small>${s.lv} · ${s.s.length} frases · ${s.q.length} perguntas</small></span></button>`).join('')}</div>`;
};
ACTS['ingles:historia']=(m,arg)=>{
  const i=arg.i,st=EN_STORIES[i];let showPt=false;
  m.innerHTML=`${backBtn('act',{m:'ingles',id:'historias'})}<h2 class="mtitle" style="--c:var(--c-ingles)">${esc(st.t)}</h2>
  <div class="story">${st.s.map((s,k)=>`<button class="sent" data-k="${k}" lang="en">${esc(s)}<small class="ptr" hidden style="display:block;font-weight:600;opacity:.8;margin-top:4px">${esc(st.pt[k])}</small></button>`).join('')}</div>
  <div class="row" style="--c:var(--c-ingles)"><button class="btn primary" id="sAll">${ICON.speaker}<span>Ouvir a história</span></button><button class="btn" id="sPt" aria-pressed="false">Ver em português</button><button class="btn" id="sQ">Responder as perguntas</button></div>`;
  const sents=$$('.sent',m);
  const mark=k=>sents.forEach((b,j)=>b.classList.toggle('on',j===k));
  const en=t=>({t:t,lang:'en-US',rate:S.rate*0.9});
  sents.forEach((b,k)=>b.onclick=()=>{mark(k);say(en(st.s[k]),()=>mark(-1));});
  $('#sAll',m).onclick=()=>{say(st.s.map(en),()=>mark(-1),mark);};
  $('#sPt',m).onclick=e=>{showPt=!showPt;$$('.ptr',m).forEach(x=>{x.hidden=!showPt;});e.currentTarget.setAttribute('aria-pressed',String(showPt));e.currentTarget.textContent=showPt?'Esconder o português':'Ver em português';};
  $('#sQ',m).onclick=()=>{sfx.tap();quiz(m,{key:'ingles:hist'+i,module:'ingles',make:()=>enStoryQs(i),back:['act',{m:'ingles',id:'historia',i:i}]});};
};

/* ---- v37: histórias em inglês mais longas (9–12 anos) ---- */
EN_STORIES.push(
{t:'The School Garden',lv:'Mais difícil',s:['Last spring, our class decided to build a garden behind the school.','Every student brought something: seeds, small shovels or old buckets.','We planted tomatoes, carrots and sunflowers.','Each morning, two students watered the plants before class.','After two months, the sunflowers were taller than the teacher!','We shared the vegetables with the school kitchen.'],
 pt:['Na primavera passada, nossa turma decidiu construir uma horta atrás da escola.','Cada aluno trouxe algo: sementes, pazinhas ou baldes velhos.','Plantamos tomates, cenouras e girassóis.','Toda manhã, dois alunos molhavam as plantas antes da aula.','Depois de dois meses, os girassóis estavam mais altos que a professora!','Dividimos os legumes com a cozinha da escola.'],
 q:[{q:'Where did the class build the garden?',o:['Behind the school','In a park','At home'],a:'Behind the school'},{q:'What did the students bring?',o:['Seeds, shovels or buckets','Only food','Computers'],a:'Seeds, shovels or buckets'},{q:'When did two students water the plants?',o:['Every morning','Every night','Only on Sundays'],a:'Every morning'},{q:'What happened to the sunflowers after two months?',o:['They were taller than the teacher','They died','They were very small'],a:'They were taller than the teacher'},{q:'What did the class do with the vegetables?',o:['Shared them with the school kitchen','Sold them at a market','Threw them away'],a:'Shared them with the school kitchen'}]},
{t:'The Science Fair',lv:'Mais difícil',s:['Marina was nervous about the science fair.','Her project showed how plants grow toward the light.','For three weeks, she kept a small plant in a box with a hole on one side.','Every few days, she took a photo and measured the stem.','On the day of the fair, the judges asked many questions.','Marina answered calmly, and she won second place.'],
 pt:['Marina estava nervosa com a feira de ciências.','O projeto dela mostrava como as plantas crescem em direção à luz.','Durante três semanas, ela manteve uma plantinha numa caixa com um buraco de um lado.','A cada poucos dias, ela tirava uma foto e media o caule.','No dia da feira, os jurados fizeram muitas perguntas.','Marina respondeu com calma e ganhou o segundo lugar.'],
 q:[{q:'How did Marina feel before the fair?',o:['Nervous','Bored','Angry'],a:'Nervous'},{q:'What did her project show?',o:['Plants grow toward the light','Plants need no water','Plants grow only at night'],a:'Plants grow toward the light'},{q:'How long did she watch the plant?',o:['Three weeks','Three days','Three years'],a:'Three weeks'},{q:'What did she do every few days?',o:['Took a photo and measured the stem','Changed the plant','Watered it with juice'],a:'Took a photo and measured the stem'},{q:'What place did Marina win?',o:['Second place','First place','Third place'],a:'Second place'}]},
{t:'The Lighthouse',lv:'Mais difícil',s:['A long time ago, a man named Henry lived in a lighthouse by the sea.','Every evening, he climbed 120 steps to turn on the big light.','The light helped ships to avoid the dangerous rocks.','One stormy night, a small boat was lost in the fog.','Henry rang a loud bell and kept the light on until morning.','The boat arrived safely, and the sailors thanked him.'],
 pt:['Há muito tempo, um homem chamado Henry morava num farol à beira-mar.','Toda noite, ele subia 120 degraus para acender a luz grande.','A luz ajudava os navios a evitar as pedras perigosas.','Numa noite de tempestade, um barco pequeno se perdeu na neblina.','Henry tocou um sino alto e manteve a luz acesa até de manhã.','O barco chegou em segurança e os marinheiros agradeceram.'],
 q:[{q:'Where did Henry live?',o:['In a lighthouse','On a ship','In a forest'],a:'In a lighthouse'},{q:'How many steps did he climb?',o:['120','12','1,200'],a:'120'},{q:'Why was the light important?',o:['It helped ships avoid the rocks','It warmed the sea','It scared the fish'],a:'It helped ships avoid the rocks'},{q:'What was the problem one stormy night?',o:['A small boat was lost in the fog','The light broke','Henry was sick'],a:'A small boat was lost in the fog'},{q:'How did Henry help the boat?',o:['He rang a bell and kept the light on','He sailed out to it','He called the police'],a:'He rang a bell and kept the light on'}]},
{t:'Learning to Swim',lv:'Mais difícil',s:['Pedro was afraid of deep water, so he never went into the pool.','His cousin Lia offered to teach him.','First, he only sat on the edge and moved his feet.','Next, he practiced floating with a foam board.','It took many weeks, but he did not give up.','Now Pedro swims across the pool and helps other kids who feel scared.'],
 pt:['Pedro tinha medo de água funda, então nunca entrava na piscina.','A prima dele, Lia, ofereceu-se para ensiná-lo.','Primeiro, ele só sentava na borda e mexia os pés.','Depois, ele praticou flutuar com uma prancha de espuma.','Levou muitas semanas, mas ele não desistiu.','Agora Pedro atravessa a piscina e ajuda outras crianças que têm medo.'],
 q:[{q:'Why did Pedro never go into the pool?',o:['He was afraid of deep water','He did not like his cousin','He had no swimsuit'],a:'He was afraid of deep water'},{q:'Who offered to teach him?',o:['His cousin Lia','His teacher','His father'],a:'His cousin Lia'},{q:'What did he do first?',o:['Sat on the edge and moved his feet','Jumped in','Swam across'],a:'Sat on the edge and moved his feet'},{q:'What does "he did not give up" mean?',o:['He kept trying','He stopped','He got angry'],a:'He kept trying'},{q:'What does Pedro do now?',o:['Swims and helps other kids','Never swims','Teaches adults only'],a:'Swims and helps other kids'}]}
);

/* ---- v37: conversas curtas em inglês (prática livre) ---- */
const EN_DLG=[
['Hello! How are you?','I am fine, thank you.',['I am ten years old.','It is on the table.']],
['What is your name?','My name is Ana.',['I like pizza.','It is Monday.']],
['How old are you?','I am nine years old.',['I am from Brazil.','I am fine.']],
['Where are you from?','I am from Brazil.',['I am nine.','Yes, please.']],
['What time is it?','It is three o\'clock.',['It is red.','I like it.']],
['Do you like pizza?','Yes, I do.',['It is Tuesday.','I am happy.']],
['Would you like some water?','Yes, please.',['I am ten.','See you later.']],
['Thank you!','You are welcome.',['Good morning.','I am sorry.']],
['I am sorry.','It is OK.',['You are welcome.','Nice to meet you.']],
['Good morning!','Good morning! How are you?',['Good night!','Goodbye!']],
['Nice to meet you.','Nice to meet you, too.',['See you tomorrow.','I am hungry.']],
['What is your favorite color?','My favorite color is blue.',['I am six years old.','It is a dog.']],
['Can you help me, please?','Sure! What do you need?',['I am a student.','Today is sunny.']],
['What is the weather like today?','It is rainy.',['It is my brother.','I have two cats.']],
['Do you have a pet?','Yes, I have a dog.',['Yes, it is nine o\'clock.','No, I am Tom.']],
['What do you want for lunch?','I want rice and beans.',['I am at school.','It is cold.']],
['Where is the bathroom?','It is down the hall.',['It is my birthday.','I like soccer.']],
['See you tomorrow!','See you! Bye!',['Nice to meet you.','You are welcome.']],
['Happy birthday!','Thank you very much!',['Good night.','I am sorry.']],
['What do you do on weekends?','I play soccer with my friends.',['I am a teacher.','It is a big house.']]
];
function qDialogos(){
  return pick(EN_DLG,6).map(c=>({dom:'ing',lab:c[0],ans:c[1],stem:`<span class="stemtext" lang="en">“${esc(c[0])}”</span>`,prompt:'Escolha a melhor resposta. Ouça a frase e responda em inglês.',say:[{t:c[0],lang:'en-US',rate:S.rate*0.9}],noauto:true,
    opts:shuffle([c[1]].concat(c[2])).map(x=>({lab:x,h:`<span class="otext" lang="en">${esc(x)}</span>`,ok:x===c[1]})),cols:1,after:[{t:c[1],lang:'en-US',rate:S.rate*0.9}]}));
}
MODS.ingles.acts.splice(-1,0,{id:'dialogos',t:'Conversas curtas',d:'Ouça a pergunta e escolha a resposta',g:'💬',noPre:true});
MQ('dialogos','ingles',qDialogos);

