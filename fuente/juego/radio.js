
/* ===================== RADIO: música generada en tiempo real ===================== */
const RST=[
 {n:["Lo-fi Estudio","Lo-fi Study"],f:"88.4",bpm:74,col:"#fbbf24"},
 {n:["Neón FM · Synthwave","Neon FM · Synthwave"],f:"96.1",bpm:98,col:"#f472b6"},
 {n:["Circuito · Electrónica","Circuit · Electronic"],f:"104.7",bpm:122,col:"#22d3ee"}];
const RPOS=new THREE.Vector3(-4.62,.77,-1.55);
let RA=null,radioG=null,rDisp=null,rDispCv=null,rKnobs=[],rLed=null;
const RS=()=>{S.radio=S.radio||{st:0,vol:5};return S.radio};
let radioOn=false;

/* --- modelo 3D --- */
function radio(){
 const g=new THREE.Group();g.position.copy(RPOS);g.rotation.y=Math.PI/2;scene.add(g);radioG=g;
 const W=.3,H=.17,D=.1;
 const shell=std(0x3f4a44,.55,.05),trim=std(0xc9b99a,.45,.1),chrome=std(0xdde3ea,.18,1),blk=std(0x15171a,.5);
 const b=new THREE.Mesh(new RoundedBoxGeometry(W,H,D,4,.018),shell);b.position.y=H/2+.012;b.castShadow=b.receiveShadow=true;g.add(b);
 // marco frontal
 const fr=new THREE.Mesh(new RoundedBoxGeometry(W-.012,H-.012,.006,3,.012),trim);fr.position.set(0,H/2+.012,D/2-.001);g.add(fr);
 // rejilla del altavoz
 const grill=new THREE.Mesh(new THREE.CircleGeometry(.055,40),std(0xffffff,.7,.3,{map:ctex(256,256,(c,w,h)=>{c.fillStyle="#2a2f2c";c.fillRect(0,0,w,h);c.fillStyle="#0b0d0c";for(let y=6;y<h;y+=11)for(let x=6+(y/11%2)*5;x<w;x+=11){c.beginPath();c.arc(x,y,3.4,0,TAU);c.fill()}})}));
 grill.position.set(-.075,H/2+.012,D/2+.0035);g.add(grill);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.056,.004,8,40),chrome);ring.position.copy(grill.position);g.add(ring);
 // pantalla
 rDispCv=document.createElement("canvas");rDispCv.width=256;rDispCv.height=96;
 const tx=new THREE.CanvasTexture(rDispCv);tx.colorSpace=THREE.SRGBColorSpace;
 rDisp=new THREE.Mesh(new THREE.PlaneGeometry(.112,.042),new THREE.MeshBasicMaterial({map:tx}));rDisp.position.set(.07,H/2+.045,D/2+.0035);g.add(rDisp);
 box(.118,.048,.002,blk,.07,H/2+.045,D/2+.002,g,false);
 // ruedas: emisora y volumen
 [[.045,"st"],[.095,"vol"]].forEach(([x,n])=>{const k=cyl(.014,.014,std(0x1f2937,.35,.2),x,H/2-.018,D/2+.008,g,24,Math.PI/2);const cap=cyl(.009,.0025,chrome,0,.0075,0,k,20);cap.castShadow=false;box(.002,.0025,.01,M.red||std(0xdc2626,.4),0,.0075,-.006,k,false);k.userData.n=n;rKnobs.push(k)});
 // LED de encendido
 rLed=new THREE.Mesh(new THREE.SphereGeometry(.0035,10,8),new THREE.MeshStandardMaterial({color:0x330a0a,emissive:0x000000}));rLed.position.set(.008,H/2-.018,D/2+.004);g.add(rLed);
 // asa, antena, patas
 const hd=new THREE.Mesh(new THREE.TorusGeometry(.1,.007,8,30,Math.PI),trim);hd.position.set(0,H+.012,-.01);hd.scale.y=.45;hd.castShadow=true;g.add(hd);
 const ant=cyl(.0025,.34,chrome,.12,H+.17,-.035,g,8,0,-.35);ant.castShadow=true;cyl(.005,.012,chrome,.12-.06,H+.018,-.035,g,10);
 for(const x of[-.12,.12])for(const z of[-.035,.035])cyl(.008,.012,blk,x,.006,z,g,10);
 tag(g,"radio");hbox(W+.02,H+.04,D+.04,0,H/2,0,g,"radio");
 radioDisp();
}
function radioDisp(){if(!rDispCv)return;const c=rDispCv.getContext("2d"),r=RS(),st=RST[r.st];
 c.fillStyle=radioOn?"#0b1f17":"#0d1110";c.fillRect(0,0,256,96);
 if(radioOn){c.shadowColor=st.col;c.shadowBlur=8;c.fillStyle=st.col;c.font="bold 40px monospace";c.fillText(st.f+" FM",10,44);c.shadowBlur=0;
  c.fillStyle="#a7f3d0";c.font="18px Arial";c.fillText(L(st.n).slice(0,24),10,72);
  for(let i=0;i<10;i++){c.fillStyle=i<r.vol?"#34d399":"#1e3a2f";c.fillRect(160+i*9,82-i*1.6,6,6+i*1.6)}}
 rDisp.material.map.needsUpdate=true;
 if(rLed)rLed.material.emissive.setHex(radioOn?0xff2a2a:0);
 rKnobs.forEach(k=>{k.rotation.y=k.userData.n==="st"?r.st*1.9:(-2.3+r.vol*.46)})}

