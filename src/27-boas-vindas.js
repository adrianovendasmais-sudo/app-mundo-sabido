/* ========== boas-vindas da Capi: bom dia / boa tarde / boa noite, uma vez por dia por aluno ========== */
function saudacao(){const h=new Date().getHours();return h>=5&&h<12?'Bom dia':h>=12&&h<18?'Boa tarde':'Boa noite';}
function welcomeText(){
  const nome=P?P.name.split(' ')[0]:'',s=saudacao(),first=!P.gd,n=(typeof streakNow==='function')?streakNow():0,b=band5();
  if(first)return {h:'Oi, '+nome+'! Nós somos a Lia e o Léo',p:s+'! Vamos estudar com você e aprender coisas novas. Vamos começar?',say:s+'! Nós somos a Lia e o Léo. Vamos estudar com você e aprender coisas novas. Vamos começar?'};
  const conv=b==='teen'?'Pronto para o desafio de hoje?':b==='b1'?'Vamos fazer a missão de hoje?':'Vamos aprender alguma coisa hoje?';
  const extra=n>=2?'Você está estudando todos os dias! Continue assim.':'Que bom ver você de novo!';
  return {h:s+', '+nome+'!',p:(n>=2?'Você já estudou '+n+' dias seguidos! Continue assim.':extra)+' '+conv,say:s+'! '+extra+' '+conv};
}
let WELCOME_OPEN=false;
function welcomeShow(){
  if(!P||WELCOME_OPEN||PAUSED||view.name!=='home'||document.querySelector('.ovl'))return;
  const today_=today();if(P.gd===today_)return;
  const w=welcomeText();WELCOME_OPEN=true;
  const d=overlay('<div class="wcap" aria-hidden="true">'+mascot('happy','big')+'</div><h2>'+esc(w.h)+'</h2><p>'+esc(w.p)+'</p><button class="btn primary" id="wcGo" style="--c:var(--c-letras)">Vamos começar!</button><button class="chip" id="wcHear" type="button">🔊 Ouvir</button>','welcome');
  P.gd=today_;save();
  const close=()=>{stopSpeech();d.remove();WELCOME_OPEN=false;};
  d.querySelector('#wcGo').onclick=close;
  d.querySelector('#wcHear').onclick=()=>say([{t:w.say}]);
  setTimeout(()=>{try{d.querySelector('#wcGo').focus();}catch(e){}},50);
  say([{t:w.say}]);
}
(function(){const orig=screens.home;screens.home=m=>{orig(m);setTimeout(welcomeShow,60);};})();
