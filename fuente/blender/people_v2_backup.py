# SMR Tech · clientes (personas realistas sencillas). Se ejecuta desde models.py.
def pmat(name,hexc,rough=.6,metal=0.0,emis=None):
    return mat(name,srgb(hexc),metal,rough,emis=emis)
def skinmesh(name,pts,edges,rad,m,parent,subd=2,root=0):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(G2B(p)) for p in pts],edges,[])
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=parent
    o.modifiers.new("skin","SKIN")
    for i,r in enumerate(rad):me.skin_vertices[0].data[i].radius=r if isinstance(r,tuple) else (r,r)
    me.skin_vertices[0].data[root].use_root=True
    ss=o.modifiers.new("sub","SUBSURF");ss.levels=subd;ss.render_levels=subd
    dg=bpy.context.evaluated_depsgraph_get();me2=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me2
    for p in me2.polygons:p.use_smooth=True
    me2.materials.clear();me2.materials.append(m)
    return o
def ellip(name,c,s,m,parent,seg=24,rings=16,keep=None,shape=None,solid=0.0):
    """Elipsoide (coords del juego). keep(lx,ly,lz)->bool recorta; shape(lx,ly,lz)->(lx,ly,lz) deforma (en unidades de radio 1)."""
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=rings,radius=1)
    # create_uvsphere es Z arriba (blender) -> pasamos a coords del juego: (x,y,z)_juego=(x,z,-y)_blender
    for v in bm.verts:
        lx,ly,lz=v.co.x,v.co.z,-v.co.y
        if shape:lx,ly,lz=shape(lx,ly,lz)
        v.co=G2B((c[0]+lx*s[0],c[1]+ly*s[1],c[2]+lz*s[2]))
        v.tag=bool(keep and not keep(lx,ly,lz))
    if keep:bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.tag],context='VERTS')
    for f in bm.faces:f.smooth=True
    o=obj(name,bm,parent,[m])
    if solid:
        md=o.modifiers.new("sol","SOLIDIFY");md.thickness=solid;md.offset=1
    return o
def tor(name,c,R,r,m,parent,axis='y',scale=(1,1,1),seg=32):
    o=torus(name,R,r,c,m,parent,axis=axis,seg=seg,mseg=8)
    return o
