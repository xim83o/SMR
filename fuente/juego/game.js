const REPON=true;
let canT=0,litterG=null;
function canM(full){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.033,.033,.115,20),std(0xc81e1e,.35,.4,{map:ctex(128,64,(c,w,h)=>{c.fillStyle="#c81e1e";c.fillRect(0,0,w,h);c.fillStyle="#fff";c.font="bold 20px Arial";c.fillText("NEO",8,30);c.font="bold 14px Arial";c.fillText("COLA",12,48);c.fillStyle="#22d3ee";c.fillRect(0,54,w,4)})}));g.add(b);for(const y of[.0575,-.0575]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.03,.031,.008,20),std(0xd4d4d8,.25,1));r.position.y=y+(y>0?.004:-.004);g.add(r)}const tab=box(.012,.002,.02,std(0xd4d4d8,.3,1),0,.066,.01,g,false);if(!full)tab.rotation.x=-.9;return g}

/* =====================================================================
   JUEGO · interacción, interfaz y flujo
   ===================================================================== */
const $=id=>document.getElementById(id);
const nameOf=k=>{if(!k)return"";if(k.startsWith("obj:")){const id=k.slice(4);if(id==="panel")return L(NAMES.panel);if(id==="cooler")return X("Disipador","Heatsink");const it=G&&G.s.bench.find(i=>i.id===id);return it?INAME(it):""}
 if(k.startsWith("grom:"))return X("Pasacables de goma","Rubber grommet");if(k==="vport:board")return X("Salida HDMI de la placa base","Motherboard HDMI output");if(k==="vport:gpu")return X("Salida HDMI de la tarjeta gráfica","Graphics card HDMI output");
 if(k.startsWith("box:"))return L(PROD[k.slice(4)].n)+` · ×${S.stock[k.slice(4)]||0}`;if(k.startsWith("pkg:"))return L(NM.pkg);if(k==="cust")return cust&&G?G.c.who.n:"";if(k.startsWith("tool:"))return L(TOOLNM[k.slice(5)]).replace(/^./,c=>c.toUpperCase());if(k.startsWith("hdr:"))return X("Hueco del conector · ","Connector socket · ")+L(CONN[k.slice(4)].n);return CONN[k]?L(CONN[k].n):NM[k]?L(NM[k]):k};
const TOOLNM={screwdriver:["destornillador","screwdriver"],air:["aire comprimido","compressed air"],alcohol:["alcohol isopropílico","isopropyl alcohol"],paste:["jeringa de pasta térmica","thermal paste syringe"]};
const handKind=()=>!hand?null:hand.t==="item"?(G.s.bench.find(i=>i.id===hand.id)||{}).kind:hand.t;
const handItem=()=>hand&&hand.t==="item"?G.s.bench.find(i=>i.id===hand.id):null;
const say=(es,en)=>G?blk(es,en):(toast("info","🚫 "+X(es,en)),false);
const busy=()=>blk("Tienes las manos ocupadas: suelta lo que llevas (Q) o déjalo en una superficie.","Your hands are full: drop what you carry (Q) or put it on a surface.");
const SLOTK={cpu:k=>k==="socket"&&!G.s.cpu.in,ram:k=>/^r\d$/.test(k)&&!G.s.slot[k],gpu:k=>k==="gpu"&&!G.s.slot.gpu,ssd:k=>k==="ssd"&&!G.s.slot.ssd,psu:k=>k==="psu"&&!G.s.slot.psu,cooler:k=>(k==="cpu"||k==="socket")&&!G.s.cooler.mounted,panel:k=>k==="panelSlot"};

/* lista de acciones para lo que miras */
function acts(k){
 const o=[],s=G?G.s:null;const B=(t,f,ins)=>o.push({t,f,ins});const D=(x,p,id)=>()=>A(x,p===undefined?k:p,id);
 const sh=(a)=>{const key=k+":"+ver;G.sh=G.sh||{};if(!(key in G.sh))G.sh[key]=Math.random()<.5;return G.sh[key]?a.reverse():a};
 if(k==="cust"){if(G&&cust&&cust.at)B(X("Hablar con ","Talk to ")+G.c.who.n,()=>{if(G.ph==="pickup"&&G.pcAt==="counter"){G.ph="deliver";G.exp=shuf([0,1,2])}openUI("talk")});return o}
 if(0){B(X("Hablar con ","Talk to ")+G.c.who.n,()=>openUI("talk"));return o}
 if(k==="vend"){B(X("Comprar una Neo-Cola (1 €)","Buy a Neo-Cola (1 €)"),()=>{if(S.money<1)return say("No tienes ni 1 €.","You don't even have 1 €.");if(hand)return busy();S.money-=1;save();hand={t:"can",full:true};ver++;tone(300,.08,"square",.05);tone(180,.25,"triangle",.08,.35);toast("ok","🥤 "+X("Clonc. Sale una Neo-Cola bien fría (−1 €). Haz clic para bebértela.","Clunk. An ice-cold Neo-Cola drops out (−1 €). Click to drink it.")); return true});return o}
 if(k==="bin"){if(hand&&hand.t==="can")B(X("Tirar la lata a la papelera","Throw the can in the bin"),()=>{const f=hand.full;hand=null;ver++;tone(900,.05,"triangle",.05);tone(600,.08,"triangle",.05,.06);toast("ok","♻ "+X(f?"Tiras la lata llena… ¡qué desperdicio!":"Lata a la papelera. ¡Bien hecho!",f?"You bin a full can… what a waste!":"Can in the bin. Well done!"));return true},true);else B(X("Papelera","Bin"),()=>say("Está vacía.","It's empty."));return o}
 if(k==="litter"){B(X("Recoger la lata del suelo","Pick up the can"),()=>{if(hand)return busy();litterG&&scene.remove(litterG);litterG=null;hand={t:"can",full:false};ver++;sfx.pick();return true});return o}
 if(k==="radio"){radioActs(B);return o}
 if(k==="book"){B(X("Leer el manual del técnico","Read the technician's handbook"),()=>guideAct("book"));return o}
 if(k==="orderpc"){B(X("Usar: tienda online de piezas","Use: online parts store"),()=>openUI("shop"));return o}
 if(k.startsWith("pkg:")){B(X("Abrir el paquete y guardar en el almacén","Open the parcel and shelve it"),()=>openPkg(+k.slice(4)));return o}
 if(k==="phone"){if(!G||G.ph==="arrive"||G.ph==="talk"){B(X("Teléfono (no hay ninguna reparación en curso)","Phone (no repair in progress)"),()=>say("No hay ningún equipo en reparación.","No machine under repair."))}else{B(X("Llamar al cliente: presupuesto","Call the customer: quote")+(s.quote?" ✔ "+s.quote.total+" €":""),()=>openUI("quote"));B(X("Llamar al cliente: ya está listo","Call the customer: it's ready"),()=>{if(callCustomer3d())return true})}return o}
 if(k.startsWith("tool:")){const t=k.slice(5);B(X("Coger ","Pick up ")+L(TOOLNM[t]),()=>{if(hand)return busy();hand={t:"tool",k:t};sfx.pick();return true},true);return o}
 if(k.startsWith("box:")){const p=k.slice(4);if(p==="paste"){B(X("Coger la jeringa de pasta térmica","Take the thermal paste syringe"),()=>{if(hand)return busy();if(!(S.stock.paste>0))return say("No queda pasta térmica: pídela por internet.","No thermal paste left: order it online.");hand={t:"tool",k:"paste"};sfx.pick();return true},true)}else B(X("Coger una unidad","Take one unit"),()=>{if(!G||G.ph==="arrive"||G.ph==="talk")return say("No hay ningún equipo en el taller.","No machine in the workshop.");if(hand)return busy();if(A("take",p)){const it=G.s.bench[G.s.bench.length-1];hand={t:"item",id:it.id,rot:it.kind==="ram"&&Math.random()<.5?2:0};sfx.pick()}},true);return o}
 if(k==="shelf"){const it=handItem();if(it&&it.prod)B(X("Devolver al almacén","Return to stock"),()=>{G.s.bench=G.s.bench.filter(i=>i.id!==it.id);S.stock[it.prod]=(S.stock[it.prod]||0)+1;save();hand=null;sfx.drop()},true);return o}
 if(!G)return o;
 if(k.startsWith("obj:")){B(X("Coger","Pick up"),()=>{if(hand)return busy();const id=k.slice(4);hand=id==="panel"?{t:"panel"}:id==="cooler"?{t:"cooler"}:id==="cpu"?{t:"cpu",rot:Math.random()*4|0}:{t:"item",id,rot:(G.s.bench.find(i=>i.id===id)||{}).kind==="ram"&&Math.random()<.5?2:0};delete G.loose[id];sfx.pick()},true);return o}
 if(k==="stripsw"){B(stripOn?X("Apagar la regleta","Switch the strip off"):X("Encender la regleta","Switch the strip on"),()=>{stripOn=!stripOn;au();tone(stripOn?900:500,.03,"square",.05);if(G&&!stripOn&&G.s.on){G.s.on=false;G.screen=null;log("ko","Apagas la regleta con el equipo encendido: se apaga de golpe. Mejor apágalo antes con el botón.","You switch the strip off with the PC running: it cuts out. Better shut it down first.")}stripLook();ver++;return true});return o}
 if(k==="strap"){B(s.strap?X("Quitarte la pulsera","Take off the strap"):X("Ponerte la pulsera y pinzarla al chasis","Wear the strap and clip it to the chassis"),D("strap"));return o}
 if(k==="tester"){B(X("Probar la fuente (24 pines al probador)","Test the PSU (24-pin to the tester)"),D("tester"));return o}
 if(k==="monitor"){B(X("Entrar en la BIOS (SUPR al arrancar)","Enter BIOS (DEL at boot)"),D("bios"));B(X("Lanzar prueba de estrés","Run a stress test"),D("stress"));return o}
 if(k==="case"){if(G.pcAt==="bench")B(X("Girar la torre","Turn the tower")+" (R)",()=>{rotPC();return true});B(X("Coger la torre","Pick up the tower"),pickPC,true);return o}
 if(k==="power"){B(s.on?X("Apagar","Switch off"):X("Pulsar el botón de encendido","Press the power button"),D("boot"));B(X("Mantener pulsado (descargar condensadores)","Hold it down (drain capacitors)"),D("drain"));return o}
 // ranuras vacías con una pieza en la mano
 const hk=handKind();
 if(hk&&SLOTK[hk]&&SLOTK[hk](k)){const it=handItem();const tl=ELT()&&["ram","gpu","psu"].includes(hk)&&!rtilt()?(TOUCH?X(" (antes gírala con el botón Girar)"," (first turn it with the Turn button)"):X(" (antes gírala con R para inclinarla)"," (first turn it with R to tilt it)")):"";
  if(hk==="ram")B(X("Insertar el módulo en ","Insert the module into ")+L(NAMES[k])+tl,()=>{if(A("ramIn",k,it.id)){hand=null;return true}},true);
  if(hk==="gpu")B(X("Insertar la gráfica en la PCIe x16","Seat the card in the PCIe x16")+tl,()=>{if(A("gpuIn",k,it.id)){hand=null;return true}},true);
  if(hk==="ssd")B(X("Colocar el disco en la bahía","Place the drive in the bay"),()=>{if(A("ssdIn",k,it.id)){hand=null;return true}},true);
  if(hk==="psu")B(X("Colocar la fuente","Fit the PSU")+tl,()=>{if(A("psuIn",k,it.id)){hand=null;return true}},true);
  if(hk==="cooler")B(X("Colocar el disipador recto","Place the heatsink straight"),()=>{if(A("mount")){hand=null;return true}},true);
  if(hk==="cpu")B(X("Colocar el procesador (gíralo con R para alinear el triángulo)","Place the processor (turn it with R to align the triangle)"),()=>{if(A("cpuIn",rq()||(ELT()&&!rtilt())?"bad":"good")){hand=null;return true}},true);
  if(hk==="panel")B(X("Poner la tapa y deslizarla","Fit and slide the panel"),()=>{if(A("panel")){hand=null;return true}},true);
 }
 if(k.startsWith("grom:")){const gi=+k.slice(5);if(hand&&hand.t==="cable")B(X("Pasar el cable por este pasacables","Route the cable through this grommet"),()=>{A("route",hand.k,gi);ver++;return true},true);return o}
 if(k.startsWith("hdr:")){const ck=k.slice(4);if(hand&&hand.t==="cable"&&hand.k===ck)B(X("Conectar hasta el clic","Connect until it clicks"),()=>{if(A("plugin",ck)){hand=null;ver++;return true}},true);return o}
 if(CONN[k]){const st=s.conn[k],c=CONN[k];
  if(st==="on"||st==="loose"){sh([[c.latch?X("Presionar la pestaña y soltar","Press the latch and release"):X("Tirar del conector","Pull by the connector"),"unplugOK"],[c.latch?X("Tirar fuerte del cable","Yank the cable"):X("Tirar de los cables","Pull the wires"),"unplugBAD"]]).forEach(([t,x])=>B(t,D(x)));if(st==="loose")B(X("Presionar a fondo hasta el clic","Push fully home until it clicks"),D("seat"))}
  else if(st==="off")B(X("Coger el conector","Pick up the connector"),()=>{if(hand)return busy();hand={t:"cable",k};ver++;sfx.pick();return true},true);return o}
 const out=(x,f)=>()=>{if(hand)return busy();if(A(x,k)){f();sfx.pick();return true}};
 switch(k){
 case"cord":B(s.plugged?X("Desenchufar","Unplug"):X("Enchufar","Plug in"),D("cord"));break;
 case"video":B(X("Desconectar el HDMI","Unplug the HDMI"),D("video",null));B(X("Pasar el HDMI a la placa base","Move HDMI to the motherboard"),D("video","board"));if(s.slot.gpu)B(X("Pasar el HDMI a la gráfica","Move HDMI to the graphics card"),D("video","gpu"));break;
  case"vport:board":B(X("Conectar aquí el HDMI del monitor","Plug the monitor HDMI here"),D("video","board"));break;
  case"vport:gpu":B(X("Conectar aquí el HDMI del monitor","Plug the monitor HDMI here"),D("video","gpu"));break;
 case"ts0":case"ts1":B(s.ts[+k[2]]?X("Desenroscar","Unscrew"):X("Atornillar","Screw in"),D("ts",k,k[2]));break;
 case"panel":B(X("Deslizar y quitar la tapa","Slide off the panel"),out("panel",()=>{hand={t:"panel"}}),true);break;
 case"gpuScrew":B(s.gpuScrew?X("Quitar el tornillo","Remove the screw"):X("Poner el tornillo","Fit the screw"),D("gpuScrew"));break;
 case"psuScrews":B(s.psuScrews?X("Quitar los 4 tornillos","Remove the 4 screws"):X("Poner los 4 tornillos","Fit the 4 screws"),D("psuScrews"));break;
 case"cooler":{const c=s.cooler;sh([[X("Aire comprimido sujetando las aspas","Compressed air holding the blades"),"cleanOK"],[X("Aire comprimido a chorro","Compressed air, full blast"),"cleanBAD"]]).forEach(([t,x])=>B(t,D(x)));
  if(c.mounted){B(c.tight?X("Aflojar tornillos en cruz","Loosen screws crosswise"):X("Apretar tornillos en cruz","Tighten screws crosswise"),D(c.tight?"loosen":"tighten"));B(X("Girar y levantar el disipador","Twist and lift the heatsink"),out("lift",()=>{hand={t:"cooler"}}),true)}
  break}
 case"cpu":case"socket":{if(s.cooler.mounted)break;const u=s.cpu;
  if(u.in&&s.cooler.paste!=="none")B(X("Limpiar la pasta con alcohol isopropílico","Wipe the paste with isopropyl alcohol"),D("wipe"));
  if(u.in&&u.lever==="closed"&&s.cooler.paste==="none")B(X("Aplicar pasta (tamaño guisante)","Apply paste (pea-size)"),D("pasteOn"));
  if(!hand)B(u.lever==="open"?X("Bajar la tapa y cerrar la palanca","Lower the plate and close the lever"):X("Abrir la palanca y la tapa del zócalo","Open the socket lever and plate"),D("lever"));
  if(u.in&&u.lever==="open")B(X("Sacar el procesador por los bordes","Lift the processor out by its edges"),out("cpuOut",()=>{hand={t:"cpu",rot:1+(Math.random()*3|0)}}),true);break}
 case"gpu":if(s.slot.gpu){B(s.gpuLatch==="open"?X("Soltar la pestaña de la ranura","Release the slot latch"):X("Presionar la pestaña de la ranura","Press the slot latch"),D("gpuLatch"));B(X("Extraer la gráfica","Remove the card"),out("gpuOut",()=>{hand={t:"item",id:G.s.bench[G.s.bench.length-1].id}}),true)}break;
 case"ssd":if(s.slot.ssd){B(s.ssdScrews?X("Quitar tornillos","Remove screws"):X("Poner tornillos","Fit screws"),D("ssdScrews"));B(X("Extraer el SSD","Remove the SSD"),out("ssdOut",()=>{hand={t:"item",id:G.s.bench[G.s.bench.length-1].id}}),true)}break;
 case"psu":if(s.slot.psu){B(X("Extraer la fuente","Remove the PSU"),out("psuOut",()=>{hand={t:"item",id:G.s.bench[G.s.bench.length-1].id}}),true);B(X("Abrir la fuente para mirar dentro","Open the PSU to look inside"),D("psuOpen"))}break;
 default:if(/^r\d$/.test(k)){B(s.clip[k]==="open"?X("Cerrar clips","Close clips"):X("Abrir clips","Open clips"),D("clips"));if(s.slot[k])B(X("Extraer el módulo","Remove the module"),out("ramOut",()=>{hand={t:"item",id:G.s.bench[G.s.bench.length-1].id}}),true)}
 }
 return o;
}
const descOf=k=>{if(!G)return"";if(k==="case"||k==="power")return G.s.on?X("Encendido.","On."):X("Apagado.","Off.");if(k==="strap")return G.s.strap?X("La llevas puesta en la muñeca, pinzada al chasis.","On your wrist, clipped to the chassis."):"";if(k==="stripsw")return stripOn?X("Encendida (luz roja).","On (red light)."):X("Apagada.","Off.");if(k==="radio")return radioOn?L(RST[RS().st].n)+" · "+RST[RS().st].f+" FM · vol "+RS().vol+"/10":X("Apagada.","Off.");if(k==="cust")return"";if(k.startsWith("obj:")||k.startsWith("box:")||k.startsWith("pkg:"))return"";if(NAMES[k]||CONN[k])return look(k);return""};

