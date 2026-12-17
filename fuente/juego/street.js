
/* ===================== CALLE CYBERPUNK + MENSAJERO ===================== */
const OUT={x0:-13.2,x1:13.2,z0:4.12,z1:12.6};const DOORX=[-3.42,-2.58],FZ=4.05;
let rainL=null,rainV=null,rainN=0,cars=[],holo=null,holoT=0,ambG=null,courier=null,thrown=[];
const glowM=(c,o=1)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.6),transparent:o<1,opacity:o,toneMapped:false,fog:true});
const addM=(c,o=.5)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
function neonTex(lines,col,w=512,h=160,font="bold 92px Arial",bg=null){return ctex(w,h,(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.textAlign="center";g.textBaseline="middle";const n=lines.length;lines.forEach((t,i)=>{const y=H*(i+.5)/n;g.font=i?font.replace(/\d+px/,m=>(parseInt(m)*.45|0)+"px"):font;for(const [b,a] of[[28,col],[12,col],[0,"#ffffff"]]){g.shadowColor=col;g.shadowBlur=b;g.fillStyle=b?col:"#fff";g.globalAlpha=b?.9:1;g.fillText(t,W/2,y)}})})}
function neon(lines,col,w,h,x,y,z,ry=0,par=scene,tw=512,th=160,font){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:neonTex(lines,col,tw,th,font),color:new THREE.Color(2.4,2.4,2.4),transparent:true,toneMapped:false,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=ry;par.add(m);return m}
function winTex(seed){let s=seed;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;return ctex(256,256,(g,w,h)=>{g.fillStyle="#0b0b12";g.fillRect(0,0,w,h);const pal=["#ffd9a0","#ffc070","#8feaff","#ff7ad9","#c4b8ff","#fff1dc"];
 for(let r=0;r<6;r++){g.fillStyle="#15161f";g.fillRect(0,r*42+36,w,6);const lit=rnd()<.5;for(let c=0;c<8;c++){const x=c*32+5,y=r*42+6;const on=rnd()<(lit?.45:.15);g.fillStyle=on?pal[(rnd()*pal.length)|0]:"#161823";g.globalAlpha=on?.55+rnd()*.45:1;g.fillRect(x,y,22,26);g.globalAlpha=1;if(on&&rnd()<.4){g.fillStyle="#0007";g.fillRect(x,y+rnd()*14,22,4)}}}},1,1)}
function bld(x0,x1,z0,z1,hgt,seed,tint=0x1a1c26){const w=x1-x0,d=z1-z0,tx=winTex(seed);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(Math.max(1,Math.round(w/8)),Math.max(1,Math.round(hgt/12)));
 const m=new THREE.MeshStandardMaterial({color:tint,roughness:.8,metalness:.2,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.85,map:tx});
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,hgt,d),m);b.position.set((x0+x1)/2,hgt/2,(z0+z1)/2);scene.add(b);
 // remate del tejado
 box(w*.6,.6,d*.5,std(0x111219,.7,.4),(x0+x1)/2,hgt+.3,(z0+z1)/2,scene,false);
 if(hgt>16){cyl(.06,4,M.steel,(x0+x1)/2+w*.2,hgt+2.6,(z0+z1)/2,scene,6);const l=new THREE.Mesh(new THREE.SphereGeometry(.15,8,6),glowM(0xff2a2a));l.position.set((x0+x1)/2+w*.2,hgt+4.6,(z0+z1)/2);scene.add(l)}
 return b}
