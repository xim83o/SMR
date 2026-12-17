# SMR Tech · modelos del PC (Blender 5.x, bpy). Coordenadas en el sistema del juego (three.js: Y arriba).
import bpy, bmesh, math, os
from mathutils import Matrix, Vector
D=os.path.dirname(os.path.abspath(__file__))
TEX=D+"/tex/"
bpy.ops.wm.read_factory_settings(use_empty=True)
C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))  # three -> blender
def V3(x,y,z):return Vector((x,y,z))
def tr(x,y,z):return Matrix.Translation((x,y,z))
def rx(a):return Matrix.Rotation(a,4,'X')
def ry(a):return Matrix.Rotation(a,4,'Y')
def rz(a):return Matrix.Rotation(a,4,'Z')
# ---------- materiales ----------
MATS={}
def img(n):
    p=TEX+n+".png"
    i=bpy.data.images.get(n+".png") or bpy.data.images.load(p);return i
def mat(name,col,metal=0.0,rough=0.5,tex=None,emis=None,alpha=None):
    if name in MATS:return MATS[name]
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value=(*col,1);b.inputs["Metallic"].default_value=metal;b.inputs["Roughness"].default_value=rough
    if tex:
        t=nt.nodes.new("ShaderNodeTexImage");t.image=img(tex);nt.links.new(t.outputs["Color"],b.inputs["Base Color"])
    if emis:
        b.inputs["Emission Color"].default_value=(*emis,1);b.inputs["Emission Strength"].default_value=1.0
    MATS[name]=m;return m
def srgb(h):
    h=h.lstrip("#");c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4) for x in c)
M=dict(
 black=mat("plastic_black",srgb("16181b"),0,.55),
 dark=mat("dark_metal",srgb("2a2e34"),.6,.45),
 case=mat("case_steel",srgb("1c1f24"),.55,.42),
 steel=mat("steel",srgb("a8aeb6"),.9,.32,"brushed"),
 alu=mat("alu",srgb("c9ced6"),.9,.28),
 copper=mat("copper",srgb("c27a43"),1,.28),
 gold=mat("gold",srgb("d4a84a"),1,.3),
 pins=mat("pins",(1,1,1),.6,.35,"pins"),
 pcb_ram=mat("pcb_ram",(1,1,1),0,.45,"pcb_ram"),
 pcb_dark=mat("pcb_dark",(1,1,1),0,.5,"pcb_dark"),
 mobo=mat("mobo",(1,1,1),.05,.55,"mobo"),
 chip=mat("chip",srgb("0d0d0f"),.1,.35),
 hs=mat("hs",srgb("1d4ed8"),.7,.35),
 shroud=mat("shroud",srgb("2b2f36"),.35,.4),
 accent=mat("accent",srgb("f59e0b"),.2,.4),
 honey=mat("honey",(1,1,1),.5,.5,"honey"),
 meshf=mat("meshdots",(1,1,1),.3,.6,"meshdots"),
 ssdl=mat("ssdlabel",(1,1,1),.1,.5,"ssdlabel"),
 fanhub=mat("fanhub",(1,1,1),0,.5,"fanhub"),
 blade=mat("blade",srgb("101113"),0,.62),
 h24=mat("holes24",(1,1,1),0,.6,"holes24"),
 h8=mat("holes8",(1,1,1),0,.6,"holes8"),
 h4=mat("holes4",(1,1,1),0,.6,"holes4"),
 white=mat("plastic_white",srgb("e8e8e4"),0,.5),
 gray=mat("plastic_gray",srgb("4b5058"),0,.5),
 red=mat("plastic_red",srgb("c62828"),0,.45),
 wy=mat("wire_yellow",srgb("e8c32a"),0,.5),
 wr=mat("wire_red",srgb("c62828"),0,.5),
 wk=mat("wire_black",srgb("111111"),0,.5),
 wo=mat("wire_orange",srgb("ea7a1a"),0,.5),
 blue=mat("port_blue",srgb("2563eb"),0,.45),
 chipset=mat("chipset",(1,1,1),.6,.4,"chipset"),
 cap=mat("capacitor",srgb("2b2b30"),.7,.35),
 slots=mat("slots",(1,1,1),0,.6,"slots"),
 logooff=mat("logo_office",(1,1,1),.3,.4,"logo_office"),
 logoretro=mat("logo_retro",(1,1,1),0,.5,"logo_retro"),
 dvd=mat("dvd",(1,1,1),0,.45,"dvd"),
 beige=mat("beige",srgb("ddd2b4"),0,.55),
 beige2=mat("beige2",srgb("d3c7a6"),0,.5),
 amberled=mat("amberled",srgb("f59e0b"),0,.3,emis=srgb("f59e0b")),
 green=mat("jack_green",srgb("22a447"),0,.45),
 pink=mat("jack_pink",srgb("e879a9"),0,.45),
 rgb=mat("rgb",srgb("22d3ee"),0,.3,emis=srgb("8b5cf6")),
 glass=mat("glass",srgb("1a1f26"),0,.05),
 gun=mat("gunmetal",srgb("3b3f45"),.7,.38),
 bladeb=mat("blade_blue",srgb("1e3a8a"),0,.35,emis=srgb("1d4ed8")),
 plate=mat("plate",srgb("9aa1aa"),.9,.38),
 nickel=mat("nickel",srgb("c4c8ce"),.85,.3),
 cpuihs=mat("cpu_ihs",(1,1,1),.8,.32,"cpu_ihs"),
 cpusub=mat("cpu_sub",(1,1,1),.1,.45,"cpu_sub"),
 cpulands=mat("cpu_lands",(1,1,1),.4,.4,"cpu_lands"),
 sockpins=mat("sock_pins",(1,1,1),.4,.45,"sock_pins"),
 psuwarn=mat("psu_warn",(1,1,1),0,.5,"psu_warn"),
 psulogo=mat("psu_logo",(1,1,1),.55,.42,"psu_logo"),
 psuhub=mat("psufanhub",(1,1,1),0,.5,"psufanhub"),
 sleeve=mat("sleeve",srgb("17181b"),0,.75,"meshdots"),
)
# ---------- geometría ----------
def obj(name,bm,parent,matlist,smooth_angle=None):
    me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free()
    for m in matlist:me.materials.append(m)
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);o.parent=parent
    return o
def empty(name,parent=None,pos=(0,0,0)):
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.parent=parent;e.location=(C@V3(*pos))
    return e
UPS={(1,0,0):(0,1,0),(-1,0,0):(0,1,0),(0,0,1):(0,1,0),(0,0,-1):(0,1,0),(0,1,0):(0,0,-1),(0,-1,0):(0,0,1)}
FACEK={(1,0,0):"+x",(-1,0,0):"-x",(0,1,0):"+y",(0,-1,0):"-y",(0,0,1):"+z",(0,0,-1):"-z"}
def box(name,w,h,d,pos,m,parent,T=None,faces=None,bev=0.0):
    """Caja en coordenadas del juego. faces={'+x':mat,...} para texturas por cara (UV 0-1 por cara)."""
    bm=bmesh.new();uvl=bm.loops.layers.uv.new();mats=[m];idx={}
    if faces:
        for k,mm in faces.items():
            if mm not in mats:mats.append(mm)
            idx[k]=mats.index(mm)
    half=V3(w/2,h/2,d/2);T=(T or Matrix())
    full=C@tr(*pos)@T
    for n,up in UPS.items():
        n=V3(*n);u=V3(*up);r=u.cross(n)
        hn=abs(n.dot(half));hr=abs(r.x*half.x+r.y*half.y+r.z*half.z);hu=abs(u.x*half.x+u.y*half.y+u.z*half.z)
        corners=[(-1,-1),(1,-1),(1,1),(-1,1)]
        vs=[bm.verts.new(full@(n*hn+r*(a*hr)+u*(b*hu))) for a,b in corners]
        f=bm.faces.new(vs);f.material_index=idx.get(FACEK[tuple(int(c) for c in n)],0)
        for lp,(a,b) in zip(f.loops,corners):lp[uvl].uv=((a+1)/2,(b+1)/2)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-7)
    o=obj(name,bm,parent,mats)
    if bev>0:
        md=o.modifiers.new("bev","BEVEL");md.width=bev;md.segments=2;md.limit_method='ANGLE';md.harden_normals=False
    return o
