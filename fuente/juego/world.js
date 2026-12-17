const TOUCH=(matchMedia("(pointer:coarse)").matches||"ontouchstart" in window)&&!/[?&]desk/.test(location.search);
const JOY={f:0,r:0,run:false};

/* =====================================================================
   MOTOR 3D · tienda-taller en primera persona
   ===================================================================== */
let G=null,modal=null,ver=1,UI=null,hand=null;
const TXC={};const tc=(k,f)=>TXC[k]||(TXC[k]=f());
if(!S.pend)S.pend=[];
const NM=Object.assign({},NAMES,{power:["Botón de encendido","Power button"],case:["Torre del cliente","Customer's tower"],monitor:["Monitor del banco de pruebas","Test-bench monitor"],tester:["Probador de fuentes ATX","ATX PSU tester"],stripsw:["Interruptor de la regleta","Power strip switch"],strap:["Pulsera antiestática","Anti-static wrist strap"],phone:["Teléfono del taller","Workshop phone"],vend:["Máquina de bebidas","Drinks machine"],bin:["Papelera","Bin"],litter:["Lata tirada","Dropped can"],book:["Manual del técnico","Technician's handbook"],radio:["Radio del taller","Workshop radio"],orderpc:["Ordenador de pedidos","Ordering computer"],shelf:["Estantería del almacén","Stock shelf"],pkg:["Paquete de TecnoPiezas Pro","TecnoPiezas Pro parcel"],panelSlot:["Lateral abierto de la torre","Open side of the tower"]});
const cv=document.getElementById("cv");
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;R.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fb4c8);
{const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=.45}
const cam=new THREE.PerspectiveCamera(70,1,0.02,80);cam.rotation.order="YXZ";scene.add(cam);
const handG=new THREE.Group();cam.add(handG);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const TAU=Math.PI*2;

/* ---------- texturas procedurales ---------- */
function ctex(w,h,fn,rx,ry){const c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry||rx)}return t}
const noise=(g,w,h,a,n)=>{for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?"0,0,0":"255,255,255"},${Math.random()*a})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};
const T={
 floor:ctex(256,256,(g,w,h)=>{g.fillStyle="#b9b4aa";g.fillRect(0,0,w,h);noise(g,w,h,.07,3000);g.strokeStyle="#8d877c";g.lineWidth=3;g.strokeRect(0,0,w,h)},10,8),
 wall:ctex(256,256,(g,w,h)=>{g.fillStyle="#e9e4da";g.fillRect(0,0,w,h);noise(g,w,h,.03,2500)},6,2),
 wood:ctex(512,128,(g,w,h)=>{g.fillStyle="#a8774a";g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(70,40,15,${Math.random()*.25})`;g.lineWidth=1+Math.random()*2;g.beginPath();const y=Math.random()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+Math.random()*10-5,w*.6,y+Math.random()*10-5,w,y+Math.random()*8-4);g.stroke()}},1,1),
 pcb:ctex(256,256,(g,w,h)=>{g.fillStyle="#1d2a24";g.fillRect(0,0,w,h);g.strokeStyle="#2f4a3c";g.lineWidth=1.3;for(let i=0;i<90;i++){g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<4;k++){Math.random()<.5?x+=Math.random()*40-20:y+=Math.random()*40-20;g.lineTo(x,y)}g.stroke()}g.fillStyle="#c9b36a";for(let i=0;i<120;i++)g.fillRect(Math.random()*w,Math.random()*h,2,2)}),
 fins:ctex(64,64,(g,w,h)=>{for(let y=0;y<h;y+=4){g.fillStyle="#c9ced6";g.fillRect(0,y,w,2);g.fillStyle="#5d636c";g.fillRect(0,y+2,w,2)}}),
 mesh:ctex(128,128,(g,w,h)=>{g.fillStyle="#15181c";g.fillRect(0,0,w,h);g.fillStyle="#2b3036";for(let y=0;y<h;y+=8)for(let x=(y/8%2)*4;x<w;x+=8){g.beginPath();g.arc(x,y,2.4,0,TAU);g.fill()}},2,4),
 vent:ctex(128,128,(g,w,h)=>{g.fillStyle="#2a2f36";g.fillRect(0,0,w,h);g.fillStyle="#111418";for(let y=10;y<h;y+=10)g.fillRect(14,y,w-28,4)}),
 dust:ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<2500;i++){g.fillStyle=`rgba(${150+Math.random()*40|0},${140+Math.random()*40|0},${125+Math.random()*30|0},${Math.random()*.7})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2)}}),
 card:ctex(128,128,(g,w,h)=>{g.fillStyle="#b88a55";g.fillRect(0,0,w,h);noise(g,w,h,.08,1500);g.fillStyle="#d8c49c";g.fillRect(0,h/2-8,w,16)}),
 street:ctex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#9cc4e8");gr.addColorStop(.55,"#d7e6f2");gr.addColorStop(.56,"#9aa1a8");gr.addColorStop(1,"#6f757b");g.fillStyle=gr;g.fillRect(0,0,w,h);for(let i=0;i<7;i++){g.fillStyle=["#c9b79c","#b8a48a","#d7c9b0","#a99a86"][i%4];const x=i*80-20,hh=60+((i*37)%50);g.fillRect(x,h*.55-hh,70,hh);g.fillStyle="#4d6f8c88";for(let r=0;r<3;r++)for(let c=0;c<3;c++)g.fillRect(x+8+c*20,h*.55-hh+10+r*18,12,10)}g.fillStyle="#2e7d32";for(let i=0;i<5;i++){g.beginPath();g.arc(50+i*110,h*.5,22,0,TAU);g.fill()}})
};
const label=(lines,bg,fg,w=256,h=128,fs=26)=>ctex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign="center";g.textBaseline="middle";lines.forEach((l,i)=>{g.font=`${i?"":"bold "}${i?fs*.62:fs}px Segoe UI,Arial`;g.fillText(l,w/2,h/2+(i-(lines.length-1)/2)*fs*1.05)})});

/* ---------- materiales ---------- */
const std=(c,r=.6,m=0,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const M={
 floor:std(0xffffff,.8,0,{map:T.floor}),wall:std(0xffffff,.95,0,{map:T.wall}),ceil:std(0xf3f3f0,.95),
 wood:std(0xffffff,.55,0,{map:T.wood}),white:std(0xf2f2ee,.5),dark:std(0x24282e,.55,.2),black:std(0x101214,.6,.1),
 steel:std(0x8a9099,.35,.85),alu:std(0xc8ced6,.3,.9),caseM:std(0x1c1f24,.45,.55),inner:std(0x2a2e34,.5,.6),
 pcb:std(0xffffff,.55,.1,{map:T.pcb}),gold:std(0xd4a84a,.3,1),copper:std(0xc27a43,.3,1),
 fins:std(0xffffff,.35,.8,{map:T.fins}),front:std(0xffffff,.6,.2,{map:T.mesh}),vent:std(0xffffff,.5,.4,{map:T.vent}),
 glass:std(0xcfe8ff,.05,0,{transparent:true,opacity:.18,depthWrite:false}),
 mat:std(0x3d6f8f,.85),rubber:std(0x151515,.9),card:std(0xffffff,.9,0,{map:T.card}),
 hot:new THREE.MeshBasicMaterial({visible:false}),
 ghost:new THREE.MeshBasicMaterial({color:0x4ade80,transparent:true,opacity:.35,depthWrite:false}),
 glow:new THREE.MeshBasicMaterial({color:0x5eead4,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}),
 beigeC:std(0xddd2b4,.55),panoC:std(0x15171a,.5,.5),eliteC:std(0x3b3f45,.38,.7),beigeB:std(0xd3c7a6,.5),glass:new THREE.MeshStandardMaterial({color:0x1a1f26,transparent:true,opacity:.26,roughness:.05,metalness:0,depthWrite:false}),
 glowE:new THREE.LineBasicMaterial({color:0x99f6e4,transparent:true,opacity:.9}),
 ghostBad:new THREE.MeshBasicMaterial({color:0xf87171,transparent:true,opacity:.35,depthWrite:false}),
 slotB:std(0x161616,.6),clip:std(0xe5e5e5,.5),red:std(0xc62828,.5),yellow:std(0xe7c33a,.5),green:std(0x2e7d32,.6),
 led:new THREE.MeshBasicMaterial({color:0x22c55e}),ledOff:std(0x1b3322,.4),ledR:new THREE.MeshBasicMaterial({color:0xef4444}),
 dust:std(0xffffff,1,0,{map:T.dust,transparent:true,depthWrite:false}),amber:std(0xf59e0b,.5,0,{emissive:0x7a4a00})
};
function box(w,h,d,mat,x=0,y=0,z=0,par,sh=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=sh;(par||scene).add(m);return m}
function cyl(r,h,mat,x,y,z,par,seg=20,rx=0,rz=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),mat);m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.castShadow=m.receiveShadow=true;(par||scene).add(m);return m}
const tag=(o,hs)=>{o.traverse(c=>{c.userData.hs=hs});return o};
const hbox=(w,h,d,x,y,z,par,hs)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M.hot);m.position.set(x,y,z);m.userData.hs=hs;par.add(m);return m};

