/* Worker de licença do Mundo das Descobertas (Cloudflare Workers + KV).
   Rotas:
     POST /webhook?k=SEGREDO   recebe o aviso do Hotmart ou da Kiwify (compra aprovada, reembolso, chargeback)
     POST /ativar              o app envia {email, dev}; responde {ok:true} se há compra aprovada
     POST /checar              revalidação silenciosa (reembolso trava o app de novo)
     POST /admin?k=SEGREDO     {acao:'liberar'|'bloquear'|'zerar'|'extra', email}  (venda direta, cortesia, suporte)
     POST /cupom               o app envia {codigo, email, dev}; libera o plano do cupom até a validade dele
     POST /admin  acoes de cupom: 'cupom_criar' {plano,dias,max,qtd,nota} | 'cupom_listar' | 'cupom_cancelar' {codigo}
     GET  /painel              página do administrador (pede a senha) para gerar e acompanhar cupons
   Cada produto (plano) tem o próprio webhook: /webhook?k=SEGREDO&plano=familia1|familia2|pro|escola
   Variáveis: LIC (KV), WEBHOOK_SECRET (obrigatória), HOTTOK (opcional), ALLOW_ORIGIN (opcional), PLANO_PADRAO (opcional, padrão familia2). */
/* planos: perfis = alunos cadastráveis (0 = ilimitado); dev = aparelhos incluídos. Aparelho extra: acao 'extra' no /admin. */
export const PLANOS={familia1:{perfis:1,dev:2,rank:1},familia2:{perfis:2,dev:3,rank:2},pro:{perfis:0,dev:2,rank:3},escola:{perfis:0,dev:20,rank:4}};
/* página do administrador (GET /painel) */
const PAINEL="<!doctype html><html lang=\"pt-BR\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"robots\" content=\"noindex\"><title>Painel de cupons</title>\n<style>\n*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,Arial,sans-serif;background:#eef6ff;color:#1f3f8f}\nmain{max-width:760px;margin:0 auto;padding:16px}\nh1{font-size:1.5rem;margin:.2em 0 .6em}h2{font-size:1.15rem;margin:0 0 .6em}\n.box{background:#fff;border-radius:14px;padding:16px;margin:0 0 16px;box-shadow:0 2px 0 rgba(31,77,176,.15)}\nlabel{display:block;font-weight:700;margin:.6em 0 .2em}input,select{width:100%;padding:11px;border:2px solid #b9cdf2;border-radius:10px;font:inherit;background:#fff;color:inherit}\n.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:520px){.row{grid-template-columns:1fr}}\nbutton{font:inherit;font-weight:700;padding:11px 18px;border:0;border-radius:10px;background:#2f6fd6;color:#fff;cursor:pointer;margin:.8em .5em 0 0}\nbutton.sec{background:#e3ecfb;color:#1f3f8f}button.red{background:#c0392b}button:disabled{opacity:.5}\n.cup{border:2px solid #dbe6fb;border-radius:12px;padding:12px;margin:10px 0}.cod{font:800 1.4rem ui-monospace,Consolas,monospace;letter-spacing:.06em}\n.tag{display:inline-block;padding:2px 10px;border-radius:20px;font-size:.85rem;font-weight:700;background:#d9f4de;color:#1b6b2c}.tag.x{background:#fde2de;color:#9c2a1d}.tag.g{background:#e6e6e6;color:#555}\nsmall{color:#4a64a0}#msg{min-height:1.4em;font-weight:700}\n</style></head><body><main>\n<h1>🎁 Painel de cupons</h1>\n<div class=\"box\" id=\"login\"><h2>Entrar</h2><label for=\"k\">Senha do administrador (a mesma do Worker)</label><input id=\"k\" type=\"password\" autocomplete=\"current-password\"><button id=\"entrar\">Entrar</button><p id=\"msg0\"></p></div>\n<div id=\"app\" hidden>\n<div class=\"box\"><h2>Gerar cupom</h2>\n<div class=\"row\"><div><label for=\"plano\">Plano liberado</label><select id=\"plano\"><option value=\"familia1\">Família 1 criança</option><option value=\"familia2\">Família até 2 crianças</option><option value=\"pro\">Profissional</option><option value=\"escola\">Escola</option></select></div>\n<div><label for=\"dias\">Validade (dias)</label><input id=\"dias\" type=\"number\" min=\"1\" max=\"400\" value=\"60\"></div>\n<div><label for=\"max\">Quantas pessoas podem usar o mesmo código</label><input id=\"max\" type=\"number\" min=\"1\" max=\"500\" value=\"1\"></div>\n<div><label for=\"qtd\">Quantos códigos gerar</label><input id=\"qtd\" type=\"number\" min=\"1\" max=\"20\" value=\"1\"></div></div>\n<label for=\"nota\">Anotação (só você vê, ex.: Escola Sol, sorteio do Instagram)</label><input id=\"nota\" maxlength=\"60\">\n<small>Validade bimestral = 60 dias. O acesso do cupom termina nessa data.</small><br>\n<button id=\"gerar\">Gerar cupom</button><p id=\"msg\"></p><div id=\"novos\"></div></div>\n<div class=\"box\"><h2>Cupons gerados</h2><button class=\"sec\" id=\"atualizar\" style=\"margin-top:0\">Atualizar lista</button><div id=\"lista\"></div></div>\n</div></main>\n<script>\n(function(){\nvar K='',$=function(i){return document.getElementById(i)};\nvar NOMES={familia1:'Família 1 criança',familia2:'Família até 2 crianças',pro:'Profissional',escola:'Escola'};\nvar APP='https://app-mundo-sabido.pages.dev';\nfunction api(o){return fetch('/admin',{method:'POST',headers:{'Content-Type':'application/json','x-admin-key':K},body:JSON.stringify(o)}).then(function(r){return r.json().then(function(j){j._s=r.status;return j})})}\nfunction dt(s){var d=new Date(s);return isNaN(d)?'':d.toLocaleDateString('pt-BR')}\nfunction copiar(t,b){var ok=function(){var o=b.textContent;b.textContent='Copiado!';setTimeout(function(){b.textContent=o},1400)};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(ok,function(){prompt('Copie:',t)})}else prompt('Copie:',t)}\nfunction msgTxt(c){return '🎁 Seu cupom do Mundo das Descobertas: '+c.codigo+'\\nPlano: '+NOMES[c.plano]+' (grátis até '+dt(c.exp)+')\\nComo usar: abra '+APP+' , toque em um mundo com 🔒 (ou em \"Ver a versão completa\") e use a opção \"Tenho um cupom\". Digite o código e o seu e-mail.'}\nfunction card(c){\n  var d=document.createElement('div');d.className='cup';\n  var a=document.createElement('div');a.className='cod';a.textContent=c.codigo;d.appendChild(a);\n  var t=document.createElement('div');var st=c.cancelado||c.on===false?['Cancelado','g']:(c.expirado?['Expirado','x']:['Ativo','']);\n  var g=document.createElement('span');g.className='tag '+st[1];g.textContent=st[0];t.appendChild(g);\n  var s=document.createElement('small');s.textContent=' '+NOMES[c.plano]+' · válido até '+dt(c.exp)+(c.usos!=null?' · usos '+c.usos+'/'+c.max:' · até '+c.max+' uso(s)')+(c.nota?' · '+c.nota:'');t.appendChild(s);d.appendChild(t);\n  var b1=document.createElement('button');b1.textContent='Copiar código';b1.onclick=function(){copiar(c.codigo,b1)};d.appendChild(b1);\n  var b2=document.createElement('button');b2.className='sec';b2.textContent='Copiar mensagem pronta';b2.onclick=function(){copiar(msgTxt(c),b2)};d.appendChild(b2);\n  if(c.usos!=null&&c.on&&!c.expirado){var b3=document.createElement('button');b3.className='red';b3.textContent='Cancelar';b3.onclick=function(){if(!confirm('Cancelar o cupom '+c.codigo+'? Quem já usou perde o acesso.'))return;api({acao:'cupom_cancelar',codigo:c.codigo}).then(function(j){alert(j.ok?'Cancelado. Acessos removidos: '+j.cancelados:(j.msg||'Erro'));listar()})};d.appendChild(b3)}\n  return d}\nfunction listar(){return api({acao:'cupom_listar'}).then(function(j){var l=$('lista');l.textContent='';if(!j.ok){l.textContent=j.msg||'Erro ao listar.';return}if(!j.cupons.length){l.textContent='Nenhum cupom ainda.';return}j.cupons.forEach(function(c){l.appendChild(card(c))})})}\n$('entrar').onclick=function(){K=$('k').value.trim();if(!K)return;$('entrar').disabled=true;api({acao:'cupom_listar'}).then(function(j){$('entrar').disabled=false;if(j._s===401||!j.ok){$('msg0').textContent=j._s===429?'Muitas tentativas. Aguarde 1 minuto.':'Senha incorreta.';return}$('login').hidden=true;$('app').hidden=false;listar()}).catch(function(){$('entrar').disabled=false;$('msg0').textContent='Sem conexão.'})};\n$('k').addEventListener('keydown',function(e){if(e.key==='Enter')$('entrar').click()});\n$('atualizar').onclick=listar;\n$('gerar').onclick=function(){var b=$('gerar');b.disabled=true;$('msg').textContent='Gerando…';\n  api({acao:'cupom_criar',plano:$('plano').value,dias:+$('dias').value,max:+$('max').value,qtd:+$('qtd').value,nota:$('nota').value}).then(function(j){b.disabled=false;\n    if(!j.ok){$('msg').textContent=j.msg||'Erro ao gerar.';return}\n    $('msg').textContent='Pronto! Copie e envie.';var n=$('novos');n.textContent='';j.cupons.forEach(function(c){n.appendChild(card(c))});listar()}).catch(function(){b.disabled=false;$('msg').textContent='Sem conexão.'})};\n})();\n</script></body></html>\n";
const J=(o,s,env)=>new Response(JSON.stringify(o),{status:s||200,headers:{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':(env&&env.ALLOW_ORIGIN)||'*','Access-Control-Allow-Headers':'Content-Type,x-admin-key','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'}});
const eq=(a,b)=>{a=String(a||'');b=String(b||'');if(!a||a.length!==b.length)return false;let r=0;for(let i=0;i<a.length;i++)r|=a.charCodeAt(i)^b.charCodeAt(i);return r===0;};
const normMail=e=>String(e||'').trim().toLowerCase();
const okMail=e=>e.length<=120&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const g=(o,p)=>p.split('.').reduce((x,k)=>x&&typeof x==='object'?x[k]:undefined,o);
export function pickEmail(b){
  for(const p of ['data.buyer.email','buyer.email','Customer.email','customer.email','data.customer.email','data.email','email']){const v=g(b,p);if(typeof v==='string'&&v.includes('@'))return normMail(v);}
  return '';
}
/* devolve 'grant', 'revoke' ou '' (ignorar). Reembolso/chargeback/cancelamento têm prioridade. */
export function pickAction(b){
  const s=['event','webhook_event_type','order_status','status','data.purchase.status','data.event','purchase.status'].map(p=>g(b,p)).filter(x=>typeof x==='string').join(' ').toLowerCase();
  /* assinatura: cancelada, atrasada ou sem pagamento trava; renovada ou paga libera */
  if(/refund|reembols|charged?_?back|cancel|dispute|protest|delay|atras|overdue|past_due|unpaid|(^|[^a-z])late([^a-z]|$)/.test(s))return 'revoke';
  if(/approved|aprovad|\bpaid\b|complete|renew|renov/.test(s))return 'grant';
  return '';
}
const ALF='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const novoCodigo=()=>{const a=new Uint8Array(6);crypto.getRandomValues(a);return [...a].map(x=>ALF[x%32]).join('');};
const normCod=c=>{let x=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(x.startsWith('MUNDO'))x=x.slice(5);return x.length===6?x:'';};
const fmtCod=c=>'MUNDO-'+c;
async function getCup(env,c){const t=await env.LIC.get('c:'+c);return t?JSON.parse(t):null;}
async function putCup(env,c,o){
  const ttl=Math.max(60,Math.floor((Date.parse(o.exp)-Date.now())/1000)+30*86400);
  await env.LIC.put('c:'+c,JSON.stringify(o),{expirationTtl:ttl,metadata:{plano:o.plano,exp:o.exp,max:o.max,n:o.usos.length,on:o.on?1:0,nota:String(o.nota||'').slice(0,60),criado:o.criado}});
}
async function getRec(env,email){const t=await env.LIC.get('b:'+email);return t?JSON.parse(t):null;}
async function putRec(env,email,rec){await env.LIC.put('b:'+email,JSON.stringify(rec));}
async function limited(env,req){
  const ip=req.headers.get('CF-Connecting-IP')||'x',k='r:'+ip,n=+(await env.LIC.get(k))||0;
  if(n>=10)return true;await env.LIC.put(k,String(n+1),{expirationTtl:60});return false;
}
async function checkOrActivate(env,req,body,add,noLimit){
  const email=normMail(body.email),dev=String(body.dev||'').slice(0,64);
  if(!okMail(email)||dev.length<8)return J({ok:false,msg:'Dados inválidos.'},400,env);
  if(!noLimit&&await limited(env,req))return J({ok:false,msg:'Muitas tentativas. Aguarde um minuto e tente de novo.'},429,env);
  const rec=await getRec(env,email);
  if(!rec)return J({ok:false,msg:'Não encontramos uma compra aprovada com esse e-mail. Se você acabou de comprar, aguarde alguns minutos e tente de novo. Use o mesmo e-mail da compra.'},200,env);
  if(!rec.ok)return J({ok:false,revoked:true,msg:'Essa compra foi reembolsada ou cancelada.'},200,env);
  if(rec.exp&&Date.parse(rec.exp)<Date.now())return J({ok:false,revoked:true,msg:'O seu cupom expirou. Peça um cupom novo ou assine um plano.'},200,env);
  rec.dev=rec.dev||[];
  if(rec.dev.indexOf(dev)<0){
    const max=(PLANOS[rec.plano]||PLANOS.familia2).dev+(+rec.extra||0);
    if(rec.dev.length>=max)return J({ok:false,msg:'Esse e-mail já foi usado em '+max+' aparelho'+(max===1?'':'s')+' (o limite do plano). Fale com o suporte para liberar mais aparelhos.'},200,env);
    rec.dev.push(dev);await putRec(env,email,rec);
  }
  const pl=PLANOS[rec.plano]||PLANOS.familia2;
  return J({ok:true,plano:rec.plano||'familia2',perfis:pl.perfis,aparelhos:pl.dev+(+rec.extra||0),exp:rec.exp?Date.parse(rec.exp):0},200,env);
}
export default {
  async fetch(req,env){
    const u=new URL(req.url);
    if(req.method==='OPTIONS')return J({},204,env);
    if(req.method==='GET'&&u.pathname==='/painel')return new Response(PAINEL,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer'}});
    if(req.method!=='POST')return J({ok:false,msg:'Use POST.'},405,env);
    let body={};try{body=await req.json();}catch(e){return J({ok:false,msg:'JSON inválido.'},400,env);}
    if(u.pathname==='/ativar')return checkOrActivate(env,req,body,true);
    if(u.pathname==='/checar')return checkOrActivate(env,req,body,false);
    if(u.pathname==='/cupom'){
      const email=normMail(body.email),dev=String(body.dev||'').slice(0,64),cod=normCod(body.codigo);
      if(!okMail(email)||dev.length<8)return J({ok:false,msg:'Dados inválidos.'},400,env);
      if(await limited(env,req))return J({ok:false,msg:'Muitas tentativas. Aguarde um minuto e tente de novo.'},429,env);
      const c=cod?await getCup(env,cod):null;
      if(!c||!c.on)return J({ok:false,msg:'Cupom inválido ou cancelado. Confira o código.'},200,env);
      if(Date.parse(c.exp)<Date.now())return J({ok:false,msg:'Este cupom expirou. Peça um cupom novo.'},200,env);
      const rec=(await getRec(env,email))||{dev:[]};
      if(rec.ok&&!rec.exp)return J({ok:false,msg:'Este e-mail já tem um plano ativo, não precisa de cupom.'},200,env);
      if(c.usos.indexOf(email)<0){
        if(c.usos.length>=c.max)return J({ok:false,msg:'Este cupom já atingiu o limite de usos.'},200,env);
        c.usos.push(email);await putCup(env,cod,c);
      }
      rec.ok=true;rec.plano=c.plano;rec.exp=c.exp;rec.cup=cod;rec.src='cupom';rec.at=new Date().toISOString();
      await putRec(env,email,rec);
      return checkOrActivate(env,req,body,true,true);
    }
    if(u.pathname==='/webhook'||u.pathname==='/admin'){
      const chave=u.searchParams.get('k')||req.headers.get('x-admin-key');
      if(!env.WEBHOOK_SECRET||!eq(chave,env.WEBHOOK_SECRET)){if(await limited(env,req))return J({ok:false,msg:'Muitas tentativas.'},429,env);return J({ok:false},401,env);}
      if(u.pathname==='/webhook'){
        const ht=req.headers.get('x-hotmart-hottok');
        if(env.HOTTOK&&ht&&!eq(ht,env.HOTTOK))return J({ok:false},401,env);
        const email=pickEmail(body),act=pickAction(body);
        if(!email||!act){console.log('webhook ignorado',JSON.stringify({temEmail:!!email,act,ev:body.event||body.webhook_event_type||body.order_status||null}));return J({ok:true,ignorado:true},200,env);}
        const rec=(await getRec(env,email))||{dev:[]},pl=u.searchParams.get('plano')||env.PLANO_PADRAO||'familia2';
        if(!PLANOS[pl]){console.log('plano desconhecido',pl);return J({ok:false,msg:'plano desconhecido'},400,env);}
        if(act==='revoke'&&rec.plano&&rec.plano!==pl)return J({ok:true,ignorado:true,motivo:'reembolso de outro plano'},200,env);
        if(act==='grant'){const eraCupom=!!rec.exp;rec.plano=(!eraCupom&&PLANOS[rec.plano]&&PLANOS[rec.plano].rank>PLANOS[pl].rank&&rec.ok)?rec.plano:pl;delete rec.exp;delete rec.cup;}
        rec.ok=act==='grant'?true:false;rec.at=new Date().toISOString();rec.src=u.searchParams.get('src')||'';
        await putRec(env,email,rec);return J({ok:true,acao:act},200,env);
      }
      if(body.acao==='cupom_criar'){
        if(!PLANOS[body.plano])return J({ok:false,msg:'Escolha o plano: familia1, familia2, pro ou escola.'},400,env);
        const dias=Math.max(1,Math.min(400,Math.floor(+body.dias||60))),max=Math.max(1,Math.min(500,Math.floor(+body.max||1))),qtd=Math.max(1,Math.min(20,Math.floor(+body.qtd||1)));
        const exp=new Date(Date.now()+dias*864e5).toISOString(),criados=[];
        for(let i=0;i<qtd;i++){
          let cod='';for(let t=0;t<5&&!cod;t++){const x=novoCodigo();if(!(await env.LIC.get('c:'+x)))cod=x;}
          if(!cod)return J({ok:false,msg:'Não consegui gerar um código único. Tente de novo.'},500,env);
          const o={plano:body.plano,exp:exp,max:max,usos:[],on:true,nota:String(body.nota||'').slice(0,60),criado:new Date().toISOString()};
          await putCup(env,cod,o);criados.push({codigo:fmtCod(cod),plano:o.plano,exp:exp,max:max,nota:o.nota});
        }
        return J({ok:true,cupons:criados},200,env);
      }
      if(body.acao==='cupom_listar'){
        const l=await env.LIC.list({prefix:'c:',limit:1000}),agora=Date.now();
        const cupons=(l.keys||[]).map(k=>{const m=k.metadata||{};return{codigo:fmtCod(k.name.slice(2)),plano:m.plano,exp:m.exp,max:m.max,usos:m.n||0,on:!!m.on,expirado:Date.parse(m.exp)<agora,nota:m.nota||'',criado:m.criado};}).sort((a,b)=>String(b.criado).localeCompare(String(a.criado)));
        return J({ok:true,cupons:cupons},200,env);
      }
      if(body.acao==='cupom_cancelar'){
        const cod=normCod(body.codigo),c=cod?await getCup(env,cod):null;
        if(!c)return J({ok:false,msg:'Cupom não encontrado.'},404,env);
        c.on=false;await putCup(env,cod,c);let n=0;
        for(const em of c.usos.slice(0,400)){const r=await getRec(env,em);if(r&&r.src==='cupom'&&r.cup===cod&&r.ok){r.ok=false;r.at=new Date().toISOString();await putRec(env,em,r);n++;}}
        return J({ok:true,cancelados:n},200,env);
      }
      const email=normMail(body.email);if(!okMail(email))return J({ok:false,msg:'E-mail inválido.'},400,env);
      const rec=(await getRec(env,email))||{dev:[]};
      if(body.acao==='liberar'){if(!PLANOS[body.plano])return J({ok:false,msg:'informe plano: familia1, familia2, pro ou escola'},400,env);rec.ok=true;rec.plano=body.plano;rec.src='manual';delete rec.exp;delete rec.cup;}
      else if(body.acao==='extra'){rec.extra=Math.max(0,Math.min(500,+body.n||0));}
      else if(body.acao==='bloquear')rec.ok=false;
      else if(body.acao==='zerar')rec.dev=[];
      else return J({ok:false,msg:'acao inválida'},400,env);
      rec.at=new Date().toISOString();await putRec(env,email,rec);return J({ok:true,rec},200,env);
    }
    return J({ok:false},404,env);
  }
};
