# Texturas de CPU, zócalo y fuente
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import random, math, os
D=os.path.dirname(os.path.abspath(__file__))+"/tex/"
random.seed(11)
F=lambda s,b=False:ImageFont.truetype("/usr/share/fonts/truetype/crosextra/Carlito-%s.ttf"%("Bold" if b else "Regular"),s)
def save(im,n):im.save(D+n+".png");print(n,im.size)
# IHS niquelado con texto grabado (derecha = -z, arriba = +y)
W=512;im=Image.new("RGB",(W,W),(196,200,206));d=ImageDraw.Draw(im)
for y in range(W):
    v=196+int(6*math.sin(y*.9)+random.randint(-4,4));d.line([(0,y),(W,y)],fill=(v,v+3,v+9))
im=im.filter(ImageFilter.GaussianBlur(1.2));d=ImageDraw.Draw(im)
ink=(120,124,132)
d.text((40,70),"SMR",font=F(64,True),fill=ink);d.text((40,150),"CORE™ i5-10400",font=F(46,True),fill=ink)
d.text((40,215),"SRH3C  2.90GHZ",font=F(40),fill=ink);d.text((40,270),"X038K712",font=F(40),fill=ink)
d.text((40,330),"e4",font=F(34),fill=ink);d.text((40,400),"© '19",font=F(30),fill=ink)
for i in range(12):
    for j in range(12):
        if random.random()<.5:d.rectangle([380+i*8,330+j*8,386+i*8,336+j*8],fill=ink)
d.rectangle([378,328,476,426],outline=ink,width=2)
save(im,"cpu_ihs")
# sustrato verde (cara superior): triángulo dorado y componentes en los bordes
W=512;im=Image.new("RGB",(W,W),(32,96,60));d=ImageDraw.Draw(im)
for i in range(90):
    x=random.randint(0,W);y=random.randint(0,W);d.line([(x,y),(x+random.randint(-40,40),y)],fill=(40,110,70),width=2)
d.polygon([(10,W-10),(70,W-10),(10,W-70)],fill=(214,172,74))
for i in range(26):
    x=random.choice([random.randint(20,60),random.randint(W-60,W-20)]);y=random.randint(20,W-20)
    d.rectangle([x,y,x+10,y+5],fill=(150,120,70));d.rectangle([x+2,y,x+8,y+5],fill=(60,50,40))
save(im,"cpu_sub")
# contactos (cara inferior): matriz de pads dorados
W=512;im=Image.new("RGB",(W,W),(30,90,56));d=ImageDraw.Draw(im)
for i in range(40):
    for j in range(40):
        x=12+i*12.3;y=12+j*12.3
        if 15<i<24 and 15<j<24:continue
        d.ellipse([x-3.5,y-3.5,x+3.5,y+3.5],fill=(220,178,80))
d.polygon([(W-6,W-6),(W-50,W-6),(W-6,W-50)],fill=(214,172,74))
save(im,"cpu_lands")
# campo de pines del zócalo LGA
W=512;im=Image.new("RGB",(W,W),(24,24,26));d=ImageDraw.Draw(im)
for i in range(46):
    for j in range(46):
        x=8+i*10.9;y=8+j*10.9
        if 18<i<27 and 18<j<27:continue
        d.ellipse([x-2.2,y-2.2,x+2.2,y+2.2],fill=(205,165,80))
d.rectangle([200,200,312,312],fill=(34,34,38))
save(im,"sock_pins")
# pegatina de advertencia de la fuente
im=Image.new("RGB",(512,300),(245,214,40));d=ImageDraw.Draw(im)
d.rectangle([6,6,505,293],outline=(20,20,20),width=6)
d.polygon([(60,200),(130,70),(200,200)],fill=(20,20,20));d.polygon([(78,188),(130,92),(182,188)],fill=(245,214,40))
d.text((130,165),"!",font=F(80,True),fill=(20,20,20),anchor="mm")
d.text((230,60),"WARNING",font=F(54,True),fill=(20,20,20));d.text((230,125),"ALTA TENSIÓN",font=F(38,True),fill=(20,20,20))
d.text((230,175),"NO ABRIR",font=F(38,True),fill=(20,20,20));d.text((230,225),"No user serviceable parts",font=F(26),fill=(20,20,20))
save(im,"psu_warn")
# logotipo grabado en el lateral de la fuente
im=Image.new("RGB",(1024,512),(28,31,36));d=ImageDraw.Draw(im)
d.text((512,220),"SMR POWER",font=F(150,True),fill=(52,57,64),anchor="mm");d.text((512,350),"80 PLUS BRONZE",font=F(60,True),fill=(150,110,60),anchor="mm")
save(im,"psu_logo")
# rejilla del ventilador: etiqueta central
im=Image.new("RGB",(256,256),(16,17,19));d=ImageDraw.Draw(im)
d.ellipse([4,4,252,252],fill=(30,32,36));d.text((128,110),"SMR",font=F(54,True),fill=(245,158,11),anchor="mm");d.text((128,160),"12V 0.30A",font=F(26),fill=(200,200,200),anchor="mm")
save(im,"psufanhub")
