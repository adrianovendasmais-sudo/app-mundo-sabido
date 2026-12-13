CHAL_PRE.push(qShapes);
function collectWorlds(band,birth){
  const b=band==='auto'?bandFromBirth(birth):normBand(band,birth),def=worldsFor(b);
  const arr=ALLW.filter(k=>{const c=document.getElementById('wd-'+k);return c&&c.checked;});
  if(!arr.length||(arr.length===def.length&&arr.every(k=>def.indexOf(k)>=0)))return null;
  return arr;
}
function worldsPanelHTML(d){
  const b=d.band&&d.band!=='auto'?normBand(d.band,d.birth):bandFromBirth(d.birth),sel=Array.isArray(d.worlds)&&d.worlds.length?d.worlds:worldsFor(b);
  return '<details class="panel"><summary><h3>Mundos liberados</h3></summary><p class="hint">O app escolhe os mundos pela idade. Você pode ligar ou desligar qualquer um. Se mudar a idade ou a faixa, a lista volta para o padrão da idade.</p>'
    +ALLW.map(k=>'<label class="chk"><input type="checkbox" id="wd-'+k+'"'+(sel.indexOf(k)>=0?' checked':'')+'><span>'+esc(TILE[k]||('Mundo '+WNAME[k]))+'</span></label>').join('')+'</details>';
}
function bindPform(){
  const pb=()=>{const v=$('#pf-band').value;return v==='auto'?bandFromBirth($('#pf-birth').value):normBand(v,$('#pf-birth').value);};
  const upd=reset=>{
    const b=pb(),y=ageYears($('#pf-birth').value),info=$('#pf-bandinfo');
    if(info)info.textContent='Faixa em uso: '+BAND_NAME[b]+(y!=null?' (idade: '+y+' anos)':'')+'. Mundos: '+worldsFor(b).map(k=>WNAME[k]).join(', ')+'.';
    if(reset)ALLW.forEach(k=>{const c=$('#wd-'+k);if(c)c.checked=worldsFor(b).indexOf(k)>=0;});
  };
  $('#pf-birth').oninput=$('#pf-birth').onchange=()=>upd(true);$('#pf-band').onchange=()=>upd(true);upd(false);
}

ACTS['letras:ordem']=m=>quiz(m,{key:'letras:ordem',module:'letras',make:qOrdemAlfa,back:['menu','letras']});
ACTS['letras:maiusc']=m=>quiz(m,{key:'letras:maiusc',module:'letras',make:qMaiMin,back:['menu','letras']});
ACTS['leitura:rima']=m=>quiz(m,{key:'leitura:rima',module:'leitura',make:qRima,back:['menu','leitura']});
ACTS['leitura:oposto']=m=>quiz(m,{key:'leitura:oposto',module:'leitura',make:qOpostos,back:['menu','leitura']});
ACTS['contas:n5']=m=>quiz(m,{key:'contas:n5',module:'contas',make:()=>qFalta(1).concat(qFalta(2)).slice(0,8),back:['menu','contas']});
ACTS['contas:n6']=m=>quiz(m,{key:'contas:n6',module:'contas',make:qMaior,back:['menu','contas']});
ACTS['contas:n7']=m=>quiz(m,{key:'contas:n7',module:'contas',make:qDobro,back:['menu','contas']});
ACTS['contas:n8']=m=>quiz(m,{key:'contas:n8',module:'contas',make:qVizinho,back:['menu','contas']});
ACTS['contas:n9']=m=>quiz(m,{key:'contas:n9',module:'contas',make:qContar,back:['menu','contas']});
ACTS['mente:intruso']=m=>quiz(m,{key:'mente:intruso',module:'mente',make:qIntruso,back:['menu','mente']});

/* ---- Capi interativa: reações, toque, armário e traçado de letras ---- */
const CAP_PH={happy:['Isso!','Muito bem!','Você é demais!','Mandou bem!','Uhul!','Que esperto!'],try:['Quase! Tente de novo.','Calma, você consegue!','Respire e tente outra vez.'],idle:['Estamos aqui com você!','Pense com calma.','Vamos lá!'],
  memo:['Guarde na memória!'],tap:['Oi! Nós somos a Lia e o Léo!','Vamos aprender juntos?','Você é muito esperto!','Quer um desafio?','Adoramos estudar com você!','A gente adora aprender!']};