/* ---------- apuntar ---------- */
const ray=new THREE.Raycaster();ray.far=2.1;const C0=new THREE.Vector2(0,0);
let aim=null,aimPt=null,aimSurf=null,sel=0;
function hsOf(o){while(o){if(o.userData.hs)return o.userData.hs;if(o.userData.surf)return null;o=o.parent}return null}
function updAim(){ray.setFromCamera(C0,cam);ray.far=zoom?2.6:2.1;const hits=ray.intersectObjects(scene.children,true).filter(h=>{let o=h.object;while(o){if(o===handG||o===ghost)return false;o=o.parent}return h.object.visible!==false||h.object.material===M.hot});
 let a=null,pt=null,surf=null;for(const h of hits){if(h.object.material===M.hot||h.object.userData.hs){a=h.object.userData.hs||hsOf(h.object);pt=h.point;break}const hs=hsOf(h.object);if(hs){a=hs;pt=h.point;break}if(h.object.userData.surf){surf={k:h.object.userData.surf,p:h.point,n:h.face?h.face.normal:null};break}if(h.object.isMesh)break}
 if(a!==aim)sel=0;aim=a;aimPt=pt;aimSurf=surf}

/* ---------- fantasma al encajar ---------- */
let ghost=null;
function updGhost(){const hk=handKind();const want=aim&&hk&&SLOTK[hk]&&G&&G.pcAt==="bench"&&SLOTK[hk](aim)&&aim!=="panelSlot"?aim:hk==="panel"&&aim==="panelSlot"?"panelSlot":null;
 const BD=pcRoot.userData.body||pcRoot;if(!want){if(ghost){if(ghost.parent)ghost.parent.remove(ghost);ghost=null}return}
 if(ghost&&ghost.userData.k===want+hk+(hand.rot||0)&&ghost.parent===BD)return;if(ghost&&ghost.parent)ghost.parent.remove(ghost);
 const it=handItem();const m=hk==="panel"?panelM():hk==="cooler"?coolerM(G.s.cooler):hk==="cpu"?cpuM():partM(it);const rw=rq(),mis=ELT()&&["ram","gpu","cpu","psu","cooler"].includes(hk)&&!rtilt();const bad=mis||(it&&((it.kind==="ram"&&it.ddr!==4)||(it.kind==="ssd"&&it.form==="m2")))||(rw&&(hk==="ram"||hk==="gpu"||hk==="cpu"))
 m.traverse(o=>{if(o.isMesh){o.material=bad?M.ghostBad:M.ghost;o.castShadow=false}});place(m,slotT(want==="panelSlot"?"panelSlot":hk==="ram"?want:hk));if(rw&&hk==="cpu")m.rotateX(rw*Math.PI/2);if(mis)m.rotateX(ETH);m.userData.k=want+hk+(hand.rot||0);ghost=m;BD.add(m)}

/* ---------- mano ---------- */
let handBuilt=null;
function buildHand(){const key=hand?JSON.stringify(hand)+ver:"";if(key===handBuilt)return;handBuilt=key;
 if(pcRoot.parent===handG&&(!hand||hand.t!=="pc")){handG.remove(pcRoot);scene.add(pcRoot)}
 for(const c of[...handG.children])if(c!==pcRoot)handG.remove(c);
 if(!hand)return;
 if(hand.t==="can"){const c=canM(hand.full);c.name="can";c.position.set(.2,-.24,-.5);c.rotation.set(.1,0,-.1);c.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=5}});handG.add(c);return}
 if(hand.t==="pc"){handG.add(pcRoot);pcRoot.position.set(.02,-.5,-.62);pcRoot.rotation.set(0,-Math.PI/2+.25,0);return}
 if(hand.t==="tool"){const m=toolM(hand.k);const w=new THREE.Group();w.add(m);const c={screwdriver:[.1,-.1,-.25,.9,0,.5],air:[.13,-.2,-.32,.2,-.3,0],alcohol:[.13,-.2,-.32,.1,-.3,0],paste:[.1,-.08,-.22,1.1,0,.4]}[hand.k];w.position.set(c[0],c[1],c[2]);w.rotation.set(c[3],c[4],c[5]);w.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=5}});handG.add(w);return}
 if(hand.t==="cable"){const m=gm(PLUGN[hand.k]||"phdmi")||box(.02,.02,.03,M.black,0,0,0);const w=new THREE.Group();w.add(m);m.scale.setScalar(1.6);w.position.set(.1,-.09,-.22);w.rotation.set(.4,-.6,0);w.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=5}});handG.add(w);return}
 const it=handItem();const k=handKind();const m=k==="panel"?panelM():k==="cooler"?coolerM(G.s.cooler):k==="cpu"?cpuM():partM(it);const w=new THREE.Group();w.add(m);
 const cfg={ram:[.12,-.1,-.25,.3,-.5,0],gpu:[.13,-.15,-.36,.5,-.4,0],psu:[.15,-.2,-.4,.2,-.4,0],ssd:[.12,-.12,-.3,.6,-.3,0],cooler:[.13,-.15,-.33,.1,-.5,0],cpu:[.1,-.08,-.2,0,-1.2,.9],panel:[.2,-.28,-.55,0,-.2,0]}[k]||[.12,-.12,-.3,0,0,0];
 w.position.set(cfg[0],cfg[1],cfg[2]);w.rotation.set(cfg[3],cfg[4],cfg[5]);const rq_=(ELT()?((hand.rot||0)>>1):(hand.rot||0))*Math.PI/2;if(k==="cpu")m.rotation.x+=rq_;else m.rotation.y+=rq_;if(rtilt())w.rotation.x-=ETH;w.traverse(o=>{if(o.isMesh){o.castShadow=false;o.renderOrder=5}});handG.add(w)}