function storefront(x0,x1,face,name,col,sub,shut){// planta baja con escaparate y neón; face: z de la fachada, mira a +z o -z
 const s=face<8?1:-1,w=x1-x0,cx=(x0+x1)/2;
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(w-.6,2.4),shut?std(0x2b2e36,.6,.6,{map:ctex(64,256,(g,W,H)=>{g.fillStyle="#3a3f4a";g.fillRect(0,0,W,H);g.fillStyle="#22252c";for(let y=0;y<H;y+=8)g.fillRect(0,y,W,3);g.fillStyle="#ff3fa4";g.globalAlpha=.5;g.font="bold 26px Arial";g.fillText("✕",18,150)},1,1)}):new THREE.MeshBasicMaterial({map:ctex(512,256,(g,W,H)=>{const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,col);gr.addColorStop(1,"#0b0b12");g.fillStyle=gr;g.globalAlpha=.55;g.fillRect(0,0,W,H);g.globalAlpha=1;g.fillStyle="#0008";for(let i=0;i<6;i++)g.fillRect(30+i*80,120+Math.sin(i)*20,40,136)}),toneMapped:false,fog:true}));
 sh.position.set(cx,1.25,face+s*.02);sh.rotation.y=s>0?0:Math.PI;scene.add(sh);
 const aw=box(w-.4,.08,1.1,std(0x16171d,.5,.5),cx,2.75,face+s*.55,scene,false);const strip=box(w-.4,.04,.04,glowM(new THREE.Color(col)),cx,2.72,face+s*1.1,scene,false);
 neon([name,sub||""].filter(Boolean),col,Math.min(w-.6,4.2),1.05,cx,3.55,face+s*.06,s>0?0:Math.PI,scene,512,sub?190:140);
 return sh}
function holoAd(){const c=document.createElement("canvas");c.width=512;c.height=288;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(8,4.5),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.92,toneMapped:false,side:THREE.DoubleSide,depthWrite:false}));m.position.set(1.5,8.5,15.6);m.rotation.y=Math.PI;scene.add(m);
 holo={c,t,m,k:0};drawHolo(0)}
function drawHolo(tt){if(!holo)return;const g=holo.c.getContext("2d"),W=512,H=288,k=Math.floor(tt/6)%3;g.clearRect(0,0,W,H);
 const ads=[["TecnoPiezas","ENVÍO AÉREO EN 1 H","#22d3ee","📦"],["SMR TECH","REPARAMOS TU PC","#fbbf24","🔧"],["NEO-VALENCIA","2087 · CIUDAD CONECTADA","#f472b6","🌃"]][k];
 const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,ads[2]+"55");gr.addColorStop(1,"#0b102080");g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.strokeStyle=ads[2];g.lineWidth=4;g.strokeRect(6,6,W-12,H-12);g.textAlign="center";g.shadowColor=ads[2];g.shadowBlur=18;g.fillStyle="#fff";g.font="bold 64px Arial";g.fillText(ads[0],W/2,120);g.font="bold 30px Arial";g.fillStyle=ads[2];g.fillText(ads[1],W/2,175);g.font="60px Arial";g.shadowBlur=0;g.fillText(ads[3],W/2,250);
 g.fillStyle="#ffffff14";for(let y=(tt*40)%6;y<H;y+=6)g.fillRect(0,y,W,2);
 if(Math.random()<.08){g.fillStyle=ads[2]+"40";g.fillRect(0,Math.random()*H,W,10)}holo.t.needsUpdate=true}
function carM(c1,c2){const g=new THREE.Group();const body=new THREE.Mesh(new RoundedBoxGeometry(3.2,.7,1.5,3,.3),std(c1,.3,.8));g.add(body);
 const cab=new THREE.Mesh(new RoundedBoxGeometry(1.5,.5,1.2,3,.22),std(0x0a0f1a,.05,.9));cab.position.set(-.1,.5,0);g.add(cab);
 box(.05,.12,1.3,glowM(0xff1f3d),-1.62,.05,0,g,false);box(.05,.1,1.2,glowM(0xeaf6ff),1.62,0,0,g,false);
 const ug=new THREE.Mesh(new THREE.PlaneGeometry(3,1.3),addM(c2,.55));ug.rotation.x=-Math.PI/2;ug.position.y=-.38;g.add(ug);
 for(const z of[-.8,.8]){const t=box(1.6,.12,.25,std(0x111,.5,.6),0,-.2,z,g,false)}return g}
