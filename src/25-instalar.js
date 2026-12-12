/* ========== convite para instalar o app (tela inicial do celular) ==========
   Android/Chrome/Edge: usa o aviso nativo do navegador (beforeinstallprompt).
   iPhone/iPad (Safari): não existe aviso nativo, então mostra o passo a passo (Compartilhar > Adicionar à Tela de Início).
   Não aparece se o app já está instalado. Se a pessoa toca em "Agora não", só volta a aparecer depois de 14 dias. */
(function(){
  const KEY='mundo-instalar-ate';
  let evt=null,bar=null;
  const standalone=()=>{try{return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;}catch(e){return false;}};
  const snoozed=()=>{try{return +(localStorage.getItem(KEY)||0)>Date.now();}catch(e){return false;}};
  const snooze=()=>{try{localStorage.setItem(KEY,String(Date.now()+14*864e5));}catch(e){}};
  const ua=navigator.userAgent||'';
  const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  function close(){if(bar){bar.remove();bar=null;}document.documentElement.classList.remove('hasinst');}
  function show(kind){
    if(bar||standalone()||snoozed())return;
    bar=document.createElement('div');bar.className='instbar';bar.setAttribute('role','region');bar.setAttribute('aria-label','Instalar o aplicativo');
    const txt=document.createElement('div');txt.className='instt';
    const b=document.createElement('b');b.textContent='Instale o Mundo das Descobertas';txt.appendChild(b);
    const sm=document.createElement('span');
    sm.textContent=kind==='ios'?'Toque em Compartilhar (quadrado com seta) e depois em “Adicionar à Tela de Início”.':'Abre direto da tela inicial do celular, em tela cheia.';
    txt.appendChild(sm);bar.appendChild(txt);
    const row=document.createElement('div');row.className='insta';
    if(kind!=='ios'){
      const ok=document.createElement('button');ok.className='btn primary';ok.type='button';ok.textContent='Instalar';
      ok.onclick=async()=>{try{if(evt){evt.prompt();await evt.userChoice;}}catch(e){}evt=null;close();};row.appendChild(ok);
    }
    const no=document.createElement('button');no.className='chip';no.type='button';no.textContent=kind==='ios'?'Entendi':'Agora não';
    no.onclick=()=>{snooze();close();};row.appendChild(no);
    bar.appendChild(row);document.body.appendChild(bar);document.documentElement.classList.add('hasinst');
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();evt=e;setTimeout(()=>show('nativo'),1500);});
  window.addEventListener('appinstalled',()=>{evt=null;close();});
  if(ios&&!standalone())setTimeout(()=>show('ios'),2500);
})();
