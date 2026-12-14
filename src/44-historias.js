/* ===== v86: histórias de dormir com o nome da criança, contadas pela Capi =====
   Um adulto escreve o primeiro nome, escolhe menino ou menina, a idade e um tema (dinossauros, espaço...).
   O app monta a história a partir de modelos escritos aqui (sem servidor, sem IA): o nome e o tema entram no texto,
   a idade muda o tamanho da história. A Capi narra com a voz do aparelho.
   Fica salvo só neste aparelho: o primeiro nome, menino/menina, idade, tema e um número (semente) para remontar o texto.
   Compartilhar passa pela confirmação de adulto do certificado (certAdulto) e leva o link do app. */
const HIST_MAX=12;
/* marcações nos textos: @ = nome; [ele|ela] = menino|menina; {a|b} = sorteio; $amigo = variável do tema */
const HTEMAS=[
 {k:'dino',nome:'Dinossauros',ico:'🦕',gosta:'dinossauros',cor:'#2B8A3E',
  v:{amigo:['Bolota','Tito','Pipoca'],cor:['verde','azul','laranja']},
  titulo:['@ e o dinossauro que tinha medo do escuro','@ no Vale dos Dinossauros'],
  pags:[
   {e:['🥚','🦕','🌴'],bg:'campo',t:'Um dia, @ achou um ovo enorme no quintal. O ovo fez craque, craque... e de dentro saiu um dinossaurinho $cor chamado $amigo!',
    x:'$amigo piscou os olhos e perguntou: — Você quer ser [o meu amigo|a minha amiga]?'},
   {e:['🦕','🦖','🌋'],bg:'campo',t:'$amigo levou @ para o Vale dos Dinossauros, onde as árvores eram mais altas que prédios.',
    x:'Tinha dinossauro de pescoço comprido comendo folhas e dinossauro pequenininho correndo atrás de borboletas.',
    y:'@ olhava tudo com cuidado, porque um bom explorador observa antes de tocar.'},
   {e:['🦕','🌙','🌲'],bg:'noite',t:'Mas quando o sol foi embora, $amigo começou a tremer. — Eu tenho medo do escuro! — disse ele.',
    x:'As sombras das árvores pareciam monstros, e o vento fazia {uuuuh|fiuuu} lá no alto.'},
   {e:['🦕','✨','⭐'],bg:'noite',t:'@ segurou a pata de $amigo e disse: — Olhe para cima! O escuro é a hora em que as estrelas aparecem.',
    x:'Os vaga-lumes acenderam suas luzinhas, uma por uma, como se dissessem oi.',
    y:'$amigo respirou fundo, contou até cinco e percebeu que o escuro era só o dia descansando.'},
   {e:['🦕','🍃','💤'],bg:'noite',t:'$amigo deu um bocejo de dinossauro, bem grandão: AAAAHHH! Os dois se deitaram em cima de folhas macias.',
    x:'— Obrigado, @. Com você, eu fico corajoso — sussurrou ele.'}
  ],
  fim:{e:['🌋','🌙','💤'],t:'E @ também ficou com os olhinhos pesados. Lá longe, o vulcão roncava baixinho, como se também estivesse dormindo.'}},
 {k:'espaco',nome:'Espaço',ico:'🚀',gosta:'o espaço',cor:'#5F3DC4',
  v:{amigo:['Bip','Zuzu','Pixel']},
  titulo:['@ e a estrelinha que perdeu o brilho','A viagem de @ até as estrelas'],
  pags:[
   {e:['🚀','🌙','✨'],bg:'noite',t:'Numa noite bem estrelada, um foguete pousou na janela de @. Lá de dentro saiu o robô $amigo: — Precisamos [do capitão|da capitã] mais [corajoso|corajosa] da Terra!',
    x:'@ colocou o capacete, apertou o cinto e contou: dez, nove, oito... três, dois, um... DECOLAR!'},
   {e:['🪐','🚀','⭐'],bg:'espaco',t:'O foguete passou pelas nuvens e subiu, subiu, até o céu ficar escuro e cheio de estrelas.',
    x:'Lá fora, Saturno girava com seus anéis, como um bambolê gigante.',
    y:'Lá dentro, tudo flutuava: o lanche, os lápis e até o cabelo de @!'},
   {e:['⭐','🤖','💫'],bg:'espaco',t:'De repente, $amigo apontou para uma estrelinha que piscava fraquinha. — Ela perdeu o brilho!',
    x:'— Sem ela, as crianças da Terra não conseguem fazer seus pedidos — explicou o robô, preocupado.'},
   {e:['🌟','🎵','✨'],bg:'espaco',t:'@ teve uma ideia: cantou a música mais bonita que sabia. A estrelinha ouviu, sorriu e voltou a brilhar como nunca.',
    x:'Todas as outras estrelas piscaram juntas, como se estivessem aplaudindo.',
    y:'@ descobriu que às vezes um gesto de carinho vale mais do que qualquer ferramenta.'},
   {e:['🚀','🌍','☁️'],bg:'noite',t:'Era hora de voltar. O foguete desceu devagar, devagarinho, até pousar de novo na janela.',
    x:'$amigo acenou: — Obrigado, @! Toda noite, olhe para o céu: a estrelinha vai piscar para você.'}
  ],
  fim:{e:['🌙','⭐','💤'],t:'@ deitou na cama, olhou pela janela e viu: lá em cima, uma estrelinha piscava só para [ele|ela].'}},
 {k:'mar',nome:'Fundo do mar',ico:'🐢',gosta:'o fundo do mar',cor:'#1971C2',
  v:{amiga:['Tuca','Lili','Marola']},
  titulo:['@ e a baleia que se perdeu','@ no fundo do mar'],
  pags:[
   {e:['🐢','🌊','🐚'],bg:'praia',t:'@ estava na praia quando uma tartaruga chamada $amiga apareceu nas ondas. — Quer conhecer o fundo do mar? — perguntou ela.',
    x:'@ fez uma bolha mágica em volta da cabeça e pulou na água: tchibum!'},
   {e:['🐠','🐙','🪸'],bg:'mar',t:'Lá embaixo, tudo era azul e brilhante. Peixinhos coloridos nadavam em fila, e um polvo acenava com oito braços ao mesmo tempo!',
    y:'$amiga explicou que os corais são a casa de muitos bichinhos e que é preciso cuidar deles.'},
   {e:['🐳','💧','🐢'],bg:'mar',t:'Então, @ ouviu um choro. Era uma baleia bebê que tinha se perdido da mamãe.',
    x:'— Não chore, a gente vai te ajudar! — disse @, fazendo carinho na cabecinha dela.'},
   {e:['🐚','🎵','🐋'],bg:'mar',t:'@ achou uma concha grande e soprou bem forte: tuuu, tuuu! O som atravessou o mar inteirinho.',
    x:'Lá longe, uma voz grossa respondeu: uuuuum! Era a mamãe baleia, nadando bem rápido.',
    y:'A baleia bebê deu um pulo de alegria e espirrou água para todo lado. Todo mundo riu.'},
   {e:['🐋','🐳','💙'],bg:'mar',t:'A mamãe baleia agradeceu e levou @ e $amiga de volta para a praia, nas costas dela.'}
  ],
  fim:{e:['🌊','🌙','💤'],t:'@ chegou em casa com cheirinho de mar. Deitou na cama e ouviu, bem baixinho, as ondas cantando uma canção de ninar.'}},
 {k:'animais',nome:'Bichos',ico:'🐶',gosta:'bichos',cor:'#E8590C',
  v:{amigo:['Biscoito','Pingo','Paçoca']},
  titulo:['@ e a festa dos bichos da floresta','@ e o ursinho que não sabia dançar'],
  pags:[
   {e:['🐶','🌳','🍂'],bg:'floresta',t:'@ e o cachorrinho $amigo foram passear na floresta. As folhas faziam crec, crec debaixo dos pés.',
    x:'Um passarinho cantou lá do alto: — Hoje tem festa na floresta, e vocês são nossos convidados!'},
   {e:['🐰','🦊','🦉'],bg:'floresta',t:'Os bichos estavam animados: o coelho trouxe cenouras, a raposa trouxe frutinhas e a coruja trouxe uma lanterna de vaga-lumes.'},
   {e:['🐻','💧','🌳'],bg:'tarde',t:'Mas o ursinho estava triste num canto. — Eu não sei dançar — disse ele, baixinho.',
    x:'Os outros bichos já estavam rodando e pulando, e ele tinha vergonha de tentar.'},
   {e:['🐻','🐶','🎶'],bg:'tarde',t:'@ sentou ao lado dele e disse: — Eu te ensino! É só balançar assim, devagarinho.',
    x:'O ursinho tentou: balançou para um lado, balançou para o outro... e riu! $amigo abanou o rabo na mesma hora.',
    y:'@ lembrou que ninguém nasce sabendo, e que errar faz parte de aprender.'},
   {e:['🐻','🐰','🌟'],bg:'noite',t:'Logo, todos dançavam juntos em roda: o urso, o coelho, a raposa, a coruja, $amigo e @.'}
  ],
  fim:{e:['🦉','🌙','💤'],t:'Quando a lua apareceu, a coruja disse: — Hora de dormir, bichinhos. @ voltou para casa com $amigo, e os dois dormiram bem quentinhos.'}},
 {k:'princesas',nome:'Castelos e dragões',ico:'👑',gosta:'castelos e dragões',cor:'#C2255C',
  v:{amigo:['Faísca','Brasinha','Fofo']},
  titulo:['@ e o dragão que não sabia soltar fogo','[O príncipe|A princesa] @ e o Reino das Nuvens'],
  pags:[
   {e:['🏰','👑','☁️'],bg:'castelo',t:'No Reino das Nuvens havia um castelo cor-de-rosa e azul. E nesse dia, @ acordou com uma coroa brilhante na cabeça!',
    x:'— Viva [o príncipe|a princesa] @! — gritavam os moradores do reino.'},
   {e:['🐉','🏰','✨'],bg:'castelo',t:'No alto da torre morava um dragãozinho chamado $amigo. Ele era muito fofo, mas estava preocupado.',
    x:'Todo dragão sabe soltar fogo... menos ele. Quando tentava, só saía fumacinha: puf, puf.'},
   {e:['🐉','💨','😟'],bg:'tarde',t:'— Hoje é a festa do reino, e eu preciso acender a grande fogueira — disse $amigo. — E se eu não conseguir?'},
   {e:['🐉','🔥','✨'],bg:'tarde',t:'@ teve uma ideia: — Vamos treinar juntos! Respire fundo, pense numa coisa feliz e sopre.',
    x:'$amigo pensou em bolo de chocolate, respirou fundo e soprou... e saiu uma chama dourada, cheia de faíscas!',
    y:'@ explicou que o medo às vezes deixa a gente travado, mas que respirar com calma ajuda muito.'},
   {e:['🎆','🏰','🎉'],bg:'noite',t:'A fogueira se acendeu, e o céu do reino ficou cheio de luzes coloridas. Todos dançaram até tarde.'}
  ],
  fim:{e:['🏰','🌙','💤'],t:'Depois da festa, @ tirou a coroa, vestiu o pijama e dormiu no quarto mais alto do castelo. Lá fora, $amigo roncava baixinho, soltando faisquinhas de sono.'}},
 {k:'futebol',nome:'Futebol',ico:'⚽',gosta:'futebol',cor:'#2F9E44',
  v:{bola:['Redondinha','Gorduchinha','Bolinha'],num:['10','7','9']},
  titulo:['O gol de @','@ e o jogo mais bonito do mundo'],
  pags:[
   {e:['⚽','👟','🏟️'],bg:'estadio',t:'Era o dia da grande final do campeonato do bairro. @ calçou a chuteira, vestiu a camisa número $num e correu para o campo.',
    x:'A bola, que se chamava $bola, piscou para [ele|ela]: — Hoje vai ser um jogo especial!'},
   {e:['⚽','🏃','📣'],bg:'estadio',t:'O jogo começou! @ driblou um, driblou dois e tocou a bola para o time. A torcida gritava: {vai, vai, vai!|olê, olê, olê!}'},
   {e:['🧤','😣','⚽'],bg:'estadio',t:'Mas o goleiro do outro time escorregou, caiu e machucou o joelho. Ele começou a chorar.',
    x:'A bola estava livre, bem na frente de @. Era só chutar.'},
   {e:['🤝','🧤','💚'],bg:'estadio',t:'@ chutou a bola para fora e correu para ajudar. — Você está bem? — perguntou, estendendo a mão.',
    x:'A torcida inteira aplaudiu de pé. O goleiro levantou, sorriu e disse obrigado.',
    y:'@ sabia que, no futebol, ser [um bom companheiro|uma boa companheira] é mais importante do que ganhar.'},
   {e:['⚽','🥅','🎉'],bg:'tarde',t:'No último minuto, @ recebeu a bola, olhou para o gol e chutou... GOOOOL! O jogo acabou empatado, e todo mundo comemorou junto.'}
  ],
  fim:{e:['🏆','🌙','💤'],t:'À noite, @ guardou a chuteira, abraçou a medalha e dormiu sonhando com a bola $bola dizendo: — Que jogo lindo, [campeão|campeã]!'}},
 {k:'carros',nome:'Carros',ico:'🚗',gosta:'carros',cor:'#E03131',
  v:{amigo:['Turbo','Ventinho','Zunzum']},
  titulo:['@ e a Corrida do Arco-Íris','@ e o Troféu da Amizade'],
  pags:[
   {e:['🚗','✨','🏁'],bg:'dia',t:'@ ganhou um carrinho de corrida vermelho chamado $amigo. E, quando ninguém estava olhando, ele cresceu, cresceu e ficou do tamanho de um carro de verdade!',
    x:'— Entre aí, @! Hoje é a Corrida do Arco-Íris! — buzinou $amigo: bi-bi!'},
   {e:['🌈','🏎️','🚗'],bg:'dia',t:'A pista era um arco-íris inteirinho! Os carros subiam pelo vermelho, passavam pelo amarelo e desciam escorregando pelo azul.',
    x:'@ segurava o volante com as duas mãos e ria: uhuuu!'},
   {e:['🚙','🔋','😟'],bg:'tarde',t:'No meio da corrida, um carrinho azul parou. — Acabou a minha energia — disse ele, triste.'},
   {e:['🚗','🚙','⭐'],bg:'tarde',t:'@ podia passar direto e ganhar. Mas parou e disse: — $amigo, vamos ajudar!',
    x:'Os dois empurraram o carrinho azul até um posto de energia feito de estrelas.',
    y:'Enquanto ele enchia o tanque de luz, os outros carros passaram zunindo. @ não se importou nem um pouquinho.'},
   {e:['🏁','🏆','🎉'],bg:'noite',t:'Os três chegaram juntos na linha de chegada, buzinando: bi-bi, fom-fom! E o juiz deu um troféu especial: o Troféu da Amizade.'}
  ],
  fim:{e:['🚗','🌙','💤'],t:'Em casa, $amigo voltou a ser um carrinho pequeno e estacionou ao lado do travesseiro. @ deu boa-noite para ele e fechou os olhos.'}},
 {k:'trens',nome:'Trens',ico:'🚂',gosta:'trens',cor:'#1864AB',
  v:{amigo:['Piuí','Tchuco','Lampião']},
  titulo:['@ e o Trem das Estrelas','A viagem de @ no trem do céu'],
  pags:[
   {e:['🚂','✨','🌙'],bg:'noite',t:'Toda noite, quando a cidade dorme, um trem passa pelo céu. Ele se chama $amigo, o Trem das Estrelas. E hoje ele parou bem na janela de @!',
    x:'— Piuí! Guardei um lugar especial para você no primeiro vagão — disse o trenzinho.'},
   {e:['🚃','☁️','🏘️'],bg:'noite',t:'O trem foi andando sobre trilhos de nuvem. Lá embaixo, as casas pareciam de brinquedo, com as janelinhas acesas.',
    x:'Em cada estação subia um passageiro: um coelho com sono, uma girafa de pijama e um gato com um travesseiro debaixo do braço.'},
   {e:['🧸','💧','🌙'],bg:'noite',t:'Na última estação, um ursinho de pelúcia esperava sozinho. Ele tinha caído da cama de uma criança e não sabia voltar.'},
   {e:['🧸','🗺️','🚂'],bg:'noite',t:'@ olhou o mapa das estrelas e disse: — Eu sei o caminho! É a casa da janela amarela, perto da árvore grande.',
    x:'$amigo apitou bem forte e fez a curva: piuííí!',
    y:'@ ajudou o ursinho a entrar pela janela, bem devagar, para não acordar ninguém.'},
   {e:['🧸','🛏️','💛'],bg:'noite',t:'O ursinho deitou ao lado da criança, que sorriu dormindo e deu um abraço bem apertado nele.'}
  ],
  fim:{e:['🚂','🌙','💤'],t:'Por fim, o trem deixou @ em casa. — Boa noite! — apitou $amigo, e foi embora pelo céu, bem devagarinho.'}},
 {k:'herois',nome:'Super-heróis',ico:'🦸',gosta:'super-heróis',cor:'#D9480F',
  v:{amigo:['Bigode','Nuvem','Flash'],capa:['vermelha','azul','dourada']},
  titulo:['@ e a missão da noite','[O super-herói|A super-heroína] @'],
  pags:[
   {e:['🦸','✨','🌃'],bg:'noite',t:'Quando @ vestiu a capa $capa, uma coisa incrível aconteceu: [ele|ela] começou a flutuar! — Uau, eu sou [um super-herói|uma super-heroína]!',
    x:'O gatinho $amigo, que também usava uma capinha, miou: — Miau! A cidade precisa de nós!'},
   {e:['🏙️','🐱','⭐'],bg:'noite',t:'Os dois voaram por cima dos prédios. Lá embaixo, as luzes da cidade brilhavam como estrelas no chão.'},
   {e:['🎈','🌳','💧'],bg:'noite',t:'No parque, uma menininha chorava: o balão dela tinha escapado e estava preso no alto de uma árvore.'},
   {e:['🎈','🦸','😊'],bg:'noite',t:'@ voou até o galho mais alto, soltou o balão com cuidado e devolveu para a menininha.',
    x:'— Obrigada, [super-herói|super-heroína]! — disse ela, com um sorriso enorme.',
    y:'@ percebeu que o maior superpoder não era voar: era ajudar quem precisa.'},
   {e:['🐦','💡','🌟'],bg:'noite',t:'Depois, ainda ajudaram um passarinho a achar o ninho e acenderam a luz de um poste apagado.'}
  ],
  fim:{e:['🦸','🌙','💤'],t:'Missão cumprida! @ voltou pela janela, pendurou a capa na cadeira e se enrolou no cobertor. Até [super-heróis|super-heroínas] precisam dormir.'}}
];
const HINT={dino:'dino',espaco:'espaco',animais:'animais',futebol:'futebol',princesas:'princesas',carros:'carros',trens:'trens'};
const htema=k=>HTEMAS.find(t=>t.k===k)||HTEMAS[0];
const hNivel=a=>a<=5?0:a<=8?1:2;
/* só o primeiro nome, só letras */
function hNome(s){
  let n=String(s||'').trim().split(/\s+/)[0]||'';
  n=n.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ'-]/g,'').slice(0,16);
  return n?n.charAt(0).toUpperCase()+n.slice(1):'';
}
function hFill(t,c){
  return String(t)
    .replace(/\{([^{}]*)\}/g,(a,s)=>{const o=s.split('|');return o[Math.floor(c.r()*o.length)];})
    .replace(/\[([^\[\]|]*)\|([^\[\]]*)\]/g,(a,m,f)=>c.g?f:m)
    .replace(/\$(\w+)/g,(a,k)=>c.v[k]!=null?c.v[k]:a)
    .replace(/@/g,c.n);
}
/* monta a história: {titulo, tema, pags:[{t, e, bg, capi}]} */
function hMontar(h){
  const T=htema(h.t),r=mulberry(h.s|0),lv=hNivel(h.a),c={n:h.n,g:h.g?1:0,r:r,v:{}};
  Object.keys(T.v||{}).forEach(k=>{const o=T.v[k];c.v[k]=o[Math.floor(r()*o.length)];});
  const titulo=hFill(T.titulo[Math.floor(r()*T.titulo.length)],c);
  const pags=[{bg:'noite',capi:1,e:['📖','🌙','⭐'],t:hFill('Oi, eu sou a Capi! Pegue o seu travesseiro, porque a história de hoje é sobre [um menino|uma menina] muito especial: @! @ tem '+h.a+' anos e adora '+T.gosta+'.',c)}];
  T.pags.forEach(p=>{
    let t=hFill(p.t,c);
    if(lv>=1&&p.x)t+=' '+hFill(p.x,c);
    if(lv>=2&&p.y)t+=' '+hFill(p.y,c);
    pags.push({bg:p.bg,e:p.e,t:t,heroi:1});
  });
  pags.push({bg:'noite',capi:1,heroi:1,fim:1,e:T.fim.e,t:hFill(T.fim.t,c)+' Boa noite, '+h.n+'. Bons sonhos!'});
  return {titulo:titulo,tema:T,pags:pags};
}
function hStore(){
  if(!P)return {ult:null,lista:[]};
  if(!P.histo||typeof P.histo!=='object')P.histo={ult:null,lista:[]};
  if(!Array.isArray(P.histo.lista))P.histo.lista=[];
  return P.histo;
}
const hHeroi=h=>h.g?'a heroína':'o herói';
const hHeroiEmo=h=>h.g?'👧':'👦';
function hIdadePadrao(){
  const y=P&&typeof ageYears==='function'?ageYears(P.birth):null;
  if(y!=null&&y>=3)return Math.min(12,y);
  return ({pre:5,m1:6,m2:8,b1:10,teen:12})[band5()]||6;
}