/* ---------- la torre: coger, dejar, girar ---------- */
function pickPC(){const s=G.s;if(hand)return busy();
 if(s.plugged)return blk("Desenchufa antes el cable de corriente (parte trasera; R para girar la torre).","Unplug the power cord first (at the back; R turns the tower).");
 if(G.pcAt==="bench"&&s.video)return blk("Desconecta antes el HDMI del monitor (parte trasera).","Unplug the monitor HDMI first (at the back).");
 if(!s.panel||!s.ts[0]||!s.ts[1])return blk("Cierra el equipo (tapa y sus dos tornillos) antes de moverlo.","Close the machine (panel and both screws) before moving it.");
 if(looseList().length&&G.pcAt==="bench"&&G.ph!=="pickup"){}
 hand={t:"pc"};G.pcAt="hand";sfx.pick();return true}
function dropPC(where){if(where!=="bench"&&where!=="counter")return blk("Deja la torre sobre la mesa del taller o sobre el mostrador.","Put the tower on the workshop bench or on the counter.");
 hand=null;G.pcAt=where;const s=G.s;
 if(where==="bench"){if(s.vidHome===undefined)s.vidHome=s.video;s.plugged=false;s.video=null;s.on=false;G.screen=null;log("info","Dejas la torre en la alfombrilla antiestática. Para probarla tendrás que conectarle tú el cable de corriente y el HDMI del monitor (parte trasera; R para girarla).","You put the tower on the anti-static mat. To test it you must connect the power cord and the monitor HDMI yourself (at the back; R turns it).")}
 else{s.plugged=false;log("info","Dejas la torre sobre el mostrador.","You put the tower on the counter.")}
 sfx.drop();return true}
function rotPC(){if(!G||G.pcAt!=="bench")return;G.rot=(G.rot+1)%4;tone(300,.05,"triangle",.04)}

/* ---------- ejecutar ---------- */
function doAct(i){if(!aim)return;const list=acts(aim);const a=list[i];if(!a)return;au();
 const before=G?G.s.log.length:0;const r=a.f();ver++;after(before)}
function after(before){if(G&&G.s.last&&G.s.last!==lastBoot){lastBoot=G.s.last;const r=lastBoot;if(r.beep)beeps(3,/larg|long/.test(r.beep));else if(r.led)tone(1000,.12,"square",.04)}save()}
let lastBoot=null;
function primary(){au();
 if(hand&&hand.t==="can"&&aim!=="bin"){if(canT>0)return;if(hand.full){canT=1.7;tone(140,.12,"sine",.06,.5);tone(120,.12,"sine",.06,.8);tone(140,.12,"sine",.06,1.1);setTimeout(()=>{if(hand&&hand.t==="can"){hand.full=false;ver++;toast("ok","🥤 "+X("Ahhh… Lata vacía: tírala a la papelera del mostrador.","Ahhh… Empty can: throw it in the bin by the counter."))}},1700)}else say("La lata está vacía: tírala a la papelera.","The can is empty: throw it in the bin.");return}
 if(hand&&hand.t==="pc"){if(aimSurf)dropPC(aimSurf.k);else blk("Mira a la mesa del taller o al mostrador para dejar la torre.","Look at the workshop bench or the counter to put the tower down.");ver++;return}
 if(aim){const list=acts(aim);if(hand){const ins=list.find(a=>a.ins);if(ins){ins.f();ver++;after();return}}if(list.length){doAct(Math.min(sel,list.length-1));return}}
 if(hand&&aimSurf)dropAt(aimSurf);
}
function dropAt(sf){if(!hand||hand.t==="pc")return;if(hand.t==="cable"||hand.t==="tool"){if(hand.t==="tool")toast("info","↩ "+X("Devuelves la herramienta a su sitio.","You put the tool back."));hand=null;ver++;sfx.drop();return}const key=hand.t==="item"?hand.id:hand.t;if(sf.n&&sf.n.y<.5)return;G.loose[key]={p:sf.p.clone(),ry:P.yaw+Math.PI};hand=null;ver++;sfx.drop()}
function dropHere(){if(!hand)return;if(hand.t==="can"){if(litterG)scene.remove(litterG);litterG=canM(false);litterG.rotation.z=Math.PI/2;litterG.position.set(P.p.x-Math.sin(P.yaw)*.6,.035,P.p.z-Math.cos(P.yaw)*.6);litterG.traverse(o=>o.userData.hs="litter");scene.add(litterG);hand=null;ver++;tone(700,.05,"triangle",.05);S.rep=Math.max(0,S.rep-2);save();toast("ko","🗑 "+X("Tiras la lata al suelo. Los clientes lo ven: −2 de reputación.","You drop the can on the floor. Customers notice: −2 reputation."));return}if(hand.t==="cable"||hand.t==="tool"){if(hand.t==="tool")toast("info","↩ "+X("Devuelves la herramienta a su sitio.","You put the tool back."));hand=null;ver++;sfx.drop();return}if(hand.t==="pc"){if(aimSurf)dropPC(aimSurf.k);else blk("Mira a la mesa del taller o al mostrador.","Look at the bench or the counter.");ver++;return}
 if(aimSurf)return dropAt(aimSurf);const key=hand.t==="item"?hand.id:hand.t;const p=P.p.clone().add(V(-Math.sin(P.yaw)*.5,0,-Math.cos(P.yaw)*.5));p.y=0;G.loose[key]={p,ry:P.yaw};hand=null;ver++;sfx.drop()}

/* ---------- flujo de clientes ---------- */
let nextAt=0;
function spawnCase(){let pool=CASES.filter(c=>c.d<=tier()&&!S.seen.includes(c.id));if(!pool.length)pool=CASES.filter(c=>c.d<=tier());const c=pool[Math.random()*pool.length|0];
 G={c,s:newPC(c),ph:"arrive",chat:[],asked:[],notes:[],repAdj:0,screen:null,res:null,exp:null,pcAt:"none",rot:0,loose:{},sh:{}};initRoute(G.s);if(G.s.slot.r4)G.s.slot.r4.stk=true;
 hand=null;lastLog=0;ver++;c.intro.forEach(t=>G.chat.push({w:"c",t}));
 custEnter(c.who,()=>{cust.at=true;G.ph="talk";toast("big","🔔 "+X(`${c.who.n} te espera en el mostrador.`,`${c.who.n} is waiting at the counter.`))})}
function callCustomer3d(){const s=G.s;if(G.ph==="pickup"||G.ph==="deliver")return blk("El cliente ya viene de camino.","The customer is already on the way.");
 if(!s.quote)return blk("Antes de entregar, el cliente debe aceptar un presupuesto (aunque sea solo mano de obra).","Before handover, the customer must accept a quote (even labour only).");
 if(!s.panel||!s.ts[0]||!s.ts[1])return blk("Cierra el equipo: tapa puesta y sus dos tornillos traseros.","Close the PC: panel on and both rear screws in.");
 if(!s.slot.psu||!s.slot.ssd||(s.hadGpu&&!s.slot.gpu)||!s.cooler.mounted)return blk("Faltan piezas por montar en el equipo.","Some parts still need to be refitted.");
 G.ph="pickup";log("ok","📞 Llamas al cliente: viene a recogerlo. Lleva la torre al mostrador.","📞 You call the customer: they're coming to collect it. Take the tower to the counter.");
 setTimeout(()=>custEnter(G.c.who,()=>{cust.at=true;G.chat.push({w:"c",t:["¡Hola otra vez! Me ha llamado, ¿ya está? ¿Qué le pasaba?","Hello again! You called — is it ready? What was wrong with it?"]});toast("big","🔔 "+X(`${G.c.who.n} ha llegado a por su equipo.`,`${G.c.who.n} has come to collect the machine.`))}),2500);return true}

// ---- animación de clientes: andar natural, espera, impaciencia y reacción
const JN=["lL","lR","kL","kR","aL","aR","eL","eR","hd"];
const PO={stand:{aL:[0,0,-.06],aR:[0,0,.06],eL:[-.14,0,0],eR:[-.14,0,0]},
 watch:{aL:[-.55,0,.1],eL:[-1.95,.55,0],aR:[0,0,.06],eR:[-.14,0,0],hd:[.38,-.28,0]},
 cross:{aL:[-.32,0,.14],eL:[-1.5,1.25,0],aR:[-.4,0,-.14],eR:[-1.55,-1.22,0],hd:[-.05,0,.05]},
 shift:{aL:[0,0,-.06],aR:[0,0,.06],eL:[-.14,0,0],eR:[-.14,0,0],lR:[-.06,0,.03],kR:[.22,0,0],lL:[0,0,-.02],hd:[.12,.15,.09]},
 hips:{aL:[.12,0,-.6],eL:[-1.15,1.35,0],aR:[.12,0,.6],eR:[-1.15,-1.35,0]},
 happy:{aL:[0,0,-.08],eL:[-.2,0,0],aR:[-1.05,0,-.08],eR:[-1.05,-.2,0]}};
