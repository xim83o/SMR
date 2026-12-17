
/* ===================== LIGHTMAPS (iluminación horneada) ===================== */
// Exporta la escena estática del taller (sin texturas, con colores medios) + luces, para hornear en Blender/Cycles.
function avgCol(tex){try{const im=tex.image;if(!im)return null;const c=document.createElement("canvas");c.width=c.height=8;const g=c.getContext("2d");g.drawImage(im,0,0,8,8);const d=g.getImageData(0,0,8,8).data;let r=0,gg=0,b=0,a=0;for(let i=0;i<d.length;i+=4){const w=d[i+3]/255;r+=d[i]*w;gg+=d[i+1]*w;b+=d[i+2]*w;a+=w}if(!a)return null;const k=1/(a*255);return [Math.pow(r*k,2.2),Math.pow(gg*k,2.2),Math.pow(b*k,2.2),a/64]}catch(e){return null}}
async function bakeExport(){
 const {GLTFExporter}=await import("three/addons/exporters/GLTFExporter.js");
 const hidden=[],swapped=[];const skip=o=>o===rainL||cars.includes(o)||(courier&&o===courier.g)||o===pcRoot||(cust&&o===cust.o)||o.isLine||o.isLineSegments||o.isPoints||o.isSprite;
 scene.traverse(o=>{if(!o.visible)return;if(skip(o)){o.visible=false;hidden.push(o);return}
  if(o.isMesh){if(o.material===M.hot||(o.material&&o.material.visible===false)){o.visible=false;hidden.push(o);return}
   const ms=Array.isArray(o.material)?o.material:[o.material];const nm=ms.map(m=>{const basic=m.isMeshBasicMaterial;let c=m.color?[m.color.r,m.color.g,m.color.b]:[.8,.8,.8],al=m.transparent?m.opacity:1;
    if(m.map){const a=avgCol(m.map);if(a){c=[c[0]*a[0],c[1]*a[1],c[2]*a[2]];al*=a[3]}}
    let e=[0,0,0];if(basic){e=c.slice();}else if(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>0){e=[m.emissive.r,m.emissive.g,m.emissive.b];const s=m.emissiveIntensity??1;if(m.emissiveMap){const a=avgCol(m.emissiveMap);if(a)e=[e[0]*a[0],e[1]*a[1],e[2]*a[2]]}e=e.map(v=>v*s)}
    if(m.blending===THREE.AdditiveBlending){al=0;e=[0,0,0]}// halos falsos: no cuentan
    const n=new THREE.MeshStandardMaterial({color:new THREE.Color(...c),roughness:m.roughness??.8,metalness:m.metalness??0,transparent:al<.99,opacity:al});
    n.name=(basic||e.some(v=>v>0)?"EMIT_":"MAT_")+(o.name||"m");n.userData={c,e,al,rough:m.roughness??1,metal:m.metalness??0};return n});
   swapped.push([o,o.material]);o.material=Array.isArray(o.material)?nm:nm[0]}});
 const lights=[];scene.traverse(l=>{if(!l.isLight||!l.visible)return;const p=new THREE.Vector3();l.getWorldPosition(p);const L={type:l.type,pos:p.toArray(),color:l.color.toArray(),intensity:l.intensity,distance:l.distance||0,decay:l.decay??2};
  if(l.isSpotLight||l.isDirectionalLight){const t=new THREE.Vector3();l.target.getWorldPosition(t);L.target=t.toArray()}if(l.isSpotLight){L.angle=l.angle;L.penumbra=l.penumbra}if(l.isHemisphereLight)L.ground=l.groundColor.toArray();lights.push(L)});
 const glb=await new Promise((res,rej)=>new GLTFExporter().parse(scene,res,rej,{binary:true,onlyVisible:true,includeCustomExtensions:false}));
 swapped.forEach(([o,m])=>o.material=m);hidden.forEach(o=>o.visible=true);
 let bin="";const u=new Uint8Array(glb);for(let i=0;i<u.length;i+=32768)bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768));
 return {glb:btoa(bin),lights}}
window.__bakeExport=bakeExport;
// Carga de lightmaps horneados: lm/<nombre>.png + lm/lm.json {scale:{LM_floor:2.3,...}}
let LM=null;
async function lmLoad(){try{if(typeof LMDATA==="undefined")return;LM={scale:LMDATA.scale,k:LMDATA.k,tex:{}};const ld=new THREE.TextureLoader();
  await Promise.all(Object.keys(LM.scale).map(n=>new Promise(res=>ld.load(LMDATA.img[n],t=>{t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.channel=0;LM.tex[n]=t;res()},undefined,()=>res()))));lmApply()}catch(e){LM=null}}
function lmApply(){if(!LM)return;const on=(S.gfx||"auto")!=="low"&&S.lm!==0;
 for(const n in LM.tex){const o=scene.getObjectByName(n);if(!o)continue;if(!o.userData.mat0)o.userData.mat0=o.material;
  if(on){const m0=o.userData.mat0;if(!o.userData.matLM)o.userData.matLM=new THREE.MeshBasicMaterial({map:m0.map,color:m0.color,lightMap:LM.tex[n],lightMapIntensity:LM.scale[n]*Math.max(LM.k||1,2.6)});o.material=o.userData.matLM}else o.material=o.userData.mat0}}

/* postprocesado: bloom de neones (solo calidad alta/ultra) */
let FX=null;
function fxOn(){const q=S.gfx||"auto";return q==="high"||q==="ultra"||(q==="auto"&&!TOUCH&&QL.lvl===0&&S.fx!==0)}
function fxSetup(){if(FX)return FX;const c=new EffectComposer(R);c.addPass(new RenderPass(scene,cam));const b=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.6,.5,1.6);c.addPass(b);c.addPass(new OutputPass());FX={c,b};fxSize();return FX}
function fxSize(){if(!FX)return;FX.c.setPixelRatio(R.getPixelRatio());FX.c.setSize(innerWidth,innerHeight)}
function renderFrame(){if(fxOn()){fxSetup().c.render()}else R.render(scene,cam)}