function lamp(x,z,col){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);cyl(.07,5,std(0x22252e,.4,.8),0,2.5,0,g,10);box(1.3,.12,.18,std(0x22252e,.4,.8),-.55,4.95,0,g,false);
 box(.9,.05,.14,glowM(col),-.75,4.87,0,g,false);const p=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),addM(col,.18));p.rotation.x=-Math.PI/2;p.position.set(-.75,.02,0);g.add(p);COL.push([x-.12,z-.12,x+.12,z+.12]);return g}
function vending(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);setTimeout(()=>{tag(g,"vend");hbox(1,2,.8,0,1,0,g,"vend")});box(.9,1.9,.7,std(0xd1d5db,.35,.5),0,.95,0,g);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.2),new THREE.MeshBasicMaterial({map:ctex(128,200,(c,w,h)=>{c.fillStyle="#0b1020";c.fillRect(0,0,w,h);const cl=["#ef4444","#22d3ee","#a3e635","#f59e0b"];for(let r=0;r<5;r++)for(let k=0;k<4;k++){c.fillStyle=cl[(r+k)%4];c.fillRect(10+k*28,12+r*36,18,26)}}),toneMapped:false}));f.position.set(0,1.2,.352);g.add(f);
 neon(["NEO·COLA"],"#ef4444",.8,.25,0,1.75,.356,0,g,256,80,"bold 54px Arial");COL.push([x-.48,z-.38,x+.48,z+.38])}
function barrier(x){const g=new THREE.Group();g.position.set(x,0,8.4);scene.add(g);for(const z of[-4,-2,0,2,4]){box(.15,1.1,.15,std(0xfacc15,.5),0,.55,z,g)}
 const t=new THREE.Mesh(new THREE.PlaneGeometry(9,.9),new THREE.MeshBasicMaterial({map:ctex(1024,100,(c,w,h)=>{c.fillStyle="#facc15";c.fillRect(0,0,w,h);c.fillStyle="#111";for(let i=-2;i<40;i++){c.beginPath();c.moveTo(i*30,0);c.lineTo(i*30+15,0);c.lineTo(i*30-15,h);c.lineTo(i*30-30,h);c.fill()}c.fillStyle="#111";c.fillRect(250,20,520,60);c.fillStyle="#facc15";c.font="bold 44px Arial";c.textAlign="center";c.fillText("PASO CERRADO · OBRAS",w/2,66)}),transparent:true,opacity:.9,toneMapped:false,side:THREE.DoubleSide}));
 t.rotation.y=Math.PI/2;t.position.y=.9;g.add(t)}