const CAP_EMO={happy:['🎉','⭐','👏'],try:['💪'],idle:['💬'],memo:['🤔']};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function capiHTML(){return '<div class="capi" id="capi" data-st="idle">'+mascot('happy','sm')+'<span class="cbub" id="cbub" role="status">'+rnd(CAP_PH.idle)+'</span><span class="cemo" id="cemo" aria-hidden="true">'+rnd(CAP_EMO.idle)+'</span></div>';}
function capiSet(m,st,txt){
  const c=$('#capi',m);if(!c)return;
  c.dataset.st='';void c.offsetWidth;c.dataset.st=st;
  const b=$('#cbub',m),e=$('#cemo',m);if(b)b.textContent=txt||rnd(CAP_PH[st]||CAP_PH.idle);if(e)e.textContent=rnd(CAP_EMO[st]||CAP_EMO.idle);
}
actions.capi=cf=>{
  const box=cf.closest('.hero2,.mcap')||cf.parentNode;
  cf.classList.remove('jump');void cf.offsetWidth;cf.classList.add('jump');
  const old=$('.cbub.float',box);if(old)old.remove();
  const t=rnd(CAP_PH.tap),b=document.createElement('span');b.className='cbub float';b.textContent=t;box.appendChild(b);
  setTimeout(()=>{b.remove();cf.classList.remove('jump');},2600);
  sfx.ok();say({t:t});
};
/* acessórios (desbloqueiam com rodadas completas) */
function roundsAll(){return Object.keys(S.rounds).reduce((a,k)=>a+(S.rounds[k]||0),0);}
function petals(){return [0,72,144,216,288].map(a=>'<circle cx="0" cy="-13" r="9" fill="#ff8fb8" transform="rotate('+a+')"/>').join('');}
/* acessórios desenhados sobre a Lia (x=116) e o Léo (x=296), na mesma escala da imagem (411x460) */
const KIDS=[{x:116,t:212,e:146},{x:296,t:208,e:142}];
const two=f=>KIDS.map(f).join('');
const ACC=[
 {id:'oculos',slot:'eyes',n:'Óculos escuros',ico:'😎',need:2,svg:two(k=>'<g fill="#1b1b2f"><circle cx="'+(k.x-23)+'" cy="'+k.e+'" r="17"/><circle cx="'+(k.x+23)+'" cy="'+k.e+'" r="17"/></g><path d="M'+(k.x-8)+' '+(k.e-4)+'Q'+k.x+' '+(k.e-10)+' '+(k.x+8)+' '+(k.e-4)+'" stroke="#1b1b2f" stroke-width="5" fill="none"/><path d="M'+(k.x-40)+' '+(k.e-4)+'L'+(k.x-58)+' '+(k.e-8)+'M'+(k.x+40)+' '+(k.e-4)+'L'+(k.x+58)+' '+(k.e-8)+'" stroke="#1b1b2f" stroke-width="5" stroke-linecap="round"/><ellipse cx="'+(k.x-28)+'" cy="'+(k.e-6)+'" rx="6" ry="4" fill="#fff" opacity=".45"/><ellipse cx="'+(k.x+18)+'" cy="'+(k.e-6)+'" rx="6" ry="4" fill="#fff" opacity=".45"/>')},
 {id:'gravata',slot:'neck',n:'Gravata-borboleta',ico:'🎀',need:5,svg:two(k=>'<path d="M'+k.x+' '+(k.t+12)+'L'+(k.x-24)+' '+k.t+'L'+(k.x-24)+' '+(k.t+26)+'Z" fill="#E03131"/><path d="M'+k.x+' '+(k.t+12)+'L'+(k.x+24)+' '+k.t+'L'+(k.x+24)+' '+(k.t+26)+'Z" fill="#E03131"/><rect x="'+(k.x-6)+'" y="'+(k.t+4)+'" width="12" height="16" rx="5" fill="#B02525"/><circle cx="'+(k.x-14)+'" cy="'+(k.t+13)+'" r="2.5" fill="#fff"/><circle cx="'+(k.x+14)+'" cy="'+(k.t+13)+'" r="2.5" fill="#fff"/>')},
 {id:'flor',slot:'ear',n:'Flor no cabelo',ico:'🌸',need:9,svg:'<g transform="translate(66 92)">'+petals()+'<circle r="7" fill="#FFD43B"/></g><g transform="translate(352 104) scale(.8)">'+petals()+'<circle r="7" fill="#FFD43B"/></g>'},
 {id:'cachecol',slot:'neck',n:'Cachecol',ico:'🧣',need:14,svg:two(k=>'<path d="M'+(k.x-38)+' '+(k.t-2)+'Q'+k.x+' '+(k.t+24)+' '+(k.x+38)+' '+(k.t-2)+'L'+(k.x+40)+' '+(k.t+14)+'Q'+k.x+' '+(k.t+42)+' '+(k.x-40)+' '+(k.t+14)+'Z" fill="#E64980"/><path d="M'+(k.x+14)+' '+(k.t+20)+'L'+(k.x+34)+' '+(k.t+14)+'L'+(k.x+40)+' '+(k.t+70)+'L'+(k.x+20)+' '+(k.t+72)+'Z" fill="#D6336C"/><path d="M'+(k.x-24)+' '+(k.t+12)+'l6-8M'+(k.x-4)+' '+(k.t+18)+'l6-8M'+(k.x+22)+' '+(k.t+34)+'l14-3M'+(k.x+24)+' '+(k.t+52)+'l14-3" stroke="#fff" stroke-width="5" stroke-linecap="round"/>')},
 {id:'capa',slot:'back',n:'Capa de herói',ico:'🦸',need:20,svg:two(k=>'<path d="M'+(k.x-40)+' '+(k.t+4)+'L'+(k.x+40)+' '+(k.t+4)+'Q'+(k.x+78)+' '+(k.t+110)+' '+(k.x+72)+' '+(k.t+176)+'L'+(k.x-72)+' '+(k.t+176)+'Q'+(k.x-78)+' '+(k.t+110)+' '+(k.x-40)+' '+(k.t+4)+'Z" fill="#E03131"/><path d="M'+(k.x+40)+' '+(k.t+4)+'Q'+(k.x+78)+' '+(k.t+110)+' '+(k.x+72)+' '+(k.t+176)+'" stroke="#B02525" stroke-width="5" fill="none"/>')}];
