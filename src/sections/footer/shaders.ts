/* GLSL shaders for the footer scene (ported verbatim from the original footer). */
export const VS_TRI = `#version 300 es
void main(){
  vec2 v = vec2(float((gl_VertexID<<1)&2), float(gl_VertexID&2));
  gl_Position = vec4(v*2.-1., 0., 1.);
}`;

export const FS_SCENE = (stopCount: number): string => `#version 300 es
precision highp float;
precision highp sampler2D;
#define NS ${stopCount}
out vec4 o;
uniform vec2  uRes, uC, uMouse, uTreeBase;
uniform vec4  uLine;                            /* divider: y, x0, x1, half-width of hover glow (canvas px) */
uniform float uU, uRatio, uTreeSq, uTime, uRot, uReveal, uGrow, uAct, uTreeOn, uRingN, uFigA, uPx;
uniform vec4  uRip[4];
uniform vec4  uStops[NS];
uniform float uInten[NS];
uniform sampler2D uTree;

const vec3  BG   = vec3(0.0235,0.0235,0.0275);
const vec2  BASE = vec2(0.5,0.87);          /* roots anchor inside the image */
const float GAIN = 1.55;

float sq(float x){ return x*x; }
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vn(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h21(i),h21(i+vec2(1,0)),f.x), mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x), f.y);
}
float pn(float u,float F,float s){            /* periodic 1-D noise */
  float i=floor(u), f=fract(u); f=f*f*(3.-2.*f);
  return mix(h11(mod(i,F)+s*53.17), h11(mod(i+1.,F)+s*53.17), f);
}
void profile(float r,out vec3 c,out float inten){
  if (r<=uStops[0].x){ c=uStops[0].yzw; inten=uInten[0]; return; }
  for (int k=1;k<NS;k++){
    if (r<=uStops[k].x){
      float t=(r-uStops[k-1].x)/(uStops[k].x-uStops[k-1].x);
      c=mix(uStops[k-1].yzw,uStops[k].yzw,t); inten=mix(uInten[k-1],uInten[k],t); return;
    }
  }
  c=uStops[NS-1].yzw; inten=uInten[NS-1];
}
float tmask(vec2 uv){                          /* edge + bottom fade (also hides the corner watermark) */
  vec2 m=smoothstep(vec2(0.),vec2(0.06),uv)*(1.-smoothstep(vec2(0.94),vec2(1.),uv));
  return m.x*m.y*(1.-smoothstep(0.95,0.99,uv.y));
}
/* paint out the glowing circle baked into the photo:
   near the ring, keep the darker of the pixels just inside / outside it */
const vec2  RING_C = vec2(0.502,0.495);
const float RING_R = 0.339;
const float TREE_GAIN = 0.8;                   /* tree brightness: lower = less glow */
const bool RING_FIX = false;                   /* true only for the old tree.jpg (it has a baked-in circle) */
vec3 ringFix(vec2 uv, vec3 s, vec3 a, vec3 b){
  if (!RING_FIX) return s;
  float hr=length(uv-RING_C);
  float w=exp(-sq((hr-RING_R)/0.028));
  s=mix(s,min(s,min(a,b)),w);
  /* also lift out the dim green glow that fills / surrounds the circle */
  float disc=1.-smoothstep(RING_R+0.04,RING_R+0.09,hr);
  float lum=dot(s,vec3(.2126,.7152,.0722));
  return max(s-vec3(0.045,0.2,0.145)*disc*(1.-smoothstep(0.1,0.22,lum)),0.);
}
vec2 ringN(vec2 uv){ vec2 d=uv-RING_C; return d/(length(d)+1e-5)*0.05; }
vec3 treeTex(vec2 uv){
  vec2 n=ringN(uv);
  return ringFix(uv,texture(uTree,uv).rgb,texture(uTree,uv+n).rgb,texture(uTree,uv-n).rgb);
}
vec3 treeTexLod(vec2 uv,float l){
  vec2 n=ringN(uv);
  return ringFix(uv,textureLod(uTree,uv,l).rgb,textureLod(uTree,uv+n,l).rgb,textureLod(uTree,uv-n,l).rgb);
}

/* ───────────── GROUND (rings, dust, reflection) ───────────── */
vec3 ground(vec2 p){
  vec2 S = uU*vec2(1.,uRatio);
  vec2 q = (p-uC)/S;
  vec2 qm= (uMouse-uC)/S;
  vec2 dq= q-qm;
  float gm = exp(-dot(dq,dq)/(2.*0.075*0.075))*uAct;
  q -= dq*0.12*gm;                              /* rings bend toward the cursor */

  float rw=0.;
  for (int i=0;i<4;i++){
    if (uRip[i].w>0.5){
      vec2 qr=(uRip[i].xy-uC)/S;
      float a=uRip[i].z/2.4;
      float R=(1.-pow(1.-a,3.))*0.40;
      vec2 dv=q-qr; float dd=length(dv)+1e-5;
      float w=exp(-sq((dd-R)/0.02))*(1.-a);
      rw+=w; q+=dv/dd*w*0.008;
    }
  }

  float r   = length(q);
  float ang = atan(q.y,q.x);
  float t   = clamp((r-0.04)/1.6,0.,1.);
  float k   = pow(max(t,1e-6),0.5882353)*uRingN;
  float id  = floor(k), f=fract(k), fw=fwidth(k);

  float rr = 0.04+pow((id+0.5)/uRingN,1.7)*1.6;
  float hA=h11(id*1.37+3.1), hB=h11(id*2.11+7.7), hC=h11(id*0.73+11.3), hD=h11(id*1.91+19.9);
  vec3 pc; float inten; profile(rr,pc,inten);
  pc    *= 0.88+0.24*hB;
  inten *= (0.6+0.55*hA)*(hD<0.06?1.5:1.);

  float w = 0.2+0.5*hC;
  float d = abs(f-.5)*2.;
  float aa= clamp(fw,0.002,1.);
  float line = 1.-smoothstep(w-aa,w+aa,d);      /* analytic anti-aliasing */
  line = mix(line,w,smoothstep(0.4,1.2,fw));    /* sub-pixel rings → average (no moiré) */

  float F  = floor(3.+hB*9.), F2=floor(F*3.7);
  float spd= 0.9/(1.+pow(rr*9.,1.5))*(0.8+0.4*hA)*0.9;
  float ph = ang*0.15915494 + uRot*spd*0.15915494 + hC;
  float s1 = pn(ph*F,F,id), s2=pn(ph*F2,F2,id+0.5);
  float thr= mix(0.16,0.55,clamp(rr,0.,1.));
  float streak = smoothstep(thr,thr+0.14,s1)*(0.55+0.45*smoothstep(0.15,0.6,s2));

  float fr    = 0.5+0.5*sin(ang);               /* front of the disc is brighter */
  float depth = 0.25+0.75*fr;
  float tw    = 0.86+0.14*sin(uTime*(0.4+1.2*hD)+ph*31.415927);
  float vis   = smoothstep(0.,0.15,uReveal-rr);

  vec3 col = pc*(inten*streak*line*depth*tw*vis)*GAIN*(1.+2.*gm);

  /* star-dust riding the rings */
  float dotw = smoothstep(0.3,0.95,rr);
  float M    = floor(max(6.2831853*rr*uU/(2.6*uPx),8.));
  float uu   = ph*M, ci=floor(uu), cf=fract(uu);
  float dh   = h21(vec2(mod(ci,M),id+0.5));
  float dOn  = step(0.94-0.05*dotw,dh);
  float dsh  = 1.-smoothstep(0.12,0.5,abs(cf-.5));
  float dl   = mix(1.-smoothstep(0.4,0.85,d),0.45,smoothstep(0.4,1.2,fw));
  float dtw  = 0.55+0.45*sin(uTime*2.+dh*80.);
  col += pc*dOn*dsh*dl*dtw*(0.15+0.85*fr)*(0.5+1.5*dotw)*(0.4+0.6*inten)*vis*GAIN*1.2;

  /* atmosphere */
  float rv = smoothstep(0.,0.4,uReveal);
  col += vec3(0.10,0.95,0.65)*0.20*exp(-r*r/(2.*0.16*0.16))*rv;
  col += vec3(0.08,0.35,0.85)*0.08*exp(-r*r/(2.*0.55*0.55))*rv;
  col += vec3(0.30,1.00,0.80)*0.14*gm;          /* cursor light pool */
  col += vec3(0.50,1.00,0.88)*rw*0.8;           /* click shock-wave   */

  /* tree light reflected on the ground, modulated by the ring structure */
  float dy = p.y-uTreeBase.y;
  if (dy>0.){
    vec2 pr  = vec2(p.x, uTreeBase.y-dy/0.36);
    vec2 uvr = BASE+(pr-uTreeBase)/uTreeSq;
    vec3 rf  = treeTexLod(uvr,3.)*tmask(uvr);
    float fade = exp(-dy/(0.07*uU))*smoothstep(0.,0.01*uU,dy);
    float rm   = 0.25+0.75*clamp(line*(0.35+0.65*streak)+dOn*0.5,0.,1.);
    col += rf*fade*1.1*rm*uTreeOn*clamp(uGrow,0.,1.);
  }
  return col;
}

/* ───────────── TREE (photo, animated) ───────────── */
vec4 tree(vec2 p){
  vec2 uv = BASE+(p-uTreeBase)/uTreeSq;
  float h = clamp((0.88-uv.y)/0.7,0.,1.), h2=h*h;
  float wind = 0.65+0.35*sin(uTime*0.23)+0.2*sin(uTime*0.57+1.3);

  vec2 sh = vec2(0.);                                           /* content shift */
  sh.x += sin(uTime*0.75+uv.y*3.5+uv.x*2.)*0.0042*h2*wind;      /* wind sway     */
  sh.y += sin(uTime*0.6+uv.x*4.)*0.0016*h2;
  vec2 fl = vec2(vn(uv*34.+vec2(uTime*.55,uTime*.35)), vn(uv*34.+vec2(8.3,2.1)-uTime*.45))-.5;
  sh += fl*0.0045*smoothstep(0.2,0.7,h);                        /* leaf flutter  */

  vec2 muv = BASE+(uMouse-uTreeBase)/uTreeSq;                   /* cursor push + swirl + ring wave */
  vec2 dm  = uv-muv; float dist=length(dm)+1e-4;
  float g  = exp(-dist*dist/(2.*0.085*0.085))*uAct;
  vec2 dir = dm/dist;
  sh += dir*g*0.03 + vec2(-dir.y,dir.x)*g*0.012 + dir*sin(dist*70.-uTime*7.)*g*0.0025;

  for (int i=0;i<4;i++){                                        /* click shock-wave through the foliage */
    if (uRip[i].w>0.5){
      vec2 dd=p-uRip[i].xy;
      float dq=length(dd/(uU*vec2(1.,uRatio)));
      float a=uRip[i].z/2.4, R=(1.-pow(1.-a,3.))*0.40;
      float w=exp(-sq((dq-R)/0.03))*(1.-a);
      sh += dd/(length(dd)+1.)*w*0.014;
    }
  }
  vec2 uvw = uv-sh;

  vec4 raw = texture(uTree,uvw);
  float ta = min(raw.a, smoothstep(0.01,0.06,max(raw.r,max(raw.g,raw.b))))*tmask(uvw); /* tree coverage (alpha, or non-black for opaque photos) */
  vec3 s = treeTex(uvw)*tmask(uvw);
  float l = dot(s,vec3(.2126,.7152,.0722));

  vec3 mint = vec3(0.35,1.,0.8);
  vec3 c = s*TREE_GAIN;                                         /* photo colours as-is, dimmed so it doesn't over-bloom */

  vec2 cg = uvw*uTreeSq/(3.*uPx);                               /* glints in the foliage */
  vec2 ci = floor(cg);
  float sp = step(0.993,h21(ci))*(0.5+0.5*sin(uTime*(2.+h21(ci+3.3)*10.)+h21(ci+7.7)*100.));
  sp *= (1.-smoothstep(0.1,0.5,length(fract(cg)-.5)))*smoothstep(0.2,0.55,l);
  c += vec3(0.8,1.,0.95)*sp*1.2;
  c *= 1.+g*0.8;

  float hh  = (0.9-uvw.y)/0.78;                                /* grow-in from the roots */
  float vis = 1.-smoothstep(uGrow-0.3,uGrow,hh);
  float rim = exp(-sq((hh-(uGrow-0.15))/0.06))*step(uGrow,1.45);
  return vec4(c*vis + mint*l*rim*2.5, ta*vis);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  vec3 g = ground(p);

  /* long shadow of the lone figure */
  vec2 fp = uC+vec2(-0.1544,0.0471)*uU;
  vec2 ab = vec2(-0.24,0.07)*uU;
  float tt = clamp(dot(p-fp,ab)/dot(ab,ab),0.,1.);
  float dd = length(p-fp-ab*tt);
  float wd = mix(0.5*uPx,0.012*uU,tt);
  float shd= (1.-smoothstep(wd*0.55,wd,dd))*(1.-tt*tt)*0.88*uFigA;
  g *= 1.-shd;

  /* dark island under the trunk */
  vec2 e = vec2((p.x-uTreeBase.x)/(0.17*uTreeSq),(p.y-(uTreeBase.y+0.01*uTreeSq))/(0.03*uTreeSq));
  g *= 1.-0.92*(1.-smoothstep(0.6,1.2,length(e)))*uTreeOn;

  vec3 col = BG+g;

  /* soft glow behind the tree (sits under the tree, so it shows around the crown) */
  float tOn = uTreeOn*clamp(uGrow,0.,1.);
  vec2  gd  = (p-(uTreeBase+vec2(0.,-0.47*uTreeSq)))/(uTreeSq*vec2(0.46,0.40));
  col += vec3(0.10,0.85,0.60)*0.20*exp(-dot(gd,gd)*1.4)*tOn*(0.9+0.1*sin(uTime*0.8));
  col += vec3(0.20,0.95,0.75)*0.08*exp(-dot(gd,gd)*4.0)*tOn;

  /* divider line + cursor glow along it — drawn before the tree so the tree covers it */
  if (uLine.z>uLine.y){
    float ly  = 1.-smoothstep(0.5*uPx,0.5*uPx+1.,abs(p.y-uLine.x));
    float inX = step(uLine.y,p.x)*step(p.x,uLine.z);
    col = mix(col,vec3(1.),0.07*ly*inX);
    float hg = max(0.,1.-abs(p.x-uMouse.x)/uLine.w)*uAct;
    col += vec3(0.204,0.922,0.69)*0.7*hg*ly*inX;
  }

  vec4 tr = tree(p)*uTreeOn;
  col = col*(1.-tr.a) + tr.rgb;                 /* tree drawn in front of the rings, not blended into them */

  float u = max(uU/1061.,uPx);                                  /* the lone figure */
  vec2 fq = (p-fp)/u;
  float body = (1.-smoothstep(0.8,1.1,abs(fq.x)))*step(-6.,fq.y)*step(fq.y,0.);
  float head = 1.-smoothstep(0.9,1.4,length(fq-vec2(0.,-7.5)));
  float glow = exp(-dot(fq-vec2(0.,-4.),fq-vec2(0.,-4.))/72.)*0.28;
  col += vec3(0.85,1.,0.95)*(max(body,head)*0.95+glow)*uFigA;

  o = vec4(col,1.);
}`;