def cyl(name,r,h,pos,m,parent,axis='y',seg=24,T=None,r2=None,cap_mat=None,smooth=True):
    bm=bmesh.new();uvl=bm.loops.layers.uv.new()
    bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=seg,radius1=r,radius2=(r if r2 is None else r2),depth=h,calc_uvs=True)
    pre={'z':Matrix(),'y':rx(-math.pi/2),'x':ry(math.pi/2)}[axis]
    full=C@tr(*pos)@(T or Matrix())@pre
    bmesh.ops.transform(bm,matrix=full,verts=bm.verts)
    mats=[m]
    if cap_mat:mats.append(cap_mat)
    bm.normal_update()
    for f in bm.faces:
        cap=len(f.verts)>4
        f.smooth=smooth and not cap
        if cap and cap_mat:
            f.material_index=1
            # UV plana para la tapa
            cen=f.calc_center_median()
            for lp in f.loops:
                p=(full.inverted()@lp.vert.co)  # coords locales del cilindro (eje z)
                lp[uvl].uv=((p.x if p.z>0 else -p.x)/(2*r)+.5,p.y/(2*r)+.5)
    return obj(name,bm,parent,mats)
def torus(name,R,r,pos,m,parent,axis='z',seg=40,mseg=8):
    bm=bmesh.new()
    for i in range(seg):
        a=2*math.pi*i/seg
        ring=[]
        for j in range(mseg):
            b=2*math.pi*j/mseg
            ring.append(V3((R+r*math.cos(b))*math.cos(a),(R+r*math.cos(b))*math.sin(a),r*math.sin(b)))
        yield_ring=ring
        if i==0:rings=[]
        rings.append([bm.verts.new(p) for p in ring])
    for i in range(seg):
        a=rings[i];b=rings[(i+1)%seg]
        for j in range(mseg):
            f=bm.faces.new((a[j],b[j],b[(j+1)%mseg],a[(j+1)%mseg]));f.smooth=True
    pre={'z':Matrix(),'y':rx(-math.pi/2),'x':ry(math.pi/2)}[axis]
    bmesh.ops.transform(bm,matrix=C@tr(*pos)@pre,verts=bm.verts)
    return obj(name,bm,parent,[m])
def cut(o,cutters):
    for k,c in enumerate(cutters):
        md=o.modifiers.new("cut%d"%k,"BOOLEAN");md.object=c;md.operation='DIFFERENCE';md.solver='EXACT'
    CUTTERS.extend(cutters)
CUTTERS=[]
def blades(prefix,parent,n,r_in,r_out,width,thick,pitch,m,z=0.0):
    L=r_out-r_in
    for i in range(n):
        a=2*math.pi*i/n
        box(f"{prefix}_b{i}",L,width,thick,(0,0,0),m,parent,T=rz(a)@tr(r_in+L/2,0,z)@rx(pitch))

# =====================================================================
#  RAM DDR4  (canónico: x .133 largo, y .031 alto, z grosor)
# =====================================================================
def ram():
    R=empty("ram")
    pcb=box("ram_pcb",.133,.031,.0012,(0,0,0),M["pcb_ram"],R,faces={"+z":M["pcb_ram"],"-z":M["pcb_ram"]})
    notch=box("ram_notch_cut",.0022,.007,.01,(-.0045,-.0155,0),M["black"],None)
    cut(pcb,[notch])
    for side in (1,-1):
        for i in range(8):
            if i==4:continue
            x=-.058+i*.0145+(.006 if i>4 else 0)
            box(f"ram_chip{side}_{i}",.0105,.0095,.0008,(x,.004,side*.001),M["chip"],R,bev=.0002)
    box("ram_pins",.125,.0045,.00125,(0,-.0132,0),M["pins"],R,faces={"+z":M["pins"],"-z":M["pins"]})
    box("ram_spd",.004,.003,.0008,(.05,-.006,.001),M["chip"],R)
    # disipador (variante con heatspreader)
    H=empty("ram_hs")
    for s in (1,-1):
        box(f"hs_plate{s}",.133,.029,.0009,(0,.0015,s*.0019),M["hs"],H,bev=.0003)
    box("hs_top",.133,.004,.0047,(0,.0155,0),M["hs"],H,bev=.0006)
    for i in range(6):box(f"hs_ridge{i}",.11,.0012,.0006,(0,.012-i*.0035,.0025),M["hs"],H)
# =====================================================================
#  TARJETA GRÁFICA (x .24, y .11, z .04; ventiladores en -z; soporte en -x)
# =====================================================================
def gpu():
    G=empty("gpu")
    box("gpu_pcb",.24,.11,.0016,(0,0,.017),M["pcb_dark"],G,faces={"+z":M["pcb_dark"],"-z":M["pcb_dark"]})
    box("gpu_backplate",.232,.104,.0015,(.002,.002,.0195),M["dark"],G,bev=.0006)
    for i in range(34):box(f"gpu_fin{i}",.0007,.086,.02,(-.104+i*.0062,.002,.004),M["alu"],G)
    for y in (-.03,0,.03):cyl(f"gpu_pipe{y}",.003,.22,(0,y,.0145),M["copper"],G,axis='x',seg=10)
    # carcasa (shroud) con dos aberturas circulares
    face=box("gpu_shroud_face",.236,.104,.003,(.001,.002,-.0155),M["shroud"],G,bev=.001)
    holes=[cyl(f"gpu_hole{k}",.043,.02,(x,.002,-.0155),M["black"],None,axis='z',seg=48) for k,x in enumerate((-.055,.06))]
    cut(face,holes)
    for y in (.0505,-.0465):box(f"gpu_rail{y}",.236,.004,.03,(.001,y,-.002),M["shroud"],G,bev=.0008)
    box("gpu_endcap",.003,.1,.03,(.1185,.002,-.002),M["shroud"],G,bev=.0008)
    box("gpu_accent1",.07,.004,.0012,(.0,.04,-.0172),M["accent"],G)
    box("gpu_accent2",.05,.004,.0012,(.09,-.04,-.0172),M["accent"],G)
    for k,x in enumerate((-.055,.06)):
        torus(f"gpu_ring{k}",.0425,.0012,(x,.002,-.0165),M["dark"],G)
        F=empty(f"gpu_fan{k+1}",G,(x,.002,-.011))
        cyl(f"gpu_hub{k}",.013,.006,(0,0,-.002),M["blade"],F,axis='z',seg=24,cap_mat=M["fanhub"])
        blades(f"gpu_f{k}",F,9,.011,.039,.016,.0011,.45,M["blade"])
    # soporte metálico y puertos
    box("gpu_bracket",.0012,.12,.019,(-.1206,-.005,.0095),M["steel"],G,faces={"-x":M["steel"],"+x":M["steel"]})
    box("gpu_tab",.012,.0012,.019,(-.1146,.0555,.0095),M["steel"],G)
    box("gpu_hdmi",.004,.006,.015,(-.1225,.03,.0095),M["black"],G)
    for k in range(3):box(f"gpu_dp{k}",.004,.005,.0125,(-.1225,.01-k*.012,.0095),M["black"],G)
    box("gpu_fingers",.07,.0085,.0017,(-.045,-.0585,.017),M["pins"],G,faces={"+z":M["pins"],"-z":M["pins"]})
    box("gpu_fingers2",.012,.0085,.0017,(-.098,-.0585,.017),M["pins"],G,faces={"+z":M["pins"],"-z":M["pins"]})
    box("gpu_pwr",.021,.0105,.0125,(.09,.0575,.0095),M["black"],G,faces={"+y":M["h8"]},bev=.0004)
