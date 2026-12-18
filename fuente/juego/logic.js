let stripOn=true;const STRIPON=()=>stripOn;
const KEY="smr_shop_v3";
const S0={lang:"es",guide:true,money:150,rep:20,fixed:0,failed:0,seen:[],stock:{},v:4};
let S=Object.assign({},S0);
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
if(!S.stock)S.stock={};if(S.v!==4){S.money+=150;S.v=4}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const X=(a,b)=>S.lang==="es"?a:b;
const L=o=>Array.isArray(o)?o[S.lang==="es"?0:1]:o;
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* fotos reales: img/photos.js define window.PHOTOS = {clave:{f,a,l,src}} */
const PH=window.PHOTOS||{};
const photo=k=>PH[k]?`<img class="photo" src="${PH[k].f}" alt=""><small class="cr">📷 ${esc(PH[k].a)} · ${esc(PH[k].l)}</small>`:"";

/* ============ catálogo ============ */
const LABOR=30;
const ETH=.22,EPIV=-.225,ELIFT=.015,PSUC=["c24","eps","pcie","sataP"],GROM={eps:0,c24:1,pcie:2,sataP:2},GROMY=[.39,.27,.15];
const ELT=()=>!!(G&&G.s&&G.s.tower==="elite");
const rq=()=>{const r=(hand&&hand.rot)||0;return ELT()?(r>>1)%4:r%4};
const rtilt=()=>ELT()&&!!(((hand&&hand.rot)||0)&1);
const LAB=()=>LABOR+(ELT()?15:0);
function initRoute(s){s.routed={};PSUC.forEach(k=>{if(s.conn[k]==="on"||s.conn[k]==="loose")s.routed[k]=true})}
const CAT={
 ram8:{n:["Sustitución de módulo RAM DDR4 8 GB","DDR4 8 GB RAM module replacement"],p:45,kind:"ram",ph:"ram"},
 psu650:{n:["Sustitución de fuente ATX 650 W","650 W ATX PSU replacement"],p:95,kind:"psu",ph:"psu"},
 ssd500:{n:["Sustitución de SSD SATA 500 GB","500 GB SATA SSD replacement"],p:59,kind:"ssd",ph:"ssd"},
 paste:{n:["Cambio de pasta térmica","Thermal paste renewal"],p:10,kind:null,ph:"paste"},
 clean:{n:["Limpieza interna a fondo","Deep internal cleaning"],p:15,kind:null,ph:"dust"},
 cpuseat:{n:["Recolocación del procesador y revisión del zócalo","CPU reseat and socket check"],p:20,kind:null,ph:"cpu"}
};
/* tienda online de proveedores (precio de compra) */
const PROD={
 d4_8:{n:["Kingston DDR4 8 GB 3200 MHz","Kingston DDR4 8 GB 3200 MHz"],d:["DIMM 288 contactos · 1,2 V","288-pin DIMM · 1.2 V"],p:27,kind:"ram",o:{ddr:4,gb:8},ph:"ram"},
 d4_16:{n:["Corsair Vengeance DDR4 16 GB 3200 MHz","Corsair Vengeance DDR4 16 GB 3200 MHz"],d:["DIMM 288 contactos · 1,2 V","288-pin DIMM · 1.2 V"],p:48,kind:"ram",o:{ddr:4,gb:16},ph:"ram"},
 d5_8:{n:["Crucial DDR5 8 GB 4800 MHz","Crucial DDR5 8 GB 4800 MHz"],d:["DIMM 288 contactos · 1,1 V","288-pin DIMM · 1.1 V"],p:31,kind:"ram",o:{ddr:5,gb:8},ph:"ram"},
 p450:{n:["Tacens Radix 450 W","Tacens Radix 450 W"],d:["ATX · sin certificación 80 Plus","ATX · no 80 Plus rating"],p:35,kind:"psu",o:{watts:450},ph:"psu"},
 p650:{n:["Corsair CV650 650 W","Corsair CV650 650 W"],d:["ATX · 80 Plus Bronze","ATX · 80 Plus Bronze"],p:62,kind:"psu",o:{watts:650},ph:"psu"},
 p850:{n:["Seasonic Focus GX 850 W","Seasonic Focus GX 850 W"],d:["ATX · 80 Plus Gold · modular","ATX · 80 Plus Gold · modular"],p:112,kind:"psu",o:{watts:850},ph:"psu"},
 ssdS:{n:["Samsung 870 EVO 500 GB","Samsung 870 EVO 500 GB"],d:["SSD 2,5\" SATA III","2.5\" SATA III SSD"],p:45,kind:"ssd",o:{form:"sata"},ph:"ssd"},
 ssdN:{n:["WD Blue SN580 500 GB","WD Blue SN580 500 GB"],d:["SSD M.2 2280 NVMe PCIe 4.0","M.2 2280 NVMe PCIe 4.0 SSD"],p:42,kind:"ssd",o:{form:"m2"},ph:"ssd"},
 paste:{n:["Arctic MX-4 pasta térmica 4 g","Arctic MX-4 thermal paste 4 g"],d:["≈ 5 aplicaciones","≈ 5 applications"],p:7,kind:"paste",uses:5,ph:"paste"}
};
const SHIP={normal:{p:5,n:["Envío estándar (24 h)","Standard shipping (24 h)"]},urgent:{p:14,n:["Envío urgente (mensajero en 1 h)","Express (courier in 1 h)"]}};
let _id=0;
const item=(kind,o={})=>Object.assign({id:"i"+(++_id),kind,bad:false,gb:8,ddr:4,form:"sata",watts:650,draw:0,needsPower:false,isNew:false},o);
const INAME=i=>{if(i.prod)return L(PROD[i.prod].n)+X(" (nuevo)"," (new)");const n=X(" (nuevo)"," (new)");return i.kind==="ram"?X(`RAM DDR4 ${i.gb} GB`,`DDR4 RAM ${i.gb} GB`)+(i.isNew?n:""):i.kind==="psu"?X(`Fuente ${i.watts} W`,`${i.watts} W PSU`)+(i.isNew?n:""):i.kind==="gpu"?X("Tarjeta gráfica","Graphics card"):X("SSD SATA","SATA SSD")+(i.isNew?n:"")};