function street(){
 scene.background=new THREE.Color(0x07060f);scene.fog=new THREE.FogExp2(0x150b26,.02);cam.far=140;cam.updateProjectionMatrix();
 // suelo: acera, bordillo, calzada mojada, acera de enfrente
 const sw=std(0x2a2c34,.55,.2,{map:ctex(256,256,(g,w,h)=>{g.fillStyle="#3a3c45";g.fillRect(0,0,w,h);g.strokeStyle="#24262d";g.lineWidth=3;for(let i=0;i<=w;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},12,1.4)});
 const a=new THREE.Mesh(new THREE.PlaneGeometry(80,3.1),sw);a.rotation.x=-Math.PI/2;a.position.set(0,.002,5.62);a.receiveShadow=true;a.userData.surf="street";scene.add(a);
 box(80,.12,.2,std(0x55585f,.6),0,.06,7.2,scene,false);box(80,.12,.2,std(0x55585f,.6),0,.06,12.8,scene,false);
 const rd=std(0x101117,.22,.55,{map:ctex(512,256,(g,w,h)=>{g.fillStyle="#15161c";g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?"#1b1c23":"#0e0f14";g.fillRect(Math.random()*w,Math.random()*h,3,3)}g.fillStyle="#d8d8d0";for(let x=0;x<w;x+=128)g.fillRect(x,h/2-3,64,6);g.fillStyle="#facc15";g.fillRect(0,14,w,4);g.fillRect(0,h-18,w,4)},8,1)});
 const r=new THREE.Mesh(new THREE.PlaneGeometry(80,5.4),rd);r.rotation.x=-Math.PI/2;r.position.set(0,-.005,10);r.receiveShadow=true;scene.add(r);
 const b2=new THREE.Mesh(new THREE.PlaneGeometry(80,2.4),sw);b2.rotation.x=-Math.PI/2;b2.position.set(0,.002,14);scene.add(b2);
 // charcos (reflejo falso de neones)
 [[-6,9,2.2,"#ff3fa4"],[2.5,10.6,3,"#22d3ee"],[8,8.4,1.6,"#a855f7"],[-1.5,5.6,1.2,"#fbbf24"],[-10,11,2.4,"#22d3ee"]].forEach(([x,z,s,c])=>{const p=new THREE.Mesh(new THREE.CircleGeometry(s/2,24),new THREE.MeshBasicMaterial({map:ctex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,c+"90");gr.addColorStop(.6,c+"30");gr.addColorStop(1,c+"00");g.fillStyle=gr;g.fillRect(0,0,w,h)}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));p.rotation.x=-Math.PI/2;p.scale.y=.55;p.position.set(x,.012,z);scene.add(p)});
 // fachada de la tienda (planta superior) y edificios vecinos
 bld(-5.2,5.2,-4.2,4.05,16,7,0x1b1d27).position.y+=3.05;
 bld(-22,-5.25,-6,4.05,22,11);bld(5.25,13,-6,4.05,14,23);bld(13.05,26,-6,4.05,30,31);
 storefront(-12,-5.3,4.06,"RAMEN 24H","#f472b6","麺 · NOODLE BAR");storefront(5.35,12.9,4.06,"CYBER CAFÉ","#22d3ee","VR · ARCADE");storefront(-19,-12.1,4.06,"","#a855f7","",true);storefront(13.1,20,4.06,"IMPLANTES","#a3e635","CLÍNICA NEURAL");
 // enfrente
 [[-32,-20,38,41],[-20,-9,26,43],[-9,-1,44,47],[-1,9,18,53],[9,17,34,59],[17,30,24,61]].forEach(([x0,x1,h,sd],i)=>bld(x0,x1,15.2,24,h,sd,[0x1a1c26,0x201a2a,0x161a24][i%3]));
 storefront(-20,-9.2,15.2,"HOTEL NEÓN","#f43f5e","");storefront(-9,-1.2,15.2,"ARCADE","#facc15","2087");storefront(-.8,9,15.2,"","#22d3ee","",true);storefront(9.2,17,15.2,"BIO-MARKET","#34d399","24 H");
 // revestimiento exterior oscuro de la fachada
 {const cl=std(0x1c1e26,.45,.65);for(const [w,h,x,y] of[[1.5,3,-4.25,1.5],[1,.8,-3,2.6],[.7,3,-2.15,1.5],[6,.7,1.2,.35],[6,.4,1.2,2.8],[.8,3,4.6,1.5]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),cl);m.position.set(x,y,4.116);scene.add(m)}}
 // rótulo exterior de la tienda
 neon(["SMR TECH"],"#fbbf24",3.6,.9,.6,3.5,4.1,0,scene,512,128,"bold 96px Arial");neon(["REPARACIÓN DE ORDENADORES"],"#5eead4",3.8,.32,.6,2.98,4.13,0,scene,1024,90,"bold 64px Arial");
 box(10.3,.06,.06,glowM(0xfbbf24),0,3.03,4.13,scene,false);
 // neones verticales
 [["#ff3fa4",-8,9,["Ｈ","O","T","E","L"]],["#22d3ee",14.2,11,["N","E","T"]],["#facc15",-14,8.5,["B","A","R"]]].forEach(([c,x,y,ch])=>{
  const t=ctex(128,128*ch.length,(G2,w,h)=>{G2.textAlign="center";G2.textBaseline="middle";ch.forEach((s,i)=>{for(const bl of[24,0]){G2.shadowColor=c;G2.shadowBlur=bl;G2.fillStyle=bl?c:"#fff";G2.font="bold 96px Arial";G2.fillText(s,64,64+i*128)}})});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.9*ch.length),new THREE.MeshBasicMaterial({map:t,color:new THREE.Color(2.4,2.4,2.4),transparent:true,toneMapped:false,depthWrite:false,side:THREE.DoubleSide}));m.position.set(x,y,x<0&&y>8.8?15.1:4.5);m.rotation.y=Math.PI/2;scene.add(m)});
 holoAd();
 // mobiliario urbano
 lamp(9.5,7.0,0x22d3ee);lamp(-9.5,7.0,0xff3fa4);lamp(1.5,7.0,0xa855f7);vending(-5.85,4.65);
 const bench=new THREE.Group();bench.position.set(3.2,0,4.55);scene.add(bench);box(1.6,.06,.45,std(0x30333d,.4,.7),0,.45,0,bench);box(1.6,.4,.05,std(0x30333d,.4,.7),0,.7,-.2,bench);for(const x of[-.7,.7])box(.06,.45,.4,std(0x1a1c22,.4,.8),x,.22,0,bench);COL.push([2.35,4.3,4.05,4.8]);
 barrier(OUT.x0-.3);barrier(OUT.x1+.3);bld(-36,-30,3,15.2,28,71,0x1c1a28);bld(30,36,3,15.2,26,83,0x1a1d28);
 // cables colgando entre fachadas
 for(const [x,h] of[[-7,6.5],[4,7.5],[11,6]]){const pts=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(new THREE.Vector3(x+u*1.5,h-Math.sin(u*Math.PI)*1.2,4.1+u*11))}scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x0a0a0a})))}
 // luces exteriores (pocas: cada luz cuesta rendimiento)
 const l1=new THREE.PointLight(0xff4fb0,9,11,1.6);l1.position.set(-2,3.3,5.6);scene.add(l1);
 const l2=new THREE.PointLight(0x2ad4ff,10,12,1.6);l2.position.set(8.5,4.6,7);scene.add(l2);
 const l3=new THREE.PointLight(0x9b5cff,8,12,1.6);l3.position.set(-9,4.6,7.5);scene.add(l3);
 // coches voladores
 const cc=[[0x1e293b,0x22d3ee],[0x3b0764,0xff3fa4],[0x0f172a,0xa855f7],[0x27272a,0xfbbf24],[0x172554,0x22d3ee],[0x450a0a,0xff3fa4],[0x1f2937,0x34d399],[0x312e81,0xf472b6]];
 cc.forEach(([a,b],i)=>{const g=carM(a,b);const lane=i%4;g.userData={y:[7.5,10,13,17][lane],z:[9.2,11,10,12.5][lane],v:(lane%2?-1:1)*(9+Math.random()*7),x:-45+Math.random()*90,ph:Math.random()*6};g.rotation.y=g.userData.v>0?0:Math.PI;scene.add(g);cars.push(g)});
 {const pk=carM(0x52525b,0x22d3ee);pk.position.set(7.5,.75,9.3);pk.userData={park:true};scene.add(pk);cars.push(pk)}
 // lluvia
 rainMake();
}
function rainCount(){const q=S.gfx||"auto";return q==="low"?350:q==="mid"?900:q==="high"?1500:q==="ultra"?2400:(TOUCH?500:1100)}
function rainMake(){if(rainL){scene.remove(rainL);rainL.geometry.dispose()}rainN=rainCount();const pos=new Float32Array(rainN*6);rainV=new Float32Array(rainN);
 for(let i=0;i<rainN;i++){const x=OUT.x0-2+Math.random()*(OUT.x1-OUT.x0+4),y=Math.random()*14,z=4.3+Math.random()*12;pos.set([x,y,z,x+.02,y+.45,z+.01],i*6);rainV[i]=14+Math.random()*6}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(pos,3));
 rainL=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x9fb8ff,transparent:true,opacity:.38,toneMapped:false}));rainL.frustumCulled=false;scene.add(rainL)}
