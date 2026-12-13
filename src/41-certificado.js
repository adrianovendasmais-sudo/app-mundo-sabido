/* ===== v82: certificado de fase com a Capi, para os adultos mandarem no WhatsApp =====
   Fase = nível por estrelas (RANKS). Ao subir de nível a criança ganha um certificado (imagem gerada no aparelho).
   Usa só o primeiro nome do perfil (que já existe). Nada de foto, nada de dado novo. */
const CERT_URL='https://app-mundo-sabido.pages.dev/';
const CERT_COR=['#2160CC','#2E8B1E','#D9620A','#7B3FE4','#D6336C'];
const CERT_MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const rankIdx=st=>{let k=0;RANKS.forEach((r,i)=>{if((st||0)>=r[0])k=i;});return k;};
const certsOf=p=>{if(!p.certs||typeof p.certs!=='object')p.certs={};return p.certs;};
const certNome=p=>{const n=String((p&&p.name)||'').trim().split(/\s+/)[0]||'';return /^aluno/i.test(n)?'':n.slice(0,18);};
const certData=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');return m?(+m[3])+' de '+CERT_MES[+m[2]-1]+' de '+m[1]:'';};
/* quem já tinha estrelas ganha os certificados das fases que já passou, sem festa */
(function(){let mud=false;S.profiles.forEach(p=>{const c=certsOf(p),k=rankIdx(p.stars);for(let i=1;i<=k;i++)if(!c[i]){c[i]={d:''};mud=true;}});if(mud)save();})();