const accOn=a=>roundsAll()>=a.need;
function accSvg(back){
  const c=(P&&P.cap)||{};
  const s=ACC.filter(a=>(a.slot==='back')===!!back&&c[a.slot]===a.id&&accOn(a)).map(a=>a.svg).join('');
  return s?'<svg class="cacc'+(back?' back':'')+'" viewBox="0 0 411 460" aria-hidden="true">'+s+'</svg>':'';
}
/* traçar letras e números com o dedo */
const TFONT='800 250px "Fredoka","Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif';
function traceGame(m,kind){
  const myView=view;
  const items=(kind==='letras'?pick(LETTERS,6).map(L=>({ch:S.upper?L[0]:L[0].toLowerCase(),say:'Trace a letra '+L[3]+'.',lab:'Traçar a letra '+L[0]})):pick('0123456789'.split(''),6).map(d=>({ch:d,say:'Trace o número '+d+'.',lab:'Traçar o número '+d})));
  let i=0,earned=0;
  function show(){
    const it=items[i];let tries=0,full=false;const t0=Date.now(),p0=PAUSED_MS;
    m.innerHTML='<section class="play" style="--c:var(--c-'+kind+')">'+playbar(i,items.length)+'<div class="qcard"><p class="prompt">Passe o dedo por cima '+(kind==='letras'?'da letra':'do número')+'. Siga a forma.</p>'
      +'<div class="tracebox"><canvas id="tc" width="320" height="320" aria-label="Área para traçar"></canvas></div>'
      +'<div class="row" style="margin:0"><button class="btn" id="tclr">Limpar</button><button class="btn primary" id="tok">Pronto</button><button class="btn" id="tskip" hidden>Pular</button></div></div>'
      +'<p class="fb" id="fb" role="status" aria-live="polite"></p>'+((S.masc)?capiHTML():'')+'</section>';
    if(tokenOn())$('.playbar',m).insertAdjacentHTML('afterend',tokenBarHTML());
    capiSet(m,'idle','Siga a forma com o dedo!');
    const cv=$('#tc',m),ctx=cv.getContext('2d'),W=320;
    const mk=document.createElement('canvas');mk.width=mk.height=W;const mc=mk.getContext('2d');
    const ink=document.createElement('canvas');ink.width=ink.height=W;const ic=ink.getContext('2d');
    function glyph(c){c.font=TFONT;c.textAlign='center';c.textBaseline='middle';c.fillText(it.ch,W/2,W/2+14);}
    mc.fillStyle='#000';glyph(mc);
    const mask=mc.getImageData(0,0,W,W).data;let gTot=0;for(let k=3;k<mask.length;k+=4)if(mask[k]>128)gTot++;
    cv._mask=mask;
    const col=getComputedStyle(m.firstChild).getPropertyValue('--c').trim()||'#2F78E6';
    ic.lineCap='round';ic.lineJoin='round';ic.lineWidth=30;ic.strokeStyle='#000';
    function draw(){
      ctx.clearRect(0,0,W,W);ctx.fillStyle='rgba(120,140,190,.28)';glyph(ctx);
      ctx.save();ctx.globalAlpha=.9;ctx.drawImage(ink,0,0);ctx.restore();
      ctx.globalCompositeOperation='source-atop';ctx.fillStyle=col;ctx.globalAlpha=.85;ctx.fillRect(0,0,W,W);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    }
    /* o desenho é recolorido só onde a criança passou; o guia é redesenhado por baixo */
    function paint(){
      ctx.clearRect(0,0,W,W);ctx.fillStyle='rgba(120,140,190,.30)';glyph(ctx);
      const tmp=document.createElement('canvas');tmp.width=tmp.height=W;const tc=tmp.getContext('2d');tc.drawImage(ink,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle=col;tc.fillRect(0,0,W,W);
      ctx.globalAlpha=.8;ctx.drawImage(tmp,0,0);ctx.globalAlpha=1;
    }
    let down=false,last=null;
    const pt=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*W/r.height};};
    cv.addEventListener('pointerdown',e=>{e.preventDefault();down=true;last=pt(e);try{cv.setPointerCapture(e.pointerId);}catch(x){}ic.beginPath();ic.moveTo(last.x,last.y);ic.lineTo(last.x+.1,last.y+.1);ic.stroke();paint();});
    cv.addEventListener('pointermove',e=>{if(!down)return;e.preventDefault();const p=pt(e);ic.beginPath();ic.moveTo(last.x,last.y);ic.lineTo(p.x,p.y);ic.stroke();last=p;paint();});
    const up=()=>{down=false;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',up);
    paint();
    $('#qb',m).onclick=()=>backTo('menu',kind);
    $('#tclr',m).onclick=()=>{ic.clearRect(0,0,W,W);paint();sfx.tap();};
    const next=()=>{if(view!==myView)return;i++;if(i>=items.length)result(m,{module:kind,key:kind+':tracar',earned:earned,total:items.length,again:()=>traceGame(m,kind),back:['menu',kind]});else show();};
    $('#tskip',m).onclick=()=>{sfx.tap();logEntry({mod:kind,act:kind+':tracar',dom:kind==='letras'?'letra':'calc',lab:it.lab,ans:it.ch,ok1:false,tries:tries,ms:Date.now()-t0-(PAUSED_MS-p0),listens:0,err:['pulou'],cov:null});next();};
    $('#tok',m).onclick=()=>{
      const d=ic.getImageData(0,0,W,W).data;let inG=0,tot=0;
      for(let k=3,px=0;k<d.length;k+=4,px++){if(d[k]>40){tot++;if(mask[k]>128)inG++;}}
      const cov=gTot?inG/gTot:0,prec=tot?inG/tot:0,ok=tot>40&&cov>=0.5&&prec>=0.55;
      tries++;const fb=$('#fb',m);
      if(ok){
        const first=tries===1;if(first){earned++;addStars(1);if(tokenOn()){full=tokenAdd();refreshTokens(m);}}
        sfx.ok();if(first&&S.reinf==='stars')confetti();
        fb.textContent=first?praise():'Isso! Agora ficou bom.';fb.className='fb good';capiSet(m,'happy');say({t:fb.textContent});
        logEntry({mod:kind,act:kind+':tracar',dom:kind==='letras'?'letra':'calc',lab:it.lab,ans:it.ch,ok1:first,tries:tries,ms:Date.now()-t0-(PAUSED_MS-p0),listens:0,err:[],cov:Math.round(cov*100)});
        $('#tok',m).disabled=true;$('#tclr',m).disabled=true;
        if(full)setTimeout(()=>{if(view===myView)showReward();},900);
        setTimeout(()=>{if(PAUSED){const w=setInterval(()=>{if(!PAUSED){clearInterval(w);next();}},300);}else next();},1800);
      }else{
        sfx.bad();fb.textContent=tot<=40?'Passe o dedo por cima da forma.':(prec<0.55?'Tente ficar por cima da forma.':'Quase! Cubra mais um pouquinho.');fb.className='fb try';capiSet(m,'try');say({t:fb.textContent});
        if(tries>=2)$('#tskip',m).hidden=false;
      }
    };
    setTimeout(()=>{if(view===myView)say({t:it.say});},300);
  }
  show();
}
MODS.letras.acts.push({id:'tracar',t:'Traçar letras',d:'Cubra a letra com o dedo',g:'✍️'});
MODS.contas.acts.push({id:'tracar',t:'Traçar números',d:'Cubra o número com o dedo',g:'✍️'});
ACTS['letras:tracar']=m=>traceGame(m,'letras');
ACTS['contas:tracar']=m=>traceGame(m,'contas');
/* armário da Capi */
screens.armario=m=>{
  const c=P.cap||(P.cap={eyes:'',neck:'',ear:'',back:''}),tot=roundsAll();
  m.innerHTML=backBtn('home')+'<h2 class="mtitle" style="--c:var(--c-puzzle)">Armário da Lia e do Léo</h2><p class="msub">Complete rodadas para ganhar acessórios. Toque para a Lia e o Léo vestirem ou tirarem.</p>'
   +'<div class="armprev" id="armprev">'+mascot('happy','big')+'</div><p class="msub" style="text-align:center">'+tot+' '+(tot===1?'rodada completa':'rodadas completas')+'</p>'
   +'<div class="armlist">'+ACC.map(a=>{const on=accOn(a),worn=c[a.slot]===a.id;
     return '<button class="armitem'+(worn?' worn':'')+(on?'':' lock')+'" data-act="arm" data-id="'+a.id+'"'+(on?'':' disabled')+' aria-pressed="'+worn+'"><span class="ai" aria-hidden="true">'+(on?a.ico:'🔒')+'</span><b>'+a.n+'</b><small>'+(on?(worn?'Vestido':'Vestir'):'Faltam '+(a.need-tot)+' rodadas')+'</small></button>';}).join('')+'</div>';
};
actions.arm=b=>{
  const a=ACC.find(x=>x.id===b.dataset.id);if(!a||!accOn(a))return;
  const c=P.cap||(P.cap={eyes:'',neck:'',ear:'',back:''});c[a.slot]=c[a.slot]===a.id?'':a.id;save();sfx.ok();
  screens.armario($('#main'));
};