function rainTick(dt){if(!rainL)return;const a=rainL.geometry.attributes.position.array;for(let i=0;i<rainN;i++){const o=i*6,d=rainV[i]*dt;a[o+1]-=d;a[o+4]-=d;if(a[o+1]<0){const y=12+Math.random()*3;a[o+1]=y;a[o+4]=y+.45}}rainL.geometry.attributes.position.needsUpdate=true}
/* sonido ambiente: lluvia + ciudad (más fuerte fuera) */
function ambStart(){const A=au();if(!A||ambG)return;const len=A.sampleRate*2,b=A.createBuffer(1,len,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;l=l*.97+w*.03;d[i]=w*.35+l*2.2+(Math.random()<.0006?(Math.random()-.5)*1.5:0)}
 const s=A.createBufferSource();s.buffer=b;s.loop=true;const f=A.createBiquadFilter();f.type="lowpass";f.frequency.value=2600;ambG=A.createGain();ambG.gain.value=0;s.connect(f).connect(ambG).connect(A.destination);s.start();
 const hum=A.createOscillator();hum.type="sawtooth";hum.frequency.value=48;const hf=A.createBiquadFilter();hf.type="lowpass";hf.frequency.value=120;const hg=A.createGain();hg.gain.value=.25;hum.connect(hf).connect(hg).connect(ambG);hum.start()}