/* ---------- sala ---------- */
const COL=[];// AABB xz para colisiones [x0,z0,x1,z1]
const W={x0:-5,x1:5,z0:-4,z1:4,h:3};
function room(){
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(10,8),M.floor);fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;fl.userData.surf="floor";fl.name="LM_floor";scene.add(fl);
 const ce=new THREE.Mesh(new THREE.PlaneGeometry(10,8),M.ceil);ce.rotation.x=Math.PI/2;ce.position.y=3;ce.name="LM_ceil";scene.add(ce);for(const [n,w,x,z,ry] of[["LM_wallB",10,0,-3.997,0],["LM_wallL",8,-4.997,0,Math.PI/2],["LM_wallR",8,4.997,0,-Math.PI/2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,3),M.wall);m.position.set(x,1.5,z);m.rotation.y=ry;m.name=n;m.receiveShadow=true;scene.add(m)}
 box(10,3,.1,M.wall,0,1.5,-4.05);box(.1,3,8,M.wall,-5.05,1.5,0);box(.1,3,8,M.wall,5.05,1.5,0);
 // fachada con escaparate y puerta
 box(1.5,3,.12,M.wall,-4.25,1.5,4.05);box(1,.8,.12,M.wall,-3,2.6,4.05);box(.7,3,.12,M.wall,-2.15,1.5,4.05);
 box(6,.7,.12,M.wall,1.2,.35,4.05);box(6,.4,.12,M.wall,1.2,2.8,4.05);box(.8,3,.12,M.wall,4.6,1.5,4.05);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(6,1.9),M.glass);gl.position.set(1.2,1.65,4.04);scene.add(gl);
 for(const x of[-1.8,0,2,4.2])box(.06,1.9,.1,M.dark,x,1.65,4.05);
 // puerta corredera de cristal
 door=new THREE.Group();door.position.set(-3,0,4.02);scene.add(door);
 const dg=new THREE.Mesh(new THREE.PlaneGeometry(.96,2.18),M.glass);dg.position.y=1.1;door.add(dg);box(.98,.05,.05,M.steel,0,2.18,0,door);box(.98,.05,.05,M.steel,0,.03,0,door);box(.03,.4,.04,M.steel,.4,1.05,-.03,door);
 // luces de techo
 for(const [x,z] of[[-2.5,-2],[2.5,-2],[-2.5,2],[2.5,2],[0,-3]]){const p=box(1.2,.04,.3,new THREE.MeshBasicMaterial({color:0xfffdf2}),x,2.98,z,scene,false)}
 scene.add(new THREE.HemisphereLight(0xfffaf0,0x5a5048,.62));for(const [x,z] of[[-2.5,-1.2],[2.6,.8]]){const il=new THREE.PointLight(0xfff4e2,3.2,7,1.6);il.position.set(x,2.7,z);scene.add(il)}
 const sun=new THREE.DirectionalLight(0xaab8ff,.55);sun.position.set(2.5,6,3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=-6;sc.right=6;sc.top=6;sc.bottom=-6;sc.far=20;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);
 const bl=new THREE.PointLight(0xfff0d8,6,6,1.6);bl.position.set(0,2.2,-3);scene.add(bl);
 const cl=new THREE.PointLight(0xfff6e8,4,7,1.6);cl.position.set(0,2.6,2);scene.add(cl);
 // rótulo y carteles educativos
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(2.2,.5),std(0xffffff,.5,0,{map:label(["SMR TECH","REPARACIÓN DE ORDENADORES"],"#111827","#fbbf24",1024,236,96)}));sign.position.set(0,2.6,-3.99);scene.add(sign);
 const p1=new THREE.Mesh(new THREE.PlaneGeometry(.7,.95),std(0xffffff,.8,0,{map:ctex(280,380,(g,w,h)=>{g.fillStyle="#fef3c7";g.fillRect(0,0,w,h);g.fillStyle="#b45309";g.font="bold 34px Arial";g.textAlign="center";g.fillText("⚡ ESD",w/2,60);g.fillStyle="#1f2937";g.font="20px Arial";["Usa SIEMPRE la","pulsera antiestática.","Sientes 3000 V,","pero 10-100 V","ya dañan un chip."].forEach((t,i)=>g.fillText(t,w/2,120+i*34));g.font="bold 20px Arial";g.fillText("¡Desenchufa antes!",w/2,330)})}));p1.position.set(-2.2,1.7,-3.99);scene.add(p1);
 const p2=new THREE.Mesh(new THREE.PlaneGeometry(.7,.95),std(0xffffff,.8,0,{map:ctex(280,380,(g,w,h)=>{g.fillStyle="#dcfce7";g.fillRect(0,0,w,h);g.fillStyle="#166534";g.font="bold 34px Arial";g.textAlign="center";g.fillText("♻ RAEE",w/2,60);g.fillStyle="#1f2937";g.font="20px Arial";["Las piezas averiadas","van al punto limpio.","Nunca a la basura.","Baterías hinchadas:","¡no perforar!"].forEach((t,i)=>g.fillText(t,w/2,120+i*34))})}));p2.position.set(2.2,1.7,-3.99);scene.add(p2);
 // planta
 prop("f_plant",4.4,0,3.4);COL.push([4.2,3.2,4.6,3.6]);
 prop("f_plant2",-4.55,0,3.45,.6);COL.push([-4.75,3.25,-4.35,3.65]);
 prop("f_plant",-4.6,0,-3.6,1.2);COL.push([-4.8,-3.8,-4.4,-3.4]);
 prop("f_bin",-2.15,0,1.25);hbox(.4,.6,.4,-2.15,.3,1.25,scene,"bin");COL.push([-2.33,1.07,-1.97,1.43]);
 prop("f_chair",3.7,0,2.3,-Math.PI/2);COL.push([3.45,2.05,3.95,2.55]);
 decor();
}
let door;
function prop(n,x,y,z,ry=0){const o=gm(n);if(!o)return null;o.position.set(x,y,z);o.rotation.y=ry;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});scene.add(o);return o}
function poster(w,h,x,y,z,ry,pw,ph,draw){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std(0xffffff,.8,0,{map:ctex(pw,ph,draw)}));p.position.set(x,y,z);p.rotation.y=ry;scene.add(p);const fr=new THREE.Mesh(new THREE.PlaneGeometry(w+.04,h+.04),std(0x1f2937,.5));fr.position.copy(p.position);fr.rotation.y=ry;fr.translateZ(-.003);scene.add(fr);return p}
const ccv=document.createElement("canvas");ccv.width=ccv.height=256;const ctt=new THREE.CanvasTexture(ccv);ctt.colorSpace=THREE.SRGBColorSpace;
function drawClock(){const d=new Date(),g=ccv.getContext("2d");g.clearRect(0,0,256,256);g.fillStyle="#fff";g.beginPath();g.arc(128,128,122,0,TAU);g.fill();g.lineWidth=10;g.strokeStyle="#1f2937";g.stroke();g.fillStyle="#1f2937";
 for(let i=0;i<60;i++){g.save();g.translate(128,128);g.rotate(i*TAU/60);g.fillRect(i%5?-1.5:-3.5,-112,i%5?3:7,i%15?(i%5?8:16):24);g.restore()}
 g.font="bold 17px Arial";g.textAlign="center";g.fillText("Hora de estudiar",128,88);
 const hd=(a,l,w,c)=>{g.save();g.translate(128,128);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-l,w,l+14);g.restore()};
 hd((d.getHours()%12+d.getMinutes()/60)*TAU/12,62,9,"#1f2937");hd(d.getMinutes()*TAU/60,94,6,"#1f2937");hd(d.getSeconds()*TAU/60,100,2,"#dc2626");
 g.fillStyle="#dc2626";g.beginPath();g.arc(128,128,7,0,TAU);g.fill();ctt.needsUpdate=true}
