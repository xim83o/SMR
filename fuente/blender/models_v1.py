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
    box("psu_body",.15,.086,.14,(0,0,0),M["case"],P,bev=.0015)
    box("psu_rear",.138,.078,.001,(0,0,-.0705),M["honey"],P,faces={"-z":M["honey"]})
    cyl("psu_fanwell",.058,.002,(0,-.0425,0),M["black"],P,axis='y',seg=48)
    F=empty("psu_fan",P,(0,-.04,0))
    cyl("psu_fanhub",.016,.004,(0,0,0),M["blade"],F,axis='y',seg=24)
    for i in range(7):
        a=2*math.pi*i/7
        box(f"psu_bl{i}",.04,.0011,.016,(0,0,0),M["blade"],F,T=ry(a)@tr(.036,0,0)@rx(0)@rz(.45))
    for k,R_ in enumerate((.018,.028,.038,.048,.057)):torus(f"psu_grill{k}",R_,.0011,(0,-.0442,0),M["steel"],P,axis='y',mseg=6)
    for a in (0,math.pi/2):box(f"psu_bar{a}",.116,.0016,.0024,(0,-.0442,0),M["steel"],P,T=ry(a))
    box("psu_iec",.028,.021,.009,(.05,.0,-.0745),M["black"],P,bev=.001)
    box("psu_iec_in",.02,.013,.004,(.05,.0,-.0785),M["chip"],P)
    box("psu_switch",.009,.013,.006,(.025,.0,-.0735),M["black"],P,bev=.0008)
    for x,y in ((-.068,-.036),(.068,-.036),(-.068,.036),(.068,.036)):cyl(f"psu_sh{x}{y}",.0025,.002,(x,y,-.0705),M["chip"],P,axis='z',seg=10)
    cyl("psu_grommet",.012,.006,(.03,.028,.072),M["black"],P,axis='z',seg=20)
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
def chassis():
    K=empty("chassis")
    box("ch_bottom",.21,.006,.45,(0,.003,0),M["case"],K,bev=.001)
    box("ch_top",.21,.006,.45,(0,.457,0),M["case"],K,faces={"+y":M["meshf"]},bev=.001)
    box("ch_wall",.006,.46,.45,(-.102,.23,0),M["case"],K,bev=.001)
    box("ch_front",.21,.46,.02,(0,.23,.215),M["case"],K,faces={"+z":M["meshf"]},bev=.003)
    box("ch_front_trim",.21,.03,.021,(0,.445,.2155),M["case"],K,bev=.002)
    for k,x in enumerate((-.04,-.022)):box(f"ch_usb{k}",.012,.004,.004,(x,.445,.2265),M["black"],K)
    box("ch_usbc",.008,.003,.004,(-.006,.445,.2265),M["black"],K)
    cyl("ch_btn_ring",.015,.003,(0,.425,.2245),M["steel"],K,axis='z',seg=28)
    # trasera con hueco de E/S, rejilla del ventilador y abertura de la fuente
    rear=box("ch_rear",.21,.46,.003,(0,.23,-.2235),M["case"],K)
    cuts=[box("cut_io",.046,.165,.02,(-.068,.35,-.2235),M["black"],None),box("cut_psu",.152,.088,.02,(-.01,.05,-.2235),M["black"],None),
          box("cut_slots",.1,.16,.02,(-.015,.18,-.2235),M["black"],None),cyl("cut_fan",.055,.02,(.03,.37,-.2235),M["black"],None,axis='z',seg=40)]
    cut(rear,cuts)
    box("ch_io_shield",.043,.16,.0015,(-.068,.35,-.2262),M["steel"],K,faces={"-z":M["steel"]})
    box("ch_fan_grill",.11,.11,.001,(.03,.37,-.2242),M["honey"],K,faces={"-z":M["honey"],"+z":M["honey"]})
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
#  PLACA BASE (coordenadas de la torre)
# =====================================================================
RZ=[-.045,-.036,-.027,-.018]
def mobo():
    B=empty("mobo")
    box("mb_pcb",.002,.305,.244,(-.092,.285,-.078),M["mobo"],B,faces={"+x":M["mobo"]})
    # zócalo LGA con palanca
    box("mb_socket",.003,.05,.05,(-.0895,.36,-.11),M["steel"],B,bev=.0006)
    box("mb_socket_in",.0012,.04,.04,(-.0878,.36,-.11),M["chip"],B)
    box("mb_cpu",.0015,.0375,.0375,(-.087,.36,-.11),M["alu"],B,bev=.0004)
    cyl("mb_lever",.0009,.055,(-.0875,.36,-.0835),M["steel"],B,axis='y',seg=8)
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
for f in (ram,gpu,psu,ssd,cooler,panel,chassis,mobo,plugs):f()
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
