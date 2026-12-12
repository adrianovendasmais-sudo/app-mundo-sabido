/* ===== v66: céu pela hora, Capi viva, cartão de resumo para compartilhar ===== */
function todSet(){
  const t='manha'; /* céu fixo de dia */
  if(document.documentElement.dataset.tod!==t)document.documentElement.dataset.tod=t;
}
todSet();
/* cartão de resumo semanal como imagem */
function rrect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function weekCard(){
  return new Promise(res=>{
    const w=weekSummary(),nome=P.name.split(' ')[0],W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;
    const c=cv.getContext('2d'),F='Fredoka,"Trebuchet MS",system-ui,sans-serif';
    const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#6DB8FF');g.addColorStop(.55,'#CFE8FF');g.addColorStop(1,'#B7E48B');c.fillStyle=g;c.fillRect(0,0,W,H);
    c.fillStyle='rgba(255,255,255,.35)';[[160,180,90],[900,140,60],[820,300,110]].forEach(a=>{c.beginPath();c.arc(a[0],a[1],a[2],0,7);c.fill();});
    c.fillStyle='#14246B';c.textAlign='center';c.font='700 46px '+F;c.fillText('Resumo da semana',W/2,120);
    c.font='800 96px '+F;c.fillText(nome,W/2,230);
    const card=(x,y,ww,hh,big,small,col)=>{c.save();c.shadowColor='rgba(30,60,140,.3)';c.shadowBlur=30;c.shadowOffsetY=12;c.fillStyle='#fff';rrect(c,x,y,ww,hh,44);c.fill();c.restore();c.fillStyle=col;c.font='800 100px '+F;c.fillText(big,x+ww/2,y+hh/2+14);c.fillStyle='#4A5B94';c.font='700 34px '+F;c.fillText(small,x+ww/2,y+hh-34);};
    card(70,290,300,250,w.dias+'/7','dias estudados','#2160CC');
    card(390,290,300,250,w.pct+'%','de acerto','#3E9A22');
    card(710,290,300,250,String(w.n),'respostas','#E06F0B');
    c.fillStyle='#14246B';c.font='700 42px '+F;
    const L=[];if(w.streak>=2)L.push('🔥 '+w.streak+' dias seguidos');L.push('⭐ '+w.stars+' estrelas');if(w.top)L.push('🎯 Mais praticou: '+WNAME[w.top]);
    if(w.forte&&w.ar[w.forte].ok/w.ar[w.forte].n>=.8)L.push('👏 Foi muito bem em '+WNAME[w.forte]);
    L.slice(0,4).forEach((t,i)=>{c.save();c.fillStyle='rgba(255,255,255,.9)';rrect(c,90,590+i*100,900,80,40);c.fill();c.restore();c.fillStyle='#14246B';c.textAlign='left';c.fillText(t,130,646+i*100);});
    c.textAlign='center';
    const fim=()=>{
      const b=(S.brand&&S.brand.nome)||'Mundo das Descobertas';
      c.fillStyle='#14246B';c.font='800 44px '+F;c.fillText(b,W/2,H-70);
      cv.toBlob(res,'image/png');
    };
    const im=new Image();im.onload=()=>{const s=360;const hh=s*im.height/im.width;c.drawImage(im,W-s-40,H-hh-150,s,hh);fim();};im.onerror=fim;im.src=MIMG.capy;
  });
}
actions.weekImg=async()=>{
  const btn=$('[data-act="weekImg"]');if(btn)btn.textContent='Criando…';
  try{
    const blob=await weekCard(),file=new File([blob],'resumo-semana.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],text:'Resumo da semana no Mundo das Descobertas'});}
    else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='resumo-semana.png';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}
  }catch(e){}
  if(btn)btn.textContent='Compartilhar cartão (imagem)';
};
(function(){const o=weekHTML;weekHTML=function(){return o().replace('<button class="btn" data-act="weekCopy">','<button class="btn" data-act="weekImg">Compartilhar cartão (imagem)</button><button class="btn" data-act="weekCopy">');};})();