/* ------ mensajero: trineo volador tirado por dos camellos robóticos ------ */
function camelM(){const g=new THREE.Group();const gold=std(0xc79a4b,.32,.75),dark=std(0x1d1f26,.45,.7),eye=glowM(0x22d3ee);
 const b=new THREE.Mesh(new RoundedBoxGeometry(1.25,.55,.5,3,.18),gold);b.position.y=0;g.add(b);
 for(const x of[-.28,.22]){const h=new THREE.Mesh(new THREE.SphereGeometry(.24,16,10,0,TAU,0,Math.PI/2),gold);h.position.set(x,.24,0);h.scale.set(1,1.2,.9);g.add(h)}
 box(1.1,.04,.52,dark,0,-.06,0,g,false);// junta
 const nk=new THREE.Group();nk.position.set(.55,.12,0);g.add(nk);const n1=cyl(.08,.55,dark,0,.25,0,nk,10);nk.rotation.z=-.5;
 const hd=new THREE.Group();hd.position.set(.62+.27,.55,0);g.add(hd);const hm=new THREE.Mesh(new RoundedBoxGeometry(.42,.18,.2,2,.07),gold);hm.position.x=.1;hd.add(hm);
 box(.12,.035,.21,eye,.12,.04,0,hd,false);for(const z of[-.07,.07])box(.04,.1,.03,dark,-.06,.13,z,hd,false);
 const legs=[];for(const [x,z] of[[.42,.17],[.42,-.17],[-.42,.17],[-.42,-.17]]){const up=new THREE.Group();up.position.set(x,-.2,z);g.add(up);cyl(.045,.42,dark,0,-.21,0,up,8);const kn=new THREE.Group();kn.position.y=-.42;up.add(kn);const j=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),gold);kn.add(j);cyl(.04,.38,dark,0,-.19,0,kn,8);const ft=box(.1,.05,.1,gold,0,-.4,0,kn,false);legs.push([up,kn])}
 const tl=cyl(.02,.3,dark,-.68,.05,0,g,6,0,.9);
 const th=new THREE.Mesh(new THREE.TorusGeometry(.18,.035,8,24),eye);th.rotation.x=Math.PI/2;th.position.y=-.3;g.add(th);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(.22,1.1,16,1,true),addM(0x22d3ee,.28));cone.position.y=-.86;cone.rotation.x=Math.PI;g.add(cone);
 g.userData={legs,hd,cone};return g}