/* ============ casos ============ */
const CASES=[
{id:"c24",d:1,who:{n:"Antonio",skin:"#e8b48f",hair:"#d1d5db",shirt:"#64748b"},need:[],
 intro:[["Buenas… mire, a ver si me puede ayudar. Me he mudado hace nada y el ordenador no hay manera.","Hello… let's see if you can help me. I've just moved house and the computer won't work at all."],["Le doy al botón y nada, ni una lucecita. Mi nieto dice que será «la placa esa»… yo de esto no entiendo.","I press the button and nothing, not even a little light. My grandson says it'll be «that board thing»… I don't understand these things."]],
 qs:[{q:["¿Ha probado en otro enchufe?","Have you tried another socket?"],a:["Sí, sí, en dos enchufes distintos. Y la lámpara en esos enchufes funciona.","Yes, in two different sockets. And the lamp works in them."],n:["Probado en otros enchufes: la toma de corriente está bien.","Tried other sockets: mains outlet is fine."]},
  {q:["¿Cómo trajo el ordenador en la mudanza?","How did you move the computer?"],a:["En el maletero del coche, tumbado. Iba un poco suelto, la verdad, y hubo algún que otro bache.","In the car boot, lying down. It was a bit loose, to be honest, and there were a few bumps."],n:["Transportado tumbado, con golpes.","Carried lying down, with knocks."]},
  {q:["¿Hace algún ruido u olor a quemado?","Any noise or burning smell?"],a:["Nada de nada. Ni ruido ni olor. Como si estuviera muerto.","Nothing at all. No noise, no smell. As if it were dead."],n:["Sin ruido ni olor a quemado.","No noise or burning smell."]},
  {q:["¿Cuántos años tiene el equipo?","How old is the computer?"],a:["Pues tendrá unos tres años. Me lo montó una tienda del barrio.","About three years. A local shop built it for me."],n:null}],
 bye:["Pues se lo dejo. Llámeme cuando sepa algo, ¿eh? Que sin el ordenador no veo a los nietos por videollamada.","I'll leave it with you. Call me when you know something — without it I can't video-call my grandchildren."],
 exp:[["El conector grande de 24 pines que alimenta la placa base se había soltado con los golpes del viaje. Lo he vuelto a conectar hasta que encaja con su clic.","The big 24-pin connector powering the motherboard came loose with the knocks of the trip. I reconnected it until it clicked."],["La fuente de alimentación estaba quemada y la he cambiado.","The power supply was burnt out and I replaced it."],["Era un fallo del sistema operativo.","It was an operating-system fault."]],
 hint:["Sin ninguna señal de vida: piensa en la alimentación. Abre el equipo e inspecciona los conectores que salen de la fuente. El probador de fuentes te dirá si la fuente está bien.","No sign of life at all: think power. Open it and inspect the PSU connectors. The PSU tester tells you if the PSU is fine."],
 setup:s=>{s.conn.c24="loose"}},
{id:"vid",d:1,who:{n:"Laura",skin:"#f1c7a5",hair:"#6b3f1d",shirt:"#db2777"},need:[],
 intro:[["¡Hola! Vengo un poco desesperada. Me he comprado un monitor nuevo, grandote, para trabajar desde casa.","Hi! I'm a bit desperate. I bought a new monitor, a big one, to work from home."],["Enciendo el ordenador, oigo los ventiladores y todo… pero la pantalla dice «sin señal». ¡Y el monitor es nuevecito!","I turn on the computer, I hear the fans and everything… but the screen says «no signal». And the monitor is brand new!"]],
 qs:[{q:["¿Conectó usted el monitor nuevo?","Did you connect the new monitor yourself?"],a:["Sí. Quité el cable viejo y metí el HDMI nuevo por detrás, en el primer agujero que vi que encajaba.","Yes. I removed the old cable and plugged the new HDMI at the back, in the first hole it fitted."],n:["Conectó el HDMI «en el primer hueco que encajaba».","She plugged HDMI into «the first hole that fitted»."]},
  {q:["¿Con el monitor viejo funcionaba?","Did it work with the old monitor?"],a:["Perfecto hasta ayer. Lo cambié porque era pequeño.","Perfectly until yesterday. I swapped it because it was small."],n:["Con el monitor anterior funcionaba.","It worked with the previous monitor."]},
  {q:["¿El ordenador tiene tarjeta gráfica?","Does the computer have a graphics card?"],a:["Ehh… creo que sí, me pusieron una para editar vídeo. ¿Eso importa?","Erm… I think so, they fitted one for video editing. Does that matter?"],n:["Tiene una tarjeta gráfica dedicada.","It has a dedicated graphics card."]},
  {q:["¿Ha probado con otro cable?","Have you tried another cable?"],a:["No, solo tengo el que venía con el monitor.","No, I only have the one that came with the monitor."],n:null}],
 bye:["Le dejo la torre y el cable. ¡Ojalá sea una tontería!","I'll leave the tower and the cable. I hope it's something silly!"],
 exp:[["El monitor estaba conectado a la salida de vídeo de la placa base. Como el equipo tiene tarjeta gráfica, esa salida se desactiva. Lo he conectado a la salida de la gráfica.","The monitor was plugged into the motherboard's video output. With a graphics card fitted, that output is disabled. I plugged it into the graphics card."],["El monitor nuevo venía defectuoso.","The new monitor was faulty."],["Había que reinstalar los controladores.","The drivers had to be reinstalled."]],
 hint:["Ventiladores normales pero «sin señal»: no hace falta abrir. Mira la parte trasera: ¿dónde está enchufado el cable del monitor?","Normal fans but «no signal»: no need to open it. Look at the back: where is the monitor cable plugged in?"],
 setup:s=>{s.slot.gpu=item("gpu",{needsPower:true,draw:150});s.conn.pcie="on";s.video="board"}},
{id:"ram",d:2,who:{n:"Raúl",skin:"#d9a57a",hair:"#111827",shirt:"#16a34a"},need:["ram8"],
 intro:[["Ey, ¿qué tal? Tengo el PC fatal. Unas veces pita al encender y no arranca, y otras arranca y a los diez minutos, pantallazo azul.","Hey, how's it going? My PC is a mess. Sometimes it beeps on power-up and won't start, and other times it boots and ten minutes later, blue screen."],["Ya lo he formateado dos veces y nada. Me lo montó mi tío.","I've already formatted it twice, nothing. My uncle built it."]],
 qs:[{q:["¿Qué pone en el pantallazo azul?","What does the blue screen say?"],a:["Algo de MEMORY_MANAGEMENT, creo. Le hice foto pero no la encuentro.","Something like MEMORY_MANAGEMENT, I think. I took a photo but can't find it."],n:["Pantallazo azul MEMORY_MANAGEMENT.","MEMORY_MANAGEMENT blue screen."]},
  {q:["¿Ha cambiado algo últimamente?","Has anything changed lately?"],a:["Mi tío le puso más memoria hace un mes, de un ordenador viejo suyo.","My uncle added more memory a month ago, from an old computer of his."],n:["Hace un mes se añadió un módulo de RAM usado.","A used RAM module was added a month ago."]},
  {q:["¿Cómo son los pitidos?","What are the beeps like?"],a:["Varios seguidos, piii, piii, piii. Y se reinicia solo.","Several in a row, beep, beep, beep. And it restarts itself."],n:["Pitidos repetidos y reinicios.","Repeated beeps and restarts."]},
  {q:["¿Para qué lo usa?","What do you use it for?"],a:["Para jugar y para clase. Necesito 16 GB sí o sí, los juegos se comen la RAM.","Gaming and school. I definitely need 16 GB, games eat RAM."],n:["Quiere seguir teniendo 16 GB.","He wants to keep 16 GB."]}],
 bye:["Vale, se lo dejo. Páseme presupuesto antes de cambiar nada, que voy justo de dinero.","OK, I'll leave it. Send me a quote before changing anything, money's tight."],
 exp:[["Uno de los dos módulos de memoria estaba defectuoso. Lo localicé probando cada módulo por separado y lo he sustituido por uno nuevo.","One of the two memory modules was faulty. I found it by testing each module separately and replaced it with a new one."],["El disco duro estaba fallando.","The hard drive was failing."],["Tenía un virus.","It had a virus."]],
 hint:["Pitidos + MEMORY_MANAGEMENT apuntan a la RAM. Prueba los módulos de uno en uno: desenchufado, con pulsera, abriendo los clips. Enciende tras cada cambio.","Beeps + MEMORY_MANAGEMENT point to RAM. Test the modules one at a time: unplugged, strap on, opening the clips. Power on after each change."],
 setup:s=>{s.slot.r4.bad=true}},
{id:"gpu",d:2,who:{n:"Sofía",skin:"#c68e6a",hair:"#3f2a1d",shirt:"#7c3aed"},need:[],
 intro:[["Hola, buenas tardes. Le traigo el ordenador de mi hijo, que se ha empeñado en ponerle una tarjeta gráfica nueva él solito.","Good afternoon. I've brought my son's computer: he insisted on fitting a new graphics card himself."],["Desde entonces no se ve nada en la pantalla. Él dice que la tarjeta viene rota y quiere devolverla, pero a mí me da que lo ha montado mal.","Since then nothing shows on screen. He says the card is broken and wants to return it, but I think he fitted it wrong."]],
 qs:[{q:["¿Se encienden los ventiladores?","Do the fans spin?"],a:["Sí, se oye todo como siempre. Bueno, mi hijo dice que el ventilador de la tarjeta no gira.","Yes, it sounds as usual. Well, my son says the card's fan doesn't spin."],n:["El ventilador de la gráfica no gira.","The graphics-card fan doesn't spin."]},
  {q:["¿Le sobró alguna pieza o cable?","Was any part or cable left over?"],a:["Ahora que lo dice… dijo que sobraba un cable de la fuente, uno con muchas patillas.","Now that you mention it… he said a PSU cable with lots of pins was left over."],n:["Sobró un cable de la fuente.","A PSU cable was left over."]},
  {q:["¿Qué potencia tiene la fuente?","What wattage is the PSU?"],a:["Mi hijo dice que 650 «y pico», que de sobra.","My son says 650 «and something», plenty."],n:["Fuente de 650 W.","650 W PSU."]},
  {q:["¿Dónde conectaron el monitor?","Where is the monitor plugged in?"],a:["En la tarjeta nueva, eso sí lo miré yo.","Into the new card, I checked that myself."],n:["El monitor está en la gráfica.","The monitor is on the graphics card."]}],
 bye:["Se lo dejo. Y si es culpa de mi hijo, dígamelo, que se va a enterar.","I'll leave it. And if it's my son's fault, tell me — he'll hear about it."],
 exp:[["La gráfica necesita un cable de alimentación propio (PCIe de 8 pines) porque la ranura solo da 75 W. Estaba sin conectar; lo he conectado.","The graphics card needs its own power cable (8-pin PCIe) because the slot only gives 75 W. It wasn't connected; I connected it."],["La tarjeta venía rota y hay que devolverla.","The card was broken and must be returned."],["La placa base no es compatible.","The motherboard isn't compatible."]],
 hint:["La ranura PCIe da como mucho 75 W. Mira el borde superior de la gráfica: ¿tiene conectado su cable de alimentación?","The PCIe slot gives at most 75 W. Check the top edge of the card: is its power cable connected?"],
 setup:s=>{s.slot.gpu=item("gpu",{needsPower:true,draw:180});s.conn.pcie="off";s.video="gpu"}},
{id:"heat",d:3,who:{n:"Manolo",skin:"#e0a983",hair:"#9ca3af",shirt:"#0369a1"},need:["clean","paste"],
 intro:[["Buenos días. Le traigo el ordenador de la gestoría, que lleva unas semanas que no hay quien trabaje.","Good morning. I've brought the office computer: for weeks it's been impossible to work."],["Funciona un rato y, de repente, se apaga. Sin avisar. Ya he perdido dos veces lo que estaba escribiendo.","It works for a while and suddenly switches off. No warning. I've lost what I was typing twice."]],
 qs:[{q:["¿Cuánto tarda en apagarse?","How long until it switches off?"],a:["Por la mañana aguanta más; a mediodía, con el calor, a lo mejor diez minutos.","In the morning it lasts longer; at midday, in the heat, maybe ten minutes."],n:["Se apaga antes cuando hace calor.","It switches off sooner when it's hot."]},
  {q:["¿Hace ruido?","Is it noisy?"],a:["Muchísimo, como un secador de pelo. Antes no hacía tanto.","Very, like a hair dryer. It didn't used to."],n:["Ventiladores muy ruidosos.","Very loud fans."]},
  {q:["¿Cuándo se limpió por dentro?","When was it cleaned inside?"],a:["¿Limpiar por dentro? Nunca. Tiene cinco años y está en el suelo, al lado de la impresora.","Cleaned inside? Never. It's five years old and sits on the floor next to the printer."],n:["5 años sin limpiar, en el suelo.","5 years uncleaned, on the floor."]},
  {q:["¿Ha instalado algún programa nuevo?","Have you installed any new software?"],a:["Lo de siempre, el programa de facturas. Nada nuevo.","The usual, the invoicing program. Nothing new."],n:null}],
 bye:["Se lo dejo. Lo necesito para el lunes como muy tarde, que cerramos trimestre.","I'll leave it. I need it by Monday at the latest, it's quarter end."],
 exp:[["Estaba lleno de polvo y la pasta térmica del procesador estaba seca: se sobrecalentaba y se apagaba para protegerse. Lo he limpiado y he renovado la pasta.","It was full of dust and the CPU thermal paste had dried: it overheated and shut down to protect itself. I cleaned it and renewed the paste."],["La fuente estaba mal.","The PSU was faulty."],["Era el programa de facturas.","It was the invoicing program."]],
 hint:["Se apaga con calor y hace ruido: mira la temperatura en la BIOS. Limpia el polvo sujetando las aspas y revisa la pasta térmica (desconecta el ventilador, afloja en cruz y levanta el disipador).","Shuts down in heat and is loud: check the temperature in the BIOS. Blow out dust holding the blades and check the thermal paste (unplug the fan, loosen crosswise, lift the heatsink)."],
 setup:s=>{s.cooler.dust=3;s.cooler.paste="dry"}},
{id:"cpu",d:3,who:{n:"Lucía",skin:"#e8b896",hair:"#1f1410",shirt:"#7c3aed"},need:["cpuseat","paste"],
 intro:[["Hola… vengo a confesar algo. Vi un vídeo de cómo cambiar la pasta térmica y quise hacerlo yo misma.","Hi… I have a confession. I watched a video on changing thermal paste and wanted to do it myself."],["Ahora lo enciendo y los ventiladores giran, pero la pantalla se queda negra. No sale nada.","Now I switch it on and the fans spin, but the screen stays black. Nothing."]],
 qs:[{q:["¿Sacó el procesador del zócalo?","Did you take the processor out of the socket?"],a:["Sí, para limpiarlo bien por los dos lados. Al volver a ponerlo, la palanca costaba muchísimo de bajar y la dejé como pude.","Yes, to clean it properly on both sides. Putting it back, the lever was really hard to push down, so I left it as best I could."],n:["Sacó la CPU; la palanca no bajaba bien.","Took the CPU out; the lever wouldn't go down properly."]},
  {q:["¿Pita al encender?","Does it beep at power-on?"],a:["No, nada de pitidos. Solo se oyen los ventiladores.","No beeps at all. Just the fans."],n:["Sin pitidos; ventiladores sí.","No beeps; fans do spin."]},
  {q:["¿Cuánta pasta puso?","How much paste did you use?"],a:["Pues bastante, para que sobrara. Casi medio tubo.","Quite a lot, to be safe. Almost half a tube."],n:["Demasiada pasta.","Way too much paste."]},
  {q:["¿Antes funcionaba bien?","Did it work fine before?"],a:["Sí, perfecto. Solo quería que se calentara menos.","Yes, perfect. I just wanted it to run cooler."],n:null}],
 bye:["Se lo dejo. Por favor, dígame que no lo he roto…","I'll leave it with you. Please tell me I haven't broken it…"],
 exp:[["El procesador había quedado torcido en el zócalo y la palanca sin enganchar, así que la placa no lo detectaba. Además había demasiada pasta. He limpiado, he recolocado la CPU alineando el triángulo y he puesto la cantidad justa de pasta.","The processor had been left crooked in the socket with the lever unhooked, so the board couldn't detect it. There was also far too much paste. I cleaned it, reseated the CPU aligning the triangle and applied the right amount of paste."],["La memoria RAM estaba estropeada.","The RAM was faulty."],["Se había quemado la fuente de alimentación.","The power supply had burnt out."]],
 hint:["Ventiladores sí, imagen y pitidos no, y alguien ha tocado el procesador: quita el disipador y mira la CPU. Limpia la pasta, abre la palanca, saca la CPU por los bordes y vuelve a colocarla alineando el triángulo dorado.","Fans yes, image and beeps no, and someone touched the CPU: remove the heatsink and look at it. Wipe the paste, open the lever, lift the CPU by its edges and seat it again aligning the gold triangle."],
 setup:s=>{s.cpu.seat="bad";s.cpu.lever="unhooked";s.cooler.paste="much"}},
{id:"psu",d:3,who:{n:"Iván",skin:"#f0c09a",hair:"#b45309",shirt:"#111827"},need:["psu650"],
 intro:[["¿Qué pasa? Me compré una gráfica nueva, de las potentes, y la instalé yo. Funciona, ¿eh?","Hey. I bought a new graphics card, a powerful one, and fitted it myself. It works, OK?"],["Pero en cuanto abro un juego exigente, a los pocos minutos: ¡pum!, se reinicia. En el escritorio va perfecto.","But as soon as I open a demanding game, a few minutes later: boom, it restarts. On the desktop it's perfect."]],
 qs:[{q:["¿Qué fuente tiene?","Which PSU do you have?"],a:["La que traía la torre. Creo que en la pegatina pone 450 W.","The one that came with the case. I think the sticker says 450 W."],n:["Fuente de 450 W.","450 W PSU."]},
  {q:["¿Se calienta mucho la gráfica?","Does the card get very hot?"],a:["Unos 70 grados jugando, normal según los foros.","About 70 degrees gaming, normal according to forums."],n:["Temperaturas de la gráfica normales.","Normal graphics temperatures."]},
  {q:["¿Pasa solo jugando?","Does it only happen when gaming?"],a:["Solo con juegos gordos o al renderizar. Navegando, nunca.","Only with heavy games or rendering. Browsing, never."],n:["Solo se reinicia con carga alta.","Only restarts under heavy load."]},
  {q:["¿Conectó todos los cables de la gráfica?","Did you connect all the card's cables?"],a:["Sí, el de 8 pines a la gráfica, lo vi en un tutorial.","Yes, the 8-pin to the card, I saw it in a tutorial."],n:["La gráfica tiene su cable PCIe conectado.","The card has its PCIe cable connected."]}],
 bye:["Se lo dejo. Si hay que cambiar algo, dígame precio antes.","I'll leave it. If something needs replacing, tell me the price first."],
 exp:[["La fuente de 450 W no daba potencia suficiente para la gráfica nueva cuando trabajaba a tope, y el equipo se reiniciaba. La he sustituido por una de 650 W.","The 450 W PSU couldn't supply enough power for the new card at full load, so the PC restarted. I replaced it with a 650 W unit."],["La gráfica estaba defectuosa.","The graphics card was faulty."],["Había que actualizar Windows.","Windows needed updating."]],
 hint:["Solo falla bajo carga: haz una prueba de estrés y mira la etiqueta de la fuente. Cambiar una fuente implica soltar todos sus cables y sus 4 tornillos traseros.","It only fails under load: run a stress test and read the PSU label. Replacing a PSU means unplugging all its cables and its 4 rear screws."],
 setup:s=>{s.slot.gpu=item("gpu",{needsPower:true,draw:260});s.conn.pcie="on";s.video="gpu";s.slot.psu=item("psu",{watts:450})}}
];

