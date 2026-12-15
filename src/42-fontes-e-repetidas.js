/* ========== v84: fontes do app garantidas e atividades repetidas ==========
   1) Em alguns celulares a letra do app (Fredoka e Nunito) não entrava e o texto aparecia
      com a fonte do próprio celular. Depois que a página carrega, conferimos se as fontes
      estão de fato em uso; se não estiverem, baixamos os arquivos e registramos pelo FontFace.
   2) Na mesma lista apareciam duas atividades iguais com nomes diferentes. Quando a da base
      está visível, a repetida da faixa sai da lista. */
const FONTES_APP=[
  ['Fredoka','500','fredoka-latin-500-normal'],['Fredoka','600','fredoka-latin-600-normal'],['Fredoka','700','fredoka-latin-700-normal'],
  ['Nunito','600','nunito-latin-600-normal'],['Nunito','700','nunito-latin-700-normal'],['Nunito','800','nunito-latin-800-normal'],
  ['Atkinson Hyperlegible','400','atkinson-hyperlegible-latin-400-normal'],['Atkinson Hyperlegible','700','atkinson-hyperlegible-latin-700-normal']];
let FONTES_OK=null; /* null = ainda conferindo; true/false depois */
const fontesEmUso=()=>{try{return document.fonts.check('700 20px Fredoka','Água')&&document.fonts.check('800 18px Nunito','Água');}catch(e){return true;}};
function garantirFontes(){
  if(!document.fonts||typeof FontFace!=='function'){FONTES_OK=true;return;}
  /* pede as fontes que a tela usa, para o navegador não deixar para depois */
  ['700 20px Fredoka','600 20px Fredoka','800 18px Nunito','700 18px Nunito','600 18px Nunito'].forEach(f=>{try{document.fonts.load(f,'Água');}catch(e){}});
  const conferir=()=>{
    if(fontesEmUso()){FONTES_OK=true;return;}
    Promise.all(FONTES_APP.map(([fam,peso,arq])=>fetch('fonts/'+arq+'.woff2').then(r=>r.ok?r.arrayBuffer():Promise.reject())
      .then(buf=>{const ff=new FontFace(fam,buf,{weight:peso,style:'normal',display:'swap'});return ff.load().then(f=>{document.fonts.add(f);return true;});})
      .catch(()=>false)))
      .then(()=>{FONTES_OK=fontesEmUso();if(FONTES_OK)document.body.classList.add('fontes-ok');});
  };
  (document.fonts.ready||Promise.resolve()).then(()=>setTimeout(conferir,1200));
}
try{garantirFontes();}catch(e){}

/* linha de diagnóstico no fim da Área dos adultos */
(function(){
  const _r=render;
  render=function(){
    const out=_r.apply(this,arguments);
    try{
      if(document.body.dataset.view==='parents'){
        const m=document.getElementById('main');
        if(m&&!m.querySelector('.diaginfo')){
          const p=document.createElement('p');p.className='diaginfo';
          const f=FONTES_OK===null?'conferindo':FONTES_OK?'ok':'não carregaram neste aparelho';
          p.textContent='Versão 93 · Letra do app: '+f;
          m.appendChild(p);
        }
      }
    }catch(e){}
    return out;
  };
})();

/* atividades repetidas: [repetida da faixa, atividade da base que já cobre o mesmo] */
(function(){
  const PARES=[['antonimos','oposto'],['antesdepois','n8']];
  const _a=actsFor;
  actsFor=function(k){
    const L=_a.apply(this,arguments);
    if(!Array.isArray(L))return L;
    const ids=L.map(a=>a&&a.id);
    return L.filter(a=>!PARES.some(([rep,base])=>a&&a.id===rep&&ids.indexOf(base)>=0));
  };
})();