# =====================================================================
#  FUENTE ATX (x .15, y .086, z .14; ventilador -y, trasera -z)
# =====================================================================
def psu():
    P=empty("psu")
    # carcasa: chapa en U (arriba y laterales) sobre bandeja inferior, con junta visible
    bd=box("psu_body",.15,.086,.14,(0,0,0),M["case"],P,faces={"-x":M["psulogo"]},bev=.0015)
    cut(bd,[cyl("psu_hole",.057,.012,(0,-.04,0),M["black"],None,axis='y',seg=48)])
    for y in (-.031,):
        for x in (-.0752,.0752):box(f"psu_seam{x}",.0004,.0009,.136,(x,y,0),M["chip"],P)
    box("psu_seamf",.146,.0009,.0004,(0,-.031,.0702),M["chip"],P)
    for x in (-.0752,.0752):
        for z in (-.05,.05):cyl(f"psu_ss{x}{z}",.0022,.0012,(x,-.036,z),M["dark"],P,axis='x',seg=10)
    # pegatina de advertencia arriba
    box("psu_warn",.066,.0004,.039,(-.03,.0432,-.03),M["psuwarn"],P,faces={"+y":M["psuwarn"]})
    # trasera: panal, IEC con interruptor
    box("psu_rear",.138,.078,.001,(0,0,-.0705),M["honey"],P,faces={"-z":M["honey"]})
    box("psu_iec",.028,.021,.009,(.05,.0,-.0745),M["black"],P,bev=.001)
    box("psu_iec_in",.02,.013,.004,(.05,.0,-.0785),M["chip"],P)
    for k,x in enumerate((.045,.05,.055)):box(f"psu_iec_pin{k}",.0018,.0045,.004,(x,.0005 if k!=1 else -.003,-.0785),M["steel"],P)
    box("psu_switch",.009,.013,.006,(.025,.0,-.0735),M["black"],P,bev=.0008)
    box("psu_switch_r",.0075,.0055,.0015,(.025,.003,-.0768),M["red"],P)
    for x,y in ((-.068,-.036),(.068,-.036),(-.068,.036),(.068,.036)):cyl(f"psu_sh{x}{y}",.0025,.002,(x,y,-.0705),M["chip"],P,axis='z',seg=10)
    # frontal (lado de los cables): rejilla de ventilación y pasacables
    box("psu_front",.13,.07,.0006,(0,0,.0702),M["honey"],P,faces={"+z":M["honey"]})
    torus("psu_grommet",.0105,.0028,(.03,.028,.0715),M["black"],P,axis='z',mseg=8)
    cyl("psu_bundle",.0085,.016,(.03,.028,.078),M["sleeve"],P,axis='z',seg=18)
    for k,(dx,dy,m) in enumerate([(-.004,.003,"wy"),(.0035,.004,"wk"),(0,-.004,"wr"),(-.005,-.003,"wk"),(.005,-.002,"wo")]):
        cyl(f"psu_w{k}",.0016,.006,(.03+dx,.028+dy,.088),M[m],P,axis='z',seg=8)
    # ventilador de 120 mm abajo, con rejilla de alambre
    cyl("psu_fanwell",.0585,.002,(0,-.03,0),M["black"],P,axis='y',seg=48)
    F=empty("psu_fan",P,(0,-.0375,0))
    cyl("psu_fanhub",.019,.004,(0,0,0),M["blade"],F,axis='y',seg=28,cap_mat=M["psuhub"])
    for i in range(9):
        a=2*math.pi*i/9
        box(f"psu_bl{i}",.04,.0011,.018,(0,0,0),M["blade"],F,T=ry(a)@tr(.038,0,0)@rx(.5))
    for k,R_ in enumerate((.012,.02,.028,.036,.044,.052,.058)):torus(f"psu_grill{k}",R_,.0009,(0,-.0442,0),M["steel"],P,axis='y',mseg=6)
    for k in range(4):box(f"psu_bar{k}",.118,.0014,.0018,(0,-.0442,0),M["steel"],P,T=ry(k*math.pi/4))
# =====================================================================
#  SSD 2,5" y M.2
# =====================================================================
def ssd():
    S=empty("ssd")
    box("ssd_base",.1,.0045,.0698,(0,-.00125,0),M["steel"],S,bev=.0006)
    box("ssd_top",.0995,.0026,.0695,(0,.0022,0),M["dark"],S,faces={"+y":M["ssdl"]},bev=.0004)
    box("ssd_sata_d",.004,.0035,.0075,(.051,-.0005,-.012),M["black"],S)
    box("ssd_sata_p",.004,.0035,.0155,(.051,-.0005,.008),M["black"],S)
    for x in (-.03,.035):
        for z in (-.035,.035):cyl(f"ssd_hole{x}{z}",.0014,.003,(x,-.0012,z*1.0006),M["chip"],S,axis='z',seg=8)
    N=empty("m2")
    box("m2_pcb",.08,.0008,.022,(0,0,0),M["pcb_dark"],N,faces={"+y":M["pcb_dark"]})
    for i in range(3):box(f"m2_chip{i}",.016-(.004 if i==2 else 0),.0012,.0125,(-.024+i*.021,.001,0),M["chip"],N,bev=.0002)
    box("m2_label",.05,.0002,.016,(-.005,.0018,0),M["ssdl"],N,faces={"+y":M["ssdl"]})
    box("m2_pins",.004,.0009,.02,(.039,0,0),M["gold"],N)
# =====================================================================
#  DISIPADOR DE TORRE (aletas .11x.125x.05, base en -x, ventilador en +z)
# =====================================================================
def cooler():
    K=empty("cooler")
    for i in range(38):box(f"cool_fin{i}",.0005,.125,.05,(-.046+i*.0027,0,0),M["alu"],K)
    box("cool_cap",.106,.0015,.052,(.004,.0632,0),M["dark"],K,bev=.0005)
    for k,y in enumerate((-.033,-.011,.011,.033)):
        cyl(f"cool_pipe{k}",.003,.118,(-.004,y,.0),M["copper"],K,axis='x',seg=12)
        cyl(f"cool_pipe_end{k}",.003,.003,(.0565,y,0),M["copper"],K,axis='x',seg=12)
    box("cool_base",.009,.045,.045,(-.0595,0,0),M["copper"],K,bev=.001)
    box("cool_bracket",.004,.012,.09,(-.062,0,0),M["steel"],K,bev=.0006)
    for z in (-.04,.04):
        for y in (-.004,.004):pass
        cyl(f"cool_screw{z}",.0035,.006,(-.0625,0,z),M["steel"],K,axis='x',seg=12)
    # ventilador de 120 mm
    fr=box("cool_frame",.12,.12,.025,(0,0,.0375),M["black"],K,bev=.002)
    hole=cyl("cool_hole",.058,.04,(0,0,.0375),M["black"],None,axis='z',seg=48)
    cut(fr,[hole])
    for x in (-.052,.052):
        for y in (-.052,.052):cyl(f"cool_fh{x}{y}",.0025,.026,(x,y,.0375),M["chip"],K,axis='z',seg=10)
    for a in (math.pi/4,-math.pi/4):box(f"cool_strut{a}",.15,.003,.002,(0,0,.026),M["black"],K,T=rz(a))
    F=empty("cooler_fan",K,(0,0,.0375))
    cyl("cool_hub",.02,.02,(0,0,0),M["blade"],F,axis='z',seg=28,cap_mat=M["fanhub"])
    blades("cool_f",F,7,.018,.056,.026,.0014,.5,M["blade"])
# =====================================================================
#  TAPA LATERAL (x .004, y .46, z .45)
# =====================================================================
def panel():
    P=empty("panel")
    box("panel_plate",.0035,.458,.448,(0,0,0),M["case"],P,bev=.0012)
    box("panel_vent",.001,.3,.12,(.0019,.02,-.1),M["honey"],P,faces={"+x":M["honey"]})
    box("panel_flange",.012,.45,.002,(-.005,0,-.224),M["case"],P)
    box("panel_lip",.012,.002,.44,(-.005,.228,0),M["case"],P)
# =====================================================================
#  CHASIS (coordenadas de la torre, origen abajo en el centro; frente +z)
# =====================================================================
def hexgrill(name,c,R,a,parent):
    """Rejilla de panal real: barras finas en los lados de cada hexágono dentro de un círculo."""
    bm=bmesh.new();th=.0016;dep=.0015;seen=set()
    w=math.sqrt(3)*a
    for i in range(-8,9):
        for j in range(-8,9):
            cx=i*w+(j%2)*w/2;cy=j*1.5*a
            for k in range(6):
                a0=math.pi/6+k*math.pi/3;a1=a0+math.pi/3
                p0=(cx+a*math.cos(a0),cy+a*math.sin(a0));p1=(cx+a*math.cos(a1),cy+a*math.sin(a1))
                key=tuple(sorted([(round(p0[0],4),round(p0[1],4)),(round(p1[0],4),round(p1[1],4))]))
                if key in seen:continue
                seen.add(key)
                mx,my=(p0[0]+p1[0])/2,(p0[1]+p1[1])/2
                if math.hypot(mx,my)>R-.003:continue
                L=math.hypot(p1[0]-p0[0],p1[1]-p0[1])+th;ang=math.atan2(p1[1]-p0[1],p1[0]-p0[0])
                T=C@tr(c[0]+mx,c[1]+my,c[2])@rz(ang)
                r=bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(L,th,dep),verts=r["verts"]);bmesh.ops.transform(bm,matrix=T,verts=r["verts"])
    o=obj(name,bm,parent,[M["case"]])
    torus(name+"_rim",R,.0018,c,M["case"],parent,axis='z',seg=48,mseg=6)
    return o