/* ============ modelo del PC ============ */
function newPC(c){
 const s={plugged:true,strap:false,drained:false,on:false,ts:[true,true],panel:true,psuScrews:true,gpuScrew:true,gpuLatch:"closed",ssdScrews:true,
  slot:{r1:null,r2:item("ram"),r3:null,r4:item("ram"),gpu:null,ssd:item("ssd"),psu:item("psu")},
  clip:{r1:"closed",r2:"closed",r3:"closed",r4:"closed"},
  cooler:{mounted:true,tight:true,dust:0,paste:"ok"},cpu:{in:true,lever:"closed",seat:"ok"},
  conn:{c24:"on",eps:"on",pcie:"none",sataD:"on",sataP:"on",fan:"on"},
  tower:(T=>T[Math.random()*T.length|0])(["office","gaming","retro","pano"].concat(tier()>=3?["elite","elite"]:[])),video:"board",pullWarn:{},damage:0,bench:[],taken:{},quote:null,qtries:0,viol:[],log:[],sel:null,view:"back",last:null};
 c.setup(s);s.hadGpu=!!s.slot.gpu;return s;
}
const CONN={
 c24:{n:["Conector ATX 24 pines","24-pin ATX connector"],latch:true,psu:true,ph:"atx24"},
 eps:{n:["Conector CPU 8 pines (EPS)","CPU 8-pin (EPS)"],latch:true,psu:true,ph:"eps"},
 pcie:{n:["Alimentación PCIe 8 pines (gráfica)","8-pin PCIe power (graphics)"],latch:true,psu:true,ph:"pcie"},
 sataD:{n:["Cable SATA de datos","SATA data cable"],latch:true,psu:false,ph:"sata"},
 sataP:{n:["Alimentación SATA","SATA power"],latch:false,psu:true,ph:"satap"},
 fan:{n:["Conector CPU_FAN","CPU_FAN connector"],latch:false,psu:false,ph:"fanc"}
};
const temp=s=>Math.round(42+s.cooler.dust*15+({ok:0,fresh:0,dry:30,none:48,much:6}[s.cooler.paste])+(s.conn.fan!=="on"?30:0)+(!s.cooler.tight?18:0));
const ramList=s=>["r1","r2","r3","r4"].map(k=>s.slot[k]&&s.clip[k]==="closed"?s.slot[k]:null).filter(Boolean);
function boot(s){
 const r={led:false,fan:false,beep:null,lines:[],reach:"none",crash:false};const P=s.slot.psu,l=r.lines;
 if(!s.plugged||!stripOn||!P||P.dead||s.conn.c24!=="on"){l.push(X("Pulsas el botón… nada. Ni un LED ni un ventilador.","You press the button… nothing. Not one LED or fan."));return r}
 if(!s.cooler.mounted){r.nocooler=true;l.push(X("¡Lo apagas al instante! Encender sin disipador quema la CPU en segundos.","You switch it off at once! Powering on without a heatsink burns the CPU in seconds."));return r}
 r.led=true;r.fan=true;
 if(!s.cpu.in||s.cpu.seat!=="ok"||s.cpu.lever!=="closed"){l.push(X("Giran los ventiladores, pero ni imagen ni pitidos. En la placa se queda encendido el LED de diagnóstico «CPU».","Fans spin, but no image and no beeps. The board's «CPU» debug LED stays lit."));return r}
 if(s.conn.eps!=="on"){l.push(X("Giran los ventiladores, pero no arranca: ni imagen ni pitidos.","Fans spin but it doesn't start: no image, no beeps."));return r}
 const rs=ramList(s);
 if(!rs.length){r.beep=X("pitidos largos repetidos","repeated long beeps");l.push(X("Sin imagen.","No image."));return r}
 const g=s.slot.gpu;
 if(rs.some(i=>i.bad)){r.beep=X("piii, piii, piii… y se reinicia","beep, beep, beep… and it restarts");l.push(X("Unas veces sin imagen; otras llega a Windows y da pantallazo azul: MEMORY_MANAGEMENT.","Sometimes no image; sometimes it reaches Windows then blue-screens: MEMORY_MANAGEMENT."));r.crash=true;return r}
 if(g&&g.needsPower&&s.conn.pcie!=="on"){l.push(X("Sin imagen. El ventilador de la gráfica no gira y un LED rojo de la gráfica está encendido.","No image. The card's fan doesn't spin and a red LED on the card is lit."));return r}
 if(!s.video){l.push(X("El equipo suena normal, pero el monitor dice «SIN SEÑAL»: no hay ningún cable de vídeo conectado al PC.","The machine sounds normal, but the monitor says «NO SIGNAL»: no video cable is connected to the PC."));return r}
 if((g&&s.video==="board")||(!g&&s.video==="gpu")){l.push(X("Monitor: «SIN SEÑAL». El equipo suena normal.","Monitor: «NO SIGNAL». The machine sounds normal."));return r}
 r.reach="post";l.push("POST… OK",`CPU: Intel Core i5-10400 · RAM: ${rs.reduce((a,i)=>a+i.gb,0)} GB`);
 if(s.conn.fan!=="on")l.push("CPU Fan Error! Press F1 to continue.");
 if(!s.slot.ssd||s.conn.sataD!=="on"||s.conn.sataP!=="on"){l.push(X("No bootable device — inserta un disco de arranque.","No bootable device — insert boot disk."));return r}
 r.reach="os";const T=temp(s);r.temp=T;
 if(T>=90){l.push(X(`Windows arranca… y a los pocos minutos se apaga de golpe (CPU ${T} °C).`,`Windows boots… and a few minutes later it cuts out (CPU ${T} °C).`));r.crash=true;return r}
 l.push(X("Windows arranca con normalidad.","Windows boots normally."));return r;
}
function vidRefresh(s){if(s.on&&G.screen&&G.screen.t&&G.screen.t[1]==="Power-on"){const r=boot(s);G.screen=Object.assign({},G.screen,{lines:r.lines});s.last=r}}
const weak=s=>s.slot.gpu&&s.slot.psu&&s.slot.psu.watts<(s.slot.gpu.draw+250);
function issues(s){
 const I=[],r=boot(Object.assign({},s,{plugged:true,video:s.video||s.vidLast||s.vidHome||"board"}));
 if(r.reach!=="os"||r.crash)I.push(X("el equipo sigue sin arrancar bien","the machine still doesn't boot properly"));
 if(r.reach==="os"&&!r.crash&&weak(s))I.push(X("se sigue reiniciando al jugar","it still restarts when gaming"));
 if(r.reach==="os"&&s.conn.fan!=="on")I.push(X("el ventilador de la CPU no está conectado","the CPU fan isn't connected"));
 if(Object.values(s.conn).includes("loose"))I.push(X("hay un conector mal encajado","a connector isn't fully seated"));
 if(s.slot.gpu&&!s.gpuScrew)I.push(X("la gráfica quedó sin atornillar","the graphics card was left unscrewed"));
 if(!s.psuScrews||!s.ssdScrews||!s.cooler.tight)I.push(X("quedaron tornillos sin poner","some screws were left out"));
 return I;
}

