/* ========== perguntas (jogos de escolha) ========== */
function qLetraInicial(){
  return pick(LETTERS,6).map(L=>{
    const others=pick(LETTERS.filter(x=>x[0]!==L[0]),2).map(x=>x[0]);
    const letters=shuffle([L[0]].concat(others));
    return {dom:'fon',lab:'Letra inicial de '+L[1],ans:L[0],stem:`<span class="emo xl">${L[2]}</span>`,prompt:'Com qual letra começa o nome da figura?',say:[{t:'Com qual letra começa '+L[1]+'?'}],
      opts:letters.map(x=>({h:`<span class="w">${x}</span>`,ok:x===L[0]})),cols:3,after:[{t:L[1]}]};
  });
}
function qPalavraFigura(){
  return pickWords(6).map(it=>{
    const others=pick(allWords().filter(x=>x.w!==it.w&&x.e!==it.e),3);
    return {dom:'ler',lab:'Ler a palavra “'+it.w+'”',ans:it.w,stem:`<span class="bigword w">${it.w}</span>`,prompt:'Leia a palavra e toque na figura certa.',say:[{t:it.w}],noauto:true,
      opts:shuffle([it].concat(others)).map(x=>({lab:x.w,h:`<span class="emo">${x.e}</span>`,ok:x===it})),cols:2,after:[{t:it.w}]};
  });
}
function qFrase(){
  return pick(sentPool(),6).map(it=>{
    const stem=esc(it.t).replace('___','<span class="blank">&nbsp;&nbsp;&nbsp;</span>');
    return {dom:'comp',lab:it.t.replace('___','…'),ans:it.a,stem:`<span class="stemtext">${stem}</span>`,prompt:'Qual palavra completa a frase?',say:[{t:it.t.replace('___',', ... ,')}],noauto:true,
      opts:shuffle(it.o).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===it.a})),cols:1,after:[{t:it.t.replace('___',it.a)}]};
  });
}
function storyQs(i){
  return STORIES[i].q.map(q=>({dom:'comp',lab:q.q,ans:q.a,stem:`<span class="stemtext">${esc(q.q)}</span>`,prompt:'Se precisar, volte e ouça a história de novo.',say:[{t:q.q}],noauto:true,
    opts:shuffle(q.o).map(o=>({h:`<span class="otext">${esc(o)}</span>`,ok:o===q.a})),cols:1}));
}
function numOpts(ans,extra){
  const set=new Set([ans]);
  const cand=shuffle((extra||[]).concat([ans-1,ans+1,ans-2,ans+2,ans+3,ans-3,ans+10,ans-10]).filter(x=>x>=0&&x!==ans));
  for(const x of cand){if(set.size>=4)break;set.add(x);}
  return shuffle(Array.from(set)).map(n=>({h:`<span class="num">${n}</span>`,ok:n===ans}));
}
const dots=n=>'<i></i>'.repeat(n);
const objs=n=>hasInt()?Array.from({length:n},()=>'<span class="emo sm">'+INT_EMOJI[S.interest][0]+'</span>').join(''):dots(n);
const gone=n=>hasInt()?Array.from({length:n},()=>'<span class="emo sm gone">'+INT_EMOJI[S.interest][0]+'</span>').join(''):'<i class="gone"></i>'.repeat(n);
function mathQs(level){
  const out=[],seen=new Set();let guard=0;
  const NAMES=S.skin==='algodao'?['Ana','Lia','Bia','Duda','Malu','Alice']:S.skin==='mundo'?['Ana','Pedro','Lia','Davi','Bia','Caio']:['Pedro','Davi','Caio','Théo','Enzo','Lucas'];
  const ITEMS=hasInt()?INT_ITEMS[S.interest]:[{w:'balas',g:'as'},{w:'figurinhas',g:'as'},{w:'carrinhos',g:'os'},{w:'livros',g:'os'},{w:'biscoitos',g:'os'},{w:'bolinhas',g:'as'}];
  while(out.length<8&&guard++<400){
    let a,b,op,ans,key,q;
    if(level===1){
      op=rand(2)?'+':'−';
      if(op==='+'){a=rand(9)+1;b=rand(10-a)+1;ans=a+b;}else{a=rand(9)+2;b=rand(a-1)+1;ans=a-b;}
    }else if(level===2){
      op=rand(2)?'+':'−';
      if(op==='+'){a=rand(15)+3;b=rand(20-a-1)+2;ans=a+b;}else{a=rand(10)+11;b=rand(a-2)+2;ans=a-b;}
    }else if(level===3){
      op='×';a=[2,3,4,5,10][rand(5)];b=rand(10)+1;ans=a*b;
    }else{
      op=rand(2)?'+':'−';
      if(op==='+'){a=rand(12)+3;b=rand(20-a-1)+2;ans=a+b;}else{a=rand(10)+11;b=rand(a-2)+2;ans=a-b;}
    }
    key=a+op+b;if(seen.has(key))continue;seen.add(key);
    if(level===4){
      const nm=NAMES[rand(NAMES.length)],it=ITEMS[rand(ITEMS.length)];
      const text=op==='+'?`${nm} tem ${a} ${it.w}. Ganhou mais ${b}. Quant${it.g} ${it.w} ${nm} tem agora?`:`${nm} tinha ${a} ${it.w}. Deu ${b} para um amigo. Quant${it.g} ${it.w} sobraram?`;
      q={stem:`<span class="stemtext">${esc(text)}</span>`,prompt:'Pense com calma e escolha a resposta.',say:[{t:text}],opts:numOpts(ans),cols:2};
    }else{
      const word=op==='+'?'mais':op==='−'?'menos':'vezes';
      let vis='';
      if(level===1){
        vis=op==='+'?`<div class="dots2"><span class="grp">${objs(a)}</span><span class="plus">+</span><span class="grp g2">${objs(b)}</span></div>`
                    :`<div class="dots2"><span class="grp">${objs(a-b)}${gone(b)}</span></div>`;
      }
      q={stem:`${vis}<span class="eq">${a} ${op} ${b} = ?</span>`,prompt:level===1&&op==='−'?'As bolinhas tracejadas foram tiradas.':'Quanto é?',
         say:[{t:`Quanto é ${a} ${word} ${b}?`}],opts:numOpts(ans,op==='×'?[ans+a,ans-a,ans+b]:[]),cols:2};
    }
    q.dom='calc';q.lvl=level;q.lab=(level===4?'Problema ':'')+a+' '+op+' '+b;q.ans=ans;
    q.after=[{t:`${ans}`}];
    out.push(q);
  }
  return out;
}
function qIngles(p){return qInglesRaw(p).map(q=>{q.dom='ing';q.lab=q.after[0].t;return q;});}
function qInglesRaw(poolIn){
  const seenEn=new Set();
  const seenVis=new Set();
  const pool=poolIn.filter(x=>{const k=x.en.toLowerCase();if(seenEn.has(k))return false;const v=x.e||x.c||(x.n!=null?'n'+x.n:'');if(v&&seenVis.has(v))return false;seenEn.add(k);if(v)seenVis.add(v);return true;});
  const items=pick(pool,Math.min(6,pool.length));
  const types=shuffle(['A','B','C','A','B','C']);
  return items.map((it,idx)=>{
    const t=types[idx%types.length];
    const others=shuffle(pool.filter(x=>x!==it&&x.pt!==it.pt)).slice(0,3);
    const four=shuffle([it].concat(others));
    const after=[{t:it.en,lang:'en-US'},{t:it.pt,lang:'pt-BR'}];
    if(t==='A')return {stem:`<span class="bigspk">${ICON.speaker}</span>`,prompt:'Ouça e toque na figura certa.',say:[{t:it.en,lang:'en-US',rate:S.rate*0.9}],
      opts:four.map(x=>({h:enVisual(x),ok:x===it})),cols:2,after};
    if(t==='B')return {stem:enVisual(it),prompt:'Como se diz em inglês?',say:[{t:'Como se diz em inglês?'}],
      opts:four.map(x=>({h:`<span class="otext">${esc(x.en)}</span>`,ok:x===it})),cols:2,after};
    return {stem:`<span class="stemtext">${esc(it.en)}</span>`,prompt:'O que essa palavra quer dizer?',say:[{t:it.en,lang:'en-US',rate:S.rate*0.9}],
      opts:four.map(x=>({h:`<span class="otext">${esc(x.pt)}</span>`,ok:x===it})),cols:2,after};
  });
}