/* ---------- cartão na tela inicial ---------- */
function histCardHTML(){
  if(!P)return '';
  const n=hStore().lista.length;
  return '<button class="hcard" data-go="historias"><span class="hico" aria-hidden="true">🌙</span>'
    +'<span class="st"><small class="slab">História de dormir</small><b>A Capi conta uma história com o seu nome</b>'
    +'<span class="ssub">'+(n?n+(n===1?' história guardada':' histórias guardadas'):'Um adulto escolhe o nome e o tema')+'</span></span>'
    +'<span class="cb" aria-hidden="true">✨</span></button>';
}
(function(){
  const o=challengeHTML;
  challengeHTML=function(){return o.apply(this,arguments)+histCardHTML();};
})();

/* ---------- lista: Minhas histórias ---------- */
const HMES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const hData=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');return m?(+m[3])+' '+HMES[+m[2]-1]:'';};
screens.historias=m=>{
  if(!P){go('who');return;}
  const L=hStore().lista;
  m.innerHTML=backBtn('home')+'<section class="htela">'
    +'<div class="semtop"><div class="semcapi">'+(S.masc?'<img class="hcapi" src="a-capi-leitura.png" alt="Capi lendo um livro" onerror="this.remove()">':'')+'</div>'
    +'<div class="bubble"><p class="slab">Histórias de dormir</p><h2>🌙 Hora da história</h2><p>Um adulto escreve o nome da criança e escolhe o tema. Eu conto uma história em que ela é a heroína!</p></div></div>'
    +'<button class="btn primary hnova" data-go="hform">✨ Criar uma história nova</button>'
    +(L.length?'<h3 class="sech">Minhas histórias</h3><div class="hlista">'+L.map(h=>{const H=hMontar(h);
      return '<div class="hitem" style="--c:'+H.tema.cor+'"><button class="hopen" data-go="hler"'+dataArg({id:h.id})+'><span class="hi" aria-hidden="true">'+H.tema.ico+'</span><span><b>'+esc(H.titulo)+'</b><small>'+esc(H.tema.nome)+(hData(h.d)?' · '+hData(h.d):'')+'</small></span></button>'
        +'<button class="hdel" data-act="histApagar" data-id="'+esc(h.id)+'" aria-label="Apagar a história '+esc(H.titulo)+'">🗑️</button></div>';}).join('')+'</div>'
      :'<p class="smsg hvazia">Ainda não tem nenhuma história. Que tal criar a primeira?</p>')
    +'<p class="hpriv">O nome fica guardado só neste aparelho. Nenhuma foto é usada.</p></section>';
};
NAV_ON.historias='home';
actions.histApagar=b=>{
  const id=b.dataset.id,st=hStore(),h=st.lista.find(x=>x.id===id);if(!h)return;
  const d=overlay('<div class="certgate"><h2>Apagar esta história?</h2><p>'+esc(hMontar(h).titulo)+'</p>'
    +'<div class="row"><button class="btn primary" id="hdOk">Apagar</button><button class="btn" id="hdNo">Voltar</button></div></div>','certg');
  d.querySelector('#hdOk').onclick=()=>{st.lista=st.lista.filter(x=>x.id!==id);save();d.remove();render();};
  d.querySelector('#hdNo').onclick=()=>d.remove();
};