/*CERT-DRAW-START*/
/* desenha o certificado num canvas 1080x1350. o = {nome, fase, estrelas, data, cor, capi, logo, medalha, url, F} */
function certDraw(c,o){
  const W=1080,H=1350,F=o.F,cx=W/2;
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
  const fit=(t,max,size,weight)=>{let s=size;c.font=weight+' '+s+'px '+F;while(s>28&&c.measureText(t).width>max){s-=4;c.font=weight+' '+s+'px '+F;}return s;};
  const star=(x,y,r,fill)=>{c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rad=i%2?r*.45:r;c.lineTo(x+rad*Math.cos(a),y+rad*Math.sin(a));}c.closePath();c.fillStyle=fill;c.fill();};
  const txt=(t,x,y,font,cor)=>{c.font=font;c.fillStyle=cor;c.fillText(t,x,y);};
  const flag=(x1,x2,y,h,dir,cor)=>{c.fillStyle=cor;c.beginPath();c.moveTo(x1,y);c.lineTo(x2,y);c.lineTo(x2,y+h);c.lineTo(x1,y+h);c.lineTo(x1+dir*30,y+h/2);c.closePath();c.fill();};
  /* fundo de papel */
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#FFFBF1');g.addColorStop(1,'#FFF0D2');c.fillStyle=g;c.fillRect(0,0,W,H);
  /* confete discreto nas laterais (sempre no mesmo lugar) */
  let sd=7;const rnd=()=>{sd=(sd*9301+49297)%233280;return sd/233280;};
  const CF=['#6DB8FF','#FFC93C','#7ED957','#FF8FB1','#B79CFF','#FF9F43'];
  c.globalAlpha=.6;
  for(let i=0;i<40;i++){const lado=i%2,x=lado?930+rnd()*80:70+rnd()*80,y=110+rnd()*(H-260);c.fillStyle=CF[i%CF.length];c.save();c.translate(x,y);c.rotate(rnd()*3);c.fillRect(-9,-4,18,8);c.restore();}
  c.globalAlpha=1;
  /* moldura dupla */
  c.lineWidth=16;c.strokeStyle=o.cor;rr(28,28,W-56,H-56,46);c.stroke();
  c.lineWidth=4;c.strokeStyle='#E8B23A';rr(58,58,W-116,H-116,30);c.stroke();
  [[58,58],[W-58,58],[58,H-58],[W-58,H-58]].forEach(p=>{c.fillStyle='#FFF8EA';c.beginPath();c.arc(p[0],p[1],24,0,7);c.fill();star(p[0],p[1],20,'#F2B705');});
  c.textAlign='center';c.textBaseline='alphabetic';
  /* logo e título */
  if(o.logo){const lw=380,lh=lw*o.logo.height/o.logo.width;c.drawImage(o.logo,cx-lw/2,78,lw,lh);}
  else txt('Mundo das Descobertas',cx,200,'800 54px '+F,'#14246B');
  txt('CERTIFICADO',cx,340,'800 88px '+F,'#14246B');
  txt('de nova fase',cx,386,'600 32px '+F,'#5A6796');
  /* nome */
  txt(o.nome?'Este certificado é de':'Este certificado é para',cx,462,'600 32px '+F,'#5A6796');
  const nm=o.nome||'quem aprende brincando';
  fit(nm,800,o.nome?108:66,'800');c.fillStyle=o.cor;c.fillText(nm,cx,o.nome?568:552);
  const nw=Math.min(820,c.measureText(nm).width+80);c.fillStyle='#E8B23A';rr(cx-nw/2,592,nw,6,3);c.fill();
  txt('por completar a fase',cx,662,'600 32px '+F,'#5A6796');
  /* faixa com o nome da fase */
  const fs=fit(o.fase,620,72,'800'),bw=Math.min(760,c.measureText(o.fase).width+140),bh=108,bx=cx-bw/2,by=690;
  flag(bx-66,bx+14,by+26,bh,1,'rgba(0,0,0,.16)');flag(bx+bw+66,bx+bw-14,by+26,bh,-1,'rgba(0,0,0,.16)');
  flag(bx-60,bx+14,by+20,bh,1,o.cor);flag(bx+bw+60,bx+bw-14,by+20,bh,-1,o.cor);
  c.save();c.shadowColor='rgba(20,36,107,.28)';c.shadowBlur=18;c.shadowOffsetY=8;c.fillStyle=o.cor;rr(bx,by,bw,bh,22);c.fill();c.restore();
  c.fillStyle='rgba(255,255,255,.2)';rr(bx+10,by+8,bw-20,bh/2-12,16);c.fill();
  txt(o.fase,cx,by+bh/2+fs*.36,'800 '+fs+'px '+F,'#fff');
  txt('Juntou '+o.estrelas+' estrelas aprendendo com a Capi',cx,874,'600 32px '+F,'#14246B');
  /* parte de baixo: Capi à esquerda; medalha, data e assinatura à direita */
  if(o.capi){const ch=380,cw=ch*o.capi.width/o.capi.height;c.drawImage(o.capi,150,1272-ch,cw,ch);}
  const rx=742;
  if(o.medalha){const sx=o.medalha.width*.2,sw=o.medalha.width*.6,sh=o.medalha.height*.8,mw=200,mh=mw*sh/sw;c.drawImage(o.medalha,sx,0,sw,sh,rx-mw/2,912,mw,mh);}
  else star(rx,990,80,'#F2B705');
  if(o.data)txt(o.data,rx,1112,'600 28px '+F,'#5A6796');
  txt('Capi',rx,1180,'italic 700 54px '+F,'#14246B');
  c.fillStyle='#C9CEDF';rr(rx-150,1194,300,4,2);c.fill();
  txt('mascote do Mundo das Descobertas',rx,1228,'600 22px '+F,'#5A6796');
  txt(o.url.replace(/^https?:\/\//,'').replace(/\/$/,''),rx,1270,'700 26px '+F,'#2160CC');
}
/*CERT-DRAW-END*/

const certImg=src=>new Promise(r=>{if(!src)return r(null);const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src;});
function certInfo(i){
  const p=P,c=p?certsOf(p):{},e=c[i]||{};
  return {nome:certNome(p),fase:RANKS[i][1],estrelas:RANKS[i][0],data:certData(e.d),cor:CERT_COR[i]||'#2160CC',url:CERT_URL};
}
async function certBlob(i){
  const o=certInfo(i),F='Fredoka,"Trebuchet MS",system-ui,sans-serif';
  try{if(document.fonts&&document.fonts.load)await Promise.race([Promise.all([document.fonts.load('800 90px Fredoka'),document.fonts.load('600 34px Fredoka'),document.fonts.load('italic 700 56px Fredoka')]),new Promise(r=>setTimeout(r,1500))]);}catch(e){}
  const L=await Promise.all([certImg(ARTE.capi||'a-capi-oi.png'),certImg(ARTE.logo||'a-logo.png'),certImg('a-medalha.png')]);
  o.capi=L[0]||await certImg(MIMG.capy);o.logo=L[1];o.medalha=L[2];o.F=F;
  const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
  certDraw(cv.getContext('2d'),o);
  return await new Promise(r=>cv.toBlob(r,'image/png'));
}
const certFile=i=>'certificado-'+RANKS[i][1].normalize('NFD').replace(/[^A-Za-z]+/g,'-').toLowerCase().replace(/-+$/,'')+'.png';
function certTexto(i){
  const o=certInfo(i);
  return (o.nome?o.nome+' completou':'Completamos')+' a fase '+o.fase+' no Mundo das Descobertas! 🎉🏆\nUm app para aprender letras, números e muito mais brincando com a Capi. Conheça: '+CERT_URL;
}
function certBaixar(blob,nome){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nome;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},2000);
}