function decor(){
 drawClock();setInterval(drawClock,1000);
 const ck=new THREE.Mesh(new THREE.CircleGeometry(.17,40),new THREE.MeshStandardMaterial({map:ctt,roughness:.5}));ck.position.set(-3.4,2.2,-3.985);scene.add(ck);
 const rim=new THREE.Mesh(new THREE.TorusGeometry(.17,.013,8,40),std(0x1f2937,.4));rim.position.copy(ck.position);scene.add(rim);
 const H=(g,t,y,c,f)=>{g.fillStyle=c;g.font=f;g.textAlign="center";g.fillText(t,g.canvas.width/2,y)};
 // Anatomía de un PC (pared derecha)
 poster(.8,1.1,4.985,1.75,.9,-Math.PI/2,400,550,(g,w,h)=>{g.fillStyle="#0f172a";g.fillRect(0,0,w,h);H(g,"ANATOMÍA DE UN PC",44,"#fbbf24","bold 30px Arial");
  g.strokeStyle="#94a3b8";g.lineWidth=4;g.strokeRect(60,72,280,360);
  const B=(x,y,ww,hh,c,t)=>{g.fillStyle=c;g.fillRect(x,y,ww,hh);g.fillStyle="#fff";g.font="bold 15px Arial";g.textAlign="center";g.fillText(t,x+ww/2,y+hh/2+5)};
  B(80,88,180,170,"#14532d","");g.fillStyle="#fff";g.font="bold 15px Arial";g.textAlign="center";g.fillText("PLACA BASE",150,180);B(120,105,56,46,"#64748b","CPU");B(212,98,14,100,"#1d4ed8","");B(232,98,14,100,"#1d4ed8","");g.fillStyle="#fff";g.font="13px Arial";g.fillText("RAM",229,214);
  B(84,232,200,30,"#7c3aed","GRÁFICA (PCIe)");B(84,350,140,66,"#334155","FUENTE");B(244,366,80,40,"#b45309","SSD");
  g.fillStyle="#e2e8f0";g.font="15px Arial";g.textAlign="left";["Fuente: convierte 230 V en 12/5/3,3 V","RAM: memoria de trabajo (se borra)","SSD: guarda los datos"].forEach((t,i)=>g.fillText(t,34,470+i*24))});
 // Conectores (pared izquierda)
 poster(.75,1.0,-4.985,1.7,-.35,Math.PI/2,375,500,(g,w,h)=>{g.fillStyle="#f8fafc";g.fillRect(0,0,w,h);H(g,"CONECTORES",44,"#0f766e","bold 30px Arial");
  [["ATX 24 pines","placa base","#111827"],["EPS 4+4","procesador","#111827"],["PCIe 6+2","gráfica","#111827"],["SATA corriente","discos","#111827"],["SATA datos","discos (rojo)","#dc2626"],["Ventilador 4 pines","PWM","#111827"]].forEach(([a,b,c],i)=>{const y=85+i*66;g.fillStyle=c;for(let k=0;k<(i===0?12:i===4?2:4);k++)g.fillRect(30+k*9,y,7,i===4?12:22);g.fillStyle="#0f172a";g.font="bold 19px Arial";g.textAlign="left";g.fillText(a,150,y+12);g.fillStyle="#475569";g.font="16px Arial";g.fillText(b,150,y+32)});
  H(g,"¡Tira del conector, nunca del cable!",480,"#b91c1c","bold 17px Arial")});
 // Ofertas (pared izquierda)
 poster(.7,.95,-4.985,1.7,.75,Math.PI/2,350,475,(g,w,h)=>{g.fillStyle="#fef08a";g.fillRect(0,0,w,h);H(g,"OFERTAS",60,"#b91c1c","bold 46px Arial");
  [["Limpieza + pasta térmica","25 €"],["Ampliación RAM","desde 35 €"],["SSD 500 GB instalado","59 €"],["Diagnóstico","GRATIS*"]].forEach(([a,b],i)=>{H(g,a,130+i*80,"#1f2937","20px Arial");H(g,b,160+i*80,"#b91c1c","bold 28px Arial")});
  H(g,"*si reparamos el equipo",455,"#57534e","14px Arial")});
 // Horario (junto a la puerta, por dentro)
 poster(.55,.4,-4.25,1.6,3.985,Math.PI,330,240,(g,w,h)=>{g.fillStyle="#ffffff";g.fillRect(0,0,w,h);H(g,"HORARIO",42,"#0f172a","bold 30px Arial");
  ["Lunes a Domingo","0:00 – 23:59","¡Siempre abierto!"].forEach((t,i)=>H(g,t,100+i*46,"#334155",i===1?"bold 26px Arial":"19px Arial"))});
 // Aviso de seguridad (pared del fondo)
 poster(.5,.5,3.4,1.65,-3.985,0,300,300,(g,w,h)=>{g.fillStyle="#facc15";g.fillRect(0,0,w,h);g.fillStyle="#111";g.beginPath();g.moveTo(150,30);g.lineTo(270,230);g.lineTo(30,230);g.closePath();g.fill();g.fillStyle="#facc15";g.beginPath();g.moveTo(150,62);g.lineTo(242,215);g.lineTo(58,215);g.closePath();g.fill();
  g.fillStyle="#111";g.font="bold 90px Arial";g.textAlign="center";g.fillText("⚡",150,200);H(g,"NUNCA abras una fuente:",262,"#111","bold 19px Arial");H(g,"guarda carga aunque esté apagada",286,"#111","16px Arial")});
}

/* mostrador */
function counter(){
 prop("f_counter",0,0,1.5);box(3.7,.04,.68,M.wood,0,.98,1.5).userData.surf="counter";
 const f=new THREE.Mesh(new THREE.PlaneGeometry(2.0,.46),std(0xffffff,.6,0,{map:label(["SMR TECH","Diagnóstico · Reparación · Montaje"],"#0f172a","#5eead4",512,116,46)}));f.position.set(-.55,.55,1.816);scene.add(f);
 COL.push([-1.85,1.15,1.85,1.85]);
}
/* mesa de taller */
let monScr,monCv,monTex;
function bench(){
 box(3.2,.05,.8,M.wood,0,.875,-3.6).userData.surf="bench";
 prop("f_bench",0,0,-3.6);
 box(1.9,.004,.62,M.mat,-.15,.902,-3.55).userData.surf="bench";
 // panel perforado con herramientas
 box(3,1.1,.03,ctexMat(),0,1.75,-3.98);
 const tl=std(0xd97706,.5);for(let i=0;i<5;i++){if(i===2)continue;cyl(.012,.12,tl,-1.2+i*.12,1.7,-3.94,scene,8);cyl(.004,.1,M.steel,-1.2+i*.12,1.59,-3.94,scene,6)}
 {const g=toolM("screwdriver");g.position.set(-.96,1.65,-3.94);scene.add(g);tag(g,"tool:screwdriver");TOOLH.screwdriver=g;hbox(.05,.26,.05,0,0,0,g)}
 {const g=toolM("air");g.position.set(-1.06,.905,-3.78);scene.add(g);tag(g,"tool:air");TOOLH.air=g}
 {const g=toolM("alcohol");g.position.set(-.94,.905,-3.8);scene.add(g);tag(g,"tool:alcohol");TOOLH.alcohol=g;const c=box(.09,.004,.07,std(0xe0f2fe,.95),.08,.002,.02,g);c.rotation.y=.4}
 box(.2,.03,.02,M.red,.9,1.8,-3.94);box(.03,.18,.02,M.steel,.9,1.7,-3.94);
 // monitor del banco
 const mg=new THREE.Group();mg.position.set(1.05,.9,-3.72);scene.add(mg);
 box(.2,.015,.16,M.black,0,.008,0,mg);box(.04,.25,.03,M.black,0,.13,-.02,mg);box(.6,.36,.03,M.black,0,.42,0,mg);
 monCv=document.createElement("canvas");monCv.width=640;monCv.height=380;monTex=new THREE.CanvasTexture(monCv);monTex.colorSpace=THREE.SRGBColorSpace;
 monScr=new THREE.Mesh(new THREE.PlaneGeometry(.56,.32),new THREE.MeshBasicMaterial({map:monTex}));monScr.position.set(0,.42,.016);mg.add(monScr);tag(mg,"monitor");
 // probador de fuentes
 const tg=new THREE.Group();tg.position.set(1.42,.9,-3.35);tg.rotation.y=-.5;scene.add(tg);box(.1,.03,.16,std(0xf5f5f5,.5),0,.015,0,tg);box(.07,.002,.05,std(0x0f2a1a,.3),0,.031,-.03,tg);box(.06,.01,.02,M.black,0,.035,.05,tg);tag(tg,"tester");
 // pulsera
 const sg=new THREE.Group();sg.position.set(-1.25,.905,-3.32);scene.add(sg);const ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,8,24),std(0x1d4ed8,.6));ring.rotation.x=Math.PI/2;ring.position.y=.008;sg.add(ring);STRAPRING=ring;box(.03,.012,.06,M.steel,.08,.008,.02,sg);tag(sg,"strap");
 // teléfono
 const pg=new THREE.Group();pg.position.set(-1.38,.9,-3.68);pg.rotation.y=.3;scene.add(pg);{const m=gm("f_phone");if(m){pg.add(m);m.traverse(o=>{if(o.isMesh)o.castShadow=true})}else{box(.18,.05,.2,M.dark,0,.025,0,pg)}}tag(pg,"phone");hbox(.22,.1,.22,0,.05,0,pg,"phone");
 // flexo
 const spl=new THREE.SpotLight(0xfff3dd,4,3,.8,.7,1.5);spl.position.set(-.77,1.36,-3.63);spl.target.position.set(-.3,1.05,-3.45);scene.add(spl,spl.target);const fill=new THREE.PointLight(0xe8eeff,2.2,1.6,1.5);fill.position.set(-.45,1.35,-3.0);scene.add(fill);
 COL.push([-1.65,-4,1.65,-3.15]);
}
function ctexMat(){return std(0xffffff,.8,0,{map:ctex(512,192,(g,w,h)=>{g.fillStyle="#d6cfc0";g.fillRect(0,0,w,h);g.fillStyle="#a39a88";for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){g.beginPath();g.arc(x,y,2.5,0,TAU);g.fill()}})})}