/* --- motor de audio --- */
function rInit(){const a=au();if(!a)return null;if(RA)return RA;
 const pan=a.createPanner();pan.panningModel="HRTF";pan.distanceModel="inverse";pan.refDistance=1.1;pan.rolloffFactor=1.3;pan.maxDistance=40;
 const P3=RPOS.clone().add(new THREE.Vector3(0,.1,0));if(pan.positionX){pan.positionX.value=P3.x;pan.positionY.value=P3.y;pan.positionZ.value=P3.z}else pan.setPosition(P3.x,P3.y,P3.z);
 const bus=a.createGain();bus.gain.value=.55;
 const comp=a.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;
 const hp=a.createBiquadFilter();hp.type="highpass";hp.frequency.value=95;   // altavoz pequeño
 const lp=a.createBiquadFilter();lp.type="lowpass";lp.frequency.value=7500;
 const vol=a.createGain();vol.gain.value=0;
 bus.connect(comp).connect(hp).connect(lp).connect(vol).connect(pan).connect(a.destination);
 // eco de la habitación
 const rv=a.createConvolver(),len=a.sampleRate*1.3,ir=a.createBuffer(2,len,a.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)}rv.buffer=ir;
 const rvg=a.createGain();rvg.gain.value=.18;vol.connect(rvg).connect(rv).connect(a.destination);
 // reverb musical (envío)
 const mr=a.createConvolver(),ml=a.sampleRate*2.2,mir=a.createBuffer(2,ml,a.sampleRate);for(let ch=0;ch<2;ch++){const d=mir.getChannelData(ch);for(let i=0;i<ml;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/ml,2.4)}mr.buffer=mir;
 const send=a.createGain();send.gain.value=.35;send.connect(mr).connect(bus);
 const nb=a.createBuffer(1,a.sampleRate,a.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
 // crepitar de vinilo
 const vb=a.createBuffer(1,a.sampleRate*3,a.sampleRate),vd=vb.getChannelData(0);for(let i=0;i<vd.length;i++)vd[i]=(Math.random()<.0007?(Math.random()*2-1)*.9:0)+(Math.random()*2-1)*.012;
 RA={a,bus,send,vol,pan,nb,vb,vinyl:null,step:0,next:0,timer:null,bar:0,prog:null,key:0,mel:0,sec:0};
 return RA}
const mtof=m=>440*Math.pow(2,(m-69)/12);
function env(g,t,v,a,d){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)}
function rOsc(type,f,t,dur,v,{a=.005,dest,det=0,lp,q=1,lpEnd,send=0}={}){const A=RA.a,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;let n=o;
 if(lp){const fl=A.createBiquadFilter();fl.type="lowpass";fl.frequency.setValueAtTime(lp,t);fl.Q.value=q;if(lpEnd)fl.frequency.exponentialRampToValueAtTime(lpEnd,t+dur);o.connect(fl);n=fl}
 n.connect(g);g.connect(dest||RA.bus);if(send)g.connect(RA.send);env(g,t,v,a,dur);o.start(t);o.stop(t+a+dur+.05)}
