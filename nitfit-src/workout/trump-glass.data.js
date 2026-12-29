// The Trump card, the programs for the graphics chip: glass, the body in fine lines and dust. Used by workout/trump-paint.js.
// SPEED: they run for every dot of the screen, 60 times a second. A dot of the body is read three times at the most, and its colour
// comes from short sums. Keep it that way: the first version read it up to nine times, and the phone could not follow his finger.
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
      "vec3 tone(vec3 c){return 1.-exp(c*-1.44);}",
    ],
    // the engraved lines of the body, dark where he rests and in the colour of the day where a muscle is lit
    body = [
      "uniform vec3 uCalm;",
      "vec3 flesh(sampler2D t,vec2 uv,float m,float h,float d,float soft){",
      " float l=min(texture(t,uv,soft).r*1.26+texture(t,uv,3.4).r*.16,1.35);",
      " float q=ss(.05,.47,l),w=ss(.55,1.03,l)*.55;",
      " return uCalm*(l*(.67+.155*l)*d*(1.-m))+(mix(uB*.85,uA,q)*(1.-w)+uW*w)*(l*(1.3+.37*l)*h*m);}",
      "float inside(vec2 uv){vec2 a=step(abs(uv-.5),vec2(.5));return a.x*a.y;}",
    ],
    join = (...a) => head.concat(...a).join("\n");
  return {
    glass: [
      join(eye, [
        "in vec2 a;uniform vec3 uPos;uniform mat3 uRm;uniform float uHw,uHh,uSg,uTh,uScale,uSide,uX,uMag,uTurn,uFlip;uniform vec3 uCrop;out vec3 L;out vec3 V;out vec2 B;",
        "void main(){vec3 l=uSide==0.?vec3(a.x*uHw,a.y*uHh,-uSg*uTh*.5):vec3(uSide*uHw,a.y*uHh,a.x*uTh*.5);L=l;",
        " B=vec2(uCrop.x+(uX+l.x*uMag+uTurn)*uFlip*uCrop.z,uCrop.y-l.y*uCrop.z)/vec2(600.,1229.);",
        " vec3 w=uPos+uRm*(l*uScale);V=(w-uEye)*uRm;gl_Position=clip(w);}",
      ]),
      join(colour, body, [
        "in vec3 L;in vec3 V;in vec2 B;out vec4 o;uniform sampler2D uL,uN,uM0;uniform vec4 uCh;",
        "uniform float uHw,uHh,uRad,uTh,uSide,uScale,uX,uCard,uSeed,uHot,uDim,uEdge,uDark,uAl,uGone,uFlash,uLook,uSheen,uSoft,uLit;uniform vec2 uLd;uniform vec3 uBd;",
        "float sd(vec2 p,vec2 h,float q){vec2 d=abs(p)-h+q;return length(max(d,0.))+min(max(d.x,d.y),0.)-q;}",
        // the outer blades carry the round corners of the card
        "float D(vec2 p){float d=sd(p,vec2(uHw,uHh),uRad);return uCard>.5?max(d,sd(p+vec2(uX,0.),vec2(.5,.7),.11)):d;}",
        "float bell(float x){x=x*x;return 1./(1.+x*(1.+x*.7));}",
        "void main(){",
        " float K=uGone*1.5-.18;",
        // the narrow side of a blade
        " if(uSide!=0.){float x=abs(L.z)/(uTh*.5),f=.45+.55*bell((L.y-.25)/.55),k=uGone>0.?ss(0.,.03,(uHh-L.y)/(2.*uHh)-K):1.;",
        "  vec3 c=(mix(uB,uA,.35)*(.10+.16*x*x)*f+mix(uA,uW,.55)*ss(.86,1.,x)*.5*f)*uEdge+uA*uFlash*.6;k*=step(abs(L.y),uHh-(uCard>.5&&abs(uX+uSide*uHw)>.49?.11:uRad));",
        "  o=vec4(tone(c)*uAl*k,.55*uAl*k);return;}",
        " vec2 q=L.xy,st=V.xy/abs(V.z)*uTh;float dl=length(st);if(dl>.10)st*=.10/dl;",
        " float d=D(q),d2=D(q+st),px=fwidth(d)*.8+1e-5,i1=ss(px,-px,d),i2=ss(px,-px,d2);if(i1+i2<.004){o=vec4(0.);return;}",
        // where the light meets the edge: one bright end that lies across the glass, and a weak one opposite
        " vec2 g=normalize(q/vec2(uHw,uHh)*vec2(uHh,uHw)*vec2(.55,1.)+1e-4);float ax=dot(g,uLd),LG=.13+.95*max(0.,ax)*max(0.,ax)*(.55+.45*q.y/uHh)+.34*max(0.,-ax)*max(0.,-ax)+.9*uFlash;",
        " float kp=1.,ed=0.;if(uGone>0.){float gn=fract(sin(dot(floor(q*430.),vec2(12.9898,78.233)))*43758.5453);",
        "  float e=texture(uN,q*.72+vec2(.5+uSeed,.5)).r*.10+(uHh-q.y)/(2.*uHh)*.72+(q.x+uHw)/(2.*uHw)*.28-K;",
        "  kp=ss(0.,.17,e-(gn-.15)*.13);ed=bell((e-.03)/.05)*min(1.,uGone*4.)*step(.80,gn)*1.5;}",
        " float w=max(.0017,px*.9),hair=bell((d+.0016)/w)*i1*(.0017/w),hair2=bell((d+.0125)/w)*i1*(.0016/w),back=bell((d2+.0016)/w)*i2*(.0017/w);",
        " float bev=ss(-.05*min(1.,uHw/.2),0.,d)*i1,wall=i2*(1.-i1)+i1*(1.-i2);",
        " vec3 E=mix(uB,uA,.45)*(back*(.26+.46*LG)+wall*(.05+.17*LG))*uEdge;",
        // near the edge the glass bends what lies behind it
        " float u=q.x/uHw,m=dot(uCh,texture(uM0,B));vec2 b=B;b.x-=.0045*u*u*u*u*u;",
        " E+=flesh(uL,b,min(1.,m),uHot,uDim,uSoft)*(i1*inside(b));",
        " float sx=q.x+uX*uCard,s1=sx*.8+q.y*.5-.20-uLook,s2=sx*.8+q.y*.5+.24-uLook;",
        " E+=mix(uB,vec3(1.),.35)*((.022+.05*bell(s1/.16)+.03*bell(s2/.03))*(1.+uSheen*3.)*i1*.55)+mix(uB,uA,.5)*(bev*bev*(.03+.28*LG)*uEdge*.8);",
        " E+=mix(uA,uW,.55)*((hair*(.16+1.25*LG)+hair2*LG*.22)*uEdge);",
        // in the hand the glass has a dark body of its own, and a lit strip shines at its two sides
        " E+=(uBd*(.85+.3*q.y/uHh)+(uBd+vec3(.025))*uLit*(1.5*bell((u+1.)/.42)+.7*bell((u-1.)/.36)))*i1;",
        " E=E*kp+mix(uA,uW,.35)*(ed*i1*.60)+mix(uB,uA,.7)*(uFlash*i1*(.05+.25*bev));",
        " float al=1.-(1.-i1*uDark)*(1.-wall*.35);o=vec4(tone(E)*uAl,al*uAl*kp);}",
      ]),
    ],
    // the number on the card, and nothing else
    mark: [
      join(eye, [
        "in vec2 a;uniform vec3 uPos;uniform mat3 uRm;uniform float uScale,uFlip,uPart;out vec2 q;",
        "void main(){vec2 p=vec2(-.36,.585)+a*vec2(.13,.105);q=(p*vec2(1.,-1.)/1.)+vec2(.5,.7);q.y/=1.4;if(uPart>.5)p=-p;p.x*=uFlip;",
        " gl_Position=clip(uPos+uRm*vec3(p*uScale,0.));}",
      ]),
      join([
        "in vec2 q;out vec4 o;uniform sampler2D uT;uniform float uAl,uSpot;uniform vec3 uBd;void main(){float t=texture(uT,q).r*mix(.85,1.,uSpot)*uAl,d=length((q*vec2(1.,1.4)-vec2(.146,.133))/vec2(.135,.1)),k=uSpot*uAl*(1.-smoothstep(.3,1.05,d));o=vec4(vec3(t)+uBd*k*(1.-t),max(t,k));}",
      ]),
    ],
    big: [
      join(eye, [
        "in vec2 a;uniform vec3 uPos,uCrop;uniform float uScale;out vec2 q;out vec2 B;",
        "void main(){q=a*vec2(.80,1.30);B=vec2(uCrop.x+q.x*uCrop.z,uCrop.y-q.y*uCrop.z)/vec2(600.,1229.);gl_Position=clip(uPos+vec3(q*uScale,0.));}",
      ]),
      join(colour, body, [
        "in vec2 q;in vec2 B;out vec4 o;uniform sampler2D uL0,uL1,uM0,uM1;uniform vec4 uCh,uCh1;uniform float uMix,uSame,uAl;",
        "void main(){float k=inside(B)*ss(-.78,-.34,q.y)*uAl;if(k<.004){o=vec4(0.);return;}",
        " float a=dot(uCh,texture(uM0,B)),b=dot(uCh1,texture(uM1,B));vec3 I;",
        " if(uSame>.5)I=flesh(uL0,B,min(1.,mix(a,b,uMix)),1.45,1.,0.);",
        " else I=flesh(uL0,B,min(1.,a),1.45,1.,0.)*(1.-uMix)+flesh(uL1,B,min(1.,b),1.45,1.,0.)*uMix;",
        " o=vec4(tone(I*k),0.);}",
      ]),
    ],
    // the room: dark, with the light of the day behind the card. It goes away at the end and lets the real page through
    room: [
      join(["in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"]),
      join(colour, [
        "out vec4 o;uniform vec2 uR;uniform vec4 uGl;uniform float uCy,uPage;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
        "void main(){vec2 p=(gl_FragCoord.xy-.5*uR)/uR.y,v=(p-vec2(uGl.x,uGl.y+.5-uCy))*vec2(1.12,.74)/uGl.z;float a=dot(v,v),g=exp(-a*2.6);",
        " vec3 c=uC*(.07*exp(-dot(p,p)*4.))+mix(uB,uA,.12)*(g*g*uGl.w*.30)+mix(uC,uB,.35)*(exp(-a*.9)*uGl.w*.16);",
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
        "in float I;in float sg;out vec4 o;void main(){vec2 p=(gl_PointCoord-.5)*(ceil(sg*5.)+1.);o=vec4(tone(mix(uA,uW,.35)*(exp(-dot(p,p)/(1.28*sg*sg))*I)),0.);}",
      ]),
    ],
  };
})();
