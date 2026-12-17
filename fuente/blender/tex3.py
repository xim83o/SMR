from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os
D=os.path.dirname(os.path.abspath(__file__))+"/tex/"
F=lambda s,b=False:ImageFont.truetype("/usr/share/fonts/truetype/crosextra/Carlito-%s.ttf"%("Bold" if b else "Regular"),s)
def save(im,n):im.save(D+n+".png");print(n,im.size)
# ranuras verticales de ventilación (frontal oficina)
im=Image.new("RGB",(128,1024),(22,24,27));d=ImageDraw.Draw(im)
for x in range(10,128,22):
    for y0 in range(20,1004,140):d.rounded_rectangle([x,y0,x+9,y0+120],4,fill=(6,6,7))
save(im,"slots")
# logotipo plateado
im=Image.new("RGB",(512,128),(26,28,31));d=ImageDraw.Draw(im)
d.text((256,64),"SMR  WORKSTATION",font=F(56,True),fill=(170,175,182),anchor="mm");save(im,"logo_office")
im=Image.new("RGB",(512,128),(232,223,198));d=ImageDraw.Draw(im)
d.text((256,64),"SMR  PC 2006",font=F(60,True),fill=(120,110,90),anchor="mm");save(im,"logo_retro")
# bandeja de DVD
im=Image.new("RGB",(1024,256),(226,217,192));d=ImageDraw.Draw(im)
d.line([(20,150),(1004,150)],fill=(190,180,155),width=3)
d.text((80,80),"DVD-RW",font=F(56,True),fill=(110,100,80));d.text((80,170),"MULTI RECORDER",font=F(34),fill=(130,120,100))
d.ellipse([860,170,890,200],fill=(60,170,70));save(im,"dvd")