/* ============ acciones ============ */
const log=(k,es,en)=>G.s.log.push({k,t:[es,en]});
function viol(k,w,es,en,once){const s=G.s;if(once&&s.viol.some(v=>v[0]===k))return;s.viol.push([k,w]);log("ko","⚠️ "+es,"⚠️ "+en)}
function phys(inside){const s=G.s;
 if(s.plugged||s.on)viol("plug",5,"Manipulas el equipo enchufado: riesgo eléctrico. Desenchúfalo primero.","You handle it plugged in: electrical risk. Unplug it first.");
 if(inside&&!s.strap)viol("esd",3,"Sin pulsera antiestática: la ESD puede dañar componentes aunque no la notes.","No anti-static strap: ESD can damage parts without you feeling it.");
 if(inside&&!s.drained&&!s.plugged)viol("drain",2,"Consejo: tras desenchufar, pulsa el botón de encendido para descargar los condensadores.","Tip: after unplugging, press the power button to drain the capacitors.",true);
}
const blk=(es,en)=>{log("info","🚫 "+es,"🚫 "+en);return false};
const q=(s,k)=>s.quote&&s.quote.items.includes(k);
const qk=(s,kind)=>s.quote&&s.quote.items.some(k=>CAT[k].kind===kind);
const TOOLREQ={ts:"screwdriver",gpuScrew:"screwdriver",psuScrews:"screwdriver",ssdScrews:"screwdriver",loosen:"screwdriver",tighten:"screwdriver",cleanOK:"air",cleanBAD:"air",wipe:"alcohol",pasteOn:"paste"};
const TOOLN={screwdriver:["el destornillador de estrella: está en el panel de herramientas de la pared","the Phillips screwdriver: it's on the tool pegboard"],air:["el bote de aire comprimido: está en la mesa del taller","the compressed-air can: it's on the workbench"],alcohol:["el alcohol isopropílico: está en la mesa del taller, junto al paño","the isopropyl alcohol: it's on the workbench, next to the cloth"],paste:["la jeringa de pasta térmica: cógela de la estantería del almacén","the thermal paste syringe: take it from the storeroom shelf"]};
function A(x,p,id){
 const s=G.s;
 {const need=TOOLREQ[x];if(need&&!(x==="ts"&&["gaming","pano","elite"].includes(s.tower))&&!(hand&&hand.t==="tool"&&hand.k===need)){const n=TOOLN[need];return blk("Necesitas "+n[0]+".","You need "+n[1]+".")}}
 if(ELT()&&["ramIn","gpuIn","psuIn","mount"].includes(x)&&hand&&!rtilt())return blk("Esta torre va inclinada: así la pieza no queda alineada con la placa y no encaja. Gírala con "+(TOUCH?"el botón Girar":"R")+" hasta que quede inclinada igual que la caja.","This case is tilted: the part isn't aligned with the board and won't fit. Turn it with R until it tilts like the case.");
 switch(x){
 /* --- exterior --- */
 case"cord":if(s.plugged&&s.on&&s.slot.psu&&!s.slot.psu.dead&&Math.random()<(window.__SHORT??.1)){s.plugged=false;s.on=false;G.screen=null;s.slot.psu.dead=true;s.burnt=true;s.damage+=45;viol("short",6,"¡CHISPAZO! Has desenchufado el equipo encendido y ha habido un cortocircuito: la fuente se ha quemado. Tendrás que cambiarla y pagarla tú (45 €). Apaga siempre desde el sistema o con el botón antes de desenchufar.","SPARK! You unplugged it while running and it shorted: the PSU burnt out. You must replace it and pay for it (45 €). Always shut down before unplugging.");window.__onShort&&window.__onShort();return true}
  if(s.plugged&&s.on)log("ko","Lo desenchufas encendido: el equipo se apaga de golpe. Esta vez no ha pasado nada, pero puede provocar un cortocircuito.","You unplug it while on: it cuts out. Nothing happened this time, but it can cause a short circuit.");
  s.plugged=!s.plugged;if(!s.plugged){s.on=false;G.screen=null}log("info",s.plugged?"Enchufas el cable de corriente.":"Desenchufas el cable de corriente.",s.plugged?"You plug in the power cord.":"You unplug the power cord.");break;
 case"drain":if(s.plugged)return blk("Primero desenchufa el cable de corriente.","Unplug the power cord first.");s.drained=true;log("ok","Mantienes pulsado el botón de encendido unos segundos: condensadores descargados.","You hold the power button a few seconds: capacitors drained.");break;
 case"strap":s.strap=!s.strap;log("info",s.strap?"Te pones la pulsera antiestática y la pinzas al chasis.":"Te quitas la pulsera.",s.strap?"You put on the anti-static strap and clip it to the chassis.":"You take off the strap.");break;
 case"ts":{const i=+id;if(!s.ts[i]&&!s.panel)return blk("Coloca primero la tapa.","Fit the side panel first.");s.ts[i]=!s.ts[i];log("info",s.ts[i]?"Aprietas el tornillo de la tapa.":"Desenroscas el tornillo de la tapa.",s.ts[i]?"You tighten the panel screw.":"You undo the panel screw.");break}
 case"panel":if(s.panel){if(s.ts[0]||s.ts[1])return blk("La tapa no se mueve: quedan tornillos traseros puestos.","The panel won't move: rear screws still in.");phys(false);s.panel=false;s.view="int";s.sel=null;log("info","Deslizas la tapa lateral hacia atrás y la retiras.","You slide the side panel back and lift it off.")}else{s.panel=true;log("info","Colocas la tapa lateral y la deslizas hasta que encaja.","You fit the side panel and slide it home.")}break;
 case"video":if(p===null){s.video=null;log("info","Desconectas el HDMI del monitor.","You unplug the monitor HDMI.");vidRefresh(s);return true}if(p==="gpu"&&!s.slot.gpu)return blk("No hay tarjeta gráfica instalada.","No graphics card installed.");s.video=p;s.vidLast=p;log("ok",`Conectas el HDMI del monitor a la ${p==="gpu"?"tarjeta gráfica":"placa base"}.`,`You plug the monitor HDMI into the ${p==="gpu"?"graphics card":"motherboard"}.`);vidRefresh(s);break;
 case"gpuScrew":if(!s.slot.gpu)return blk("No hay gráfica.","No graphics card.");phys(false);s.gpuScrew=!s.gpuScrew;log("info",s.gpuScrew?"Atornillas el soporte de la gráfica al chasis.":"Quitas el tornillo del soporte de la gráfica.",s.gpuScrew?"You screw the card bracket to the chassis.":"You remove the card bracket screw.");break;
 case"psuScrews":if(!s.slot.psu&&!s.psuScrews)return blk("No hay fuente que atornillar.","No PSU to screw in.");phys(false);s.psuScrews=!s.psuScrews;log("info",s.psuScrews?"Pones los 4 tornillos traseros de la fuente.":"Quitas los 4 tornillos traseros de la fuente.",s.psuScrews?"You fit the PSU's 4 rear screws.":"You remove the PSU's 4 rear screws.");break;
 /* --- conectores --- */
 case"unplugOK":case"unplugBAD":{phys(true);const c=CONN[p];
  if(x==="unplugBAD"){s.pullWarn[p]=(s.pullWarn[p]||0)+1;
   if(s.pullWarn[p]>=2){s.damage+=12;viol("pull",4,`Has tirado de los cables otra vez y has dañado el ${L(c.n)}: repararlo te costará 12 €.`,`You pulled the wires again and damaged the ${L(c.n)}: 12 € to repair.`)}
   else{viol("pull",3,c.latch?"No sale y has forzado los cables: hay que presionar la pestaña.":"Nunca tires de los cables: se sueltan los pines. Tira del conector.",c.latch?"It won't come out and you strained the wires: press the latch.":"Never pull the wires: pins come loose. Pull the connector.");break}}
  s.conn[p]="off";log("ok",c.latch?`Presionas la pestaña y sueltas: ${L(c.n)} desconectado.`:`Tiras del conector (no de los cables): ${L(c.n)} desconectado.`,c.latch?`You press the latch and release: ${L(c.n)} disconnected.`:`You pull the connector (not the wires): ${L(c.n)} disconnected.`);break}
 case"route":{const ok=GROM[p]===id;if(!ok)return blk("Por ese pasacables el cable no llega bien: quedaría tirante y cruzando por delante de la placa. Busca el hueco que queda más cerca de su conector.","Through that grommet the cable won't reach properly: it would be stretched across the board. Find the hole closest to its connector.");s.routed=s.routed||{};s.routed[p]=true;log("ok",`Pasas el ${L(CONN[p].n)} por detrás de la bandeja y lo sacas por el pasacables. Queda recogido y sin tensión.`,`You route the ${L(CONN[p].n)} behind the tray and out through the grommet. Tidy and without strain.`);break}
 case"plugin":{phys(true);const c=CONN[p];
  if(c.psu&&!s.slot.psu)return blk("No hay fuente instalada.","No PSU installed.");
  if(ELT()&&PSUC.includes(p)&&!(s.routed&&s.routed[p]))return blk("En esta torre los cables de la fuente van por detrás de la bandeja de la placa: primero pasa el cable por un pasacables.","In this case the PSU cables run behind the motherboard tray: route the cable through a grommet first.");
  if(p==="pcie"&&!s.slot.gpu)return blk("No hay gráfica.","No graphics card.");
  if((p==="sataD"||p==="sataP")&&!s.slot.ssd)return blk("No hay disco instalado.","No drive installed.");
  if(p==="fan"&&!s.cooler.mounted)return blk("Monta antes el disipador.","Mount the heatsink first.");
  s.conn[p]="on";log("ok",`Alineas y presionas hasta oír el clic: ${L(c.n)} conectado.`,`You align and press until it clicks: ${L(c.n)} connected.`);break}
 case"seat":phys(true);s.conn[p]="on";log("ok",`Presionas el ${L(CONN[p].n)} a fondo: ¡clic! Ahora la pestaña engancha.`,`You push the ${L(CONN[p].n)} home: click! The latch now engages.`);break;
 /* --- RAM --- */
 case"clips":phys(true);s.clip[p]=s.clip[p]==="open"?"closed":"open";log("info",s.clip[p]==="open"?"Abres los clips de la ranura.":"Cierras los clips.",s.clip[p]==="open"?"You open the slot clips.":"You close the clips.");break;
 case"ramOut":phys(true);if(s.clip[p]!=="open")return blk("El módulo no sale: abre antes los clips de los extremos.","The module won't come out: open the end clips first.");s.bench.push(s.slot[p]);s.slot[p]=null;log("info","Extraes el módulo y lo dejas en la mesa antiestática.","You remove the module and place it on the anti-static mat.");break;
 case"ramIn":if(hand&&rq())return blk("La muesca del módulo no coincide con la de la ranura: gíralo con R.","The module's notch doesn't match the slot's: turn it with R.");{const i=s.bench.findIndex(b=>b.id===id),it=s.bench[i];if(it.ddr!==4)return blk("No entra: la muesca de un módulo DDR5 está en otra posición que la de una ranura DDR4. Pieza incompatible.","It won't fit: a DDR5 module's notch sits in a different place from a DDR4 slot. Incompatible part.");if(it.isNew&&!qk(s,"ram"))return blk("El cliente no ha aprobado un cambio de RAM en el presupuesto. Usa el teléfono de la mesa: da presupuesto incluyendo la pieza nueva y espera a que el cliente acepte.","The customer hasn't approved a RAM replacement in the quote. Use the phone on the desk: send a quote that includes the new part and wait for the customer to accept.");phys(true);if(s.clip[p]!=="open")return blk("Abre primero los clips de la ranura.","Open the slot clips first.");s.slot[p]=s.bench.splice(i,1)[0];s.clip[p]="closed";log("ok","Alineas la muesca y presionas por ambos extremos: ¡clic! Los clips se cierran solos.","You align the notch and press both ends: click! The clips close.");break}
 /* --- gráfica --- */
 case"gpuLatch":phys(true);s.gpuLatch=s.gpuLatch==="open"?"closed":"open";log("info",s.gpuLatch==="open"?"Presionas la pestaña de retención de la ranura PCIe.":"Sueltas la pestaña de la ranura.",s.gpuLatch==="open"?"You press the PCIe slot retention latch.":"You release the slot latch.");break;
 case"gpuOut":phys(true);if(s.gpuScrew)return blk("No sale: sigue atornillada al chasis.","It won't come out: still screwed to the chassis.");if(s.slot.gpu.needsPower&&s.conn.pcie!=="off")return blk("Desconecta antes su cable de alimentación PCIe.","Disconnect its PCIe power cable first.");if(s.gpuLatch!=="open")return blk("No sale: presiona la pestaña de retención de la ranura.","It won't come out: press the slot retention latch.");s.bench.push(s.slot.gpu);s.slot.gpu=null;s.conn.pcie="none";s.gpuLatch="closed";log("info","Extraes la gráfica sujetándola por los bordes.","You remove the card holding it by its edges.");break;
 case"gpuIn":if(hand&&rq())return blk("Así no entra en la ranura: gírala con R hasta que el conector dorado mire a la ranura y el soporte a la trasera.","It won't go in like that: turn it with R so the gold edge faces the slot and the bracket faces the rear.");{phys(true);const i=s.bench.findIndex(b=>b.id===id);s.slot.gpu=s.bench.splice(i,1)[0];s.conn.pcie=s.slot.gpu.needsPower?"off":"none";s.gpuScrew=false;log("ok","Insertas la gráfica en la PCIe x16 hasta que la pestaña hace clic. Falta atornillarla y alimentarla.","You seat the card in the PCIe x16 until the latch clicks. Still to screw in and power.");break}
 /* --- SSD --- */
 case"ssdScrews":phys(true);s.ssdScrews=!s.ssdScrews;log("info",s.ssdScrews?"Atornillas el SSD a la bahía.":"Desatornillas el SSD de la bahía.",s.ssdScrews?"You screw the SSD into the bay.":"You unscrew the SSD from the bay.");break;
 case"ssdOut":phys(true);if(s.conn.sataD!=="off"||s.conn.sataP!=="off")return blk("Desconecta antes los cables SATA de datos y alimentación.","Disconnect the SATA data and power cables first.");if(s.ssdScrews)return blk("Está atornillado a la bahía.","It's screwed into the bay.");s.bench.push(s.slot.ssd);s.slot.ssd=null;log("info","Retiras el SSD.","You remove the SSD.");break;
 case"ssdIn":{const i=s.bench.findIndex(b=>b.id===id),it=s.bench[i];if(it.form==="m2")return blk("Es un SSD M.2 NVMe: va en la ranura M.2 de la placa, no en la bahía SATA de 2,5\". Esta placa no tiene M.2 libre: pieza equivocada.","It's an M.2 NVMe SSD: it goes in an M.2 slot, not the 2.5\" SATA bay. This board has no free M.2: wrong part.");if(it.isNew&&!qk(s,"ssd"))return blk("El cliente no ha aprobado un cambio de disco. Usa el teléfono de la mesa: da presupuesto incluyendo la pieza nueva y espera a que el cliente acepte.","The customer hasn't approved a drive replacement. Use the phone on the desk: send a quote that includes the new part and wait for the customer to accept.");phys(true);s.slot.ssd=s.bench.splice(i,1)[0];s.ssdScrews=false;log("ok","Colocas el SSD en la bahía.","You place the SSD in the bay.");break}
 /* --- fuente --- */
 case"psuOut":{phys(true);const on=["c24","eps","pcie","sataP"].filter(k=>s.conn[k]==="on"||s.conn[k]==="loose");if(on.length)return blk("Aún hay cables de la fuente conectados: "+on.map(k=>L(CONN[k].n)).join(", ")+".","PSU cables still connected: "+on.map(k=>L(CONN[k].n)).join(", ")+".");if(s.psuScrews)return blk("Quita antes los 4 tornillos traseros de la fuente.","Remove the PSU's 4 rear screws first.");s.bench.push(s.slot.psu);s.slot.psu=null;log("info","Sacas la fuente con todos sus cables.","You take out the PSU with all its cables.");break}
 case"psuIn":{s.routed={};const i=s.bench.findIndex(b=>b.id===id),it=s.bench[i];if(it.isNew&&!qk(s,"psu"))return blk("El cliente no ha aprobado un cambio de fuente. Usa el teléfono de la mesa: da presupuesto incluyendo la pieza nueva y espera a que el cliente acepte.","The customer hasn't approved a PSU replacement. Use the phone on the desk: send a quote that includes the new part and wait for the customer to accept.");phys(true);s.slot.psu=s.bench.splice(i,1)[0];s.psuScrews=false;["c24","eps","sataP"].forEach(k=>s.conn[k]="off");if(s.slot.gpu&&s.slot.gpu.needsPower)s.conn.pcie="off";log("ok","Colocas la fuente con el ventilador hacia abajo. Falta atornillarla y conectar sus cables.","You fit the PSU fan-down. Still to screw in and connect its cables.");break}
 case"psuOpen":viol("psuopen",15,"¡Has intentado abrir la fuente! Sus condensadores guardan carga peligrosa aun desenchufada. Una fuente nunca se abre: se sustituye.","You tried to open the PSU! Its capacitors hold dangerous charge even unplugged. A PSU is never opened: it is replaced.");break;
 /* --- disipador --- */
 case"cleanOK":case"cleanBAD":if(!q(s,"clean"))return blk("La limpieza a fondo no está en un presupuesto aceptado.","Deep cleaning isn't in an accepted quote.");phys(true);s.cooler.dust=0;
  if(x==="cleanBAD")viol("blade",3,"Has soplado sin sujetar las aspas: el ventilador se embala y puede dañar su motor.","You blew without holding the blades: the fan overspins and can damage its motor.");
  log("ok","Limpias el polvo con aire comprimido, a ráfagas cortas.","You blow out the dust with short bursts of compressed air.");break;
 case"loosen":phys(true);s.cooler.tight=false;log("info","Aflojas los 4 tornillos del disipador en cruz, poco a poco.","You loosen the heatsink's 4 screws crosswise, a little at a time.");break;
 case"tighten":phys(true);s.cooler.tight=true;log("ok","Aprietas los tornillos en cruz hasta el tope.","You tighten the screws crosswise to the stop.");break;
 case"lift":phys(true);if(s.cooler.tight)return blk("Está atornillado: afloja antes los tornillos.","It's screwed down: loosen the screws first.");if(s.conn.fan!=="off")return blk("Desconecta antes el ventilador de CPU_FAN.","Disconnect the fan from CPU_FAN first.");s.cooler.mounted=false;log("info","Giras ligeramente el disipador y lo levantas.","You twist the heatsink slightly and lift it.");break;
 case"wipe":phys(true);s.cooler.paste="none";log("ok","Retiras la pasta vieja con alcohol isopropílico y un paño sin pelusa.","You wipe off the old paste with isopropyl alcohol and a lint-free cloth.");break;
 case"lever":phys(true);if(s.cooler.mounted)return blk("Quita antes el disipador.","Remove the heatsink first.");
  if(s.cpu.lever==="closed"||s.cpu.lever==="unhooked"){s.cpu.lever="open";log("info","Empujas la palanca hacia fuera, la levantas y abres la tapa metálica del zócalo.","You push the lever out, lift it and open the socket's metal load plate.")}
  else{if(s.cpu.in&&s.cpu.seat!=="ok")return blk("La palanca no baja: el procesador está torcido. Sácalo y vuelve a colocarlo bien.","The lever won't go down: the processor is crooked. Take it out and seat it again.");s.cpu.lever="closed";log("ok","Bajas la tapa y la palanca hasta engancharla bajo su pestaña.","You lower the plate and the lever until it hooks under its tab.")}break;
 case"cpuOut":phys(true);if(s.cpu.lever!=="open")return blk("Abre antes la palanca y la tapa del zócalo.","Open the socket lever and plate first.");if(s.cooler.paste!=="none")return blk("Limpia antes la pasta: si cae en los contactos o en los pines del zócalo puede dar fallos.","Wipe the paste first: if it gets on the contacts or socket pins it can cause faults.");
  s.cpu.in=false;s.cpu.seat="ok";log("info","Levantas el procesador en vertical sujetándolo por los bordes, sin tocar los contactos.","You lift the processor straight up, holding it by its edges, without touching the contacts.");break;
 case"cpuIn":phys(true);if(s.cpu.lever!=="open")return blk("Abre antes la palanca y la tapa del zócalo.","Open the socket lever and plate first.");
  if(p==="bad"){viol("cpuforce",4,"La has puesto girada: las muescas no coinciden. Si aprietas, se doblan los pines del zócalo y la placa queda inservible.","You placed it rotated: the notches don't match. Pressing would bend the socket pins and ruin the board.");return false}
  s.cpu.in=true;s.cpu.seat="ok";log("ok","Alineas el triángulo dorado con la marca del zócalo y la dejas caer en vertical, sin apretar.","You align the gold triangle with the socket mark and let it drop in straight, without pressing.");break;
 case"pasteOn":if(!s.cpu.in||s.cpu.lever!=="closed")return blk("Coloca antes el procesador y cierra la palanca.","Seat the processor and close the lever first.");if(!q(s,"paste"))return blk("El cambio de pasta no está en un presupuesto aceptado.","Paste renewal isn't in an accepted quote.");if(!(S.stock.paste>0))return blk("No te queda pasta térmica en el almacén: pídela por internet.","You have no thermal paste in stock: order it online.");if(s.cooler.paste!=="none")return blk("Limpia antes la pasta vieja: nunca se mezcla pasta nueva con vieja.","Wipe the old paste first: never mix new and old paste.");phys(true);S.stock.paste--;save();s.cooler.paste="fresh";log("ok","Aplicas una gota del tamaño de un guisante en el centro de la CPU.","You apply a pea-sized dot in the centre of the CPU.");break;
 case"mount":if(!s.cpu.in||s.cpu.lever!=="closed")return blk("Antes tiene que estar el procesador colocado y la palanca cerrada.","The processor must be seated with the lever closed first.");phys(true);s.cooler.mounted=true;s.cooler.tight=false;log("info","Colocas el disipador recto, sin arrastrarlo. Falta apretar y conectar el ventilador.","You place the heatsink straight, without sliding it. Still to tighten and connect the fan.");break;
 /* --- herramientas --- */
 case"boot":{if(s.on){s.on=false;G.screen=null;log("info","Apagas el equipo.","You switch it off.");break}
  const r=boot(s);s.last=r;s.on=r.led;if(r.nocooler)viol("nocooler",10,"Encender sin disipador puede destruir la CPU.","Powering on without a heatsink can destroy the CPU.");
  G.screen={t:["Encendido","Power-on"],led:r.led,fan:r.fan,beep:r.beep,lines:r.lines};log("info","Pulsas el botón de encendido.","You press the power button.");if(!s.panel&&r.led)log("info","(Prueba con la tapa abierta: no toques nada mientras está encendido.)","(Testing with the panel off: touch nothing while it's on.)");break}
 case"bios":{const r=s.last;if(!s.on||!r||r.reach==="none")return blk("Sin imagen no puedes entrar en la BIOS.","No image: you can't enter the BIOS.");
  G.screen={t:["BIOS / UEFI","BIOS / UEFI"],led:true,fan:true,lines:[`CPU: ${temp(s)} °C`,`RAM: ${ramList(s).reduce((a,i)=>a+i.gb,0)} GB`,"CPU_FAN: "+(s.conn.fan==="on"?(s.cooler.dust?"3100 RPM":"1200 RPM"):"N/A"),X("Disco: ","Drive: ")+(s.slot.ssd&&s.conn.sataD==="on"&&s.conn.sataP==="on"?"SSD SATA 500 GB":X("no detectado","not detected"))]};log("info","Pulsas SUPR al arrancar y entras en la BIOS.","You press DEL at boot and enter the BIOS.");break}
 case"tester":{const P=s.slot.psu;if(!P)return blk("No hay fuente.","No PSU.");if(s.conn.c24!=="off")return blk("Para usar el probador, desconecta el 24 pines de la placa y conéctalo al probador.","To use the tester, unplug the 24-pin from the board and plug it into the tester.");if(!s.plugged)return blk("La fuente debe estar enchufada a la corriente para medirla.","The PSU must be plugged into mains to test it.");
  G.screen={t:["Probador de fuentes ATX","ATX PSU tester"],led:true,lines:["+12V: 12.1 V ✔","+5V: 5.0 V ✔","+3.3V: 3.3 V ✔","-12V: -12.0 V ✔","PG: 280 ms ✔",X(`Etiqueta: ${P.watts} W`,`Label: ${P.watts} W`)]};log("info","Conectas el 24 pines al probador: todas las tensiones correctas en reposo.","You connect the 24-pin to the tester: all voltages correct at idle.");break}
 case"stress":{const r=s.last;if(!s.on||!r||r.reach!=="os"||r.crash)return blk("Necesitas el sistema arrancado y estable.","You need the system booted and stable.");
  const wk=weak(s),l=wk?[X("A los 3 minutos de carga: ¡reinicio!","After 3 minutes under load: restart!"),X(`Consumo estimado ${s.slot.gpu.draw+250} W > fuente ${s.slot.psu.watts} W`,`Estimated draw ${s.slot.gpu.draw+250} W > PSU ${s.slot.psu.watts} W`)]:[X("10 min de estrés superados: sin reinicios.","10 min stress test passed: no restarts."),`CPU ${temp(s)} °C`];
  if(wk)s.on=false;G.screen={t:["Prueba de estrés","Stress test"],led:!wk,lines:l};log("info","Lanzas una prueba de estrés.","You run a stress test.");break}
 case"take":{if(!(S.stock[p]>0))return blk("No te queda esa pieza en el almacén.","You don't have that part in stock.");S.stock[p]--;save();const P=PROD[p];s.bench.push(item(P.kind,Object.assign({isNew:true,prod:p},P.o)));log("info",`Llevas a la mesa: ${L(P.n)}.`,`You bring to the mat: ${L(P.n)}.`);break}
 }
 return true;
}