function sledM(){const g=new THREE.Group();const dk=std(0x111827,.35,.8),pk=glowM(0xff3fa4);
 const p=new THREE.Mesh(new RoundedBoxGeometry(2.1,.22,1.05,3,.08),dk);g.add(p);
 const nose=new THREE.Mesh(new RoundedBoxGeometry(.6,.16,1.0,3,.07),dk);nose.position.set(1.15,.1,0);nose.rotation.z=.45;g.add(nose);
 for(const z of[-.53,.53]){box(2.1,.04,.03,pk,0,.02,z,g,false);box(1.4,.05,.05,std(0x9ca3af,.3,1),-.2,.55,z*.92,g,false);for(const x of[-.85,.45])box(.04,.45,.04,std(0x9ca3af,.3,1),x,.33,z*.92,g,false)}
 for(const x of[-.7,.6]){const r=new THREE.Mesh(new THREE.TorusGeometry(.2,.04,8,24),glowM(0xff3fa4));r.rotation.x=Math.PI/2;r.position.set(x,-.13,0);g.add(r)}
 const ug=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.3),addM(0xff3fa4,.45));ug.rotation.x=-Math.PI/2;ug.position.y=-.16;g.add(ug);
 box(.7,.4,.55,M.card,-.62,.31,0,g);// paquetes en el trineo
 const rid=personOld({skin:"#c58c5c",hair:"#111",shirt:"#f97316"});rid.position.set(.05,.11,0);rid.rotation.y=Math.PI/2;g.add(rid);rid.traverse(o=>{if(o.isMesh)o.userData.hs=null});
 const hel=new THREE.Mesh(new THREE.SphereGeometry(.15,16,12,0,TAU,0,Math.PI/1.7),std(0xf97316,.3,.4));hel.position.set(0,1.78,0);rid.add(hel);const vis=box(.2,.06,.05,glowM(0x22d3ee),0,1.74,.12,rid,false);
 const ud=rid.userData;if(ud.aL){ud.aL.rotation.x=-1.0;ud.aR.rotation.x=-1.0}
 g.userData={rid};return g}
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
const pkgSpot=i=>V(-4.2-(i%2)*.48,.14+(i>>2)*.28,4.58+((i>>1)%2)*.46);
function courierStart(list){const g=new THREE.Group();scene.add(g);const sl=sledM();g.add(sl);const c1=camelM(),c2=camelM();c1.position.set(3.3,.35,-.55);c2.position.set(3.3,.35,.55);g.add(c1,c2);
 const ropes=[0,1].map(()=>{const l=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(),V()]),new THREE.LineBasicMaterial({color:0x22d3ee,toneMapped:false}));g.add(l);return l});
 const A=au();let snd=null;if(A){const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),gg=A.createGain(),pn=A.createPanner();o.type="sawtooth";o.frequency.value=72;o2.type="square";o2.frequency.value=145;f.type="lowpass";f.frequency.value=420;gg.gain.value=.25;pn.distanceModel="inverse";pn.refDistance=3;pn.rolloffFactor=1.2;o.connect(f);o2.connect(f);f.connect(gg).connect(pn).connect(A.destination);o.start();o2.start();snd={o,o2,pn,gg}}
 courier={g,sl,c1,c2,ropes,t:0,list,thrown:0,snd};g.position.set(-48,10,9)}
