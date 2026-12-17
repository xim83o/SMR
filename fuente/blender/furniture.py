# SMR Tech · muebles y decoración (coords locales de cada mueble, juego: Y arriba, frente +z)
def fm(name,hexc,rough=.6,metal=0.0,emis=None):return mat(name,srgb(hexc),metal,rough,emis=emis)
WHITE=fm("f_white","#eef0f2",.45);DARK=fm("f_dark","#2a2e34",.5,.3);STEELF=fm("f_steel","#9aa3ad",.35,.85);TEAL=fm("f_teal","#14b8a6",.4,emis=srgb("2dd4bf"))
GLASSF=M["glass"];BLUEG=fm("f_bluegray","#475569",.5,.2);ORANGE=fm("f_orange","#f59e0b",.45);CARD=fm("f_cardboard","#b98a55",.85);LEDW=fm("f_ledw","#ffffff",.3,emis=srgb("ffffff"))
def keys(prefix,parent,c,nx,ny,dx,dy,sz,m,T=None):
    for i in range(nx):
        for j in range(ny):box(f"{prefix}{i}_{j}",sz,.006,sz,(c[0]+(i-(nx-1)/2)*dx,c[1],c[2]+(j-(ny-1)/2)*dy),m,parent,bev=.001)
def f_counter():
    K=empty("f_counter")
    box("fc_plinth",3.52,.08,.5,(0,.04,0),DARK,K)
    box("fc_front",2.5,.88,.03,(-.55,.52,.285),WHITE,K,bev=.004)
    box("fc_strip",2.5,.012,.006,(-.55,.13,.302),TEAL,K)
    for x in (-1.785,1.785):box(f"fc_side{x}",.03,.88,.6,(x,.52,0),WHITE,K,bev=.004)
    box("fc_back",3.54,.03,.56,(0,.1,0),WHITE,K)
    for y in (.42,.7):box(f"fc_shelf{y}",3.54,.025,.5,(0,y,-.02),WHITE,K)
    for x in (-.9,0,.9):box(f"fc_div{x}",.025,.85,.5,(x,.52,-.02),WHITE,K)
    # vitrina (expositor) a la derecha
    box("fc_vframeL",.03,.88,.03,(.7,.52,.285),DARK,K);box("fc_vframeT",1.1,.04,.03,(1.24,.94,.285),DARK,K);box("fc_vframeB",1.1,.08,.03,(1.24,.12,.285),DARK,K)
    box("fc_vglass",1.06,.74,.006,(1.24,.53,.29),GLASSF,K)
    box("fc_vled",1.04,.01,.02,(1.24,.905,.2),LEDW,K)
    box("fc_vshelf",1.04,.012,.45,(1.24,.5,.05),GLASSF,K)
    box("fc_vback",1.06,.78,.01,(1.24,.53,-.22),fm("f_vback","#1e293b",.6),K)
    # productos de exposición
    for i,(x,c) in enumerate(((.9,"#1d4ed8"),(1.1,"#dc2626"),(1.32,"#16a34a"),(1.55,"#7c3aed"))):
        box(f"fc_box{i}",.16,.2,.06,(x,.62,.0),fm(f"f_prod{i}",c,.45),K,T=rx(-.1),bev=.004)
        box(f"fc_boxl{i}",.12,.05,.001,(x,.66,.032),WHITE,K,T=rx(-.1))
    for i in range(3):
        box(f"fc_ram{i}",.133,.031,.004,(.95+i*.18,.24,.05),M["pcb_ram"],K,faces={"+z":M["pcb_ram"]},T=rx(-.2))
        box(f"fc_ramhs{i}",.13,.026,.006,(.95+i*.18,.245,.045),fm("f_hs","#111827",.4,.6),K,T=rx(-.2))
    box("fc_gpu",.28,.11,.045,(1.45,.25,.0),M["shroud"],K,T=rx(-.15),bev=.004)
    for k in range(2):cyl(f"fc_gfan{k}",.04,.004,(1.38+k*.14,.25,.024),M["blade"],K,axis='z',seg=20,T=rx(-.15))
    # caja registradora (en el lado del vendedor)
    R0=(-1.2,1.0,-.02)
    box("fc_reg_base",.38,.09,.34,(R0[0],R0[1]+.045,R0[2]),DARK,K,bev=.006)
    box("fc_reg_drawer",.34,.05,.004,(R0[0],R0[1]+.035,R0[2]-.172),BLUEG,K)
    box("fc_reg_top",.3,.035,.2,(R0[0],R0[1]+.1,R0[2]-.03),DARK,K,T=rx(.15),bev=.004)
    keys("fc_key",K,(R0[0]-.03,R0[1]+.12,R0[2]-.06),5,4,.034,.03,.022,fm("f_keys","#cbd5e1",.4))
    box("fc_reg_post",.03,.12,.03,(R0[0]+.08,R0[1]+.16,R0[2]+.08),DARK,K)
    box("fc_reg_scr",.22,.14,.02,(R0[0]+.08,R0[1]+.26,R0[2]+.08),DARK,K,T=rx(.25),bev=.004)
    box("fc_reg_scrg",.2,.12,.002,(R0[0]+.08,R0[1]+.26,R0[2]+.069),fm("f_screen","#0ea5e9",.2,emis=srgb("0c4a6e")),K,T=rx(.25))
    box("fc_reg_cust",.12,.04,.02,(R0[0]-.1,R0[1]+.19,R0[2]+.14),DARK,K)
    box("fc_reg_custg",.1,.025,.002,(R0[0]-.1,R0[1]+.19,R0[2]+.151),fm("f_vfd","#22c55e",.3,emis=srgb("16a34a")),K)
    box("fc_printer",.12,.09,.14,(R0[0]+.27,R0[1]+.045,R0[2]),DARK,K,bev=.006)
    box("fc_paper",.07,.002,.08,(R0[0]+.27,R0[1]+.095,R0[2]-.08),WHITE,K,T=rx(.6))
    # datáfono (TPV)
    T0=(-.78,1.0,.05)
    box("fc_tpv_base",.09,.03,.18,(T0[0],T0[1]+.015,T0[2]),fm("f_tpv","#111827",.4),K,bev=.006)
    box("fc_tpv_scr",.07,.002,.055,(T0[0],T0[1]+.031,T0[2]-.045),fm("f_tpvscr","#1e3a8a",.2,emis=srgb("1e40af")),K)
    keys("fc_tpvk",K,(T0[0],T0[1]+.031,T0[2]+.035),3,4,.022,.019,.014,fm("f_tpvkey","#e5e7eb",.4))
    box("fc_tpv_card",.054,.001,.04,(T0[0],T0[1]+.034,T0[2]+.11),fm("f_card","#2563eb",.3),K)
    # bolígrafo y taco de resguardos
    box("fc_pad",.15,.012,.21,(-.35,1.006,.08),WHITE,K);cyl("fc_pen",.004,.14,(-.25,1.006,.1),fm("f_pen","#1d4ed8",.4),K,axis='x',seg=8)