function setJ(u,k,v,f){const j=u[k];if(!j)return;j.rotation.x+=(v[0]-j.rotation.x)*f;j.rotation.y+=(v[1]-j.rotation.y)*f;j.rotation.z+=(v[2]-j.rotation.z)*f}
function animCust(dt){if(!cust)return;const o=cust.o,u=o.userData;cust.t+=dt;const T={};JN.forEach(k=>T[k]=[0,0,0]);let by=0,f=Math.min(1,dt*6);
 if(cust.path){const tgt=cust.path[cust.i];const dx=tgt.x-o.position.x,dz=tgt.z-o.position.z,d=Math.hypot(dx,dz);
  if(d<.05){cust.i++;if(cust.i>=cust.path.length){const cb=cust.cb;cust.path=null;o.rotation.y=Math.PI;o.rotation.z=0;cust.wait=0;cb&&cb()}}
  else{const s=Math.min(d,1.15*dt);o.position.x+=dx/d*s;o.position.z+=dz/d*s;const ry=Math.atan2(dx,dz);let e=ry-o.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));o.rotation.y+=e*Math.min(1,dt*8);
   cust.ph=(cust.ph||0)+dt*7;const ph=cust.ph,sn=Math.sin(ph),cs=Math.cos(ph);
   T.lL=[.3*sn,0,0];T.lR=[-.3*sn,0,0];T.kL=[.06+.62*Math.max(0,-cs),0,0];T.kR=[.06+.62*Math.max(0,cs),0,0];
   T.aL=[-.32*sn,0,-.07];T.aR=[.32*sn,0,.07];T.eL=[-.28-.18*Math.max(0,sn),0,0];T.eR=[-.28-.18*Math.max(0,-sn),0,0];T.hd=[.04,-.05*sn,.02*sn];
   by=-.032*(1-Math.abs(cs));o.rotation.z=.025*sn;f=Math.min(1,dt*18)}}
 if(!cust)return;
 if(!cust.path){o.rotation.z=0;const br=Math.sin(cust.t*1.7);let PS=PO.stand;
  if(cust.react){const r=cust.react;r.t+=dt;if(r.k==="happy"){PS=PO.happy;by=Math.max(0,Math.sin(r.t*9))*.035*Math.max(0,1-r.t/1.6);T.hd=[.18*Math.sin(r.t*8)*Math.max(0,1-r.t/2),0,0]}
   else{PS=PO.hips;T.hd=[.08,.4*Math.sin(r.t*8)*Math.max(0,1-r.t/2),0]}}
  else if(cust.at){if(!UI)cust.wait=(cust.wait||0)+dt;else if(UI.k!=="pause")cust.wait=0;
   if(cust.wait>18){const c=Math.floor((cust.wait-18)/4.5)%3;PS=[PO.watch,PO.cross,PO.shift][c];if(c===2)T.hd=[0,0,0]}}
  Object.assign(T,PS);if(!PS.hd&&!cust.react)T.hd=[.03*br,0,0];
  T.aL=[T.aL[0],T.aL[1],T.aL[2]-.012*br];T.aR=[T.aR[0],T.aR[1],T.aR[2]+.012*br];
  if(cust.at||cust.react){const ry=o.rotation.y;const tr=Math.atan2(P.p.x-o.position.x,P.p.z-o.position.z);let e=tr-ry;e=Math.atan2(Math.sin(e),Math.cos(e));o.rotation.y+=e*Math.min(1,dt*5);o.rotation.x=0;o.rotation.z=0}}
 o.position.y+=(by-o.position.y)*Math.min(1,dt*18);JN.forEach(k=>setJ(u,k,T[k],f))}
function finishCase(){const r=G.res;G.pcAt="none";hand=null;G.loose={};G.s.bench=[];ver++;if(cust)cust.react={k:r&&r.fixed?"happy":"angry",t:0};closeUI();setTimeout(()=>custLeave(()=>{G=null;ver++;nextAt=performance.now()+6000}),2800)}
function openPkg(i){const p=S.pend[i];if(!p||!p.dl)return;Object.keys(p.c).forEach(k=>{if(p.c[k])S.stock[k]=(S.stock[k]||0)+p.c[k]*(PROD[k].uses||1)});S.pend.splice(i,1);save();toast("ok","📦 "+X("Paquete abierto: piezas en la estantería del almacén.","Parcel opened: parts on the stock shelf."));sfx.pick();ver++}

/* ---------- tutor / objetivo ---------- */
function goal(){
 if(!G)return X("Espera al siguiente cliente… Mientras, puedes pedir piezas en el ordenador de pedidos.","Wait for the next customer… Meanwhile you can order parts at the ordering computer.");
 const s=G.s;
 if(G.ph==="arrive")return X("Un cliente está entrando en la tienda.","A customer is coming in.");
 if(G.ph==="talk")return X("Ve al mostrador y habla con el cliente (míralo y pulsa E). Pregunta para anotar pistas en el resguardo.","Go to the counter and talk to the customer (look at them, press E). Ask questions to note clues.");
 if(G.ph==="result")return"";
 if(G.ph==="pickup"||G.ph==="deliver"){if(G.pcAt!=="counter")return X("El cliente viene a recogerlo: desenchufa la torre y llévala al mostrador.","The customer is coming: unplug the tower and take it to the counter.");return X("Habla con el cliente y explícale qué le pasaba.","Talk to the customer and explain what was wrong.")}
 if(G.pcAt==="counter")return X("Coge la torre del mostrador (E) y llévala a la mesa del taller.","Pick up the tower from the counter (E) and take it to the workshop bench.");
 if(G.pcAt==="hand")return X("Mira a la alfombrilla de la mesa del taller y haz clic para dejar la torre.","Look at the bench mat and click to put the tower down.");
 if(!S.guide)return X("Diagnostica y repara. Teléfono: presupuesto y aviso al cliente.","Diagnose and repair. Phone: quote and call the customer.");
 if(!s.last)return X("Reproduce el fallo: pulsa el botón de encendido del frontal y observa LED, ventiladores, pitidos y el monitor.","Reproduce the fault: press the front power button and watch LED, fans, beeps and the monitor.");
 if(s.on&&!s.panel)return X("Está encendido con la tapa abierta: apágalo y desenchúfalo antes de tocar nada.","It's on with the panel off: switch it off and unplug before touching anything.");
 if(!s.quote)return L(G.c.hint)+" "+X("Cuando sepas qué falla, da presupuesto con el teléfono de la mesa.","Once you know the fault, send a quote with the bench phone.");
 if(G.c.need.some(k=>CAT[k].kind)&&!s.bench.some(i=>i.prod)&&!["r1","r2","r3","r4","psu","ssd"].some(k=>s.slot[k]&&s.slot[k].prod))return X("Necesitas una pieza nueva: mira la estantería del almacén (derecha) o pídela en el ordenador de pedidos (izquierda). Comprueba que sea compatible.","You need a new part: check the stock shelf (right) or order it at the ordering computer (left). Make sure it's compatible.");
 if(issues(s).length){if(s.panel&&G.c.id!=="vid")return X("Para abrirlo: gira la torre (R), desenchufa el cable de corriente, mantén pulsado el botón de encendido para descargar, ponte la pulsera y quita los dos tornillos traseros de la tapa.","To open it: turn the tower (R), unplug the power cord, hold the power button to drain, wear the strap and remove the two rear panel screws.");return L(G.c.hint)}
 if(!s.panel||!s.ts[0]||!s.ts[1])return X("¡Parece arreglado! Pon la tapa y sus tornillos y enciéndelo para comprobarlo.","Looks fixed! Fit the panel and its screws and power on to check.");
 return X("Comprueba que arranca y llama al cliente por teléfono para la entrega.","Check it boots and phone the customer for pickup.");
}

/* ---------- interfaz (HUD) ---------- */
const stars=()=>{const n=Math.round(S.rep/20);return"★".repeat(n)+"☆".repeat(5-n)};
let lastLog=0,hudSig="";
function toast(k,t){const d=document.createElement("div");d.className="toast "+k;d.textContent=t;$("toasts").appendChild(d);const n=$("toasts").children;while(n.length>5)n[0].remove();setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),700)},k==="ko"?8000:5500)}
function pumpLog(){if(!G)return;const l=G.s.log;for(;lastLog<l.length;lastLog++){const e=l[lastLog];toast(e.k,L(e.t));(sfx[e.k]||sfx.info)()}}
function hud(){
 const pend=S.pend.filter(p=>!p.dl),ready=S.pend.length-pend.length;
 const st=`<span class="pill gold">💶 ${S.money} €</span><span class="pill">${stars()} ${S.rep}</span>${G?`<span class="pill">👤 ${esc(G.c.who.n)}</span>`:""}${G&&G.s.strap?`<span class="pill teal">🧤 ESD</span>`:""}${G&&G.s.quote?`<span class="pill">🧾 ${G.s.quote.total} €</span>`:""}${pend.length?`<span class="pill">🚚 ${Math.ceil((pend[0].at-Date.now())/1000)} s</span>`:""}${ready?`<span class="pill teal">📦 ${X("Paquete en la puerta","Parcel at the door")}</span>`:""}${REPN?`<span class="pill">📸 ${REPN} ${REPN>1?X("informes guardados","saved reports"):X("informe guardado","saved report")}</span>`:""}`;
 const gl=goal();const ob=gl?`<b>${S.guide&&G&&G.ph==="bench"?"🎓 Tutor":X("Objetivo","Objective")}</b>${esc(gl)}`:"";
 let pr="";if(aim&&!UI){const list=acts(aim);const ds=descOf(aim);pr=`<div class="nm">${esc(nameOf(aim))}</div>${ds?`<div class="ds">${esc(ds)}</div>`:""}<div class="ac">${list.map((a,i)=>`<div data-i="${i}" class="${i===Math.min(sel,list.length-1)?"s":""}">${i===Math.min(sel,list.length-1)?"▶ ":""}${esc(a.t)}</div>`).join("")}</div>`}
 else if(hand&&!UI&&aimSurf)pr=`<div class="ac"><div class="s"><kbd>Clic</kbd>${X("Dejar aquí","Put down here")}</div></div>`;
 const hl=hand?"✋ "+(hand.t==="can"?(hand.full?X("Neo-Cola · clic: beber","Neo-Cola · click: drink"):X("Lata vacía · a la papelera","Empty can · to the bin")):hand.t==="pc"?L(NM.case)+" · "+X("pesa: vas más despacio","heavy: you walk slower"):hand.t==="panel"?L(NAMES.panel):hand.t==="cooler"?X("Disipador","Heatsink"):hand.t==="cpu"?X("Procesador","Processor"):hand.t==="cable"?L(CONN[hand.k].n):hand.t==="tool"?L(TOOLNM[hand.k]).replace(/^./,c=>c.toUpperCase()):INAME(handItem()||{kind:"?"}))+` · <kbd>Q</kbd>${X("soltar","drop")}`:"";
 const sig=st+ob+pr+hl+(UI?1:0)+locked+dragMode+(hand?hand.t:"")+(G?G.pcAt:"");if(sig===hudSig)return;hudSig=sig;
 $("stats").innerHTML=st;$("obj").innerHTML=ob;$("obj").classList.toggle("hide",!ob);$("prompt").innerHTML=pr;$("cross").classList.toggle("on",!!aim);
 $("handl").innerHTML=hl;$("handl").classList.toggle("hide",!hl);
 const cm=$("clickme");cm.classList.toggle("hide",!!UI||locked||dragMode);cm.textContent=X("Haz clic para seguir jugando","Click to keep playing");if(TOUCH)cm.classList.add("hide");mobSync();
 $("keys").innerHTML=`<kbd>WASD</kbd>${X("andar","walk")}<kbd>${X("Ratón","Mouse")}</kbd>${X("mirar","look")}<kbd>${X("Rueda","Wheel")}</kbd>${X("elegir acción","pick action")}<kbd>Clic</kbd>/<kbd>E</kbd>${X("hacer","do it")}<kbd>Alt</kbd>${X("agacharse","crouch")}<kbd>C</kbd>zoom<kbd>R</kbd>${X("girar","turn")}<kbd>Q</kbd>${X("soltar","drop")}<kbd>Tab</kbd>${X("notas","notes")}<kbd>Esc</kbd>${X("pausa","pause")}<kbd>L</kbd>${X("manual","handbook")}${REPON?`<kbd>F2</kbd>${X("foto de error","bug photo")}`:""}`;
}