/* confirmação de adulto antes de sair do app (PIN dos adultos, se houver; senão uma conta) */
let CERT_ADULT=0;
function certAdulto(ok){
  if(Date.now()-CERT_ADULT<10*60*1000)return ok();
  const pin=!!S.pin,a=6+Math.floor(Math.random()*4),b=12+Math.floor(Math.random()*8);
  const d=overlay('<div class="certgate"><p class="plabel">Só para adultos</p><h2>Confirme que é um adulto</h2>'
    +'<p>'+(pin?'Digite o PIN dos adultos para compartilhar.':'Para compartilhar, responda: quanto é <b>'+a+' × '+b+'</b>?')+'</p>'
    +'<input id="cgIn" class="inp" type="'+(pin?'password':'text')+'" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" aria-label="'+(pin?'PIN dos adultos':'Resultado da conta')+'">'
    +'<p class="warn" id="cgErr" role="alert" hidden></p>'
    +'<div class="row" style="--c:var(--c-letras)"><button class="btn primary" id="cgOk">Continuar</button><button class="btn" id="cgNo">Voltar</button></div></div>','certg');
  const inp=d.querySelector('#cgIn'),err=d.querySelector('#cgErr');
  const tenta=()=>{const v=inp.value.trim();const certo=pin?checkPin(v):(+v===a*b);
    if(certo){CERT_ADULT=Date.now();d.remove();ok();}else{inp.value='';err.hidden=false;err.textContent=pin?'PIN incorreto.':'Resposta incorreta. Tente de novo.';inp.focus();}};
  d.querySelector('#cgOk').onclick=tenta;inp.addEventListener('keydown',e=>{if(e.key==='Enter')tenta();});
  d.querySelector('#cgNo').onclick=()=>{d.remove();};
  setTimeout(()=>{try{inp.focus();}catch(e){}},50);
}
async function certCompartilhar(i,btn){
  const t0=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Preparando…';}
  try{
    const blob=await certBlob(i),nome=certFile(i),txt=certTexto(i);
    let file=null;try{file=new File([blob],nome,{type:'image/png'});}catch(e){}
    if(file&&navigator.canShare&&navigator.canShare({files:[file]})){
      try{await navigator.share({files:[file],text:txt});return;}catch(e){if(e&&e.name==='AbortError')return;}
    }
    /* sem compartilhamento de arquivo: baixa a imagem e abre o WhatsApp com o texto e o link */
    certBaixar(blob,nome);
    const u='https://wa.me/?text='+encodeURIComponent(txt);
    setTimeout(()=>{try{window.open(u,'_blank','noopener');}catch(e){location.href=u;}},400);
  }catch(e){}
  finally{if(btn){btn.disabled=false;btn.textContent=t0;}}
}
async function certSalvar(i,btn){
  const t0=btn&&btn.textContent;if(btn){btn.disabled=true;btn.textContent='Preparando…';}
  try{certBaixar(await certBlob(i),certFile(i));}catch(e){}
  if(btn){btn.disabled=false;btn.textContent=t0;}
}