def chassis():
    K=empty("chassis")
    box("ch_bottom",.21,.006,.45,(0,.003,0),M["case"],K,bev=.001)
    box("ch_top",.21,.006,.45,(0,.457,0),M["case"],K,faces={"+y":M["meshf"]},bev=.001)
    box("ch_wall",.006,.46,.45,(-.102,.23,0),M["case"],K,bev=.001)
    # trasera con hueco de E/S, rejilla del ventilador y abertura de la fuente
    rear=box("ch_rear",.21,.46,.003,(0,.23,-.2235),M["case"],K)
    cuts=[box("cut_io",.046,.165,.02,(-.068,.35,-.2235),M["black"],None),box("cut_psu",.152,.088,.02,(-.01,.05,-.2235),M["black"],None),
          box("cut_slots",.1,.16,.02,(-.015,.18,-.2235),M["black"],None),cyl("cut_fan",.055,.02,(.03,.37,-.2235),M["black"],None,axis='z',seg=40)]
    cut(rear,cuts)
    box("ch_io_shield",.043,.16,.0015,(-.068,.35,-.2262),M["steel"],K,faces={"-z":M["steel"]})
    hexgrill("ch_hex",(.03,.37,-.2248),.056,.0105,K)
    for x in (-.075,.055):box(f"ch_slotrail{x}",.006,.16,.004,(x,.18,-.2235),M["case"],K)
    # ventilador trasero
    fr=box("ch_fan_frame",.12,.12,.025,(.03,.37,-.208),M["black"],K,bev=.002)
    cut(fr,[cyl("ch_fan_hole",.057,.04,(.03,.37,-.208),M["black"],None,axis='z',seg=40)])
    F=empty("case_fan",K,(.03,.37,-.208))
    cyl("ch_fan_hub",.019,.02,(0,0,0),M["blade"],F,axis='z',seg=24,cap_mat=M["fanhub"])
    blades("ch_f",F,7,.017,.055,.024,.0013,-.5,M["blade"])
    # bahía de disco (bandeja) y patas
    box("ch_tray",.09,.002,.11,(.02,.0075,.12),M["dark"],K)
    for z in (.07,.17):box(f"ch_tray_rail{z}",.09,.006,.003,(.02,.01,z),M["dark"],K)
    for x in (-.085,.085):
        for z in (-.19,.19):cyl(f"ch_foot{x}{z}",.013,.01,(x,-.004,z),M["black"],K,axis='y',seg=16)
# =====================================================================
#  FRONTALES (coordenadas de la torre) y TAPAS LATERALES alternativas
#  botón de encendido siempre en (0,.425) sobre z .2265
# =====================================================================
def front_office():
    K=empty("front_office")
    box("fo_bezel",.214,.464,.022,(0,.231,.2165),M["black"],K,faces={"+z":M["black"]},bev=.003)
    for x in (-.083,.083):box(f"fo_vent{x}",.03,.36,.0008,(x,.2,.2279),M["slots"],K,faces={"+z":M["slots"]})
    box("fo_logo",.1,.025,.0008,(0,.3,.2279),M["logooff"],K,faces={"+z":M["logooff"]})
    box("fo_strip",.004,.36,.0012,(-.064,.2,.2281),M["steel"],K);box("fo_strip2",.004,.36,.0012,(.064,.2,.2281),M["steel"],K)
    cyl("fo_btn_ring",.0145,.0025,(0,.425,.2272),M["steel"],K,axis='z',seg=28)
    cyl("fo_reset",.004,.003,(-.03,.425,.2275),M["gray"],K,axis='z',seg=14)
    cyl("fo_hdd",.0022,.002,(.035,.425,.2275),M["amberled"],K,axis='z',seg=10)
    for k,x in enumerate((-.025,-.008)):
        box(f"fo_usb{k}",.0135,.0055,.003,(x,.392,.2272),M["steel"],K);box(f"fo_usbi{k}",.012,.0025,.002,(x,.392,.2285),M["blue"],K)
    for k,(x,m) in enumerate(((.012,"green"),(.026,"pink"))):cyl(f"fo_jack{k}",.0035,.003,(x,.392,.2272),M[m],K,axis='z',seg=14);cyl(f"fo_jackh{k}",.0015,.002,(x,.392,.2288),M["chip"],K,axis='z',seg=10)
    box("fo_grille",.15,.02,.0008,(0,.03,.2279),M["slots"],K,faces={"+z":M["meshf"]})
def front_gaming():
    K=empty("front_gaming")
    fr=box("fg_frame",.214,.464,.022,(0,.231,.2165),M["black"],K,bev=.003)
    cut(fr,[box("fg_win",.17,.40,.04,(0,.2,.22),M["black"],None)])
    box("fg_mesh",.172,.402,.001,(0,.2,.226),M["meshf"],K,faces={"+z":M["meshf"],"-z":M["meshf"]})
    for x in (-.093,.093):box(f"fg_rgb{x}",.004,.40,.003,(x,.2,.2265),M["rgb"],K)
    box("fg_top",.214,.04,.022,(0,.44,.2165),M["black"],K,bev=.002)
    cyl("fg_btn_ring",.0145,.0025,(0,.425,.2272),M["rgb"],K,axis='z',seg=28)
    for k,x in enumerate((-.04,-.022)):box(f"fg_usb{k}",.0135,.0055,.003,(x,.425,.2272),M["steel"],K)
    box("fg_usbc",.009,.0035,.003,(.03,.425,.2272),M["chip"],K)
    for k,y in enumerate((.12,.28)):
        F=empty(f"fg_fan{k}",K,(0,y,.198))
        cyl(f"fg_hub{k}",.019,.018,(0,0,0),M["blade"],F,axis='z',seg=24,cap_mat=M["fanhub"])
        blades(f"fg_f{k}",F,7,.017,.056,.024,.0013,-.5,M["blade"])
        torus(f"fg_ring{k}",.058,.0025,(0,y,.2075),M["rgb"],K,axis='z',mseg=6)
        fb=box(f"fg_fanfr{k}",.12,.12,.024,(0,y,.198),M["black"],K,bev=.002)
        cut(fb,[cyl(f"fg_fh{k}",.058,.04,(0,y,.198),M["black"],None,axis='z',seg=40)])
def front_retro():
    K=empty("front_retro")
    box("fr_bezel",.214,.464,.024,(0,.231,.2155),M["beige"],K,bev=.004)
    box("fr_bay",.15,.044,.003,(0,.36,.2285),M["beige2"],K,bev=.001)
    box("fr_dvd",.146,.04,.002,(0,.36,.2302),M["dvd"],K,faces={"+z":M["dvd"]})
    box("fr_eject",.012,.006,.003,(.055,.347,.2315),M["beige2"],K,bev=.0008)
    for k,y in enumerate((.305,.255)):box(f"fr_blank{k}",.15,.042,.002,(0,y,.2283),M["beige2"],K,bev=.001)
    box("fr_logo",.08,.02,.0008,(0,.15,.2275),M["logoretro"],K,faces={"+z":M["logoretro"]})
    cyl("fr_btn_ring",.016,.003,(0,.425,.2275),M["beige2"],K,axis='z',seg=28)
    cyl("fr_reset",.004,.003,(-.035,.425,.2278),M["beige2"],K,axis='z',seg=14)
    cyl("fr_hdd",.0022,.002,(.04,.425,.2278),M["amberled"],K,axis='z',seg=10)
    for k in range(9):box(f"fr_slot{k}",.12,.003,.0008,(0,.03+k*.008,.2275),M["chip"],K)
    for k,x in enumerate((-.02,0)):box(f"fr_usb{k}",.0135,.0055,.003,(x,.2,.2275),M["steel"],K)