/* estanterías del almacén */
const SHELF={x:4.55,lv:[.32,.78,1.24,1.7],z:[-2.7,-1.95,-1.2]};
const SLOTP={p450:[0,0],p650:[0,1],p850:[0,2],ssdS:[1,0],ssdN:[1,1],paste:[1,2],d4_8:[2,0],d4_16:[2,1],d5_8:[2,2]};
const shelfG=new THREE.Group();
function shelves(){
 prop("f_shelf",4.55,0,-1.95);

 SHELF.lv.forEach(y=>{const b=box(.55,.025,2.4,M.steel,SHELF.x,y-.012,-1.95);b.userData.surf="shelf";b.userData.hs="shelf"});
 Object.keys(SLOTP).forEach(k=>{const [l,i]=SLOTP[k];const t=new THREE.Mesh(new THREE.PlaneGeometry(.5,.06),std(0xffffff,.6,0,{map:label([L(PROD[k].n)],"#fff","#111",512,60,24)}));t.position.set(4.27,SHELF.lv[l]-.035,SHELF.z[i]);t.rotation.y=-Math.PI/2;scene.add(t)});
 scene.add(shelfG);COL.push([4.25,-3.25,5,-.65]);
}
/* mesa de pedidos */
let opScr;
function desk(){
 box(.8,.04,1.3,M.wood,-4.55,.75,-2).userData.surf="desk";for(const z of[-2.6,-1.4])box(.7,.73,.04,M.dark,-4.55,.365,z);
 const mg=new THREE.Group();mg.position.set(-4.75,.77,-2);mg.rotation.y=Math.PI/2;scene.add(mg);
 box(.2,.015,.16,M.black,0,.008,0,mg);box(.04,.25,.03,M.black,0,.13,-.02,mg);box(.6,.36,.03,M.black,0,.42,0,mg);
 opScr=new THREE.Mesh(new THREE.PlaneGeometry(.56,.32),new THREE.MeshBasicMaterial({map:ctex(640,366,(g,w,h)=>{g.fillStyle="#f4f6f8";g.fillRect(0,0,w,h);g.fillStyle="#0f766e";g.fillRect(0,0,w,64);g.fillStyle="#fff";g.font="bold 34px Arial";g.fillText("TecnoPiezas Pro",20,44);g.fillStyle="#334155";g.font="22px Arial";["RAM · Fuentes · SSD · Pasta","Envío urgente en 1 hora","Precios para talleres"].forEach((t,i)=>g.fillText(t,24,120+i*44));for(let i=0;i<4;i++){g.fillStyle="#cbd5e1";g.fillRect(380+(i%2)*120,100+(i>>1)*110,100,90)}})}));opScr.position.set(0,.42,.016);mg.add(opScr);
 box(.45,.02,.15,M.dark,.0,.01,.3,mg);tag(mg,"orderpc");
 // silla
 box(.45,.05,.45,M.dark,-3.95,.48,-2);box(.45,.5,.05,M.dark,-3.72,.75,-2).rotation.y=Math.PI/2;cyl(.03,.45,M.steel,-3.95,.23,-2);
 COL.push([-5,-2.7,-4.1,-1.3]);
}

/* ---------- piezas (modelos procedurales; se cambiarán por modelos de Blender) ---------- */
const BRAND={d4_8:0x1d4ed8,d4_16:0x111111,d5_8:0x6b7280};
function ramMP(it){const g=new THREE.Group();box(.133,.031,.0013,M.green,0,0,0,g);for(let i=0;i<8;i++)box(.011,.009,.0012,M.black,-.05+i*.0145,.003,.0012,g);box(.125,.004,.0016,M.gold,0,-.0135,0,g);
 if(it&&it.prod){const hs=std(BRAND[it.prod]||0x333333,.4,.6);box(.133,.03,.002,hs,0,.001,.0022,g);box(.133,.03,.002,hs,0,.001,-.0022,g);if(it.prod==="d4_16")box(.133,.004,.0045,M.red,0,.0145,0,g)}
 else if(it&&it.stk)box(.04,.018,.0003,M.yellow,.035,.004,.0014,g);
 return g}
function gpuMP(){const g=new THREE.Group();box(.24,.11,.002,M.green,0,0,.017,g);box(.235,.1,.03,std(0x2b2f36,.4,.5),0,.004,0,g);
 const fans=[];for(const x of[-.055,.06]){const f=new THREE.Group();f.position.set(x,.004,-.016);g.add(f);cyl(.043,.004,M.black,0,0,0,f,24,Math.PI/2);for(let b=0;b<7;b++){const bl=box(.038,.012,.002,std(0x15171a,.5),0,0,-.003,f);bl.geometry.translate(.019,0,0);bl.rotation.z=b*TAU/7}fans.push(f)}
 box(.002,.12,.02,M.steel,-.121,-.005,.01,g);box(.07,.008,.002,M.gold,-.05,-.058,.017,g);box(.02,.01,.012,M.black,.09,.057,.01,g);g.userData.fans=fans;return g}
function psuMP(it){const g=new THREE.Group();box(.15,.086,.14,std(0x16181b,.5,.4),0,0,0,g);
 const gr=new THREE.Mesh(new THREE.CircleGeometry(.055,32),std(0x0d0d0d,.4,.6,{map:T.mesh}));gr.rotation.x=Math.PI/2;gr.position.y=-.044;g.add(gr);
 const lb=new THREE.Mesh(new THREE.PlaneGeometry(.11,.06),std(0xffffff,.6,0,{map:tc("psu"+(it?it.watts:650),()=>label(["ATX POWER SUPPLY",(it?it.watts:650)+" W","AC 230V · +12V"],"#e5e7eb","#111",256,140,22))}));lb.position.set(.0762,0,0);lb.rotation.y=Math.PI/2;g.add(lb);
 const rr=new THREE.Mesh(new THREE.PlaneGeometry(.14,.08),std(0xffffff,.5,.4,{map:T.mesh}));rr.position.z=-.0705;rr.rotation.y=Math.PI;g.add(rr);
 box(.03,.02,.01,M.black,.05,0,-.072,g);return g}
function ssdMP(it){const g=new THREE.Group();box(.1,.007,.07,std(0x2d3036,.4,.6),0,0,0,g);const nv=it&&it.form==="m2";
 if(nv){g.clear();box(.08,.002,.022,M.green,0,0,0,g);for(let i=0;i<3;i++)box(.015,.0015,.012,M.black,-.02+i*.02,.0017,0,g);box(.004,.0022,.02,M.gold,.04,0,0,g);return g}
 const lb=new THREE.Mesh(new THREE.PlaneGeometry(.08,.05),std(0xffffff,.5,0,{map:tc("ssd",()=>label(["SSD 500 GB","SATA III 6 Gb/s"],"#111827","#e5e7eb",256,160,36))}));lb.rotation.x=-Math.PI/2;lb.position.y=.0036;g.add(lb);
 box(.004,.005,.04,M.black,.051,0,0,g);return g}
function coolerMP(c){const g=new THREE.Group();box(.11,.125,.05,M.fins,0,0,0,g);box(.008,.045,.045,M.copper,-.059,0,0,g);for(const y of[-.03,0,.03])cyl(.003,.1,M.copper,-.01,y,0,g,8,0,Math.PI/2);
 const f=new THREE.Group();f.position.z=.0375;g.add(f);box(.12,.12,.004,M.black,0,0,-.01,f);box(.12,.12,.004,M.black,0,0,.01,f);for(const[x,y]of[[-.056,-.056],[.056,-.056],[-.056,.056],[.056,.056]])box(.008,.008,.025,M.black,x,y,0,f);
 const bl=new THREE.Group();f.add(bl);cyl(.018,.02,M.black,0,0,0,bl,16,Math.PI/2);for(let b=0;b<7;b++){const m=box(.045,.016,.002,std(0x202326,.5),0,0,0,bl);m.geometry.translate(.024,0,0);m.rotation.z=b*TAU/7}
 g.userData.blades=bl;
 if(c&&c.dust){const d=new THREE.Mesh(new THREE.PlaneGeometry(.12,.12),M.dust);d.material=M.dust.clone();d.material.opacity=Math.min(1,.35*c.dust);d.position.z=.0505;f.add(d);const d2=new THREE.Mesh(new THREE.PlaneGeometry(.11,.125),d.material);d2.position.set(.0552,0,0);d2.rotation.y=Math.PI/2;g.add(d2)}
 return g}
function panelMP(){const g=new THREE.Group();box(.004,.46,.45,M.caseM,0,0,0,g);const v=new THREE.Mesh(new THREE.PlaneGeometry(.12,.3),M.vent);v.position.set(.0025,.02,-.1);v.rotation.y=Math.PI/2;g.add(v);return g}
/* ---------- modelos de Blender (GLB incrustado) ---------- */
let GM=null;
const gm=n=>{if(!GM)return null;const o=GM.getObjectByName(n);if(!o)return null;const c=o.clone(true);c.position.set(0,0,0);c.rotation.set(0,0,0);c.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.userData.shared=true}});return c};
const HSM={};
function ramM(it){const r=gm("ram");if(!r)return ramP(it);const g=new THREE.Group();g.add(r);
 if(it&&it.prod){const h=gm("ram_hs");const col=BRAND[it.prod]||0x333333;HSM[col]=HSM[col]||(()=>{let m0;h.traverse(m=>{if(m.isMesh&&!m0)m0=m.material});const m=m0.clone();m.color.setHex(col);return m})();h.traverse(m=>{if(m.isMesh)m.material=HSM[col]});g.add(h);if(it.prod==="d4_16")box(.133,.002,.0048,M.red,0,.0165,0,g)}
 else if(it&&it.stk)box(.04,.018,.0003,M.yellow,.035,.004,.0016,g);return g}
