/* ===== v81: revisão geral — emoji escuro em círculo colorido ganha fundo claro ===== */
(function(){
  const EMO=/\p{Extended_Pictographic}/u;
  const mark=()=>{document.querySelectorAll('#main .glyph:not(.emo-ok)').forEach(g=>{g.classList.add('emo-ok');if(!g.querySelector('svg,img')&&EMO.test(g.textContent))g.classList.add('emo');});};
  const r0=render;
  render=function(){r0.apply(this,arguments);mark();};
})();