/* ============ presupuesto y entrega ============ */
function quoteSend(){
 const s=G.s,c=G.c,sel=modal.sel,items=Object.keys(sel).filter(k=>sel[k]);
 const tot=LAB()+items.reduce((a,k)=>a+CAT[k].p,0),fair=LAB()+c.need.reduce((a,k)=>a+CAT[k].p,0);
 const extra=items.filter(k=>!c.need.includes(k)).reduce((a,k)=>a+CAT[k].p,0);
 s.qtries++;let r;
 if(extra===0)r={ok:true,t:["¡Perfecto! Adelante, repárelo.","Perfect! Go ahead and fix it."]};
 else if(extra<=fair*.35){r={ok:true,t:["Mmm… ¿todo eso hace falta? Bueno, si usted lo dice… adelante.","Hmm… is all that needed? Well, if you say so… go ahead."]};G.repAdj-=3}
 else{r={ok:false,t:["¿Cuánto? ¡Eso es carísimo! No, no, revíselo y me vuelve a llamar.","How much? That's far too expensive! No, check it again and call me back."]};G.repAdj-=4}
 if(s.qtries>1)G.repAdj-=2;
 modal.reply=r;
 if(r.ok){s.quote={items,total:tot};log("ok",`Presupuesto aceptado: ${tot} €.`,`Quote accepted: €${tot}.`)}
 else log("ko",`Presupuesto rechazado (${tot} €).`,`Quote rejected (€${tot}).`);
}
function explain(i){
 const s=G.s,c=G.c,I=issues(s),okExp=i===0,fixed=!I.length;
 G.chat.push({w:"p",t:c.exp[i]});
 const lessRam=c.id==="ram"&&ramList(s).reduce((a,x)=>a+x.gb,0)<16;
 const used=["r1","r2","r3","r4","psu","ssd"].map(k=>s.slot[k]).filter(i=>i&&i.prod),cost=used.reduce((a,i)=>a+PROD[i.prod].p,0);
 s.bench.filter(i=>i.prod).forEach(i=>S.stock[i.prod]=(S.stock[i.prod]||0)+1);
 const vp=Math.min(15,s.viol.reduce((a,v)=>a+v[1],0)/2|0);
 const rep=G.repAdj+(fixed?(ELT()?13:10):-15)+(okExp?3:-3)-vp-(lessRam?5:0)-(s.damage?3:0);
 const paid=fixed?s.quote.total:0;
 G.chat.push({w:"c",t:!fixed?["Pues lo hemos probado aquí mismo y sigue fallando. No le pago esto; me lo llevo a otro sitio.","We just tried it here and it's still failing. I'm not paying for this; I'll take it elsewhere."]:lessRam?["Funciona… pero, oiga, ¿ahora tengo 8 GB? Yo le dije que necesitaba 16.","It works… but hey, now I only have 8 GB? I told you I needed 16."]:okExp?["¡Funciona! Y encima me lo ha explicado clarísimo. Muchas gracias, volveré.","It works! And you explained it so clearly. Thanks a lot, I'll be back."]:["Bueno, funciona… aunque no me ha quedado muy claro qué era.","Well, it works… though I'm not sure what it was."]});
 S.money+=paid-s.damage;S.rep=Math.max(0,Math.min(100,S.rep+rep));if(fixed)S.fixed++;else S.failed++;
 if(!S.seen.includes(c.id))S.seen.push(c.id);save();
 G.res={fixed,okExp,rep,paid,cost,dmg:s.damage,I,lessRam};G.ph="result";
}

