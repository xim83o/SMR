# Texturas procedurales para los modelos (PIL)
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, math, os
D=os.path.dirname(os.path.abspath(__file__))+"/tex/"
random.seed(7)
F=lambda s,b=False:ImageFont.truetype("/usr/share/fonts/truetype/crosextra/Carlito-%s.ttf"%("Bold" if b else "Regular"),s)
def save(im,n):im.save(D+n+".png");print(n,im.size)
# PCB verde de la RAM
im=Image.new("RGB",(1024,256),(22,92,52));d=ImageDraw.Draw(im)
for i in range(260):
    x=random.randint(0,1024);y=random.randint(0,256);pts=[(x,y)]
    for k in range(3):
        x+=random.choice([-1,1])*random.randint(10,60) if k%2==0 else 0;y+=random.choice([-1,1])*random.randint(5,30) if k%2 else 0;pts.append((x,y))
    d.line(pts,fill=(34,118,68),width=2)
for i in range(300):
    x=random.randint(0,1024);y=random.randint(0,256);d.ellipse([x-2,y-2,x+2,y+2],fill=(190,170,90))
save(im,"pcb_ram")
# contactos dorados (pines)
im=Image.new("RGB",(1024,32),(22,92,52));d=ImageDraw.Draw(im)
for x in range(0,1024,7):d.rectangle([x,2,x+4,31],fill=(212,170,80))
save(im,"pins")
# PCB oscuro de la gráfica
im=Image.new("RGB",(512,256),(18,28,24));d=ImageDraw.Draw(im)
for i in range(150):
    x=random.randint(0,512);y=random.randint(0,256);d.line([(x,y),(x+random.randint(-60,60),y)],fill=(30,48,40),width=2)
save(im,"pcb_dark")
# placa base (cara visible) 820x1024 = z(0.244) x y(0.305)
W,H=820,1024;im=Image.new("RGB",(W,H),(20,22,26));d=ImageDraw.Draw(im)
for i in range(700):
    x=random.randint(0,W);y=random.randint(0,H);pts=[(x,y)]
    for k in range(4):
        if k%2==0:x+=random.choice([-1,1])*random.randint(15,90)
        else:y+=random.choice([-1,1])*random.randint(15,90)
        pts.append((x,y))
    d.line(pts,fill=(36,40,46),width=2)
for i in range(500):
    x=random.randint(0,W);y=random.randint(0,H);d.ellipse([x-2,y-2,x+2,y+2],fill=(120,110,80))
d.rectangle([4,4,W-5,H-5],outline=(70,74,80),width=3)
for i in range(9):  # agujeros de los tornillos
    x,y=[(20,20),(W-20,20),(20,H-20),(W-20,H-20),(20,H//2),(W-20,H//2),(W//2,20),(W//2,H-20),(W//2,H//2)][i];d.ellipse([x-14,y-14,x+14,y+14],fill=(170,150,90));d.ellipse([x-7,y-7,x+7,y+7],fill=(10,10,10))
f=F(22,True);g=(150,156,165)
save(im,"mobo")
# serigrafías: se dibujan sobre la textura según posiciones (se completan en el script de Blender si hace falta)
# metal cepillado
im=Image.new("L",(256,256),150)
px=im.load()
for y in range(256):
    base=random.randint(-18,18)
    for x in range(256):px[x,y]=max(0,min(255,150+base+random.randint(-8,8)))
im=im.filter(ImageFilter.GaussianBlur(0.6)).convert("RGB");save(im,"brushed")
# panal (honeycomb) para rejillas
im=Image.new("RGB",(256,256),(40,42,46));d=ImageDraw.Draw(im);r=10
for row in range(-1,16):
    for col in range(-1,16):
        cx=col*r*1.8+(row%2)*r*0.9;cy=row*r*1.56
        d.regular_polygon((cx,cy,r*0.78),6,fill=(6,6,8))
save(im,"honey")
# malla frontal (puntos)
im=Image.new("RGB",(256,256),(30,32,36));d=ImageDraw.Draw(im)
for y in range(0,256,8):
    for x in range((y//8)%2*4,256,8):d.ellipse([x-2.6,y-2.6,x+2.6,y+2.6],fill=(4,4,5))
save(im,"meshdots")
# etiqueta SSD
im=Image.new("RGB",(512,360),(22,24,30));d=ImageDraw.Draw(im)
d.rectangle([0,0,511,70],fill=(200,40,50));d.text((24,12),"SSD",font=F(48,True),fill=(255,255,255))
d.text((24,100),"500 GB",font=F(64,True),fill=(230,230,235));d.text((24,190),"SATA III · 6 Gb/s · 2.5\"",font=F(32),fill=(170,175,185))
d.text((24,250),"S/N 2026-SMR-0417",font=F(26),fill=(120,125,135))
save(im,"ssdlabel")
# pegatina del ventilador
im=Image.new("RGB",(256,256),(14,14,16));d=ImageDraw.Draw(im)
d.ellipse([8,8,248,248],fill=(28,28,32));d.text((128,110),"SMR",font=F(70,True),fill=(245,158,11),anchor="mm");d.text((128,170),"12V 0.25A",font=F(24),fill=(160,160,170),anchor="mm")
save(im,"fanhub")
# cara de los conectores (agujeros) 
for n,cols,rows in [("holes24",12,2),("holes8",4,2),("holes4",4,1)]:
    im=Image.new("RGB",(cols*32,rows*32),(16,16,18));d=ImageDraw.Draw(im)
    for c in range(cols):
        for r_ in range(rows):d.rectangle([c*32+6,r_*32+6,c*32+26,r_*32+26],fill=(2,2,2));d.rectangle([c*32+12,r_*32+12,c*32+20,r_*32+20],fill=(150,130,80))
    save(im,n)
# carcasa de la placa: disipador VRM con logo
im=Image.new("RGB",(256,128),(60,64,70));d=ImageDraw.Draw(im)
for x in range(0,256,10):d.rectangle([x,0,x+4,128],fill=(40,43,48))
d.text((128,64),"SMR",font=F(48,True),fill=(245,158,11),anchor="mm");save(im,"chipset")
