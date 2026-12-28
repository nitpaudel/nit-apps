// The Trump card, the programs for the graphics chip: glass, the body in fine lines, dust and light. Used by workout/trump-paint.js.
// uA uB uC the light, middle and dark colour of the day, uW its white. All light is added up first and then brought into the range
// of the screen (tone), so a bright line glows and never turns into a flat white.
const TRUMP_GL = (() => {
  const head = ["#version 300 es", "precision highp float;"],
    eye = [
      "uniform vec3 uEye;uniform mat3 uM;uniform float uF,uCy;uniform vec2 uR;",
      "vec4 clip(vec3 w){vec3 c=(w-uEye)*uM;return vec4(c.x*uF*2./uR.x,(1.-2.*uCy)*c.z-c.y*uF*2./uR.y,c.z*.5-.01,c.z);}",
    ],
    colour = [
      "uniform vec3 uA,uB,uC,uW;",
      "float ss(float a,float b,float x){return smoothstep(a,b,x);}",
      "vec3 tone(vec3 c){return pow(1.-exp(-max(c,0.)*1.38),vec3(.94));}",
    ],
    // the engraved lines of the body and the muscles that are lit. Out of focus they are read from a smaller copy
    body = [
      "uniform sampler2D uL0,uL1,uM0,uM1,uM2;",
      "vec2 lod(vec2 uv){vec2 p=uv*vec2(2000.,4096.);vec2 a=dFdx(p),b=dFdy(p);return vec2(max(0.,.5*log2(max(dot(a,a),dot(b,b)))-.45),0.);}",
      "float ln(sampler2D t,vec2 uv,float soft){float l=lod(uv).x;",
      " if(soft<1.2)return textureLod(t,uv,l).r*1.28*(.92+.10*min(l,1.5))+textureLod(t,uv,l+3.2).r*.16;",
      " if(soft<2.6)return (textureLod(t,uv,l+.75).r+textureLod(t,uv+vec2(.7,.35)*fwidth(uv),l+.75).r)*.62+textureLod(t,uv,l+3.2).r*.18;",
      " float m=l+log2(soft*.75);vec2 q=vec2(length(dFdx(uv)),length(dFdy(uv)))*soft*.62;",
      " return 1.62*(.28*textureLod(t,uv,m).r+.18*(textureLod(t,uv+q*vec2(1.,.4),m).r+textureLod(t,uv+q*vec2(-.4,1.),m).r+textureLod(t,uv+q*vec2(-1.,-.4),m).r+textureLod(t,uv+q*vec2(.4,-1.),m).r));}",
      "float lit(vec2 uv,vec4 a,vec4 b,vec4 c){return min(1.,dot(a,texture(uM0,uv))+dot(b,texture(uM1,uv))+dot(c,texture(uM2,uv)));}",
      "vec3 calm(float l,float k){l=min(pow(min(l,1.35),.80)*1.10,1.35);return mix(uC,mix(uW,vec3(.86,.88,.96),.35)*.95,.70)*k*(.10*l+.62*pow(l,1.5));}",
      "vec3 hot(float l,float k){l=pow(min(l,1.35),.80)*1.10;float q=ss(.08,.58,l),w=ss(.62,1.08,l)*.55;return (mix(uB*.85,uA,q)*(1.-w)+w*uW)*(l*.30+1.15*pow(l,1.6))*k;}",
      "vec3 flesh(sampler2D t,vec2 b,vec3 cr,vec4 wa,vec4 wb,vec4 wc,float h,float d,float soft){",
      " vec2 uv=vec2(cr.x+b.x*cr.z,cr.y-b.y*cr.z)/vec2(600.,1229.);float l=ln(t,uv,soft);",
      " if(l<.004||uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)return vec3(0.);float m=lit(uv,wa,wb,wc);return calm(l,d)*(1.-m)+hot(l,h)*m;}",
    ],
    join = (...a) => head.concat(...a).join("\n"),
    flat = join("in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}");
  return {
    glass: [
      join(eye, [
        "in vec2 a;uniform vec3 uPos;uniform mat3 uRm;uniform float uHw,uHh,uEx,uSg,uTh,uScale,uSide;out vec3 L;out vec3 V;",
        "void main(){vec3 l=uSide==0.?vec3(a.x*(uHw+uEx),a.y*(uHh+uEx),-uSg*uTh*.5):vec3(uSide*uHw,a.y*uHh,a.x*uTh*.5);",
        " L=l;vec3 w=uPos+uRm*(l*uScale);V=(w-uEye)*uRm;gl_Position=clip(w);}",
      ]),
      join(colour, body, [
        "in vec3 L;in vec3 V;out vec4 o;uniform sampler2D uN,uT;",
        "uniform float uHw,uHh,uRad,uTh,uSide,uSg,uSoft,uScale,uF,uX,uCard,uSeed,uLit,uHot,uDim,uEdge,uDark,uAl,uGone,uLa,uFlash,uMag,uTurn,uYaw,uBack,uMark;",
        "uniform vec3 uCrop;uniform vec4 uW0,uW1,uW2;",
        "float sd(vec2 p,vec2 h,float q){vec2 d=abs(p)-h+q;return length(max(d,0.))+min(max(d.x,d.y),0.)-q;}",
        "vec2 gr(vec2 p,vec2 h,float q){vec2 d=abs(p)-h+q;vec2 g=(d.x>0.&&d.y>0.)?normalize(d):(d.x>d.y?vec2(1,0):vec2(0,1));return g*sign(p);}",
        // the outer blades carry the round corners of the card
        "float D(vec2 p){float d=sd(p,vec2(uHw,uHh),uRad);if(uCard>.5)d=max(d,sd(p+vec2(uX,0.),vec2(.5,.7),.11));return d;}",
        "vec2 GR(vec2 p){float d=sd(p,vec2(uHw,uHh),uRad);if(uCard>.5&&sd(p+vec2(uX,0.),vec2(.5,.7),.11)>d)return gr(p+vec2(uX,0.),vec2(.5,.7),.11);return gr(p,vec2(uHw,uHh),uRad);}",
        "void put(vec3 c,float a){o=vec4(tone(c),a);}",
        "void main(){",
        " vec3 ry=V/abs(V.z);float dist=length(V),pxl=max(length(dFdx(L.xy)),length(dFdy(L.xy))),su=uSoft*dist/uF/uScale;",
        " vec3 Wh=mix(uA,uW,.55),Wl=mix(uB,uA,.45);vec2 ld=vec2(cos(uLa),sin(uLa));",
        " float K=uGone*1.5-.18;",
        // the narrow side of a blade
        " if(uSide!=0.){float e=smoothstep(0.,pxl*1.2+su,uHh-uRad-abs(L.y)),x=abs(L.z)/(uTh*.5);",
        "  float h=exp(-pow((1.-x)*uTh*.5/(.0016+su+pxl*.6),2.))*.0016/(.0016+su),f=.45+.55*exp(-pow((L.y-.25)/.45,2.));",
        "  vec3 c=(mix(uB,uA,.35)*(.10+.16*x*x)*f+Wh*h*.75*f)*uEdge+uA*uFlash*.6;float k=1.;if(uGone>0.)k=ss(0.,.03,(uHh-L.y)/(2.*uHh)-K);",
        "  put(c*e*uAl*k,.55*uAl*e*k);return;}",
        " vec2 q=L.xy;float d=D(q),px=fwidth(d)*.75+su*1.1+1e-5;vec2 st=ry.xy*uTh;float dl=length(st);if(dl>.10)st*=.10/dl;float d2=D(q+st);",
        " float in1=smoothstep(px,-px,d),in2=smoothstep(px,-px,d2);if(max(in1,in2)<.003){o=vec4(0.);return;}",
        " vec2 g=GR(q);float ax=max(0.,dot(g,ld)),bx=max(0.,-dot(g,ld)),sp=exp(-pow(dot(q-ld*.8*vec2(uHw,uHh),vec2(-ld.y,ld.x))/.34,2.));",
        " float LG=.10+.85*pow(ax,2.4)*(.25+1.35*sp)+.42*bx*bx*bx+.9*uFlash;",
        " float kp=1.,ed=0.;if(uGone>0.){float gn=fract(sin(dot(floor(q*430.),vec2(12.9898,78.233)))*43758.5453);",
        "  float e=texture(uN,q*.72+vec2(.5+uSeed,.5)).r*.10+(uHh-q.y)/(2.*uHh)*.72+(q.x+uHw)/(2.*uHw)*.28-K;",
        "  kp=ss(0.,.17,e-(gn-.15)*.13);ed=exp(-pow((e-.03)/.055,2.))*min(1.,uGone*4.)*step(.80,gn)*1.5;}",
        "#define HR(x,off,ww) (exp(-pow(((x)+off)/sqrt(ww*ww+su*su+pxl*pxl*.35),2.))*ww/sqrt(ww*ww+su*su))",
        " float hair=HR(d,.0016,.0017)*in1,hair2=HR(d,.0125,.0016)*in1,bev=ss(-.05*min(1.,uHw/.2)-su,0.,d)*in1;",
        " vec3 E=vec3(0.);if(max(d,d2)>-.03-4.*(su+pxl)-dl){E=Wl*HR(d2,.0016,.0017)*(.35+.65*LG)*.55*uEdge*kp;",
        " for(int i=1;i<5;i++){float t=float(i)/5.;E+=mix(uB,uA,.75-.5*t)*HR(D(q+st*t),.0016,.0017)*LG*.23*uEdge*kp;}}",
        " float wall=in2*(1.-in1)+in1*(1.-in2);E+=mix(uB,uA,.4)*wall*(.05+.10*LG)*uEdge*kp;",
        " float k=ss(-.055,0.,d);vec2 b=q-g*k*k*.03;float u=clamp(q.x/uHw,-1.,1.);b.x=uX+q.x*uMag-uHw*(1.-step(1.,uMag))*.10*pow(abs(u),5.)*sign(u)+uTurn;",
        " vec3 I=vec3(0.);if(in1>.003&&uDim>0.)I=uBack>.5?flesh(uL1,b,uCrop,uW0,uW1,uW2,uHot*uLit,uDim,uSoft):flesh(uL0,b,uCrop,uW0,uW1,uW2,uHot*uLit,uDim,uSoft);",
        " if(uMark>0.)I+=vec3(.95)*texture(uT,vec2(q.x+uX+.5,.5-q.y/1.4)).r*uMark;",
        " E+=I*in1*kp;",
        " float sh=ss(.32,0.,abs(q.x*.8+q.y*.5-.20-uYaw*1.1))*.5+ss(.045,0.,abs(q.x*.8+q.y*.5+.24-uYaw*1.1))*.3;",
        " E+=(mix(uB,vec3(1.),.35)*(.020+.050*sh+.014*ss(-.7,.7,q.y))*in1*.55+mix(uB,uA,.5)*bev*bev*(.03+.30*LG)*uEdge*.8+Wh*(hair*(.15+1.25*LG)+hair2*LG*.22)*uEdge)*kp;",
        " E+=mix(uA,uW,.35)*ed*in1*.60+mix(uB,uA,.7)*uFlash*in1*(.05+.25*bev);",
        " float ink=exp(-pow((d+.008)/.006,2.))*in1,al=1.-(1.-in1*uDark)*(1.-ink*.27)*(1.-wall*.35);put(E*uAl,al*uAl*kp);}",
      ]),
    ],
    // the number on the card, and nothing else
    mark: [
      join(eye, [
        "in vec2 a;uniform vec3 uPos;uniform float uScale;out vec2 q;void main(){q=a*vec2(.5,.7);gl_Position=clip(uPos+vec3(q*uScale,0.));}",
      ]),
      join([
        "in vec2 q;out vec4 o;uniform sampler2D uT;uniform float uAl;void main(){float t=texture(uT,vec2(q.x+.5,.5-q.y/1.4)).r*.85*uAl;o=vec4(vec3(t),t);}",
      ]),
    ],
    big: [
      join(eye, [
        "in vec2 a;uniform vec3 uPos;uniform float uScale;out vec2 q;void main(){q=a*vec2(.80,1.30);gl_Position=clip(uPos+vec3(q*uScale,0.));}",
      ]),
      join(colour, body, [
        "in vec2 q;out vec4 o;uniform vec3 uCrop;uniform vec4 uW0,uW1,uW2,uV0,uV1,uV2;uniform float uBk0,uBk1,uMix,uAl,uSoft;",
        "vec3 half_(float bk,vec4 a,vec4 b,vec4 c){return bk>.5?flesh(uL1,q,uCrop,a,b,c,1.45,.62,uSoft):flesh(uL0,q,uCrop,a,b,c,1.45,.62,uSoft);}",
        "void main(){vec3 I=vec3(0.);if(uMix<.999)I+=half_(uBk0,uW0,uW1,uW2)*(1.-uMix);if(uMix>.001)I+=half_(uBk1,uV0,uV1,uV2)*uMix;",
        " o=vec4(tone(I*uAl*ss(-.74,-.30,q.y)),0.);}",
      ]),
    ],
    // the room: dark, with the light of the day behind the card. It goes away at the end and lets the real page through
    room: [
      flat,
      join(colour, [
        "out vec4 o;uniform vec2 uR;uniform vec4 uGl;uniform float uCy,uPage;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
        "void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y;float a=length((p-vec2(uGl.x,uGl.y+.5-uCy))*vec2(1.12,.74))/uGl.z,g=exp(-a*a*2.6);",
        " vec3 c=uC*.07*exp(-dot(p,p)*4.)+mix(uB,uA,.12)*g*g*uGl.w*.30+mix(uC,uB,.35)*exp(-a*a*.9)*uGl.w*.16;",
        " o=vec4(tone(c)*(1.-uPage)+(h1(gl_FragCoord.xy)-.5)/255.*1.6*(1.-uPage),1.-uPage);}",
      ]),
    ],
    dust: [
      join(eye, [
        "in vec4 p0;in vec4 p1;uniform vec3 uPos;uniform mat3 uRm;uniform float uScale,uGone,uFo,uAp,uAmp,uAir,uTime,uK;uniform vec3 uWind;out float I;out float sg;",
        "void none(){gl_Position=vec4(9.,9.,9.,1.);gl_PointSize=1.;I=0.;sg=1.;}",
        "void main(){vec3 l;float al,v=p1.x,r2=p1.y,r3=p1.z;",
        " if(uAir<.5){float u=(uGone*1.5-.18-p0.z)/.62;if(u<=0.||u>=1.){none();return;}float s=pow(u,1.1);",
        "  l=vec3(p0.x+uWind.x*s*(.35+.9*v)+sin(p0.y*7.+u*5.+v*2.2)*.075*s,p0.y+uWind.y*s*(.3+.9*r2)+cos(p0.x*8.+u*4.+v*2.)*.075*s,(v-.5)*.02+uWind.z*s*(r3*1.3-.3));",
        "  al=pow(1.-u,1.4)*(.12+.9*pow(r3,2.5))*p0.w*smoothstep(0.,.04,u);}",
        " else{l=p0.xyz+.05*vec3(sin(uTime*.35+v*40.),cos(uTime*.3+r2*40.),sin(uTime*.25+r3*40.));al=p0.w;}",
        " vec3 w=uPos+uRm*(l*uScale);vec3 c=(w-uEye)*uM;if(c.z<.06){none();return;}",
        " float s=length(vec2(p1.w*uScale*uF/c.z,abs(1./uFo-1./c.z)*uAp*uF*.8+.93*uK));sg=s;gl_PointSize=ceil(s*5.)+1.;",
        " I=al*uAmp*min(1.,2.7*uK*uK/(s*s/.86));gl_Position=clip(w);}",
      ]),
      join(colour, [
        "in float I;in float sg;out vec4 o;void main(){vec2 p=(gl_PointCoord-.5)*(ceil(sg*5.)+1.);o=vec4(tone(mix(uA,uW,.35)*exp(-dot(p,p)/(2.*sg*sg*.64))*I),0.);}",
      ]),
    ],
    line: [
      join([
        "in vec2 a;in vec2 s;uniform vec2 uR;out float d;out float u;uniform float uWd;void main(){d=s.x*(uWd*2.4+1.);u=s.y;gl_Position=vec4(a.x*2./uR.x-1.,1.-a.y*2./uR.y,0.,1.);}",
      ]),
      join(colour, [
        "in float d;in float u;out vec4 o;uniform float uI,uHead,uWd,uTone;void main(){float g=exp(-d*d/(uWd*uWd)),k=smoothstep(uHead,uHead-.10,u);",
        " float h=exp(-pow((u-uHead+.02)/.03,2.))*step(u,uHead)*step(uHead,1.);o=vec4(tone((mix(mix(uB,uA,.6),mix(uA,uW,.45),uTone)*uI*k+uW*h*.8*uI)*g),0.);}",
      ]),
    ],
    border: [
      flat,
      join(colour, [
        "out vec4 o;uniform vec2 uR;uniform float uI,uK;float sd(vec2 p,vec2 h,float q){vec2 d=abs(p)-h+q;return length(max(d,0.))+min(max(d.x,d.y),0.)-q;}",
        "void main(){float d=-sd(gl_FragCoord.xy-.5*uR,uR*.5,104.*uK)/uK;",
        " vec3 c=mix(uA,uW,.4)*exp(-pow((d-1.5)/2.6,2.))*1.2+mix(uB,uA,.35)*(exp(-max(d,0.)/18.)*.42+exp(-max(d,0.)/80.)*.12);o=vec4(tone(c*uI*smoothstep(-1.2,.8,d)),0.);}",
      ]),
    ],
  };
})();
