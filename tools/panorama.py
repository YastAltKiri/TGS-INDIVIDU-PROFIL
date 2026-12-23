# membuat images/perjalanan/*.svg (jendela kereta di section Perjalanan): python tools/panorama.py
# 3 lapisan: jauh, tengah, dekat. 1 pemandangan = 600 satuan, tinggi 800
import random,math,os
random.seed(7)
def mix(a,b,t):
    A=[int(a[i:i+2],16) for i in(1,3,5)];B=[int(b[i:i+2],16) for i in(1,3,5)]
    return "#"+"".join(f"{round(x+(y-x)*t):02x}" for x,y in zip(A,B))
def ramp(stops,t):
    t=max(0,min(1,t))
    for (p,c),(q,d) in zip(stops,stops[1:]):
        if t<=q: return mix(c,d,(t-p)/(q-p))
    return stops[-1][1]
FAR=[(0,"#cdb9f7"),(.45,"#a78fe6"),(.75,"#5d46a0"),(1,"#33265c")]
MID=[(0,"#8a6fd0"),(.45,"#6a4fb0"),(.75,"#432f7c"),(1,"#2a1f4c")]
DET=[(0,"#fff3da"),(.5,"#e9dafc"),(1,"#beadfa")]
NEAR="#1b1428"
o=[]
def add(s): o.append(s)
def rect(x,y,w,h,c,r=0): add(f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{c}"'+(f' rx="{r}"' if r else "")+'/>')
def path(d,c,extra=""): add(f'<path d="{d}" fill="{c}"{extra}/>')
def line(d,c,w,extra=""): add(f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}"{extra}/>')
def circ(x,y,r,c): add(f'<circle cx="{x:g}" cy="{y:g}" r="{r:g}" fill="{c}"/>')
def save(n,w):
    global o
    s=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 800" width="{w}" height="800">'+"".join(o)+"</svg>"
    os.makedirs("images/perjalanan",exist_ok=True); open(f"images/perjalanan/{n}.svg","w",encoding="utf8").write(s); print(n,len(s)); o=[]
def windows(x,y,w,h,c,p=.5,s=9,gx=20,gy=24):
    for j in range(int((h-14)//gy)):
        for i in range(int((w-8)//gx)):
            if random.random()<p: rect(round(x+8+i*gx+(gx-s)/2-4),round(y+14+j*gy),s,s+3,c,1)

# ---------- JAUH (lebar 1900): matahari, awan, bukit, siluet kota, bintang, bulan ----------
W=1900
circ(330,215,62,"#fffaf0"); circ(330,215,92,"#fffaf055")
def cloud(x,y,k,c):
    path(f"M{x} {y}h{150*k:g}a{22*k:g} {22*k:g} 0 0 0 -{18*k:g} -{40*k:g}a{38*k:g} {38*k:g} 0 0 0 -{66*k:g} -{18*k:g}a{30*k:g} {30*k:g} 0 0 0 -{52*k:g} {24*k:g}a{20*k:g} {20*k:g} 0 0 0 -{14*k:g} {34*k:g}Z",c)
cloud(80,170,1,"#ffffffcc"); cloud(470,120,.8,"#ffffffaa"); cloud(640,250,1.15,"#ffffff88"); cloud(930,150,.9,"#ffffff44"); cloud(1130,260,.7,"#ffffff2a")
for _ in range(60):
    x=random.uniform(1180,W); y=random.uniform(25,400); a=min(1,(x-1150)/350)
    circ(round(x),round(y),random.choice([1.6,2.2,3]),"#fff3da"+f"{round(255*a*random.uniform(.5,1)):02x}")
path("M1712 140a62 62 0 1 0 58 88a50 50 0 1 1 -58 -88Z","#fff3da")
def hills(y,amp,c0,span,steps=60):
    pts=[(i*W/steps, y-amp*(.5+.5*math.sin(i*.47+y))*(.6+.4*math.sin(i*.21))*max(0,1-i/steps/span)) for i in range(steps+1)]
    add(f'<path fill="url(#g{c0})" d="M0 800L'+"L".join(f"{a:.0f} {b:.0f}" for a,b in pts)+f'L{W} 800Z"/>')
def grad(id,ramp_):
    add(f'<linearGradient id="{id}" gradientUnits="userSpaceOnUse" x1="0" x2="{W}" y1="0" y2="0">'+"".join(f'<stop offset="{p}" stop-color="{c}"/>' for p,c in ramp_)+'</linearGradient>')
grad("ga",[(p,mix(c,"#ffffff",.3 if p<.6 else 0)) for p,c in FAR]); grad("gb",FAR)
hills(560,190,"a",.72)
x=900
while x<W: # siluet kota makin rapat & tinggi
    t=(x-900)/(W-900); w=random.randint(34,62); h=random.randint(70,130)+t*random.randint(120,250)
    c=ramp(FAR,x/W); rect(x,640-h,w,h+160,c,2)
    if random.random()<.35: rect(x+w/2-2,640-h-34,4,36,c)
    if t>.25: windows(x,640-h,w,h,ramp([(0,"#dfccfb"),(1,"#fff3da")],t)+"99",.22+.2*t,5,13,17)
    x+=w+random.randint(-6,10)
hills(610,110,"b",.62)
save("jauh",W)

# ---------- TENGAH (lebar 3000): 5 pemandangan ----------
W=3000; G=640
def m(x,l=0): 
    c=ramp(MID,x/W); return mix(c,"#ffffff",l) if l>=0 else mix(c,"#0b0b0d",-l)
def palm(x,y,k=1):
    c=m(x,-.25); line(f"M{x} {y}q{10*k:g} {-70*k:g} {4*k:g} {-130*k:g}",c,9*k)
    tx,ty=x+4*k,y-130*k
    for dx,dy in((-62,18),(-50,-22),(-8,-46),(44,-28),(62,14),(30,34),(-32,36)):
        path(f"M{tx:g} {ty:g}q{dx*k*.5:g} {dy*k*.5-20*k:g} {dx*k:g} {dy*k:g}q{-dx*k*.45:g} {-dy*k*.3-4*k:g} {-dx*k:g} {-dy*k:g}Z",c)
def tree(x,y,k=1,l=-.18):
    c=m(x,l); rect(x-4*k,y-60*k,8*k,60*k,m(x,-.4)); circ(x,y-84*k,36*k,c); circ(x-26*k,y-62*k,26*k,c); circ(x+26*k,y-64*k,27*k,c)
def car(x,y,c,k=1,lamp=True):
    path(f"M{x} {y}v{-20*k:g}q0 {-6*k:g} {8*k:g} {-7*k:g}l{14*k:g} {-19*k:g}h{42*k:g}l{16*k:g} {19*k:g}q{16*k:g} 0 {16*k:g} {10*k:g}v{17*k:g}Z",c)
    path(f"M{x+27*k:g} {y-29*k:g}l{8*k:g} {-12*k:g}h{11*k:g}v{12*k:g}ZM{x+50*k:g} {y-29*k:g}v{-12*k:g}h{12*k:g}l{9*k:g} {12*k:g}Z","#fff3da")
    for wx in(20,74): circ(x+wx*k,y,9*k,NEAR); circ(x+wx*k,y,3.5*k,"#beadfa")
    if lamp: circ(x+93*k,y-13*k,3.5*k,"#fff3da"); rect(x,y-17*k,4*k,7*k,"#ff9fb2")
def angkot(x,y,c,k=1):
    path(f"M{x} {y}v{-50*k:g}q0 {-10*k:g} {10*k:g} {-10*k:g}h{82*k:g}q{8*k:g} 0 {12*k:g} {10*k:g}l{10*k:g} {24*k:g}q{4*k:g} {2*k:g} {4*k:g} {8*k:g}v{18*k:g}Z",c)
    rect(x,y-24*k,118*k,6*k,"#fff3da")
    for i in range(3): rect(x+8*k+i*25*k,y-51*k,20*k,18*k,"#fff3da",2)
    path(f"M{x+85*k:g} {y-33*k:g}v{-18*k:g}h{12*k:g}l{8*k:g} {18*k:g}Z","#fff3da")
    for wx in(24,92): circ(x+wx*k,y,10*k,NEAR); circ(x+wx*k,y,4*k,"#beadfa")
def motor(x,y,c,k=1):
    for wx in(0,38): add(f'<circle cx="{x+wx*k:g}" cy="{y}" r="{8*k:g}" fill="none" stroke="{NEAR}" stroke-width="{4*k:g}"/>')
    path(f"M{x-2*k:g} {y-10*k:g}h{26*k:g}l{8*k:g} {-14*k:g}h{6*k:g}l{4*k:g} {20*k:g}l{-10*k:g} {4*k:g}h{-28*k:g}Z",c)
    path(f"M{x+8*k:g} {y-12*k:g}l{2*k:g} {-22*k:g}q{4*k:g} {-8*k:g} {12*k:g} {-4*k:g}l{12*k:g} {12*k:g}l{-3*k:g} {4*k:g}l{-11*k:g} {-6*k:g}l{-1*k:g} {14*k:g}Z",NEAR); circ(x+18*k,y-46*k,8*k,c)

# daratan & air: air di pemandangan 1 (sungai) dan antara 2-3 (laut)
def water(x0,x1,y):
    rect(x0,y,x1-x0,800-y,ramp([(0,"#b9a2f2"),(.5,"#8d74d3"),(1,"#4a3785")],x0/W))
    for _ in range(int((x1-x0)/26)):
        a=random.uniform(x0+10,x1-60); b=random.uniform(y+14,y+110); line(f"M{a:.0f} {b:.0f}h{random.randint(18,56)}","#fff3da88",3,' stroke-linecap="round"')
# 1. Samarinda: sungai Mahakam, jembatan rangka, masjid, perahu
for x,h,w in((0,60,70),(74,84,46),(430,70,60),(494,50,80),(560,88,50)): path(f"M{x} {G}v{-h}l{w/2} -26l{w/2} 26v{h}Z",m(x,.18)); windows(x,G-h,w,h,"#fff3dabb",.6,9)
c=m(260,.05) # masjid
path(f"M176 {G}v-92h168v92Z",c); path(f"M204 {G-92}c-10 -46 22 -70 56 -92c34 22 66 46 56 92Z",m(260,.28)); line(f"M260 {G-184}v-26","#fff3da",4); circ(260,G-214,6,"#fff3da")
for x in(150,358): rect(x-7,G-190,14,190,c); path(f"M{x-11} {G-190}h22l-11 -40Z",m(260,.28)); rect(x-12,G-150,24,7,"#fff3da")
for x in(190,222,254,286,318): path(f"M{x} {G}v-40a10 10 0 0 1 20 0v40Z" if x!=254 else f"M250 {G}v-52a14 14 0 0 1 28 0v52Z","#fff3dacc")
water(0,640,G); 
b=m(300,-.3) # jembatan
rect(-10,G+44,680,12,b)
for i in range(6):
    x0=-10+i*113; line(f"M{x0} {G+44}l28 -46h57l28 46M{x0+28} {G-2}l28 46l29 -46M{x0+57} {G+44}",b,6,' stroke-linejoin="round"')
for x in(100,326,552): rect(x-9,G+56,18,60,b); 
car(150,G+42,"#fff3da",.55,False); motor(430,G+38,"#5b3f9e",.6)
path(f"M352 {G+104}q60 24 128 0l14 -12q-76 14 -154 -2Z","#2b2140"); path(f"M384 {G+94}v-24h52l10 24Z","#5b3f9e"); rect(392,G+75,34,9,"#fff3da",2)
# 2. sekolah kejuruan: gedung bertingkat, bendera, lapangan
rect(640,G,760,160,m(900,-.12)); palm(672,G+6,1.05); palm(1172,G+8,.9)
c=m(900,.22); rect(740,G-150,340,150,c); path(f"M724 {G-150}h372l-26 -40h-320Z",m(900,-.15)); rect(864,G-200,92,200,m(900,.36)); path(f"M852 {G-200}h116l-58 -44Z",m(900,-.15))
for y in(G-130,G-66):
    for x in(756,790,824,972,1006,1040): rect(x,y,24,34,"#fff3da",2); line(f"M{x+12} {y}v34",m(900,.1),3)
    rect(740,y+44,124,5,m(900,-.05)); rect(956,y+44,124,5,m(900,-.05))
circ(910,G-168,17,"#fff3da"); line(f"M910 {G-179}v11h8",m(900,-.3),3); path(f"M890 {G}v-56a20 20 0 0 1 40 0v56Z",NEAR)
line(f"M1118 {G+20}v-226","#fff3da",5); path(f"M1120 {G-204}q22 -10 44 0t40 0v26q-20 8 -40 0t-44 0Z","#ff9fb2"); path(f"M1120 {G-178}q22 -8 44 0t40 0v24q-20 8 -40 0t-44 0Z","#fff")
for x,cc in((770,"#5b3f9e"),(806,"#2b2140"),(842,"#5b3f9e"),(1010,"#2b2140"),(1046,"#5b3f9e")): # siswa
    path(f"M{x-11} {G+44}v-26q0 -14 11 -14t11 14v26Z","#fff"); rect(x-9,G+42,18,24,cc); circ(x,G-6,10,NEAR); rect(x-15,G+18,7,18,cc,2)
tree(1236,G+6,.9)
# laut + pesawat
water(1290,1560,G+8); path(f"M1390 {G+58}h118l-18 32h-82Z","#fff3da"); rect(1412,G+34,66,24,"#5b3f9e",3); rect(1440,G+10,16,26,"#ff9fb2",2)
for x in(1420,1438,1456): circ(x,G+46,4,"#fff3da")
path("M1352 236l150 -26q26 -4 30 8q-4 12 -28 16l-52 9l-58 58l-20 4l30 -54l-46 8l-20 20l-14 2l10 -30l-18 -18Z","#fff3da"); 
for i in range(5): circ(1428+i*17,232-i*3,3,"#5b3f9e")
line("M1330 258q-90 26 -190 34","#ffffff77",5,' stroke-dasharray="2 14" stroke-linecap="round"')
# tepi landai antara daratan & air
path(f"M600 800L646 {G}V800Z",m(900,-.12)); path(f"M1286 {G}l70 160h-70Z",m(900,-.12)); path(f"M1500 800L1546 {G}V800Z",m(1500,-.15))
# 3. kampus: gedung berpilar, pohon, mahasiswa
rect(1540,G,700,160,m(1500,-.15)); tree(1580,G+8,1.15); tree(1668,G+6,.8)
X=1500+0
c=m(1800,.25); x0=1690
rect(x0,G-170,330,170,c); path(f"M{x0-14} {G-170}h358l-179 -70Z",m(1800,.4)); circ(x0+165,G-196,15,"#fff3da")
rect(x0,G-170,330,16,m(1800,-.1))
for i in range(6): rect(x0+14+i*56,G-154,22,140,"#fff3da",3)
for i in range(5): rect(x0+42+i*56,G-120,22,40,m(1800,-.3),2); rect(x0+42+i*56,G-66,22,52,m(1800,-.3),2)
rect(x0-16,G-14,362,14,m(1800,.45)); rect(x0-30,G,390,12,m(1800,.3))
tree(2070,G+8,1.05); 
for x,cc in((1730,"#beadfa"),(1770,"#fff3da"),(1950,"#ff9fb2")): path(f"M{x-12} {G+70}v-34q0 -16 12 -16t12 16v34Z",cc); rect(x-9,G+68,7,20,NEAR); rect(x+2,G+68,7,20,NEAR); circ(x,G+8,11,NEAR); rect(x-19,G+30,8,24,NEAR,3)
# 4. Jakarta: Monas, gedung, jalan layang, macet
def tower(x,h,w,l,top=0,p=.5):
    c=m(x,l); rect(x,G-h,w,h+10,c,3); windows(x,G-h,w,h,"#fff3dacc",p)
    if top==1: path(f"M{x} {G-h+1}l{w} 0l0 -40Z",c)
    if top==2: rect(x+w/2-3,G-h-60,6,62,c); circ(x+w/2,G-h-62,4,"#ff9fb2")
rect(2130,G,870,160,m(2300,-.35))
for a in((2120,250,72,.1),(2196,330,64,.02,2),(2410,300,70,.05,1),(2484,220,60,.14),(2546,380,74,0,2)): tower(*a)
path(f"M2300 {G}l14 -300h32l14 300Z","#fff3da"); path(f"M2276 {G-300}h108l-20 26h-68Z","#fff3da"); path("M2330 262c-24 18 -26 40 -14 58h28c14 -20 6 -36 -14 -58Z","#ffc46b"); path(f"M2262 {G}h136l-18 -44h-100Z","#e9dafc")
rect(2120,G+16,560,14,m(2400,.16)); 
for x in(2160,2300,2440,2580): path(f"M{x-24} {G+30}h48l-12 16h-24ZM{x-9} {G+46}h18v60h-18Z",m(2400,.06))
for x,cc in((2140,"#beadfa"),(2215,"#fff3da"),(2292,"#8a6fd0"),(2370,"#ff9fb2"),(2448,"#beadfa"),(2526,"#fff3da"),(2600,"#8a6fd0")): car(x,G+13,cc,.62)
y=G+104; 
for x,f,cc in((2130,car,"#ff9fb2"),(2246,angkot,"#5b8fd6"),(2384,motor,"#fff3da"),(2440,car,"#fff3da"),(2552,motor,"#ff9fb2")): f(x,y,cc,.92)
# 5. malam: gedung lab, kucing mengajar di depan papan tulis
tower(2640,190,46,.06); tower(2945,300,60,.02,2)
c=m(2800,.1); rect(2676,G-316,256,336,c,6); rect(2666,G-326,276,14,m(2800,.25),4)
rect(2692,G-292,224,206,"#fff3da",5)
rect(2716,G-272,128,84,"#2b2140",4); line(f"M2748 {G-246}l-14 15l14 15M2812 {G-246}l14 15l-14 15M2788 {G-252}l-14 42","#beadfa",6,' stroke-linecap="round" stroke-linejoin="round"')
# kucing pengajar
k="#0b0b0d"; path(f"M2852 {G-86}q-4 -62 24 -64q28 2 24 64Z",k); circ(2876,G-164,25,k); path(f"M2853 {G-172}l1 -32l20 14ZM2899 {G-172}l-1 -32l-20 14Z",k)
circ(2867,G-166,6,"#79c2ff"); circ(2885,G-166,6,"#8fe3a0"); circ(2868,G-165,3,k); circ(2886,G-165,3,k); path(f"M2873 {G-156}h6l-3 3Z","#fff3da")
line(f"M2860 {G-132}q-14 -14 -18 -32",k,10,' stroke-linecap="round"'); circ(2842,G-166,5.5,"#fff"); line(f"M2842 {G-168}l-14 -26","#5b3f9e",4,' stroke-linecap="round"'); 
for x in(2708,2758,2808): # kepala murid & laptop
    rect(x-4,G-116,40,26,"#5b3f9e",3); circ(x+16,G-104,12,NEAR); path(f"M{x} {G-86}q0 -12 16 -12t16 12Z",NEAR)
rect(2692,G-88,224,8,m(2800,-.2))
for x in(2692,2742,2866): rect(x,G-62,34,40,"#fff3da55",2)
path(f"M2796 {G+20}v-68a6 6 0 0 1 6 -6h36a6 6 0 0 1 6 6v68Z","#fff3da")
tree(2700,G+40,.8,-.3); 
line(f"M2640 {G+70}v-120q0 -14 16 -14",NEAR,6); circ(2660,G-62,8,"#ffe9b0"); circ(2660,G-62,26,"#ffe9b033")
save("tengah",W)

# ---------- DEKAT (lebar 4600): tiang, kabel, semak ----------
W=4600; c=NEAR
pts=[]; x=0
while x<=W: pts.append((x,752-14*math.sin(x*.011)-8*math.sin(x*.037))); x+=40
path("M0 800L"+"L".join(f"{a} {b:.0f}" for a,b in pts)+f"L{W} 800Z",c)
for _ in range(75):
    x=random.uniform(0,W); r=random.uniform(12,30); circ(round(x),round(760-r*.3),round(r),c)
P=[40,800,1580,2260,3240,4000,4560] # tidak ada tiang di tengah jendela saat kereta berhenti
for x in P:
    rect(x-6,70,12,730,c); rect(x-52,112,104,8,c); rect(x-52,150,70,6,c)
    for dx in(-46,42): rect(x+dx,100,7,14,c)
E=[P[0]-760]+P+[P[-1]+760]
for a,b in zip(E,E[1:]):
    line(f"M{a+46} 104Q{(a+b)/2+46} 158 {b+46} 104M{a-42} 104Q{(a+b)/2-42} 166 {b-42} 104",c,2.5)
save("dekat",W)