/* ============ selección de caso ============ */
const tier=()=>S.rep<35?1:S.rep<65?2:3;
const NAMES={cpu:["Procesador (CPU)","Processor (CPU)"],socket:["Zócalo LGA1200","LGA1200 socket"],cooler:["Disipador y CPU","Heatsink and CPU"],gpu:["Tarjeta gráfica","Graphics card"],ssd:["SSD SATA","SATA SSD"],psu:["Fuente de alimentación","Power supply"],panel:["Tapa lateral","Side panel"],gpuScrew:["Soporte de la gráfica (trasera)","Graphics bracket (rear)"],psuScrews:["Fuente (trasera)","PSU (rear)"],cord:["Cable de corriente","Power cord"],video:["Cable HDMI del monitor","Monitor HDMI cable"],ts0:["Tornillo de la tapa (superior)","Panel screw (top)"],ts1:["Tornillo de la tapa (inferior)","Panel screw (bottom)"],r1:["Ranura RAM A1","RAM slot A1"],r2:["Ranura RAM A2","RAM slot A2"],r3:["Ranura RAM B1","RAM slot B1"],r4:["Ranura RAM B2","RAM slot B2"]};
const PHK={cooler:"cooler",gpu:"gpu",ssd:"ssd",psu:"psu",psuScrews:"psu",gpuScrew:"gpu",r1:"ram",r2:"ram",r3:"ram",r4:"ram",cord:"cord",video:"hdmi",panel:"case"};
function look(k){
 const s=G.s,c=s.cooler;
 if(CONN[k]){const st=s.conn[k];return st==="on"?X("Conectado y con la pestaña enganchada.","Connected, latch engaged."):st==="loose"?X("¡Ojo! No está metido a fondo: la pestaña no ha enganchado y se mueve al tocarlo.","Careful! It isn't fully home: the latch hasn't engaged and it wiggles."):X("Desconectado.","Disconnected.")}
 if(/^r\d$/.test(k)){const it=s.slot[k];return (it?X("Módulo DDR4 de 8 GB. ","DDR4 8 GB module. ")+(it.isNew?X("Es el nuevo.","It's the new one."):k==="r4"?X("Pegatina de otra marca: parece el que añadieron después.","Different-brand label: looks like the one added later."):""):X("Ranura vacía.","Empty slot."))+X(` Clips ${s.clip[k]==="open"?"abiertos":"cerrados"}.`,` Clips ${s.clip[k]}.`)}
 if(k==="cpu"||k==="socket"){const u=s.cpu;let t=u.in?(u.seat==="ok"?X("Procesador asentado y recto. ","Processor seated straight. "):X("¡El procesador está torcido y no asienta en el zócalo! ","The processor is crooked and not sitting in the socket! ")):X("Zócalo vacío: pines intactos, no los toques. ","Empty socket: pins intact, don't touch them. ");
  t+=u.lever==="closed"?X("Palanca cerrada y enganchada.","Lever closed and hooked."):u.lever==="open"?X("Palanca y tapa abiertas.","Lever and plate open."):X("La palanca está bajada pero sin enganchar bajo su pestaña.","The lever is down but not hooked under its tab.");
  if(u.in)t+=" "+({dry:X("Pasta seca y cuarteada.","Dry, cracked paste."),ok:X("Pasta en buen estado.","Paste in good condition."),none:X("Sin pasta.","No paste."),fresh:X("Pasta nueva aplicada.","Fresh paste applied."),much:X("Pasta en exceso, rebosando.","Excess paste, overflowing.")}[c.paste]);return t}
 switch(k){
 case"cooler":return c.mounted?(c.dust?X("Las aletas están tapadas por una capa gruesa de polvo y pelusa. ","The fins are clogged with a thick layer of dust and fluff. "):X("Aletas limpias. ","Clean fins. "))+(c.tight?X("Tornillos apretados.","Screws tight."):X("Tornillos flojos.","Screws loose.")):X("Disipador fuera. ","Heatsink off. ")+({dry:X("La pasta vieja está seca y cuarteada, como yeso.","The old paste is dry and cracked, like plaster."),ok:X("Pasta en buen estado.","Paste in good condition."),none:X("CPU limpia, sin pasta.","CPU clean, no paste."),much:X("¡Hay pasta para dar y regalar! Rebosa por los lados del procesador.","Paste everywhere! It's oozing over the sides of the processor."),fresh:X("Pasta nueva aplicada.","Fresh paste applied.")}[c.paste]);
 case"gpu":return s.slot.gpu?X(`Gráfica en la ranura PCIe x16.${s.slot.gpu.needsPower?" Lleva un conector de 8 pines en el borde superior.":""}`,`Card in the PCIe x16 slot.${s.slot.gpu.needsPower?" It has an 8-pin connector on its top edge.":""}`):X("Ranura PCIe x16 vacía.","Empty PCIe x16 slot.");
 case"ssd":return s.slot.ssd?X("SSD de 2,5\" en la bahía, con cable de datos (rojo) y de alimentación.","2.5\" SSD in the bay, with data (red) and power cables."):X("Bahía vacía.","Empty bay.");
 case"psu":case"psuScrews":return s.slot.psu?X(`Fuente ATX. Pegatina: ${s.slot.psu.watts} W. Se sujeta con 4 tornillos traseros.`,`ATX PSU. Label: ${s.slot.psu.watts} W. Held by 4 rear screws.`):X("No hay fuente.","No PSU.");
 case"panel":return X("Tapa lateral de chapa. Se sujeta con dos tornillos en la parte trasera.","Steel side panel. Held by two screws at the back.");
 case"cord":return s.plugged?X("Cable de corriente enchufado a la fuente.","Power cord plugged into the PSU."):X("Cable de corriente desenchufado.","Power cord unplugged.");
 case"video":return X(`HDMI del monitor conectado a la ${s.video==="gpu"?"tarjeta gráfica":"placa base"}.`,`Monitor HDMI plugged into the ${s.video==="gpu"?"graphics card":"motherboard"}.`);
 case"gpuScrew":return s.slot.gpu?X(`Soporte de la gráfica ${s.gpuScrew?"atornillado":"sin tornillo"}.`,`Card bracket ${s.gpuScrew?"screwed":"unscrewed"}.`):X("Tapas de ranuras vacías.","Empty slot covers.");
 case"ts0":case"ts1":return s.ts[+k[2]]?X("Tornillo puesto.","Screw in."):X("Tornillo quitado.","Screw out.");
 }
 return"";
}
