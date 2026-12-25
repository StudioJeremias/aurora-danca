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
new IntersectionObserver(([e])=>$("#barra").classList.toggle("v",!e.isIntersecting)).observe($(".topo"));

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

// ---- o palco: quatro atos ----
// cada dança é uma deformação contínua da palavra: (x,y normalizados de -1..1 e 0..1 a partir do chão, tempo) => deslocamento
const passo=(t,n=1)=>{const b=Math.floor(t),f=t-b;return b+Math.min(1,f*n)**.6}; // anda e trava
const ATOS=[
 {p:"Ballet",n:"Ballet",r:"ballet",t:"Coluna alta, braços longos e o tempo contado.",
  f(t){const g=(t*.28)%2.4,giro=g>1.7?suave((g-1.7)/.7)*2*PI:0,cs=Math.cos(giro);return(x,y)=>{const o=Math.max(0,sen(t*1.7-x*2.1));return[x*cs+.05*y*sen(t*.85),y*(1+.13*o)+.13*o*o]}}},
 {p:"Jazz",n:"Jazz",r:"jazz",t:"Giro, salto e vontade de aparecer.",
  f(t){const b=t*2,s=sen(b*PI/2),k=Math.sign(s)*Math.abs(s)**.5,pulo=Math.abs(sen(b*PI))**1.4;return(x,y)=>[x+k*.34*y*y+.03*k,y*(1+.1*pulo)+.16*pulo*Math.max(0,sen(x*2.4*k+.9))]}},
 {p:"Street",n:"Street dance",r:"street dance",t:"Peso no chão, batida marcada e parada seca.",
  f(t){const q=passo(t*2.1,5),i=Math.floor(t*2.1),P=[[.3,1,0,0],[-.3,1,0,0],[0,.74,0,.1],[0,1.12,.12,0],[.22,.86,-.12,0],[-.22,1.06,.12,0],[0,.8,0,-.1],[0,1,0,0]],a=P[(i+7)%8],b=P[i%8],k=q-i,z=j=>lerp(a[j],b[j],k);const tr=k>=1?sen(t*60)*.004:0;return(x,y)=>[x*(1+(1-z(1))*.3)+z(0)*y+tr,y*z(1)+z(2)*Math.max(0,sen(x*5))+z(3)*0+Math.abs(z(3))*(x*Math.sign(z(3))>0?.6:0)*Math.abs(x)]}},
 {p:"Corpo",n:"Condicionamento corporal",r:"condicionamento corporal",b:"Quero me preparar",c:"Condicionamento",t:"Força, fôlego e alongamento para sustentar a dança.",
  f(t){const g=(t*.42)%2,ag=g<1?Math.pow(sen(g*PI*2-PI/2)*.5+.5,1):0,al=g>=1?suave(sen((g-1)*PI)):0;return(x,y)=>[x*(1+.09*ag+.14*al)+al*.1*y*sen(t),y*(1-.36*ag+.02*al)+al*.1*(1-x*x)]}}];
const palco=$("#palco"),cena=tela($("#cena")),puxe=$("#puxe"),atosEl=$("#atos");
let ato=0,novo=null,ab=0,alvo=0,vel=0,arr=0,pega=null,danca=0,dica=true;
function palavra(c,P,esc,cx,chao,f,vira,cor){
 c.fillStyle=cor;c.beginPath();const mw=P.w/2;
 for(const q of P.c){for(let i=0;i<q.length;i+=2){const[x,y]=f(q[i]/mw,-q[i+1]/P.h),X=cx+x*mw*esc,Y=chao-y*P.h*esc*vira;i?c.lineTo(X,Y):c.moveTo(X,Y)}c.closePath()}c.fill()}
