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
def dk(h,f):
    h=h.lstrip("#");return "#"+"".join("%02x"%max(0,min(255,int(int(h[i:i+2],16)*f))) for i in (0,2,4))
def loft(name,rings,m,parent,seg=24,ex=2.0,cap=(True,True)):
    """Tubo por secciones (coords del juego). rings=[(y,w,d,x0,z0)] (w,d=semiejes). ex>2 = mas cuadrado."""
    bm=bmesh.new();R=[]
    for r in rings:
        y,w,d=r[0],r[1],r[2];x0=r[3] if len(r)>3 else 0;z0=r[4] if len(r)>4 else 0;ring=[]
        for k in range(seg):
            a=2*math.pi*k/seg;c,s=math.cos(a),math.sin(a)
            px=w*math.copysign(abs(c)**(2/ex),c);pz=d*math.copysign(abs(s)**(2/ex),s)
            ring.append(bm.verts.new(G2B((x0+px,y,z0+pz))))
        R.append(ring)
    for i in range(len(R)-1):
        a,b=R[i],R[i+1]
        for k in range(seg):
            f=bm.faces.new((a[k],a[(k+1)%seg],b[(k+1)%seg],b[k]) if rings[0][0]>rings[-1][0] else (a[k],b[k],b[(k+1)%seg],a[(k+1)%seg]));f.smooth=True
    for idx,ok in ((0,cap[0]),(-1,cap[1])):
        if not ok:continue
        r=rings[idx];cen=bm.verts.new(G2B((r[3] if len(r)>3 else 0,r[0],r[4] if len(r)>4 else 0)));ring=R[idx]
        for k in range(seg):
            f=bm.faces.new((ring[k],ring[(k+1)%seg],cen));f.smooth=True
    bm.normal_update();bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return obj(name,bm,parent,[m])
def ellipR(name,c,s,m,parent,rot=(0,0,0),seg=16,rings=10):
    """Elipsoide girado (rx,ry,rz en coords del juego)."""
    bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=rings,radius=1)
    Rm=Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')@Matrix.Rotation(rot[2],3,'Z')
    for v in bm.verts:
        p=Rm@V3(v.co.x*s[0],v.co.z*s[1],-v.co.y*s[2]);v.co=G2B((c[0]+p.x,c[1]+p.y,c[2]+p.z))
    for f in bm.faces:f.smooth=True
    return obj(name,bm,parent,[m])
