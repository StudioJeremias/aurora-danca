// Dados que podem mudar
// ZAP: telefone publicado pelo estúdio no Wellhub (25/12/2026). Se não tiver WhatsApp, deixe "" e os botões abrem o Instagram.
const ZAP="5515988224407",IG="https://www.instagram.com/auroraestudiodedanca/";
const HORAS={1:[16,19],2:[16,19],3:[16,19],4:[16,19],6:[10,18]}; // 0 = domingo; fonte: Wellhub, 25/12/2026
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],CALMO=matchMedia("(prefers-reduced-motion:reduce)").matches;
window.__ok=1;
const zap=(a,m)=>{a.href=ZAP?`https://wa.me/${ZAP}?text=${encodeURIComponent(m)}`:IG;a.target="_blank";a.rel="noopener"};
$$("[data-zap]").forEach(a=>a.dataset.zap&&zap(a,a.dataset.zap));

// ---- agora ----
const FERIADO=["01-01","04-21","05-01","09-07","10-12","11-02","11-15","11-20","12-25"],DIAS=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
function agora(d=new Date){
 const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",weekday:"short",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(d).map(x=>[x.type,x.value]));
 const w=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].indexOf(p.weekday),h=+p.hour+p.minute/60,H=HORAS[w];let t;
 if(FERIADO.includes(p.month+"-"+p.day))t="Feriado: confirme pelo WhatsApp";
 else if(H&&h>=H[0]&&h<H[1])t=`Aberta agora, até ${H[1]}h`;
 else if(H&&h<H[0])t=`Abre hoje às ${H[0]}h`;
 else{let k=1;while(!HORAS[(w+k)%7])k++;const n=(w+k)%7;t=`Fechada, abre ${k==1?"amanhã":DIAS[n]} às ${HORAS[n][0]}h`}
 return{t,w}}
const pinta=()=>{const a=agora();$("#agora").textContent=a.t;$$("#dias li").forEach(l=>l.classList.toggle("hoje",+l.dataset.d==a.w))};pinta();setInterval(pinta,30000);window.__agora=agora;

// ---- entradas ----
$$(".sobe").forEach(h=>{const t=h.textContent;h.setAttribute("aria-label",t);h.innerHTML=t.split(/[ \u00a0]/).map((w,k)=>`<span class="p" aria-hidden="true" style="--k:${k}"><i>${w}</i></span>`).join(" ")});
const ve=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("v");ve.unobserve(e.target)}}),{threshold:.2});
$$(".sobe,figure,#dias").forEach(e=>ve.observe(e));
$$(".aulas__g li").forEach((l,i)=>{l.style.setProperty("--i",i);ve.observe(l)});
new IntersectionObserver(([e])=>$("#barra").classList.toggle("v",!e.isIntersecting||!$("#menu").hidden)).observe($(".topo"));
// menu do celular: tela cheia; Esc e toque no link fecham
const ham=$(".ham"),menu=$("#menu"),abre=v=>{menu.hidden=!v;ham.setAttribute("aria-expanded",v);ham.setAttribute("aria-label",v?"Fechar menu":"Abrir menu");document.body.style.overflow=v?"hidden":"";if(v)$("a",menu).focus()};
ham.addEventListener("click",()=>abre(menu.hidden));$$("#menu a").forEach(a=>a.addEventListener("click",()=>abre(false)));
addEventListener("keydown",e=>{if(e.key=="Escape"&&!menu.hidden){abre(false);ham.focus()}});
matchMedia("(min-width: 801px)").addEventListener("change",e=>{if(e.matches&&!menu.hidden)abre(false)});

// ---- a cortina: pregas chapadas em três tons, com peso e balanço ----
const PANO="#8f2a50",SOMBRA="#741d3f",LUZ="#a53c63",sen=Math.sin,PI=Math.PI,lerp=(a,b,k)=>a+(b-a)*k,prende=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),suave=t=>t*t*(3-2*t);
// aberta: 0 fechada, 1 recolhida; arrasto: quanto a barra do pano atrasa em relação ao trilho
function cortina(c,W,H,aberta,resto,arrasto,t,n){
 const L=9,meia=lerp(W/2+5,resto,aberta);
 for(const lado of[0,1]){
  const X=(i,y)=>{const f=i/n,q=y/H,x=meia*f+arrasto*f*q*q+sen(t*1.1+i*.9+q*2.2+lado*2)*meia/n*.16*q*(i==0?0:i==n?prende(aberta*4):1)*(CALMO?0:1);return lado?W-x:x};
  const base=i=>H-4*prende(aberta*5)-aberta*H*.012;
  const faixa=(a,b,cor)=>{c.fillStyle=cor;c.beginPath();for(let k=0;k<=L;k++)c.lineTo(X(a,H*k/L),k==L?base(a):H*k/L);const mx=(X(a,H)+X(b,H))/2;c.quadraticCurveTo(mx,base(a)+7,X(b,H),base(b));for(let k=L-1;k>=0;k--)c.lineTo(X(b,H*k/L),H*k/L);c.closePath();c.fill()};
  faixa(0,n,PANO);for(let i=0;i<n;i++){faixa(i+.6,i+1,SOMBRA);faixa(i+.16,i+.3,LUZ)}
 }}