/* ---------- monitor del banco ---------- */
let scrSig="";
function drawMon(){const sc=G&&G.pcAt==="bench"?G.screen:null;const sig=JSON.stringify(sc)+S.lang+(G&&G.pcAt);if(sig===scrSig)return;scrSig=sig;const g=monCv.getContext("2d"),w=monCv.width,h=monCv.height;
 g.fillStyle="#000";g.fillRect(0,0,w,h);
 if(!sc){g.fillStyle="#1e3a8a";g.fillRect(w/2-150,h/2-28,300,56);g.fillStyle="#fff";g.font="bold 24px Arial";g.textAlign="center";g.fillText(G&&G.pcAt==="bench"?X("SIN SEÑAL","NO SIGNAL"):X("Sin equipo conectado","No machine connected"),w/2,h/2+8)}
 else{const bios=/BIOS/.test(sc.t[0]);g.fillStyle=bios?"#1d3f9e":"#000";g.fillRect(0,0,w,h);g.textAlign="left";g.fillStyle=bios?"#ffd34d":"#7dd3fc";g.font="bold 26px monospace";g.fillText(L(sc.t),20,40);g.font="21px monospace";
  let y=82;const wrap=(t)=>{const words=String(t).split(" ");let line="";for(const wd of words){if(g.measureText(line+wd).width>w-40){g.fillText(line,20,y);y+=28;line=""}line+=wd+" "}g.fillText(line,20,y);y+=30};
  g.fillStyle="#e5e7eb";sc.lines.forEach(wrap);if(sc.beep){g.fillStyle="#fbbf24";wrap("🔊 "+sc.beep)}
  if(sc.led!==undefined){g.fillStyle=sc.led?"#22c55e":"#555";g.fillText((sc.led?"● LED":"○ LED")+"   "+(sc.fan?X("ventiladores girando","fans spinning"):X("ventiladores parados","fans stopped")),20,h-20)}}
 monTex.needsUpdate=true}

/* ---------- pantallas superpuestas ---------- */
function openUI(k,o={}){UI=Object.assign({k},o);if(k==="quote")modal={k:"quote",sel:G.s.quote?Object.fromEntries(G.s.quote.items.map(x=>[x,true])):{},reply:null};if(k==="shop")modal={k:"shop",cart:{},ship:"urgent",page:"home",sort:"pop"};if(document.pointerLockElement)document.exitPointerLock();for(const k2 in keys)keys[k2]=false;drawUI();return true}
function closeUI(){UI=null;modal=null;drawUI();lockIn()}
let lockFails=0;function lockFail(){lockFails++;if(lockFails>=4||!cv.requestPointerLock)dragMode=true;hudSig=""}
function lockIn(){if(TOUCH){dragMode=true;return}if(dragMode||locked)return;try{const r=cv.requestPointerLock({unadjustedMovement:false});if(r&&r.catch)r.catch(()=>{lockFail();setTimeout(()=>{if(!UI&&!locked&&started&&!dragMode)hudSig=""},50)})}catch(e){lockFail()}}
const chatH=()=>G.chat.slice(-6).map(m=>`<div class="bub ${m.w}"><b>${m.w==="c"?esc(G.c.who.n):X("Tú","You")}</b>${esc(L(m.t))}</div>`).join("");
const notesH=()=>`<div class="notes"><b>📝 ${X("Resguardo · notas","Work order · notes")} — ${esc(G.c.who.n)}</b>${G.notes.length?`<ul>${G.notes.map(n=>`<li>${esc(L(n))}</li>`).join("")}</ul>`:`<div>${X("Pregunta al cliente para anotar pistas.","Ask the customer to note clues.")}</div>`}</div>`;
const CTL=()=>`${TOUCH?`<div class="ctl"><kbd>🕹️</kbd><span>${X("Joystick: andar (empújalo al borde para correr)","Joystick: walk (push to the edge to run)")}</span><kbd>👆</kbd><span>${X("Arrastra el dedo para mirar · toque corto = usar","Drag to look · quick tap = use")}</span><kbd>✋</kbd><span>${X("Usar / coger / encajar · las acciones salen como botones","Use / pick up / fit · actions appear as buttons")}</span><kbd>⟳ ⤓</kbd><span>${X("Girar la pieza · soltar","Turn the part · drop")}</span><kbd>📝 ❚❚ 📸</kbd><span>${X("Notas · pausa · foto de error","Notes · pause · bug photo")}</span></div>`:""}<div class="ctl${TOUCH?" hide":""}"><kbd>WASD</kbd><span>${X("Andar (Mayús: correr)","Walk (Shift: run)")}</span><kbd>${X("Ratón","Mouse")}</kbd><span>${X("Mirar","Look around")}</span><kbd>Clic / E</kbd><span>${X("Usar / coger / encajar / dejar","Use / pick up / fit / put down")}</span><kbd>${X("Rueda","Wheel")}</kbd><span>${X("Elegir acción (la marcada con ▶)","Choose action (the one marked ▶)")}</span><kbd>Alt</kbd><span>${X("Agacharse (mantener)","Crouch (hold)")}</span><kbd>R</kbd><span>${X("Girar lo que llevas en la mano (o la torre en la mesa)","Turn what you're holding (or the tower on the bench)")}</span><kbd>Q</kbd><span>${X("Soltar lo que llevas","Drop what you carry")}</span><kbd>C · ${X("Clic dcho.","Right-click")}</kbd><span>${X("Acercar la vista (zoom, mantener)","Zoom in (hold)")}</span><kbd>Tab</kbd><span>${X("Resguardo y bitácora","Work order and log")}</span><kbd>L</kbd><span>${X("Manual del técnico (herramientas, piezas, diagnóstico)","Technician's handbook (tools, parts, troubleshooting)")}</span>${REPON?`<kbd>F2</kbd><span>${X("Foto de un error para Claude","Bug photo for Claude")}</span>`:""}</div>`;
function drawUI(){const ov=$("ov");$("hud").classList.toggle("hide",!UI?false:UI.k==="title");if(!UI){ov.innerHTML="";hudSig="";return}
 const k=UI.k;let h="";
 if(k==="title")h=`<div class="scrim"></div><div class="panel"><div class="logo">SMR TECH<small>${X("SIMULADOR DE TIENDA-TALLER","REPAIR SHOP SIMULATOR")}</small></div>
  <div class="stats"><div class="st"><b>${S.money} €</b><span>${X("Caja","Cash")}</span></div><div class="st"><b style="color:#fcd34d">${stars()}</b><span>${X("Reputación","Reputation")} ${S.rep}/100</span></div><div class="st"><b>${S.fixed}</b><span>${X("Reparados","Repaired")}</span></div><div class="st"><b>${S.failed}</b><span>${X("Clientes perdidos","Lost customers")}</span></div></div>
  <div class="subj"><button class="sj on" data-a="play"><span class="em">🔧</span><b>${X("Montaje y Mantenimiento","Assembly & Maintenance")}</b><span class="mut sm">${X("Abre la tienda","Open the shop")} ▶</span></button>${[["🌐",["Redes","Networks"]],["💽",["Sistemas Operativos","Operating Systems"]]].map(([e,n])=>`<div class="sj lock"><span class="em">${e}</span><b>${L(n)}</b><span class="mut sm">${X("Próximamente","Coming soon")}</span></div>`).join("")}</div>
  <button class="btn" data-a="play">▶ ${X("JUGAR","PLAY")}</button><button class="btn sec" data-a="guide">🎓 Tutor: ${S.guide?"ON":"OFF"}</button><button class="btn sec" data-a="lang">🌐 ${S.lang==="es"?"Español":"English"}</button><button class="btn sec" data-a="gfx">🖥️ ${X("Gráficos","Graphics")}: ${GFXN()}</button><button class="btn sec sm2" data-a="reset">${X("Borrar progreso","Reset progress")}</button>
  ${CTL()}<div class="mut sm" style="margin-top:10px">${X("Necesita teclado y ratón. ¿Estás en el móvil? Usa la","Needs keyboard and mouse. On a phone? Use the")} <a href="2d.html" style="color:#fbbf24">${X("versión clásica 2D","classic 2D version")}</a>.</div></div>`;
 else if(k==="pause")h=`<div class="scrim"></div><div class="panel"><h1>${X("Pausa","Paused")}</h1><button class="btn" data-a="resume">▶ ${X("Continuar","Resume")}</button><button class="btn sec" data-a="guide">🎓 Tutor: ${S.guide?"ON":"OFF"}</button><button class="btn sec" data-a="lang">🌐 ${S.lang==="es"?"Español":"English"}</button><button class="btn sec" data-a="gfx">🖥️ ${X("Gráficos","Graphics")}: ${GFXN()}</button><button class="btn sec" data-a="book">📖 ${X("Manual del técnico","Handbook")} (L)</button><button class="btn sec" data-a="tour">🧭 ${X("Visita guiada","Guided tour")}</button><button class="btn sec" data-a="menu">🏠 ${X("Menú principal","Main menu")}</button>${CTL()}</div>`;
 else if(k==="notes")h=`<div class="scrim"></div><div class="panel">${G?notesH():`<div class="notes">${X("No hay ningún resguardo abierto.","No open work order.")}</div>`}${G?`<h2 style="margin-top:14px">${X("Bitácora","Log")}</h2><div style="background:#f4f6f8;color:#1f2937;border-radius:6px;padding:6px 10px">${G.s.log.slice(-12).reverse().map(l=>`<div class="lg ${l.k}">${esc(L(l.t))}</div>`).join("")||"—"}</div>`:""}<div style="margin-top:12px"><button class="btn" data-a="close">OK (Tab)</button></div></div>`;
 else if(k==="talk"){let ch="";
  if(G.ph==="talk")ch=G.c.qs.map((q,i)=>G.asked.includes(i)?"":`<button data-a="ask" data-i="${i}">🗣️ ${esc(L(q.q))}</button>`).join("")+`<button class="go" data-a="takein">📥 ${X("Recoger el equipo y hacer el resguardo","Take the PC and write the work order")}</button>`;
  else if(G.ph==="pickup"&&G.pcAt!=="counter")ch=`<div class="tip">${X("El cliente espera su equipo. Desenchufa la torre en el taller y tráela al mostrador.","The customer is waiting for the machine. Unplug the tower in the workshop and bring it to the counter.")}</div>`;
  else if(G.ph==="deliver")ch=G.exp.map(i=>`<button data-a="explain" data-i="${i}">💬 ${esc(L(G.c.exp[i]))}</button>`).join("");
  h=`<div class="dlg"><span class="who">${esc(G.c.who.n)}</span><div class="chat" id="chat">${chatH()}</div><div class="ch">${ch}<button data-a="close">↩ ${X("Salir de la conversación","Leave the conversation")}</button></div></div>`}
 else if(k==="quote"){const s=G.s,sel=modal.sel,tot=LAB()+Object.keys(sel).filter(x=>sel[x]).reduce((a,x)=>a+CAT[x].p,0),lock=!!s.quote;
  h=`<div class="scrim"></div><div class="panel"><h2>📞 ${X("Presupuesto para ","Quote for ")}${esc(G.c.who.n)}</h2>${notesH()}
  <div class="qrow"><span>${X("Diagnóstico y mano de obra","Diagnosis and labour")}</span><b>${LAB()} €</b></div>
  ${Object.keys(CAT).map(x=>`<label class="qrow"><span>${esc(L(CAT[x].n))}</span><b>${CAT[x].p} €</b><input type="checkbox" data-a="qsel" data-p="${x}" ${sel[x]?"checked":""} ${lock?"disabled":""}></label>`).join("")}
  <h2 style="text-align:right;margin-top:8px">Total: ${tot} €</h2>${modal.reply?`<div class="bub c" style="max-width:100%"><b>📞 ${esc(G.c.who.n)}</b>${esc(L(modal.reply.t))}</div>`:""}
  <div style="margin-top:10px">${lock?"":`<button class="btn" data-a="qsend">📞 ${X("Llamar y proponer","Call and propose")}</button>`}<button class="btn sec" data-a="close">${X("Colgar","Hang up")}</button></div></div>`}
 else if(k==="shop"){h=shopHTML()}else if(k==="book")h=bookHTML();else if(k==="tour")h=tourHTML();
 else if(k==="report")h=`<div class="scrim"></div><div class="panel"><h2>📸 ${X("Informe de error","Bug report")}</h2><img src="${UI.img}" alt="" style="width:100%;border-radius:6px;border:1px solid #ffffff30"><textarea id="repTxt" rows="4" maxlength="1500" placeholder="${X("Escribe aquí qué ha fallado o qué esperabas que pasara…","Write here what went wrong or what you expected…")}" style="width:100%;margin-top:10px;background:#0b0f14;color:#eef2f6;border:1px solid #ffffff30;border-radius:6px;padding:9px;font:15px inherit;font-family:inherit;resize:vertical"></textarea><div class="mut sm">${X("Se envía también: el estado del juego y ","Also sent: the game state and ")}${UI.st.errs.length} ${X("errores técnicos.","technical errors.")}</div><div id="repMsg" class="sm" style="color:#fbbf24;min-height:18px;margin:6px 0"></div><button class="btn" id="repSend" data-a="repsend">💾 ${X("Guardar informe","Save report")}</button><button class="btn sec" data-a="close">${X("Cancelar","Cancel")}</button></div>`;
 else if(k==="result"){const r=G.res,c=G.c;h=`<div class="scrim"></div><div class="panel res ${r.fixed?"ok":"ko"}"><h1>${r.fixed?"✅ "+X("Reparación entregada","Repair delivered"):"❌ "+X("El cliente se va sin pagar","The customer leaves without paying")}</h1>${chatH()?`<div class="chat">${chatH()}</div>`:""}
  <div class="stats"><div class="st"><b>${r.paid} €</b><span>${X("Cobrado","Charged")}</span></div><div class="st"><b>-${r.cost} €</b><span>${X("Piezas usadas (ya pagadas)","Parts used (already paid)")}</span></div>${r.dmg?`<div class="st"><b>-${r.dmg} €</b><span>${X("Daños","Damage")}</span></div>`:""}<div class="st"><b>${r.rep>=0?"+":""}${r.rep}</b><span>${X("Reputación","Reputation")}</span></div><div class="st"><b>${G.s.viol.length}</b><span>${X("Fallos de seguridad o técnica","Safety/technique slips")}</span></div></div>
  ${r.I.length?`<div class="tip">${X("Pendiente: ","Pending: ")}${esc(r.I.join("; "))}</div>`:""}${G.s.viol.length?`<div class="tip">⚠️ ${G.s.viol.map(v=>({plug:X("manipular enchufado","handling it plugged in"),esd:X("sin pulsera ESD","no ESD strap"),drain:X("sin descargar condensadores","capacitors not drained"),pull:X("tirar de los cables","pulling wires"),blade:X("soplar sin sujetar aspas","blowing without holding blades"),psuopen:X("abrir la fuente","opening the PSU"),nocooler:X("encender sin disipador","powering on without heatsink"),cpuforce:X("poner la CPU girada","placing the CPU rotated"),short:X("cortocircuito al desenchufar encendido","short circuit unplugging while on")}[v[0]]||v[0])).filter((v,i,a)=>a.indexOf(v)===i).join(" · ")}</div>`:""}
  <div class="tip"><b>${X("Lo que le pasaba","What was wrong")}</b><br>${esc(L(c.exp[0]))}</div><button class="btn" data-a="finish">🚪 ${X("Despedir al cliente","See the customer off")}</button></div>`}
 ov.innerHTML=h;if(UI&&UI.k==="shop")shopMount();const ch=$("chat");if(ch)ch.scrollTop=ch.scrollHeight;hudSig=""}