function gpuM(){const g=gm("gpu");if(!g)return gpuMP();g.userData.fans=[g.getObjectByName("gpu_fan1"),g.getObjectByName("gpu_fan2")];return g}
function psuM(it){const g=gm("psu");if(!g)return psuMP(it);const lb=new THREE.Mesh(new THREE.PlaneGeometry(.11,.06),std(0xffffff,.6,0,{map:tc("psu"+(it?it.watts:650),()=>label(["ATX POWER SUPPLY",(it?it.watts:650)+" W","AC 230V · +12V"],"#e5e7eb","#111",256,140,22))}));lb.position.set(.0762,0,0);lb.rotation.y=Math.PI/2;g.add(lb);return g}
function ssdM(it){const g=gm(it&&it.form==="m2"?"m2":"ssd");return g||ssdMP(it)}
function coolerM(c){const g=gm("cooler");if(!g)return coolerMP(c);g.userData.blades=g.getObjectByName("cooler_fan");
 if(c&&c.dust){const mt=M.dust.clone();mt.opacity=Math.min(1,.35*c.dust);const d=new THREE.Mesh(new THREE.PlaneGeometry(.118,.118),mt);d.position.z=.0505;g.add(d);const d2=new THREE.Mesh(new THREE.PlaneGeometry(.11,.125),mt);d2.position.set(.0555,0,0);d2.rotation.y=Math.PI/2;g.add(d2);const d3=new THREE.Mesh(new THREE.PlaneGeometry(.11,.05),mt);d3.position.set(.004,.064,0);d3.rotation.x=-Math.PI/2;g.add(d3)}return g}
const GLASST=t=>t==="gaming"||t==="pano"||t==="elite";
function panelM(){const t=G&&G.s.tower;const p=gm(t==="elite"?"panel_elite":GLASST(t)?"panel_glass":"panel")||panelMP();return tint(p,t)}
function tint(o,t){const C={retro:M.beigeC,pano:M.panoC,elite:M.eliteC}[t];if(t!=="office")o.traverse(m=>{if(!m.isMesh)return;const f=mt=>!mt?mt:C&&(mt.name==="case_steel"||(t==="retro"&&mt.name==="meshdots"))?C:mt.name==="glass"?M.glass:mt;m.material=Array.isArray(m.material)?m.material.map(f):f(m.material)});return o}
function cpuM(){return gm("cpu")||box(.0028,.0375,.0375,M.steel,0,0,0)}
function pasteTex(k){return tc("paste_"+k,()=>{const c=document.createElement("canvas");c.width=c.height=256;const x=c.getContext("2d");
 if(k==="dry"){x.fillStyle="#9b9888";x.fillRect(16,16,224,224);x.strokeStyle="rgba(60,58,50,.9)";x.lineWidth=2;for(let i=0;i<40;i++){x.beginPath();let px=16+Math.random()*224,py=16+Math.random()*224;x.moveTo(px,py);for(let j=0;j<4;j++){px+=Math.random()*40-20;py+=Math.random()*40-20;x.lineTo(px,py)}x.stroke()}}
 else if(k==="ok"){const gr=x.createRadialGradient(128,128,20,128,128,125);gr.addColorStop(0,"rgba(180,184,188,1)");gr.addColorStop(.8,"rgba(180,184,188,.85)");gr.addColorStop(1,"rgba(180,184,188,0)");x.fillStyle=gr;x.fillRect(0,0,256,256)}
 else{x.fillStyle="#c3c7cc";x.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2,r=100+Math.sin(a*5)*14+Math.sin(a*3+1)*10;x[i?"lineTo":"moveTo"](128+Math.cos(a)*r,128+Math.sin(a)*r)}x.fill();x.fillStyle="rgba(255,255,255,.35)";x.beginPath();x.ellipse(105,100,30,14,-.5,0,7);x.fill()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})}
function pasteMesh(k){if(k==="none")return null;
 if(k==="fresh"){const m=new THREE.Mesh(new THREE.SphereGeometry(.0042,16,10),std(0xc7ccd1,.35));m.scale.set(.45,1,1);return m}
 const sz=k==="much"?.05:k==="dry"?.031:.03;const m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz),new THREE.MeshStandardMaterial({map:pasteTex(k),transparent:true,roughness:k==="dry"?1:.35,metalness:0,depthWrite:false}));m.rotation.y=Math.PI/2;return m}
const PLUGN={c24:"p24",eps:"peps",pcie:"ppcie",sataP:"psatap",sataD:"psatad",fan:"pfan"};
const PLUGDIR={c24:[1,0,0],eps:[1,0,0],pcie:[1,0,0],fan:[1,0,0],sataP:[0,0,-1],sataD:[0,0,-1]};
const PLUGAT={};
function glowSpots(){const s=G.s,k=handKind(),o=[];
 if(k==="ram")["r1","r2","r3","r4"].forEach((r,i)=>{if(!s.slot[r])o.push({p:[-.083,.33,RZ[i]],s:[.012,.146,.0085]})});
 if(k==="gpu"&&!s.slot.gpu)o.push({p:[-.0865,.205,-.145],s:[.014,.014,.096]});
 if(k==="ssd"&&!s.slot.ssd)o.push({p:[.02,.012,.12],s:[.078,.012,.104]});
 if(k==="psu"&&!s.slot.psu)o.push({p:[-.01,.05,-.145],s:[.156,.092,.146]});
 if(k==="cooler"&&!s.cooler.mounted&&s.cpu.in&&s.cpu.lever==="closed")o.push({p:[-.0855,.36,-.11],s:[.004,.04,.04]});
 if(k==="cpu"&&!s.cpu.in&&s.cpu.lever==="open")o.push({p:[-.0886,.36,-.11],s:[.0012,.0385,.0385]});
 if(k==="panel"&&!s.panel)o.push({p:[.104,.23,0],s:[.004,.462,.452]});
 if(k==="cable"){const a=PLUGAT[hand.k];if(a)o.push({p:[a.on.x,a.on.y,a.on.z],s:[a.w+.006,a.h+.006,a.d+.006]})}
 return o}
function partM(it){return it.kind==="ram"?ramM(it):it.kind==="gpu"?gpuM():it.kind==="psu"?psuM(it):it.kind==="ssd"?ssdM(it):new THREE.Group()}
/* transformaciones de instalación dentro de la torre */
const RZ=[-.045,-.036,-.027,-.018];
const GPUQ=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0,0,1),V(1,0,0),V(0,1,0)));
function slotT(k){
 if(/^r\d$/.test(k))return{p:V(-.0725,.33,RZ[+k[1]-1]),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-Math.PI/2))};
 if(k==="gpu")return{p:V(-.034,.205,-.101),q:GPUQ};
 if(k==="psu")return{p:V(-.01,.05,-.145),q:new THREE.Quaternion()};
 if(k==="cpu")return{p:V(-.0884,.36,-.11),q:new THREE.Quaternion()};
 if(k==="ssd")return{p:V(.02,.012,.12),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/2,0))};
 if(k==="cooler")return{p:V(-.028,.36,-.11),q:new THREE.Quaternion()};
 if(k==="panelSlot")return{p:V(.105,.23,0),q:new THREE.Quaternion()};
}
const place=(o,t)=>{o.position.copy(t.p);o.quaternion.copy(t.q);return o};

/* ---------- la torre ---------- */
const pcRoot=new THREE.Group();scene.add(pcRoot);
const SPOT={bench:{p:V(-.45,.902,-3.52)},counter:{p:V(.75,1.0,1.5)}};
const ROT=[-Math.PI/2,Math.PI,0,Math.PI/2];// lateral, trasera, frontal, otro lateral
let spin=[];
/* ---------- regleta y cables exteriores del banco (en coordenadas del mundo) ---------- */
const STRIP=V(.3,.905,-3.86),MONB=V(1.05,1.0,-3.75);
let stripSw=null,STRAPRING=null;function strip(){const g=new THREE.Group();g.position.copy(STRIP);scene.add(g);const m=gm("f_strip");
 if(m){g.add(m);m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});stripSw=m.getObjectByName("st_rock");if(stripSw){stripSw.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.userData.lit=o.material.emissive.clone();o.userData.col=o.material.color.clone()}});tag(stripSw,"stripsw");hbox(.04,.03,.04,0,.004,0,stripSw,"stripsw")}}
 else{box(.34,.042,.065,std(0xf3f4f6,.5),0,.021,0,g);const sw=box(.03,.02,.04,M.red,.15,.05,0,g);stripSw=sw;tag(sw,"stripsw")}
 // enchufe del monitor siempre conectado (toma 4)
 cyl(.019,.03,M.black,.083,.055,0,g,16);tube([V(.083,.07,0),V(.083,.09,-.02),V(.12,.06,-.05),V(.2,.02,-.04)],.003,M.black,g);
 tube([V(-.17,.02,0),V(-.25,.02,-.02),V(-.3,0,-.05),V(-.32,-.3,-.06)],.004,M.black,g)}