/* tela do certificado */
function certShow(i,festa){
  if(!P||!RANKS[i])return;
  if(P.certPend)delete P.certPend;
  const c=certsOf(P);if(!c[i])c[i]={d:today()};save();
  if(document.querySelector('.ovl.cert'))return;
  const o=certInfo(i);
  const d=overlay('<div class="certbox" style="--c:'+o.cor+'"><p class="plabel">'+(festa?'Nova fase!':'Meu certificado')+'</p><h2>'+esc(o.fase)+'</h2>'
    +'<div class="certpic"><img id="certImg" alt="Certificado da fase '+esc(o.fase)+(o.nome?' de '+esc(o.nome):'')+', com a Capi"><span class="certwait" id="certWait">Preparando o certificado…</span></div>'
    +'<p class="certhint">Mostre para um adulto. Ele pode mandar para a família.</p>'
    +'<div class="row certbtns"><button class="btn primary certwa" id="certWa">'+ICON_WA+' Mandar no WhatsApp</button><button class="btn" id="certDl">Baixar imagem</button></div>'
    +'<button class="btn certok" id="certOk">'+(festa?'Que legal!':'Fechar')+'</button></div>','cert');
  certBlob(i).then(b=>{const im=d.querySelector('#certImg'),w=d.querySelector('#certWait');if(im&&b){im.src=URL.createObjectURL(b);im.onload=()=>{if(w)w.remove();};}}).catch(()=>{});
  const wa=d.querySelector('#certWa'),dl=d.querySelector('#certDl');
  wa.onclick=()=>{sfx.tap();certAdulto(()=>certCompartilhar(i,wa));};
  dl.onclick=()=>{sfx.tap();certAdulto(()=>certSalvar(i,dl));};
  d.querySelector('#certOk').onclick=()=>{sfx.tap();stopSpeech();const im=d.querySelector('#certImg');if(im&&im.src.indexOf('blob:')===0)URL.revokeObjectURL(im.src);d.remove();};
  if(festa){try{fanfare();confetti();}catch(e){}say({t:'Parabéns! Você completou a fase '+o.fase+' e ganhou um certificado!'});}
  setTimeout(()=>{try{d.querySelector('#certOk').focus();}catch(e){}},60);
}
const ICON_WA='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
actions.certVer=b=>{const i=+b.dataset.i;if(i>0)certShow(i,false);};

/* ao ganhar estrelas: se mudou de nível, guarda o certificado novo */
(function(){
  const o=addStars;
  addStars=function(n){
    const p=P,a=p?rankIdx(p.stars):0;
    o(n);
    if(!p||p!==P)return;
    const b=rankIdx(p.stars);
    if(b>a){const c=certsOf(p);for(let i=a+1;i<=b;i++)if(!c[i]||!c[i].d)c[i]={d:today()};p.certPend=b;save();}
  };
})();
/* no fim da rodada, a nova fase entra na festa e termina no certificado */
(function(){
  const o=achievementsFor;
  achievementsFor=function(){
    const L=o.apply(this,arguments);
    if(P&&P.certPend&&RANKS[P.certPend])L.push({ico:'📜',title:'Nova fase: '+RANKS[P.certPend][1]+'!',sub:'Você ganhou um certificado.',cert:P.certPend});
    return L;
  };
  const oc=celebrate;
  celebrate=function(items,done){
    const it=items&&items.find(x=>x&&x.cert);
    if(it){const i=it.cert;delete it.cert;const d0=done;done=function(){certShow(i,true);if(d0)d0();};}
    return oc(items,done);
  };
})();
/* fases ganhas fora de uma rodada (quebra-cabeça, baú, projetos): o certificado aparece na próxima tela calma,
   esperando outra janela (boas-vindas, baú) fechar */
const CERT_CALMA=['home','menu','progress','achv'];
let CERT_ESPERA=0;
function certTenta(n){
  if(!P||!P.certPend||CERT_CALMA.indexOf(view.name)<0){CERT_ESPERA=0;return;}
  if(document.querySelector('.ovl')){if(n<60){setTimeout(()=>certTenta(n+1),1000);return;}CERT_ESPERA=0;return;}
  CERT_ESPERA=0;certShow(P.certPend,true);
}
(function(){
  const o=render;
  render=function(){
    const r=o.apply(this,arguments);
    try{if(P&&P.certPend&&CERT_CALMA.indexOf(view.name)>=0&&!CERT_ESPERA){CERT_ESPERA=1;setTimeout(()=>certTenta(0),700);}}catch(e){}
    return r;
  };
})();
/* em Conquistas, cada nível alcançado abre o seu certificado */
(function(){
  const o=screens.achv;
  screens.achv=function(m){
    o.apply(this,arguments);
    try{
      const box=m.querySelectorAll('.trophies')[0];if(!box||!P)return;
      const c=certsOf(P);
      Array.prototype.forEach.call(box.children,(el,i)=>{
        if(i<1||!c[i])return;
        el.insertAdjacentHTML('beforeend','<button class="chip certchip" data-act="certVer" data-i="'+i+'">📜 Certificado</button>');
      });
    }catch(e){}
  };
})();