export const FS_DOWN = `#version 300 es
precision highp float;
uniform sampler2D uT; uniform vec2 uHP, uInv; uniform float uPre;
out vec4 o;
void main(){
  vec2 uv=gl_FragCoord.xy*uInv;
  vec3 s=texture(uT,uv).rgb*4.;
  s+=texture(uT,uv+vec2(-uHP.x,-uHP.y)).rgb; s+=texture(uT,uv+vec2( uHP.x,-uHP.y)).rgb;
  s+=texture(uT,uv+vec2(-uHP.x, uHP.y)).rgb; s+=texture(uT,uv+vec2( uHP.x, uHP.y)).rgb;
  s/=8.;
  if (uPre>.5){ float l=max(s.r,max(s.g,s.b)); s*=smoothstep(0.12,0.85,l); }
  o=vec4(s,1.);
}`;

export const FS_UP = `#version 300 es
precision highp float;
uniform sampler2D uT; uniform vec2 uHP, uInv; uniform float uW;
out vec4 o;
void main(){
  vec2 uv=gl_FragCoord.xy*uInv, h=uHP;
  vec3 s=texture(uT,uv+vec2(-h.x*2.,0.)).rgb;
  s+=texture(uT,uv+vec2(-h.x, h.y)).rgb*2.;
  s+=texture(uT,uv+vec2(0., h.y*2.)).rgb;
  s+=texture(uT,uv+vec2( h.x, h.y)).rgb*2.;
  s+=texture(uT,uv+vec2( h.x*2.,0.)).rgb;
  s+=texture(uT,uv+vec2( h.x,-h.y)).rgb*2.;
  s+=texture(uT,uv+vec2(0.,-h.y*2.)).rgb;
  s+=texture(uT,uv+vec2(-h.x,-h.y)).rgb*2.;
  o=vec4(s/12.*uW,1.);
}`;

export const FS_COMP = `#version 300 es
precision highp float;
uniform sampler2D uScene, uBloom; uniform vec2 uRes; uniform float uBI, uTime;
out vec4 o;
float h21(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes, c=uv-.5;
  float ca=0.0056*dot(c,c);
  vec3 s=vec3(texture(uScene,uv+c*ca).r, texture(uScene,uv).g, texture(uScene,uv-c*ca).b);
  vec3 col=s+texture(uBloom,uv).rgb*uBI;
  vec3 ov=max(col-0.72,0.);
  col=min(col,vec3(0.72))+0.28*(1.-exp(-ov/0.28));
  float vg=1.-smoothstep(0.45,1.1,length(c*vec2(1.,0.8)));
  col*=0.78+0.22*vg;
  col+=(h21(gl_FragCoord.xy+fract(uTime)*91.7)-.5)/255.*1.5;    /* kills banding in dark gradients */
  o=vec4(col,1.);
}`;