/* --- letras --- */
ACTS['letras:explorar']=m=>{
  let sel=0;
  m.innerHTML=`${backBtn('menu','letras')}<h2 class="mtitle" style="--c:var(--c-letras)">Conhecer as letras</h2><p class="msub">Toque em uma letra para ver a figura e ouvir como se fala.</p>
  <div class="letterdetail" id="ld"></div>
  <div class="lgrid">${LETTERS.map((L,k)=>`<button class="lbtn" data-k="${k}" aria-label="Letra ${L[0]}">${L[0]}<small>${L[0].toLowerCase()}</small></button>`).join('')}</div>`;
  function paint(speak){
    const L=LETTERS[sel];
    $('#ld',m).innerHTML=`<div class="ldbig">${L[0]}<small>${L[0].toLowerCase()}</small></div><span class="emo xl">${L[2]}</span>
    <div style="display:grid;gap:10px;justify-items:start"><div class="ldtext"><b>${L[0]}</b> de <span class="w">${L[1]}</span></div>
    <button class="listen" id="ldl">${ICON.speaker}<span>Ouvir</span></button></div>`;
    $$('.lbtn',m).forEach((b,k)=>b.classList.toggle('on',k===sel));
    const talk=()=>say([{t:L[3]},{t:L[0]+' de '+L[1]}]);
    $('#ldl',m).onclick=talk;
    if(speak)talk();
  }
  $$('.lbtn',m).forEach(b=>b.onclick=()=>{sel=+b.dataset.k;sfx.tap();paint(true);});
  paint(false);
};
ACTS['letras:silabas']=m=>syllables(m);
ACTS['letras:inicial']=m=>quiz(m,{key:'letras:inicial',module:'letras',make:qLetraInicial,back:['menu','letras']});
ACTS['letras:achar']=m=>quiz(m,{key:'letras:achar',module:'letras',make:qLetraNome,back:['menu','letras']});
ACTS['letras:silfalta']=m=>quiz(m,{key:'letras:silfalta',module:'letras',make:qSilabaFalta,back:['menu','letras']});
ACTS['mente:diferente']=m=>quiz(m,{key:'mente:diferente',module:'mente',make:qAtencao,back:['menu','mente']});
ACTS['mente:memoria']=m=>quiz(m,{key:'mente:memoria',module:'mente',make:qMemoria,back:['menu','mente']});
ACTS['mente:padrao']=m=>quiz(m,{key:'mente:padrao',module:'mente',make:qPadroes,back:['menu','mente']});

function syllables(m){
  const myView=view;const words=pick(sylPool(),6);let i=0,earned=0;
  function show(){
    const w=words[i];let filled=0,mistakes=false,locked=false;
    const word=w.s.join('').toLowerCase();
    const extra=pick(SYLPOOL.filter(x=>w.s.indexOf(x)<0),1);
    const tiles=shuffle(w.s.concat(extra)).map(t=>({t:t,used:false}));
    m.innerHTML=`<section class="play" style="--c:var(--c-letras)">${playbar(i,words.length)}
    <div class="qcard"><div class="stem"><span class="emo xl">${w.e}</span></div><p class="prompt">Toque nas sílabas na ordem certa.</p>
    <div class="slots">${w.s.map(()=>'<span class="slot w"></span>').join('')}</div>
    <button class="listen" id="ql">${ICON.speaker}<span>Ouvir</span></button></div>
    <div class="sylrow">${tiles.map((t,k)=>`<button class="syl w" data-k="${k}">${t.t}</button>`).join('')}</div>
    <p class="fb" id="fb" role="status" aria-live="polite"></p></section>`;
    $('#qb',m).onclick=()=>backTo('menu','letras');
    $('#ql',m).onclick=()=>say({t:word});
    const fb=$('#fb',m);
    $$('.syl',m).forEach(b=>b.onclick=()=>{
      if(locked)return;
      const t=tiles[+b.dataset.k];if(t.used)return;
      if(t.t===w.s[filled]){
        t.used=true;b.disabled=true;b.classList.add('used');
        const sl=$$('.slot',m)[filled];sl.textContent=t.t;sl.classList.add('on');
        filled++;sfx.tap();
        if(filled===w.s.length){
          locked=true;sfx.ok();
          let msg=praise();
          if(!mistakes){earned++;addStars(1);}else msg='Isso! Palavra completa.';
          fb.textContent=msg;fb.className='fb good';
          say([{t:word},{t:msg}]);
          setTimeout(()=>{if(view!==myView)return;i++;if(i<words.length)show();else result(m,{module:'letras',key:'letras:silabas',earned:earned,total:words.length,again:()=>syllables(m),back:['menu','letras']});},2200);
        }
      }else{
        mistakes=true;sfx.bad();
        b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');
        b.addEventListener('animationend',()=>b.classList.remove('wrong'),{once:true});
        fb.textContent='Essa não é a próxima. Tente outra!';fb.className='fb try';
      }
    });
    setTimeout(()=>{if(view===myView)say({t:word});},300);
  }
  show();
}

