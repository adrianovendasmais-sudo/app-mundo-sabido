/* ========== utilidades ========== */
const $=(s,r)=>(r||document).querySelector(s);
const $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
let RNG=Math.random;
const rand=n=>Math.floor(RNG()*n);
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
let FIXED=false;function seeded(seed,fn){const keep=RNG,kf=FIXED;RNG=mulberry(seed);FIXED=true;try{return fn();}finally{RNG=keep;FIXED=kf;}}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);const t=a[i];a[i]=a[j];a[j]=t;}return a;};
const pick=(a,n)=>shuffle(a).slice(0,n);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{try{return new Date().toLocaleDateString('sv-SE');}catch(e){return new Date().toISOString().slice(0,10);}};
const PRAISE=['Muito bem!','Isso mesmo!','Parabéns!','Você acertou!','Show!','Perfeito!','Arrasou!'];
const praise=()=>PRAISE[rand(PRAISE.length)];