def f_bench():
    K=empty("f_bench")
    for x in (-1.52,1.52):
        for z in (-.33,.33):box(f"fb_leg{x}{z}",.05,.85,.05,(x,.425,z),STEELF,K,bev=.003)
    box("fb_rail",3.0,.05,.03,(0,.8,-.37),STEELF,K)
    for sx in (-1,1):
        x=sx*1.05;U=empty(f"fb_unit{sx}",K)
        box(f"fb_case{sx}",.56,.8,.66,(x,.42,-.02),DARK,U,bev=.004)
        for k,(y,h) in enumerate(((.73,.12),(.58,.14),(.4,.18),(.17,.24))):
            box(f"fb_dr{sx}{k}",.52,h-.012,.012,(x,y,.317),BLUEG,U,bev=.003)
            box(f"fb_hd{sx}{k}",.24,.014,.022,(x,y+h/2-.035,.333),STEELF,U,bev=.003)
            box(f"fb_lbl{sx}{k}",.07,.025,.002,(x-.17,y+h/2-.035,.324),WHITE,U)
        cyl(f"fb_cast{sx}",.0,.0,(x,0,0),DARK,U) if False else None
    box("fb_shelf",1.4,.03,.6,(0,.22,-.05),DARK,K)
    # cable de tierra de la alfombrilla
    cyl("fb_snap",.008,.006,(-1.03,.906,.22),STEELF,K,axis='y',seg=14)
    cable("fb_gnd",[(-1.03,.905,.22),(-1.1,.9,.3),(-1.18,.86,.39),(-1.2,.72,.38),(-1.2,.6,.33)],.0035,fm("f_gndc","#16a34a",.5),K)
    # lámpara de brazo articulado
    b=(-.95,.9,-.33);e=(-.92,1.4,-.26);h=(-.77,1.39,-.05)
    box("fb_clamp",.06,.05,.08,(b[0],b[1]-.01,b[2]-.02),DARK,K,bev=.004)
    cyl("fb_lbase",.02,.03,(b[0],b[1]+.03,b[2]),DARK,K,axis='y',seg=16)
    for o in (-.012,.012):
        cable(f"fb_arm1{o}",[(b[0]+o,b[1]+.04,b[2]),(e[0]+o,e[1],e[2])],.0045,fm("f_lamp","#e5e7eb",.35,.2),K,seg=8)
        cable(f"fb_arm2{o}",[(e[0]+o,e[1],e[2]),(h[0]+o,h[1],h[2])],.0045,fm("f_lamp","#e5e7eb",.35,.2),K,seg=8)
    cable("fb_spring",[(b[0],b[1]+.12,b[2]+.02),(e[0],e[1]-.12,e[2]+.03)],.006,STEELF,K,seg=8)
    cyl("fb_elbow",.018,.04,e,DARK,K,axis='x',seg=16)
    P=piv("fb_head",K,h,rx(.85))
    cyl("fb_shade",.035,.11,(0,0,0),fm("f_lamp","#e5e7eb",.35,.2),P,axis='z',seg=28,r2=.075)
    cyl("fb_bulb",.066,.004,(0,0,.05),LEDW,P,axis='z',seg=24)