function uiAct(a,el){const p=el.dataset.p,i=+el.dataset.i;au();if(guideAct(a,p))return;
 if(UI&&UI.k==="shop"){if(shopAct(a,p,el)){drawUI();return}if(a==="cart"||a==="ship"){const ins=document.querySelector(".tp .in");modal.scrollTop=ins?ins.scrollTop:0}}
 switch(a){
 case"play":if(!started){P.p.set(0,1.62,.3);P.yaw=Math.PI;P.pitch=-.05}UI=null;drawUI();$("hud").classList.remove("hide");started=true;mobStart();ambStart();if(!S.tour){openUI("tour",{i:0});return}lockIn();if(!G&&!nextAt)nextAt=performance.now()+1500;return;
 case"resume":case"close":closeUI();return;
 case"menu":UI={k:"title"};drawUI();return;
 case"guide":S.guide=!S.guide;save();break;
 case"gfx":{const L0=["auto","low","mid","high","ultra"];S.gfx=L0[(L0.indexOf(S.gfx||"auto")+1)%L0.length];save();applyGfx();drawUI();return}
 case"lang":S.lang=S.lang==="es"?"en":"es";save();buildShelf();scrSig="";break;
 case"reset":if(confirm(X("¿Borrar todo el progreso?","Reset all progress?"))){const l=S.lang;S=Object.assign({},S0,{lang:l,seen:[],stock:{},pend:[]});save();buildShelf();buildPkgs()}break;
 case"ask":{const q=G.c.qs[i];G.asked.push(i);G.chat.push({w:"p",t:q.q},{w:"c",t:q.a});if(q.n)G.notes.push(q.n);break}
 case"takein":G.chat.push({w:"c",t:G.c.bye});G.ph="bench";G.pcAt="counter";G.s.plugged=false;ver++;cust.at=false;setTimeout(()=>custLeave(),1800);log("info","Haces el resguardo. La torre queda en el mostrador: llévala a la mesa del taller.","You write the work order. The tower stays on the counter: take it to the workshop bench.");pumpLog();closeUI();return;
 case"explain":explain(i);ver++;UI={k:"result"};break;
 case"finish":finishCase();return;
 case"repsend":sendReport();return;
 case"qsel":modal.sel[p]=el.checked;modal.reply=null;break;
 case"qsend":quoteSend();pumpLog();break;
 case"cart":modal.cart[p]=Math.max(0,(modal.cart[p]||0)+i);break;
 case"ship":modal.ship=p;break;
 case"buy":{const c=modal.cart,n=Object.values(c).reduce((a,b)=>a+b,0);if(!n)break;const tot=Object.keys(c).reduce((a,x)=>a+c[x]*PROD[x].p,0)+SHIP[modal.ship].p;if(tot>S.money)break;
  S.money-=tot;S.pend.push({c:Object.assign({},c),at:Date.now()+(modal.ship==="urgent"?20000:60000),u:modal.ship==="urgent"});
  if(G&&G.ph==="bench"){if(modal.ship==="normal"){G.repAdj-=2;log("info","📦 Pedido estándar: llegará más tarde y el cliente tendrá que esperar un día más.","📦 Standard order: it'll arrive later and the customer will wait one more day.")}else log("info","📦 Pedido urgente: el mensajero lo deja en la puerta en un momento.","📦 Express order: the courier will leave it at the door shortly.")}
  else toast("info","📦 "+X("Pedido realizado. Llegará a la puerta de la tienda.","Order placed. It'll arrive at the shop door."));save();pumpLog();modal.order={id:"TP-"+(100000+Math.random()*899999|0),u:modal.ship==="urgent"};modal.cart={};modal.page="done";drawUI();return}
 }
 drawUI();
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||b.disabled||b.dataset.a==="qsel"||b.dataset.a==="ship")return;uiAct(b.dataset.a,b)});
document.addEventListener("change",e=>{const b=e.target.closest("[data-a=qsel],[data-a=ship]");if(b)uiAct(b.dataset.a,b)});

/* ---------- entrada ---------- */
let started=false;
document.addEventListener("pointerlockchange",()=>{locked=document.pointerLockElement===cv;if(locked)lockFails=0;if(!locked&&started&&!UI)openUI("pause");hudSig=""});
document.addEventListener("pointerlockerror",()=>{lockFail()});
let drag=null;
cv.addEventListener("mousedown",e=>{au();if(UI)return;if(e.button===2){zoom=true;return}if(!locked&&!dragMode){lockIn();return}if(dragMode)drag={x:e.clientX,y:e.clientY,m:0};else if(e.button===0)primary()});
window.addEventListener("mouseup",e=>{if(e.button===2){zoom=false;return}if(dragMode&&drag&&!UI){if(drag.m<6&&e.button===0)primary()}drag=null});
window.addEventListener("mousemove",e=>{if(UI)return;let dx=0,dy=0;if(locked){dx=e.movementX;dy=e.movementY}else if(dragMode&&drag){dx=e.clientX-drag.x;dy=e.clientY-drag.y;drag.m+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY}else return;const k=zoom?.0011:.0022;P.yaw-=dx*k;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-dy*k))});
cv.addEventListener("contextmenu",e=>e.preventDefault());
window.addEventListener("wheel",e=>{if(UI||!aim)return;const n=acts(aim).length;if(n)sel=(Math.min(sel,n-1)+(e.deltaY>0?1:n-1))%n;hudSig=""},{passive:true});
window.addEventListener("keydown",e=>{if(e.code==="F2"){e.preventDefault();if(REPON)openReport();return}
 if(e.code==="Tab"){e.preventDefault();if(!started)return;if(UI&&UI.k==="notes")closeUI();else if(!UI)openUI("notes");return}
 if(e.code==="KeyL"&&started&&(!UI||UI.k==="book")){e.preventDefault();if(UI)closeUI();else guideAct("book");return}
 if(UI){if(e.code==="Escape"&&UI.k==="tour"){tourEnd();return}if(e.code==="Escape"&&UI.k!=="title"&&UI.k!=="result")closeUI();return}
 if(e.code==="AltLeft"||e.code==="AltRight")e.preventDefault();
 if(!started)return;keys[e.code]=true;
 if(e.code==="KeyC")zoom=true;
 if(e.code==="Escape"&&dragMode){openUI("pause");return}
 if(e.code==="KeyE")primary();
 if(e.code==="KeyQ")dropHere();
 if(e.code==="KeyR"&&hand&&(hand.t==="item"||hand.t==="cpu"||hand.t==="cooler"||hand.t==="panel")){hand.rot=((hand.rot||0)+1)%(ELT()?8:4);ver++;sfx.pick();return}
 if(e.code==="KeyR"&&G&&G.pcAt==="bench")rotPC();
 });
window.addEventListener("keyup",e=>{keys[e.code]=false;if(e.code==="KeyC")zoom=false;if(e.code==="AltLeft"||e.code==="AltRight")e.preventDefault()});
window.addEventListener("blur",()=>{for(const k in keys)keys[k]=false});

