/* ========== v89: celular mais moderno ==========
   1) Nos cartões dos mundos, "Mundo das" vira uma linha pequena em cima e o nome
      do mundo fica grande ("Letras", "Números"), mais fácil de achar.
   2) Nas Conquistas, o álbum mostra as figurinhas ganhas e as primeiras vagas;
      o resto abre com "Ver todas", em vez de uma parede de pontos de interrogação. */
(function(){
  const ALBUM_MIN=18;
  const _r=render;
  render=function(){
    const out=_r.apply(this,arguments);
    try{
      $$('#main .mtile .mt').forEach(el=>{
        if(el.querySelector('.mtk'))return;
        const t=el.firstChild;
        if(!t||t.nodeType!==3)return;
        const m=/^\s*(Mundo d[aeo]s?)\s+(.+)$/.exec(t.nodeValue);
        if(!m)return;
        const k=document.createElement('small');k.className='mtk';k.textContent=m[1];
        const n=document.createElement('span');n.className='mtn';n.textContent=m[2];
        el.replaceChild(n,t);el.insertBefore(k,n);
      });
      $$('#main .album').forEach(a=>{
        if(a.dataset.fold)return;
        const all=a.querySelectorAll('.stk').length;
        if(all<=ALBUM_MIN+6)return;
        a.dataset.fold='1';a.classList.add('fechado');
        const b=document.createElement('button');
        b.className='chip albtoggle';b.type='button';
        b.setAttribute('aria-expanded','false');
        b.textContent='Ver todas as '+all+' figurinhas';
        b.addEventListener('click',()=>{
          const f=a.classList.toggle('fechado');
          b.setAttribute('aria-expanded',String(!f));
          b.textContent=f?'Ver todas as '+all+' figurinhas':'Mostrar menos';
        });
        a.insertAdjacentElement('afterend',b);
      });
    }catch(e){}
    return out;
  };
})();