PEOPLE=[
 # id, nombre, piel, pelo, camisa, pantalón, zapatos, ojos, peinado, extras, cuerpo
 dict(id="c24",skin="#e8b48f",hair="#d1d5db",shirt="#64748b",pants="#8b7d5c",shoe="#4a3426",eye="#4b3621",hairs="short_rec",ext=["glasses","mustache"],body=1.0,h=1.70,belly=.02,fem=False),
 dict(id="vid",skin="#f1c7a5",hair="#6b3f1d",shirt="#db2777",pants="#3b5b8c",shoe="#e5e7eb",eye="#3f6b3a",hairs="long",ext=["earrings"],body=.92,h=1.64,belly=0,fem=True),
 dict(id="ram",skin="#d9a57a",hair="#111827",shirt="#16a34a",pants="#2f4a6d",shoe="#f3f4f6",eye="#2b1d14",hairs="short",ext=["tshirt","stubble"],body=1.02,h=1.78,belly=0,fem=False),
 dict(id="gpu",skin="#c68e6a",hair="#3f2a1d",shirt="#7c3aed",pants="#1f2937",shoe="#111111",eye="#2b1d14",hairs="bun",ext=["tshirt","earrings"],body=.93,h=1.66,belly=0,fem=True),
 dict(id="heat",skin="#e0a983",hair="#9ca3af",shirt="#0369a1",pants="#555b66",shoe="#2b2b2b",eye="#4b3621",hairs="bald",ext=["glasses","mustache"],body=1.08,h=1.72,belly=.07,fem=False),
 dict(id="cpu",skin="#e8b896",hair="#1f1410",shirt="#7c3aed",pants="#6b86b0",shoe="#7c2d12",eye="#2b1d14",hairs="pony",ext=[],body=.9,h=1.62,belly=0,fem=True),
 dict(id="psu",skin="#f0c09a",hair="#b45309",shirt="#111827",pants="#3f3f46",shoe="#e5e7eb",eye="#3b6ea5",hairs="quiff",ext=["beard","tshirt","hoodie"],body=1.0,h=1.80,belly=0,fem=False),
]
def person(d):
    pid=d["id"];R=empty("person_"+pid);sc=d["h"]/1.72;bw=d["body"]
    sk=pmat("skin_"+pid,d["skin"],.55);sh=pmat("shirt_"+pid,d["shirt"],.75);pa=pmat("pants_"+pid,d["pants"],.8);ha=pmat("hair_"+pid,d["hair"],.85)
    so=pmat("shoe_"+pid,d["shoe"],.5);ey=pmat("iris_"+pid,d["eye"],.3);wh=pmat("eyewhite","#f4f1ea",.25);pu=pmat("pupil","#0b0b0b",.2)
    lip=pmat("lip_"+pid,"#a8584a" if d["fem"] else "#9c5a4a",.45);gl=pmat("glassframe","#1b1b1b",.35,.4)
    Y=lambda y:y*sc
    hipW=.092*bw*(.95 if not d["fem"] else 1.03);shW=.17*bw*(1 if not d["fem"] else .9)
    # ---- tronco (camisa) y cadera (pantalón)
    b=d["belly"]
    skinmesh(f"p_{pid}_torso",[(0,Y(.975),0),(0,Y(1.13),.01+b*.5),(0,Y(1.31),0),(0,Y(1.47),0),(-shW,Y(1.45),0),(shW,Y(1.45),0)],
             [(0,1),(1,2),(2,3),(2,4),(2,5)],[(.145*bw,.1*bw),((.148+b)*bw,(.105+b)*bw),(.175*bw,.112*bw),(.06,.055),(.056,.056),(.056,.056)],sh,R)
    skinmesh(f"p_{pid}_hips",[(0,Y(.84),0),(0,Y(1.03),0)],[(0,1)],[((.16 if d["fem"] else .15)*bw,.105*bw),(.145*bw,.1*bw)],pa,R)
    box(f"p_{pid}_belt",.3*bw,.026,.2*bw,(0,Y(.985),0),pmat("belt","#2a1f17",.9),R) if not d["fem"] else None
    # cuello y cabeza
    skinmesh(f"p_{pid}_neck",[(0,Y(1.45),-.005),(0,Y(1.6),.0)],[(0,1)],[.058,.052],sk,R)
    hc=(0,Y(1.695),.005)
    def headshape(x,y,z):
        k=1-.2*max(0,-y)**1.4          # mandíbula más estrecha abajo
        z2=z+(.12*max(0,-y) if z>0 else 0)*max(0,z)  # barbilla un poco adelante
        x2=x*k*(1-.06*max(0,z))
        return (x2,y,z2*(1.0 if z>0 else 1.08))
    ellip(f"p_{pid}_head",hc,(.088,.118,.1),sk,R,seg=32,rings=24,shape=headshape)
    for sx in (1,-1):
        ellip(f"p_{pid}_ear{sx}",(sx*.087,hc[1]-.005,hc[2]-.01),(.014,.03,.022),sk,R,seg=12,rings=8)
        ellip(f"p_{pid}_eyew{sx}",(sx*.033,hc[1]+.016,hc[2]+.082),(.0145,.0105,.011),wh,R,seg=16,rings=10)
        cyl(f"p_{pid}_iris{sx}",.0068,.002,(sx*.033,hc[1]+.016,hc[2]+.0925),ey,R,axis='z',seg=16)
        cyl(f"p_{pid}_pup{sx}",.0032,.002,(sx*.033,hc[1]+.016,hc[2]+.0935),pu,R,axis='z',seg=12)
        box(f"p_{pid}_brow{sx}",.03,.006 if not d["fem"] else .0042,.006,(sx*.035,hc[1]+.036,hc[2]+.091),ha,R,T=rz(sx*-.1),bev=.0018)
        ellip(f"p_{pid}_lid{sx}",(sx*.033,hc[1]+.024,hc[2]+.081),(.0155,.005,.0105),sk,R,seg=14,rings=8)
    skinmesh(f"p_{pid}_nose",[(0,hc[1]+.025,hc[2]+.092),(0,hc[1]-.012,hc[2]+.111),(0,hc[1]-.02,hc[2]+.104)],[(0,1),(1,2)],[(.008,.008),(.012,.011),(.013,.009)],sk,R,subd=1)
    ellip(f"p_{pid}_lips",(0,hc[1]-.045,hc[2]+.094),(.021,.0065,.008),lip,R,seg=16,rings=8)
    # ---- peinados
    hs=d["hairs"];hr=(.088*1.07,.118*1.055,.1*1.07)
    hcap=(hc[0],hc[1]+.006,hc[2]-.004)
    if hs in("short","short_rec","quiff","long","pony","bun"):
        front=.38 if hs=="short_rec" else .2
        ellip(f"p_{pid}_hair",hcap,hr,ha,R,seg=32,rings=20,solid=.008,shape=headshape,
              keep=lambda x,y,z:y>(front*z if z>0 else -.55*(-z)**1.2)-.05)
    if hs=="bald":
        ellip(f"p_{pid}_hair",hcap,hr,ha,R,seg=32,rings=20,solid=.006,shape=headshape,
              keep=lambda x,y,z:(-.25*(1 if z<0 else 0)-.05< y < .25) and z<.15 and (abs(x)>.55 or z<-.55))
    if hs=="quiff":ellip(f"p_{pid}_quiff",(0,hc[1]+.1,hc[2]+.05),(.06,.03,.05),ha,R,seg=16,rings=10)
    if hs=="long":
        ellip(f"p_{pid}_hairback",(0,hc[1]-.09,hc[2]-.065),(.1,.16,.055),ha,R,seg=20,rings=14)
        for sx in (1,-1):ellip(f"p_{pid}_lock{sx}",(sx*.085,hc[1]-.06,hc[2]+.01),(.022,.1,.035),ha,R,seg=12,rings=10)
    if hs=="pony":
        skinmesh(f"p_{pid}_pony",[(0,hc[1]+.04,hc[2]-.105),(0,hc[1]-.03,hc[2]-.14),(0,hc[1]-.16,hc[2]-.13),(0,hc[1]-.25,hc[2]-.11)],[(0,1),(1,2),(2,3)],[.03,.032,.025,.012],ha,R)
        tor(f"p_{pid}_tie",(0,hc[1]+.025,hc[2]-.115),.022,.006,pmat("tie","#be123c",.5),R,axis='z')
    if hs=="bun":ellip(f"p_{pid}_bun",(0,hc[1]+.1,hc[2]-.075),(.05,.042,.048),ha,R,seg=16,rings=12)
    ext=d["ext"]
    if "mustache" in ext:skinmesh(f"p_{pid}_must",[(-.03,hc[1]-.036,hc[2]+.094),(0,hc[1]-.03,hc[2]+.104),(.03,hc[1]-.036,hc[2]+.094)],[(0,1),(1,2)],[.006,.009,.006],ha,R,subd=1)
    if "beard" in ext:
        ellip(f"p_{pid}_beard",(hc[0],hc[1]-.005,hc[2]+.004),(.094,.126,.106),ha,R,seg=32,rings=24,shape=headshape,solid=.007,
              keep=lambda x,y,z:y<-.18 and z>-.1 and not(abs(x)<.32 and -.5<y<-.28 and z>.6))
        skinmesh(f"p_{pid}_must",[(-.03,hc[1]-.036,hc[2]+.094),(0,hc[1]-.03,hc[2]+.104),(.03,hc[1]-.036,hc[2]+.094)],[(0,1),(1,2)],[.006,.009,.006],ha,R,subd=1)
    if "stubble" in ext:
        ellip(f"p_{pid}_stub",(hc[0],hc[1]-.003,hc[2]+.002),(.09,.12,.102),pmat("stub_"+pid,"#7a5a48",.95),R,seg=32,rings=24,shape=headshape,
              keep=lambda x,y,z:y<-.35 and z>.1 and not(abs(x)<.3 and -.55<y<-.3 and z>.7))
    if "glasses" in ext:
        for sx in (1,-1):
            tor(f"p_{pid}_lens{sx}",(sx*.035,hc[1]+.016,hc[2]+.099),.021,.0022,gl,R,axis='z',seg=24)
            box(f"p_{pid}_temple{sx}",.003,.003,.1,(sx*.06,hc[1]+.02,hc[2]+.05),gl,R)
        box(f"p_{pid}_bridge",.02,.003,.003,(0,hc[1]+.02,hc[2]+.1),gl,R)
    if "earrings" in ext:
        for sx in (1,-1):tor(f"p_{pid}_ering{sx}",(sx*.09,hc[1]-.035,hc[2]-.004),.008,.0015,pmat("goldj","#d4a84a",.3,1),R,axis='x',seg=16)
    if "cardigan" in ext:
        cd=pmat("cardigan_"+pid,"#6b4f3a",.85)
        skinmesh(f"p_{pid}_cardigan",[(0,Y(.98),-.004),(0,Y(1.13),.005+b*.5),(0,Y(1.31),-.004)],[(0,1),(1,2)],[(.162*bw,.116*bw),((.165+b)*bw,(.122+b)*bw),(.19*bw,.127*bw)],cd,R)
        box(f"p_{pid}_vneck",.05,.12,.003,(0,Y(1.35),.132*bw),sh,R,T=rx(-.12))
    if "hoodie" in ext:
        tor(f"p_{pid}_hood",(0,Y(1.47),-.025),.085,.03,sh,R,axis='y',seg=24)
        for sx in (1,-1):cyl(f"p_{pid}_cord{sx}",.003,.12,(sx*.025,Y(1.38),.12),pmat("cord","#e5e7eb",.6),R,axis='y',seg=6)
    else:tor(f"p_{pid}_collar",(0,Y(1.47),.0),.058,.012,sh,R,axis='y',seg=24)
    # ---- pivote de cabeza (para animar): mover piezas de la cabeza a un empty en el cuello
    HP=empty(f"p_{pid}_headP",R,(0,Y(1.56),0));hoff=C@V3(0,Y(1.56),0)
    HN=("head","ear","eyew","iris","pup","brow","lid","nose","lips","hair","hairback","bun","pony","quiff","beard","stub","must","lock","tie","lens","temple","bridge","ering")
    for o in list(R.children):
        if o.type!='MESH':continue
        nm=o.name[len(f"p_{pid}_"):].rstrip("-1").rstrip("0123456789.")
        if nm in HN:
            o.data.transform(Matrix.Translation(-hoff));o.parent=HP
    # ---- brazos (pivote en el hombro)
    short="tshirt" in ext
    for sx,nm in ((-1,"armL"),(1,"armR")):
        A=empty(f"p_{pid}_{nm}",R,(sx*(shW+.025),Y(1.43),0))
        L1,L2=Y(.29),Y(.55);ex,ez=sx*.02,.01
        E=empty(f"p_{pid}_{nm}_elb",A,(ex,-L1,ez))
        F=lambda p:(p[0]-ex,p[1]+L1,p[2]-ez)
        if short:
            skinmesh(f"p_{pid}_{nm}_slv",[(0,0,0),(sx*.012,-.15,0)],[(0,1)],[.062,.052],sh,A)
            skinmesh(f"p_{pid}_{nm}_skin",[(sx*.01,-.1,0),(sx*.02,-L1+.01,.01)],[(0,1)],[.043,.037],sk,A)
            skinmesh(f"p_{pid}_{nm}_fore",[F((sx*.02,-L1+.02,.01)),F((sx*.022,-L2,.035))],[(0,1)],[.037,.029],sk,E)
        else:
            skinmesh(f"p_{pid}_{nm}_slv",[(0,0,0),(sx*.02,-L1+.005,.01)],[(0,1)],[.057,.047],sh,A)
            skinmesh(f"p_{pid}_{nm}_fslv",[F((sx*.02,-L1+.025,.01)),F((sx*.022,-L2+.02,.032))],[(0,1)],[.048,.037],sh,E)
            skinmesh(f"p_{pid}_{nm}_wrist",[F((sx*.022,-L2+.03,.032)),F((sx*.022,-L2,.035))],[(0,1)],[.028,.027],sk,E,subd=1)
        skinmesh(f"p_{pid}_{nm}_hand",[F((sx*.022,-L2-.005,.036)),F((sx*.024,-L2-.06,.04)),F((sx*.024,-L2-.1,.045))],[(0,1),(1,2)],[(.028,.014),(.031,.013),(.026,.011)],sk,E,subd=1)
        skinmesh(f"p_{pid}_{nm}_thumb",[F((sx*.022,-L2-.02,.05)),F((sx*.018,-L2-.05,.068))],[(0,1)],[.01,.008],sk,E,subd=1)
    # ---- piernas (pivote en la cadera)
    for sx,nm in ((-1,"legL"),(1,"legR")):
        Lg=empty(f"p_{pid}_{nm}",R,(sx*hipW,Y(.92),0))
        kz=.012;KL=Y(.44);K=empty(f"p_{pid}_{nm}_knee",Lg,(sx*.005,-KL,kz))
        Fk=lambda p:(p[0]-sx*.005,p[1]+KL,p[2]-kz)
        skinmesh(f"p_{pid}_{nm}_leg",[(0,0,0),(sx*.005,-KL+.01,kz)],[(0,1)],[(.09*bw if d["fem"] else .086*bw),.06],pa,Lg)
        skinmesh(f"p_{pid}_{nm}_shin",[Fk((sx*.005,-KL+.03,kz)),Fk((0,-Y(.83),0))],[(0,1)],[.059,.046],pa,K)
        fy=-Y(.92)+.035
        skinmesh(f"p_{pid}_{nm}_shoe",[Fk((0,fy+.02,-.045)),Fk((0,fy+.01,.04)),Fk((0,fy,.13))],[(0,1),(1,2)],[(.045,.035),(.05,.032),(.042,.024)],so,K)
        box(f"p_{pid}_{nm}_sole",.09,.012,.27,Fk((0,fy-.028,.04)),pmat("sole","#d6d3d1" if d["shoe"] in ("#e5e7eb","#f3f4f6") else "#1c1917",.7),K,bev=.004)
for d in PEOPLE:person(d)
