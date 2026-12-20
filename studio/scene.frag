#version 300 es
// Path-traced signed-distance scenes. One shader, four worlds, many cameras.
precision highp float;
out vec4 o;
uniform sampler2D prev; uniform vec2 res; uniform int frame, mode;
const int scene = SCENE; uniform float seed;
uniform vec3 ro, ta; uniform float fov, aperture, focus;
uniform vec3 keyCol, fillCol, wallCol; uniform float keyAmt, fillAmt, wet;
uvec4 st;
void pcg(inout uvec4 v){v=v*1664525u+1013904223u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;v^=v>>16u;v.x+=v.y*v.w;v.y+=v.z*v.x;v.z+=v.x*v.y;v.w+=v.y*v.z;}
float rnd(){pcg(st);return float(st.x)/4294967296.;}
vec2 rnd2(){pcg(st);return vec2(st.xy)/4294967296.;}
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float box(vec3 p,vec3 b){vec3 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);}
float box2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// Pointed (Islamic two-centre) arch opening, width w, springing at y=s. Negative inside.
float arch(vec2 p,float w,float s){
  p.x=abs(p.x); float c=w*.42, R=w+c;
  float a=length(p-vec2(-c,s))-R;
  return p.y>s? a : p.x-w;
}
vec2 M; // x dist, y material
void u(float d,float m){ if(d<M.x) M=vec2(d,m); }