const tela=(cv,f)=>{const o={W:0,H:0,c:cv.getContext("2d")};o.mede=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);o.W=r.width;o.H=r.height;cv.width=r.width*d;cv.height=r.height*d;o.c.setTransform(d,0,0,d,0,0);f&&f()};return o};
const visto=(el,q)=>{let v=false,id=0,u=0;const r=n=>{if(!v){id=0;return}const dt=Math.min(.05,(n-u)/1000||0);u=n;q(dt);id=requestAnimationFrame(r)};new IntersectionObserver(([e])=>{v=e.isIntersecting;if(v&&!id){u=performance.now();id=requestAnimationFrame(r)}}).observe(el)};

// ---- abertura: a cortina corre e a pena escreve Aurora ----
const logo=$("#logo"),tr=$$("#tracos [data-p]"),penas=$$(".pena path"),letras=$$("#txt path"),linha=$("#linha"),remate=$$(".remate");
const dono=i=>tr[Math.max(0,i-1)]; // o primeiro traço (barra e haste do A) tem duas penas
let T0=CALMO?-1e9:null,feito=false,rato=0,vento=0;
const boca=tela($("#boca"));boca.mede();
const comp=penas.map(p=>p.getTotalLength()),TOT=comp.reduce((a,b)=>a+b),INI=.7,DUR=1.85;
if(!CALMO){tr.forEach((p,i)=>{p.setAttribute("mask",`url(#p${i})`);p.style.opacity=0});penas.forEach((_,i)=>{penas[i].style.strokeDasharray=`${comp[i]} ${comp[i]+60}`;penas[i].style.strokeDashoffset=comp[i]});remate.forEach(r=>r.style.opacity=0);letras.forEach(l=>l.style.opacity=0);linha.style.opacity=0}
logo.classList.add("vai");
function escreve(s){
 const u=prende((s-INI)/DUR),e=u<.5?2*u*u*.6+u*.4:1-(2*(1-u)**2*.6+(1-u)*.4);let d=e*TOT;
 penas.forEach((_,i)=>{const k=prende(d/comp[i]),p=dono(i);if(i!=1)p.style.opacity=k>0?1:0;penas[i].style.opacity=k>0?1:0;penas[i].style.strokeDashoffset=comp[i]*(1-k);if(i==5)remate[1].style.opacity=prende(k*8-6);if(i==8)remate[0].style.opacity=prende(k*16);d-=comp[i]});
 letras.forEach((l,i)=>{const k=suave(prende((s-2.3-i*.018)/.4));l.style.opacity=k;l.style.transform=`translateY(${(1-k)*12}px)`});
 const k=suave(prende((s-2.35)/.7));linha.style.opacity=k?1:0;linha.style.transform=`translateX(${450*(1-k)}px) scaleX(${k})`;
 if(s>2.2)$(".chamada").classList.add("v");
 if(s>3.3){feito=true;tr.forEach(p=>p.removeAttribute("mask"));[...letras,linha,...remate,...tr].forEach(e=>e.removeAttribute("style"))}}
function topo(dt){
 const s=(performance.now()-T0)/1000,{c,W,H}=boca;if(!feito)CALMO?(feito=true,$(".chamada").classList.add("v")):escreve(s);
 const a=suave(prende((s-.15)/1.5)),v=a>0&&a<1?6*((s-.15)/1.5)*(1-(s-.15)/1.5):0;vento=lerp(vento,rato,.06);rato*=.94;
 c.clearRect(0,0,W,H);cortina(c,W,H,a,Math.max(11,Math.min(80,W*.042)),v*W*.05+vento,performance.now()/1000,W<700?4:7)}
addEventListener("pointermove",e=>{if(e.pointerType=="mouse")rato=prende(rato+e.movementX*.25,-26,26)},{passive:true});
const comeca=()=>{T0=performance.now();visto($("#boca"),topo)};
if(CALMO){topo(0)}else if(document.hidden)document.addEventListener("visibilitychange",comeca,{once:true});else comeca();

new ResizeObserver(()=>{boca.mede();if(T0!=null)topo(0)}).observe($(".topo"));
