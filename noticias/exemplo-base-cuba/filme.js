// "Os EUA têm uma base em Cuba?": exemplo aprovado, serve de modelo.
const CAPA=5.8;
const BX=mx(-75.135),BY=my(19.962);
const CAM=[[0,0,mx(-79.6),my(21.75),.0355],[S(1),S(1),mx(-79.3),my(21.6),.0325],[E(1,'Guantánamo',.5),E(1,'Guantánamo',.5)-S(1),BX,BY,.00078],[S(3),S(3)-E(1,'Guantánamo',.5),BX,BY,.00068],[S(4),S(4)-S(3),BX,BY,.00088],[E(7,'E',-.2),E(7,'E',-.2)-S(4),BX,BY,.00074],[E(7,'E',2.1),2.3,mx(-79.4),my(21.7),.034],[DUR,DUR-E(7,'E',2.1),mx(-79.4),my(21.7),.0325]];
function desenhar(t){
 const w=cam.w,s=faixa(w,.0024,.0011),ini=1-cl((t-S(1))/.35),bx=px(BX),by=py(BY);
 img('longe',1);img('perto',faixa(w,.0062,.0036));pais('cuba',LA,1-s);img('sat',s);
 // --- 0: gancho, já escrito no primeiro quadro
 if(t<S(1)+.4){txt('OS EUA TÊM UMA',CX,390,CR,92,ini);txt('BASE EM CUBA?',CX,500,AM,110,ini);cola(px(mx(-79)),py(my(21.9)),1.05*ini,1,-.06,cuba,t);
  const hx=px(mx(-82.36)),hy=py(my(23.13)),a=Math.min((t-E(0,'atacaram'))*2.5,ini);alerta(hx,hy,a,t);txt('HAVANA',hx+20,hy-62,CR,42,a);
  risco(bx,by,62,52,(t-E(0,'base'))*1.6);cola(bx-50,by+140,.95*ini,(t-E(0,'base',-.1))*2.5,.07,eua,t)}
 // --- base destacada (contorno do Natural Earth)
 const d=cl((t-S(2)+.1)*2.2)*s;if(d>0){g.save();const pul=t>S(7)&&t<E(7,'E')?.5+.5*Math.sin((t-S(7))*7):0;trilho(POL.base);g.globalAlpha=d*(.34+.2*pul);g.fillStyle=AM;g.fill();trilho(POL.base);g.globalAlpha=d;g.strokeStyle=AM;g.lineWidth=9+5*pul;g.lineJoin='round';g.stroke();g.restore()}
 // --- 1 e 2
 const v1=vis(t,E(1,'Guantánamo',-.1),S(3)-.05,.3);txt('GUANTÁNAMO',CX,385,CR,104,v1);if(t<S(2))risco(bx,by,300,270,(t-E(1,'Guantánamo',.15))*1.3);
 const n=Math.round(117*eo((t-S(2)-.2)*1.1));txt(n+' km²',CX,555,AM,130,vis(t,S(2)+.1,S(3)-.05,.3));
 // --- escurece o mapa nas cenas ilustradas
 const esc=vis(t,S(3)-.1,S(7)+.2,.4);escurece(.62*esc);
 // --- 3: 1903
 const v3=vis(t,S(3),S(4),.3);if(v3>0){txt('1903',CX,520,CR,250,Math.min(v3,(t-E(3,'1903',-.1))*3+(t>E(3,'1903')?0:0)));cola(275,790,1.75*v3,(t-E(3,'Cuba',-.1))*3,-.05,cuba,t);seta(435,790,565,790,(t-E(3,'alugou'))*2);cola(735,790,1.75*v3,(t-E(3,'americanos',-.35))*3,.05,eua,t);chip('ALUGUEL',1010,AM,IN,Math.min(v3,(t-E(3,'alugou',-.1))*3),62)}
 // --- 4: tratado
 const v4=vis(t,S(4),S(5),.35);if(v4>0){g.save();g.translate(CX,300+(1-eo(v4))*-900);g.rotate(-.018);g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=40;g.shadowOffsetY=16;caixa(-372,0,744,810,8,'#F3E3BF');g.shadowColor='transparent';g.strokeStyle='#C9AE78';g.lineWidth=5;g.strokeRect(-350,22,700,766);g.fillStyle=IN;g.textAlign='center';fonte(50);g.fillText('TRATADO DE',0,105);fonte(150);g.fillText('1934',0,240);g.fillStyle='#8A7142';g.fillRect(-290,275,580,5);fonte(38,'IN');g.fillStyle=IN;g.fillText('O aluguel só acaba se:',0,345);
  const a=cl((t-E(4,'dois',-.2))*3),b=cl((t-E(4,'americanos',-.2))*3);g.globalAlpha=a;caixa(-310,385,620,150,16,AZ);g.fillStyle=CR;fonte(50);g.fillText('OS DOIS PAÍSES',0,450);g.fillText('CONCORDAREM',0,508);g.globalAlpha=cl((t-E(4,'ou',-.1))*4);g.fillStyle=IN;fonte(38);g.fillText('OU',0,585);g.globalAlpha=b;caixa(-310,610,620,150,16,LA);g.fillStyle=IN;fonte(50);g.fillText('OS AMERICANOS',0,675);g.fillText('FOREM EMBORA',0,733);g.restore()}
 // --- 5: preço
 const v5=vis(t,S(5),S(6),.3);if(v5>0){chip('CERCA DE',345,IN,CR,Math.min(v5,(t-E(5,'Cerca',-.1))*3),46);txt('US$ 4 MIL',CX,520,AM,170,Math.min(v5,(t-E(5,'quatro',-.1))*3));txt('POR ANO',CX,630,CR,90,Math.min(v5,(t-E(5,'por',-.1))*3));for(let i=0;i<4;i++){const k=(t-S(5)-.1-i*.14)*2.6;cola(CX+(i-1.5)*95,890+Math.abs(i-1.5)*22,1.05*v5,k,(i-1.5)*.16,nota,t)}}
 // --- 6: cheques na gaveta
 const v6=vis(t,S(6),S(7),.3);if(v6>0){chip('SEGUNDO CUBA',350,IN,CR,v6,44);txt('BASE ILEGAL',CX,490,LA,130,Math.min(v6,(t-E(6,'ilegal',-.15))*3));
  const y0=1090+(1-eo(v6))*900;caixa(130,y0-190,748,190,12,'#5A3A22');for(let i=0;i<5;i++){const k=(t-E(6,'desconta',-.55)-i*.16)*2.4;if(k>0){const q=io(k),yy=560+(y0-190-i*24-560)*q;g.save();g.beginPath();g.rect(0,0,W,y0-62);g.clip();cola(CX+(i%2?26:-26),yy,1.12*v6,1,(i%2?.05:-.05)+(1-q)*.5,()=>cheque('US$ 4.085'));g.restore()}}
  caixa(110,y0-120,788,170,14,'#8A5A34');caixa(126,y0-104,756,138,10,'#A06C40');caixa(CX-70,y0-52,140,30,15,IN);const e=(t-E(6,'cheques',.1))*3;if(e>0){g.save();g.translate(CX,760);g.rotate(-.12);const z=1+1.1*(1-eo(e));g.scale(z*v6,z*v6);caixa(-330,-62,660,124,14,VM);g.strokeStyle=CR;g.lineWidth=6;g.strokeRect(-314,-46,628,92);g.fillStyle=CR;fonte(62);g.textAlign='center';g.fillText('SEM DESCONTAR',0,22);g.restore()}}
 // --- 7: volta ao mapa
 const v7=vis(t,S(7)+.05,E(7,'E',.1),.3);chip('SEGUNDO OS EUA',350,IN,CR,v7,44);txt('VALE O TRATADO',CX,480,AM,120,Math.min(v7,(t-E(7,'apoia',-.1))*3));
 if(t>E(7,'E',.9)){const k=(t-E(7,'E',.9))*2,f=1-cl((t-S(8)+.1)/.3);if(f>0){txt('E ELA CONTINUA LÁ',CX,420,CR,90,Math.min(k,f))}cola(bx-50,by+140,.95,k,.07,eua,t);risco(bx,by,62,52,k*.8);cola(px(mx(-79)),py(my(21.9)),1.05,k,-.06,cuba,t)}
 // --- 8: fim
 const p=E(8,'Comenta',-.1);if(t>S(8)-.1&&t<p+.3)txt('VOCÊ SABIA?',CX,440,AM,140,Math.min((t-S(8))*3,1-cl((t-p)/.3)));
 fim(t,p,['Fontes: Tratado de 1934 (EUA-Cuba), NPR, MS NOW','Mapas: Terrain Tiles (AWS) e Natural Earth','Contém dados Copernicus Sentinel 2026','Voz gerada por IA. Informações até 29/12/2026']);
}