function stripLook(){if(!stripSw)return;const on=STRIPON();stripSw.rotation.x=on?.18:-.18;stripSw.traverse(o=>{if(o.isMesh&&o.userData.lit){o.material.emissive.copy(on?o.userData.lit.clone().multiplyScalar(1.6):new THREE.Color(0));o.material.color.copy(on?o.userData.col:o.userData.col.clone().multiplyScalar(.3))}})}
const extG=new THREE.Group();scene.add(extG);let extSig="";
function extCables(){const s=G&&G.s;const on=G&&G.pcAt==="bench";const sig=on?[s.plugged,s.video,!!s.slot.gpu,G.rot,pcRoot.rotation.y.toFixed(2),pcRoot.position.x.toFixed(3)].join():"";if(sig===extSig)return;extSig=sig;disposeKids(extG);if(!on)return;
 pcRoot.updateMatrixWorld(true);const bd=pcRoot.userData.body||pcRoot;const w=v=>bd.localToWorld(v.clone());const Y=.917;const lay=(a,b,r)=>{const o=[];for(let i=1;i<6;i++){const t=i/6;o.push(V(a.x+(b.x-a.x)*t,Y+r,a.z+(b.z-a.z)*t+Math.sin(t*Math.PI)*.05))}return o};
 const sock=V(STRIP.x-.049,STRIP.y+.07,STRIP.z);
 if(s.plugged){const a=w(V(.04,.05,-.264)),b=w(V(.04,.05,-.33));const f=V(b.x,Y+.004,b.z),g2=V(sock.x,Y+.004,sock.z+.07);tube([a,b,V(b.x,Y+.03,b.z),f,...lay(f,g2,.004),g2,V(sock.x,Y+.03,sock.z+.04),sock],.004,M.black,extG);const sp=cyl(.019,.03,M.black,sock.x,STRIP.y+.055,sock.z,extG,16)}
 else{const e=V(sock.x-.2,Y+.004,sock.z+.22),g2=V(sock.x,Y+.004,sock.z+.07);cyl(.019,.03,M.black,sock.x,STRIP.y+.055,sock.z,extG,16);tube([sock,V(sock.x,Y+.03,sock.z+.04),g2,...lay(g2,e,.004),e],.004,M.black,extG);const pl=gm("piec")||box(.026,.02,.04,M.black,0,0,0);pl.position.copy(e).add(V(.012,.006,.012));pl.rotation.set(Math.PI/2,0,.8);extG.add(pl)}
 const v=pcRoot.userData.vid;if(!v){const e=V(MONB.x-.18,Y+.006,MONB.z+.16),g2=V(MONB.x,Y+.003,MONB.z+.03);tube([MONB,g2,...lay(g2,e,.003),e],.003,M.black,extG);const hp=gm("phdmi")||box(.022,.011,.03,M.black,0,0,0);hp.position.copy(e);hp.rotation.set(0,.9,0);extG.add(hp)}
 if(v){const a=w(v),b=w(v.clone().add(V(0,0,-.07)));const f=V(b.x,Y+.003,b.z),g2=V(MONB.x,Y+.003,MONB.z+.03);tube([a,b,V(b.x,Y+.03,b.z),f,...lay(f,g2,.003),g2,MONB],.003,M.black,extG)}}