function rNoise(t,dur,v,type,f,q=1,send=0){const A=RA.a,s=A.createBufferSource(),fl=A.createBiquadFilter(),g=A.createGain();s.buffer=RA.nb;s.playbackRate.value=.8+Math.random()*.4;fl.type=type;fl.frequency.value=f;fl.Q.value=q;s.connect(fl).connect(g).connect(RA.bus);if(send)g.connect(RA.send);env(g,t,v,.001,dur);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const DR={
 kick:(t,v=.9,lo=45)=>{const A=RA.a,o=A.createOscillator(),g=A.createGain();o.type="sine";o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(lo,t+.11);o.connect(g).connect(RA.bus);env(g,t,v,.002,.38);o.start(t);o.stop(t+.45)},
 snare:(t,v=.5,send=0)=>{rNoise(t,.18,v,"bandpass",1900,.7,send);rOsc("triangle",190,t,.08,v*.6)},
 clap:(t,v=.5)=>{for(let i=0;i<3;i++)rNoise(t+i*.011,i<2?.02:.16,v,"bandpass",1250,1.2,i===2?.6:0)},
 hat:(t,v=.18,open)=>rNoise(t,open?.22:.035,v,"highpass",7200,.8),
 rim:(t,v=.3)=>rOsc("square",1700,t,.025,v*.5,{lp:3000})};
const CH={I:[0,4,7,11],ii:[2,5,9,12],iii:[4,7,11,14],IV:[5,9,12,16],V:[7,11,14,17],vi:[9,12,16,19],
 i:[0,3,7,10],iv:[5,8,12,15],v:[7,10,14,17],VI:[-4,0,3,7],III:[3,7,10,14],VII:[-2,2,5,9]};
const PROG=[
 [["ii","V","I","vi"],["IV","iii","ii","I"],["I","vi","ii","V"],["IV","V","iii","vi"]],
 [["i","VI","III","VII"],["i","VII","VI","VII"],["VI","VII","i","i"],["i","iv","VI","v"]],
 [["i","VI","III","VII"],["i","i","VI","VII"],["iv","VI","i","VII"]]];
const PENT=[[0,2,4,7,9],[0,3,5,7,10],[0,3,5,7,10]];
const pick=a=>a[Math.random()*a.length|0];
function rNewSection(st){const R=RA;R.prog=pick(PROG[st]);R.sec=(R.sec+1)%4;R.mel=0}
function rStep(st,s,t,sp){const R=RA,i=s%16,bar=Math.floor(s/16);
 if(i===0){if(bar%8===0)rNewSection(st);R.bar=bar}
 const ch=CH[R.prog[bar%4]],root=R.key;
 if(st===0){// LO-FI: swing, Rhodes, boom-bap
  const sw=(i%2)?sp*.22:0,tt=t+sw;const intro=R.sec===0&&bar%8<2;
  if(!intro){if(i===0||i===10||(i===7&&Math.random()<.5))DR.kick(tt,.8);if(i===4||i===12)DR.snare(tt,.32,.3);if(i%2===0||Math.random()<.25)DR.hat(tt,i%4===2?.1:.06)}
  if(i===0||(i===8&&Math.random()<.35)){const d=i===0?sp*15:sp*7;ch.forEach((n,k)=>{const f=mtof(57+root+n);rOsc("sine",f,tt+k*.012,d,.075,{a:.01,send:.4,det:(Math.random()-.5)*14});rOsc("triangle",f*2,tt+k*.012,d*.35,.018,{a:.004,lp:2400})})}
  if(i===0||i===10)rOsc("sine",mtof(33+root+ch[0]),tt,sp*(i?5:9),.34,{a:.01,lp:400});
  if(!intro&&i%2===0&&Math.random()<.32){const sc=PENT[0],n=sc[(R.mel=Math.max(0,Math.min(9,R.mel+pick([-2,-1,1,1,2]))))%5]+12*Math.floor(R.mel/5);rOsc("triangle",mtof(69+root+n),tt,sp*2.2,.05,{a:.01,lp:2600,send:.6})}
 }else if(st===1){// SYNTHWAVE
  const intro=R.sec===0&&bar%8<2;
  if(!intro){if(i%8===0)DR.kick(t,.9);if(i===4||i===12)DR.snare(t,.42,.9);if(i%2===0)DR.hat(t,.07)}
  rOsc("sawtooth",mtof(33+root+ch[0]+(i%2?12:0)),t,sp*.9,.16,{lp:900,lpEnd:240,q:4});
  if(i===0)ch.forEach(n=>{for(const d of[-9,9])rOsc("sawtooth",mtof(57+root+n),t,sp*15,.032,{a:.35,det:d,lp:1600,send:.7})});
  if(i%2===0){const n=ch[(i/2)%4];rOsc("square",mtof(69+root+n),t,sp*.7,.035,{lp:3200,lpEnd:900,send:.5})}
  if(!intro&&R.sec%2===1&&(i===0||i===6||i===12)&&Math.random()<.7){const sc=PENT[1];rOsc("sawtooth",mtof(81+root+pick(sc)),t,sp*(i===12?4:5),.045,{a:.03,lp:2800,send:.9,det:6})}
 }else{// ELECTRÓNICA
  const brk=bar%8===7;
  if(i%4===0&&!(brk&&i>=8))DR.kick(t,.95,48);if(i===4||i===12)DR.clap(t,.38);if(i%4===2)DR.hat(t,.14,true);else if(i%2)DR.hat(t,.05);
  if(i%4===2||i===15)rOsc("sawtooth",mtof(33+root+ch[0]),t,sp*1.4,.2,{lp:700,lpEnd:150,q:6});
  if([0,3,6,10,13].includes(i)&&R.sec!==0)ch.slice(0,3).forEach(n=>rOsc("square",mtof(69+root+n),t,sp*1.2,.025,{lp:2600,lpEnd:500,q:3,send:.7}));
  if(i%2===0&&(R.sec>=2)){const n=ch[((i/2)*3)%4]+(i%8===0?12:0);rOsc("triangle",mtof(81+root+n),t,sp*.8,.035,{send:.6})}
  if(brk&&i>=8)rNoise(t,sp,.012*(i-7),"bandpass",800+(i-8)*700,1.5);
 }}
function rSched(){if(!RA||!radioOn)return;const A=RA.a,st=RS().st,sp=60/RST[st].bpm/4;
 if(RA.next<A.currentTime-.2)RA.next=A.currentTime+.05;
 while(RA.next<A.currentTime+.15){rStep(st,RA.step,RA.next,sp);RA.next+=sp;RA.step++}}
function rVinyl(on){if(!RA)return;if(RA.vinyl){try{RA.vinyl.stop()}catch(e){}RA.vinyl=null}if(on){const s=RA.a.createBufferSource(),g=RA.a.createGain(),f=RA.a.createBiquadFilter();f.type="lowpass";f.frequency.value=4500;s.buffer=RA.vb;s.loop=true;g.gain.value=.5;s.connect(f).connect(g).connect(RA.bus);s.start();RA.vinyl=s}}
function rVolSet(){if(!RA)return;const v=RS().vol/10;RA.vol.gain.setTargetAtTime(radioOn?v*v*1.1:0,RA.a.currentTime,.05)}
function rTune(){// ruido de sintonía al cambiar de emisora
 if(!RA)return;const t=RA.a.currentTime;rNoise(t,.35,.12,"bandpass",2500,.4);rOsc("sine",1800,t,.25,.02,{lpEnd:300,lp:2000})}
function radioSet(on){const R=rInit();if(!R)return;if(R.a.state==="suspended")R.a.resume();radioOn=on;
 if(on){R.key=pick([0,2,3,5,-3,-2]);R.step=0;R.next=R.a.currentTime+.4;R.sec=3;rTune();if(!R.timer)R.timer=setInterval(rSched,25)}
 else if(R.timer){clearInterval(R.timer);R.timer=null}
 rVinyl(on&&RS().st===0);rVolSet();radioDisp();tone(on?700:400,.03,"square",.04)}
function radioStation(d){const r=RS();r.st=(r.st+d+RST.length)%RST.length;save();if(!radioOn){radioDisp();return}
 const R=RA;R.key=pick([0,2,3,5,-3,-2]);R.step=0;R.next=R.a.currentTime+.4;R.sec=3;rTune();rVinyl(r.st===0);radioDisp()}
function radioVol(d){const r=RS();r.vol=Math.max(0,Math.min(10,r.vol+d));save();rVolSet();radioDisp();tone(500+r.vol*60,.02,"sine",.03)}
function radioActs(B){const r=RS();
 B(radioOn?X("Apagar la radio","Turn the radio off"):X("Encender la radio","Turn the radio on"),()=>{radioSet(!radioOn);return true});
 B(X("Siguiente emisora","Next station")+" ("+L(RST[(r.st+1)%RST.length].n)+")",()=>{radioStation(1);return true});
 B(X("Subir volumen","Volume up")+" ("+r.vol+"/10)",()=>{radioVol(1);return true});
 B(X("Bajar volumen","Volume down"),()=>{radioVol(-1);return true})}
const _rf=new THREE.Vector3();
function radioTick(){if(!RA||!radioOn)return;const l=RA.a.listener,p=cam.position;cam.getWorldDirection(_rf);
 if(l.positionX){const t=RA.a.currentTime;l.positionX.setTargetAtTime(p.x,t,.03);l.positionY.setTargetAtTime(p.y,t,.03);l.positionZ.setTargetAtTime(p.z,t,.03);l.forwardX.setTargetAtTime(_rf.x,t,.03);l.forwardY.setTargetAtTime(_rf.y,t,.03);l.forwardZ.setTargetAtTime(_rf.z,t,.03);l.upX.value=0;l.upY.value=1;l.upZ.value=0}
 else{l.setPosition(p.x,p.y,p.z);l.setOrientation(_rf.x,_rf.y,_rf.z,0,1,0)}}