function courierTick(dt,tt){
 if(!courier){const due=S.pend.filter(p=>p.at<=Date.now()&&!p.dl&&!p.fly);if(due.length){due.forEach(p=>p.fly=1);courierStart(due)}return}
 const C=courier;C.t+=dt;const t=C.t,g=C.g;const H=V(-4.3,2.3,8.4);
 let px,py,pz;if(t<4.5){const u=ease(t/4.5);px=-48+(H.x+48)*u;py=10+(H.y-10)*u;pz=9+(H.z-9)*u}else if(t<6.8){px=H.x;py=H.y+Math.sin(t*2)*.08;pz=H.z}else{const u=(t-6.8)/5;px=H.x+u*u*60;py=H.y+u*u*12;pz=H.z+u*2}
 g.position.set(px,py,pz);g.rotation.z=t<4.5?-.08*(1-t/4.5):t>6.8?.08:0;
 [C.c1,C.c2].forEach((c,k)=>{c.position.y=.35+Math.sin(tt*3+k*1.7)*.09;const sp=t<4.5||t>6.8?1:.25;c.userData.legs.forEach(([u,kn],j)=>{const ph=tt*7*sp+(j%2?Math.PI:0)+(j>1?Math.PI/2:0);u.rotation.z=Math.sin(ph)*.5*sp-.2;kn.rotation.z=Math.max(0,Math.sin(ph+1))*.9*sp+.3});c.userData.hd.rotation.z=Math.sin(tt*3+k)*.08;c.userData.cone.material.opacity=.2+Math.random()*.15});
 C.ropes.forEach((l,k)=>{const c=k?C.c2:C.c1;const a=l.geometry.attributes.position;a.setXYZ(0,1.1,.2,k?.4:-.4);a.setXYZ(1,c.position.x-.45,c.position.y+.05,c.position.z);a.needsUpdate=true});
 const rid=C.sl.userData.rid.userData;
 if(t>5.1&&C.thrown<C.list.length&&t>5.1+C.thrown*.45){const p=C.list[C.thrown];C.thrown++;if(rid.aR)rid.aR.rotation.x=-2.6;
  const m=new THREE.Mesh(new THREE.BoxGeometry(.4,.28,.32),M.card);m.castShadow=true;scene.add(m);const from=g.position.clone().add(V(-.6,.8,0)),i=S.pend.indexOf(p);thrown.push({m,from,to:pkgSpot(Math.max(0,i)),t:0,p});tone(1200,.06,"square",.04);tone(1500,.06,"square",.04,.09)}
 if(rid.aR&&t>5.4)rid.aR.rotation.x+=(-1-rid.aR.rotation.x)*Math.min(1,dt*4);
 if(C.snd){const s=C.snd,P3=g.position;if(s.pn.positionX){s.pn.positionX.value=P3.x;s.pn.positionY.value=P3.y;s.pn.positionZ.value=P3.z}else s.pn.setPosition(P3.x,P3.y,P3.z);s.o.frequency.value=72+(t<4.5||t>6.8?20:0)}
 if(t>12){scene.remove(g);if(C.snd){try{C.snd.o.stop();C.snd.o2.stop()}catch(e){}}courier=null}}
function thrownTick(dt){for(let k=thrown.length-1;k>=0;k--){const f=thrown[k];f.t+=dt/0.9;const u=Math.min(1,f.t);f.m.position.lerpVectors(f.from,f.to,u);f.m.position.y=f.from.y+(f.to.y-f.from.y)*u+Math.sin(u*Math.PI)*1.2;f.m.rotation.set(u*5,u*3,0);
 if(u>=1){scene.remove(f.m);f.p.dl=1;delete f.p.fly;save();tone(120,.15,"triangle",.12);thrown.splice(k,1)}}}
function streetTick(dt,t){rainTick(dt);courierTick(dt,t/1000);thrownTick(dt);
 for(const c of cars){const u=c.userData;if(u.park){c.position.y=.75+Math.sin(t/700)*.05;continue}u.x+=u.v*dt;if(u.x>48)u.x=-48;if(u.x<-48)u.x=48;c.position.set(u.x,u.y+Math.sin(t/900+u.ph)*.15,u.z)}
 holoT+=dt;if(holoT>.12){holoT=0;drawHolo(t/1000)}
 if(ambG){const out=P.p.z>FZ?1:Math.max(0,1-(FZ-P.p.z)/3)*.35+.06;ambG.gain.setTargetAtTime(started?out*.22:.02,ambG.context.currentTime,.3)}}