/* ---------- herramientas ---------- */
const TOOLH={};
function toolM(k){const g=new THREE.Group();
 if(k==="screwdriver"){cyl(.012,.12,std(0xd97706,.5),0,.05,0,g,10);cyl(.004,.1,M.steel,0,-.06,0,g,8);cyl(.0045,.012,M.steel,0,-.115,0,g,4)}
 else if(k==="air"){cyl(.032,.2,std(0x2563eb,.4,.3),0,.1,0,g,18);cyl(.028,.02,M.steel,0,.21,0,g,16);box(.02,.03,.04,M.black,0,.235,.01,g);cyl(.002,.12,std(0xdc2626,.5),0,.24,.09,g,6,Math.PI/2)}
 else if(k==="alcohol"){cyl(.028,.15,std(0xf8fafc,.35),0,.075,0,g,16);cyl(.012,.03,std(0x1d4ed8,.4),0,.165,0,g,12);const lb=new THREE.Mesh(new THREE.PlaneGeometry(.05,.07),std(0xffffff,.6,0,{map:tc("alc",()=>label(["ALCOHOL","ISOPROPÍLICO","99,9 %"],"#1d4ed8","#fff",256,320,40))}));lb.position.set(0,.07,.0285);g.add(lb)}
 else if(k==="paste"){cyl(.006,.07,std(0x9ca3af,.4,.5),0,0,0,g,12);cyl(.003,.015,std(0x9ca3af,.4,.5),0,.042,0,g,8);cyl(.009,.004,M.black,0,-.035,0,g,12)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function tube(pts,r,mat,par){const c=new THREE.CatmullRomCurve3(pts);const m=new THREE.Mesh(new THREE.TubeGeometry(c,24,r,6),mat);m.castShadow=true;par.add(m);return m}
function disposeKids(g){while(g.children.length){const c=g.children.pop();c.traverse(o=>{if(o.geometry&&!o.userData.shared)o.geometry.dispose()})}}
function buildPC(){
 disposeKids(pcRoot);spin=[];pcRoot.userData.vid=null;if(!G||G.pcAt==="none")return;
 const s=G.s,live=G.pcAt==="bench";let g=pcRoot;pcRoot.userData.body=null;
 const H=(o,k)=>{if(live)tag(o,k);else tag(o,"case");return o};
 if(s.tower==="elite"){const o=new THREE.Group();o.position.set(0,ELIFT,EPIV);o.rotation.x=-ETH;const i=new THREE.Group();i.position.z=-EPIV;o.add(i);pcRoot.add(o);g=i;pcRoot.userData.body=i;const st=gm("elite_stand");if(st){tint(st,"elite");pcRoot.add(st);H(st,"case")}}
 // chasis (modelo de Blender si está cargado)
 const ch=gm("chassis");
 const TV=s.tower||"office",fm=gm("front_"+TV);if(fm){tint(fm,TV);g.add(fm);H(fm,"case");["fg_fan0","fg_fan1","fp_fan0","fp_fan1","fe_fan0","fe_fan1","fe_fan2","fe_tfan0","fe_tfan1"].forEach(n=>{const f=fm.getObjectByName(n);if(f)spin.push([f,()=>s.on,.5])})}
 if(ch){g.add(ch);H(ch,"case");const cf=ch.getObjectByName("case_fan");if(cf)spin.push([cf,()=>s.on,.5])}
 else{H(box(.21,.006,.45,M.caseM,0,.003,0,g),"case");H(box(.21,.006,.45,M.caseM,0,.457,0,g),"case");H(box(.006,.46,.45,M.caseM,-.102,.23,0,g),"case");H(box(.21,.46,.02,M.front,0,.23,.215,g),"case");H(box(.21,.46,.004,M.inner,0,.23,-.223,g),"case")}
 const BP={pano:[-.035,.4635,.17,1],elite:[0,.5345,.232,1]}[TV]||[0,.425,.2285,0];
 const pb=cyl(.012,.006,{office:M.steel,gaming:M.black,retro:M.beigeB}[TV]||M.black,BP[0],BP[1],BP[2],g,20,BP[3]?0:Math.PI/2);H(pb,"power");H(BP[3]?hbox(.04,.02,.04,BP[0],BP[1],BP[2],g):hbox(.05,.04,.02,BP[0],BP[1],BP[2]+.0015,g),"power");
 const led=new THREE.Mesh(new THREE.SphereGeometry(.0025,8,6),s.on?M.led:M.ledOff);led.position.set(BP[0]+.025,BP[1]+(BP[3]?.001:0),BP[2]-(BP[3]?0:.0025));g.add(led);
 // tapas de las ranuras traseras
 for(let i=0;i<7;i++){if(s.slot.gpu&&(i===4||i===5))continue;box(.09,.016,.002,M.steel,-.015,.11+i*.02,-.2255,g)}
 if(s.slot.gpu){const sc=s.gpuScrew?cyl(.005,.004,M.steel,.042,.2145,-.2275,g,10,Math.PI/2):cyl(.0025,.002,M.black,.042,.2145,-.2255,g,10,Math.PI/2);H(sc,"gpuScrew");H(hbox(.022,.022,.01,.042,.2145,-.229,g),"gpuScrew")}
 // tornillos de la tapa
 [.43,.03].forEach((y,i)=>{const t=s.ts[i]?cyl(.006,.008,M.steel,.098,y,-.229,g,12,Math.PI/2):cyl(.0025,.002,M.black,.098,y,-.2255,g,8,Math.PI/2);H(t,"ts"+i);H(hbox(.025,.025,.014,.098,y,-.229,g),"ts"+i)});
 // fuente
 if(s.slot.psu){const p=place(psuM(s.slot.psu),slotT("psu"));g.add(p);H(p,"psu");
  if(s.psuScrews)for(const[x,y]of[[-.091,.01],[.071,.01],[-.091,.09],[.071,.09]])cyl(.004,.004,M.steel,x,y,-.226,g,10,Math.PI/2);
  H(hbox(.17,.095,.01,-.01,.05,-.226,g),"psuScrews");
  H(hbox(.05,.04,.03,.04,.05,-.234,g),"cord");
  if(s.plugged){const pl=gm("piec")||box(.026,.02,.04,M.black,0,0,0);pl.position.set(.04,.05,-.244);g.add(pl);H(pl,"cord")}}
 // cable HDMI del monitor
 if(s.video&&live!==false){const vg=s.video==="gpu"&&s.slot.gpu,x=vg?-.004:-.075,y=vg?.2145:.30;const hp=gm("phdmi")||box(.022,.011,.03,M.black,0,0,0);hp.position.set(x,y,-.2435);g.add(hp);H(hp,"video");H(hbox(.03,.02,.035,x,y,-.2435,g),"video");g.userData.vid=V(x,y,-.259)}
 else{g.userData.vid=null;if(G.pcAt==="bench"){H(hbox(.03,.02,.03,-.075,.30,-.2435,g),"vport:board");if(s.slot.gpu)H(hbox(.03,.02,.03,-.004,.2145,-.2435,g),"vport:gpu")}}
 // placa base
 const mb=gm("mobo");if(mb)g.add(mb);else{box(.002,.305,.244,M.pcb,-.092,.285,-.078,g);for(let i=0;i<4;i++)box(.008,.14,.006,M.slotB,-.087,.33,RZ[i],g)}
 for(let i=0;i<4;i++){const op=s.clip["r"+(i+1)]==="open";for(const yy of[.401,.259]){const c=box(.006,.008,.0066,M.clip,-.085,yy,RZ[i],g);c.rotation.z=op?(yy>.3?-.6:.6):0}}
 // RAM
 ["r1","r2","r3","r4"].forEach((k,i)=>{const it=s.slot[k];if(it){const m=place(ramM(it),slotT(k));g.add(m);H(m,k)}H(hbox(.04,.15,.0085,-.07,.33,RZ[i],g),k)});
 // CPU y disipador
 if(s.cooler.mounted){const c=place(coolerM(s.cooler),slotT("cooler"));g.add(c);H(c,"cooler");if(c.userData.blades)spin.push([c.userData.blades,()=>s.on&&s.conn.fan==="on",s.cooler.dust?.9:.45])}
 {const u=s.cpu,sk=gm("sock");const SX=-.091;
  if(sk){sk.position.set(SX,.36,-.11);const pl=sk.getObjectByName("sock_plate"),lv=sk.getObjectByName("sock_lever");if(pl)pl.rotation.y=u.lever==="open"?-1.9:u.lever==="unhooked"?-.07:0;if(lv)lv.rotation.y=u.lever==="open"?2.2:u.lever==="unhooked"?.4:0;g.add(sk)}
  if(u.in){const cp=cpuM();cp.position.set(SX+.0026,.36,-.11);if(u.seat!=="ok"){cp.rotation.x=.13;cp.rotation.y=.06;cp.position.x+=.0012;cp.position.z+=.002}g.add(cp);
   if(!s.cooler.mounted){const pm=pasteMesh(s.cooler.paste);if(pm){pm.position.set(SX+.0049,.36,-.11);if(u.seat!=="ok")pm.rotation.x+=.13;g.add(pm)}}}
  if(!s.cooler.mounted){if(u.in)H(hbox(.008,.04,.04,SX+.004,.36,-.11,g),"cpu");H(hbox(.006,.062,.062,SX+.002,.36,-.11,g),"socket")}}
 // gráfica
 if(s.slot.gpu){const m=place(gpuM(),slotT("gpu"));g.add(m);H(m,"gpu");const pw=s.slot.gpu.needsPower&&s.conn.pcie==="on";m.userData.fans.forEach(f=>f&&spin.push([f,()=>s.on&&pw,.6]));
  const lt=box(.012,.006,.008,s.gpuLatch==="open"?M.yellow:M.clip,-.084,.212,-.098,g);H(lt,"gpu");if(s.on&&s.slot.gpu.needsPower&&s.conn.pcie!=="on"){const l=new THREE.Mesh(new THREE.SphereGeometry(.003,8,6),M.ledR);l.position.set(.03,.2,-.03);g.add(l)}}
 else if(live&&hand&&handKind()==="gpu")H(hbox(.12,.04,.24,-.034,.205,-.101,g),"gpu");
 // SSD
 if(s.slot.ssd){const m=place(ssdM(s.slot.ssd),slotT("ssd"));g.add(m);H(m,"ssd");if(s.ssdScrews)for(const z of[.085,.155])for(const x of[-.016,.056])cyl(.003,.003,M.steel,x,.017,z,g,8)}
 else if(live&&hand&&handKind()==="ssd")H(hbox(.08,.03,.11,.02,.015,.12,g),"ssd");
 // conectores y cables
 const P0=V(.02,.078,-.05);
 const plug=(k,on,off,w,h,d,mat,path,r)=>{const st=s.conn[k];if(st==="none")return;PLUGAT[k]={on,w,h,d};
  if(hand&&hand.t==="cable"&&hand.k===k){if(live)H(hbox(w+.012,h+.012,d+.012,on.x,on.y,on.z,g),"hdr:"+k);if(live&&s.tower==="elite"&&PSUC.includes(k)&&!(s.routed&&s.routed[k]))GROMY.forEach((y,i)=>H(hbox(.02,.06,.03,-.093,y,.06,g),"grom:"+i));return}
  const at=st==="on"?on:st==="loose"?on.clone().add(V(PLUGDIR[k][0]*.006,0,PLUGDIR[k][2]*.006)):off;
  const p=gm(PLUGN[k])||box(w,h,d,mat,0,0,0);p.position.copy(at);g.add(p);H(p,k);H(hbox(Math.max(w,.02)+.008,Math.max(h,.02)+.006,Math.max(d,.02)+.008,at.x,at.y,at.z,g),k);
  if(st==="loose")box(w+.002,.002,d+.002,M.amber,at.x,at.y-h/2-.001,at.z,g);
  if(path){let pp=[...path(at)];if(s.tower==="elite"&&PSUC.includes(k)&&s.routed&&s.routed[k]){const yg=GROMY[GROM[k]];pp=[P0,V(-.07,.07,-.12),V(-.113,.08,-.09),V(-.114,yg-.02,0),V(-.104,yg,.06),V(-.086,yg,.066),pp[pp.length-1]]}H(tube(pp,r,mat===M.red?M.red:M.black,g),k)}};
 if(s.slot.psu){
  plug("c24",V(-.0705,.30,.036),V(.03,.20,.1),.022,.054,.014,M.black,a=>[P0,V(.03,.13,.0),V(.0,.27,.07),V(a.x+.02,a.y,a.z)],.007);
  plug("eps",V(-.074,.425,-.175),V(.02,.36,-.19),.016,.0105,.021,M.black,a=>[P0,V(.06,.2,-.2),V(.02,.44,-.2),V(a.x+.016,a.y,a.z)],.004);
  if(s.slot.gpu&&s.slot.gpu.needsPower)plug("pcie",V(.0357,.2145,-.011),V(.07,.26,.04),.014,.0095,.021,M.black,a=>[P0,V(.07,.13,-.03),V(a.x+.015,a.y+.005,a.z)],.004);
  if(s.slot.ssd)plug("sataP",V(.028,.0115,.059),V(.01,.04,.01),.0135,.0055,.011,M.black,a=>[P0,V(.03,.06,0),V(a.x,a.y+.004,a.z-.014)],.003)}
 if(s.slot.ssd)plug("sataD",V(.008,.0115,.059),V(.0,.05,.01),.0085,.0045,.011,M.red,a=>[V(-.084,.16,.034),V(-.03,.1,.05),V(a.x,a.y+.004,a.z-.008)],.002);
 if(s.cooler.mounted||s.conn.fan!=="on")plug("fan",V(-.0828,.43,-.06),V(-.04,.40,-.06),.0045,.0045,.011,M.black,a=>[V(-.03,.37,-.075),V(-.05,.42,-.07),V(a.x+.006,a.y,a.z)],.0015);
 // brillo en los huecos donde encaja lo que llevas en la mano
 if(live&&hand)for(const sp of glowSpots()){const bg=new THREE.BoxGeometry(...sp.s.map(v=>v+.004));const gm_=new THREE.Mesh(bg,M.glow);gm_.position.set(...sp.p);gm_.renderOrder=3;gm_.raycast=()=>{};g.add(gm_);const ed=new THREE.LineSegments(new THREE.EdgesGeometry(bg),M.glowE);ed.position.copy(gm_.position);ed.renderOrder=4;ed.raycast=()=>{};g.add(ed)}
 // tapa lateral
 if(s.panel){const p=place(panelM(),slotT("panelSlot"));g.add(p);H(p,"panel")}
 if(ch&&(TV==="retro"||TV==="pano"||TV==="elite"))tint(ch,TV);
 if(!s.panel&&hand&&hand.t==="panel")H(hbox(.02,.46,.45,.11,.23,0,g),"panelSlot");
 pcRoot.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
}

/* ---------- objetos sueltos (piezas en la mesa, tapa, disipador) ---------- */
const looseG=new THREE.Group();scene.add(looseG);
const LAY={cpu:[0,0,Math.PI/2],ram:[-Math.PI/2,0,0],gpu:[Math.PI/2,0,0],psu:[0,0,0],ssd:[0,0,0],panel:[0,0,Math.PI/2],cooler:[0,0,0]};
const LIFT={cpu:.0009,ram:.001,gpu:.02,psu:.043,ssd:.004,panel:.002,cooler:.063};
function looseList(){if(!G)return[];const s=G.s,o=s.bench.filter(i=>!(hand&&hand.t==="item"&&hand.id===i.id)).map(i=>({key:i.id,kind:i.kind,it:i}));if(!s.panel&&!(hand&&hand.t==="panel"))o.push({key:"panel",kind:"panel"});if(!s.cooler.mounted&&!(hand&&hand.t==="cooler"))o.push({key:"cooler",kind:"cooler"});if(!s.cpu.in&&!(hand&&hand.t==="cpu"))o.push({key:"cpu",kind:"cpu"});return o}
function freeSpot(){const n=Object.keys(G.loose).length;return V(.15+(n%4)*.22,.904,-3.35-((n/4|0)%2)*.22)}
function buildLoose(){disposeKids(looseG);for(const o of looseList()){if(!G.loose[o.key])G.loose[o.key]={p:freeSpot(),ry:Math.random()*.4-.2};const L0=G.loose[o.key];const m=o.kind==="panel"?panelM():o.kind==="cooler"?coolerM(G.s.cooler):o.kind==="cpu"?cpuM():partM(o.it);const w=new THREE.Group();w.add(m);m.rotation.set(...LAY[o.kind]);w.position.copy(L0.p).add(V(0,LIFT[o.kind],0));w.rotation.y=L0.ry;tag(w,"obj:"+o.key);w.traverse(c=>{if(c.isMesh)c.castShadow=true});looseG.add(w)}}

/* ---------- almacén y paquetes ---------- */
const PBOX={ram:[.16,.04,.06],psu:[.2,.11,.17],ssd:[.13,.03,.1],paste:[.05,.03,.12]};
function buildShelf(){disposeKids(shelfG);for(const k of Object.keys(SLOTP)){const n=Math.min(k==="paste"?Math.ceil((S.stock[k]||0)/5):S.stock[k]||0,4);const [l,i]=SLOTP[k];const d=PBOX[PROD[k].kind];const col=PROD[k].kind==="ram"?BRAND[k]:PROD[k].kind==="psu"?0x1f2937:PROD[k].kind==="ssd"?(k==="ssdN"?0x1e3a8a:0x111827):0xe5e7eb;
 const lab=label([L(PROD[k].n).split(" ").slice(0,3).join(" ")],"#"+col.toString(16).padStart(6,"0"),"#fff",256,64,22);
 for(let j=0;j<n;j++){const mats=[std(col,.6),std(0xffffff,.6,0,{map:lab}),std(col,.6),std(col,.6),std(col,.6),std(col,.6)];const b=new THREE.Mesh(new THREE.BoxGeometry(d[2],d[1],d[0]),mats);b.position.set(SHELF.x-.15+j*.0,SHELF.lv[l]+d[1]/2+j*d[1],SHELF.z[i]);b.castShadow=true;b.userData.hs="box:"+k;shelfG.add(b)}}}
const pkgG=new THREE.Group();scene.add(pkgG);
function buildPkgs(){disposeKids(pkgG);S.pend.forEach((p,i)=>{if(!p.dl)return;const b=new THREE.Mesh(new THREE.BoxGeometry(.4,.28,.32),M.card);b.position.copy(pkgSpot(i));b.rotation.y=i*.3;b.castShadow=true;b.userData.hs="pkg:"+i;pkgG.add(b)})}

/* ---------- clientes ---------- */
function personM(w){const id=G&&G.c&&G.c.id;const o=id&&gm("person_"+id);if(!o)return personOld(w);o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.userData.hs="cust"}});const q=n=>o.getObjectByName("p_"+id+"_"+n);o.userData={lL:q("legL"),lR:q("legR"),aL:q("armL"),aR:q("armR"),kL:q("legL_knee"),kR:q("legR_knee"),eL:q("armL_elb"),eR:q("armR_elb"),hd:q("headP")};["eL","eR"].forEach(k=>{const j=o.userData[k];if(j)j.rotation.order="YXZ"});return o}
function personOld(w){const g=new THREE.Group();const sk=std(w.skin,.7),sh=std(w.shirt,.8),pa=std(0x2b3440,.8),ha=std(w.hair,.9),so=std(0x151515,.6);
 const leg=x=>{const l=new THREE.Group();l.position.set(x,.92,0);box(.14,.86,.15,pa,0,-.44,0,l);box(.15,.08,.26,so,0,-.88,.05,l);g.add(l);return l};
 const arm=x=>{const a=new THREE.Group();a.position.set(x,1.5,0);box(.11,.58,.12,sh,0,-.27,0,a);const hd=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),sk);hd.position.y=-.6;a.add(hd);g.add(a);return a};
 const lL=leg(-.1),lR=leg(.1),aL=arm(-.29),aR=arm(.29);
 box(.46,.62,.25,sh,0,1.23,0,g);cyl(.05,.08,sk,0,1.58,0,g,10);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(.125,20,16),sk);hd.scale.set(1,1.12,1);hd.position.y=1.74;g.add(hd);
 const hr=new THREE.Mesh(new THREE.SphereGeometry(.132,20,12,0,TAU,0,Math.PI/1.9),std(w.hair,.9));hr.position.set(0,1.765,-.012);g.add(hr);
 for(const x of[-.045,.045]){const e=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),M.black);e.position.set(x,1.76,.112);g.add(e)}
 const mo=box(.05,.008,.01,std(0x7a3b30,.6),0,1.68,.115,g);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.userData.hs="cust"}});g.userData={lL,lR,aL,aR};return g}