/* ---------- bucle ---------- */
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(typeof fxSize==="function")fxSize()}
addEventListener("resize",resize);
let built=-1,lastT=performance.now(),pkgSig="",shelfSig="";
let handSig="";
function frame(t){requestAnimationFrame(frame);window.__T&&(__T.fps++);const dt=Math.min(.05,(t-lastT)/1000);lastT=t;radioTick();if(canT>0){canT-=dt;const c=handG.getObjectByName("can");if(c){const u=Math.sin(Math.min(1,(1.7-canT)/1.7)*Math.PI);c.position.set(.2-.18*u,-.24+.2*u,-.5+.22*u);c.rotation.set(.1+1.9*u,0,-.1)}}streetTick(dt,t);
 if(started&&!UI){const heavy=hand&&hand.t==="pc";const sp=(heavy?1.15:(keys.ShiftLeft||keys.ShiftRight)?3.6:2.2)*(crouch()?.55:1)*dt;const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+JOY.f,r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+JOY.r;
  if(f||r){const n=Math.max(1,Math.hypot(f,r))/(JOY.run?1.6:1);P.p.x+=(-Math.sin(P.yaw)*f+Math.cos(P.yaw)*r)/n*sp;P.p.z+=(-Math.cos(P.yaw)*f-Math.sin(P.yaw)*r)/n*sp;collide(P.p)}}
 if(started&&UI&&UI.k==="tour")tourCam(dt);
 if(!started){P.yaw=.55+Math.sin(t/5000)*.25;P.pitch=-.18;P.p.set(3.3,1.9,3.1)}
 cam.position.copy(P.p);if(started){const ty=crouch()?1.05:1.62;P.p.y+=(ty-P.p.y)*Math.min(1,dt*9);cam.position.y=P.p.y}
 if(started&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||JOY.f||JOY.r)&&!UI){const hv=hand&&hand.t==="pc";cam.position.y+=Math.sin(t/(hv?170:110))*(hv?.022:.012);if(hv)cam.rotation.z=Math.sin(t/340)*.012}cam.rotation.set(P.pitch,P.yaw,0,"YXZ");
 const fz=zoom?32:70;if(Math.abs(cam.fov-fz)>.1){cam.fov+=(fz-cam.fov)*Math.min(1,dt*12);cam.updateProjectionMatrix()}
 {const hs=hand?JSON.stringify(hand):"";if(hs!==handSig){handSig=hs;ver++}}M.glow.opacity=.55+.3*Math.sin(t/220);M.glowE.opacity=.6+.35*Math.sin(t/220);
 if(built!==ver){built=ver;buildPC();buildLoose();handBuilt=null}
 buildHand();
 if(G&&G.pcAt!=="hand"&&G.pcAt!=="none"){const sp=SPOT[G.pcAt];pcRoot.position.copy(sp.p);const tr=G.pcAt==="bench"?ROT[G.rot]:-Math.PI/2+Math.PI;let d=tr-pcRoot.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));pcRoot.rotation.y+=d*Math.min(1,dt*10)}
 extCables();for(const k in TOOLH)TOOLH[k].visible=!(hand&&hand.t==="tool"&&hand.k===k);
 for(const [o,on,sp] of spin)if(on())o.rotation.z+=dt*40*sp;
 animCust(dt);if(STRAPRING)STRAPRING.visible=!(G&&G.s.strap);
 const near=(cust&&Math.hypot(cust.o.position.x+3,cust.o.position.z-4)<1.6)||(started&&Math.hypot(P.p.x+3,P.p.z-4.05)<1.5);door.position.x+=((near?-3.9:-3)-door.position.x)*Math.min(1,dt*5);
 if(started&&!G&&nextAt&&t>nextAt){nextAt=0;spawnCase()}
 const ps=S.pend.map(p=>!!p.dl).join();if(ps!==pkgSig){if(pkgSig&&ps.split("true").length>pkgSig.split("true").length){toast("big","📦 "+X("¡Ha llegado un paquete a la puerta!","A parcel has arrived at the door!"));ding()}pkgSig=ps;buildPkgs()}
 const ss=JSON.stringify(S.stock)+S.lang;if(ss!==shelfSig){shelfSig=ss;buildShelf()}
 if(started&&!UI)updAim();else aim=null;updGhost();
 pumpLog();hud();drawMon();
 renderFrame()}

/* ---------- arranque ---------- */
function boot0(){room();counter();bench();shelves();desk();radio();bookProp();street();lmLoad();strip();stripLook();resize();
UI={k:"title"};drawUI();$("load").remove();requestAnimationFrame(frame)}
try{const bin=Uint8Array.from(atob(GLB_B64),c=>c.charCodeAt(0));new GLTFLoader().parse(bin.buffer,"",gl=>{GM=gl.scene;GM.updateMatrixWorld(true);boot0()},e=>{console.warn("GLB",e);boot0()})}catch(e){console.warn("GLB",e);boot0()}
/* ganchos para pruebas automáticas */
window.__T={fps:0,lm:(on,k)=>{S.lm=on?1:0;if(LM&&k){LM.k=k;scene.traverse(o=>{if(o.userData.matLM)o.userData.matLM.lightMapIntensity=LM.scale[o.name]*k})}lmApply()},get pp(){return [+P.p.x.toFixed(2),+P.p.z.toFixed(2)]},get radio(){return{on:radioOn,st:RS().st,vol:RS().vol,ctx:RA?RA.a.state:null,step:RA?RA.step:0}},get cust(){return cust},applyGfx:()=>applyGfx(),openReport,sendReport,get custAt(){return !!(cust&&cust.at&&!cust.path)},get G(){return G},get S(){return S},get aim(){return aim},get hand(){return hand},A:(...a)=>{const r=A(...a);ver++;return r},acts:k=>acts(k).map(a=>a.t),
 act:(k,i)=>{const l=acts(k);if(!l[i])return"none";const r=l[i].f();ver++;after();return r},ui:(a,o={})=>uiAct(a,{dataset:o,checked:o.checked}),start:(t)=>{if(!t)S.tour=1;uiAct("play",{dataset:{}})},spawn:()=>{nextAt=0;spawnCase()},
 tp:(x,z,yaw,pitch)=>{P.p.set(x,1.62,z);P.yaw=yaw;P.pitch=pitch},primary,dropHere,rotPC,setRot:r=>{G.rot=r},openUI,closeUI,
 setHand:h=>{hand=h;ver++},sockPos:()=>{let r=null;scene.traverse(c=>{if(c.userData.hs==='socket'){r=new THREE.Box3().setFromObject(c).getCenter(V())}});return r},hits:()=>ray.intersectObjects(scene.children,true).slice(0,6).map(h=>{let o=h.object,n=[];while(o&&n.length<4){n.push((o.name||o.type)+(o.userData.hs?'#'+o.userData.hs:''));o=o.parent}return h.distance.toFixed(2)+' '+n.join('<')}),aimAt:(k)=>{const o=[];scene.traverse(c=>{if(c.userData.hs===k)o.push(c)});if(!o.length)return false;const bb=new THREE.Box3().setFromObject(o[o.length-1]);const c=bb.getCenter(V());cam.updateMatrixWorld();const d=c.clone().sub(P.p);P.yaw=Math.atan2(-d.x,-d.z);P.pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));cam.position.copy(P.p);cam.rotation.set(P.pitch,P.yaw,0);cam.updateMatrixWorld();updAim();return aim},
 frame:()=>{built=-1}};

/* ---------- informes de error con foto (F2) ---------- */
function snapState(){const s=G&&G.s;return{when:new Date().toISOString(),ua:navigator.userAgent,scr:innerWidth+"x"+innerHeight,lang:S.lang,money:S.money,rep:S.rep,stock:S.stock,pend:S.pend.length,ui:UI&&UI.k,locked,dragMode,pos:[P.p.x,P.p.z,P.yaw,P.pitch].map(v=>+v.toFixed(2)),aim,hand,errs:(window.__ERRS||[]).slice(-15),
 game:G?{case:G.c.id,ph:G.ph,pcAt:G.pcAt,rot:G.rot,quote:s.quote,plugged:s.plugged,on:s.on,strap:s.strap,drained:s.drained,panel:s.panel,ts:s.ts,conn:s.conn,clip:s.clip,cooler:s.cooler,gpuScrew:s.gpuScrew,gpuLatch:s.gpuLatch,psuScrews:s.psuScrews,ssdScrews:s.ssdScrews,video:s.video,
  slot:Object.fromEntries(Object.entries(s.slot).map(([k,v])=>[k,v&&{kind:v.kind,prod:v.prod,bad:v.bad,gb:v.gb,watts:v.watts}])),bench:s.bench.map(i=>i.prod||i.kind),viol:s.viol,last:s.last,log:s.log.slice(-10).map(l=>l.t[0])}:null}}
function capture(){R.render(scene,cam);const w=Math.min(1280,cv.width),h=Math.round(cv.height*w/cv.width),sc=w/innerWidth;const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");g.drawImage(cv,0,0,w,h);
 const wrap=(t,x,y,mw,lh)=>{let line="";for(const wd of t.split(/\s+/)){if(line&&g.measureText(line+wd).width>mw){g.fillText(line,x,y);y+=lh;line=""}line+=wd+" "}g.fillText(line,x,y)};
 document.querySelectorAll("#stats .pill,#obj:not(.hide),#prompt .nm,#prompt .ds,#prompt .ac div,.toast,#handl:not(.hide)").forEach(el=>{const r=el.getBoundingClientRect();const tx=(el.innerText||el.textContent).replace(/\s*\n\s*/g," · ").trim();if(!r.width||!tx)return;const fs=parseFloat(getComputedStyle(el).fontSize)*sc;g.fillStyle=el.matches(".toast.ko")?"rgba(60,10,10,.85)":"rgba(11,15,20,.8)";g.fillRect(r.x*sc,r.y*sc,r.width*sc,r.height*sc);g.fillStyle=el.matches("#prompt .ac div.s")?"#fde68a":"#eef2f6";g.font=`600 ${fs}px Segoe UI,Arial`;g.textBaseline="top";wrap(tx,r.x*sc+6*sc,r.y*sc+5*sc,r.width*sc-12*sc,fs*1.3)});
 g.strokeStyle="#fbbf24";g.lineWidth=2;g.beginPath();g.arc(w/2,h/2,6*sc,0,TAU);g.stroke();
 return c.toDataURL("image/jpeg",.85)}
const cuse=n=>{const cl=window.claude;return cl&&cl.use?Promise.race([Promise.resolve(cl.use(n)),new Promise(r=>setTimeout(()=>r(null),10000))]).catch(()=>null):Promise.resolve(null)};
const toBlob=d=>{const [h,b]=d.split(",");const bin=atob(b);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:h.slice(5).split(";")[0]})};
function openReport(){if(!started||(UI&&UI.k!=="pause"))return;const img=capture(),st=snapState();openUI("report",{img,st,id:"r"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)});
 UI.up=cuse("assets").then(as=>as?as.upload(toBlob(img)):null).catch(e=>({err:e&&(e.code||e.message)||"?"}));setTimeout(()=>{const t=$("repTxt");t&&t.focus()},50)}
function repText(R0,t,up){const g=R0.st.game;let s=`🐞 INFORME DE ERROR (F2) · ${R0.id}\nComentario: ${t.slice(0,1500)}\nFoto: ${up&&up.url?up.url+" (asset "+up.id+")":"no se pudo subir"+(up&&up.err?" ("+up.err+")":"")}\nDatos completos: db reports/${R0.id}\n`;
 s+=g?`Caso: ${g.case} · fase: ${g.ph} · torre: ${g.pcAt} · giro: ${g.rot} · mano: ${JSON.stringify(R0.st.hand)} · apunta: ${R0.st.aim}\n`:"Sin cliente en curso\n";
 s+=`Pos: ${R0.st.pos.join(", ")} · ${R0.st.scr} · ${R0.st.lang}\nErrores técnicos: ${R0.st.errs.length?R0.st.errs.slice(-3).join(" | "):"ninguno"}`;
 while(new TextEncoder().encode(s).length>3900)s=s.slice(0,-50);return s.replace(/[\u0000-\u0008\u000b-\u001f]/g," ")}