/* --- leitura --- */
ACTS['leitura:palavra']=m=>quiz(m,{key:'leitura:palavra',module:'leitura',make:qPalavraFigura,back:['menu','leitura']});
ACTS['leitura:frase']=m=>quiz(m,{key:'leitura:frase',module:'leitura',make:qFrase,back:['menu','leitura']});
ACTS['leitura:historias']=m=>{
  m.innerHTML=`${backBtn('menu','leitura')}<h2 class="mtitle" style="--c:var(--c-leitura)">Histórias</h2><p class="msub">Escolha uma história. Toque nas frases para ouvir ou peça para ler tudo.</p>
  <div class="acts" style="--c:var(--c-leitura)">${STORIES.map((s,i)=>`<button class="act" data-go="act"${dataArg({m:'leitura',id:'historia',i:i})}><span class="glyph sm">${i+1}</span><span><b>${esc(s.t)}</b><small>${s.s.length} frases · ${s.q.length} perguntas</small></span></button>`).join('')}</div>`;
};
ACTS['leitura:historia']=(m,arg)=>{
  const i=arg.i,st=STORIES[i];
  m.innerHTML=`${backBtn('act',{m:'leitura',id:'historias'})}<h2 class="mtitle" style="--c:var(--c-leitura)">${esc(st.t)}</h2>
  <div class="story">${st.s.map((s,k)=>`<button class="sent" data-k="${k}">${esc(s)}</button>`).join('')}</div>
  <div class="row" style="--c:var(--c-leitura)"><button class="btn primary" id="sAll">${ICON.speaker}<span>Ouvir a história</span></button><button class="btn" id="sQ">Responder as perguntas</button></div>`;
  const sents=$$('.sent',m);
  const mark=k=>sents.forEach((b,j)=>b.classList.toggle('on',j===k));
  sents.forEach((b,k)=>b.onclick=()=>{mark(k);say({t:st.s[k]},()=>mark(-1));});
  $('#sAll',m).onclick=()=>{say(st.s.map(t=>({t:t})),()=>mark(-1),mark);};
  $('#sQ',m).onclick=()=>{sfx.tap();quiz(m,{key:'leitura:hist'+i,module:'leitura',make:()=>storyQs(i),back:['act',{m:'leitura',id:'historia',i:i}]});};
};

/* --- contas --- */
[1,2,3,4].forEach(n=>{ACTS['contas:n'+n]=m=>quiz(m,{key:'contas:n'+n,module:'contas',make:()=>mathQs(n),back:['menu','contas']});});