/* ---------- formulário (para o adulto) ---------- */
let HF=null;
screens.hform=m=>{
  if(!P){go('who');return;}
  const u=hStore().ult||{};
  if(!HF)HF={n:u.n||certNome(P)||'',g:u.g===0||u.g===1?u.g:null,a:u.a||hIdadePadrao(),t:u.t||HINT[S.interest]||''};
  const idades=[3,4,5,6,7,8,9,10,11,12];
  m.innerHTML=backBtn('historias')+'<section class="hform">'
    +'<h2 class="mtitle" style="--c:#5F3DC4">✨ Nova história</h2><p class="msub">Para um adulto preencher. A Capi monta a história na hora.</p>'
    +'<label class="hlab" for="hfN">Primeiro nome da criança</label>'
    +'<input id="hfN" class="inp" maxlength="16" autocomplete="off" autocapitalize="words" value="'+esc(HF.n)+'" placeholder="Ex.: Ana">'
    +'<p class="hlab">A história é de</p><div class="seg hseg">'
    +[['0','👦 Um menino'],['1','👧 Uma menina']].map(o=>'<button class="chip'+(String(HF.g)===o[0]?' on':'')+'" data-act="hfG" data-v="'+o[0]+'" aria-pressed="'+(String(HF.g)===o[0])+'">'+o[1]+'</button>').join('')+'</div>'
    +'<p class="hlab">Idade</p><div class="seg hidades">'
    +idades.map(a=>'<button class="chip'+(HF.a===a?' on':'')+'" data-act="hfA" data-v="'+a+'" aria-pressed="'+(HF.a===a)+'" aria-label="'+a+' anos">'+a+'</button>').join('')+'</div>'
    +'<p class="hlab">Do que a criança gosta?</p><div class="htemas">'
    +HTEMAS.map(t=>'<button class="htema'+(HF.t===t.k?' on':'')+'" style="--c:'+t.cor+'" data-act="hfT" data-v="'+t.k+'" aria-pressed="'+(HF.t===t.k)+'"><span aria-hidden="true">'+t.ico+'</span>'+esc(t.nome)+'</button>').join('')+'</div>'
    +'<p class="warn" id="hfErr" role="alert" hidden></p>'
    +'<button class="btn primary hcriar" data-act="hfCriar">🌙 Criar a história</button>'
    +'<p class="hpriv">Só o primeiro nome é usado e fica guardado só neste aparelho. Nenhuma foto.</p></section>';
  const inp=m.querySelector('#hfN');
  inp.addEventListener('input',()=>{HF.n=inp.value;});
};
NAV_ON.hform='home';
const hfMarca=(b,sel)=>{b.closest(sel).querySelectorAll('button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on);});};
actions.hfG=b=>{HF.g=+b.dataset.v;hfMarca(b,'.hseg');sfx.tap();};
actions.hfA=b=>{HF.a=+b.dataset.v;hfMarca(b,'.hidades');sfx.tap();};
actions.hfT=b=>{HF.t=b.dataset.v;hfMarca(b,'.htemas');sfx.tap();};
actions.hfCriar=()=>{
  const inp=$('#hfN'),err=$('#hfErr');if(inp)HF.n=inp.value;
  const n=hNome(HF.n);
  const falta=!n?'Escreva o primeiro nome da criança.':HF.g==null?'Escolha se a história é de um menino ou de uma menina.':!HF.t?'Escolha do que a criança gosta.':'';
  if(falta){if(err){err.hidden=false;err.textContent=falta;}sfx.bad();return;}
  const st=hStore();
  const h={id:'h'+Date.now().toString(36)+rand(1000),s:(Date.now()^Math.floor(Math.random()*1e9))>>>0,n:n,g:HF.g,a:HF.a,t:HF.t,d:today()};
  st.ult={n:n,g:HF.g,a:HF.a,t:HF.t};
  st.lista.unshift(h);if(st.lista.length>HIST_MAX)st.lista.length=HIST_MAX;
  save();HF=null;sfx.ok();
  go('hler',{id:h.id,novo:1},{replace:true});
};

/* ---------- leitura ---------- */
let HL=null; /* {h, H, i, auto} */
function hCena(p,h){
  const e=p.e||[];
  return '<div class="hcena hbg-'+(p.bg||'noite')+'" aria-hidden="true"><i class="hstars"></i>'
    +(e[1]?'<span class="he he1">'+e[1]+'</span>':'')+(e[2]?'<span class="he he2">'+e[2]+'</span>':'')
    +'<span class="he he0">'+(e[0]||'⭐')+'</span>'
    +(p.capi?'<img class="hcapi2" src="a-capi-leitura.png" alt="" onerror="this.remove()">':'')
    +(p.heroi?'<span class="hheroi"><b>'+(p.fim?'😴':hHeroiEmo(h))+'</b><small>'+esc(h.n)+'</small></span>':'')
    +'</div>';
}
screens.hler=(m,arg)=>{
  const id=arg&&arg.id,h=hStore().lista.find(x=>x.id===id);
  if(!h){go('historias',undefined,{replace:true});return;}
  const H=hMontar(h);
  HL={h:h,H:H,i:0,auto:false};
  m.innerHTML=backBtn('historias')+'<section class="hler" data-noswipe style="--c:'+H.tema.cor+'">'
    +'<h2 class="htit">'+esc(H.titulo)+'</h2>'
    +'<div id="hPag"></div>'
    +'<div class="hnav"><button class="iconbtn hprev" data-act="hPrev" aria-label="Página anterior">‹</button><span class="hdots" id="hDots"></span><button class="iconbtn hnext" data-act="hNext" aria-label="Próxima página">›</button></div>'
    +'<div class="row hcontrol"><button class="btn primary" data-act="hOuvir" id="hOuvir">🔊 Ouvir a Capi</button><button class="btn" data-act="hAuto" id="hAuto">▶ Ler tudo</button></div>'
    +'<div id="hFim"></div></section>';
  hPagina(0);
  /* passar página deslizando */
  const box=m.querySelector('.hler');let x0=null,y0=0;
  box.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('button,input')){x0=null;return;}x0=e.touches[0].clientX;y0=e.touches[0].clientY;},{passive:true});
  box.addEventListener('touchend',e=>{if(x0==null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){HL.auto=false;hAutoBtn();stopSpeech();hPagina(HL.i+(dx<0?1:-1));}},{passive:true});
  if(arg.novo&&S.sound)setTimeout(()=>{if(HL&&HL.h===h&&view.name==='hler')hLer(true);},500);
};
NAV_ON.hler='home';
function hPagina(i){
  if(!HL)return;
  const n=HL.H.pags.length;i=Math.max(0,Math.min(n-1,i));HL.i=i;
  const p=HL.H.pags[i],box=$('#hPag');if(!box)return;
  box.innerHTML='<div class="hpag'+(S.anim?' hin':'')+'">'+hCena(p,HL.h)+'<p class="htxt">'+esc(p.t)+'</p>'+(p.fim?'<p class="hfimtag">Fim 🌙</p>':'')+'</div>';
  const d=$('#hDots');if(d)d.innerHTML='<span class="sr">Página '+(i+1)+' de '+n+'</span>'+HL.H.pags.map((_,k)=>'<i class="'+(k===i?'on':k<i?'lido':'')+'"></i>').join('');
  const pv=$('.hprev'),nx=$('.hnext');if(pv)pv.disabled=i===0;if(nx)nx.disabled=i===n-1;
  const f=$('#hFim');
  if(f)f.innerHTML=i===n-1?'<div class="xp hshare"><p class="hlab">Gostou? Mande para a família 💛</p>'
    +'<div class="row certbtns"><button class="btn primary certwa" data-act="hWa">'+ICON_WA+' Mandar no WhatsApp</button><button class="btn" data-act="hDl">Baixar imagem</button></div>'
    +'<div class="row"><button class="chip" data-act="hDeNovo">↺ Ler de novo</button><button class="chip" data-go="hform">✨ Criar outra</button></div></div>':'';
}
function hAutoBtn(){const b=$('#hAuto');if(b)b.textContent=HL&&HL.auto?'⏸ Parar':'▶ Ler tudo';}
function hLer(auto){
  if(!HL)return;
  HL.auto=!!auto;hAutoBtn();
  const my=HL,i=HL.i,p=HL.H.pags[i];
  say({t:p.t},()=>{
    if(HL!==my||!my.auto||my.i!==i||view.name!=='hler')return;
    if(i<my.H.pags.length-1){setTimeout(()=>{if(HL===my&&my.auto&&my.i===i){hPagina(i+1);hLer(true);}},700);}
    else{my.auto=false;hAutoBtn();}
  });
}
actions.hPrev=()=>{sfx.tap();HL.auto=false;hAutoBtn();stopSpeech();hPagina(HL.i-1);};
actions.hNext=()=>{sfx.tap();const a=HL.auto;stopSpeech();hPagina(HL.i+1);if(a)hLer(true);};
actions.hOuvir=()=>{if(!S.sound){S.sound=true;save();}hLer(false);};
actions.hAuto=()=>{if(!HL)return;if(HL.auto){HL.auto=false;stopSpeech();hAutoBtn();return;}if(!S.sound){S.sound=true;save();}hLer(true);};
actions.hDeNovo=()=>{sfx.tap();stopSpeech();HL.auto=false;hAutoBtn();hPagina(0);};
actions.hWa=b=>{sfx.tap();stopSpeech();certAdulto(()=>histCompartilhar(HL.h,b));};
actions.hDl=b=>{sfx.tap();stopSpeech();certAdulto(()=>histSalvar(HL.h,b));};