def rgbfan(prefix,K,pos,axis='z',r=.056):
    F=empty(prefix,K,pos)
    cyl(prefix+"_hub",.018,.016,(0,0,0),M["blade"],F,axis='z',seg=20,cap_mat=M["fanhub"])
    blades(prefix+"_f",F,9,.016,r-.002,.022,.0012,-.55,M["bladeb"])
    if axis=='x':F.rotation_euler=(0,math.pi/2,0)
    if axis=='y':F.rotation_euler=(math.pi/2,0,0)
    return F
def front_pano():
    K=empty("front_pano")
    box("fp_glass",.206,.432,.004,(.001,.236,.223),M["glass"],K)
    box("fp_pillar",.012,.46,.012,(-.099,.23,.219),M["black"],K,bev=.002)
    box("fp_bot",.214,.03,.03,(0,.012,.21),M["black"],K,bev=.003)
    box("fp_top",.214,.012,.02,(0,.458,.215),M["black"],K,bev=.002)
    for k,y in enumerate((.15,.31)):
        rgbfan(f"fp_fan{k}",K,(.02,y,.19))
        torus(f"fp_ring{k}",.058,.003,(.02,y,.204),M["rgb"],K,axis='z',mseg=6)
        fb=box(f"fp_fr{k}",.124,.124,.024,(.02,y,.19),M["black"],K,bev=.002)
        cut(fb,[cyl(f"fp_fh{k}",.059,.04,(.02,y,.19),M["black"],None,axis='z',seg=40)])
    torus("fp_rring",.056,.003,(.03,.37,-.195),M["rgb"],K,axis='z',mseg=6)
    box("fp_io",.05,.004,.03,(-.06,.4615,.17),M["black"],K)
    for k,x in enumerate((-.072,-.06)):box(f"fp_usb{k}",.009,.002,.004,(x,.4635,.17),M["steel"],K)
    for z in (.18,-.18):
        f=box(f"fp_foot{z}",.2,.03,.05,(0,-.012,z),M["black"],K,bev=.004)
def G2B(p):return C@V3(*p)
def piv(name,parent,pos,T):
    e=bpy.data.objects.new(name,None);bpy.context.collection.objects.link(e);e.parent=parent
    e.matrix_basis=C@tr(*pos)@T@C.inverted();return e