def f_shelf():
    K=empty("f_shelf")
    for x in (-.25,.25):
        for z in (-1.2,1.2):
            box(f"fs_up{x}{z}a",.04,2.0,.004,(x,1.0,z+(.018 if z<0 else -.018)),STEELF,K,faces={"+x":M["h4"],"-x":M["h4"]})
            box(f"fs_up{x}{z}b",.004,2.0,.04,(x,1.0,z),STEELF,K)
            box(f"fs_foot{x}{z}",.06,.01,.06,(x,.005,z),DARK,K)
    for y in (.308,.768,1.228,1.688):
        for z in (-1.2,1.2):pass
        box(f"fs_lipF{y}",.004,.045,2.4,(-.275,y-.01,0),STEELF,K)
        box(f"fs_lipB{y}",.004,.045,2.4,(.275,y-.01,0),STEELF,K)
    # tirantes en cruz por detrás
    for z0,z1 in ((-1.2,0),(0,1.2)):
        L=math.hypot(z1-z0,1.9);a=math.atan2(1.9,z1-z0)
        for sg in (1,-1):box(f"fs_x{z0}{sg}",.003,.02,L,(.27,1.0,(z0+z1)/2),STEELF,K,T=rx(sg*a))
def f_phone():
    K=empty("f_phone");PH=fm("f_phone","#26292e",.45,.1);PH2=fm("f_phone2","#3a3f46",.5,.1);KEY=fm("f_key","#d8dbe0",.4)
    hull("fp_base",[(sx*.1,0,sz*.095) for sx in (1,-1) for sz in (1,-1)]+[(sx*.096,.066,-.092) for sx in (1,-1)]+[(sx*.096,.064,-.03) for sx in (1,-1)]+[(sx*.097,.027,.091) for sx in (1,-1)],PH,K,bev=.006)
    a=math.atan2(.066-.027,.121)
    fy=lambda z:.066-(z+.03)*math.tan(a)+.001
    box("fp_plate",.1,.003,.11,(.035,fy(.03),.03),PH2,K,T=rx(a),bev=.002)
    for i in range(3):
        for j in range(4):
            z=-.0+j*.021;box(f"fp_k{i}{j}",.022,.006,.015,(.012+i*.024,fy(z)+.003,z),KEY,K,T=rx(a),bev=.002)
    box("fp_lcd",.07,.003,.026,(.035,fy(-.02)+.002,-.025),fm("f_lcd","#9fd5b4",.3,emis=srgb("2f6f4a")),K,T=rx(a))
    for i in range(4):box(f"fp_fk{i}",.014,.005,.009,(-.004+i*.018*1.6-.0,fy(.082)+.003,.082) if False else (.0+i*.022,fy(.083)+.003,.083),fm("f_fkey","#4b5563",.5),K,T=rx(a),bev=.0015)
    cyl("fp_led",.004,.004,(.085,fy(-.05)+.003,-.05),fm("f_led","#ef4444",.3,emis=srgb("ef4444")),K,axis='y',seg=10)
    # cuna y auricular
    box("fp_cradle",.075,.012,.17,(-.055,.068,-.005),PH,K,bev=.004)
    H=empty("fp_hand",K,(-.055,.09,-.005))
    cable("fp_hbar",[(0,.008,-.085),(0,.016,-.04),(0,.018,0),(0,.016,.04),(0,.008,.085)],.014,PH,H,seg=10)
    for z in (-.075,.075):ellip(f"fp_cup{z}",(0,-.004,z),(.03,.016,.034),PH,H,seg=20,rings=12)
    for i in range(7):cyl(f"fp_hole{i}",.0022,.002,(-.012+(i%3)*.012,-.019,-.085+(i//3)*.01) if False else ((-.008+(i%3)*.008),.0125,-.084+(i//3)*.0095-.002),M["black"] if "black" in M else PH2,H,axis='y',seg=8)
    pts=[];import math as _m
    for i in range(60):
        t=i/59;ang=t*_m.pi*2*12
        pts.append((-.105+.006*_m.cos(ang),.075-.06*t,-.07+.006*_m.sin(ang)+.11*t))
    cable("fp_coil",[(-.055,.085,-.09),(-.09,.08,-.085)]+pts+[(-.1,.012,.06),(-.085,.01,.08)],.0022,PH,K,seg=6)
def f_strip():
    K=empty("f_strip");WH=fm("f_stripw","#f4f5f6",.38);GR=fm("f_sockg","#d1d5db",.5);DK=fm("f_sockd","#3f3f46",.6)
    body=hull("st_body",[(sx*.175,y,sz*.034) for sx in (1,-1) for sz in (1,-1) for y in (0,.04)],WH,K,bev=.008)
    cut(body,[cyl(f"st_cut{i}",.0205,.02,(-.115+i*.066,.04,0),WH,K,axis='y',seg=28) for i in range(4)])
    for i in range(4):
        x=-.115+i*.066
        tor(f"st_rim{i}",(x,.041,0),.0225,.0035,GR,K,axis='y',seg=28)
        cyl(f"st_well{i}",.0205,.004,(x,.031,0),fm("f_sockin","#b8bdc4",.6),K,axis='y',seg=28)
        for sx in (-1,1):cyl(f"st_hole{i}{sx}",.0028,.003,(x+sx*.0095,.0325,0),DK,K,axis='y',seg=10)
        for sz in (-1,1):box(f"st_earth{i}{sz}",.007,.008,.0025,(x,.037,sz*.0192),STEELF,K)
    box("st_swbox",.036,.006,.03,(.152,.042,0),DK,K,bev=.002)
    P=piv("st_rock",K,(.152,.045,0),Matrix())
    box("st_rocker",.03,.012,.024,(0,.004,0),fm("f_rocker","#dc2626",.35,emis=srgb("b91c1c")),P,bev=.003)
def f_plant():
    K=empty("f_plant")
    cyl("fp_pot",.16,.34,(0,.17,0),fm("f_pot","#f1f5f9",.35),K,axis='y',seg=32,r2=.19)
    cyl("fp_rim",.195,.03,(0,.34,0),fm("f_pot","#f1f5f9",.35),K,axis='y',seg=32)
    cyl("fp_soil",.175,.01,(0,.33,0),fm("f_soil","#3f2a1d",.95),K,axis='y',seg=24)
    lm=fm("f_leaf","#2f6b3a",.55);le=fm("f_leafedge","#9fb84a",.6)
    import random;rnd=random.Random(7)
    for i in range(16):
        a=i*2.4+rnd.random()*.3;r=.02+rnd.random()*.09;hgt=.45+rnd.random()*.5;w=.035+rnd.random()*.02;tilt=.08+rnd.random()*.25
        bx,bz=math.cos(a)*r,math.sin(a)*r;dx,dz=math.cos(a),math.sin(a)
        rows=[]
        for k in range(9):
            t=k/8;ww=w*math.sin(math.pi*min(1,t*1.15+.05))*(1-.15*t)
            cx=bx+dx*tilt*hgt*t*t;cz=bz+dz*tilt*hgt*t*t;cy=.33+hgt*t
            px,pz=-dz,dx
            rows.append([(cx+px*u*ww,cy,cz+pz*u*ww) for u in (-1,-.5,0,.5,1)])
        # nervio central un poco adelantado para que no sea plana
        for row in rows:row[2]=(row[2][0]+dx*.006,row[2][1],row[2][2]+dz*.006)
        sheet(f"fp_leaf{i}",rows,.002,lm if i%3 else le,K)
def f_plant2():
    K=empty("f_plant2")
    cyl("fq_pot",.13,.26,(0,.13,0),fm("f_terracota","#b45f3c",.8),K,axis='y',seg=28,r2=.15)
    cyl("fq_soil",.14,.01,(0,.255,0),fm("f_soil","#3f2a1d",.95),K,axis='y',seg=24)
    cable("fq_trunk",[(0,.25,0),(.01,.6,.0),(-.02,.95,.02),(.0,1.15,0)],.018,fm("f_bark","#6b4f3a",.85),K)
    lm=fm("f_leaf2","#3f7d3a",.5)
    import random;rnd=random.Random(3)
    for i in range(70):
        a=rnd.random()*6.28;r=.08+rnd.random()*.2;y=.8+rnd.random()*.55
        c=(math.cos(a)*r,y,math.sin(a)*r);yaw=rnd.random()*6.28;pit=-.3-rnd.random()*.8
        def sh(x,yy,z,yaw=yaw,pit=pit):
            x,yy,z=x*.045,yy*.004,z*.022
            yy,x=yy*math.cos(pit)-x*math.sin(pit),yy*math.sin(pit)+x*math.cos(pit)
            return (x*math.cos(yaw)-z*math.sin(yaw),yy,x*math.sin(yaw)+z*math.cos(yaw))
        ellip(f"fq_l{i}",c,(1,1,1),lm,K,seg=10,rings=6,shape=sh)
def f_bin():
    K=empty("f_bin")
    cyl("fx_body",.15,.42,(0,.21,0),fm("f_bin","#374151",.45,.5),K,axis='y',seg=28,r2=.17)
    cyl("fx_rim",.172,.02,(0,.42,0),fm("f_binrim","#1f2937",.4,.5),K,axis='y',seg=28)
    cyl("fx_bag",.162,.03,(0,.415,0),fm("f_bag","#111111",.7),K,axis='y',seg=28)
    cyl("fx_in",.158,.005,(0,.35,0),fm("f_bag","#111111",.7),K,axis='y',seg=28)
def f_chair():
    K=empty("f_chair")
    pad=fm("f_pad","#1f2937",.8);fr=STEELF
    box("fh_seat",.46,.07,.44,(0,.45,0),pad,K,bev=.02)
    box("fh_back",.46,.42,.06,(0,.78,-.22),pad,K,T=rx(-.12),bev=.02)
    for x in (-.21,.21):
        cable(f"fh_frame{x}",[(x,.0,.22),(x,.42,.2),(x,.42,-.2),(x,.0,-.22)],.012,fr,K)
        cable(f"fh_bk{x}",[(x,.42,-.2),(x,.98,-.27)],.011,fr,K)
        cable(f"fh_arm{x}",[(x,.42,.12),(x*1.05,.64,.12),(x*1.05,.64,-.18),(x,.62,-.23)],.01,fr,K)
for f in (f_counter,f_bench,f_shelf,f_plant,f_plant2,f_bin,f_chair,f_phone,f_strip):f()
