/* ========== v71: faíscas de estrela quando acerta ========== */
(function(){
  if(typeof MutationObserver==='undefined')return;
  const root=document.getElementById('app');if(!root)return;
  const mo=new MutationObserver(ms=>{
    for(const m of ms){
      if(m.type!=='attributes'||m.attributeName!=='class')continue;
      const t=m.target;
      if(!t.classList||!t.classList.contains('right')||!t.classList.contains('opt')||t.__sp)continue;
      t.__sp=1;
      if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)continue;
      const r=t.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
      for(let i=0;i<9;i++){
        const s=document.createElement('span');s.className='spark';s.textContent=i%3?'⭐':'✨';
        const a=Math.PI*2*i/9,d=50+Math.random()*40;
        s.style.left=cx+'px';s.style.top=cy+'px';s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');
        document.body.appendChild(s);setTimeout(()=>s.remove(),850);
      }
    }
  });
  mo.observe(root,{attributes:true,subtree:true,attributeFilter:['class']});
})();