function quadro(dt){
 const{c,W,H}=cena,chao=H*.7;
 const antes=ab;if(pega)ab=lerp(ab,pega.a,1-Math.exp(-dt*22));else{vel+=((alvo-ab)*26-vel*8.4)*dt;ab+=vel*dt;if(ab>1){ab=1;vel=0}if(ab<0){ab=0;vel=0}}
 const v=dt?(ab-antes)/dt:0;if(pega)vel=v;arr=lerp(arr,prende(v*W*.11,-W*.12,W*.12),1-Math.exp(-dt*6));
 if(novo!=null&&ab<.03&&!pega){ato=novo;novo=null;danca=0;alvo=1}
 danca+=dt*(ab>.12?1:0);
 c.clearRect(0,0,W,H);c.fillStyle="#241019";c.fillRect(0,0,W,H);
 // chão de linóleo com as emendas brancas da sala
 c.fillStyle="#3c2430";c.fillRect(0,chao,W,H-chao);c.strokeStyle="#6a4b58";c.lineWidth=2;c.beginPath();for(const k of[-1.5,-.5,.5,1.5]){c.moveTo(W/2+k*W*.2,chao);c.lineTo(W/2+k*W*.42,H)}c.stroke();
 if(ab>.02){const A=ATOS[ato],P=PALAVRAS[A.p],e=Math.min(W*(W<700?.7:.56)/P.w,H*.5/P.h),f=A.f(CALMO?.35:danca),pe=chao+H*.075;
  palavra(c,P,e,W/2,pe+2,f,-.42,"#57383a");palavra(c,P,e,W/2,pe,f,1,"#d9b35a")}
 cortina(c,W,H,ab,Math.max(20,W*.07),arr,performance.now()/1000,W<700?6:11);
 const abre=ab>.1||alvo==1;puxe.classList.toggle("some",abre)}
function mostra(i){[...atosEl.children].forEach((b,k)=>b.setAttribute("aria-pressed",k==i));const d=ATOS[i];$("#d-nome").textContent=d.n;$("#d-txt").textContent=d.t;$("#d-bt").textContent=d.b||"Quero dançar "+d.r;zap($("#d-bt"),`Olá! Vi o site da Aurora e quero ${d.b?"fazer":"dançar"} ${d.r}. Quais são os dias de aula?`)}
function vai(i){mostra(i);if(CALMO){ato=i;ab=alvo=1;quadro(0);return}if(i==ato&&novo==null){alvo=1;return}novo=i;alvo=0}
ATOS.forEach((d,i)=>{const b=document.createElement("button");b.type="button";b.innerHTML=`<small>${i+1}º ato</small>${d.c||d.n}`;b.onclick=()=>vai(i);atosEl.append(b)});
const troca=()=>{if(novo!=null)return;alvo=alvo?0:1;if(CALMO){ab=alvo;vel=0;quadro(0)}};
puxe.addEventListener("click",e=>{if(e.detail==0)troca()}); // teclado; mouse e toque passam pelo palco
palco.addEventListener("pointerdown",e=>{if(e.button)return;const r=palco.getBoundingClientRect(),x=e.clientX-r.left;pega={x:e.clientX,a0:ab,a:ab,lado:x<cena.W/2?-1:1,meio:Math.abs(x-cena.W/2)<cena.W*.12,m:0};palco.classList.add("pega");try{palco.setPointerCapture(e.pointerId)}catch{}});
palco.addEventListener("pointermove",e=>{if(!pega)return;const dx=e.clientX-pega.x;pega.m=Math.max(pega.m,Math.abs(dx));if(pega.meio&&Math.abs(dx)>4){pega.lado=Math.sign(dx)*(pega.a0<.5?1:-1);pega.meio=false}pega.a=prende(pega.a0+dx*pega.lado/(cena.W*.36));if(CALMO){ab=pega.a;quadro(0)}});
const solta=e=>{if(!pega)return;const g=pega;pega=null;palco.classList.remove("pega");if(g.m<6){if(e.type=="pointerup")troca();return}const d=g.a-g.a0;novo=null;mostra(ato);alvo=d>.12?1:d<-.12?0:g.a0>.5?1:0;if(CALMO){ab=alvo;quadro(0)}};
palco.addEventListener("pointerup",solta);palco.addEventListener("pointercancel",solta);
cena.mede();mostra(0);if(CALMO)ab=alvo=1;quadro(0);
if(!CALMO)visto(palco,quadro);
new ResizeObserver(()=>{cena.mede();quadro(0)}).observe(palco);new ResizeObserver(()=>{boca.mede();if(T0!=null)topo(0)}).observe($(".topo"));
window.__palco={vai,get ato(){return ato},get ab(){return ab},get alvo(){return alvo}};