let REPN=0;
async function repCount(){try{const db=await cuse("db");if(!db)return;const q=await db.collection("reports").get();REPN=q.docs.filter(d=>(d.data()||{}).status==="nuevo").length;hudSig=""}catch(e){}}
setTimeout(repCount,1500);
async function sendReport(){const R0=UI;if(!R0||R0.k!=="report"||R0.busy)return;const ta=$("repTxt"),t=(ta.value||"").trim(),msg=s=>{const m=$("repMsg");if(m)m.textContent=s};
 if(!t){msg(X("Escribe debajo qué ha fallado.","Write below what went wrong."));return}
 R0.busy=true;$("repSend").disabled=true;msg(X("Guardando…","Saving…"));const errs=[];let sent=false,saved=false;
 const up=await R0.up;if(up&&up.err)errs.push("foto: "+up.err);
 try{const db=await cuse("db");if(db){await db.doc("reports/"+R0.id).set({t:R0.st.when,txt:t.slice(0,4000),asset:up&&up.id||null,url:up&&up.url||null,state:JSON.stringify(R0.st).slice(0,60000),sent,status:"nuevo"});saved=true}}catch(e){errs.push("db: "+(e&&(e.code||e.message)))}
 if(saved){REPN++;toast("ok","📸 "+X("Informe guardado. Cuando quieras, dile a Claude «mira los informes».","Report saved. When you like, tell Claude «check the reports»."));if(UI===R0)closeUI();repCount();return}
 if(!errs.length)errs.push(X("solo funciona abriendo el juego desde claude.ai","only works when the game is opened from claude.ai"));
 const a=document.createElement("a");a.href=R0.img;a.download="error-smr-"+R0.id+".jpg";document.body.appendChild(a);a.click();a.remove();
 const b=document.createElement("a");b.href=URL.createObjectURL(new Blob([repText(R0,t,null)+"\n\n"+JSON.stringify(R0.st,null,1)],{type:"text/plain"}));b.download="error-smr-"+R0.id+".txt";document.body.appendChild(b);b.click();b.remove();
 msg(X("No se pudo enviar desde aquí ("+errs.join("; ")+"). He descargado la foto y el informe: adjúntalos en el chat con Claude.","Couldn't send from here ("+errs.join("; ")+"). The photo and report were downloaded: attach them in the chat with Claude."));R0.busy=false;$("repSend").disabled=false}

/* ---------- móvil: joystick, mirar arrastrando, botones y calidad automática ---------- */
function mobSync(){if(!TOUCH)return;const m=$("mob");m.classList.toggle("hide",!started||!!UI);const rb=m.querySelector(".rot"),db=m.querySelector(".drop");if(!rb)return;
 const canR=hand&&(hand.t==="item"||hand.t==="cpu"||hand.t==="cooler"||hand.t==="panel")||(!hand&&G&&G.pcAt==="bench");rb.classList.toggle("dis",!canR);db.classList.toggle("dis",!hand);
 const ub=m.querySelector(".use b");if(ub)ub.textContent=hand&&!aim?X("Dejar","Put"):X("Usar","Use")}
function mobStart(){if(!TOUCH)return;try{const d=document.documentElement;if(!document.fullscreenElement&&d.requestFullscreen)d.requestFullscreen({navigationUI:"hide"}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})).catch(()=>{})}catch(e){}mobSync()}
if(TOUCH){document.body.classList.add("touch");dragMode=true;
 const m=$("mob");m.innerHTML=`<div id="joy"><b></b></div>
 <div class="b use" data-m="use"><i>✋</i><b>Usar</b></div><div class="b rot" data-m="rot"><i>⟳</i>${X("Girar","Turn")}</div><div class="b drop" data-m="drop"><i>⤓</i>${X("Soltar","Drop")}</div><div class="b zm" data-m="zoom"><i>🔍</i>Zoom</div>
 <div class="b sm pz" data-m="pause">❚❚</div><div class="b cr" data-m="crouch"><i>⇩</i>${X("Agachar","Crouch")}</div><div class="b sm nt" data-m="notes">📝</div>${REPON?`<div class="b sm rp" data-m="rep">📸</div>`:""}<div class="b sm bkb" data-m="book">📖</div>`;
 const joy=$("joy"),kn=joy.querySelector("b");let jid=null,jc=null;
 const jmove=e=>{const R0=55;let dx=e.clientX-jc.x,dy=e.clientY-jc.y;const d=Math.hypot(dx,dy);if(d>R0){dx*=R0/d;dy*=R0/d}kn.style.transform=`translate(${dx}px,${dy}px)`;JOY.r=dx/R0;JOY.f=-dy/R0;if(Math.abs(JOY.r)<.12)JOY.r=0;if(Math.abs(JOY.f)<.12)JOY.f=0;JOY.run=d>R0*1.15};
 joy.addEventListener("pointerdown",e=>{e.preventDefault();au();jid=e.pointerId;joy.setPointerCapture(jid);const r=joy.getBoundingClientRect();jc={x:r.left+r.width/2,y:r.top+r.height/2};jmove(e)});
 joy.addEventListener("pointermove",e=>{if(e.pointerId===jid)jmove(e)});
 const jend=e=>{if(e.pointerId!==jid)return;jid=null;JOY.f=JOY.r=0;JOY.run=false;kn.style.transform=""};joy.addEventListener("pointerup",jend);joy.addEventListener("pointercancel",jend);
 m.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-m]");if(!b)return;e.preventDefault();au();const k=b.dataset.m;
  if(k==="use")primary();else if(k==="drop")dropHere();
  else if(k==="rot"){if(hand&&(hand.t==="item"||hand.t==="cpu"||hand.t==="cooler"||hand.t==="panel")){hand.rot=((hand.rot||0)+1)%(ELT()?8:4);ver++;sfx.pick()}else if(G&&G.pcAt==="bench")rotPC()}
  else if(k==="zoom"){zoom=!zoom;b.classList.toggle("on",zoom)}
  else if(k==="crouch"){crouchT=!crouchT;b.classList.toggle("on",crouchT)}
  else if(k==="pause")openUI("pause");else if(k==="notes")openUI("notes");else if(k==="rep")openReport();else if(k==="book")guideAct("book");
  hudSig="";mobSync()});
 // mirar: arrastrar en la pantalla (fuera del joystick); toque corto = usar
 const looks=new Map();
 cv.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")return;e.preventDefault();au();if(UI)return;looks.set(e.pointerId,{x:e.clientX,y:e.clientY,m:0,t:performance.now()})},{passive:false});
 cv.addEventListener("pointermove",e=>{const l=looks.get(e.pointerId);if(!l||UI)return;const dx=e.clientX-l.x,dy=e.clientY-l.y;l.m+=Math.abs(dx)+Math.abs(dy);l.x=e.clientX;l.y=e.clientY;const k=(zoom?.0024:.0048)*Math.min(1.4,900/Math.max(innerWidth,1));P.yaw-=dx*k;P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-dy*k))});
 const lend=e=>{const l=looks.get(e.pointerId);if(!l)return;looks.delete(e.pointerId);if(e.type==="pointerup"&&!UI&&started&&l.m<10&&performance.now()-l.t<350)primary()};
 cv.addEventListener("pointerup",lend);cv.addEventListener("pointercancel",lend);
 // acciones del objeto: tocar el botón de la lista
 $("prompt").addEventListener("pointerdown",e=>{const d=e.target.closest("[data-i]");if(!d)return;e.preventDefault();au();doAct(+d.dataset.i);hudSig=""});
 document.addEventListener("touchmove",e=>{if(!e.target.closest(".panel,.dlg,.web,.chat,.in"))e.preventDefault()},{passive:false});
 document.addEventListener("gesturestart",e=>e.preventDefault());
}
// calidad gráfica: Auto (se adapta sola) o fija (Bajo/Medio/Alto/Ultra)
const GFX={low:{pr:.75,sh:0},mid:{pr:1,sh:1024},high:{pr:1.5,sh:2048},ultra:{pr:2,sh:4096}};
function GFXN(){return {auto:"Auto",low:X("Bajo","Low"),mid:X("Medio","Medium"),high:X("Alto","High"),ultra:"Ultra"}[S.gfx||"auto"]}
const QL={pr:TOUCH?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,1.75),lvl:0};
function setShadows(sz){scene.traverse(o=>{if(o.isLight&&o.shadow&&o.userData.cs===undefined)o.userData.cs=o.castShadow;if(o.isLight&&o.shadow&&o.userData.cs){const on=sz>0;if(o.castShadow!==on)o.castShadow=on;if(on&&o.shadow.mapSize.x!==sz){o.shadow.mapSize.set(sz,sz);if(o.shadow.map){o.shadow.map.dispose();o.shadow.map=null}}}})}
function applyGfx(){const q=S.gfx||"auto";if(q==="auto"){QL.lvl=0;QL.pr=TOUCH?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,1.75);R.setPixelRatio(QL.pr);setShadows(TOUCH?1024:2048)}else{const c=GFX[q];R.setPixelRatio(q==="ultra"?2:q==="low"?.75:Math.min(devicePixelRatio,c.pr));setShadows(c.sh)}R.toneMappingExposure=.82;resize();if(rainL)rainMake();lmApply()}
applyGfx();
(function qloop(){let fr=0,t0=performance.now();const tick=()=>{fr++;const t=performance.now();if(t-t0>2500){const fps=fr*1000/(t-t0);fr=0;t0=t;
  if((S.gfx||"auto")==="auto"&&started&&!UI&&!document.hidden){const tgt=TOUCH?38:28;
   if(fps<tgt&&QL.lvl<4){QL.lvl++;if(QL.lvl<=2){QL.pr=Math.max(.75,QL.pr*.78);R.setPixelRatio(QL.pr);resize()}else if(QL.lvl===3){setShadows(0)}else{QL.pr=Math.max(.6,QL.pr*.8);R.setPixelRatio(QL.pr);resize()}
    window.__QL=QL}}}
 requestAnimationFrame(tick)};requestAnimationFrame(tick)})();

let crouchT=false;function crouch(){return !!(keys.AltLeft||keys.AltRight||crouchT)}

// efecto del cortocircuito: chispazo, luz naranja, chasquido y humo
window.__onShort=()=>{const at=V(STRIP.x,STRIP.y+.08,STRIP.z);const L=new THREE.PointLight(0xffa040,25,4);L.position.copy(at);scene.add(L);
 try{const ac=au();if(ac){const n=ac.sampleRate*.5,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)*(Math.random()<.3?1:.3);const s=ac.createBufferSource();s.buffer=b;const gn=ac.createGain();gn.gain.value=.35;s.connect(gn).connect(ac.destination);s.start()}}catch(e){}
 const sm=[];const sp=pcRoot.getWorldPosition(V());for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.03+Math.random()*.03,8,6),new THREE.MeshBasicMaterial({color:0x555555,transparent:true,opacity:.55,depthWrite:false}));m.position.set(sp.x+(Math.random()-.5)*.1,sp.y+.15+Math.random()*.1,sp.z+(Math.random()-.5)*.1);m.userData.v=.15+Math.random()*.2;scene.add(m);sm.push(m)}
 const t0=performance.now();(function an(){const k=(performance.now()-t0)/1000;L.intensity=k<.15?25*(Math.random()<.5?1:.2):Math.max(0,25*(1-k*2));for(const m of sm){m.position.y+=m.userData.v*.016;m.scale.multiplyScalar(1.012);m.material.opacity=Math.max(0,.55*(1-k/4))}
  if(k<4.2)requestAnimationFrame(an);else{scene.remove(L);sm.forEach(m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()})}})();
 toast("ko","⚡ "+X("¡Cortocircuito! La fuente se ha quemado.","Short circuit! The PSU burnt out."))};