def hull(name,pts,m,parent,bev=0.0):
    bm=bmesh.new()
    for p in pts:bm.verts.new(G2B(p))
    r=bmesh.ops.convex_hull(bm,input=bm.verts)
    dv=list({v for v in r["geom_interior"]+r["geom_unused"] if isinstance(v,bmesh.types.BMVert)})
    if dv:bmesh.ops.delete(bm,geom=dv,context='VERTS')
    bmesh.ops.dissolve_limit(bm,angle_limit=.002,verts=bm.verts,edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces:f.smooth=False
    o=obj(name,bm,parent,[m])
    if bev>0:
        md=o.modifiers.new("bev","BEVEL");md.width=bev;md.segments=2;md.limit_method='ANGLE'
    return o
def sheet(name,grid,th,m,parent,smooth=True):
    """Chapa curva: grid = filas de puntos (coords del juego), con grosor th."""
    bm=bmesh.new();R=len(grid);Q=len(grid[0])
    F=[[bm.verts.new(G2B(p)) for p in row] for row in grid]
    for i in range(R-1):
        for j in range(Q-1):bm.faces.new((F[i][j],F[i][j+1],F[i+1][j+1],F[i+1][j]))
    bm.normal_update()
    B=[[bm.verts.new(v.co-v.normal*th) for v in row] for row in F]
    for i in range(R-1):
        for j in range(Q-1):bm.faces.new((B[i][j],B[i+1][j],B[i+1][j+1],B[i][j+1]))
    rim=[]
    for j in range(Q-1):
        rim.append(bm.faces.new((F[0][j],B[0][j],B[0][j+1],F[0][j+1])));rim.append(bm.faces.new((F[R-1][j+1],B[R-1][j+1],B[R-1][j],F[R-1][j])))
    for i in range(R-1):
        rim.append(bm.faces.new((F[i+1][0],B[i+1][0],B[i][0],F[i][0])));rim.append(bm.faces.new((F[i][Q-1],B[i][Q-1],B[i+1][Q-1],F[i+1][Q-1])))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces:f.smooth=smooth
    for f in rim:f.smooth=False
    return obj(name,bm,parent,[m])
def slab(name,poly,off,m,parent):
    """Polígono plano (coords del juego) extruido por el vector off."""
    bm=bmesh.new()
    A=[bm.verts.new(G2B(p)) for p in poly];B=[bm.verts.new(G2B((p[0]+off[0],p[1]+off[1],p[2]+off[2]))) for p in poly]
    bm.faces.new(A);bm.faces.new(B[::-1]);n=len(A)
    for i in range(n):bm.faces.new((A[i],A[(i+1)%n],B[(i+1)%n],B[i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    for f in bm.faces:f.smooth=False
    return obj(name,bm,parent,[m])
def ring(name,R,r,pos,m,parent,seg=48,mseg=6):
    """Aro con UV a lo largo (para el degradado arcoíris)."""
    bm=bmesh.new();uvl=bm.loops.layers.uv.new();rows=[]
    for i in range(seg+1):
        a=2*math.pi*i/seg
        rows.append([bm.verts.new(G2B((pos[0]+(R+r*math.cos(b))*math.cos(a),pos[1]+(R+r*math.cos(b))*math.sin(a),pos[2]+r*math.sin(b)))) for b in [2*math.pi*j/mseg for j in range(mseg)]])
    for i in range(seg):
        for j in range(mseg):
            f=bm.faces.new((rows[i][j],rows[i+1][j],rows[i+1][(j+1)%mseg],rows[i][(j+1)%mseg]));f.smooth=True
            for lp,(u,v) in zip(f.loops,((i,j),(i+1,j),(i+1,j+1),(i,j+1))):lp[uvl].uv=(u/seg,v/mseg)
    return obj(name,bm,parent,[m])
def rainbow_mat():
    if "rgbw" in MATS:return MATS["rgbw"]
    p=TEX+"rainbow.png"
    if not os.path.exists(p):
        im=bpy.data.images.new("rainbow_gen",256,4);px=[]
        import colorsys
        for y in range(4):
            for x in range(256):px+=[*colorsys.hsv_to_rgb(x/256,.85,1),1]
        im.pixels=px;im.filepath_raw=p;im.file_format='PNG';im.save()
    m=bpy.data.materials.new("rgbw");m.use_nodes=True;nt=m.node_tree;b=nt.nodes.get("Principled BSDF")
    t=nt.nodes.new("ShaderNodeTexImage");t.image=img("rainbow")
    nt.links.new(t.outputs["Color"],b.inputs["Base Color"]);nt.links.new(t.outputs["Color"],b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value=1.0;b.inputs["Roughness"].default_value=.3
    MATS["rgbw"]=m;return m
# contorno del cristal lateral de la Elite (y,z alrededor del centro del panel)
ELITE_GLASS=[(.229,-.182),(.229,.185),(.196,.224),(-.186,.224),(-.229,.18),(-.229,-.197),(-.192,-.236),(.18,-.236)]
ELITE_TS=[(.205,-.15),(.205,.19),(-.205,.19),(-.205,-.16),(.02,.205),(.02,-.205)]
def zs(y):return .222+.04*math.sin(math.pi*min(max(y/.47,0),1))
def efan(name,P,r=.044):
    F=empty(name,P,(0,0,.002))
    cyl(name+"_hub",.016,.014,(0,0,0),M["blade"],F,axis='z',seg=20,cap_mat=M["fanhub"])
    blades(name+"_f",F,9,.015,r-.001,.02,.0012,-.55,M["bladeb"])
    ring(name+"_ring",r+.0025,.0028,(0,0,.007),rainbow_mat(),F)
    return F
def front_elite():
    K=empty("front_elite")
    g=M["gun"];k=M["black"]
    # ---- espina frontal curva (chapa) con sus pestañas laterales
    ys=[.462-i*.562/36 for i in range(37)]
    sheet("fe_shell",[[(x,y,zs(y)-.008*(x/.1)**2) for x in [-.1+j*.025 for j in range(9)]] for y in ys],.003,g,K)
    for sx in (1,-1):
        slab(f"fe_flange{sx}",[(sx*.1,.462,.205)]+[(sx*.1,y,zs(y)-.008) for y in ys]+[(sx*.1,-.1,.205)],(-sx*.003,0,0),g,K)
    # ---- tres módulos de ventilador: cara curva con ranura central, lados, labio
    for i in range(3):
        yt,h=((.435,.14),(.29,.16),(.125,.225))[i];lip=.026+.004*i;yb=yt-h;rr=min(.056,.044*h/.125);W=.15+i*.018;lean=.013
        zt=zs(yt)+.012;zf=zs(yb+lip)+.07+i*.008;N=16
        fz=lambda t:zt+(zf-zt)*(.55*t+.45*math.sin(t*math.pi/2))
        fy=lambda t:yt-t*(h-lip)
        sw=lambda t:.028+.05*t*t
        def fp(t,u):
            xs=sw(t)/2;return (xs+(W/2-xs)*u,fy(t),fz(t)-lean*u**1.5)
        for sx in (1,-1):
            sheet(f"fe_face{i}_{sx}",[[(sx*p[0],p[1],p[2]) for p in [fp(a/N,j/6) for j in range(7)]] for a in range(N+1)],.003,g,K)
            sheet(f"fe_fold{i}_{sx}",[[(sx*sw(a/N)/2,fy(a/N),fz(a/N)-.0015),(sx*sw(a/N)/2,fy(a/N),fz(a/N)-.022)] for a in range(N+1)],.002,k,K,smooth=False)
            cheek=[(sx*W/2,yt,zs(yt)-.006)]+[(sx*W/2,fy(a/N),fz(a/N)-lean) for a in range(N+1)]+[(sx*W/2,yb,zf-lean)]+[(sx*W/2,yb+h*a/8,zs(yb+h*a/8)-.006) for a in range(9)][::1]
            cheek=cheek[:N+3]+[(sx*W/2,yb,zs(yb)-.006)]+[(sx*W/2,yb+h*a/8,zs(yb+h*a/8)-.006) for a in range(1,8)]
            slab(f"fe_cheek{i}_{sx}",cheek,(-sx*.003,0,0),g,K)
            # listón diagonal de la esquina frontal (de abajo-delante a arriba-atrás)
            p0=Vector((yb+.004,zf+.004));p1=Vector((yt+.03,zs(yt)-.012));d=(p1-p0).normalized();q=Vector((-d.y,d.x))
            pts=[]
            for x in (sx*(W/2+.005),sx*(W/2+.0085)):
                for c,w in ((p0,.015),(p1,.006)):
                    for sg in (1,-1):e=c+q*w*sg;pts.append((x,e.x,e.y))
            hull(f"fe_strip{i}_{sx}",pts,g,K,bev=.0008)
        slab(f"fe_top{i}",[(-W/2,yt,zs(yt)-.006),(W/2,yt,zs(yt)-.006),(W/2,yt,zt-lean),(0,yt,zt),(-W/2,yt,zt-lean)],(0,-.003,0),g,K)
        slab(f"fe_under{i}",[(-W/2,yb,zs(yb)-.006),(W/2,yb,zs(yb)-.006),(W/2,yb,zf),(-W/2,yb,zf)],(0,.003,0),k,K)
        box(f"fe_lip{i}",W+.008,lip,.01,(0,yb+lip/2,zf-.002),g,K,bev=.0015)
        # ventilador inclinado detrás de la ranura
        t=.6;dy=-(h-lip);dz=(zf-zt)*(.55+.45*math.pi/2*math.cos(t*math.pi/2));n=Vector((0,dz,-dy)).normalized()
        cen=Vector((0,fy(t),fz(t)))-n*.026
        P=piv(f"fe_fp{i}",K,tuple(cen),rx(-math.asin(n.y)))
        fr=box(f"fe_fr{i}",2*rr+.006,2*rr+.006,.018,(0,0,-.004),k,P,bev=.002)
        cut(fr,[cyl(f"fe_fh{i}",rr+.002,.05,(0,0,0),k,P,axis='z',seg=40)])
        efan(f"fe_fan{i}",P,r=rr)
    # ---- cabeza facetada con E/S (cara frontal inclinada) y botón arriba
    hp=[]
    for sx in (1,-1):hp+=[(sx*.085,.528,.25),(sx*.092,.505,.255),(sx*.05,.436,.27),(sx*.075,.49,.07),(sx*.05,.458,.05),(sx*.05,.44,.24)]
    hp+=[(0,.536,.2483),(0,.505,.06)]
    hull("fe_head",hp,g,K,bev=.0015)
    a=-.2135;fpt=lambda s:(.528-.092*s+.0012*.212,.25+.02*s+.0012*.977)
    for kk,s in enumerate((.2,.29)):
        y,z=fpt(s);cyl(f"fe_jack{kk}",.0032,.003,(0,y,z),k,K,axis='z',seg=14,T=rx(a))
    for kk,s in enumerate((.42,.55,.68)):
        y,z=fpt(s);box(f"fe_usb{kk}",.0135,.0055,.003,(0,y,z),M["steel"],K,T=rx(a));box(f"fe_usbi{kk}",.012,.0022,.002,(0,y,z+.0008),M["blue"],K,T=rx(a))
    torus("fe_btnring",.0135,.0018,(0,.5345,.232),M["rgb"],K,axis='y',seg=32,mseg=6)
    # ---- picos del techo (escamas en diente de sierra)
    for kk,(z0,z1,hh) in enumerate(((-.045,.05,.048),(-.125,-.05,.044))):
        pts=[]
        for sx in (1,-1):pts+=[(sx*.134,.458,z0),(sx*.134,.458,z1),(sx*.128,.458+hh*.85,z1-.004)]
        pts+=[(0,.458+hh,z1-.004),(0,.462,z0)]
        hull(f"fe_spike{kk}",pts,g,K,bev=.0012)
    # capucha trasera de arriba con su ventilador mirando hacia atrás
    hp=[]
    for sx in (1,-1):hp+=[(sx*.075,.458,-.242),(sx*.075,.458,-.12),(sx*.082,.498,-.242),(sx*.08,.496,-.13),(sx*.05,.514,-.242),(sx*.05,.512,-.13)]
    hull("fe_hood",hp,g,K,bev=.0012)
    box("fe_hoodin",.13,.044,.004,(0,.482,-.2425),k,K)
    P=piv("fe_hp",K,(0,.482,-.246),ry(math.pi))
    efan("fe_hfan",P,r=.02)
    for sx in (1,-1):box(f"fe_hoodbar{sx}",.004,.044,.006,(sx*.03,.482,-.246),k,K)
    # ventiladores del techo (por dentro)
    for kk,z in enumerate((.09,-.05)):
        P=piv(f"fe_tp{kk}",K,(.03,.437,z),rx(math.pi/2))
        fr=box(f"fe_tfr{kk}",.12,.12,.022,(0,0,0),k,P,bev=.002);cut(fr,[cyl(f"fe_tfh{kk}",.057,.05,(0,0,0),k,P,axis='z',seg=40)])
        efan(f"fe_tfan{kk}",P,r=.055)
    # ---- cristal fijo del otro lado, separado del cuerpo (hueco para cables)
    slab("fe_glassL",[(-.126,.23+y,z) for y,z in ELITE_GLASS],(-.004,0,0),M["glass"],K)
    for kk,(y,z) in enumerate(ELITE_TS):
        cyl(f"fe_stand{kk}",.004,.021,(-.1155,.23+y,z),k,K,axis='x',seg=12)
        cyl(f"fe_ts{kk}",.008,.005,(-.1325,.23+y,z),k,K,axis='x',seg=18)
    # ---- trasera de la bandeja (se ve a través del cristal): hueco de CPU, pasacables, cables, tapa de fuente
    box("fe_cpucut",.0015,.08,.08,(-.1058,.36,-.11),k,K)
    box("fe_bkplate",.003,.052,.052,(-.1075,.36,-.11),M["chip"],K,bev=.001)
    for yy in (-.019,.019):
        for zz in (-.019,.019):box(f"fe_bkpad{yy}{zz}",.0012,.009,.009,(-.1092,.36+yy,-.11+zz),M["accent"],K)
    for kk,yy in enumerate((.39,.27,.15)):box(f"fe_grom{kk}",.004,.055,.016,(-.107,yy,.06),k,K,bev=.002)
    for kk,yy in enumerate((.39,.27,.15)):
        box(f"fe_gromi{kk}",.003,.058,.019,(-.0975,yy,.06),k,K,bev=.002);box(f"fe_gromh{kk}",.001,.044,.007,(-.0959,yy,.06),M["chip"],K)
    for kk,(yy,zz) in enumerate(((.39,.06),(.27,.06),(.15,.06))):
        cable(f"fe_cab{kk}",[(-.109,yy,zz),(-.115,yy-.01,zz-.02),(-.117,.15-.03*kk,-.02-.02*kk),(-.116,.1,-.09-.015*kk),(-.109,.09,-.13)],.005-.0008*kk,M["sleeve"],K)
    box("fe_psucover",.018,.1,.2,(-.116,.05,-.125),g,K,faces={"-x":M["psulogo"]},bev=.002)
    for kk,(yy,zz) in enumerate(((.2,-.18),(.42,-.18),(.3,.15))):cable(f"fe_tie{kk}",[(-.108,yy,zz),(-.114,yy,zz-.02),(-.114,yy-.08,zz-.02)],.0022,M["wk"],K)
    # anillo del ventilador trasero
    ring("fe_rring",.056,.003,(.03,.37,-.196),rainbow_mat(),K)
ETH=.22;EPIV=-.225;ELIFT=.015
def etilt(p):
    """cuerpo inclinado -> coordenadas de la torre (igual que en el juego)."""
    x,y,z=p;zr=z-EPIV;c=math.cos(ETH);sn=math.sin(ETH)
    return (x,y*c+zr*sn+ELIFT,-y*sn+zr*c+EPIV)
def cable(name,pts,r,m,parent,seg=8):
    """Cable redondo que pasa por los puntos (coords del juego)."""
    bm=bmesh.new();P=[Vector(p) for p in pts];rings=[]
    for i,p in enumerate(P):
        d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized()
        u=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized();v=d.cross(u)
        rings.append([bm.verts.new(G2B(tuple(p+(u*math.cos(2*math.pi*j/seg)+v*math.sin(2*math.pi*j/seg))*r))) for j in range(seg)])
    for i in range(len(P)-1):
        for j in range(seg):f=bm.faces.new((rings[i][j],rings[i][(j+1)%seg],rings[i+1][(j+1)%seg],rings[i+1][j]));f.smooth=True
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    return obj(name,bm,parent,[m])
def elite_stand():
    K=empty("elite_stand");g=M["gun"];k=M["black"]
    box("es_base",.25,.006,.64,(0,-.006,.01),k,K,bev=.0015)
    rr=etilt((0,.045,-.236));ff=etilt((0,.045,.236))
    for sx in (1,-1):
        for nm,c,tip,inn in (("rear",rr,rr[2]-.1,rr[2]+.13),("front",ff,ff[2]+.11,ff[2]-.13)):
            for kk,x in enumerate((.1305,-.0)):
                pass
            slab(f"es_{nm}{sx}",[(sx*.1335,c[1],c[2]),(sx*.1335,-.003,tip),(sx*.1335,-.003,inn)],(sx*.004,0,0),g,K)
            cyl(f"es_{nm}bolt{sx}",.006,.004,(sx*.1395,c[1]-.025,c[2]+(-.01 if nm=="rear" else .01)),k,K,axis='x',seg=14)
    # zócalo que rellena el hueco entre el suelo y la parte baja inclinada del cuerpo
    pts=[]
    for sx in (1,-1):
        for zz in (-.225,-.1,.05,.225):
            p=etilt((sx*.1,.004,zz));pts+=[p,(p[0],.003,p[2])]
    hull("es_plinth",pts,k,K,bev=.001)
def panel_glass():
    P=empty("panel_glass")
    box("pg_glass",.004,.456,.446,(0,0,0),M["glass"],P)
    for k,(y,z) in enumerate([(.21,.205),(.21,-.205),(-.21,.205),(-.21,-.205)]):
        cyl(f"pg_ts{k}",.008,.006,(.004,y,z),M["black"],P,axis='x',seg=18);cyl(f"pg_tsi{k}",.004,.008,(.004,y,z),M["steel"],P,axis='x',seg=12)
    box("pg_tint",.001,.456,.03,(.0022,0,-.208),M["black"],P)
def panel_elite():
    P=empty("panel_elite")
    slab("pe_glass",[(.019,y,z) for y,z in ELITE_GLASS],(.004,0,0),M["glass"],P)
    for kk,(y,z) in enumerate(ELITE_TS):
        cyl(f"pe_ts{kk}",.008,.006,(.026,y,z),M["black"],P,axis='x',seg=18);cyl(f"pe_tsi{kk}",.004,.008,(.026,y,z),M["steel"],P,axis='x',seg=12)
        cyl(f"pe_st{kk}",.004,.021,(.0085,y,z),M["black"],P,axis='x',seg=12)
# =====================================================================
#  PLACA BASE (coordenadas de la torre)
# =====================================================================
RZ=[-.045,-.036,-.027,-.018]
def mobo():
    B=empty("mobo")
    box("mb_pcb",.002,.305,.244,(-.092,.285,-.078),M["mobo"],B,faces={"+x":M["mobo"]})
    # zócalo LGA con palanca
    pass
    pass
    pass
    pass
    # ranuras DIMM (canal A negro, canal B gris)
    for i,z in enumerate(RZ):
        mm=M["black"] if i%2==0 else M["gray"]
        box(f"mb_dimm{i}",.008,.14,.0062,(-.087,.33,z),mm,B,bev=.0004)
    # PCIe x16 con refuerzo metálico, x1 y otro x16
    box("mb_pcie16",.009,.008,.09,(-.0865,.205,-.145),M["black"],B,bev=.0004)
    box("mb_pcie16_arm",.0095,.0086,.088,(-.0864,.205,-.145),M["steel"],B)
    box("mb_pcie1",.008,.007,.025,(-.087,.165,-.178),M["black"],B,bev=.0004)
    box("mb_pcie16b",.008,.007,.09,(-.087,.145,-.145),M["black"],B,bev=.0004)
    # disipadores de VRM
    box("mb_vrm1",.016,.022,.065,(-.083,.43,-.115),M["chipset"],B,faces={"+x":M["chipset"]},bev=.0015)
    box("mb_vrm2",.016,.065,.02,(-.083,.365,-.165),M["chipset"],B,faces={"+x":M["chipset"]},bev=.0015)
    box("mb_chipset",.01,.04,.04,(-.0865,.17,-.03),M["chipset"],B,faces={"+x":M["chipset"]},bev=.002)
    # conectores de la placa
    box("mb_atx24",.01,.053,.0125,(-.0865,.30,.036),M["white"],B,faces={"+x":M["h24"]})
    box("mb_eps8",.01,.0105,.021,(-.0865,.425,-.175),M["white"],B,faces={"+x":M["h8"]})
    box("mb_cpufan",.006,.004,.011,(-.088,.43,-.06),M["white"],B,faces={"+x":M["h4"]})
    for k in range(2):box(f"mb_sata{k}",.007,.008,.012,(-.0875,.16-k*.012,.034),M["chipset"],B)
    cyl("mb_cmos",.01,.0032,(-.0894,.12,-.07),M["steel"],B,axis='x',seg=24)
    # condensadores alrededor del zócalo
    for k,(y,z) in enumerate([(.395,-.145),(.395,-.135),(.395,-.125),(.395,-.095),(.395,-.085),(.325,-.145),(.325,-.075),(.34,-.07)]):
        cyl(f"mb_cap{k}",.003,.008,(-.087,y,z),M["cap"],B,axis='x',seg=12)
    # panel de E/S trasero
    box("mb_io_usb",.018,.04,.022,(-.075,.395,-.2175),M["steel"],B)
    for k in range(3):box(f"mb_io_usbp{k}",.004,.012,.0018,(-.075,.383+k*.013,-.2287),M["blue"],B)
    box("mb_io_lan",.016,.016,.022,(-.077,.345,-.2175),M["steel"],B)
    box("mb_io_hdmi",.016,.008,.022,(-.075,.30,-.2175),M["steel"],B)
    box("mb_io_hdmi_in",.012,.005,.002,(-.075,.30,-.2287),M["chip"],B)
    for k in range(3):cyl(f"mb_io_aud{k}",.0035,.022,(-.075,.278-k*.009,-.2175),[M["port_blue"] if False else M["accent"],M["white"],M["red"]][k],B,axis='z',seg=12)
# =====================================================================
#  CONECTORES (cabezas de cable). Las de placa se insertan hacia -x; las SATA hacia +z
# =====================================================================
def wires(prefix,parent,cols,rows,pitch,x0,y0,z0,dx,length,colors,axis='x',r=.0009):
    k=0
    for c in range(cols):
        for rr in range(rows):
            col=colors[k%len(colors)];k+=1
            if axis=='x':p=(x0+length/2*dx,y0+(c-(cols-1)/2)*pitch,z0+(rr-(rows-1)/2)*pitch)
            else:p=(x0+(c-(cols-1)/2)*pitch,y0+(rr-(rows-1)/2)*pitch,z0+length/2*dx)
            cyl(f"{prefix}_w{k}",r,length,p,col,parent,axis=axis,seg=6)
def plugs():
    P=empty("p24");box("p24_body",.022,.054,.014,(0,0,0),M["black"],P,faces={"-x":M["h24"]},bev=.0008)
    box("p24_latch",.012,.006,.003,(.002,0,.0083),M["black"],P,bev=.0004)
    wires("p24",P,12,2,.0042,.011,0,0,1,.02,[M["wy"],M["wk"],M["wr"],M["wk"],M["wo"],M["wk"]])
    P=empty("peps");box("peps_body",.016,.0105,.021,(0,0,0),M["black"],P,faces={"-x":M["h8"]},bev=.0006)
    box("peps_latch",.009,.003,.005,(.002,.0065,0),M["black"],P)
    wires("peps",P,4,2,.0042,.008,0,0,1,.016,[M["wy"],M["wk"]],r=.0008)
    P=empty("ppcie");box("ppcie_body",.014,.0095,.021,(0,0,0),M["black"],P,faces={"-x":M["h8"]},bev=.0006)
    box("ppcie_latch",.008,.003,.005,(.002,.0058,0),M["black"],P)
    wires("ppcie",P,4,2,.0042,.007,0,0,1,.016,[M["wy"],M["wk"]],r=.0008)
    P=empty("psatap");box("psatap_body",.0135,.0055,.011,(0,0,0),M["black"],P,bev=.0005)
    wires("psatap",P,5,1,.0024,0,0,-.0055,-1,.012,[M["wy"],M["wk"],M["wr"],M["wk"],M["wo"]],axis='z',r=.0007)
    P=empty("psatad");box("psatad_body",.0085,.0045,.011,(0,0,0),M["red"],P,bev=.0005)
    box("psatad_latch",.006,.0012,.006,(0,.0028,-.001),M["steel"],P)
    P=empty("pfan");box("pfan_body",.0045,.0045,.011,(0,0,0),M["white"],P,bev=.0003)
    wires("pfan",P,1,4,.0022,.0022,0,0,1,.008,[M["wk"],M["wy"],M["wk"],M["blue"]],r=.0006)
    P=empty("phdmi");box("phdmi_body",.02,.011,.03,(0,0,0),M["black"],P,bev=.002)
    box("phdmi_tip",.014,.0045,.008,(0,0,.019),M["steel"],P)
    P=empty("piec");box("piec_body",.026,.02,.04,(0,0,0),M["black"],P,bev=.003)
# =====================================================================
#  CPU Intel LGA (normal +x; triángulo en la esquina -y,+z) y ZÓCALO con tapa y palanca
# =====================================================================
def cpu():
    P=empty("cpu")
    b=box("cpu_sub",.0012,.0375,.0375,(0,0,0),M["cpusub"],P,faces={"+x":M["cpusub"],"-x":M["cpulands"]})
    cut(b,[box(f"cpu_notch{k}",.004,.003,.0025,(0,y,z),M["black"],None) for k,(y,z) in enumerate([(.0188,.0095),(.0188,-.0095),(-.0188,.0095),(-.0188,-.0095)])])
    box("cpu_ihs_w",.0009,.034,.022,(.0006+.00045,0,0),M["nickel"],P,bev=.0003)
    box("cpu_ihs",.0016,.029,.031,(.0006+.0008,0,0),M["nickel"],P,faces={"+x":M["cpuihs"]},bev=.0004)
def socket():
    S=empty("sock")
    box("sock_base",.002,.0425,.0425,(.001,0,0),M["chip"],S,faces={"+x":M["sockpins"]})
    for k,(w,h,d,y,z) in enumerate([(.0012,.046,.0022,0,.0222),(.0012,.046,.0022,0,-.0222),(.0012,.0022,.046,.0222,0),(.0012,.0022,.046,-.0222,0)]):
        box(f"sock_fr{k}",w,h,d,(.0026,y,z),M["black"],S)
    for k,(y,z) in enumerate([(.0199,.0095),(.0199,-.0095),(-.0199,.0095),(-.0199,-.0095)]):box(f"sock_key{k}",.0016,.0018,.0016,(.0026,y,z),M["black"],S)
    box("sock_tri",.0003,.003,.003,(.0033,-.0215,.0215),M["gold"],S)
    # refuerzo metálico (bolster) y anclajes
    box("sock_bolster",.0007,.056,.058,(.00035,0,0),M["steel"],S)
    for k,(y,z) in enumerate([(.025,.026),(-.025,.026),(.025,-.026),(-.025,-.026)]):cyl(f"sock_bolt{k}",.0018,.0012,(.0012,y,z),M["dark"],S,axis='x',seg=10)
    box("sock_hook",.003,.004,.003,(.0018,-.0295,.0272),M["steel"],S)
    # tapa de carga (bisagra en +z, se abre hacia +x)
    L=empty("sock_plate",S,(.0035,0,.0245))
    fr=box("plate",.0006,.047,.049,(0,0,-.0245),M["plate"],L,bev=.0002)
    cut(fr,[box("plate_win",.004,.0355,.0355,(0,0,-.0245),M["black"],None)])
    box("plate_tongue",.0006,.008,.006,(0,.0,-.052),M["steel"],L)
    for y in (-.02,.02):box(f"plate_hinge{y}",.0016,.007,.003,(-.0005,y,.0008),M["steel"],L)
    # palanca (eje transversal en -z, brazo a lo largo de z)
    V=empty("sock_lever",S,(.0018,-.0285,-.027))
    cyl("lever_shaft",.0008,.022,(0,.011,0),M["steel"],V,axis='y',seg=10)
    cyl("lever_crank",.0008,.006,(.0008,.019,0),M["steel"],V,axis='y',seg=10)
    cyl("lever_arm",.0009,.056,(0,0,.028),M["steel"],V,axis='z',seg=10)
    cyl("lever_tab",.0009,.008,(0,-.004,.0558),M["steel"],V,axis='y',seg=10)
    box("lever_grip",.002,.005,.003,(.0006,-.007,.0558),M["black"],V,bev=.0004)
for f in (ram,gpu,psu,ssd,cooler,panel,chassis,mobo,plugs,cpu,socket,front_office,front_gaming,front_retro,panel_glass,front_pano,front_elite,panel_elite,elite_stand):f()
exec(open(D+'/people.py').read())
exec(open(D+'/furniture.py').read())
# aplicar booleanas y borrar cortadores
dg=bpy.context.evaluated_depsgraph_get()
for o in list(bpy.data.objects):
    if o.type=='MESH' and any(m.type=='BOOLEAN' for m in o.modifiers):
        me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
for c in CUTTERS:bpy.data.objects.remove(c,do_unlink=True)
# unir mallas por grupo (menos objetos = menos llamadas de dibujo)
for e in [o for o in bpy.data.objects if o.type=='EMPTY']:
    kids=[c for c in e.children if c.type=='MESH']
    if len(kids)<2:continue
    for o in bpy.data.objects:o.select_set(False)
    for k in kids:k.select_set(True)
    with bpy.context.temp_override(active_object=kids[0],selected_editable_objects=kids,selected_objects=kids):bpy.ops.object.join()
    kids[0].name=e.name+"_mesh"
for o in bpy.data.objects:o.select_set(True)
out=D+"/smr_pc.glb"
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_apply=True,export_yup=True,export_image_format='JPEG',export_jpeg_quality=85)
bpy.ops.wm.save_as_mainfile(filepath=D+"/smr_pc.blend")
print("OK",os.path.getsize(out),len(bpy.data.objects))