/* ---------- imagem para compartilhar ---------- */
/*HIST-DRAW-START*/
/* desenha a capa da história num canvas 1080x1350. o = {titulo, nome, heroi, tema:{cor,nome}, emojis[], capi, logo, F, FE, url} */
function histDraw(c,o){
  const W=1080,H=1350,F=o.F,FE=o.FE||'sans-serif',cx=W/2;
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
  const star=(x,y,r,fill)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;c.lineTo(x+rad*Math.cos(a),y+rad*Math.sin(a));}c.closePath();c.fillStyle=fill;c.fill();};
  const lines=(t,max,size,weight)=>{c.font=weight+' '+size+'px '+F;const w=t.split(' '),L=[];let cur='';w.forEach(x=>{const tt=cur?cur+' '+x:x;if(c.measureText(tt).width>max&&cur){L.push(cur);cur=x;}else cur=tt;});if(cur)L.push(cur);return L;};
  /* céu da noite */
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#14215E');g.addColorStop(.62,'#2B3A8C');g.addColorStop(1,o.tema.cor);c.fillStyle=g;c.fillRect(0,0,W,H);
  let sd=11;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
  for(let i=0;i<70;i++){const x=rnd()*W,y=rnd()*H*.75,r=1.5+rnd()*3.5;c.globalAlpha=.35+rnd()*.6;c.fillStyle='#FFF7D6';c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  c.globalAlpha=1;
  [[110,300],[190,470],[960,330],[880,470],[150,90],[790,250]].forEach(p=>star(p[0],p[1],12+rnd()*8,'#FFE38A'));
  /* lua (meia-lua recortada, sem pintar o céu) */
  c.save();c.beginPath();c.arc(930,150,70,0,7);c.clip();c.beginPath();c.rect(840,60,180,180);c.arc(962,128,62,0,Math.PI*2,true);c.fillStyle='#FFE9A8';c.fill();c.restore();
  /* moldura */
  c.lineWidth=10;c.strokeStyle='rgba(255,230,150,.75)';rr(30,30,W-60,H-60,44);c.stroke();
  c.textAlign='center';c.textBaseline='alphabetic';
  /* logo num selo branco */
  if(o.logo){const lw=300,lh=lw*o.logo.height/o.logo.width;c.fillStyle='#fff';rr(cx-lw/2-26,66,lw+52,lh+28,28);c.fill();c.drawImage(o.logo,cx-lw/2,80,lw,lh);}
  else{c.font='800 44px '+F;c.fillStyle='#fff';c.fillText('Mundo das Descobertas',cx,130);}
  c.font='700 36px '+F;c.fillStyle='#D6DDFF';c.fillText('Uma história de dormir em que',cx,320);
  let s=116;c.font='800 '+s+'px '+F;while(s>60&&c.measureText(o.nome).width>860){s-=6;c.font='800 '+s+'px '+F;}
  c.fillStyle='#FFD43B';c.fillText(o.nome,cx,432);
  c.font='700 36px '+F;c.fillStyle='#D6DDFF';c.fillText('é '+o.heroi,cx,486);
  /* título num cartão */
  let ts=58,L=lines(o.titulo,820,ts,'800');while(L.length>2&&ts>40){ts-=4;L=lines(o.titulo,820,ts,'800');}
  const th=L.length*ts*1.2+60;c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=24;c.shadowOffsetY=10;c.fillStyle='#fff';rr(90,530,W-180,th,34);c.fill();c.restore();
  c.fillStyle=o.tema.cor;L.forEach((l,i)=>{c.font='800 '+ts+'px '+F;c.fillText(l,cx,530+48+ts*.85+i*ts*1.2);});
  /* cena com os emojis do tema */
  const sy=530+th+34,sh=220;
  c.fillStyle='rgba(255,255,255,.12)';rr(90,sy,W-180,sh,40);c.fill();
  const e=o.emojis||[];c.fillStyle='#000';
  if(e[1]){c.font='96px '+FE;c.fillText(e[1],280,sy+sh/2+34);}
  if(e[2]){c.font='96px '+FE;c.fillText(e[2],800,sy+sh/2+34);}
  if(e[0]){c.font='150px '+FE;c.fillText(e[0],cx,sy+sh/2+54);}
  /* Capi lendo e o convite */
  if(o.capi){const ch=300,cw=ch*o.capi.width/o.capi.height;c.drawImage(o.capi,80,H-56-ch,cw,ch);}
  const rx=700;
  c.font='700 34px '+F;c.fillStyle='#fff';c.fillText('Contada pela Capi',rx,H-230);
  c.font='600 28px '+F;c.fillStyle='#D6DDFF';c.fillText('Crie uma história com o nome',rx,H-176);c.fillText('do seu filho ou da sua filha:',rx,H-138);
  c.font='800 32px '+F;c.fillStyle='#FFD43B';c.fillText(o.url.replace(/^https?:\/\//,'').replace(/\/$/,''),rx,H-88);
}
/*HIST-DRAW-END*/
async function histBlob(h){
  const H=hMontar(h),F='Fredoka,"Trebuchet MS",system-ui,sans-serif',FE='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  try{if(document.fonts&&document.fonts.load)await Promise.race([Promise.all([document.fonts.load('800 90px Fredoka'),document.fonts.load('700 36px Fredoka')]),new Promise(r=>setTimeout(r,1500))]);}catch(e){}
  const L=await Promise.all([certImg('a-capi-leitura.png'),certImg(ARTE.logo||'a-logo.png')]);
  const o={titulo:H.titulo,nome:h.n,heroi:hHeroi(h),tema:H.tema,emojis:H.tema.pags[0].e,capi:L[0]||await certImg(MIMG.capy),logo:L[1],F:F,FE:FE,url:CERT_URL};
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
  histDraw(cv.getContext('2d'),o);
  return await new Promise(r=>cv.toBlob(r,'image/png'));
}
const histFile=h=>'historia-'+String(h.n).normalize('NFD').replace(/[^A-Za-z]+/g,'').toLowerCase()+'.png';
function histTexto(h){
  const H=hMontar(h);
  return '🌙 *'+H.titulo+'*\nUma história de dormir em que '+h.n+' é '+hHeroi(h)+', contada pela Capi.\n\n'
    +H.pags.slice(1).map(p=>p.t).join('\n\n')
    +'\n\n✨ Crie uma história com o nome do seu filho ou da sua filha no Mundo das Descobertas: '+CERT_URL;
}
async function histCompartilhar(h,btn){
  const t0=btn&&btn.innerHTML;if(btn){btn.disabled=true;btn.textContent='Preparando…';}
  try{
    const blob=await histBlob(h),nome=histFile(h),txt=histTexto(h);
    let file=null;try{file=new File([blob],nome,{type:'image/png'});}catch(e){}
    if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],text:txt});return;}catch(e){if(e&&e.name==='AbortError')return;}
    }
    certBaixar(blob,nome);
    const u='https://wa.me/?text='+encodeURIComponent(txt);
    setTimeout(()=>{try{window.open(u,'_blank','noopener');}catch(e){location.href=u;}},400);
  }catch(e){}
  finally{if(btn){btn.disabled=false;btn.innerHTML=t0;}}
}
async function histSalvar(h,btn){
  const t0=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Preparando…';}
  try{certBaixar(await histBlob(h),histFile(h));}catch(e){}
  if(btn){btn.disabled=false;btn.textContent=t0;}
}