// ---------- 1 arcade ----------
void arcade(vec3 p){
  float C=4.; // bay size
  vec2 id=floor((p.xz+C*.5)/C); vec3 q=p; q.xz=mod(p.xz+C*.5,C)-C*.5;
  u(p.y,1.);
  // cross vaults hollowed from a solid slab along both axes
  float ax=arch(vec2(q.x,p.y),1.62,3.35), az=arch(vec2(q.z,p.y),1.62,3.35);
  float rib=min(abs(q.x),abs(q.z));
  float hollow=min(ax,az);
  vec2 pc=abs(q.xz)-C*.5;
  float body=max(-hollow,-(p.y-3.2));
  body=max(body,p.y-8.);
  // dome in every other bay, with an oculus
  float dm=length(vec3(q.x,(p.y-4.9)*.8,q.z))-1.55;
  body=max(body,-dm);
  u(body*.8,2.);
  // raised arch mouldings
  vec3 e=q; e.z=abs(abs(q.z)-C*.5); e.x=abs(abs(q.x)-C*.5);
  float m1=max(abs(ax+.0)-.07,e.z-.34), m2=max(abs(az+.0)-.07,e.x-.34);
  float mould=max(min(m1,m2),-(p.y-3.2)); u(mould*.8,3.);
  // columns sit at bay corners
  vec3 c=vec3(mod(p.x,C)-C*.5,p.y,mod(p.z,C)-C*.5);
  float an=atan(c.z,c.x), tw=an*10.+p.y*5.2;
  float r=.29+.026*cos(tw)+.02*smoothstep(0.,1.4,p.y)*(1.-smoothstep(1.4,3.,p.y));
  float col=max(length(c.xz)-r,abs(p.y-1.55)-1.15)*.62; u(col,2.);
  u(box(c-vec3(0,.16,0),vec3(.46,.16,.46))-.02,3.);
  u(cyl(c-vec3(0,.42,0),.4,.07)-.03,3.);
  float cp=smoothstep(2.6,3.2,p.y); 
  u(max(max(abs(c.x),abs(c.z))*.75+length(c.xz)*.25-(.3+cp*cp*.22)-.012*cos(an*16.)*cp,abs(p.y-2.93)-.3)*.7,3.);
  u(box(c-vec3(0,3.27,0),vec3(.56,.07,.56))-.01,3.);
  // hanging lanterns down the central nave
  vec3 l=q-vec3(0,3.0+.0*id.y,0);
  if(mod(id.x,2.)==0.){
    float la=atan(l.z,l.x); la=mod(la+.5236,1.0472)-.5236; vec2 lh=length(l.xz)*vec2(cos(la),sin(la)); float lw=.2+.05*(1.-abs(l.y)/.3);
    u(max(length(l.xz)-.13,abs(l.y)-.22),10.);
    u(max(abs(lh.x-lw)-.012,max(abs(l.y)-.3,.016-min(abs(abs(lh.y)-lw*.56),min(abs(abs(l.y)-.3),abs(abs(lh.y)*.9-abs(l.y)*.4))))),4.);
    u(cap(l,vec3(0,.5,0),vec3(0,3.6,0),.008),4.);
    u(max(length(l.xz)-.26+(l.y-.3)*.85,max(.3-l.y,l.y-.56)),4.); u(cyl(l+vec3(0,.31,0),.2,.015),4.); u(length(l+vec3(0,.37,0))-.04,4.);
  }
  // route light: an inlaid strip that leads the eye
  u(max(abs(abs(q.x)-1.28)-.03,abs(p.y-.004)-.006),11.);
}
// ---------- 2 night sea ----------
float wave(vec2 p){ return (fbm(p*vec2(.55,1.5)+seed)*.34+fbm(p*vec2(2.1,4.2)-seed)*.07)*smoothstep(-1.,6.,-p.y); }
void sea(vec3 p){
  float sh=.35*(fbm(p.xz*.35+seed)-.5)+.6*sin(p.x*.22+seed);
  float sand=p.y-.16*(p.z+sh)*.55-.05*fbm(p.xz*1.4); sand=p.y-clamp((p.z+sh)*.085,-1.,.5)-.035*fbm(p.xz*2.2)-.01*fbm(p.xz*9.);
  u(sand*.8,5.);
  u((p.y-.02-wave(p.xz)*.55)*.75,6.);
  // floodlight masts along the shore
  vec3 q=p; float id=clamp(floor((p.x+5.5)/11.),-2.,2.); q.x-=id*11.; q.z-=3.1;
  if(abs(p.z-3.)<4.){ u(cap(q,vec3(0,0,0),vec3(0,6.3,0),.055),4.); u(box(q-vec3(0,6.3,-.25),vec3(.62,.05,.22)),4.);
  u(box(q-vec3(0,6.2,-.27),vec3(.56,.04,.17)),12.); } else u(max(abs(p.z-3.)-3.2,.1),4.);
  // lifeguard tower
  vec3 t=p-vec3(2.3,.25,2.1); if(length(t)<5.){
    vec3 a=t; a.xz=abs(a.xz); u(cap(a,vec3(.62,0,.62),vec3(.46,1.5,.46),.045),7.);
    u(box(t-vec3(0,1.5,0),vec3(.72,.05,.72)),7.); float hut=max(box(t-vec3(0,2.05,0),vec3(.5,.52,.5)),-box(t-vec3(0,2.15,-.3),vec3(.4,.3,.5))); u(hut,8.);
    u(box(t-vec3(0,2.68,0),vec3(.72,.05,.72)),8.); u(box(t-vec3(0,2.6,0),vec3(.36,.02,.36)),10.);
    vec3 s=t-vec3(0,0,.75); s.z-=(1.5-s.y)*.5; u(box(vec3(abs(s.x)-.22,s.y-.75,s.z),vec3(.025,.8,.03)),7.);
    vec3 n=s; n.y=mod(n.y+.12,.24)-.12; if(s.y>0.&&s.y<1.5) u(box(n,vec3(.22,.018,.04)),7.);
  } else u(length(t)-4.5,7.);
  // skyline on the horizon
  if(p.z<-58.){ vec2 g=floor(p.xz/vec2(3.4,8.)); vec3 k=p; k.xz=mod(p.xz,vec2(3.4,8.))-vec2(1.7,4.);
    float h=h1(g+seed), band=step(g.y,-8.)*step(-11.,g.y); float H=(.8+3.6*h*h*h+3.2*h*exp(-(p.x-6.)*(p.x-6.)/169.))*band;
    u(box(k-vec3(0,H*.5,0),vec3(.5+.7*h1(g+3.),H*.5,1.2))*.6,9.);
    vec3 b=p-vec3(-4.,0,-76.); float ta=.95*pow(max(1.-floor(b.y*.6)/.6/17.,0.),.85)+.04; if(seed<10.) u(max(length(b.xz)-ta,b.y-19.)*.5,9.); /* Burj Khalifa belongs to Dubai only */ }
  else u(max(p.z+57.,.5),9.);
}
// ---------- 3 padel ----------
void padel(vec3 p){
  u(p.y,20.); vec3 q=p; q.x=mod(p.x+7.,14.)-7.; 
  // glass ends and mesh sides
  vec3 g=q; g.z=abs(g.z)-10.; 
  u(box(g-vec3(0,1.5,0),vec3(5.,1.5,.012)),21.);
  for(int i=0;i<6;i++) u(box(g-vec3(-5.+2.*float(i),2.,.05),vec3(.04,2.,.04)),4.);
  u(box(g-vec3(0,3.98,0),vec3(5.,.035,.035)),4.); u(box(g-vec3(0,3.02,.03),vec3(5.,.025,.025)),4.);
  vec3 s=q; s.x=abs(s.x)-5.; float zz=mod(s.z,2.)-1.;
  u(box(vec3(s.x,p.y-1.5,s.z),vec3(.04,1.5,.04)+vec3(0,0,.0)),4.);
  u(max(box(vec3(s.x,p.y-1.5,zz),vec3(.035,1.5,.035)),abs(p.z)-10.),4.);
  u(box(vec3(s.x,p.y-3.,s.z),vec3(.03,.03,10.)),4.);
  u(box(vec3(s.x,p.y-1.5,abs(s.z)-8.),vec3(.012,1.5,2.)),21.);
  // net
  u(box(q-vec3(0,.9,0),vec3(5.,.035,.02)),22.);
  vec2 nn=abs(mod(q.xy,.07)-.035); u(max(max(min(nn.x,nn.y)-.0045,abs(q.z)-.006),max(abs(q.x)-5.,p.y-.9)),4.);
  u(cap(vec3(abs(q.x),q.yz),vec3(5.05,0,0),vec3(5.05,1.,0),.05),4.);
  // light lines overhead
  vec3 l=p-vec3(0,6.6,0); l.x=mod(p.x+3.5,7.)-3.5; l.z=mod(p.z+3.,6.)-3.; u(box(l,vec3(.09,.035,2.4)),13.);
  u(8.2-p.y,23.);
  vec3 tr=p-vec3(0,7.5,0); tr.z=mod(p.z+3.,6.)-3.; u(box(vec3(tr.x,abs(tr.y)-.3,tr.z),vec3(40.,.05,.05)),4.);
  float tx=mod(p.x,1.2)-.6; u(abs(dot(vec2(abs(tx)-.3,tr.y),vec2(.89,.45)))+max(abs(tr.y)-.3,0.)+max(abs(tr.z)-.04,0.)-.02,4.);
  // back wall with arches, because this is still home
  float W=17.+p.z; float a=arch(vec2(mod(p.x+2.4,4.8)-2.4,p.y),1.7,2.8); u(max(W,-a)*.8,24.); u(W+1.2,14.);
  // ball and bat
  u(length(p-vec3(1.05,.075,3.3))-.075,25.); 
  vec3 b=p-vec3(1.9,.03,3.75); float cs=cos(.7),sn=sin(.7); b.xz=mat2(cs,-sn,sn,cs)*b.xz;
  float bat=max(length(b.xz*vec2(1.,.88))-.26,abs(b.y)-.016)-.006; vec2 hh=mod(b.xz+.03,.06)-.03; bat=max(bat,-max(length(hh)-.011,length(b.xz)-.17));
  u(bat,26.); u(box(b-vec3(0,0,.42),vec3(.032,.028,.17))-.012,4.);
}
// ---------- 4 cafe: dallah, finjans, tray ----------
float rev(vec2 p,float y0,float y1,float r0,float r1){ float t=clamp((p.y-y0)/(y1-y0),0.,1.); t=t*t*(3.-2.*t); return max(p.x-mix(r0,r1,t),max(y0-p.y,p.y-y1)); }
float dallah(vec3 p){
  float r=length(p.xz), d;
  vec2 q=vec2(r,p.y);
  d=rev(q,0.,.14,.43,.33); d=smin(d,length(vec3(p.x,(p.y-.48)*.98,p.z))-.46,.12);
  d=smin(d,rev(q,.78,1.22,.36,.2),.1); d=smin(d,rev(q,1.2,1.5,.19,.29),.07);
  // lid and finial
  d=min(d,rev(q,1.5,1.55,.32,.32)-.01); d=smin(d,rev(q,1.55,1.86,.27,.035),.03); d=min(d,length(p-vec3(0,1.93,0))-.06); d=smin(d,length(p-vec3(0,2.04,0))-.035,.04); d=min(d,cap(p,vec3(0,2.04,0),vec3(0,2.16,0),.012));
  // curved beak spout
  vec3 a=p; float t=clamp((a.x-.22)/.78,0.,1.); vec3 cpt=vec3(.22+.78*t,1.08+.1*t+.42*t*t-.16*t*t*t,0);
  float w=mix(.16,.035,t); float sp=length((a-cpt)*vec3(.75,.8,1.))-w; sp=max(sp,-(length((a-cpt-vec3(0,.05,0))*vec3(.8,1.,1.))-w*.75)); d=smin(d,sp*.6,.05);
  // handle
  vec3 h=p-vec3(-.36,.98,0); float ha=length(vec2(length(h.xy*vec2(1.2,.82))-.44,h.z))-.045; ha=max(ha,h.x-.12); d=smin(d,ha*.8,.05);
  d=min(d,length(vec2(r-.355,p.y-.8))-.018); d=min(d,length(vec2(r-.205,p.y-1.21))-.02); d+= -.004*cos(atan(p.z,p.x)*24.)*smoothstep(.1,.3,p.y)*(1.-smoothstep(.55,.75,p.y));
  return d;
}
float finjan(vec3 p){ float r=length(p.xz); float R=.1+.11*pow(clamp(p.y/.27,0.,1.),.6); float d=max(abs(r-R)-.009,abs(p.y-.14)-.13); return min(d,max(r-.1,abs(p.y-.015)-.015))*.8; }
void cafe(vec3 p){
  u(p.y+.06,30.);
  float r=length(p.xz); // tray
  u(max(r-1.75,abs(p.y+.025)-.025)-.008,31.); u(length(vec2(r-1.76,p.y-.02))-.035,31.);
  vec3 d=p-vec3(-.35,0,-.25); float c=cos(seed*.6),s=sin(seed*.6); d.xz=mat2(c,-s,s,c)*d.xz; if(length(d-vec3(0,1,0))<1.5) u(dallah(d)*.85,32.); else u(length(d-vec3(0,1,0))-1.4,32.);
  if(p.y>.62){ u(max(p.y-.5,.1),33.); } else {
  vec3 f[4]; f[0]=vec3(.62,0,.62); f[1]=vec3(1.12,0,.12); f[2]=vec3(.1,0,1.05); f[3]=vec3(-1.12,0,.55);
  for(int i=0;i<4;i++){ vec3 q=p-f[i]; u(finjan(q),33.); u(cyl(q-vec3(0,.2,0),.178,.004),34.); }
  // dates in a bowl
  vec3 b=p-vec3(.72,0,-.72); float br=length(b-vec3(0,.36,0)); u(max(abs(br-.36)-.012,b.y-.24)*.9,31.);
  for(int i=0;i<9;i++){ float a=float(i)*2.4,R=.07*sqrt(float(i)); vec3 q=b-vec3(cos(a)*R*1.35,.2+.07*(1.-R*3.),sin(a)*R*1.35); float ca=cos(a*1.7),sa=sin(a*1.7); q.xz=mat2(ca,-sa,sa,ca)*q.xz; u((length(q/vec3(.105,.055,.055))-1.)*.05,35.); }
  }
  // arched windows behind
  float W=p.z+4.6; float a=arch(vec2(mod(p.x+1.5,3.)-1.5,p.y+1.2),1.05,2.6); u(max(-W,0.)+max(W,-max(a,-(W+.7)))*.85,36.);
  // small lantern
  vec3 L=p-vec3(-2.15,0,-1.3); if(length(L-vec3(0,.75,0))>1.3){ u(length(L-vec3(0,.75,0))-1.15,31.); return; } u(cyl(L-vec3(0,.04,0),.3,.05)-.01,31.); u(cyl(L-vec3(0,.28,0),.07,.2),37.); u(length((L-vec3(0,.56,0))*vec3(1.6,.8,1.6))-.07,15.);
  vec3 k=L; float an=atan(k.z,k.x); an=mod(an+.3927,.7854)-.3927; k.xz=length(L.xz)*vec2(cos(an),sin(an)); u(cap(k,vec3(.28,.06,0),vec3(.28,.95,0),.016),31.); u(max(length(L.xz)-(.32-(L.y-.95)*.62),max(.95-L.y,L.y-1.4)),31.); u(length(vec2(length(L.xy-vec2(0,1.5))-.1,L.z))-.014,31.);
}
vec2 map(vec3 p){ M=vec2(1e5,0.); 
#if SCENE==1
arcade(p);
#elif SCENE==2
sea(p);
#elif SCENE==3
padel(p);
#else
cafe(p);
#endif
 return M; }
