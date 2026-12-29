// Biblioteca dos vídeos do @deuclipnoticias: mapa em plano contínuo, adesivos, textos e legenda.
// O filme.js da pasta define CAPA, CAM e desenhar(t). Texto importante dentro de x 120-888, y 288-1248 (botões do TikTok).
const W=1080,H=1920,CX=504,CY=790,LA='#FF4B1F',IN='#15110E',CR='#FFF1DC',AM='#FFC917',AZ='#2B4BFF',VM='#D8232F';
const g=document.getElementById('c').getContext('2d'),I={};
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-cl(x),4),io=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)},bk=x=>{x=cl(x)-1;return 1+2.4*x*x*x+1.4*x*x};
const mx=lon=>(lon+180)/360,my=lat=>.5-Math.log(Math.tan(Math.PI/4+lat*Math.PI/360))/2/Math.PI;
const E=(i,w,d=0)=>CENAS[i].ini+CENAS[i].p[w]+d,S=i=>CENAS[i].ini;
// câmera: linhas [tempo final, duração do movimento, x, y, largura visível]; a primeira é a posição inicial. mx/my convertem lon/lat
let cam;
function camera(t){let i=CAM.findIndex(k=>t<k[0]);if(i<0)i=CAM.length-1;if(i==0)i=1;const a=CAM[i-1],b=CAM[i],k=(t-(b[0]-b[1]))/b[1],e=Math.abs(Math.log(a[4]/b[4]))>1?io(k):cl(k),w=a[4]*Math.pow(b[4]/a[4],e),f=a[4]==b[4]?e:(w-a[4])/(b[4]-a[4]);cam={x:a[2]+(b[2]-a[2])*f,y:a[3]+(b[3]-a[3])*f,w}}
const px=x=>(x-cam.x)/cam.w*W+CX,py=y=>(y-cam.y)/cam.w*W+CY;
function img(n,al){if(al<=0)return;const b=GEO[n];g.globalAlpha=al;g.drawImage(I[n],px(b[0]),py(b[1]),(b[2]-b[0])/cam.w*W,(b[3]-b[1])/cam.w*W);g.globalAlpha=1}
const faixa=(w,a,b)=>cl((Math.log(a)-Math.log(w))/(Math.log(a)-Math.log(b)));
function trilho(P){g.beginPath();for(const q of P){q.forEach(([x,y],i)=>i?g.lineTo(px(x),py(y)):g.moveTo(px(x),py(y)));g.closePath()}}
function hach(cor,al,passo){g.save();g.clip();g.globalAlpha=al;g.strokeStyle=cor;g.lineWidth=passo*.35;g.beginPath();for(let x=-H;x<W;x+=passo){g.moveTo(x,H);g.lineTo(x+H,0)}g.stroke();g.restore()}
const fonte=(s,f='AB')=>{g.font=(f=='IN'?'800 ':'400 ')+s+'px '+f};
function txt(s,x,y,c,tam,k=1,larg=768,al='center'){if(k<=0)return;fonte(tam);const m=g.measureText(s).width;if(m>larg)tam*=larg/m;g.save();g.translate(x,y);const e=bk(k);g.scale(e,e);fonte(tam);g.textAlign=al;g.lineJoin='round';g.lineWidth=tam*.2;g.strokeStyle=IN;g.strokeText(s,0,0);g.fillStyle=c;g.fillText(s,0,0);g.restore()}
const caixa=(x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
function chip(s,y,bg,fg,k=1,tam=44){if(k<=0)return;fonte(tam);const w=g.measureText(s).width+48;g.save();g.translate(CX,y);const e=bk(k);g.scale(e,e);caixa(-w/2,-tam*.85,w,tam*1.7,12,bg);g.fillStyle=fg;g.textAlign='center';g.fillText(s,0,tam*.36);g.restore()}
// adesivo com borda branca e balanço leve
function cola(x,y,s,k,rot,f,t=0){if(k<=0)return;g.save();g.translate(x,y);g.rotate(rot+.025*Math.sin(t*2.2+x));const e=s*bk(k);g.scale(e,e);f();g.restore()}
function estrela(x,y,r,c){g.fillStyle=c;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.4:r;g.lineTo(x+q*Math.cos(a),y+q*Math.sin(a))}g.fill()}
const base=()=>{g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=18;g.shadowOffsetY=8;caixa(-82,-55,164,110,6,'#fff');g.shadowColor='transparent';g.beginPath();g.rect(-75,-48,150,96);g.clip()};
const eua=()=>{base();for(let i=0;i<13;i++){g.fillStyle=i%2?'#fff':'#B22234';g.fillRect(-75,-48+i*96/13,150,96/13+.5)}g.fillStyle='#3C3B6E';g.fillRect(-75,-48,62,52);for(let r=0;r<5;r++)for(let c=0;c<(r%2?5:6);c++)estrela(-69+c*10+(r%2?5:0),-42+r*10,3.4,'#fff')};
const cuba=()=>{base();for(let i=0;i<5;i++){g.fillStyle=i%2?'#fff':'#002A8F';g.fillRect(-75,-48+i*19.2,150,19.7)}g.fillStyle='#CB1515';g.beginPath();g.moveTo(-75,-48);g.lineTo(8,0);g.lineTo(-75,48);g.fill();estrela(-47,1,16,'#fff')};
// círculo "desenhado à mão"
function risco(x,y,rx,ry,k,c=AM,l=11){if(k<=0)return;g.strokeStyle=c;g.lineWidth=l;g.lineCap='round';g.beginPath();const n=60*eo(k);for(let i=0;i<=n;i++){const a=-2+i/60*6.7,q=1+.05*Math.sin(a*1.3)+i*.0009;g.lineTo(x+rx*q*Math.cos(a),y+ry*q*Math.sin(a))}g.stroke()}
function seta(x1,y1,x2,y2,k,c=AM){if(k<=0)return;k=eo(k);const x=x1+(x2-x1)*k,y=y1+(y2-y1)*k,a=Math.atan2(y2-y1,x2-x1);g.strokeStyle=c;g.lineWidth=16;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x1,y1);g.lineTo(x,y);g.moveTo(x-34*Math.cos(a-.6),y-34*Math.sin(a-.6));g.lineTo(x,y);g.lineTo(x-34*Math.cos(a+.6),y-34*Math.sin(a+.6));g.stroke()}
const vis=(t,a,b,d=.35)=>Math.min(cl((t-a)/d),cl((b-t)/d));
// objetos para usar com cola()
function nota(){g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=16;g.shadowOffsetY=6;caixa(-190,-88,380,176,10,'#7FB38A');g.shadowColor='transparent';g.strokeStyle='#2F6B45';g.lineWidth=7;g.strokeRect(-174,-72,348,144);g.fillStyle='#CFE6CF';g.beginPath();g.arc(0,0,55,0,7);g.fill();g.fillStyle='#2F6B45';fonte(80);g.textAlign='center';g.fillText('$',0,28)}
function cheque(valor=''){g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=16;g.shadowOffsetY=6;caixa(-215,-95,430,190,10,'#E9F2E1');g.shadowColor='transparent';g.strokeStyle='#8DB08A';g.lineWidth=4;g.strokeRect(-203,-83,406,166);g.fillStyle='#3E5C40';fonte(24);g.textAlign='left';g.fillText('CHEQUE',-185,-45);g.textAlign='right';g.fillText(valor,185,-45);g.fillRect(-185,5,250,5);g.fillRect(-185,40,170,5);fonte(20,'IN');g.fillText('aluguel',185,55)}
// bandeira simples: faixas horizontais (h) ou verticais (v) com as cores dadas; para as outras, desenhar com base()
const faixas=(cores,v)=>()=>{base();cores.forEach((c,i)=>{g.fillStyle=c;v?g.fillRect(-75+i*150/cores.length,-48,150/cores.length+.5,96):g.fillRect(-75,-48+i*96/cores.length,150,96/cores.length+.5)})};
const brasil=()=>{base();g.fillStyle='#009C3B';g.fillRect(-75,-48,150,96);g.fillStyle='#FFDF00';g.beginPath();g.moveTo(-62,0);g.lineTo(0,-38);g.lineTo(62,0);g.lineTo(0,38);g.fill();g.fillStyle='#002776';g.beginPath();g.arc(0,0,21,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(-4,32,37,-1.95,-1.05);g.stroke()};
// país pintado e hachurado (nome = chave de "paises" no mapa.json)
function pais(nome,cor,al=1){if(al<=0)return;g.save();trilho(POL[nome]);g.globalAlpha=al*.62;g.fillStyle=cor;g.fill();hach(IN,al*.16,26);trilho(POL[nome]);g.globalAlpha=al;g.strokeStyle='#fff';g.lineWidth=5;g.lineJoin='round';g.stroke();g.restore()}
function escurece(k){if(k>0){g.fillStyle=`rgba(12,9,7,${k})`;g.fillRect(0,0,W,H)}}
// alerta pulsando num ponto da tela
function alerta(x,y,k,t,c=VM){if(k<=0)return;for(let i=0;i<3;i++){const q=(t*.9+i/3)%1;g.globalAlpha=(1-q)*cl(k);g.strokeStyle=c;g.lineWidth=9;g.beginPath();g.arc(x,y,20+q*95,0,7);g.stroke()}g.globalAlpha=1;cola(x,y,1,k,0,()=>{g.fillStyle=c;g.beginPath();for(let i=0;i<20;i++){const A=i*Math.PI/10,q=i%2?17:40;g.lineTo(q*Math.cos(A),q*Math.sin(A))}g.fill()})}
// cartão final a partir do instante p: logo, perfil e fontes (uma linha por item, até 5)
function fim(t,p,fontes){if(t<=p)return;escurece(.8*cl((t-p)/.4));const k=bk((t-p-.1)*2);if(k>0){const l=560*k;g.drawImage(I.logo,CX-l/2,600-l*.42,l,l*I.logo.height/I.logo.width)}txt('@deuclipnoticias',CX,940,CR,78,(t-p-.4)*3);g.save();g.globalAlpha=cl((t-p-.5)*3);g.fillStyle=CR;g.textAlign='center';fontes.forEach((l,i)=>{let s=26;fonte(s,'IN');const m=g.measureText(l).width;if(m>768)fonte(s*768/m,'IN');g.fillText(l,CX,1000+i*36)});g.restore()}
function legenda(t){const c=CAPS.find(c=>t>=c.a&&t<c.b);if(!c)return;fonte(58,'IN');const ls=c.w.map(x=>g.measureText(x[0]).width),L=ls.reduce((a,b)=>a+b,0)+16*(ls.length-1),z=Math.min(1,740/L);g.save();g.translate(CX,1218);g.scale(z,z);let x=-L/2;g.textAlign='left';g.lineJoin='round';c.w.forEach((q,j)=>{g.lineWidth=14;g.strokeStyle=IN;g.strokeText(q[0],x,0);g.fillStyle=t>=q[1]?'#fff':'#9C948C';g.fillText(q[0],x,0);x+=ls[j]+16});g.restore()}
window.render=t=>{camera(t);g.fillStyle='#103449';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';desenhar(t);legenda(t)};
function iniciar(){const a={logo:KIT+'/logo-dc.png'};for(const n in GEO)a[n]='mapa/'+n+(n=='sat'?'.webp':'.jpg');Promise.all(Object.entries(a).map(([k,f])=>{I[k]=new Image();I[k].src=f;return I[k].decode()}).concat(document.fonts.load('400 50px AB'),document.fonts.load('800 50px IN'))).then(()=>{render(0);window.READY=true})}