def person(d):
    pid=d["id"];R=empty("person_"+pid);sc=d["h"]/1.72;bw=d["body"];fem=d["fem"];ext=d["ext"]
    sk=pmat("skin_"+pid,d["skin"],.55);sh=pmat("shirt_"+pid,d["shirt"],.78);pa=pmat("pants_"+pid,d["pants"],.82);ha=pmat("hair_"+pid,d["hair"],.7)
    shd=pmat("shirtd_"+pid,dk(d["shirt"],.72),.85);pad=pmat("pantsd_"+pid,dk(d["pants"],.7),.85);skd=pmat("skind_"+pid,dk(d["skin"],.8),.6)
    so=pmat("shoe_"+pid,d["shoe"],.5);ey=pmat("iris_"+pid,d["eye"],.3);wh=pmat("eyewhite","#f4f1ea",.25);pu=pmat("pupil","#0b0b0b",.2)
    lip=pmat("lip_"+pid,"#b0645a" if fem else "#a46655",.45);lipd=pmat("mouthline","#5a2a24",.6);gl=pmat("glassframe","#1b1b1b",.35,.4)
    lash=pmat("lash_"+pid,dk(d["hair"],.35) if fem else dk(d["hair"],.5),.8);nos=pmat("nostril","#3a1d18",.8)
    Y=lambda y:y*sc;b=d["belly"]
    hipW=.09*bw*(1.04 if fem else 1.0);shW=.165*bw*(1 if not fem else .89)
    tuck=not fem and "tshirt" not in ext and "hoodie" not in ext
    hem=Y(.99) if tuck else Y(.93)
    # ---- tronco: una pieza con pecho, cintura y hombros caídos (trapecio)
    W=bw;cw=(.128 if fem else .145)*W
    T=[(hem-.012,(.15 if fem else .148)*W+.006,.104*W),(hem+.02,(.148 if fem else .147)*W,.1*W),(Y(1.08),cw+b*.6,.095*W+b,0,b*.5),(Y(1.16),cw+.012+b*.5,.1*W+b*.8,0,b*.4),
       (Y(1.27),(.155 if fem else .165)*W,(.115 if fem else .108)*W,0,(.012 if fem else .004)),(Y(1.35),shW+.005,.105*W,0,.003),(Y(1.41),shW+.004,.095*W),(Y(1.45),shW-.008,.082*W),
       (Y(1.485),shW-.045,.07*W),(Y(1.51),.095,.06),(Y(1.525),.058,.05)]
    loft(f"p_{pid}_torso",T,sh,R,seg=28,ex=2.3)
    def zf(y):
        for a,c in zip(T,T[1:]):
            if a[0]<=y<=c[0]:
                t=(y-a[0])/(c[0]-a[0]);return (a[2]+(c[2]-a[2])*t)+((a[4] if len(a)>4 else 0)*(1-t)+(c[4] if len(c)>4 else 0)*t)
        return .1
    # cadera / pantalón
    hw=(.162 if fem else .15)*W
    loft(f"p_{pid}_hips",[(Y(.82),hw-.045,.06),(Y(.85),hw-.02,.072*W),(Y(.9),hw-.012,.08*W),(Y(.95),hw-.016,.084*W),(min(hem+.03,Y(1.02)),hw-.024,.086*W),(min(hem+.045,Y(1.035)),.06,.05)],pa,R,seg=24,ex=2.3)
    if tuck:
        loft(f"p_{pid}_belt",[(Y(.968),hw-.014,.09*W),(Y(.995),hw-.014,.09*W)],pmat("belt","#2a1f17",.6),R,seg=28,ex=2.3)
        box(f"p_{pid}_buckle",.034,.026,.006,(0,Y(.982),.09*W+.004),pmat("buckle","#b8b8b8",.3,1),R,bev=.002)
    # bolsillos traseros y costuras delanteras
    for sx in (1,-1):
        box(f"p_{pid}_bpock{sx}",.07,.08,.004,(sx*.068,Y(.9),-.093*W),pad,R,T=rz(sx*.04),bev=.001)
    # ropa: cuello según prenda
    if "hoodie" in ext:
        loft(f"p_{pid}_hood",[(Y(1.45),.12,.07,0,-.035),(Y(1.5),.135,.08,0,-.045),(Y(1.56),.11,.06,0,-.06),(Y(1.58),.07,.03,0,-.07)],sh,R,seg=20)
        for sx in (1,-1):cyl(f"p_{pid}_cord{sx}",.0032,.13,(sx*.03,Y(1.38),zf(Y(1.38))+.004),pmat("cord","#e5e7eb",.6),R,axis='y',seg=6)
        box(f"p_{pid}_pouch",.17*W,.1,.01,(0,Y(1.03),zf(Y(1.03))+.004),shd,R,bev=.006)
        loft(f"p_{pid}_rib",[(hem-.035,.158*W,.11*W),(hem+.004,.158*W,.11*W)],shd,R,seg=28,ex=2.3)
    elif "tshirt" in ext:
        tor(f"p_{pid}_collar",(0,Y(1.505),.006),.066,.009,shd,R,axis='y',seg=24)
    elif tuck:
        # camisa: cuello con solapas, tapeta y botones
        tor(f"p_{pid}_collar",(0,Y(1.505),.004),.064,.011,sh,R,axis='y',seg=24)
        for sx in (1,-1):box(f"p_{pid}_flap{sx}",.045,.032,.006,(sx*.03,Y(1.475),zf(Y(1.475))+.012),sh,R,T=rz(sx*.75)@rx(-.35),bev=.002)
        for k in range(5):
            yy=Y(1.42)-k*(Y(1.42)-Y(1.03))/4
            cyl(f"p_{pid}_btn{k}",.0055,.003,(0,yy,zf(yy)+.003),pmat("button","#ecebe6",.3),R,axis='z',seg=10)
        box(f"p_{pid}_spock",.05,.055,.003,(.07,Y(1.3),zf(Y(1.3))+.001),pmat("shirtp_"+pid,dk(d["shirt"],.88),.8),R,bev=.001)
    else:
        tor(f"p_{pid}_collar",(0,Y(1.508),.004),.062,.01,shd,R,axis='y',seg=24)
        if fem:tor(f"p_{pid}_neckl",(0,Y(1.44),.035),.06,.0018,pmat("goldj","#d4a84a",.3,1),R,axis='y',seg=24)
    # ---- cuello y cabeza
    nr=.047 if fem else .053
    loft(f"p_{pid}_neck",[(Y(1.47),nr+.004,nr,0,-.006),(Y(1.56),nr,nr-.004,0,.0),(Y(1.6),nr-.004,nr-.008,0,.004)],sk,R,seg=18)
    hc=(0,Y(1.66),.008);HR=(.091,.12,.103)
    def headshape(x,y,z):
        k=1-.22*max(0,-y)**1.4
        k*=1+.05*max(0,z)*max(0,1-abs(y+.05)*3)   # pómulos
        z2=z+(.13*max(0,-y) if z>0 else 0)*max(0,z)
        x2=x*k*(1-.07*max(0,z))
        return (x2,y,z2*(1.0 if z>0 else 1.1))
    ellip(f"p_{pid}_head",hc,HR,sk,R,seg=32,rings=24,shape=headshape)
    for sx in (1,-1):
        ellipR(f"p_{pid}_ear{sx}",(sx*.089,hc[1]-.006,hc[2]-.012),(.012,.031,.021),sk,R,rot=(0,sx*.35,0),seg=12,rings=8)
        ellipR(f"p_{pid}_ear{sx}b",(sx*.094,hc[1]-.006,hc[2]-.01),(.004,.02,.012),skd,R,rot=(0,sx*.35,0),seg=10,rings=6)
        ex_,ey_=sx*.033,hc[1]+.014
        ellip(f"p_{pid}_eyew{sx}",(ex_,ey_,hc[2]+.083),(.0145,.0102,.011),wh,R,seg=16,rings=10)
        cyl(f"p_{pid}_iris{sx}",.0072,.002,(ex_,ey_,hc[2]+.0935),ey,R,axis='z',seg=16)
        cyl(f"p_{pid}_pup{sx}",.0033,.002,(ex_,ey_,hc[2]+.0945),pu,R,axis='z',seg=12)
        ellipR(f"p_{pid}_lid{sx}",(ex_,ey_+.008,hc[2]+.0815),(.0158,.0058,.0108),sk,R,rot=(-.15,0,0),seg=14,rings=8)
        ellipR(f"p_{pid}_lash{sx}",(ex_+sx*.002,ey_+.0045,hc[2]+.0915),(.0158 if fem else .014,.0016 if fem else .0011,.0035),lash,R,rot=(0,0,-sx*.08),seg=14,rings=6)
        bt=.0042 if not fem else .0028
        skinmesh(f"p_{pid}_brow{sx}",[(sx*.014,hc[1]+.031,hc[2]+.094),(sx*.033,hc[1]+.038,hc[2]+.093),(sx*.053,hc[1]+.032,hc[2]+.083)],[(0,1),(1,2)],[(bt*1.1,bt*.8),(bt,bt*.7),(bt*.6,bt*.5)],ha if d["hairs"]!="bald" else pmat("brow_g","#8b8f96",.8),R,subd=1)
        ellip(f"p_{pid}_ala{sx}",(sx*.0105,hc[1]-.019,hc[2]+.101),(.0065,.0065,.0065),sk,R,seg=10,rings=8)
        ellipR(f"p_{pid}_nost{sx}",(sx*.0068,hc[1]-.0245,hc[2]+.1045),(.0032,.0017,.003),nos,R,rot=(0,0,sx*.3),seg=8,rings=5)
    skinmesh(f"p_{pid}_nose",[(0,hc[1]+.026,hc[2]+.093),(0,hc[1]-.008,hc[2]+.109),(0,hc[1]-.017,hc[2]+.111),(0,hc[1]-.023,hc[2]+.104)],[(0,1),(1,2),(2,3)],[(.0075,.008),(.0085,.009),(.0105,.0095),(.007,.006)],sk,R,subd=1)
    my=hc[1]-.047
    ellipR(f"p_{pid}_lipu",(0,my+.0045,hc[2]+.0955),(.02,.0045,.0075),lip,R,rot=(.25,0,0),seg=16,rings=8)
    ellipR(f"p_{pid}_lipl",(0,my-.0048,hc[2]+.0945),(.0175,.0055,.008),lip,R,rot=(-.2,0,0),seg=16,rings=8)
    ellipR(f"p_{pid}_mouth",(0,my+.0002,hc[2]+.0985),(.0195,.0011,.004),lipd,R,seg=14,rings=5)
    # ---- peinados (más volumen + mechones)
    hs=d["hairs"];hr=(HR[0]*1.075,HR[1]*1.06,HR[2]*1.075);hcap=(hc[0],hc[1]+.007,hc[2]-.004)
    import random;rng=random.Random(pid)
    if hs in("short","short_rec","quiff","long","pony","bun"):
        front={"short_rec":.42,"quiff":.15,"long":.12,"pony":.18,"bun":.2}.get(hs,.24)
        ellip(f"p_{pid}_hair",hcap,hr,ha,R,seg=32,rings=22,solid=.012,shape=headshape,
              keep=lambda x,y,z:y>(front*z if z>0 else -.6*(-z)**1.2)-.05)
    if hs in("short","short_rec","quiff"):
        if not fem:
            for sx in (1,-1):box(f"p_{pid}_burn{sx}",.006,.03,.014,(sx*.086,hc[1]-.006,hc[2]+.006),ha,R,bev=.002)
    if hs=="bald":
        ellip(f"p_{pid}_hair",hcap,hr,ha,R,seg=32,rings=20,solid=.008,shape=headshape,
              keep=lambda x,y,z:(-.3*(1 if z<0 else 0)-.05< y < .28) and z<.15 and (abs(x)>.55 or z<-.55))
    if hs=="quiff":
        for k,(dx,dy,dz,r) in enumerate([(0,.104,.062,-.5),(-.022,.1,.04,-.35),(.024,.098,.035,-.4),(0,.095,.0,-.1)]):
            ellipR(f"p_{pid}_quiff{k}",(dx,hc[1]+dy,hc[2]+dz),(.04,.022,.05),ha,R,rot=(r,0,dx*4),seg=14,rings=9)
        for sx in (1,-1):ellipR(f"p_{pid}_fade{sx}",(sx*.088,hc[1]+.02,hc[2]-.02),(.012,.045,.075),pmat("fade_"+pid,dk(d["hair"],.75),.85),R,seg=12,rings=8)
    if hs=="long":
        ellipR(f"p_{pid}_hairback",(0,hc[1]-.1,hc[2]-.07),(.105,.17,.055),ha,R,rot=(.08,0,0),seg=20,rings=14)
        for k in range(7):
            a=-1.3+k*2.6/6
            ellipR(f"p_{pid}_strand{k}",(math.sin(a)*.09,hc[1]-.15-abs(a)*.02,hc[2]-.04+math.cos(a)*-.03),(.025,.12,.02),ha,R,rot=(.12,a*.6,-a*.08),seg=10,rings=8)
        for sx in (1,-1):ellipR(f"p_{pid}_lock{sx}",(sx*.088,hc[1]-.06,hc[2]+.012),(.022,.11,.035),ha,R,rot=(0,0,sx*.06),seg=12,rings=10)
    if hs=="pony":
        skinmesh(f"p_{pid}_pony",[(0,hc[1]+.04,hc[2]-.108),(0,hc[1]-.02,hc[2]-.15),(.008,hc[1]-.1,hc[2]-.15),(-.006,hc[1]-.18,hc[2]-.135),(0,hc[1]-.26,hc[2]-.11)],[(0,1),(1,2),(2,3),(3,4)],[.032,.036,.03,.022,.01],ha,R)
        tor(f"p_{pid}_tie",(0,hc[1]+.02,hc[2]-.122),.024,.007,pmat("tie","#be123c",.5),R,axis='z')
    if hs=="bun":
        ellipR(f"p_{pid}_bun",(0,hc[1]+.105,hc[2]-.07),(.05,.044,.05),ha,R,rot=(-.4,0,0),seg=16,rings=12)
        tor(f"p_{pid}_band",(0,hc[1]+.086,hc[2]-.06),.032,.006,pmat("band_"+pid,"#f59e0b",.5),R,axis='y',seg=20)
        for sx in (1,-1):ellipR(f"p_{pid}_lock{sx}",(sx*.07,hc[1]-.02,hc[2]+.07),(.008,.05,.008),ha,R,rot=(0,0,sx*.15),seg=8,rings=8)
    if "mustache" in ext:
        skinmesh(f"p_{pid}_must",[(-.033,hc[1]-.043,hc[2]+.09),(-.014,hc[1]-.034,hc[2]+.102),(0,hc[1]-.033,hc[2]+.104),(.014,hc[1]-.034,hc[2]+.102),(.033,hc[1]-.043,hc[2]+.09)],[(0,1),(1,2),(2,3),(3,4)],[.004,.0075,.007,.0075,.004],ha,R,subd=1)
    if "beard" in ext:
        ellip(f"p_{pid}_beard",(hc[0],hc[1]-.004,hc[2]+.004),(HR[0]*1.06,HR[1]*1.06,HR[2]*1.06),ha,R,seg=32,rings=24,shape=headshape,solid=.009,
              keep=lambda x,y,z:y<-.16 and z>-.1 and not(abs(x)<.3 and -.5<y<-.3 and z>.6))
        skinmesh(f"p_{pid}_must",[(-.033,hc[1]-.043,hc[2]+.09),(0,hc[1]-.033,hc[2]+.104),(.033,hc[1]-.043,hc[2]+.09)],[(0,1),(1,2)],[.006,.009,.006],ha,R,subd=1)
    if "stubble" in ext:
        ellip(f"p_{pid}_stub",(hc[0],hc[1]-.003,hc[2]+.002),(HR[0]*1.02,HR[1]*1.015,HR[2]*1.02),pmat("stub_"+pid,"#7a5a48",.95),R,seg=32,rings=24,shape=headshape,
              keep=lambda x,y,z:y<-.35 and z>.1 and not(abs(x)<.3 and -.55<y<-.3 and z>.7))
    if "glasses" in ext:
        for sx in (1,-1):
            tor(f"p_{pid}_lens{sx}",(sx*.035,hc[1]+.014,hc[2]+.102),.021,.0022,gl,R,axis='z',seg=24)
            box(f"p_{pid}_temple{sx}",.003,.003,.1,(sx*.063,hc[1]+.018,hc[2]+.05),gl,R)
        box(f"p_{pid}_bridge",.02,.003,.003,(0,hc[1]+.018,hc[2]+.103),gl,R)
    if "earrings" in ext:
        for sx in (1,-1):tor(f"p_{pid}_ering{sx}",(sx*.092,hc[1]-.037,hc[2]-.006),.008,.0015,pmat("goldj","#d4a84a",.3,1),R,axis='x',seg=16)
    # ---- pivote de cabeza
    HP=empty(f"p_{pid}_headP",R,(0,Y(1.56),0));hoff=C@V3(0,Y(1.56),0)
    HN=("head","ear","eyew","iris","pup","brow","lid","lash","bag","ala","nost","nose","lipu","lipl","mouth","chin","blush","hair","hairback","bun","band","pony","quiff","fade","beard","stub","must","lock","tie","lens","temple","bridge","ering","tuft","burn","strand","fringe")
    for o in list(R.children):
        if o.type!='MESH':continue
        nm=o.name[len(f"p_{pid}_"):].rstrip("-1").rstrip("0123456789.").rstrip("b") if o.name.startswith(f"p_{pid}_ear") else o.name[len(f"p_{pid}_"):].rstrip("-1").rstrip("0123456789.")
        if nm in HN:
            o.data.transform(Matrix.Translation(-hoff));o.parent=HP
    # ---- brazos (pivote en el hombro): una pieza por segmento, solapadas y con rótula
    short="tshirt" in ext
    for sx,nm in ((-1,"armL"),(1,"armR")):
        A=empty(f"p_{pid}_{nm}",R,(sx*(shW+.022),Y(1.425),0))
        L1,L2=Y(.29),Y(.55);ex,ez=sx*.018,.008
        E=empty(f"p_{pid}_{nm}_elb",A,(ex,-L1,ez))
        F=lambda p:(p[0]-ex,p[1]+L1,p[2]-ez)
        ar=(.05 if fem else .056)*bw
        ellip(f"p_{pid}_{nm}_dlt",(sx*-.012,-.012,0),(ar+.001,ar+.006,ar-.002),sh,A,seg=16,rings=10)
        if short:
            loft(f"p_{pid}_{nm}_slv",[(.01,ar+.004,ar),(-.08,ar+.008,ar+.004,sx*.006),(-.15,ar+.006,ar+.003,sx*.01)],sh,A,seg=18,cap=(False,False))
            loft(f"p_{pid}_{nm}_up",[(-.06,ar-.008,ar-.01,sx*.004),(-.17,ar-.014,ar-.016,sx*.01),(-L1,ar-.02,ar-.022,ex,ez),(-L1-.03,ar-.024,ar-.026,ex,ez),(-L1-.045,.01,.01,ex,ez)],sk,A,seg=16)
            ellip(f"p_{pid}_{nm}_elbo",(0,0,0),(ar-.02,ar-.02,ar-.02),sk,E,seg=12,rings=8)
            fm=sk
        else:
            loft(f"p_{pid}_{nm}_up",[(-.02,ar,ar-.004),(-.12,ar-.004,ar-.008,sx*.006),(-L1,ar-.01,ar-.012,ex,ez),(-L1-.03,ar-.012,ar-.014,ex,ez),(-L1-.05,.012,.012,ex,ez)],sh,A,seg=18)
            ellip(f"p_{pid}_{nm}_elbo",(0,0,0),(ar-.01,ar-.01,ar-.01),sh,E,seg=12,rings=8)
            fm=sh
        fr=ar-(.018 if short else .01)
        w0=F((sx*.022,-L2+.01,.034))
        loft(f"p_{pid}_{nm}_fore",[(.035,fr-.006,fr-.008),(0,fr,fr-.002),(-.08,fr-.002,fr-.006,sx*.002,.008),(w0[1],(.03 if short else fr-.008),(.025 if short else fr-.012),w0[0],w0[2]),(w0[1]-.012,.012,.012,w0[0],w0[2])],fm,E,seg=16)
        if not short:
            loft(f"p_{pid}_{nm}_cuff",[(w0[1]+.024,fr+.001,fr-.003,w0[0],w0[2]),(w0[1]-.002,fr-.003,fr-.007,w0[0],w0[2])],shd,E,seg=16)
            loft(f"p_{pid}_{nm}_wrist",[(w0[1]+.01,.025,.021,w0[0],w0[2]),(w0[1]-.02,.023,.019,w0[0],w0[2])],sk,E,seg=12,cap=(False,False))
        # mano: palma + 4 dedos + pulgar (palma mirando al cuerpo)
        hx,hy,hz=F((sx*.022,-L2,.036))
        ellipR(f"p_{pid}_{nm}_palm",(hx,hy-.045,hz),(.014,.046,.037),sk,E,rot=(0,0,0),seg=14,rings=10)
        for k,(fz,fl) in enumerate([(.026,.068),(.009,.076),(-.008,.072),(-.024,.058)]):
            y0=hy-.082;pts=[(hx,y0,hz+fz),(hx-sx*.003,y0-fl*.45,hz+fz*1.05),(hx-sx*.012,y0-fl*.8,hz+fz*1.05),(hx-sx*.022,y0-fl,hz+fz)]
            skinmesh(f"p_{pid}_{nm}_fing{k}",pts,[(0,1),(1,2),(2,3)],[.0088,.0082,.0075,.0068],sk,E,subd=1)
        skinmesh(f"p_{pid}_{nm}_thumb",[(hx,hy-.03,hz+.03),(hx-sx*.008,hy-.055,hz+.05),(hx-sx*.016,hy-.075,hz+.058)],[(0,1),(1,2)],[.011,.0095,.0085],sk,E,subd=1)
    # ---- piernas (pivote en la cadera)
    for sx,nm in ((-1,"legL"),(1,"legR")):
        Lg=empty(f"p_{pid}_{nm}",R,(sx*hipW,Y(.92),0))
        kz=.012;KL=Y(.44);K=empty(f"p_{pid}_{nm}_knee",Lg,(sx*.005,-KL,kz))
        Fk=lambda p:(p[0]-sx*.005,p[1]+KL,p[2]-kz)
        tr_=(.092 if fem else .088)*bw
        loft(f"p_{pid}_{nm}_leg",[(.06,tr_-.02,tr_-.03),(0,tr_,tr_-.006),(-.15,tr_-.012,tr_-.016,sx*.002,.004),(-KL,.062,.064,sx*.005,kz),(-KL-.035,.058,.06,sx*.005,kz),(-KL-.05,.02,.02,sx*.005,kz)],pa,Lg,seg=20)
        ellip(f"p_{pid}_{nm}_kn",(0,0,.002),(.058,.06,.06),pa,K,seg=14,rings=8)
        ay=Fk((0,-Y(.83),0))[1]
        loft(f"p_{pid}_{nm}_shin",[(.04,.054,.056),(0,.058,.06),(-.12,.055,.058,0,-.004),(ay+.06,.048,.05),(ay-.005,(.052 if not fem else .049),.054),(ay-.02,.02,.02)],pa,K,seg=18)
        fy=-Y(.92)+.035
        skinmesh(f"p_{pid}_{nm}_shoe",[Fk((0,fy+.025,-.045)),Fk((0,fy+.012,.04)),Fk((0,fy+.002,.13))],[(0,1),(1,2)],[(.046,.038),(.05,.034),(.043,.025)],so,K)
        sole="#d6d3d1" if d["shoe"] in ("#e5e7eb","#f3f4f6") else "#1c1917"
        box(f"p_{pid}_{nm}_sole",.094,.016,.275,Fk((0,fy-.026,.04)),pmat("sole",sole,.7) if sole=="#d6d3d1" else pmat("soleb",sole,.7),K,bev=.006)
        if d["shoe"] in ("#e5e7eb","#f3f4f6","#111111"):
            for k in range(3):box(f"p_{pid}_{nm}_lace{k}",.03,.004,.006,Fk((0,fy+.045-k*.008,.025+k*.025)),pmat("lace_"+pid,"#9ca3af" if d["shoe"]!="#111111" else "#e5e7eb",.6),K,T=rx(-.35),bev=.0015)
            box(f"p_{pid}_{nm}_swoosh",.002,.012,.07,Fk((sx*.05,fy+.0,.06)),pmat("stripe_"+pid,"#2563eb" if pid!="gpu" else "#dc2626",.5),K,T=rx(.15),bev=.001)
        else:
            ellip(f"p_{pid}_{nm}_toe",Fk((0,fy+.004,.12)),(.04,.022,.035),so,K,seg=12,rings=8)
for d in PEOPLE:person(d)