vec3 nrm(vec3 p,float t){ float h=max(.0007,t*.0004); vec3 n=vec3(0); for(int i=min(frame,0);i<4;i++){ vec3 e=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.); n+=e*map(p+e*h).x; } return normalize(n); }
float far(){ return scene==1?46.:scene==2?110.:scene==3?44.:24.; }
bool march(vec3 p,vec3 d,out float t,out float m){ t=.002; for(int i=0;i<(scene==4?130:260);i++){ vec2 h=map(p+d*t); if(abs(h.x)<.0004+t*.00025){ m=h.y; return true;} t+=h.x; if(t>far()) break; } return false; }
vec3 cosd(vec3 n){ vec2 r=rnd2(); float a=6.2832*r.x,z=2.*r.y-1.; return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999); }
vec3 sky(vec3 d){
  if(scene==1) return mix(fillCol*.2,fillCol,smoothstep(-.1,.9,d.y))*fillAmt;
  if(scene==2){ float y=max(d.y,0.); vec3 c=mix(keyCol*.09,vec3(.004,.009,.024),pow(y,.28)); c+=keyCol*.14*exp(-y*16.)*exp(-(d.x+.12)*(d.x+.12)*5.8);
    vec3 md=normalize(vec3(.34,.3,-1.)); float a=length(cross(d,md)); float b=length(cross(d,normalize(md+vec3(-.018,.011,0)))); if(d.z<0.){ c+=vec3(1.,.9,.72)*(smoothstep(.034,.0325,a)*smoothstep(.029,.031,b)*5.+.07*exp(-a*16.)); }
    vec2 g=floor(d.xy/max(-d.z,.1)*170.); float s=h1(g+7.); if(d.y>.04&&d.z<0.) c+=vec3(.8,.9,1.)*step(.995,s)*fract(s*911.)*.8*smoothstep(.32,.1,length(fract(d.xy/max(-d.z,.1)*170.)-.5)); return c*fillAmt; }
  if(scene==3) return vec3(.01);
  // night city bokeh seen through windows
  vec3 c=mix(fillCol*.16,fillCol*.02,smoothstep(-.05,.5,d.y)); if(d.z<0.){ vec2 q=d.xy/-d.z; for(int i=0;i<3;i++){ float k=9.+float(i)*6.; vec2 g=floor(q*k); vec2 f=fract(q*k)-.5; float h=h1(g+float(i)*13.+seed); float on=step(.6+.6*smoothstep(-.1,.35,q.y),h); c+=on*smoothstep(.4,.34,length(f))*mix(keyCol,fillCol,fract(h*57.))*.95; } } else { c+=keyCol*(2.6*smoothstep(.5,.75,d.y)+1.5*smoothstep(.16,.1,abs(d.x-.45))*smoothstep(-.1,.1,d.y)+.9*smoothstep(.3,.2,abs(d.x+.62))*smoothstep(0.,.3,d.y)); } return c*fillAmt;
}
void surf(float m,vec3 p,inout vec3 n,out vec3 al,out float met,out float ro_,out vec3 em){
  al=wallCol; met=0.; ro_=.9; em=vec3(0);
  if(m<1.5){ vec2 g=p.xz/1.; vec2 f=abs(fract(g)-.5); float j=smoothstep(.492,.498,max(f.x,f.y)); float k=h1(floor(g)); al=wallCol*(.28+.14*k+.2*fbm(p.xz*3.))*(1.-.6*j); ro_=mix(.28,.04,wet)+.12*fbm(p.xz*5.)*(1.-wet); met=-1.; }
  else if(m<2.5){ float b=p.y*4.; float row=floor(b); vec2 f=vec2(fract((p.x+p.z)*1.6+.5*mod(row,2.)),fract(b)); float j=smoothstep(.0,.05,min(f.x,1.-f.x))*smoothstep(0.,.08,min(f.y,1.-f.y)); al=wallCol*(.62+.2*h1(vec2(floor((p.x+p.z)*1.6+.5*mod(row,2.)),row))+.28*fbm(p.xy*4.+p.z*3.))*mix(.72,1.,p.y>3.2?j:1.); }
  else if(m<3.5) al=wallCol*(.9+.25*fbm(p.xy*9.+p.z));
  else if(m<4.5){ al=scene==1?vec3(.7,.46,.2):vec3(.16,.17,.19); met=1.; ro_=.3; }
  else if(m<5.5){ float w=smoothstep(.07,.0,p.y); al=mix(vec3(.62,.47,.32),vec3(.2,.15,.11),w)*(.75+.5*fbm(p.xz*12.)); if(w>.4) {met=-1.; ro_=.22;} }
  else if(m<6.5){ al=mix(vec3(.004,.05,.07),vec3(.02,.42,.5),smoothstep(-7.,.5,p.z)); met=-1.; ro_=.03; float e=.02; vec2 q=p.xz*5.; n=normalize(n+vec3(fbm(q+e+seed)-fbm(q+seed+vec2(-e,e)),0,fbm(q+vec2(e,-e)+seed)-fbm(q-e+seed))*.55); float foam=smoothstep(.5,.62,fbm(p.xz*vec2(1.6,3.6)+seed*2.))*smoothstep(-2.4,.2,p.z); al=mix(al,vec3(.85),foam*.85); if(foam>.5) ro_=.7; em=vec3(.0,.16,.2)*.12*smoothstep(-7.,0.,p.z); }
  else if(m<7.5) al=vec3(.75,.72,.66);
  else if(m<8.5) al=vec3(.86,.2,.1);
  else if(m<9.5){ al=vec3(.02); vec2 g=vec2(p.x*3.2+p.z*1.7,p.y*3.4); vec2 f=abs(fract(g)-.5); float h=h1(floor(g)); em=step(max(f.x*1.2,f.y*1.4),.4)*step(.58,h)*mix(keyCol,fillCol,fract(h*31.))*1.6*fract(h*97.); }
  else if(m<10.5) em=vec3(1.,.62,.27)*(scene==2?5.:12.*keyAmt);
  else if(m<11.5) em=fillCol*5.*wet;
  else if(m<12.5) em=vec3(.86,.95,1.)*120.;
  else if(m<13.5) em=mix(vec3(1),keyCol,.35)*26.*keyAmt;
  else if(m<14.5) em=fillCol*1.3*fillAmt*smoothstep(5.5,0.,p.y);
  else if(m<15.5) em=vec3(1.,.55,.2)*90.;
  else if(m<20.5){ vec2 q=vec2(mod(p.x+7.,14.)-7.,p.z); bool in_=abs(q.x)<5.&&abs(q.y)<10.; float li=min(min(abs(abs(q.y)-6.95),max(abs(q.x),abs(q.y)-6.95)),1.); li=min(abs(abs(q.y)-6.95),max(abs(q.x),abs(q.y)-6.95)); al=in_? wallCol*(.8+.3*h1(floor(p.xz*90.))) : vec3(.035,.04,.05); ro_=in_?.75:.25; if(!in_) met=-1.; if(in_&&li<.028) al=vec3(.86); if(max(abs(q.x)-5.,abs(q.y)-10.)<0.&&max(abs(q.x)-4.94,abs(q.y)-9.94)>0.) al=vec3(.8); }
  else if(m<22.5) al=vec3(.88);
  else if(m<23.5) al=vec3(.03);
  else if(m<24.5) al=vec3(.2,.19,.2);
  else if(m<25.5){ al=vec3(.75,.9,.08); }
  else if(m<26.5){ al=vec3(.9,.55,.12); met=-1.; ro_=.2; }
  else if(m<30.5){ float w=fbm(vec2(p.x*1.1,p.z*14.)+2.); al=mix(vec3(.05,.024,.013),vec3(.13,.06,.03),w); met=-1.; ro_=.18; }
  else if(m<31.5){ float r=length(p.xz),a=atan(p.z,p.x); float en=smoothstep(.1,.25,abs(sin(a*16.+sin(r*22.)*1.4))*smoothstep(.02,.05,abs(fract(r*3.4)-.5))); al=vec3(.92,.6,.24)*(p.y<.03&&r<1.7?mix(.5,1.,en):1.); met=1.; ro_=.19; }
  else if(m<32.5){ al=vec3(.97,.68,.32); met=1.; ro_=.11; }
  else if(m<33.5){ float a=atan(p.z,p.x); al=vec3(.93,.91,.87); met=-1.; ro_=.08; float y=p.y; if(y>.215&&y<.245) al=vec3(.85,.55,.18); if(y>.1&&y<.19&&fract(y*22.+floor(fract(p.x*9.)*2.)*.5)<.4) al=mix(keyCol,vec3(.1,.2,.4),.6)*.5; }
  else if(m<34.5){ al=vec3(.5,.29,.07); met=-1.; ro_=.04; }
  else if(m<35.5){ al=vec3(.16,.05,.018); met=-1.; ro_=.2; }
  else if(m<36.5) al=wallCol*(.7+.4*fbm(p.xy*5.));
  else al=vec3(.9,.82,.66);
}
// explicit lights keep noise down
vec3 direct(vec3 p,vec3 n,vec3 al){
  vec3 L=vec3(0);
  vec3 lp; vec3 lc; float rad;
  if(scene==1){ float C=4.; vec2 c=floor((p.xz+vec2(8.,6.)*(rnd2()-.5)*2.+2.)/C)*C; c.x=floor(c.x/8.+.5)*8.; lp=vec3(c.x,3.,c.y); lc=vec3(1.,.55,.2)*18.*keyAmt; rad=.19; }
  else if(scene==2){ float k=floor(rnd()*5.)-2.; lp=vec3(k*11.+(rnd()-.5)*1.,6.12,2.83+(rnd()-.5)*.3); lc=vec3(.84,.95,1.)*95.*keyAmt; rad=.0; }
  else if(scene==3){ vec2 c=vec2(floor(rnd()*5.)-2.,floor(rnd()*5.)-2.); lp=vec3(c.x*7.,6.52,c.y*6.+(rnd()-.5)*4.6); lc=mix(vec3(1),keyCol,.35)*330.*keyAmt; rad=.0; if(dot(normalize(lp-p),vec3(0,1,0))<0.) return L; }
  else { float w=rnd(); if(w<.4){ lp=vec3(-2.15,.56,-1.3); lc=vec3(1.,.55,.2)*7.; rad=.1; } else { lp=vec3(2.6,4.2,2.2)+vec3(rnd()-.5,rnd()-.5,rnd()-.5)*1.6; lc=mix(vec3(1.,.8,.55),keyCol,.4)*38.*keyAmt; rad=.0; } }
  vec3 v=lp-p; float d=length(v); v/=d; float c=dot(n,v); if(c<=0.) return L;
  float t,m; bool h=march(p+n*.004,v,t,m); if(h&&t<d-rad-.16) return L;
  if(scene==2&&v.y<.15) return L;
  return al*lc*c/(d*d)/3.14159;
}
vec3 trace(vec3 p,vec3 d){
  vec3 c=vec3(0),th=vec3(1); bool spec=true; float fog=scene==1?.009:scene==2?.004:scene==3?.012:0.;
  for(int b=0;b<5;b++){
    float t,m; bool h=march(p,d,t,m);
    if(!h){ c+=th*(spec||scene!=4?sky(d):sky(d)*.8); return c; }
    if(b==0&&fog>0.){ float f=1.-exp(-t*fog); vec3 hz=scene==1?mix(vec3(1.,.5,.16)*keyAmt,fillCol*fillAmt,.35)*.55:scene==2?keyCol*.05:keyCol*.12; c+=th*hz*f; th*=1.-f; }
    vec3 q=p+d*t,n=nrm(q,t); if(dot(n,d)>0.) n=-n;
    vec3 al,em; float met,r; surf(m,q,n,al,met,r,em);
    bool lamp=m>=10.&&m<16.&&m!=11.&&m!=14.; if(!lamp||spec) c+=th*min(em,vec3(b==0?8.:14.));
    if(lamp) return c;
    if(m>20.5&&m<21.5){ float F=.04+.9*pow(1.-abs(dot(n,d)),5.); if(rnd()<F){ d=reflect(d,n); p=q+n*.01; } else { p=q+d*.06; th*=vec3(.94,.98,.99); } spec=true; continue; }
    float F=met>.5?1.:met<-.5?.04+.96*pow(1.-max(dot(n,-d),0.),5.):0.;
    if(rnd()<F||met>.5){ if(met>.5) th*=al+(1.-al)*pow(1.-max(dot(n,-d),0.),5.); vec3 rf=reflect(d,n); d=normalize(mix(rf,cosd(n),r*r)+rf*.0); if(dot(d,n)<=0.) d=reflect(d,n); p=q+n*.004; spec=true; continue; }
    float W=scene==2?5.:scene==3?1.:scene==4?1.:1.;
    c+=th*min(direct(q,n,al)*W,vec3(6.)); th*=al; d=cosd(n); p=q+n*.004; spec=false;
    float k=max(th.x,max(th.y,th.z)); if(b>1){ if(rnd()>k) return c; th/=k; }
  }
  return c;
}
void main(){
  st=uvec4(gl_FragCoord.xy,uint(frame),uint(seed*97.)+7u); pcg(st);
  vec2 uv=(gl_FragCoord.xy+rnd2()-.5-.5*res)/res.y; vec3 f=normalize(ta-ro),r=normalize(cross(f,vec3(0,1,0))),up=cross(r,f);
  vec3 d=normalize(f*fov+uv.x*r+uv.y*up); vec2 a=rnd2(); float an=a.x*6.2832; vec2 l=sqrt(a.y)*aperture*vec2(cos(an),sin(an)); vec3 fp=ro+d*focus/dot(d,f); vec3 O=ro+r*l.x+up*l.y;
  if(mode>0){ float t,mm; vec3 D=normalize(fp-O); vec4 g=vec4(0,0,0,1); if(march(O,D,t,mm)){ vec3 q=O+D*t,n=nrm(q,t); if(mm>20.5&&mm<21.5){ float t2; if(march(q+D*.06,D,t2,mm)){ q=q+D*(t2+.06); n=nrm(q,t+t2);} } vec3 al,em; float me,ro2; surf(mm,q,n,al,me,ro2,em); g.rgb=mode==1?min((me>.5?vec3(.6):al)+em,vec3(1.)):n*.5+.5; } else g.rgb=mode==1?min(sky(D)+.02,vec3(1.)):vec3(0); vec4 pv=texelFetch(prev,ivec2(gl_FragCoord.xy),0); o=frame==0?g:pv+g; return; }
  vec3 c=trace(O,normalize(fp-O)); if(any(isnan(c))||any(isinf(c))) c=vec3(0); c=min(c,vec3(12.));
  vec4 pv=texelFetch(prev,ivec2(gl_FragCoord.xy),0); o=frame==0?vec4(c,1):pv+vec4(c,1);
}