let cust=null;// {o,path,i,done,cb,t}
const IN=[V(-12,0,5.7),V(-3.6,0,5.5),V(-3,0,4.7),V(-3,0,3.4),V(-1,0,2.5),V(0,0,2.25)];
function walk(path,cb){if(!cust)return;cust.path=path;cust.i=0;cust.cb=cb}
function custEnter(w,cb){if(cust)scene.remove(cust.o);const o=personM(w);o.position.copy(IN[0]);scene.add(o);cust={o,t:0};ding();walk(IN.slice(1),cb)}
function custLeave(cb){if(!cust)return;cust.react=null;cust.at=false;walk([V(-1,0,2.6),V(-3,0,3.4),V(-3,0,4.8),V(-2.2,0,5.7),V(12.5,0,5.9)],()=>{scene.remove(cust.o);cust=null;cb&&cb()})}

/* ---------- jugador ---------- */
const P={p:V(0,1.62,.2),yaw:Math.PI,pitch:-.1,v:V()};
const keys={};let locked=false,dragMode=false,zoom=false;
function collide(p){const r=.3,inD=p.x>DOORX[0]+.12&&p.x<DOORX[1]-.12;
 if(Math.abs(p.z-FZ)<r&&p.x>DOORX[0]-.2&&p.x<DOORX[1]+.2)p.x=Math.max(DOORX[0]+.13,Math.min(DOORX[1]-.13,p.x));
 if(p.z<FZ){p.x=Math.max(W.x0+r,Math.min(W.x1-r,p.x));p.z=Math.max(W.z0+r,p.z);if(!inD)p.z=Math.min(FZ-.06-r,p.z)}
 else{p.x=Math.max(OUT.x0,Math.min(OUT.x1,p.x));p.z=Math.min(OUT.z1,p.z);if(!inD)p.z=Math.max(FZ+.07+r,p.z)}
 for(const b of COL){const cx=Math.max(b[0],Math.min(b[2],p.x)),cz=Math.max(b[1],Math.min(b[3],p.z));const dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);if(d<r){if(d>1e-4){p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{p.z=b[3]+r}}}}

/* ---------- sonido ---------- */
let AC=null;const au=()=>{try{AC=AC||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}return AC};
function tone(f,d,type="square",v=.06,t0=0){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,a.currentTime+t0);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+t0+d);o.connect(g).connect(a.destination);o.start(a.currentTime+t0);o.stop(a.currentTime+t0+d+.02)}
const sfx={ok:()=>{tone(1400,.04,"square",.05);tone(900,.05,"square",.04,.04)},ko:()=>{tone(140,.25,"sawtooth",.07)},info:()=>tone(600,.04,"triangle",.05),pick:()=>tone(500,.06,"triangle",.06),drop:()=>tone(220,.08,"triangle",.07)};
function ding(){tone(1320,.5,"sine",.08);tone(990,.7,"sine",.08,.25)}
function beeps(n,long){for(let i=0;i<n;i++)tone(880,long?.5:.18,"square",.05,i*(long?.7:.32))}
