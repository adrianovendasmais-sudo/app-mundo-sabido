/* ========== v87: figura de cada aluno (meninas, meninos, bichinhos ou foto) ==========
   Antes todos os perfis apareciam com o mesmo emoji. Agora cada aluno escolhe a sua figura
   ao ser cadastrado ou editado. A foto é opcional, só um adulto coloca, fica guardada à parte
   (chave própria no aparelho) e por isso nunca entra na cópia de segurança, no relatório,
   no certificado nem nas histórias. Perfis antigos mostram a Capi até alguém escolher. */
const FOTOS_KEY='mundo-descobertas-fotos';
const lerFotos=()=>{try{return JSON.parse(localStorage.getItem(FOTOS_KEY)||'{}')||{};}catch(e){return {};}};
const gravarFotos=o=>{try{localStorage.setItem(FOTOS_KEY,JSON.stringify(o));return true;}catch(e){return false;}};

/* desenho de criança: viewBox 120x120 */
const KID=(o)=>{
  const sk=o.sk,hc=o.hc,sh=o.sh,bg=o.bg;
  const back={
    longo:`<path d="M29 58C27 30 44 21 60 21C77 21 94 30 91 58L94 98C86 103 78 100 75 93L45 93C42 100 34 103 26 98Z" fill="${hc}"/>`,
    chanel:`<path d="M27 62C25 30 43 21 60 21C77 21 95 30 93 62L93 80C87 85 80 83 77 77L43 77C40 83 33 85 27 80Z" fill="${hc}"/>`,
    marias:`<ellipse cx="24" cy="66" rx="12" ry="15" fill="${hc}"/><ellipse cx="96" cy="66" rx="12" ry="15" fill="${hc}"/><circle cx="31" cy="55" r="4" fill="#F06595"/><circle cx="89" cy="55" r="4" fill="#F06595"/>`,
    puffs:`<circle cx="34" cy="28" r="17" fill="${hc}"/><circle cx="86" cy="28" r="17" fill="${hc}"/><circle cx="27" cy="22" r="6" fill="${hc}"/><circle cx="93" cy="22" r="6" fill="${hc}"/><rect x="40" y="38" width="8" height="5" rx="2.5" fill="#FAB005" transform="rotate(-35 44 40)"/><rect x="72" y="38" width="8" height="5" rx="2.5" fill="#FAB005" transform="rotate(35 76 40)"/>`
  }[o.back]||'';
  const front={
    franja:`<path d="M31 56C30 32 45 24 60 24C76 24 90 32 89 56C85 46 80 40 73 37C70 43 63 46 55 46C47 46 40 44 36 41C34 45 32 50 31 56Z" fill="${hc}"/>`,
    reta:`<path d="M31 54C31 32 45 24 60 24C75 24 89 32 89 54C88 50 86 47 84 46C70 49 50 49 36 46C34 47 32 50 31 54Z" fill="${hc}"/>`,
    topo:`<path d="M31 54C31 31 45 24 60 24C75 24 89 31 89 54C84 44 74 38 60 38C46 38 36 44 31 54Z" fill="${hc}"/>`,
    curto:`<path d="M31 54C29 31 45 22 61 22C78 22 92 31 89 54C87 47 84 43 79 40C69 45 53 45 41 40C36 44 33 48 31 54Z" fill="${hc}"/>`,
    cachos:`<g fill="${hc}"><circle cx="36" cy="44" r="8"/><circle cx="44" cy="34" r="9"/><circle cx="55" cy="29" r="9"/><circle cx="66" cy="29" r="9"/><circle cx="77" cy="34" r="9"/><circle cx="85" cy="44" r="8"/><circle cx="60" cy="37" r="9"/><circle cx="48" cy="40" r="7"/><circle cx="73" cy="40" r="7"/></g>`,
    espetado:`<path d="M30 54L33 36L38 40L42 24L49 33L55 19L61 31L68 19L73 33L80 24L82 39L88 36L90 54C85 45 74 40 60 40C46 40 35 45 30 54Z" fill="${hc}"/>`,
    bone:`<path d="M31 56C30 50 31 46 33 44L40 46L40 54Z" fill="${hc}"/><path d="M89 56C90 50 89 46 87 44L80 46L80 54Z" fill="${hc}"/><path d="M30 50C30 30 44 23 60 23C76 23 90 30 90 50Z" fill="${o.cap}"/><path d="M60 45C76 40 98 41 108 49C100 57 80 57 60 53Z" fill="${o.cap}"/><path d="M60 53C80 57 100 57 108 49" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="2"/><circle cx="60" cy="24" r="3" fill="rgba(0,0,0,.2)"/><path d="M32 50L88 50" stroke="rgba(0,0,0,.18)" stroke-width="2"/>`,
    afro:`<path d="M31 53C30 33 44 26 60 26C76 26 90 33 89 53C84 45 73 41 60 41C47 41 36 45 31 53Z" fill="${hc}"/>`
  }[o.front]||'';
  const laco=o.laco?`<g transform="translate(80 28) rotate(18)"><path d="M0 0L-11 -7L-11 7Z" fill="${o.laco}"/><path d="M0 0L11 -7L11 7Z" fill="${o.laco}"/><circle r="3.5" fill="${o.laco}" stroke="rgba(0,0,0,.15)"/></g>`:'';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="${bg}"/>${back}`+
    `<path d="M18 120C20 98 38 88 60 88C82 88 100 98 102 120Z" fill="${sh}"/><path d="M48 88Q60 98 72 88" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3"/>`+
    `<rect x="52" y="74" width="16" height="17" rx="6" fill="${sk}"/><rect x="52" y="74" width="16" height="8" fill="rgba(0,0,0,.08)"/>`+
    `<circle cx="32" cy="59" r="6.5" fill="${sk}"/><circle cx="88" cy="59" r="6.5" fill="${sk}"/>`+
    `<circle cx="60" cy="56" r="28" fill="${sk}"/>`+
    `<ellipse cx="49.5" cy="58" rx="3.6" ry="4.6" fill="#24283B"/><ellipse cx="70.5" cy="58" rx="3.6" ry="4.6" fill="#24283B"/><circle cx="50.8" cy="56.3" r="1.3" fill="#fff"/><circle cx="71.8" cy="56.3" r="1.3" fill="#fff"/>`+
    `<path d="M45 50Q49.5 47.5 54 50M66 50Q70.5 47.5 75 50" fill="none" stroke="rgba(40,30,30,.55)" stroke-width="2" stroke-linecap="round"/>`+
    `<ellipse cx="43" cy="66" rx="5" ry="3" fill="#FF6B81" opacity=".35"/><ellipse cx="77" cy="66" rx="5" ry="3" fill="#FF6B81" opacity=".35"/>`+
    `<path d="M51.5 67.5Q60 77 68.5 67.5Q60 70.5 51.5 67.5Z" fill="#8B2F3C" stroke="#8B2F3C" stroke-width="2" stroke-linejoin="round"/>`+
    `${front}${laco}</svg>`;
};
const BICHO={
  gato:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#FFE8CC"/><path d="M30 50L34 20L54 36Z" fill="#F08C00"/><path d="M90 50L86 20L66 36Z" fill="#F08C00"/><path d="M35 44L37 28L48 37Z" fill="#FFC9C9"/><path d="M85 44L83 28L72 37Z" fill="#FFC9C9"/><ellipse cx="60" cy="64" rx="34" ry="30" fill="#F59F00"/><path d="M60 34L56 46L64 46Z" fill="#E67700"/><path d="M30 58L40 60M30 66L40 65M90 58L80 60M90 66L80 65" stroke="#E67700" stroke-width="3" stroke-linecap="round"/><ellipse cx="60" cy="76" rx="15" ry="11" fill="#FFF4E6"/><ellipse cx="48" cy="60" rx="4" ry="5.5" fill="#24283B"/><ellipse cx="72" cy="60" rx="4" ry="5.5" fill="#24283B"/><circle cx="49.5" cy="58" r="1.4" fill="#fff"/><circle cx="73.5" cy="58" r="1.4" fill="#fff"/><path d="M56 70L64 70L60 74Z" fill="#E64980"/><path d="M60 74Q56 80 51 77M60 74Q64 80 69 77" fill="none" stroke="#24283B" stroke-width="2" stroke-linecap="round"/><path d="M38 72L22 70M38 76L23 79M82 72L98 70M82 76L97 79" stroke="#8D6E63" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  cachorro:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#E3FAFC"/><ellipse cx="60" cy="62" rx="31" ry="32" fill="#C08552"/><path d="M33 38C20 40 16 64 24 78C30 82 36 74 37 64Z" fill="#7F4F24"/><path d="M87 38C100 40 104 64 96 78C90 82 84 74 83 64Z" fill="#7F4F24"/><ellipse cx="70" cy="50" rx="11" ry="10" fill="#E6CCB2"/><ellipse cx="60" cy="76" rx="17" ry="13" fill="#E6CCB2"/><ellipse cx="48" cy="56" rx="4" ry="5" fill="#24283B"/><ellipse cx="72" cy="54" rx="4" ry="5" fill="#24283B"/><circle cx="49.5" cy="54.3" r="1.4" fill="#fff"/><circle cx="73.5" cy="52.3" r="1.4" fill="#fff"/><ellipse cx="60" cy="69" rx="7" ry="5" fill="#24283B"/><path d="M60 74Q56 81 50 78M60 74Q64 81 70 78" fill="none" stroke="#24283B" stroke-width="2" stroke-linecap="round"/><path d="M55 80Q60 92 65 80Z" fill="#F06595"/></svg>`,
  coelho:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#F3F0FF"/><ellipse cx="45" cy="28" rx="9" ry="24" fill="#F8F9FA" stroke="#CED4DA" stroke-width="2" transform="rotate(-10 45 28)"/><ellipse cx="75" cy="28" rx="9" ry="24" fill="#F8F9FA" stroke="#CED4DA" stroke-width="2" transform="rotate(10 75 28)"/><ellipse cx="45" cy="30" rx="4.5" ry="17" fill="#FFC9C9" transform="rotate(-10 45 30)"/><ellipse cx="75" cy="30" rx="4.5" ry="17" fill="#FFC9C9" transform="rotate(10 75 30)"/><ellipse cx="60" cy="70" rx="32" ry="29" fill="#F8F9FA" stroke="#CED4DA" stroke-width="2"/><ellipse cx="48" cy="66" rx="4" ry="5.5" fill="#24283B"/><ellipse cx="72" cy="66" rx="4" ry="5.5" fill="#24283B"/><circle cx="49.5" cy="64" r="1.4" fill="#fff"/><circle cx="73.5" cy="64" r="1.4" fill="#fff"/><ellipse cx="40" cy="76" rx="5" ry="3" fill="#FF8FA3" opacity=".45"/><ellipse cx="80" cy="76" rx="5" ry="3" fill="#FF8FA3" opacity=".45"/><path d="M56 75L64 75L60 79Z" fill="#E64980"/><path d="M60 79Q56 84 52 82M60 79Q64 84 68 82" fill="none" stroke="#24283B" stroke-width="2" stroke-linecap="round"/></svg>`,
  panda:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="60" fill="#EBFBEE"/><circle cx="33" cy="36" r="12" fill="#212529"/><circle cx="87" cy="36" r="12" fill="#212529"/><ellipse cx="60" cy="64" rx="35" ry="31" fill="#fff" stroke="#DEE2E6" stroke-width="2"/><ellipse cx="46" cy="60" rx="9" ry="11" fill="#212529" transform="rotate(25 46 60)"/><ellipse cx="74" cy="60" rx="9" ry="11" fill="#212529" transform="rotate(-25 74 60)"/><circle cx="47" cy="59" r="3.5" fill="#fff"/><circle cx="73" cy="59" r="3.5" fill="#fff"/><circle cx="47.5" cy="59.5" r="2" fill="#212529"/><circle cx="72.5" cy="59.5" r="2" fill="#212529"/><ellipse cx="60" cy="72" rx="6" ry="4" fill="#212529"/><path d="M60 76Q56 82 51 79M60 76Q64 82 69 79" fill="none" stroke="#212529" stroke-width="2" stroke-linecap="round"/><ellipse cx="40" cy="76" rx="5" ry="3" fill="#FF8FA3" opacity=".4"/><ellipse cx="80" cy="76" rx="5" ry="3" fill="#FF8FA3" opacity=".4"/></svg>`
};
const FIGURAS=[
  ['m1','Menina de cabelo comprido',KID({sk:'#E8B48C',hc:'#3B2418',sh:'#F06595',bg:'#FFE3EC',back:'longo',front:'franja',laco:'#E64980'})],
  ['m2','Menina de maria-chiquinha',KID({sk:'#F9D7BD',hc:'#E8B23A',sh:'#845EF7',bg:'#F3F0FF',back:'marias',front:'topo'})],
  ['m3','Menina de cabelo crespo',KID({sk:'#8D5A3B',hc:'#1F1512',sh:'#FAB005',bg:'#FFF3BF',back:'puffs',front:'afro'})],
  ['m4','Menina de cabelo curtinho',KID({sk:'#C68B5E',hc:'#9C3D1E',sh:'#12B886',bg:'#E6FCF5',back:'chanel',front:'reta',laco:'#FAB005'})],
  ['h1','Menino de cabelo curto',KID({sk:'#E8B48C',hc:'#3B2418',sh:'#228BE6',bg:'#E7F5FF',front:'curto'})],
  ['h2','Menino de cabelo cacheado',KID({sk:'#6B4029',hc:'#1A1210',sh:'#F76707',bg:'#FFF4E6',front:'cachos'})],
  ['h3','Menino de cabelo espetado',KID({sk:'#F9D7BD',hc:'#E8B23A',sh:'#40C057',bg:'#EBFBEE',front:'espetado'})],
  ['h4','Menino de boné',KID({sk:'#C68B5E',hc:'#2B1B14',sh:'#FA5252',bg:'#FFF5F5',front:'bone',cap:'#1C7ED6'})],
  ['gato','Gatinho',BICHO.gato],['cachorro','Cachorrinho',BICHO.cachorro],['coelho','Coelhinho',BICHO.coelho],['panda','Panda',BICHO.panda]];
const FIG_URL={};FIGURAS.forEach(f=>{FIG_URL[f[0]]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(f[2]);});
const FIG_NOME={};FIGURAS.forEach(f=>{FIG_NOME[f[0]]=f[1];});

/* imagem da figura de um aluno (padrão: a Capi) */
function avatarHTML(p,cls){
  const c='avimg'+(cls?' '+cls:'');
  if(p&&p.av==='foto'){const f=lerFotos()[p.id];if(f)return `<img class="${c} foto" src="${f}" alt="">`;}
  if(p&&FIG_URL[p.av])return `<img class="${c}" src="${FIG_URL[p.av]}" alt="">`;
  return `<span class="${c} capi" aria-hidden="true"><img src="${MIMG.capy}" alt=""></span>`;
}

/* tela "Quem vai estudar?": troca o emoji pela figura */
(function(){
  const _w=screens.who;
  screens.who=function(m){
    const out=_w.apply(this,arguments);
    try{
      $$('.pcard[data-act="pick"]',m).forEach(b=>{
        const p=S.profiles.find(x=>x.id===b.dataset.id),s=b.querySelector('.pav');
        if(p&&s){s.outerHTML=`<span class="pav fig" aria-hidden="true">${avatarHTML(p)}</span>`;}
      });
    }catch(e){}
    return out;
  };
})();

/* formulário do aluno: escolher figura ou foto */
let FIG_ESC=null,FOTO_NOVA=null,FOTO_TIRAR=false;
function figPanelHTML(ed){
  const atual=FIG_ESC!==null?FIG_ESC:(ed&&ed.av)||'';
  const fotoTem=!!(FOTO_NOVA||(!FOTO_TIRAR&&ed&&lerFotos()[ed.id]));
  const fotoSrc=FOTO_NOVA||(ed&&lerFotos()[ed.id])||'';
  return `<div class="panel figpanel" id="figpanel"><h3>Figura do aluno</h3>
    <p class="hint">Toque na figura que mais parece com a criança. Dá para trocar depois.</p>
    <div class="figgrid" role="group" aria-label="Figuras">
      <button class="figbtn" data-act="figpick" data-v="" aria-pressed="${atual===''}" aria-label="Capi">${avatarHTML({av:''})}</button>
      ${FIGURAS.map(f=>`<button class="figbtn" data-act="figpick" data-v="${f[0]}" aria-pressed="${atual===f[0]}" aria-label="${esc(f[1])}"><img class="avimg" src="${FIG_URL[f[0]]}" alt=""></button>`).join('')}
      ${fotoTem?`<button class="figbtn" data-act="figpick" data-v="foto" aria-pressed="${atual==='foto'}" aria-label="Foto da criança"><img class="avimg foto" src="${fotoSrc}" alt=""></button>`:''}
    </div>
    <details class="fotobox"><summary>Usar uma foto da criança (só um adulto)</summary>
      <p class="hint">A foto fica guardada só neste aparelho. Ela não vai para a cópia de segurança, o relatório, o certificado, as histórias nem nada que o app compartilha.</p>
      ${S.pin?`<label class="fl" for="fotoPin">PIN dos adultos</label><input id="fotoPin" class="inp" type="password" inputmode="numeric" maxlength="8" autocomplete="off">`:''}
      <div class="row"><button class="btn" data-act="fotoAdulto">Sou adulto, escolher foto</button>${fotoTem?'<button class="btn" data-act="fotoTirar">Tirar a foto</button>':''}</div>
      <input type="file" id="fotoFile" accept="image/*" hidden>
      <p class="warn" id="fotoMsg" role="status" hidden></p>
    </details></div>`;
}
const figRefresh=()=>{const f=$('#pform'),ed=f&&f.dataset.id?S.profiles.find(p=>p.id===f.dataset.id):null,old=$('#figpanel');if(!old)return;const open=old.querySelector('.fotobox').open;old.outerHTML=figPanelHTML(ed);if(open)$('#figpanel .fotobox').open=true;bindFoto();};
function bindFoto(){
  const inp=$('#fotoFile');if(!inp)return;
  inp.onchange=()=>{
    const file=inp.files&&inp.files[0];if(!file)return;
    const msg=$('#fotoMsg');
    const rd=new FileReader();
    rd.onload=()=>{
      const im=new Image();
      im.onload=()=>{
        try{
          const n=200,c=document.createElement('canvas');c.width=n;c.height=n;
          const s=Math.min(im.width,im.height),x=(im.width-s)/2,y=(im.height-s)/2.6;
          c.getContext('2d').drawImage(im,x,Math.max(0,y),s,s,0,0,n,n);
          FOTO_NOVA=c.toDataURL('image/jpeg',.82);FOTO_TIRAR=false;FIG_ESC='foto';figRefresh();
        }catch(e){if(msg){msg.hidden=false;msg.textContent='Não deu para usar essa foto. Tente outra.';}}
      };
      im.onerror=()=>{if(msg){msg.hidden=false;msg.textContent='Não deu para abrir essa foto. Tente outra.';}};
      im.src=rd.result;
    };
    rd.readAsDataURL(file);
  };
}
actions.figpick=b=>{FIG_ESC=b.dataset.v;$$('[data-act="figpick"]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));};
actions.fotoAdulto=()=>{
  const msg=$('#fotoMsg');
  if(S.pin){const v=($('#fotoPin')||{}).value||'';if(!checkPin(v)){msg.hidden=false;msg.textContent='PIN incorreto. A foto só pode ser escolhida por um adulto.';return;}}
  msg.hidden=true;const inp=$('#fotoFile');if(inp){inp.value='';inp.click();}
};
actions.fotoTirar=()=>{FOTO_NOVA=null;FOTO_TIRAR=true;if(FIG_ESC==='foto'||FIG_ESC===null)FIG_ESC='';figRefresh();};

(function(){
  const _f=screens.pform;
  screens.pform=function(m,arg){
    FIG_ESC=null;FOTO_NOVA=null;FOTO_TIRAR=false;
    const out=_f.apply(this,arguments);
    try{
      const ed=arg&&arg.id?S.profiles.find(p=>p.id===arg.id):null;
      const first=m.querySelector('#pform>.panel');
      if(first)first.insertAdjacentHTML('afterend',figPanelHTML(ed));
      bindFoto();
    }catch(e){}
    return out;
  };
  const _s=actions.psave;
  actions.psave=function(){
    const f=$('#pform'),id=f&&f.dataset.id;
    const antes=new Set(S.profiles.map(p=>p.id));
    const esc_=FIG_ESC,nova=FOTO_NOVA,tirar=FOTO_TIRAR;
    const out=_s.apply(this,arguments);
    try{
      const p=id?S.profiles.find(x=>x.id===id):S.profiles.find(x=>!antes.has(x.id));
      if(p){
        const fotos=lerFotos();
        if(tirar)delete fotos[p.id];
        if(nova)fotos[p.id]=nova;
        if(tirar||nova)gravarFotos(fotos);
        if(esc_!==null)p.av=(esc_==='foto'&&!fotos[p.id])?'':esc_;
        else if(p.av==='foto'&&!fotos[p.id])p.av='';
        save();
      }
    }catch(e){}
    FIG_ESC=null;FOTO_NOVA=null;FOTO_TIRAR=false;
    return out;
  };
  /* aluno excluído: a foto sai junto */
  const _y=actions.confirmYes;
  actions.confirmYes=function(){
    const out=_y.apply(this,arguments);
    try{const fotos=lerFotos(),ids=new Set(S.profiles.map(p=>p.id));let mud=false;Object.keys(fotos).forEach(k=>{if(!ids.has(k)){delete fotos[k];mud=true;}});if(mud)gravarFotos(fotos);}catch(e){}
    return out;
  };
  /* apagar tudo: as fotos saem também */
  const _wy=actions.wipeYes;
  actions.wipeYes=function(){try{localStorage.removeItem(FOTOS_KEY);}catch(e){}return _wy.apply(this,arguments);};
})();