/* --- quebra-cabeça --- */
const SCENES=[
{n:'Dia na praia',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#8fd3ff"/><rect width="300" height="130" fill="#c4ebff"/><circle cx="238" cy="62" r="34" fill="#ffd43b"/><ellipse cx="68" cy="60" rx="40" ry="16" fill="#ffffff"/><ellipse cx="96" cy="48" rx="28" ry="14" fill="#ffffff"/><rect y="130" width="300" height="85" fill="#2f8fe0"/><path d="M0 152 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#b9e1ff" stroke-width="5"/><path d="M0 186 q25 -12 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#7bbcf0" stroke-width="5"/><path d="M0 208 Q150 186 300 208 V300 H0 Z" fill="#f6d28b"/><rect x="63" y="168" width="6" height="92" fill="#7a4b21"/><path d="M18 178 Q66 112 114 178 Z" fill="#e8403a"/><path d="M66 134 L42 178 H90 Z" fill="#ffffff"/><path d="M186 252 h82 l-12 24 h-58 z" fill="#d9480f"/><rect x="224" y="196" width="5" height="56" fill="#7a4b21"/><path d="M229 200 L264 248 H229 Z" fill="#ffffff"/><circle cx="140" cy="270" r="11" fill="#ff6b6b"/><circle cx="118" cy="282" r="6" fill="#ffa8a8"/></svg>'},
{n:'Fazenda feliz',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#a5d8ff"/><circle cx="58" cy="56" r="28" fill="#ffe066"/><ellipse cx="190" cy="48" rx="38" ry="14" fill="#ffffff"/><ellipse cx="214" cy="38" rx="24" ry="12" fill="#ffffff"/><path d="M0 190 Q90 126 170 172 T300 158 V300 H0 Z" fill="#69db7c"/><path d="M0 238 Q120 196 300 230 V300 H0 Z" fill="#40c057"/><rect x="176" y="132" width="92" height="82" fill="#e03131"/><path d="M164 138 L222 92 L280 138 Z" fill="#a61e1e"/><rect x="204" y="166" width="36" height="48" fill="#ffffff"/><path d="M204 166 L240 214 M240 166 L204 214" stroke="#e03131" stroke-width="3" fill="none"/><rect x="38" y="166" width="14" height="62" fill="#7a4b21"/><circle cx="45" cy="148" r="34" fill="#2f9e44"/><circle cx="30" cy="160" r="20" fill="#37b24d"/><rect x="20" y="246" width="260" height="8" fill="#ffffff"/><rect x="20" y="268" width="260" height="8" fill="#ffffff"/><rect x="40" y="238" width="8" height="46" fill="#ffffff"/><rect x="120" y="238" width="8" height="46" fill="#ffffff"/><rect x="200" y="238" width="8" height="46" fill="#ffffff"/><circle cx="104" cy="214" r="6" fill="#ff8787"/><circle cx="140" cy="222" r="6" fill="#ffd43b"/></svg>'},
{n:'Viagem ao espaço',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#0b1033"/><circle cx="30" cy="30" r="2.5" fill="#ffffff"/><circle cx="96" cy="60" r="2" fill="#ffffff"/><circle cx="150" cy="22" r="3" fill="#ffffff"/><circle cx="268" cy="30" r="2" fill="#ffffff"/><circle cx="40" cy="120" r="2" fill="#ffffff"/><circle cx="262" cy="170" r="2.5" fill="#ffffff"/><circle cx="20" cy="190" r="2" fill="#ffffff"/><circle cx="110" cy="266" r="2" fill="#ffffff"/><circle cx="200" cy="270" r="3" fill="#ffffff"/><circle cx="230" cy="90" r="40" fill="#ff922b"/><ellipse cx="230" cy="90" rx="62" ry="12" fill="none" stroke="#ffd8a8" stroke-width="6"/><circle cx="62" cy="234" r="42" fill="#dee2e6"/><circle cx="48" cy="222" r="9" fill="#adb5bd"/><circle cx="76" cy="248" r="12" fill="#adb5bd"/><circle cx="72" cy="214" r="5" fill="#adb5bd"/><path d="M150 84 Q182 128 174 192 H126 Q118 128 150 84 Z" fill="#f1f3f5"/><circle cx="150" cy="138" r="13" fill="#4dabf7"/><path d="M126 168 L100 208 L126 196 Z" fill="#e03131"/><path d="M174 168 L200 208 L174 196 Z" fill="#e03131"/><path d="M136 194 Q150 252 164 194 Z" fill="#ffa94d"/></svg>'}
];
SCENES.push(
{n:'Floresta encantada',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#c5f0ff"/><circle cx="240" cy="54" r="30" fill="#ffe066"/><path d="M0 170 Q80 110 160 160 T300 140 V300 H0Z" fill="#8ce99a"/><path d="M0 230 Q150 180 300 225 V300 H0Z" fill="#51cf66"/><rect x="40" y="150" width="16" height="80" fill="#8d5524"/><path d="M48 70 L88 160 H8Z" fill="#2f9e44"/><path d="M48 100 L96 190 H0Z" fill="#37b24d"/><rect x="236" y="160" width="16" height="70" fill="#8d5524"/><circle cx="244" cy="140" r="40" fill="#2b8a3e"/><circle cx="224" cy="156" r="24" fill="#40c057"/><path d="M110 250 q0 -36 36 -36 q36 0 36 36z" fill="#e03131"/><rect x="136" y="250" width="20" height="24" fill="#fff3bf"/><circle cx="130" cy="236" r="5" fill="#fff"/><circle cx="160" cy="232" r="4" fill="#fff"/><ellipse cx="80" cy="268" rx="22" ry="12" fill="#ffa8a8"/></svg>'},
{n:'Cidade colorida',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#a5d8ff"/><circle cx="50" cy="50" r="26" fill="#ffd43b"/><ellipse cx="200" cy="44" rx="36" ry="12" fill="#fff"/><rect x="20" y="120" width="70" height="140" fill="#f783ac"/><rect x="100" y="80" width="60" height="180" fill="#74c0fc"/><rect x="170" y="140" width="50" height="120" fill="#ffd43b"/><rect x="230" y="100" width="55" height="160" fill="#b197fc"/><g fill="#fff"><rect x="32" y="138" width="14" height="14"/><rect x="62" y="138" width="14" height="14"/><rect x="32" y="170" width="14" height="14"/><rect x="62" y="170" width="14" height="14"/><rect x="112" y="100" width="14" height="14"/><rect x="136" y="100" width="14" height="14"/><rect x="112" y="132" width="14" height="14"/><rect x="136" y="132" width="14" height="14"/><rect x="242" y="118" width="14" height="14"/><rect x="264" y="118" width="14" height="14"/><rect x="242" y="150" width="14" height="14"/></g><rect y="250" width="300" height="50" fill="#495057"/><rect x="20" y="272" width="40" height="6" fill="#fff"/><rect x="120" y="272" width="40" height="6" fill="#fff"/><rect x="220" y="272" width="40" height="6" fill="#fff"/><path d="M60 262 h54 l-6 -14 h-42z" fill="#ff6b6b"/><circle cx="74" cy="266" r="6" fill="#212529"/><circle cx="100" cy="266" r="6" fill="#212529"/></svg>'},
{n:'Fundo do mar',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#4dabf7"/><rect y="150" width="300" height="150" fill="#1c7ed6"/><path d="M0 270 Q150 240 300 270 V300 H0Z" fill="#ffe8a3"/><ellipse cx="90" cy="110" rx="34" ry="20" fill="#ff922b"/><path d="M120 110 L146 92 V128Z" fill="#ff922b"/><circle cx="74" cy="104" r="4" fill="#212529"/><ellipse cx="210" cy="170" rx="26" ry="15" fill="#ffd43b"/><path d="M234 170 L254 156 V184Z" fill="#ffd43b"/><circle cx="198" cy="166" r="3" fill="#212529"/><path d="M40 270 q-10 -50 6 -70 q4 30 12 70z" fill="#51cf66"/><path d="M250 270 q10 -60 -6 -80 q-6 40 -12 80z" fill="#40c057"/><circle cx="160" cy="226" r="26" fill="#f783ac"/><path d="M160 226 m-20 6 q20 22 40 0" fill="none" stroke="#fff" stroke-width="4"/><circle cx="130" cy="60" r="6" fill="#d0ebff"/><circle cx="146" cy="44" r="4" fill="#d0ebff"/><circle cx="60" cy="150" r="5" fill="#d0ebff"/><path d="M270 262 l-8 -22 l16 0z" fill="#ff6b6b"/></svg>'});
const SKIN_SCENES={
algodao:{n:'Reino de algodão-doce',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#ffd6ea"/><rect width="300" height="170" fill="#ffe3f0"/><ellipse cx="58" cy="62" rx="40" ry="15" fill="#ffffff"/><ellipse cx="84" cy="52" rx="26" ry="13" fill="#ffffff"/><ellipse cx="244" cy="44" rx="36" ry="14" fill="#ffffff"/><path d="M20 200 A130 130 0 0 1 280 200" fill="none" stroke="#e64980" stroke-width="10"/><path d="M30 200 A120 120 0 0 1 270 200" fill="none" stroke="#f06595" stroke-width="10"/><path d="M40 200 A110 110 0 0 1 260 200" fill="none" stroke="#f783ac" stroke-width="10"/><path d="M50 200 A100 100 0 0 1 250 200" fill="none" stroke="#fcc2d7" stroke-width="10"/><rect x="104" y="140" width="92" height="84" fill="#f783ac"/><rect x="88" y="116" width="32" height="108" fill="#faa2c1"/><rect x="180" y="116" width="32" height="108" fill="#faa2c1"/><path d="M82 116 L104 72 L126 116 Z" fill="#be4bdb"/><path d="M174 116 L196 72 L218 116 Z" fill="#be4bdb"/><path d="M132 224 V198 a18 18 0 0 1 36 0 V224 Z" fill="#ffffff"/><rect x="103" y="62" width="3" height="14" fill="#7a4b21"/><path d="M106 62 L120 67 L106 72 Z" fill="#ff6b6b"/><circle cx="104" cy="150" r="7" fill="#fff0f6"/><circle cx="196" cy="150" r="7" fill="#fff0f6"/><path d="M0 224 Q150 204 300 224 V300 H0 Z" fill="#fcc2d7"/><rect x="30" y="238" width="5" height="52" fill="#ffffff"/><circle cx="32" cy="230" r="17" fill="#ff8787"/><circle cx="32" cy="230" r="8" fill="#ffffff"/><rect x="260" y="244" width="5" height="46" fill="#ffffff"/><circle cx="262" cy="236" r="16" fill="#e64980"/><circle cx="262" cy="236" r="7" fill="#ffffff"/><circle cx="150" cy="262" r="6" fill="#ffd43b"/><circle cx="214" cy="274" r="5" fill="#ffffff"/></svg>'},
aventura:{n:'Terra dos dinossauros',svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#ffe8cc"/><rect width="300" height="120" fill="#a5d8ff"/><circle cx="52" cy="54" r="28" fill="#ffd43b"/><ellipse cx="170" cy="40" rx="38" ry="13" fill="#ffffff"/><path d="M170 232 L212 126 H244 L290 232 Z" fill="#7a4b21"/><path d="M212 126 L218 104 L226 124 L234 102 L244 126 Z" fill="#ff6b6b"/><circle cx="230" cy="86" r="12" fill="#ced4da"/><circle cx="244" cy="68" r="16" fill="#adb5bd"/><path d="M0 226 Q150 206 300 230 V300 H0 Z" fill="#69b34c"/><path d="M0 262 Q150 244 300 266 V300 H0 Z" fill="#4c9a32"/><path d="M46 214 Q10 216 8 250" fill="none" stroke="#51cf66" stroke-width="16" stroke-linecap="round"/><ellipse cx="96" cy="214" rx="56" ry="32" fill="#51cf66"/><rect x="62" y="232" width="17" height="38" fill="#37b24d"/><rect x="108" y="232" width="17" height="38" fill="#37b24d"/><path d="M128 200 Q152 152 138 110" fill="none" stroke="#51cf66" stroke-width="22" stroke-linecap="round"/><ellipse cx="140" cy="104" rx="19" ry="12" fill="#51cf66"/><circle cx="146" cy="100" r="3" fill="#212529"/><circle cx="80" cy="206" r="8" fill="#94d82d"/><circle cx="106" cy="220" r="6" fill="#94d82d"/><ellipse cx="204" cy="272" rx="14" ry="18" fill="#fff3bf"/><circle cx="200" cy="268" r="3" fill="#f59f00"/><circle cx="208" cy="278" r="3" fill="#f59f00"/></svg>'}
};
const scenes=()=>[SKIN_SCENES[S.skin==='algodao'?'algodao':'aventura']].concat(SCENES);
let sceneIdx=0;
function puzzle(m,cols,rows,key,opt){
  opt=opt||{};
  const myView=view;
  const list=scenes();
  const sc=opt.scene||list[sceneIdx%list.length];
  const uri='data:image/svg+xml;utf8,'+encodeURIComponent(sc.svg);
  const n=cols*rows;
  const hard=key==='puzzle:p5',vhard=n>=16;
  let peeks=0;
  let order;do{order=shuffle(Array.from({length:n},(_,i)=>i));}while(order.every((v,i)=>v===i));
  let sel=-1,moves=0,done=false;
  const tStart=Date.now(),p0=PAUSED_MS;
  const minSw=(()=>{const seen=new Array(n).fill(false);let cyc=0;for(let s=0;s<n;s++){if(!seen[s]){cyc++;let x=s;while(!seen[x]){seen[x]=true;x=order[x];}}}return n-cyc;})();
  m.innerHTML=`${opt.assess?backBtn('aval'):backBtn('menu','puzzle')}<h2 class="mtitle" style="--c:var(--c-puzzle)">${esc(sc.n)}</h2>
  <p class="msub">${hard?'Sem borda verde: confie na imagem! O botão Espiar mostra a figura por 3 segundos.':'Toque em duas peças para trocar de lugar. Peça no lugar certo ganha borda verde.'}</p>
  <div class="pz"><div class="board" id="board"></div><div class="pzside"><div class="thumb${hard?' hid':''}" id="thumb" role="img" aria-label="Imagem de referência"></div>${hard?'<button type="button" class="btn" id="peek">👀 Espiar</button>':''}<p class="mv" id="mv">Trocas: 0</p><p class="sr" id="pzLive" role="status" aria-live="polite"></p></div></div><div id="pzEnd"></div>`;
  $('#thumb',m).style.backgroundImage='url("'+uri+'")';
  if(hard){const pk=$('#peek',m),th=$('#thumb',m);pk.onclick=()=>{sfx.tap();peeks++;th.classList.remove('hid');pk.disabled=true;setTimeout(()=>{th.classList.add('hid');pk.disabled=false;},3000);};}
  const board=$('#board',m);
  board.style.gridTemplateColumns='repeat('+cols+',1fr)';
  board.style.gridTemplateRows='repeat('+rows+',1fr)';
  const btns=[];
  for(let p=0;p<n;p++){
    const b=document.createElement('button');
    b.type='button';b.className='ptile';b.setAttribute('aria-label','Peça '+(p+1));
    b.style.backgroundImage='url("'+uri+'")';
    b.style.backgroundSize=(cols*100)+'% '+(rows*100)+'%';
    b.onclick=()=>tap(p);
    board.appendChild(b);btns.push(b);
  }
  function paint(){
    btns.forEach((b,p)=>{
      const id=order[p],x=id%cols,y=Math.floor(id/cols);
      b.style.backgroundPosition=(cols>1?x/(cols-1)*100:0)+'% '+(rows>1?y/(rows-1)*100:0)+'%';
      b.classList.toggle('sel',p===sel);
      b.classList.toggle('fit',!hard&&id===p);
      b.setAttribute('aria-pressed',p===sel?'true':'false');
      b.setAttribute('aria-label','Peça '+(id+1)+', posição '+(p+1)+(hard?'':id===p?', no lugar certo':', fora do lugar')+(p===sel?', selecionada':''));
    });
  }
  function tap(p){
    if(done)return;
    sfx.tap();
    if(sel<0){sel=p;}
    else if(sel===p){sel=-1;}
    else{const t=order[sel];order[sel]=order[p];order[p]=t;sel=-1;moves++;$('#mv',m).textContent='Trocas: '+moves;}
    paint();
    {const L=$('#pzLive',m);if(L){const ok=order.filter((v,i)=>v===i).length;L.textContent=sel>=0?'Peça '+(order[sel]+1)+' selecionada. Escolha outra peça para trocar.':'Trocas: '+moves+'.'+(hard?'':' '+ok+' de '+n+' peças no lugar.');}}
    if(order.every((v,i)=>v===i))win();
  }
  function win(){
    done=true;board.classList.add('solved');
    sfx.win();if(!opt.assess&&S.reinf==='stars')confetti();
    logEntry({mod:'puzzle',act:key,dom:'viso',lab:'Quebra-cabeça de '+n+' peças',ans:'',ok1:null,tries:1,ms:Date.now()-tStart-(PAUSED_MS-p0),listens:0,err:[],pieces:n,moves:moves,minMoves:minSw},opt.assess&&SESS?SESS.id:null);
    if(opt.assess){
      $('#pzEnd',m).innerHTML='<div class="endcard"><div class="row"><button class="btn primary" id="pzCont">Continuar</button></div></div>';
      $('#pzCont',m).onclick=()=>{sfx.tap();opt.onDone();};
      return;
    }
    const st=n>=25?(peeks>3?9:12):n>=16?8:n>=9?5:n>=6?3:2;
    addStars(st);S.rounds[key]=(S.rounds[key]||0)+1;markToday('puzzle');save();
    const stk=vhard&&giveRareSticker?giveRareSticker():giveSticker();
    const tkFull=tokenOn()&&(tokenAdd(),P.tokens.n>=S.goalTokens);
    say({t:'Parabéns! Você montou o quebra-cabeça!'});
    if(tkFull)setTimeout(showReward,1200);
    $('#pzEnd',m).innerHTML=`<div class="endcard" style="--c:var(--c-puzzle)"><b>Muito bem!${S.reinf==='stars'?' +'+st+' estrelas':''}${stk?' Figurinha nova: '+stk:''}</b><div class="row"><button class="btn primary" id="pzNext">Outro quebra-cabeça</button><button class="btn" id="pzMenu">Voltar ao menu</button></div></div>`;
    $('#pzNext',m).onclick=()=>{sfx.tap();sceneIdx++;if(view===myView)puzzle(m,cols,rows,key);};
    $('#pzMenu',m).onclick=()=>{sfx.tap();backTo('menu','puzzle');};
  }
  paint();
}
ACTS['puzzle:p1']=m=>puzzle(m,2,2,'puzzle:p1');
ACTS['puzzle:p2']=m=>puzzle(m,2,3,'puzzle:p2');
ACTS['puzzle:p3']=m=>puzzle(m,3,3,'puzzle:p3');
ACTS['puzzle:p4']=m=>puzzle(m,4,4,'puzzle:p4');
ACTS['puzzle:p5']=m=>puzzle(m,5,5,'puzzle:p5');

/* --- inglês --- */
function topicScreen(m,tk){
  const T=EN[tk];
  m.innerHTML=`${backBtn('menu','ingles')}<h2 class="mtitle" style="--c:var(--c-ingles)">${esc(T.title)}</h2>
  <p class="msub">Toque em um cartão para ouvir em inglês e em português. Repita em voz alta!</p>
  <div class="row" style="--c:var(--c-ingles)"><button class="btn primary" id="play">Jogar</button><button class="btn" id="all">${ICON.speaker}<span>Ouvir todos</span></button></div>
  <div class="cards">${T.items.map((it,k)=>`<button class="ecard" data-k="${k}">${enVisual(it)}<b>${esc(it.en)}</b><small>${esc(it.pt)}</small></button>`).join('')}</div>`;
  const cards=$$('.ecard',m);
  const mark=k=>cards.forEach((c,j)=>c.classList.toggle('on',j===k));
  cards.forEach((c,k)=>c.onclick=()=>{const it=T.items[k];mark(k);say([{t:it.en,lang:'en-US',rate:S.rate*0.9},{t:it.pt,lang:'pt-BR'}],()=>mark(-1));});
  $('#all',m).onclick=()=>{
    const parts=[];T.items.forEach(it=>{parts.push({t:it.en,lang:'en-US',rate:S.rate*0.9});parts.push({t:it.pt,lang:'pt-BR'});});
    say(parts,()=>mark(-1),i=>mark(Math.floor(i/2)));
  };
  $('#play',m).onclick=()=>{sfx.tap();quiz(m,{key:'ingles:'+tk,module:'ingles',make:()=>qIngles(T.items),back:['act',{m:'ingles',id:tk}]});};
}
Object.keys(EN).forEach(tk=>{ACTS['ingles:'+tk]=m=>topicScreen(m,tk);});
ACTS['ingles:mix']=m=>{
  const all=Object.keys(EN).reduce((a,k)=>a.concat(EN[k].items),[]);
  quiz(m,{key:'ingles:mix',module:'ingles',make:()=>qIngles(all),back:['menu','ingles']});
};

