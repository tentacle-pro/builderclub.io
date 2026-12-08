const sans = 'system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';
export type Ticket={id:string;name:string;token:string;interests:string[];createdAt:string};
const image=(src:string)=>new Promise<HTMLImageElement>((ok,fail)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=src});
export async function renderArtwork(kind:'poster'|'invitation',ticket?:Ticket,phase:'invite'|'countdown'|'maker'='invite'):Promise<HTMLCanvasElement>{
 const c=document.createElement('canvas');c.width=1080;c.height=kind==='poster'?1440:1920;const x=c.getContext('2d')!;
 const text=(s:string,px:number,py:number,size:number,color='#16242b',family=sans,weight=600)=>{x.font=`${weight} ${size}px ${family}`;x.fillStyle=color;x.fillText(s,px,py)};
 const fit=(s:string,px:number,py:number,size:number,width:number,color='#16242b',family=sans,weight=600)=>{while(size>24){x.font=`${weight} ${size}px ${family}`;if(x.measureText(s).width<=width)break;size--}text(s,px,py,size,color,family,weight)};
 const rect=(px:number,py:number,w:number,h:number,fill:string,r=0)=>{x.fillStyle=fill;x.beginPath();x.roundRect(px,py,w,h,r);x.fill()};
 const line=(x1:number,y1:number,x2:number,y2:number,color='#a4afb5',w=1)=>{x.strokeStyle=color;x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke()};
 const centered=(s:string,px:number,py:number,size:number,color:string,family=sans,weight=600)=>{
  x.save();x.textAlign='center';text(s,px,py,size,color,family,weight);x.restore();
 };
 x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 if(kind==='poster'){
 const [art,qr]=await Promise.all([
  image(phase==='maker'?'/scenes/maker-poster.webp':phase==='invite'?'/play-lab.webp':'/montage.webp'),
  image('/registration-qr.png'),
 ]);
 const scale=Math.max(1080/art.width,1440/art.height);
 const width=art.width*scale,height=art.height*scale;
 x.drawImage(art,(1080-width)/2,phase==='maker'?-140:(1440-height)/2,width,height);
 if(phase==='maker'){
  const fade=x.createLinearGradient(0,85,0,401);
  fade.addColorStop(0,'#f4f6fa45');fade.addColorStop(.63,'#f4f6fa9e');fade.addColorStop(1,'#f4f6fa00');
  x.fillStyle=fade;x.fillRect(0,85,1080,316);
 }
 const rightLabel=phase==='maker'?'新奇体验日 · 创客邀请':phase==='invite'?'新奇体验日 · 玩家招募':'新奇体验日 · 开场倒计时';
 rect(52,30,488,49,'#ffffffed');rect(540,30,488,49,'#ffffffed');
 line(52,79,1028,79,'#263ed4');line(540,35,540,74,'#263ed460');
 centered('AI SUPER PLAYER',296,62,22,'#263ed4',sans,700);
 centered(rightLabel,784,62,22,'#16242b');
 if(phase==='invite'){
  text('想象不到的',51,186,99,'#182a34',sans,500);
  text('手柄',48,335,148,'#263ed4',sans,500);
  line(393,245,638,245,'#263ed4',2);text('AI超级玩家',395,291,38,'#263ed4',sans,500);text('这一次，来现场亲手试试。',395,328,23,'#56656c');
  rect(54,369,415,43,'#d9f53d',3);text('一只手柄，五种打开方式。',68,399,25);
 }else if(phase==='countdown'){
  text('开场',48,212,142,'#172b37',sans,500);text('倒计时',48,373,142,'#172b37',sans,500);
  rect(52,411,463,90,'#263ed4',3);text('今日 14:00',73,477,59,'#fff',sans);
  rect(42,515,530,98,'#fffffff0',3);text('想象不到的手柄',53,552,34,'#263ed4',sans,500);
  text('最后集结，来现场打开新玩法。',53,592,24,'#53646b');
 }else{
  fit('想象不到的手柄',50,214,113,978,'#172940',sans,500);
  text('AI超级玩家',54,312,78,'#263ed4',sans,500);
  rect(54,346,324,48,'#d9f53d',3);
  text('来试试你的新玩法。',68,378,25);
 }
 rect(0,1125,1080,315,'#ffffff');line(52,1153,1028,1153,'#8e9ea5');
 if(phase==='maker'){
  text('给爱拆解、爱动手、爱折腾的你。',54,1201,30);
  text('从网页游戏到语音办公，再到模块开发与智能家居。',54,1241,24,'#53646b');
 }else{
  text('网页游戏  ·  控制电脑  ·  语音办公',54,1201,26);text('大屏翻页  ·  自主模块开发 / 智能家居',54,1241,26);
 }
 text('12.11',52,1330,66,'#263ed4',sans,600);
 text('周五 14:00—17:00',340,1299,27);text('北京市朝阳区万利中心A座101',340,1340,25);text('（铜领科创中心）',340,1380,25);
 x.save();x.imageSmoothingEnabled=false;x.drawImage(qr,893,1266,135,135);x.restore();
 centered('扫码报名',960.5,1423,20,'#263ed4');
 text('带着好奇心来，带着新玩法回去。',54,1415,18,'#809099');
 }else{
 // Invitation is a personal metallic access pass, deliberately separate from campaign posters.
 const bg=x.createLinearGradient(0,0,1080,1920);bg.addColorStop(0,'#14223c');bg.addColorStop(.5,'#304b70');bg.addColorStop(1,'#0e1b35');x.fillStyle=bg;x.fillRect(0,0,1080,1920);
 for(let k=0;k<33;k++){line(k*46-180,0,k*46+300,1920,'#92a4c00b',1)}
 const strap=x.createLinearGradient(485,0,595,0);strap.addColorStop(0,'#182b75');strap.addColorStop(.5,'#4d66bc');strap.addColorStop(1,'#162562');x.fillStyle=strap;x.fillRect(485,0,110,190);for(let i=0;i<110;i+=5)line(485+i,0,485+i,190,'#a2b9eb25');
 x.save();x.shadowBlur=65;x.shadowColor='#030b2444';x.shadowOffsetY=30;rect(70,145,940,1630,'#dce6f2',32);x.restore();
 const metal=x.createLinearGradient(70,200,1010,1680);metal.addColorStop(0,'#f6fbff');metal.addColorStop(.24,'#d7e1ec');metal.addColorStop(.45,'#f7fdff');metal.addColorStop(.58,'#bacbdd');metal.addColorStop(.8,'#e8f1f8');metal.addColorStop(1,'#c9d7e9');x.save();x.beginPath();x.roundRect(70,145,940,1630,32);x.clip();x.fillStyle=metal;x.fillRect(70,145,940,1630);
 for(let i=0;i<1630;i+=4)line(70,145+i,1010,145+i,'#ffffff12');x.restore();
 rect(447,185,186,20,'#26364b',10);line(460,211,620,211,'#ffffff',2);
 text('PLAYER ACCESS',125,290,29,'#243d67',sans,600);text('INVITATION',743,290,24,'#6079a2',sans,500);
 const holo=x.createLinearGradient(125,350,950,780);holo.addColorStop(0,'#bfdfe7');holo.addColorStop(.23,'#e2d8f4');holo.addColorStop(.47,'#e6edc0');holo.addColorStop(.65,'#aecfdf');holo.addColorStop(.84,'#d2d8f4');holo.addColorStop(1,'#c4e3df');x.fillStyle=holo;x.fillRect(125,350,830,400);
 x.save();x.beginPath();x.rect(125,350,830,400);x.clip();for(let i=0;i<92;i++){x.strokeStyle=i%3?'#355c8c25':'#ffffff55';x.lineWidth=1;x.beginPath();x.ellipse(538,557,80+i*7,30+i*3,.45,0,Math.PI*2);x.stroke()}x.restore();
 x.save();
 x.font=`700 202px ${sans}`;x.textAlign='center';x.textBaseline='middle';x.fillStyle='#314b97';
 x.fillText('AI手柄',540,550,740);
 x.restore();
 text('玩家，请入场。',123,857,72,'#223c62',sans,500);
 text(ticket?.token?'欢迎成为这一次的超级玩家':'邀请函样式预览 · 非有效凭证',125,911,24,'#6d82a0');
 fit(ticket?.name||'未来玩家',123,1054,104,820,'#19365d',sans,500);
 text('你的好奇心，就是入场装备。',125,1125,30,'#6d809b');line(125,1175,955,1175,'#99aec3');
 text('2026.12.11',125,1260,61,'#273f65',sans,600);text('周五 14:00—17:00',580,1255,33,'#273f65');
 text('北京市朝阳区万利中心A座101',125,1333,33,'#273f65');text('（铜领科创中心）',125,1382,33,'#273f65');
 x.setLineDash([7,9]);line(70,1450,1010,1450,'#8c9fb6');x.setLineDash([]);
 x.fillStyle='#223954';for(const px of [70,1010]){x.beginPath();x.arc(px,1450,20,0,Math.PI*2);x.fill()}
 text('专属玩家编号',125,1514,24,'#6d809b');text(ticket?.id||'PREVIEW',125,1586,47,'#273f65',sans,600);
 text('AI超级玩家 · 想象不到的手柄',125,1673,29,'#273f65');text('新奇体验日',125,1722,23,'#6d809b');
 text('带着问题来。带着新玩法回去。',225,1852,27,'#ccd9ed');
 }
 return c;
}
export async function saveArtwork(kind:'poster'|'invitation',ticket?:Ticket){const canvas=await renderArtwork(kind,ticket);return canvas.toDataURL('image/png')}
